import { Platform } from 'react-native';

// Keeps recordings saved on this device. On the web a picked file is only a temporary blob: URL,
// so the audio itself is stored in IndexedDB and turned back into a playable URL when listed.

const DB = 'teva-audio';
const STORE = 'files';
const PREFIX = 'idb:';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const req = run(db.transaction(STORE, mode).objectStore(STORE));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

const webStorage = Platform.OS === 'web' && typeof indexedDB !== 'undefined';

/** Store the picked file; returns the value to save as the recording's audioUrl. */
export async function keepAudio(id: string, uri: string): Promise<string> {
  if (!webStorage) return uri;
  const blob = await (await fetch(uri)).blob();
  await tx('readwrite', (s) => s.put(blob, id));
  return PREFIX + id;
}

const cache = new Map<string, string>();

/** A playable URL for a saved audioUrl (resolves idb: references). */
export async function playableUrl(audioUrl: string): Promise<string> {
  if (!audioUrl.startsWith(PREFIX)) return audioUrl;
  const id = audioUrl.slice(PREFIX.length);
  const hit = cache.get(id);
  if (hit) return hit;
  const blob = await tx<Blob | undefined>('readonly', (s) => s.get(id) as IDBRequest<Blob | undefined>);
  if (!blob) throw new Error('missing audio');
  const url = URL.createObjectURL(blob);
  cache.set(id, url);
  return url;
}
