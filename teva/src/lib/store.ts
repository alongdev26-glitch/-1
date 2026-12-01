import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, increment, limit, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where,
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from './firebase';
import { keepAudio, playableUrl } from './audioStore';
import type { Tradition } from './prefs';

// ---------- Dedications ----------

export type DedicationType = 'ilui' | 'refua' | 'hatzlacha' | 'zchut';

export const DEDICATION_TYPES: { id: DedicationType; label: string }[] = [
  { id: 'ilui', label: 'לעילוי נשמת' },
  { id: 'refua', label: 'לרפואת' },
  { id: 'hatzlacha', label: 'להצלחת' },
  { id: 'zchut', label: 'לזכות' },
];

export type Dedication = {
  id?: string;
  type: DedicationType;
  name: string;
  relation: 'בן' | 'בת';
  parent: string;
};

export const DEFAULT_DEDICATION: Dedication = {
  type: 'ilui',
  name: 'לוחמי וחיילי צה״ל',
  relation: 'בן',
  parent: '',
};

export function dedicationLines(d: Dedication): { title: string; name: string } {
  const title = DEDICATION_TYPES.find((t) => t.id === d.type)?.label ?? '';
  const name = d.parent.trim() ? `${d.name.trim()} ${d.relation} ${d.parent.trim()}` : d.name.trim();
  return { title, name: name || 'השם להקדשה' };
}

const DED_KEY = 'teva.dedication.v1';

export async function loadDedication(): Promise<Dedication> {
  const raw = await AsyncStorage.getItem(DED_KEY).catch(() => null);
  return raw ? (JSON.parse(raw) as Dedication) : DEFAULT_DEDICATION;
}

export async function saveDedication(d: Dedication): Promise<void> {
  await AsyncStorage.setItem(DED_KEY, JSON.stringify(d));
  const uid = auth?.currentUser?.uid;
  if (db && uid) await addDoc(collection(db, 'dedications'), { ...d, uid, createdAt: serverTimestamp() });
}

// ---------- Recordings ----------

export type Recording = {
  id: string;
  uid: string;
  userName: string;
  ref: string; // Sefaria ref of the portion, e.g. "Numbers.7.1-7.17"
  refLabel: string;
  tradition: Tradition;
  audioUrl: string;
  /** Start time in seconds of every word token, in reading order. */
  wordTimings: number[];
  likes: number;
  local?: boolean;
};

const LOCAL_REC_KEY = 'teva.recordings.v1';

async function storedLocalRecordings(): Promise<Recording[]> {
  const raw = await AsyncStorage.getItem(LOCAL_REC_KEY).catch(() => null);
  return raw ? (JSON.parse(raw) as Recording[]) : [];
}

/** Local recordings with playable URLs; ones whose audio is gone are skipped. */
async function localRecordings(): Promise<Recording[]> {
  const list = await storedLocalRecordings();
  const out: Recording[] = [];
  for (const r of list) {
    try {
      out.push({ ...r, audioUrl: await playableUrl(r.audioUrl) });
    } catch {
      // audio no longer on this device
    }
  }
  return out;
}

export async function listRecordings(filter: { ref?: string; tradition?: Tradition; uid?: string }): Promise<Recording[]> {
  const local = (await localRecordings()).filter(
    (r) => (!filter.ref || r.ref === filter.ref) && (!filter.tradition || r.tradition === filter.tradition),
  );
  if (!db) return local;
  const clauses = [];
  if (filter.ref) clauses.push(where('ref', '==', filter.ref));
  if (filter.tradition) clauses.push(where('tradition', '==', filter.tradition));
  if (filter.uid) clauses.push(where('uid', '==', filter.uid));
  try {
    const snap = await getDocs(query(collection(db, 'recordings'), ...clauses, orderBy('likes', 'desc'), limit(50)));
    return [...snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Recording, 'id'>) })), ...local];
  } catch {
    return local;
  }
}

export type NewRecording = Omit<Recording, 'id' | 'likes' | 'audioUrl' | 'uid' | 'userName'> & {
  fileUri: string;
  mimeType?: string;
  userName: string;
};

export async function saveRecording(r: NewRecording): Promise<Recording> {
  const uid = auth?.currentUser?.uid;
  const { fileUri, mimeType, ...meta } = r;
  if (db && storage && uid) {
    const blob = await (await fetch(fileUri)).blob();
    const path = `recordings/${uid}/${Date.now()}`;
    const sref = storageRef(storage, path);
    await uploadBytes(sref, blob, { contentType: mimeType ?? 'audio/mpeg' });
    const audioUrl = await getDownloadURL(sref);
    const data = { ...meta, uid, audioUrl, storagePath: path, likes: 0, createdAt: serverTimestamp() };
    const added = await addDoc(collection(db, 'recordings'), data);
    await updateDoc(doc(db, 'users', uid), { recordings: increment(1) }).catch(() => {});
    return { id: added.id, ...meta, uid, audioUrl, likes: 0 };
  }
  const id = `local-${Date.now()}`;
  const audioUrl = await keepAudio(id, fileUri);
  const rec: Recording = { id, ...meta, uid: 'local', audioUrl, likes: 0, local: true };
  const all = await storedLocalRecordings();
  await AsyncStorage.setItem(LOCAL_REC_KEY, JSON.stringify([rec, ...all]));
  return { ...rec, audioUrl: await playableUrl(audioUrl) };
}

/** Toggle the signed-in user's like. Returns the new liked state. */
export async function toggleLike(rec: Recording): Promise<boolean> {
  const uid = auth?.currentUser?.uid;
  if (!db || !uid || rec.local) return false;
  const likeRef = doc(db, 'recordings', rec.id, 'likes', uid);
  const exists = (await getDoc(likeRef)).exists();
  if (exists) {
    await deleteDoc(likeRef);
    await updateDoc(doc(db, 'recordings', rec.id), { likes: increment(-1) });
    await updateDoc(doc(db, 'users', rec.uid), { likesReceived: increment(-1) }).catch(() => {});
  } else {
    await setDoc(likeRef, { createdAt: serverTimestamp() });
    await updateDoc(doc(db, 'recordings', rec.id), { likes: increment(1) });
    await updateDoc(doc(db, 'users', rec.uid), { likesReceived: increment(1) }).catch(() => {});
  }
  return !exists;
}

export async function follow(targetUid: string): Promise<void> {
  const uid = auth?.currentUser?.uid;
  if (!db || !uid || uid === targetUid) return;
  await setDoc(doc(db, 'follows', `${uid}_${targetUid}`), { follower: uid, followed: targetUid, createdAt: serverTimestamp() });
  await updateDoc(doc(db, 'users', uid), { following: increment(1) }).catch(() => {});
  await updateDoc(doc(db, 'users', targetUid), { followers: increment(1) }).catch(() => {});
}
