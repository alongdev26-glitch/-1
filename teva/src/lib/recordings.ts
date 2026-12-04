import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { Platform } from 'react-native';

// Recordings the user adds from their own files, one per reading (parasha + aliyah), kept on this device only.
// Native: the picked file is copied into the app's documents folder. Web: the audio is kept in IndexedDB,
// because a picked file is only a temporary blob: URL.

export type Recording = { uri: string; name: string; addedAt: number };

const KEY = 'teva.recordings.v2';
const PREFIX = 'idb:';

async function loadAll(): Promise<Record<string, Recording>> {
  const raw = await AsyncStorage.getItem(KEY).catch(() => null);
  return raw ? JSON.parse(raw) : {};
}

async function saveAll(all: Record<string, Recording>) {
  await AsyncStorage.setItem(KEY, JSON.stringify(all));
}

export async function getRecording(ref: string): Promise<Recording | null> {
  return (await loadAll())[ref] ?? null;
}

/* ---------- web storage ---------- */

const webStorage = Platform.OS === 'web' && typeof indexedDB !== 'undefined';

function idb<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('teva-audio', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('files');
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const r = run(req.result.transaction('files', mode).objectStore('files'));
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    };
  });
}

const urls = new Map<string, string>();

/** A URL the audio player can open. */
export async function playableUri(rec: Recording): Promise<string> {
  if (!rec.uri.startsWith(PREFIX)) return rec.uri;
  const id = rec.uri.slice(PREFIX.length);
  const hit = urls.get(id);
  if (hit) return hit;
  const blob = await idb<Blob | undefined>('readonly', (s) => s.get(id) as IDBRequest<Blob | undefined>);
  if (!blob) throw new Error('missing audio');
  const url = URL.createObjectURL(blob);
  urls.set(id, url);
  return url;
}

/* ---------- add / remove ---------- */

const fileId = (ref: string) => ref.replace(/[^A-Za-z0-9._-]/g, '_') + '-' + Date.now();

/** Let the user pick an audio file and attach it to this reading. Null if they cancelled. */
export async function pickRecording(ref: string): Promise<Recording | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true, multiple: false });
  if (res.canceled || !res.assets?.[0]) return null;
  const asset = res.assets[0];
  const id = fileId(ref);
  let uri = asset.uri;
  if (webStorage) {
    const blob = asset.file ?? (await (await fetch(asset.uri)).blob());
    await idb('readwrite', (s) => s.put(blob, id));
    uri = PREFIX + id;
  } else if (Platform.OS !== 'web') {
    const { Directory, File, Paths } = await import('expo-file-system');
    const dir = new Directory(Paths.document, 'recordings');
    if (!dir.exists) dir.create();
    const ext = asset.name.match(/\.[A-Za-z0-9]+$/)?.[0] ?? '.m4a';
    const dest = new File(dir, id + ext);
    new File(asset.uri).copy(dest);
    uri = dest.uri;
  }
  const old = await getRecording(ref);
  const rec: Recording = { uri, name: asset.name.replace(/\.[A-Za-z0-9]+$/, ''), addedAt: Date.now() };
  const all = await loadAll();
  all[ref] = rec;
  await saveAll(all);
  if (old) await dropFile(old);
  return rec;
}

async function dropFile(rec: Recording) {
  try {
    if (rec.uri.startsWith(PREFIX)) {
      const id = rec.uri.slice(PREFIX.length);
      await idb('readwrite', (s) => s.delete(id));
      const u = urls.get(id);
      if (u) URL.revokeObjectURL(u);
      urls.delete(id);
    } else if (Platform.OS !== 'web') {
      const { File } = await import('expo-file-system');
      const f = new File(rec.uri);
      if (f.exists) f.delete();
    }
  } catch {
    // The file is already gone; nothing to clean up.
  }
}

export async function removeRecording(ref: string) {
  const all = await loadAll();
  const rec = all[ref];
  if (!rec) return;
  delete all[ref];
  await saveAll(all);
  await dropFile(rec);
}

/** How many readings have a recording on this device. */
export async function countRecordings(): Promise<number> {
  return Object.keys(await loadAll()).length;
}
