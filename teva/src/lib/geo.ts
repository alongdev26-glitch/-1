// Pure geometry helpers for the prayer compass. No imports, so node --test can load this file directly.

export const KOTEL = { lat: 31.7767, lon: 35.2345 };
const EARTH_RADIUS_KM = 6371.0088;

const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;

/** Normalize any angle to the range [0, 360). */
export function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Normalize to (-180, 180]: negative means the target is to the left. */
export function norm180(deg: number): number {
  const d = norm360(deg);
  return d > 180 ? d - 360 : d;
}

/** Initial great-circle bearing from point 1 to point 2, in degrees from true north. */
export function greatCircleBearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lon2 - lon1);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return norm360(toDeg(Math.atan2(y, x)));
}

/** Haversine distance in kilometres. */
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(Δλ / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

export type TurnAdvice = { kind: 'aligned' } | { kind: 'left' | 'right'; degrees: number };

/**
 * How far the user should turn, given the bearing to the Kotel and the phone's heading
 * (both relative to true north). Within `tolerance` degrees counts as aligned.
 */
export function turnAdvice(bearing: number, heading: number, tolerance = 5): TurnAdvice {
  const delta = norm180(bearing - heading);
  if (Math.abs(delta) <= tolerance) return { kind: 'aligned' };
  return delta < 0 ? { kind: 'left', degrees: Math.round(-delta) } : { kind: 'right', degrees: Math.round(delta) };
}
