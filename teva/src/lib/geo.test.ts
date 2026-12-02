import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greatCircleBearing, haversineKm, KOTEL, turnAdvice, norm180 } from './geo.ts';

test('bearing from Tel Aviv to the Kotel is roughly east-south-east', () => {
  const b = greatCircleBearing(32.0853, 34.7818, KOTEL.lat, KOTEL.lon);
  assert.ok(b > 120 && b < 135, `got ${b}`);
});

test('bearing from New York to the Kotel is north-east (great circle, not rhumb line)', () => {
  const b = greatCircleBearing(40.7128, -74.006, KOTEL.lat, KOTEL.lon);
  assert.ok(b > 50 && b < 60, `got ${b}`);
});

test('haversine distance Tel Aviv–Kotel ≈ 54 km', () => {
  const d = haversineKm(32.0853, 34.7818, KOTEL.lat, KOTEL.lon);
  assert.ok(Math.abs(d - 54) < 3, `got ${d}`);
});

test('turn advice', () => {
  assert.deepEqual(turnAdvice(90, 175), { kind: 'left', degrees: 85 });
  assert.deepEqual(turnAdvice(10, 350), { kind: 'right', degrees: 20 });
  assert.deepEqual(turnAdvice(100, 97), { kind: 'aligned' });
  assert.equal(norm180(270), -90);
});

test('tilt-compensated heading', async () => {
  const { headingFromEuler, declination } = await import('./geo.ts');
  // flat on a table: top edge heading = 360 - alpha
  assert.equal(Math.round(headingFromEuler(90, 0, 0)), 270);
  // held upright (beta 90) facing north: alpha 0
  assert.equal(Math.round(headingFromEuler(0, 90, 0)) % 360, 0);
  // held upright facing east: alpha 270 (alpha grows counter-clockwise)
  assert.equal(Math.round(headingFromEuler(270, 90, 0)), 90);
  assert.ok(declination(31.77, 35.23) > 4 && declination(31.77, 35.23) < 6);
  assert.equal(declination(40.7, -74), 0);
});
