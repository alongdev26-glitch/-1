// Automatic word timing for a chanted reading, from the loudness of the audio alone.
// Pure functions with no imports, so node --test can load this file directly.
//
// How it works: find where the reader is chanting (trim silence), find the pauses, put each verse
// end on the pause nearest to where it is expected, then spread the words of each verse by their
// length, snapping a word's start to the end of a pause when one is close.

export type AlignToken = { text: string; verseStart?: number };

export type AlignResult = {
  timings: number[];
  /** Words per second of chanting; usually 1–3.5 for Torah reading. */
  rate: number;
  /** True when the audio's shape doesn't fit this text (probably a different portion). */
  mismatch: boolean;
  /** Share of verse ends that fall on a pause in the audio (0–1). */
  fit?: number;
};

type Pause = { start: number; end: number };

const MARKS = /[֑-ׇ]/g;

/** Root-mean-square loudness per frame. */
export function envelope(samples: Float32Array, sampleRate: number, frameSec = 0.01): Float32Array {
  const n = Math.max(1, Math.floor(sampleRate * frameSec));
  const frames = Math.floor(samples.length / n);
  const out = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let i = f * n; i < (f + 1) * n; i++) sum += samples[i] * samples[i];
    out[f] = Math.sqrt(sum / n);
  }
  return out;
}

function percentile(a: Float32Array, p: number): number {
  const s = Array.from(a).sort((x, y) => x - y);
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1))))] ?? 0;
}

const weight = (t: AlignToken) => t.text.replace(MARKS, '').replace(/[^א-ת]/g, '').length + 1.5;

/**
 * Word starts across [from, to): the first word starts at `from`; each next start is expected after
 * the previous word's share of the remaining time, and moves to the nearest pause end close to it.
 */
function spread(ws: number[], from: number, to: number, pauses: Pause[]): number[] {
  const out: number[] = [from];
  let prev = from;
  for (let i = 1; i < ws.length; i++) {
    const remaining = ws.slice(i - 1).reduce((a, b) => a + b, 0) || 1;
    const dur = ((to - prev) * ws[i - 1]) / remaining;
    const expected = prev + dur;
    let best: number | null = null;
    for (const p of pauses) {
      if (p.end <= prev + 0.05 || p.end >= to - 0.05) continue;
      if (Math.abs(p.end - expected) > dur * 0.6) continue;
      if (best === null || Math.abs(p.end - expected) < Math.abs(best - expected)) best = p.end;
    }
    const t = Math.max(best ?? expected, prev + 0.05);
    out.push(t);
    prev = t;
  }
  return out;
}

export function alignFromEnvelope(env: Float32Array, frameSec: number, tokens: AlignToken[]): AlignResult {
  if (!tokens.length || !env.length) return { timings: [], rate: 0, mismatch: true };
  const floor = percentile(env, 0.1);
  const peak = percentile(env, 0.95);
  const thr = floor + 0.18 * (peak - floor);

  let first = 0;
  while (first < env.length && env[first] < thr) first++;
  let last = env.length - 1;
  while (last > first && env[last] < thr) last--;
  const start = first * frameSec;
  const end = (last + 1) * frameSec;

  const pauses: Pause[] = [];
  let run = -1;
  for (let f = first; f <= last; f++) {
    if (env[f] < thr) {
      if (run < 0) run = f;
    } else if (run >= 0) {
      if ((f - run) * frameSec >= 0.04) pauses.push({ start: run * frameSec, end: f * frameSec });
      run = -1;
    }
  }

  const ws = tokens.map(weight);
  const totalW = ws.reduce((a, b) => a + b, 0);
  // Verse boundaries: index of each verse's first word, except the first verse.
  const bounds = tokens.map((t, i) => (i > 0 && t.verseStart !== undefined ? i : -1)).filter((i) => i > 0);
  const cum: number[] = [];
  ws.reduce((a, w, i) => ((cum[i] = a), a + w), 0);

  const anchors: number[] = []; // time at which each boundary's first word starts
  const verseEnds: number[] = []; // when the previous verse's chanting stops (the pause start)
  const longPauses = pauses.filter((p) => p.end - p.start >= 0.3);
  let minT = start;
  const verseDur = (end - start) / (bounds.length + 1);
  let closeFits = 0; // verse ends that land right on a long pause: the text's shape matches the audio
  for (const b of bounds) {
    const expected = start + ((end - start) * cum[b]) / totalW;
    let best: Pause | null = null;
    for (const p of longPauses) {
      if (p.end <= minT + 0.2) continue;
      if (Math.abs(p.end - expected) > verseDur * 0.45) continue;
      if (!best || Math.abs(p.end - expected) < Math.abs(best.end - expected)) best = p;
    }
    if (best && Math.abs(best.end - expected) <= verseDur * 0.2) closeFits++;
    const t = best ? best.end : Math.max(expected, minT + 0.2);
    anchors.push(t);
    verseEnds.push(best ? best.start : t);
    minT = t;
  }

  const timings: number[] = [];
  const segStarts = [start, ...anchors];
  const segEnds = [...verseEnds, end];
  const starts = [0, ...bounds, tokens.length];
  for (let s = 0; s < starts.length - 1; s++) {
    const seg = ws.slice(starts[s], starts[s + 1]);
    timings.push(...spread(seg, segStarts[s], segEnds[s], pauses));
  }

  const rate = tokens.length / Math.max(0.1, end - start);
  const verses = bounds.length + 1;
  const fit = bounds.length ? closeFits / bounds.length : 1;
  const mismatch =
    rate < 0.6 || rate > 4.5 || (verses >= 3 && (longPauses.length < verses * 0.35 || longPauses.length > verses * 6 || fit < 0.6));
  return { timings, rate, mismatch, fit };
}

/** Fallback when the audio can't be decoded on this device: spread words over the duration. */
export function alignByDuration(duration: number, tokens: AlignToken[]): AlignResult {
  const start = Math.min(1, duration * 0.03);
  const end = Math.max(start + 0.5, duration * 0.98);
  const ws = tokens.map(weight);
  const total = ws.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const timings = ws.map((w) => {
    const t = start + ((end - start) * acc) / total;
    acc += w;
    return t;
  });
  const rate = tokens.length / Math.max(0.1, end - start);
  return { timings, rate, mismatch: rate < 0.6 || rate > 4.5 };
}
