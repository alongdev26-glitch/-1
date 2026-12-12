import AsyncStorage from '@react-native-async-storage/async-storage';
import { HDate } from '@hebcal/core';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { resolveCity } from './cities';
import { formatRefHe, sefariaRef, tokenize } from './hebrew';
import {
  currentMoed, hebrewDateLong, HEBREW_DAYS, moedReading, PARASHIYOT, parashaByName, portionRefHe, upcomingShabbatot,
  type BookId, type BookMode, type MoedId, type Portion, type Reading, type ShabbatInfo,
} from './leyning';
import { usePrefs, type Tradition } from './prefs';
import { getText, type Verse } from './sefaria';

/** `vi` is the index of the token's verse in the passage. */
export type Token = { text: string; joined: boolean; index: number; verseStart?: number; vi: number };

/** Tappable word tokens of a passage, with the verse number on each verse's first word. */
export function buildTokens(verses: Verse[]): Token[] {
  const out: Token[] = [];
  verses.forEach((v, vi) => {
    tokenize(v.text).forEach((t, i) => {
      out.push({ ...t, index: out.length, verseStart: i === 0 ? v.verse : undefined, vi });
    });
  });
  return out;
}

type Ctx = {
  bookMode: BookMode;
  book: BookId;
  setBook: (b: BookId) => void;
  moed: MoedId;
  setMoed: (m: MoedId) => void;
  parasha: string;
  setParasha: (name: string) => void;
  shabbatot: ShabbatInfo[];
  tradition: Tradition;
  setTradition: (t: Tradition) => void;
  reading: Reading | null;
  portion: Portion | null;
  setPortionKey: (k: string) => void;
  /** Open a parasha (and optionally an aliyah) on the reading screen. */
  openParasha: (name: string, aliyahKey?: string) => void;
  /** Stable id of the selected portion. */
  portionRef: string;
  subtitle: string;
  verses: Verse[];
  tokens: Token[];
  loading: boolean;
  error: string | null;
  offline: boolean;
  retry: () => void;
  /** Go to a saved place (from a cloud backup). */
  restorePlace: (p: Partial<Place>) => void;
};

const ReadingContext = createContext<Ctx | null>(null);

export const PLACE_KEY = 'teva.reading.place.v1';
export type Place = { book: BookId; parasha: string; moed: MoedId; aliyah: string | null; readingId: string };

export function ReadingProvider({ children }: { children: ReactNode }) {
  const { prefs } = usePrefs();
  const il = resolveCity(prefs).il;
  const today = useMemo(() => new HDate(), []);

  const shabbatot = useMemo(() => upcomingShabbatot(new Date(), 12, il), [il]);
  const initialMoed = useMemo(() => currentMoed(today), [today]);
  const moedSoon = useMemo(() => {
    const r = moedReading(initialMoed, new HDate(today.abs() - 8), il);
    return r?.date ? Math.abs(r.date.deltaDays(today)) <= 8 : false;
  }, [initialMoed, today, il]);

  // Opens on this week's parasha, or on the festival when one is within about a week.
  const thisWeek = PARASHIYOT.find((p) => p.name === (shabbatot[0]?.event as { parsha?: string[] } | undefined)?.parsha?.[0])
    ?? PARASHIYOT[0];
  const [book, setBookState] = useState<BookId>(moedSoon ? 'moadim' : thisWeek.book);
  const [parasha, setParasha] = useState(thisWeek.name);
  const [moed, setMoed] = useState<MoedId>(initialMoed);
  const bookMode: BookMode = book === 'moadim' ? 'moadim' : 'parasha';
  const setBook = (b: BookId) => {
    setBookState(b);
    if (b !== 'moadim' && PARASHIYOT.find((p) => p.name === parasha)?.book !== b) {
      setParasha(PARASHIYOT.find((p) => p.book === b)!.name);
    }
  };
  // A tradition picked on the reading screen lasts until the profile default changes.
  const [tradOverride, setTradOverride] = useState<{ value: Tradition; base: Tradition } | null>(null);
  const tradition = tradOverride && tradOverride.base === prefs.tradition ? tradOverride.value : prefs.tradition;
  const setTradition = (value: Tradition) => setTradOverride({ value, base: prefs.tradition });
  const [picked, setPicked] = useState<{ key: string; readingId: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [text, setText] = useState<{ id: string; verses: Verse[]; error: string | null; offline: boolean } | null>(null);

  const reading = useMemo<Reading | null>(() => {
    if (bookMode === 'moadim') return moedReading(moed, today, il);
    return parashaByName(parasha, new Date(), il);
  }, [bookMode, moed, parasha, today, il]);

  // Default portion: maftir on a festival Shabbat, otherwise the first. A user pick holds for that reading.
  const readingId = reading ? `${reading.title}@${reading.date?.abs() ?? 0}` : '';
  const portion = useMemo(() => {
    if (!reading) return null;
    const keys = reading.portions.map((p) => p.key);
    const fallback = bookMode === 'moadim' && reading.date?.getDay() === 6 && keys.includes('M') ? 'M' : keys[0];
    const key = picked && picked.readingId === readingId && keys.includes(picked.key) ? picked.key : fallback;
    return reading.portions.find((p) => p.key === key) ?? null;
  }, [reading, readingId, bookMode, picked]);
  const setPortionKey = (key: string) => setPicked({ key, readingId });
  const openParasha = (name: string, aliyahKey?: string) => {
    const info = PARASHIYOT.find((p) => p.name === name);
    if (!info) return;
    setBookState(info.book);
    setParasha(name);
    if (aliyahKey) {
      const target = parashaByName(name, new Date(), il);
      setPicked({ key: aliyahKey, readingId: `${target.title}@${target.date?.abs() ?? 0}` });
    }
  };
  // Where the reader was (book, parasha or festival, aliyah) is kept, so the app reopens there.
  const [restored, setRestored] = useState(false);
  const applyPlace = (p: Partial<Place>) => {
    if (p.book && (p.book === 'moadim' || PARASHIYOT.some((x) => x.book === p.book))) setBookState(p.book);
    if (p.parasha && PARASHIYOT.some((x) => x.name === p.parasha)) setParasha(p.parasha);
    if (p.moed) setMoed(p.moed);
    if (p.aliyah && p.readingId) setPicked({ key: p.aliyah, readingId: p.readingId });
  };
  useEffect(() => {
    AsyncStorage.getItem(PLACE_KEY)
      .then((raw) => raw && applyPlace(JSON.parse(raw) as Partial<Place>))
      .catch(() => {})
      .finally(() => setRestored(true));
    // Runs once at start-up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!restored) return;
    const place: Place = { book, parasha, moed, aliyah: portion?.key ?? null, readingId };
    AsyncStorage.setItem(PLACE_KEY, JSON.stringify(place)).catch(() => {});
  }, [restored, book, parasha, moed, portion?.key, readingId]);

  const portionRef = portion ? portion.ranges.map(sefariaRef).join('|') : '';
  const textId = `${portionRef}#${attempt}`;

  useEffect(() => {
    if (!portion) return;
    const controller = new AbortController();
    Promise.all(portion.ranges.map((r) => getText(r, controller.signal)))
      .then((results) =>
        setText({ id: textId, verses: results.flatMap((r) => r.verses), error: null, offline: results.some((r) => r.fromCache) }),
      )
      .catch(() => {
        if (!controller.signal.aborted)
          setText({ id: textId, verses: [], error: 'לא הצלחנו לטעון את הטקסט. בדקו את החיבור לרשת ונסו שוב.', offline: false });
      });
    return () => controller.abort();
    // textId identifies the portion's content and the retry count
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textId]);

  const current = text?.id === textId ? text : null;
  const loading = !!portion && !current;
  const verses = useMemo(() => current?.verses ?? [], [current]);
  const error = current?.error ?? null;
  const offline = current?.offline ?? false;

  const tokens = useMemo(() => buildTokens(verses), [verses]);

  const subtitle = reading
    ? [
        reading.date ? (reading.date.getDay() === 6 ? 'שבת' : `יום ${HEBREW_DAYS[reading.date.getDay()]}`) : '',
        reading.date ? hebrewDateLong(reading.date) : '',
        portion ? portionRefHe(portion) : reading.portions[0] ? formatRefHe(reading.portions[0].ranges[0]) : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  const value: Ctx = {
    bookMode, book, setBook, moed, setMoed, parasha, setParasha, shabbatot, tradition, setTradition,
    reading, portion, setPortionKey, openParasha, portionRef, subtitle, verses, tokens, loading, error, offline,
    retry: () => setAttempt((a) => a + 1),
    restorePlace: applyPlace,
  };
  return <ReadingContext.Provider value={value}>{children}</ReadingContext.Provider>;
}

export function useReading() {
  const ctx = useContext(ReadingContext);
  if (!ctx) throw new Error('useReading must be used inside ReadingProvider');
  return ctx;
}
