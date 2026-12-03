import { HDate, HebrewCalendar, Location, flags } from '@hebcal/core';
import type { City } from './cities';

export function locationFor(city: City): Location {
  return new Location(city.lat, city.lon, city.il, city.tz, city.label, city.il ? 'IL' : undefined, undefined, city.elevation ?? 0);
}

/** Minutes before sunset for candle lighting, by local custom: Jerusalem 40, Haifa 30, elsewhere in Israel 20. */
export function candleMinutes(city: City): number {
  if (city.id === 'Jerusalem') return 40;
  if (city.id === 'Haifa') return 30;
  return city.il ? 20 : 18;
}

/** Candle lighting (Friday) and havdalah (Saturday night) for the Shabbat on `shabbat`. */
export function shabbatTimes(shabbat: HDate, city: City): { candles: string | null; havdalah: string | null } {
  const sat = shabbat.greg();
  const fri = new Date(sat.getFullYear(), sat.getMonth(), sat.getDate() - 1);
  const evs = HebrewCalendar.calendar({ start: fri, end: sat, candlelighting: true, candleLightingMins: candleMinutes(city), location: locationFor(city), il: city.il, noHolidays: true });
  const time = (e: (typeof evs)[number]) => (e as unknown as { eventTimeStr?: string }).eventTimeStr ?? null;
  const candles = evs.find((e) => e.getFlags() & flags.LIGHT_CANDLES && e.getDate().greg().getDate() === fri.getDate());
  const havdalah = evs.find((e) => e.getDesc() === 'Havdalah');
  return { candles: candles ? time(candles) : null, havdalah: havdalah ? time(havdalah) : null };
}
