// Which of the siddur's "only on some days" additions apply on a given day (see the `o` tags written
// by scripts/build-siddur.mjs). Seasons follow the custom in the Land of Israel.
import { HDate, HebrewCalendar, flags, months } from '@hebcal/core';

export type Occasion =
  | 'aseret' | 'miracles' | 'chanukah' | 'purim' | 'fast' | 'rc' | 'shabbat'
  | 'summer' | 'winter' | 'rain' | 'dew' | 'law'
  | 'weekday' | 'yomtov' | 'rh' | 'sukkot'
  | 'notachanun' | 'erevshabbat' | 'motzash' | 'av9'
  /** A custom only some keep ("יש נוהגים", "מי שרוצה"): starts folded. */
  | 'custom'
  /** Said only sometimes by choice (zimun): always starts folded. */
  | 'zimun';

export const OCCASION_LABEL: Record<Occasion, string> = {
  aseret: 'בעשרת ימי תשובה',
  miracles: 'בחנוכה ובפורים',
  chanukah: 'בחנוכה',
  purim: 'בפורים',
  fast: 'בתענית ציבור',
  rc: 'בראש חודש ובחול המועד',
  shabbat: 'בשבת',
  summer: 'בקיץ (מוריד הטל)',
  winter: 'בחורף (משיב הרוח)',
  rain: 'בחורף (טל ומטר)',
  dew: 'בקיץ (ברכה)',
  law: 'הלכה: מי ששכח או טעה',
  weekday: 'בימי חול',
  yomtov: 'ביום טוב',
  rh: 'בראש השנה',
  sukkot: 'בסוכות',
  zimun: 'זימון · כשאכלו שלושה או יותר',
  notachanun: 'בימים שאין אומרים תחנון',
  erevshabbat: 'בערב שבת',
  motzash: 'במוצאי שבת',
  av9: 'בתשעה באב',
  custom: 'יש נוהגים',
};

/** Days since the given Hebrew date of this year (negative before it). */
const since = (hd: HDate, day: number, month: number) => hd.deltaDays(new HDate(day, month, hd.getFullYear()));

export function activeOccasions(date: Date = new Date(), il = true): Set<Occasion> {
  const hd = new HDate(date);
  const m = hd.getMonth();
  const d = hd.getDate();
  const on = new Set<Occasion>();
  const evFlags = HebrewCalendar.getHolidaysOnDate(hd, il)?.reduce((a, e) => a | e.getFlags(), 0) ?? 0;

  if (m === months.TISHREI && d <= 10) on.add('aseret');
  // Chanukah: 25 Kislev for eight days.
  const ch = since(hd, 25, months.KISLEV);
  if (ch >= 0 && ch < 8) on.add('chanukah');
  const ch2 = hd.deltaDays(new HDate(25, months.KISLEV, hd.getFullYear() - 1));
  if (ch2 >= 0 && ch2 < 8) on.add('chanukah');
  const adar = HDate.isLeapYear(hd.getFullYear()) ? months.ADAR_II : months.ADAR_I;
  if (m === adar && d === 14) on.add('purim');
  if (on.has('chanukah') || on.has('purim')) on.add('miracles');
  if (evFlags & (flags.MINOR_FAST | flags.MAJOR_FAST)) on.add('fast');
  if (evFlags & (flags.ROSH_CHODESH | flags.CHOL_HAMOED)) on.add('rc');
  if (hd.getDay() === 6) on.add('shabbat');
  if (evFlags & flags.CHAG) on.add('yomtov');
  if (m === months.TISHREI && d <= 2) on.add('rh');
  if (m === months.TISHREI && d >= 15 && d <= 21) on.add('sukkot');
  if (!on.has('shabbat') && !on.has('yomtov')) on.add('weekday');
  if (hd.getDay() === 5) on.add('erevshabbat');
  // Arvit on Saturday night is read from Saturday's date.
  if (hd.getDay() === 6) on.add('motzash');
  if (m === months.AV && (d === 9 || (d === 10 && hd.getDay() === 0))) on.add('av9');
  // Days without Tachanun (the common custom).
  const noTachanun =
    on.has('shabbat') || on.has('yomtov') || on.has('rc') || on.has('chanukah') || on.has('av9') ||
    (m === adar && (d === 14 || d === 15)) || m === months.NISAN ||
    (m === months.TISHREI && d >= 9) || (m === months.SIVAN && d <= 12) ||
    (m === months.IYYAR && (d === 14 || d === 18)) || (m === months.AV && d === 15) || (m === months.SHVAT && d === 15);
  if (noTachanun) on.add('notachanun');

  // משיב הרוח from Shemini Atzeret (22 Tishrei) until the first day of Pesach; ותן טל ומטר from 7 Cheshvan.
  const afterPesach = m >= months.NISAN && m < months.TISHREI && !(m === months.NISAN && d < 15);
  const winter = !afterPesach && !(m === months.TISHREI && d < 22);
  on.add(winter ? 'winter' : 'summer');
  const rain = !afterPesach && !(m === months.TISHREI) && !(m === months.CHESHVAN && d < 7);
  on.add(rain ? 'rain' : 'dew');
  return on;
}
