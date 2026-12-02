// Prayer texts: the full weekday prayers from Sefaria's Siddur Ashkenaz, Siddur Sefard and Siddur
// Edot HaMizrach (bundled, one chunk per siddur; see scripts/build-siddur.mjs). Instructions such as
// "בחורף אומרים" stay in the text as small print, as in a printed siddur.

import { SIDDURIM, type SiddurSection } from './siddur';
import type { Tradition } from '../lib/prefs';

export type PrayerId =
  | 'shacharit' | 'mincha' | 'arvit'
  | 'chanukah' | 'modeh' | 'shema' | 'boreNefashot' | 'asherYatzar' | 'tefilatHaderech'
  | 'birkatHamazon' | 'meeinShalosh' | 'shemaAlHamita' | 'birkatHalevana';

export type Prayer = { id: PrayerId; title: string; icon: string; daily?: boolean; keywords: string };

export const PRAYERS: Prayer[] = [
  { id: 'shacharit', title: 'שחרית', icon: 'white-balance-sunny', daily: true, keywords: 'בוקר עמידה שמע' },
  { id: 'mincha', title: 'מנחה', icon: 'weather-sunset', daily: true, keywords: 'צהריים אשרי עמידה' },
  { id: 'arvit', title: 'ערבית', icon: 'weather-night', daily: true, keywords: 'מעריב לילה שמע עמידה' },
  { id: 'chanukah', title: 'הדלקת נרות חנוכה', icon: 'menorah', keywords: 'חנוכה נרות הנרות הללו' },
  { id: 'modeh', title: 'מודה אני', icon: 'weather-sunset-up', keywords: 'בוקר השכמה' },
  { id: 'shema', title: 'שמע ישראל', icon: 'eye-outline', keywords: 'קריאת שמע ואהבת' },
  { id: 'boreNefashot', title: 'בורא נפשות', icon: 'water-outline', keywords: 'ברכה אחרונה' },
  { id: 'asherYatzar', title: 'אשר יצר', icon: 'hand-wash-outline', keywords: 'ברכה' },
  { id: 'tefilatHaderech', title: 'תפילת הדרך', icon: 'road-variant', keywords: 'נסיעה דרך' },
  { id: 'birkatHamazon', title: 'ברכת המזון', icon: 'food-fork-drink', keywords: 'אחרי אוכל זימון' },
  { id: 'meeinShalosh', title: 'מעין שלוש', icon: 'leaf', keywords: 'על המחיה על הגפן על העץ ברכה אחרונה' },
  { id: 'shemaAlHamita', title: 'קריאת שמע שעל המיטה', icon: 'bed-outline', keywords: 'לילה שינה המפיל' },
  { id: 'birkatHalevana', title: 'ברכת הלבנה', icon: 'moon-waning-crescent', keywords: 'קידוש לבנה ירח' },
];

/** Which bundled siddur serves each rite. There is no Baladi siddur in the source; Edot HaMizrach is the closest. */
const SOURCE: Record<Tradition, 'ashkenaz' | 'sefard' | 'edot'> = {
  ashkenaz: 'ashkenaz',
  sefard: 'sefard',
  morocco: 'edot',
  teiman: 'edot',
};

export const SIDDUR_NAME: Record<'ashkenaz' | 'sefard' | 'edot', string> = {
  ashkenaz: 'סידור אשכנז',
  sefard: 'סידור ספרד',
  edot: 'סידור עדות המזרח',
};

export type LoadedPrayer = { sections: SiddurSection[]; source: 'ashkenaz' | 'sefard' | 'edot'; substituted: boolean };

/** The full text of a prayer in the user's rite. */
export async function loadPrayer(id: PrayerId, nusach: Tradition): Promise<LoadedPrayer> {
  const source = SOURCE[nusach];
  const mod = (await SIDDURIM[source]()) as Record<string, SiddurSection[]> & { default?: Record<string, SiddurSection[]> };
  const data = mod.default ?? mod;
  return { sections: data[id] ?? [], source, substituted: nusach === 'teiman' };
}
