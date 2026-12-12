import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { fetchNotices, sendVote } from './cloud';

// Messages and polls from the app's team, shown on the notifications screen (the bell in the header).
// Some ship with the app; more come from the server (see cloud.ts). What the user has read, dismissed or voted
// is kept on this device, and votes are also sent to the server so polls show real results.

export type Notice = {
  id: string;
  /** ISO date it was posted. */
  date: string;
  title: string;
  /** Short line under the title, e.g. "הודעת מערכת". */
  from: string;
  body: string;
  poll?: { question: string; options: string[] };
};

export const NOTICES: Notice[] = [
  {
    id: 'poll-tradition-2026-12',
    date: '2026-12-12',
    title: 'איזה נוסח קריאה אתם נוהגים?',
    from: 'הודעת מערכת · סקר',
    body: 'כדי לשפר את האפליקציה ולהתאים את התוכן, נשמח לדעת באיזה נוסח אתם קוראים בתורה.',
    poll: {
      question: 'מוזמנים להצביע 🙏',
      options: ['תימני · בלדי', 'תימני · שאמי', 'ירושלמי', 'מרוקאי', 'אשכנזי', 'אחר'],
    },
  },
  {
    id: 'siddur-folds-2026-12',
    date: '2026-12-07',
    title: 'חדש בתפילון: תוספות שנפתחות בלחיצה',
    from: 'מה חדש',
    body: 'מה שנאמר רק בימים מסוימים (חנוכה, ראש חודש, עשרת ימי תשובה ועוד) מקופל לשורה אחת. מה שנאמר היום פתוח ומסומן "היום".',
  },
  {
    id: 'recordings-2026-12',
    date: '2026-12-01',
    title: 'ההקלטות שלכם, בכל מקום באפליקציה',
    from: 'מה חדש',
    body: 'מעלים הקלטה לכל עלייה במסך הקריאה, וההקלטה ממשיכה להתנגן גם כשעוברים מסך.',
  },
];

type State = { read: string[]; dismissed: string[]; votes: Record<string, number>; remote?: Notice[] };

const KEY = 'teva.notices.v1';
let state: State = { read: [], dismissed: [], votes: {} };
const listeners = new Set<() => void>();
let loaded = false;

function emit(next: State) {
  state = next;
  listeners.forEach((l) => l());
  const { remote: _remote, ...saved } = next;
  AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {});
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!loaded) {
    loaded = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && emit({ ...state, ...JSON.parse(raw) }))
      .catch(() => {});
    fetchNotices().then((remote) => remote.length && emit({ ...state, remote }));
  }
  return () => {
    listeners.delete(l);
  };
}

export function useNotices() {
  const s = useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
  const all = [...(s.remote ?? []), ...NOTICES.filter((n) => !s.remote?.some((r) => r.id === n.id))].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const visible = all.filter((n) => !s.dismissed.includes(n.id));
  return {
    notices: visible,
    unread: visible.filter((n) => !s.read.includes(n.id)).length,
    isRead: (id: string) => s.read.includes(id),
    voteOf: (id: string): number | undefined => s.votes[id],
    markRead: (id: string) => !s.read.includes(id) && emit({ ...s, read: [...s.read, id] }),
    markAllRead: () => emit({ ...s, read: Array.from(new Set([...s.read, ...visible.map((n) => n.id)])) }),
    dismiss: (id: string) => emit({ ...s, dismissed: [...s.dismissed, id], read: Array.from(new Set([...s.read, id])) }),
    vote: (id: string, option: number) => {
      emit({ ...s, votes: { ...s.votes, [id]: option }, read: Array.from(new Set([...s.read, id])) });
      return sendVote(id, option);
    },
  };
}
