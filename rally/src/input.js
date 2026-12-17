// Keyboard, gamepad and on-screen touch controls, merged into one input.
export function createInput(touchRoot) {
  const keys = new Set();
  const pressed = new Set(); // one-shot keys, cleared after each read
  const touch = { left: false, right: false, gas: false, brake: false };
  let touchUsed = matchMedia('(pointer: coarse)').matches;

  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  // Touch: each finger drives the button it is on, and can slide to the other
  // button of the same group (steer left <-> right, brake <-> gas) without lifting.
  // Each button also takes touches in a 44px strip just above it.
  const fingers = new Map(); // pointerId -> pad name
  const REACH = 44;
  const latch = { gas: 0, brake: 0 }; // a quick tap still counts for a moment
  const pads = [...touchRoot.querySelectorAll('[data-pad]')];
  const padAt = (x, y, group) => {
    for (const el of pads) {
      if (group && el.parentElement !== group) continue;
      const r = el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top - REACH && y <= r.bottom) return el;
    }
    return null;
  };
  const refresh = () => {
    for (const k of Object.keys(touch)) touch[k] = false;
    for (const name of fingers.values()) touch[name] = true;
    pads.forEach((el) => el.classList.toggle('down', [...fingers.values()].includes(el.dataset.pad)));
  };
  const press = (id, el) => {
    const name = el.dataset.pad;
    if (fingers.get(id) === name) return;
    fingers.set(id, name);
    if (name === 'gas') latch.gas = performance.now() + 90;
    if (name === 'brake') latch.brake = performance.now() + 72;
    refresh();
  };
  addEventListener('pointerdown', (e) => {
    if (touchRoot.hidden) return;
    const el = padAt(e.clientX, e.clientY);
    if (!el) return;
    touchUsed = true;
    fingers.set(e.pointerId, null);
    e.preventDefault();
    press(e.pointerId, el);
  });
  addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    const cur = pads.find((p) => p.dataset.pad === fingers.get(e.pointerId));
    const el = padAt(e.clientX, e.clientY, cur?.parentElement);
    if (el) press(e.pointerId, el);
  });
  const lift = (e) => { if (fingers.delete(e.pointerId)) refresh(); };
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  addEventListener('blur', () => { fingers.clear(); refresh(); });
  addEventListener('touchstart', () => { touchUsed = true; }, { passive: true });

  let padUp = false;
  const any = (...codes) => codes.some((c) => keys.has(c));
  const once = (...codes) => codes.some((c) => pressed.has(c));

  return {
    isTouch: () => touchUsed,
    read() {
      const now = performance.now();
      const gas = any('ArrowUp', 'KeyW') || touch.gas || now < latch.gas;
      const brk = any('ArrowDown', 'KeyS', 'Space') || touch.brake || now < latch.brake;
      let throttle = gas ? 1 : 0;
      let brake = brk ? 1 : 0;
      let steer = (any('ArrowRight', 'KeyD') || touch.right ? 1 : 0) - (any('ArrowLeft', 'KeyA') || touch.left ? 1 : 0);
      let handbrake = false;
      let restart = false;
      const pad = navigator.getGamepads?.()[0];
      if (pad) {
        const ax = pad.axes[0] ?? 0;
        if (Math.abs(ax) > 0.12) steer = ax;
        throttle = Math.max(throttle, pad.buttons[7]?.value ?? 0);
        brake = Math.max(brake, pad.buttons[6]?.value ?? 0);
        handbrake = !!pad.buttons[2]?.pressed;
        const up = !!pad.buttons[12]?.pressed;
        restart = up && !padUp;
        padUp = up;
      }
      // Gas and brake together: handbrake while staying on the gas.
      if (throttle > 0 && brake > 0) { handbrake = true; brake = 0; }
      const out = {
        throttle, brake, steer, handbrake,
        reset: once('KeyR'),
        restart: once('Enter'),
        padRestart: restart,
        pause: once('Escape', 'KeyP'),
      };
      pressed.clear();
      return out;
    },
  };
}
