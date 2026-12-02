import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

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
