// Keyboard, gamepad and on-screen touch controls, merged into one input.
export function createInput(touchRoot) {
  const keys = new Set();
  const pressed = new Set(); // one-shot keys, cleared after each read
  const touch = { left: false, right: false, gas: false, brake: false, hand: false };
  let touchUsed = matchMedia('(pointer: coarse)').matches;

  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  // Touch pads: each button tracks its own pointers so several fingers work.
  touchRoot.querySelectorAll('[data-pad]').forEach((el) => {
    const name = el.dataset.pad;
    const ids = new Set();
    const set = () => { touch[name] = ids.size > 0; el.classList.toggle('down', ids.size > 0); };
    el.addEventListener('pointerdown', (e) => { touchUsed = true; ids.add(e.pointerId); el.setPointerCapture(e.pointerId); set(); e.preventDefault(); });
    const up = (e) => { ids.delete(e.pointerId); set(); };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
  });
  addEventListener('touchstart', () => { touchUsed = true; }, { passive: true });

  const any = (...codes) => codes.some((c) => keys.has(c));
  const once = (...codes) => codes.some((c) => pressed.has(c));

  return {
    isTouch: () => touchUsed,
    read() {
      let throttle = any('ArrowUp', 'KeyW') || touch.gas ? 1 : 0;
      let brake = any('ArrowDown', 'KeyS') || touch.brake ? 1 : 0;
      let steer = (any('ArrowRight', 'KeyD') || touch.right ? 1 : 0) - (any('ArrowLeft', 'KeyA') || touch.left ? 1 : 0);
      let handbrake = any('Space') || touch.hand;
      const pad = navigator.getGamepads?.()[0];
      if (pad) {
        const ax = pad.axes[0] ?? 0;
        if (Math.abs(ax) > 0.12) steer = ax;
        throttle = Math.max(throttle, pad.buttons[7]?.value ?? 0, pad.buttons[0]?.pressed ? 1 : 0);
        brake = Math.max(brake, pad.buttons[6]?.value ?? 0);
        handbrake = handbrake || !!pad.buttons[2]?.pressed || !!pad.buttons[5]?.pressed;
      }
      const out = {
        throttle, brake, steer, handbrake,
        reset: once('KeyR'),
        restart: once('Enter'),
        pause: once('Escape', 'KeyP'),
      };
      pressed.clear();
      return out;
    },
  };
}
