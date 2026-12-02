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

/**
 * Compass heading (degrees from magnetic north) from a browser's absolute device orientation, with
 * tilt compensation: lying flat, it is the direction of the top edge; held upright, the direction
 * the back of the phone faces (where the person is looking). Formula from the W3C
 * DeviceOrientation spec's compass example, blended to the flat case where it degenerates.
 */
export function headingFromEuler(alpha: number, beta: number, gamma: number): number {
  const flat = norm360(360 - alpha);
  if (Math.abs(beta) < 35 && Math.abs(gamma) < 35) return flat;
  const r = Math.PI / 180;
  const cY = Math.cos(gamma * r);
  const cZ = Math.cos(alpha * r);
  const sX = Math.sin(beta * r);
  const sY = Math.sin(gamma * r);
  const sZ = Math.sin(alpha * r);
  const Vx = -cZ * sY - sZ * sX * cY;
  const Vy = -sZ * sY + cZ * sX * cY;
  if (Math.abs(Vx) < 1e-6 && Math.abs(Vy) < 1e-6) return flat;
  let h = Math.atan(Vx / Vy);
  if (Vy < 0) h += Math.PI;
  else if (Vx < 0) h += 2 * Math.PI;
  return norm360(toDeg(h));
}

/**
 * Magnetic declination (true north minus magnetic north), approximate. Over Israel it is about
 * 4.5°–5.5° east (2025–2027); elsewhere 0 is used, as without a world magnetic model we can't do better.
 */
export function declination(lat: number, lon: number): number {
  const israelish = lat > 29 && lat < 34 && lon > 34 && lon < 36.5;
  return israelish ? 4.5 + (lat - 29.5) * 0.25 : 0;
}
