import { HDate, HebrewCalendar, months } from '@hebcal/core';
import type { Season } from '../data/prayers';

const isGregLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** Seasonal inserts for the Amidah and festival additions for a given day. */
export function seasonFor(date: Date, il: boolean): Season {
  const hd = new HDate(date);
  const year = hd.getFullYear();
  const after = (d: number, m: number) => hd.deltaDays(new HDate(d, m, year)) >= 0;
  const beforePesach = !after(15, months.NISAN);

  const winter = after(22, months.TISHREI) && beforePesach;

  let talUmatar: boolean;
  if (il) talUmatar = after(7, months.CHESHVAN) && beforePesach;
  else {
    const gy = new HDate(1, months.TISHREI, year).greg().getFullYear();
    const start = new Date(gy, 11, isGregLeap(gy + 1) ? 5 : 4);
    talUmatar = date >= start && beforePesach;
  }

  const chanukahStart = new HDate(25, months.KISLEV, year);
  const sinceChanukah = hd.deltaDays(chanukahStart);
  const chanukah = sinceChanukah >= 0 && sinceChanukah <= 7;

  const purim = (HebrewCalendar.getHolidaysOnDate(hd, il) ?? []).some((e) => e.getDesc() === 'Purim');
  const roshChodesh = hd.getDate() === 1 || hd.getDate() === 30;

  return { winter, talUmatar, chanukah, purim, roshChodesh, il };
}
