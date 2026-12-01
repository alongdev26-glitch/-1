import { KOTEL } from './geo';

export type Route = { distanceKm: number; durationMin: number; coords: [number, number][] };

/** Driving route to the Kotel from OSRM's public router (OpenStreetMap data). Null on failure. */
export async function fetchRouteToKotel(lat: number, lon: number, signal?: AbortSignal): Promise<Route | null> {
  const url =
    `https://router.project-osrm.org/route/v1/driving/${lon.toFixed(5)},${lat.toFixed(5)};${KOTEL.lon},${KOTEL.lat}` +
    '?overview=full&geometries=geojson';
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data = await res.json();
    const r = data?.routes?.[0];
    if (!r) return null;
    return {
      distanceKm: r.distance / 1000,
      durationMin: r.duration / 60,
      coords: (r.geometry.coordinates as [number, number][]).map(([x, y]) => [y, x]),
    };
  } catch {
    return null;
  }
}

export const wazeUrl = `https://waze.com/ul?ll=${KOTEL.lat},${KOTEL.lon}&navigate=yes`;
export const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${KOTEL.lat},${KOTEL.lon}&travelmode=driving`;

/** "כ-4 שעות ו-10 דקות" */
export function formatDuration(min: number): string {
  const m = Math.round(min);
  if (m < 60) return `${m} דקות`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  const hours = h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : `${h} שעות`;
  return rest ? `${hours} ו-${rest} דקות` : hours;
}
