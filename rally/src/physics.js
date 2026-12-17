// Arcade rally handling: the car slides on dirt, the handbrake throws it
// sideways, and grass slows it down. Pure logic, no rendering.
import { groundHeight, ROAD_WIDTH } from './track.js';

export const TUNING = {
  engine: 21,          // m/s² of drive at low speed
  topSpeed: 44,        // m/s (~158 km/h) on dirt
  brake: 30,
  reverse: 9,
  drag: 0.0016,        // quadratic air drag
  rolling: 0.9,        // m/s² rolling resistance
  gripRoad: 5.2,       // how fast sideways sliding is killed (1/s)
  gripGrass: 2.6,
  gripHandbrake: 0.9,
  steerRate: 2.25,     // max yaw rate at speed, rad/s
  steerSpeedFull: 9,   // m/s at which steering reaches full authority
  grassSlow: 0.55,     // fraction of top speed on grass
};

export function createCar(stage) {
  const p = stage.points[0], t = stage.tangents[0];
  return {
    x: p.x - t.x * 6, z: p.z - t.z * 6, y: p.y,
    heading: Math.atan2(t.x, t.z), // 0 = +z
    vx: 0, vz: 0, yawRate: 0,
    steer: 0, // smoothed input, -1..1 (positive = right)
    hint: 0, onRoad: true, slip: 0, speed: 0,
    pitch: 0, roll: 0,
  };
}

export function stepCar(car, input, stage, dt) {
  const T = TUNING;
  const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
  const rx = fz, rz = -fx; // right vector (x-z plane, y up)
  let vF = car.vx * fx + car.vz * fz;
  let vR = car.vx * rx + car.vz * rz;

  const g = groundHeight(stage, car.x, car.z, car.hint);
  car.hint = g.frame.index;
  const off = Math.abs(g.frame.lateral);
  car.onRoad = off < ROAD_WIDTH / 2 + 0.8;

  // Steering input smoothing (keyboard is digital; make it feel analogue).
  const target = Math.max(-1, Math.min(1, input.steer));
  const rate = target === 0 ? 7 : 4.5;
  car.steer += Math.max(-rate * dt, Math.min(rate * dt, target - car.steer));

  // Engine and brakes.
  const top = T.topSpeed * (car.onRoad ? 1 : T.grassSlow);
  let accel = 0;
  if (input.throttle > 0) {
    if (vF < -0.5) accel += T.brake * input.throttle;
    else accel += T.engine * input.throttle * Math.max(0, 1 - Math.max(0, vF) / top);
  }
  // Brake slows you to a stop; keep holding it there and you start reversing.
  if (input.brake > 0) {
    if (vF > 0.5) { accel -= T.brake * input.brake; car.reverseHold = 0; }
    else {
      car.reverseHold = (car.reverseHold || 0) + dt;
      if (car.reverseHold > 0.25 || vF < -0.5) accel -= T.reverse * input.brake * Math.max(0, 1 + vF / 12);
      else if (vF > 0) accel -= T.brake * input.brake;
    }
  } else car.reverseHold = 0;
  accel -= Math.sign(vF) * (T.rolling + T.drag * vF * vF);
  if (!car.onRoad && vF > top) accel -= (vF - top) * 1.8;
  const nvF = vF + accel * dt;
  vF = (input.throttle === 0 && input.brake === 0 && Math.sign(nvF) !== Math.sign(vF)) ? 0 : nvF;

  // Sideways grip: dirt lets the tail step out, handbrake much more.
  let grip = car.onRoad ? T.gripRoad : T.gripGrass;
  if (input.handbrake) grip = T.gripHandbrake;
  vR *= Math.exp(-grip * dt);
  // Some of the lost sideways speed carries on forwards (a drift keeps you moving).
  vF += Math.abs(vR) * (1 - Math.exp(-grip * dt)) * 0.12 * Math.sign(vF || 1);
  if (input.handbrake) vF *= Math.exp(-0.45 * dt);

  // Yaw: steering authority grows with speed; reversing flips it.
  const authority = Math.min(1, Math.abs(vF) / T.steerSpeedFull);
  const highSpeedDamp = 1 - Math.min(0.35, Math.max(0, Math.abs(vF) - 25) / 60);
  let targetYaw = car.steer * T.steerRate * authority * highSpeedDamp * Math.sign(vF);
  if (input.handbrake) targetYaw *= 1.45;
  car.yawRate += (targetYaw - car.yawRate) * Math.min(1, dt * (input.handbrake ? 5 : 8));
  car.heading += car.yawRate * dt;

  // Velocity stays in the old frame: the body turns first and the motion
  // follows through grip on the next steps. That lag is the drift.
  // A little of the forward speed is pulled round straight away so normal
  // cornering stays planted.
  const nfx = Math.sin(car.heading), nfz = Math.cos(car.heading);
  const follow = input.handbrake ? 0.15 : (car.onRoad ? 0.55 : 0.4);
  car.vx = fx * vF + rx * vR;
  car.vz = fz * vF + rz * vR;
  car.vx += (nfx * vF - fx * vF) * follow;
  car.vz += (nfz * vF - fz * vF) * follow;
  car.x += car.vx * dt;
  car.z += car.vz * dt;

  const g2 = groundHeight(stage, car.x, car.z, car.hint);
  car.hint = g2.frame.index;
  car.y = g2.y;

  // Body tilt from the ground under the wheels, plus a little lean in turns.
  const L = 1.4, W = 0.9;
  const hf = groundHeight(stage, car.x + nfx * L, car.z + nfz * L, car.hint).y;
  const hb = groundHeight(stage, car.x - nfx * L, car.z - nfz * L, car.hint).y;
  const hr = groundHeight(stage, car.x + nfz * W, car.z - nfx * W, car.hint).y;
  const hl = groundHeight(stage, car.x - nfz * W, car.z + nfx * W, car.hint).y;
  const pitch = Math.atan2(hf - hb, 2 * L);
  const roll = Math.atan2(hl - hr, 2 * W) + car.yawRate * Math.min(1, Math.abs(vF) / 30) * 0.05;
  car.pitch += (pitch - car.pitch) * Math.min(1, dt * 10);
  car.roll += (roll - car.roll) * Math.min(1, dt * 8);

  car.speed = vF;
  car.slip = Math.abs(vR);
  return car;
}

// Put the car back on the road centre, facing along it (the "reset" key).
export function resetCar(car, stage) {
  const i = car.hint;
  const p = stage.points[i], t = stage.tangents[i];
  Object.assign(car, { x: p.x, z: p.z, y: p.y, heading: Math.atan2(t.x, t.z), vx: 0, vz: 0, yawRate: 0, steer: 0 });
}
