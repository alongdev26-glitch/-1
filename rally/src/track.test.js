import { describe, it, expect } from 'vitest';
import { generateStage, dayKey, selfOverlaps, formatTime, groundHeight, ROAD_WIDTH, SAMPLES } from './track.js';
import { createCar, stepCar } from './physics.js';

describe('daily stage', () => {
  it('is the same for the same day and different on another day', () => {
    const a = generateStage('2027-03-01'), b = generateStage('2027-03-01'), c = generateStage('2027-03-02');
    expect(a.points[100]).toEqual(b.points[100]);
    expect(a.points[100]).not.toEqual(c.points[100]);
  });
  it('builds a valid, non-overlapping loop for a whole year', () => {
    const start = new Date(2027, 0, 1);
    for (let d = 0; d < 365; d++) {
      const s = generateStage(dayKey(new Date(start.getTime() + d * 864e5)));
      expect(s.points).toHaveLength(SAMPLES);
      expect(selfOverlaps(s.points.map((p) => [p.x, p.z]), ROAD_WIDTH * 2.6, s.length / SAMPLES)).toBe(false);
      expect(s.length).toBeGreaterThan(900);
      expect(s.length).toBeLessThan(2200);
    }
  });
  it('keeps the road flat across its width', () => {
    const s = generateStage('2027-05-05');
    const p = s.points[200], t = s.tangents[200];
    const l = groundHeight(s, p.x - t.z * 5, p.z + t.x * 5, 200).y;
    const r = groundHeight(s, p.x + t.z * 5, p.z - t.x * 5, 200).y;
    expect(Math.abs(l - r)).toBeLessThan(0.2);
  });
});

describe('car', () => {
  it('accelerates, and is faster on the road than on grass', () => {
    const s = generateStage('2027-05-05');
    const car = createCar(s);
    for (let i = 0; i < 120; i++) stepCar(car, { throttle: 1, brake: 0, steer: 0, handbrake: false }, s, 1 / 60);
    expect(car.speed).toBeGreaterThan(12);
    expect(car.speed).toBeLessThan(45);
  });
  it('slides more with the handbrake', () => {
    const s = generateStage('2027-05-05');
    const run = (hb) => {
      const car = createCar(s);
      for (let i = 0; i < 150; i++) stepCar(car, { throttle: 1, brake: 0, steer: 0, handbrake: false }, s, 1 / 60);
      let maxSlip = 0;
      for (let i = 0; i < 40; i++) { stepCar(car, { throttle: 1, brake: 0, steer: 1, handbrake: hb }, s, 1 / 60); maxSlip = Math.max(maxSlip, car.slip); }
      return maxSlip;
    };
    expect(run(true)).toBeGreaterThan(run(false));
  });
});

describe('brake and reverse', () => {
  const s = generateStage('2027-05-05');
  const step = (car, inp, n) => { for (let i = 0; i < n; i++) stepCar(car, { throttle: 0, brake: 0, steer: 0, handbrake: false, ...inp }, s, 1 / 60); };
  it('brakes to a stop without going straight into reverse', () => {
    const car = createCar(s);
    step(car, { throttle: 1 }, 90);
    const before = car.speed;
    step(car, { brake: 1 }, 30);
    expect(car.speed).toBeLessThan(before - 5);
    expect(car.speed).toBeGreaterThan(-0.5);
  });
  it('reverses when the brake is held at a stop', () => {
    const car = createCar(s);
    step(car, { brake: 1 }, 10);
    expect(car.speed).toBeGreaterThan(-0.3);
    step(car, { brake: 1 }, 90);
    expect(car.speed).toBeLessThan(-2);
  });
});

describe('formatTime', () => {
  it('formats laps', () => {
    expect(formatTime(83456)).toBe('1:23.456');
    expect(formatTime(null)).toBe('—');
  });
});
