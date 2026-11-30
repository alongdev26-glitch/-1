export type City = { id: string; label: string; lat: number; lon: number; tz: string; il: boolean; elevation?: number };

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
