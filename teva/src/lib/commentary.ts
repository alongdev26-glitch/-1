import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanSefariaHtml } from './hebrew';

export type Commentator = { id: string; label: string; sefaria: string };

/** Classic commentators on the Torah, as Sefaria names their works ("Rashi on Genesis"). */
export const COMMENTATORS: Commentator[] = [
  { id: 'rashi', label: 'רש״י', sefaria: 'Rashi' },
  { id: 'ramban', label: 'רמב״ן', sefaria: 'Ramban' },
  { id: 'sforno', label: 'ספורנו', sefaria: 'Sforno' },
  { id: 'orhachaim', label: 'אור החיים', sefaria: 'Or HaChaim' },
  { id: 'kliyakar', label: 'כלי יקר', sefaria: 'Kli Yakar' },
];

const CACHE = 'teva.commentary.v1:';

type Nested = string | Nested[];
const flat = (t: Nested): string[] => (typeof t === 'string' ? [t] : t.flatMap(flat));

/** All of one commentator's comments on one verse, cleaned. Empty when there are none. */
export async function commentOn(c: Commentator, book: string, chapter: number, verse: number, signal?: AbortSignal): Promise<string[]> {
  const ref = `${c.sefaria} on ${book} ${chapter}:${verse}`;
  const key = CACHE + ref;
  const cached = await AsyncStorage.getItem(key).catch(() => null);
  if (cached) return JSON.parse(cached);
  const urlRef = `${c.sefaria} on ${book}`.replace(/ /g, '_') + `.${chapter}.${verse}`;
  const url = `https://www.sefaria.org/api/v3/texts/${encodeURIComponent(urlRef)}?version=hebrew`;
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) {
    if (res.status === 404) return [];
    throw new Error(`Sefaria ${res.status}`);
  }
  const data = await res.json();
  const version = data?.versions?.find((v: { language?: string }) => v.language === 'he') ?? data?.versions?.[0];
  const parts = version?.text ? flat(version.text).map(cleanSefariaHtml).filter(Boolean) : [];
  AsyncStorage.setItem(key, JSON.stringify(parts)).catch(() => {});
  return parts;
}
