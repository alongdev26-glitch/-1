// Every sound in the game is synthesized here with Web Audio: no recordings are bundled.
let ctx = null;
let master, sfxBus, musicBus, reverb, noiseBuf;
let soundOn = true;
let musicOn = true;
let musicTimer = null;
let nextBarTime = 0;
let barIndex = 0;

export function setSound(on) { soundOn = on; }
export function setMusic(on) {
  musicOn = on;
  if (!ctx) return;
  if (on) startMusic();
  else stopMusic();
}

/** Create or resume the audio context. Must run inside a user gesture the first time. */
export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    reverb = ctx.createConvolver();
    reverb.buffer = impulse(2.8, 2.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    reverb.connect(wet).connect(master);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.55;
    sfxBus.connect(master);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  if (musicOn) startMusic();
}

export function pauseAll() { if (ctx && ctx.state === 'running') ctx.suspend(); }
export function resumeAll() { if (ctx && ctx.state === 'suspended') ctx.resume(); }

function impulse(seconds, decay) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const ch = buf.getChannelData(c);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

const ready = () => ctx && soundOn && ctx.state === 'running';

function env(g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function tone(freq, t, { type = 'sine', a = 0.005, d = 0.6, peak = 0.2, bus = sfxBus, wet = 0, detune = 0 } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.detune.value = detune;
  env(g, t, a, peak, d);
  o.connect(g).connect(bus);
  if (wet) {
    const w = ctx.createGain();
    w.gain.value = wet;
    g.connect(w).connect(reverb);
  }
  o.start(t);
  o.stop(t + a + d + 0.05);
  return o;
}

function noise(t, dur, { type = 'bandpass', f0 = 1000, f1 = f0, q = 1, peak = 0.3, a = 0.005, bus = sfxBus } = {}) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain();
  env(g, t, a, peak, dur);
  s.connect(f).connect(g).connect(bus);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.05);
}

/** Pencil on paper. */
export function tick() {
  if (!ready()) return;
  const t = ctx.currentTime;
  noise(t, 0.035, { f0: 3800, f1: 2600, q: 1.4, peak: 0.22 });
}

export function select() {
  if (!ready()) return;
  const t = ctx.currentTime;
  noise(t, 0.03, { f0: 4200, q: 2, peak: 0.16 });
  tone(1320, t, { d: 0.12, peak: 0.04 });
}

/** Crystal chimes for a new discovery. */
export function chime() {
  if (!ready()) return;
  const t = ctx.currentTime;
  [1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => {
    tone(f, t + i * 0.07, { d: 1.4, peak: 0.12, wet: 0.8 });
    tone(f * 2.01, t + i * 0.07, { d: 0.6, peak: 0.03, wet: 0.5 });
  });
}

/** A soft, round "poof" for a combination that does not exist. */
export function poof() {
  if (!ready()) return;
  const t = ctx.currentTime;
  noise(t, 0.38, { type: 'lowpass', f0: 1400, f1: 180, q: 0.7, peak: 0.35, a: 0.012 });
  const o = tone(190, t, { d: 0.25, peak: 0.12 });
  o.frequency.exponentialRampToValueAtTime(70, t + 0.25);
}

export function page() {
  if (!ready()) return;
  const t = ctx.currentTime;
  noise(t, 0.3, { f0: 700, f1: 3200, q: 0.8, peak: 0.12, a: 0.04 });
}

/** A soft landing thump with a sparkle, when a discovery arrives on the island. */
export function land() {
  if (!ready()) return;
  const t = ctx.currentTime;
  const o = tone(240, t, { d: 0.18, peak: 0.12 });
  o.frequency.exponentialRampToValueAtTime(90, t + 0.16);
  noise(t, 0.08, { type: 'lowpass', f0: 900, f1: 300, peak: 0.12 });
  tone(1568, t + 0.12, { d: 0.5, peak: 0.05, wet: 0.7 });
  tone(2093, t + 0.2, { d: 0.6, peak: 0.04, wet: 0.7 });
}

export function already() {
  if (!ready()) return;
  const t = ctx.currentTime;
  tone(880, t, { d: 0.25, peak: 0.08, wet: 0.3 });
  tone(1108, t + 0.09, { d: 0.35, peak: 0.07, wet: 0.3 });
}

export function nudge() {
  if (!ready()) return;
  const t = ctx.currentTime;
  tone(330, t, { type: 'triangle', d: 0.12, peak: 0.08 });
}

/** Short trumpet flourish for a finished mission. */
export function fanfare() {
  if (!ready()) return;
  const t = ctx.currentTime;
  const notes = [[392, 0, 0.14], [523.3, 0.14, 0.14], [659.3, 0.28, 0.14], [784, 0.42, 0.6]];
  for (const [f, at, d] of notes) {
    const o = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = f;
    lp.type = 'lowpass';
    lp.frequency.value = 2200;
    env(g, t + at, 0.03, 0.09, d);
    o.connect(lp).connect(g).connect(sfxBus);
    const w = ctx.createGain();
    w.gain.value = 0.4;
    g.connect(w).connect(reverb);
    o.start(t + at);
    o.stop(t + at + d + 0.1);
  }
}

/** A bell for the opening screen. */
export function bell() {
  if (!ready()) return;
  const t = ctx.currentTime;
  [[1, 0.16], [2.0, 0.06], [2.76, 0.05], [5.4, 0.02]].forEach(([m, p]) => tone(523.25 * m, t, { d: 2.6, peak: p, wet: 0.9 }));
}

/** A little extra on top of the chime, depending on the group. */
export function groupVoice(group) {
  if (!ready()) return;
  const t = ctx.currentTime + 0.05;
  if (group === 'nature' || group === 'weather') {
    for (let i = 0; i < 3; i++) {
      const o = tone(320, t + i * 0.09, { d: 0.07, peak: 0.1 });
      o.frequency.exponentialRampToValueAtTime(950 + i * 120, t + i * 0.09 + 0.06);
    }
  } else if (group === 'base' || group === 'energy') {
    noise(t, 0.45, { type: 'lowpass', f0: 300, f1: 2600, q: 1.5, peak: 0.16, a: 0.08 });
  } else if (group === 'animals') {
    for (let i = 0; i < 2; i++) {
      const o = tone(2100, t + i * 0.13, { d: 0.08, peak: 0.07 });
      o.frequency.exponentialRampToValueAtTime(3400, t + i * 0.13 + 0.07);
    }
  } else if (group === 'plants' || group === 'agriculture') {
    tone(784, t, { type: 'triangle', d: 0.4, peak: 0.07, wet: 0.5 });
    tone(1175, t + 0.08, { type: 'triangle', d: 0.4, peak: 0.05, wet: 0.5 });
  }
}

// ---------- Music: harp, flute and a soft pad, generated in a fixed 40-bar loop (about 2.5 minutes). ----------

const BPM = 66;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const LOOP_BARS = 40;
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
// D major / B minor colours: Dmaj9, Bm7, Gmaj7, Asus4, Dmaj9, F#m7, Gmaj7, A
const CHORDS = [
  [50, 57, 61, 64, 66], [47, 54, 57, 62, 66], [43, 50, 54, 59, 62], [45, 52, 57, 62, 64],
  [50, 57, 61, 64, 69], [42, 49, 54, 57, 61], [43, 50, 55, 59, 66], [45, 52, 57, 61, 64],
];
const PENTA = [62, 64, 66, 69, 71, 74, 76, 78];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pluck(f, t, peak) {
  tone(f, t, { type: 'triangle', a: 0.004, d: 2.2, peak, bus: musicBus, wet: 0.7 });
  tone(f * 2, t, { a: 0.003, d: 0.9, peak: peak * 0.35, bus: musicBus, wet: 0.5 });
}

function pad(notes, t) {
  for (const n of notes.slice(1, 4)) {
    const o = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = midi(n);
    o.detune.value = (Math.random() - 0.5) * 8;
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.018, t + 1.4);
    g.gain.linearRampToValueAtTime(0.012, t + BAR - 0.4);
    g.gain.linearRampToValueAtTime(0.0001, t + BAR + 1.2);
    o.connect(lp).connect(g).connect(musicBus);
    const w = ctx.createGain();
    w.gain.value = 0.6;
    g.connect(w).connect(reverb);
    o.start(t);
    o.stop(t + BAR + 1.3);
  }
}

function flute(f, t, dur) {
  const o = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.value = f;
  lfo.frequency.value = 5;
  depth.gain.value = f * 0.006;
  lfo.connect(depth).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.03, t + 0.18);
  g.gain.linearRampToValueAtTime(0.022, t + dur * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(musicBus);
  const w = ctx.createGain();
  w.gain.value = 0.8;
  g.connect(w).connect(reverb);
  o.start(t); lfo.start(t);
  o.stop(t + dur + 0.1); lfo.stop(t + dur + 0.1);
}

function scheduleBar(i, t) {
  const bar = i % LOOP_BARS;
  const chord = CHORDS[bar % CHORDS.length];
  const r = rng(1000 + bar);
  pad(chord, t);
  // Piano-like bass on the downbeat.
  tone(midi(chord[0] - 12), t, { type: 'sine', a: 0.01, d: 3.2, peak: 0.05, bus: musicBus, wet: 0.4 });
  // Harp arpeggio in eighth notes, thinning out in the quiet bars.
  const sparse = bar >= 32;
  for (let s = 0; s < 8; s++) {
    if (sparse && s % 2) continue;
    if (r() < 0.18) continue;
    const up = (bar >> 1) % 2 === 0;
    const idx = up ? s % chord.length : (chord.length - 1 - (s % chord.length));
    const n = chord[idx] + 12 + (s >= 5 ? 12 : 0);
    pluck(midi(n), t + s * (BEAT / 2), 0.035 + r() * 0.015);
  }
  // Flute phrases in bars 8-15 and 24-31.
  if ((bar >= 8 && bar < 16) || (bar >= 24 && bar < 32)) {
    let at = 0;
    while (at < 4) {
      const len = [1, 1.5, 2][Math.floor(r() * 3)];
      if (r() > 0.3) flute(midi(PENTA[Math.floor(r() * PENTA.length)] + 12), t + at * BEAT, Math.min(len, 4 - at) * BEAT);
      at += len;
    }
  }
}

function startMusic() {
  if (!ctx || musicTimer) return;
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
  musicBus.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 2.5);
  nextBarTime = ctx.currentTime + 0.2;
  musicTimer = setInterval(() => {
    while (nextBarTime < ctx.currentTime + 1.5) {
      scheduleBar(barIndex++, nextBarTime);
      nextBarTime += BAR;
    }
  }, 250);
}

function stopMusic() {
  if (!ctx) return;
  clearInterval(musicTimer);
  musicTimer = null;
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
  musicBus.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
}
