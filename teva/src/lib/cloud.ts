import { signInAnonymously } from 'firebase/auth';
import { collection, doc, getCountFromServer, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { Platform } from 'react-native';
import { auth, db } from './firebase';

// What the app keeps on the server (Firebase), when it is configured:
// - installs/{uid}: anonymous usage (tradition, nusach, in Israel or not, platform, last seen), so the team
//   can see how many people use the app and which traditions to support first. No name, email or location.
// - votes/{poll}_{uid}: one vote per person per poll, so polls show real results.
// - notices: messages and polls the team publishes from the Firebase console, without an app update.
// - users/{uid}: for people who sign in with Google, a backup of their settings and dedication.

/** Every install gets an anonymous account, so votes and usage can be counted once per person. */
export async function ensureUid(): Promise<string | null> {
  if (!auth || !db) return null;
  if (auth.currentUser) return auth.currentUser.uid;
  try {
    return (await signInAnonymously(auth)).user.uid;
  } catch {
    return null; // anonymous sign-in is off in the console, or no network
  }
}

export async function reportUsage(u: { tradition: string; nusach: string; il: boolean }) {
  const uid = await ensureUid();
  if (!uid || !db) return;
  const ref = doc(db, 'installs', uid);
  const first = !(await getDoc(ref).catch(() => null))?.exists();
  await setDoc(
    ref,
    { ...u, platform: Platform.OS, lastSeen: serverTimestamp(), ...(first ? { firstSeen: serverTimestamp() } : {}) },
    { merge: true },
  ).catch(() => {});
}

export async function sendVote(poll: string, option: number) {
  const uid = await ensureUid();
  if (!uid || !db) return;
  await setDoc(doc(db, 'votes', `${poll}_${uid}`), { poll, option, uid, at: serverTimestamp() }).catch(() => {});
}

/** How many people chose each option. Null when the server can't be reached. */
export async function pollResults(poll: string, options: number): Promise<number[] | null> {
  if (!db || !(await ensureUid())) return null;
  try {
    const col = collection(db, 'votes');
    return await Promise.all(
      Array.from(
        { length: options },
        async (_, i) => (await getCountFromServer(query(col, where('poll', '==', poll), where('option', '==', i)))).data().count,
      ),
    );
  } catch {
    return null;
  }
}

export type RemoteNotice = {
  id: string;
  date: string;
  title: string;
  from: string;
  body: string;
  poll?: { question: string; options: string[] };
};

/** Messages published in the `notices` collection (field `published: true`). */
export async function fetchNotices(): Promise<RemoteNotice[]> {
  if (!db || !(await ensureUid())) return [];
  try {
    const snap = await getDocs(query(collection(db, 'notices'), where('published', '==', true)));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        date: String(x.date ?? ''),
        title: String(x.title ?? ''),
        from: String(x.from ?? 'הודעת מערכת'),
        body: String(x.body ?? ''),
        poll:
          Array.isArray(x.options) && x.options.length
            ? { question: String(x.question ?? 'מוזמנים להצביע'), options: x.options.map(String) }
            : undefined,
      };
    });
  } catch {
    return [];
  }
}

export type Backup = { prefs: Record<string, unknown>; dedication: unknown; place: unknown; device: string };

/** A signed-in person's settings, dedication and reading place, kept in their own users/{uid} row. */
export async function saveBackup(uid: string, b: Backup) {
  if (!db) return;
  await setDoc(doc(db, 'users', uid), { backup: { ...b, savedAt: serverTimestamp() } }, { merge: true }).catch(() => {});
}

export async function loadBackup(uid: string): Promise<Backup | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'users', uid)).catch(() => null);
  return (snap?.data()?.backup as Backup | undefined) ?? null;
}
