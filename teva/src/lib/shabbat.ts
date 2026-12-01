import { HDate, HebrewCalendar, Location, flags } from '@hebcal/core';
import type { City } from './cities';

export function locationFor(city: City): Location {
  return new Location(city.lat, city.lon, city.il, city.tz, city.label, city.il ? 'IL' : undefined, undefined, city.elevation ?? 0);
}

/** Candle lighting (Friday) and havdalah (Saturday night) for the Shabbat on `shabbat`. */
export function shabbatTimes(shabbat: HDate, city: City): { candles: string | null; havdalah: string | null } {
  const sat = shabbat.greg();
  const fri = new Date(sat.getFullYear(), sat.getMonth(), sat.getDate() - 1);
  const evs = HebrewCalendar.calendar({ start: fri, end: sat, candlelighting: true, location: locationFor(city), il: city.il, noHolidays: true });
  const time = (e: (typeof evs)[number]) => (e as unknown as { eventTimeStr?: string }).eventTimeStr ?? null;
  const candles = evs.find((e) => e.getFlags() & flags.LIGHT_CANDLES && e.getDate().greg().getDate() === fri.getDate());
  const havdalah = evs.find((e) => e.getDesc() === 'Havdalah');
  return { candles: candles ? time(candles) : null, havdalah: havdalah ? time(havdalah) : null };
}
