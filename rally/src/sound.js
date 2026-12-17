// Engine and gravel noise, synthesised with Web Audio (no recordings).
export function createEngineSound() {
  let ctx = null, master, osc1, osc2, filt, noiseGain, enabled = true, running = false;

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 900; filt.Q.value = 3;
    filt.connect(master);
    osc1 = ctx.createOscillator(); osc1.type = 'sawtooth';
    osc2 = ctx.createOscillator(); osc2.type = 'square';
    const g1 = ctx.createGain(); g1.gain.value = 0.35;
    const g2 = ctx.createGain(); g2.gain.value = 0.18;
    osc1.connect(g1).connect(filt); osc2.connect(g2).connect(filt);
    osc1.start(); osc2.start();
    // Gravel: filtered noise that rises when sliding.
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.6;
    noiseGain = ctx.createGain(); noiseGain.gain.value = 0;
    src.connect(bp).connect(noiseGain).connect(master);
    src.start();
  }

  // A simple 5-speed box: rpm climbs within each gear.
  const gears = [0, 9, 17, 25, 33, 50];
  function rpm(speed) {
    const v = Math.abs(speed);
    let g = 1;
    while (g < 5 && v > gears[g]) g++;
    const lo = gears[g - 1], hi = gears[g];
    return 0.25 + 0.75 * Math.min(1, (v - lo) / (hi - lo));
  }

  return {
    start(on = true) {
      enabled = on;
      if (!enabled) return;
      init();
      if (!ctx) return;
      ctx.resume();
      running = true;
      master.gain.setTargetAtTime(0.22, ctx.currentTime, 0.1);
    },
    idle() { if (ctx) master.gain.setTargetAtTime(0.06, ctx.currentTime, 0.2); },
    stop() { running = false; if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.15); },
    update(speed, throttle, slip, active) {
      if (!ctx || !running || !enabled) return;
      const r = rpm(speed);
      const f = 48 + r * 140 + throttle * 12;
      const t = ctx.currentTime;
      osc1.frequency.setTargetAtTime(f, t, 0.04);
      osc2.frequency.setTargetAtTime(f * 0.5, t, 0.04);
      filt.frequency.setTargetAtTime(500 + r * 1400 + throttle * 600, t, 0.05);
      noiseGain.gain.setTargetAtTime(active ? Math.min(0.5, slip * 0.06 + Math.abs(speed) * 0.004) : 0, t, 0.08);
    },
  };
}
