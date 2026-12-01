import { HDate, HebrewCalendar, Locale, months, flags, parshiot, type Event } from '@hebcal/core';
import { getLeyningForParsha, getLeyningOnDate, type Leyning, type Aliyah } from '@hebcal/leyning';
import { formatRefHe, gematria, parseRefString, type RefRange } from './hebrew';

export type BookMode = 'parasha' | 'moadim';

export type TorahBook = 'Genesis' | 'Exodus' | 'Leviticus' | 'Numbers' | 'Deuteronomy';
export type BookId = TorahBook | 'moadim';

export const BOOK_OPTIONS: { id: BookId; label: string }[] = [
  { id: 'Genesis', label: 'בראשית' },
  { id: 'Exodus', label: 'שמות' },
  { id: 'Leviticus', label: 'ויקרא' },
  { id: 'Numbers', label: 'במדבר' },
  { id: 'Deuteronomy', label: 'דברים' },
  { id: 'moadim', label: 'מועדים' },
];

export type ParashaInfo = { name: string; label: string; book: TorahBook };

/** All 54 parashiyot in order, with their book. */
export const PARASHIYOT: ParashaInfo[] = parshiot.map((name) => ({
  name,
  label: Locale.gettext(name, 'he-x-NoNikud'),
  book: getLeyningForParsha(name).fullkriyah!['1']!.k as TorahBook,
}));

export const parashiyotOf = (book: TorahBook) => PARASHIYOT.filter((p) => p.book === book);

export type MoedId = 'sukkot' | 'shminiAtzeret' | 'chanukah' | 'purim' | 'pesach' | 'shavuot';

export const MOADIM: { id: MoedId; label: string }[] = [
  { id: 'sukkot', label: 'סוכות' },
  { id: 'shminiAtzeret', label: 'שמיני עצרת ושמחת תורה' },
  { id: 'chanukah', label: 'חנוכה' },
  { id: 'purim', label: 'פורים' },
  { id: 'pesach', label: 'פסח' },
  { id: 'shavuot', label: 'שבועות' },
];

const ALIYAH_LABELS: Record<string, string> = {
  '1': 'ראשון', '2': 'שני', '3': 'שלישי', '4': 'רביעי', '5': 'חמישי', '6': 'שישי', '7': 'שביעי',
  M: 'מפטיר', H: 'הפטרה',
};
export const aliyahLabel = (k: string) => ALIYAH_LABELS[k] ?? k;

export const HEBREW_DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export function hebrewMonthName(hd: HDate): string {
  return Locale.gettext(hd.getMonthName(), 'he-x-NoNikud');
}

/** "כ״ה בכסלו תשפ״ז" */
export function hebrewDateLong(hd: HDate): string {
  return `${gematria(hd.getDate())} ב${hebrewMonthName(hd)} ${gematria(hd.getFullYear() % 1000)}`;
}

/** Next date (today or later) for a festival's main reading. */
function nextMoedDate(id: MoedId, from: HDate): HDate {
  const make = (year: number) => {
    switch (id) {
      case 'sukkot': return new HDate(15, months.TISHREI, year);
      case 'shminiAtzeret': return new HDate(22, months.TISHREI, year);
      case 'chanukah': return new HDate(25, months.KISLEV, year);
      case 'purim': return new HDate(14, HDate.isLeapYear(year) ? months.ADAR_II : months.ADAR_I, year);
      case 'pesach': return new HDate(15, months.NISAN, year);
      case 'shavuot': return new HDate(6, months.SIVAN, year);
    }
  };
  const thisYear = make(from.getFullYear());
  return thisYear.deltaDays(from) >= 0 ? thisYear : make(from.getFullYear() + 1);
}

/** The moed whose window includes today, so the picker opens on it. */
export function currentMoed(today: HDate): MoedId {
  const order: MoedId[] = ['sukkot', 'shminiAtzeret', 'chanukah', 'purim', 'pesach', 'shavuot'];
  let best: MoedId = 'chanukah';
  let bestDelta = Infinity;
  for (const id of order) {
    const d = nextMoedDate(id, new HDate(today.abs() - 8)).deltaDays(today);
    if (d >= -8 && Math.abs(d) < bestDelta) {
      best = id;
      bestDelta = Math.abs(d);
    }
  }
  return best;
}

export type Portion = { key: string; label: string; ranges: RefRange[] };

export type Reading = {
  /** When this reading is next read; null if it has no Shabbat in the coming year (וזאת הברכה). */
  date: HDate | null;
  title: string;
  portions: Portion[];
};

function rangesOf(a: Aliyah | Aliyah[] | undefined): RefRange[] {
  if (!a) return [];
  return (Array.isArray(a) ? a : [a]).map((x) => ({ k: x.k, b: x.b, e: x.e }));
}

function toReading(l: Leyning, date: HDate | null, title: string): Reading {
  const portions: Portion[] = [];
  const kriyah = l.fullkriyah ?? {};
  for (const key of ['1', '2', '3', '4', '5', '6', '7', 'M']) {
    const ranges = rangesOf(kriyah[key] as Aliyah | undefined);
    if (ranges.length) portions.push({ key, label: aliyahLabel(key), ranges });
  }
  const haft = rangesOf(l.haft as Aliyah | Aliyah[] | undefined);
  if (haft.length) portions.push({ key: 'H', label: aliyahLabel('H'), ranges: haft });
  else if (l.haftara) {
    const r = l.haftara.split(';').map(parseRefString).filter((x): x is RefRange => !!x);
    if (r.length) portions.push({ key: 'H', label: aliyahLabel('H'), ranges: r });
  }
  return { date, title, portions };
}

function pickLeyning(date: HDate, il: boolean, prefer: 'holiday' | 'shabbat'): Leyning | null {
  const list = getLeyningOnDate(date, il, true) as Leyning[];
  if (!list?.length) return null;
  return list.find((l) => (l as { type?: string }).type === prefer) ?? list[0];
}

export function moedReading(id: MoedId, today: HDate, il: boolean): Reading | null {
  const date = nextMoedDate(id, today);
  const l = pickLeyning(date, il, 'holiday');
  if (!l) return null;
  const label = MOADIM.find((m) => m.id === id)!.label;
  const shabbat = date.getDay() === 6;
  return toReading(l, date, shabbat ? `שבת ${label}` : label);
}

export type ShabbatInfo = { date: HDate; parasha: string; event: Event };

/** Upcoming Shabbatot with their parasha (Hebrew, without nikud). */
export function upcomingShabbatot(from: Date, count: number, il: boolean): ShabbatInfo[] {
  const end = new Date(from.getTime() + (count + 3) * 7 * 864e5);
  const events = HebrewCalendar.calendar({ start: from, end, sedrot: true, noHolidays: true, il });
  return events
    .filter((e) => e.getFlags() & flags.PARSHA_HASHAVUA)
    .slice(0, count)
    .map((e) => ({ date: e.getDate(), parasha: e.render('he-x-NoNikud').replace('פרשת ', ''), event: e }));
}

export function parashaReading(shabbat: HDate, il: boolean, parasha: string): Reading | null {
  const l = pickLeyning(shabbat, il, 'shabbat');
  return l ? toReading(l, shabbat, `פרשת ${parasha}`) : null;
}

/** Next Shabbat (within about a year) on which the parasha is read, alone or combined. */
function nextReadingDate(name: string, from: Date, il: boolean): HDate | null {
  const end = new Date(from.getTime() + 400 * 864e5);
  const ev = HebrewCalendar.calendar({ start: from, end, sedrot: true, noHolidays: true, il }).find(
    (e) => e.getFlags() & flags.PARSHA_HASHAVUA && (e as Event & { parsha: string[] }).parsha.includes(name),
  );
  return ev ? ev.getDate() : null;
}

/** Any parasha by name: its own aliyot and haftarah, dated to when it is next read. */
export function parashaByName(name: string, from: Date, il: boolean): Reading {
  const info = PARASHIYOT.find((p) => p.name === name)!;
  return toReading(getLeyningForParsha(name), nextReadingDate(name, from, il), `פרשת ${info.label}`);
}

export const portionRefHe = (p: Portion) => p.ranges.map(formatRefHe).join('; ');
