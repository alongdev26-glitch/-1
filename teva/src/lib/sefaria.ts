import AsyncStorage from '@react-native-async-storage/async-storage';
import { TANAKH, type BookData } from '../data/tanakh';
import { cleanSefariaHtml, sefariaRef, type RefRange } from './hebrew';

export type Verse = { chapter: number; verse: number; text: string; book?: string };

const CACHE_PREFIX = 'teva.sefaria.v1:';
const BASE = 'https://www.sefaria.org/api';

type Nested = string | Nested[];

/** Sefaria returns a string for one verse, string[] for one chapter, string[][] across chapters. */
function flatten(text: Nested, range: RefRange): Verse[] {
  const [bc, bv] = range.b.split(':').map(Number);
  const out: Verse[] = [];
  if (typeof text === 'string') return [{ book: range.k, chapter: bc, verse: bv, text: cleanSefariaHtml(text) }];
  const crossesChapters = Array.isArray(text[0]);
  if (!crossesChapters) {
    (text as string[]).forEach((t, i) => out.push({ book: range.k, chapter: bc, verse: bv + i, text: cleanSefariaHtml(t) }));
    return out;
  }
  (text as Nested[][]).forEach((chapter, ci) => {
    const startVerse = ci === 0 ? bv : 1;
    (chapter as string[]).forEach((t, vi) =>
      out.push({ book: range.k, chapter: bc + ci, verse: startVerse + vi, text: cleanSefariaHtml(t) }),
    );
  });
  return out;
}

async function fetchJson(url: string, signal?: AbortSignal) {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Sefaria ${res.status}`);
  return res.json();
}

async function fetchFromNetwork(range: RefRange, signal?: AbortSignal): Promise<Verse[]> {
  const ref = encodeURIComponent(sefariaRef(range));
  try {
    const data = await fetchJson(`${BASE}/v3/texts/${ref}?version=hebrew`, signal);
    const version = data?.versions?.find((v: { language?: string }) => v.language === 'he') ?? data?.versions?.[0];
    if (version?.text) return flatten(version.text, range);
    throw new Error('empty v3 response');
  } catch (err) {
    if (signal?.aborted) throw err;
    const data = await fetchJson(`${BASE}/texts/${ref}?context=0&commentary=0&pad=0`, signal);
    if (!data?.he) throw err;
    return flatten(data.he, range);
  }
}

export type TextResult = { verses: Verse[]; fromCache: boolean };

/** Slice a range out of the bundled text (Westminster Leningrad Codex). Null if the book isn't bundled. */
export async function getBundledText(range: RefRange): Promise<Verse[] | null> {
  const load = TANAKH[range.k];
  if (!load) return null;
  const mod = (await load()) as BookData & { default?: BookData };
  const chapters = (mod.default ?? mod).chapters;
  const [bc, bv] = range.b.split(':').map(Number);
  const [ec, ev] = range.e.split(':').map(Number);
  const out: Verse[] = [];
  for (let c = bc; c <= ec; c++) {
    const verses = chapters[c - 1] ?? [];
    const from = c === bc ? bv : 1;
    const to = c === ec ? ev : verses.length;
    for (let v = from; v <= to; v++) if (verses[v - 1]) out.push({ book: range.k, chapter: c, verse: v, text: verses[v - 1] });
  }
  return out.length ? out : null;
}

/**
 * Get Hebrew text (with nikud and ta'amim) for a range. Torah, Prophets, Psalms and Esther ship with
 * the app and work offline; anything else comes from Sefaria and is cached after the first load.
 */
export async function getText(range: RefRange, signal?: AbortSignal): Promise<TextResult> {
  const bundled = await getBundledText(range).catch(() => null);
  if (bundled) return { verses: bundled, fromCache: false };
  const key = CACHE_PREFIX + sefariaRef(range);
  const cached = await AsyncStorage.getItem(key).catch(() => null);
  if (cached) return { verses: JSON.parse(cached), fromCache: true };
  const verses = await fetchFromNetwork(range, signal);
  AsyncStorage.setItem(key, JSON.stringify(verses)).catch(() => {});
  return { verses, fromCache: false };
}
