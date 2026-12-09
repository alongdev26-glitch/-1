export type City = {
  id: string;
  label: string;
  lat: number;
  lon: number;
  tz: string;
  il: boolean;
  elevation?: number;
  /** For a GPS fix: the listed city it is near, whose local customs (e.g. candle-lighting minutes) apply. */
  near?: string;
};

export const CITIES: City[] = [
  { id: 'Jerusalem', label: 'ירושלים', lat: 31.76904, lon: 35.21633, tz: 'Asia/Jerusalem', il: true, elevation: 786 },
  { id: 'Tel Aviv', label: 'תל אביב', lat: 32.08088, lon: 34.78057, tz: 'Asia/Jerusalem', il: true },
  { id: 'Haifa', label: 'חיפה', lat: 32.81841, lon: 34.9885, tz: 'Asia/Jerusalem', il: true },
  { id: 'Bnei Brak', label: 'בני ברק', lat: 32.08074, lon: 34.8338, tz: 'Asia/Jerusalem', il: true },
  { id: 'Beer Sheva', label: 'באר שבע', lat: 31.25181, lon: 34.7913, tz: 'Asia/Jerusalem', il: true },
  { id: 'Tzfat', label: 'צפת', lat: 32.96465, lon: 35.496, tz: 'Asia/Jerusalem', il: true },
  { id: 'Eilat', label: 'אילת', lat: 29.55805, lon: 34.94821, tz: 'Asia/Jerusalem', il: true },
  { id: 'New York', label: 'ניו יורק', lat: 40.71427, lon: -74.00597, tz: 'America/New_York', il: false },
  { id: 'London', label: 'לונדון', lat: 51.50853, lon: -0.12574, tz: 'Europe/London', il: false },
  { id: 'Paris', label: 'פריז', lat: 48.85341, lon: 2.3488, tz: 'Europe/Paris', il: false },
  { id: 'Los Angeles', label: 'לוס אנג׳לס', lat: 34.05223, lon: -118.24368, tz: 'America/Los_Angeles', il: false },
];

export const cityById = (id: string) => CITIES.find((c) => c.id === id) ?? CITIES[0];

export type GpsPlace = { lat: number; lon: number; il: boolean; label: string };

/** Rough test for the Land of Israel (for holidays and the reading cycle). */
export function inIsrael(lat: number, lon: number): boolean {
  return lat > 29.45 && lat < 33.35 && lon > 34.2 && lon < 35.95;
}

/** Name for a GPS fix: "המיקום שלי · ליד אילת" when a known city is within 30 km. */
export function gpsLabel(lat: number, lon: number): string {
  const near = nearestCity(lat, lon, 30);
  return near ? `ליד ${near.label}` : 'המיקום שלי';
}

/** The listed city closest to a point, if it is within `km`. */
export function nearestCity(lat: number, lon: number, km: number): City | null {
  const R = 6371;
  const d = (c: City) => {
    const dLat = ((c.lat - lat) * Math.PI) / 180;
    const dLon = ((c.lon - lon) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat * Math.PI) / 180) * Math.cos((c.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  };
  const near = [...CITIES].sort((a, b) => d(a) - d(b))[0];
  return near && d(near) < km ? near : null;
}

/** The place the app uses: the saved GPS fix when the user synced it, otherwise a city from the list. */
export function resolveCity(p: { city: string; gps: GpsPlace | null }): City {
  if (p.city === 'gps' && p.gps) {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || (p.gps.il ? 'Asia/Jerusalem' : 'UTC');
    // Near Jerusalem or Haifa, their candle-lighting custom (40 / 30 minutes) applies here too.
    const near = nearestCity(p.gps.lat, p.gps.lon, 20)?.id;
    return { id: 'gps', label: p.gps.label, lat: p.gps.lat, lon: p.gps.lon, tz: p.gps.il ? 'Asia/Jerusalem' : tz, il: p.gps.il, near };
  }
  return cityById(p.city);
}
