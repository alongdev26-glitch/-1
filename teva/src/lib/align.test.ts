import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alignFromEnvelope, envelope } from './align.ts';

// Synthetic chant: each word is a tone burst; words separated by short gaps, verses by long gaps.
function synth(verses: number[][], sr = 8000) {
  const parts: number[] = [];
  const starts: number[] = [];
  const silence = (s: number) => { for (let i = 0; i < s * sr; i++) parts.push(0); };
  silence(1);
  for (const v of verses) {
    for (const len of v) {
      starts.push(parts.length / sr);
      for (let i = 0; i < len * 0.12 * sr; i++) parts.push(0.5 * Math.sin((2 * Math.PI * 220 * i) / sr));
      silence(0.06);
    }
    silence(0.6);
  }
  silence(1);
  return { samples: Float32Array.from(parts), starts, sr };
}

test('aligns words close to their true starts and finds verse ends', () => {
  const verses = [[4, 3, 5, 4, 6], [3, 4, 4, 5], [5, 3, 4, 6, 3, 4]];
  const { samples, starts, sr } = synth(verses);
  const tokens = verses.flatMap((v, vi) => v.map((len, i) => ({ text: 'א'.repeat(len), verseStart: i === 0 ? vi + 1 : undefined })));
  const env = envelope(samples, sr);
  const r = alignFromEnvelope(env, 0.01, tokens);
  assert.equal(r.timings.length, tokens.length);
  const err = r.timings.map((t, i) => Math.abs(t - starts[i]));
  assert.ok(Math.max(...err) < 0.35, `max error ${Math.max(...err).toFixed(2)}s`);
  // verse starts are exact anchors
  assert.ok(Math.abs(r.timings[5] - starts[5]) < 0.15);
  assert.ok(Math.abs(r.timings[9] - starts[9]) < 0.15);
  assert.equal(r.mismatch, false);
  for (let i = 1; i < r.timings.length; i++) assert.ok(r.timings[i] > r.timings[i - 1]);
});

test('flags a recording far too long for the text', () => {
  const { samples, sr } = synth([[4, 4, 4, 4, 4, 4, 4, 4, 4, 4], [4, 4, 4, 4, 4, 4, 4, 4, 4, 4]].concat(Array(10).fill([4, 4, 4, 4, 4, 4, 4, 4])));
  const tokens = [{ text: 'אבג', verseStart: 1 }, { text: 'דהו' }];
  const r = alignFromEnvelope(envelope(samples, sr), 0.01, tokens);
  assert.equal(r.mismatch, true);
});

test('still close with background noise and uneven loudness', () => {
  const sr = 8000;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const verses = [[4, 6, 3, 5], [5, 4, 6, 3, 4], [3, 5, 4]];
  const parts: number[] = [];
  const starts: number[] = [];
  const noise = (s: number) => { for (let i = 0; i < s * sr; i++) parts.push(0.02 * rnd()); };
  noise(0.8);
  verses.forEach((v) => {
    v.forEach((len, wi) => {
      starts.push(parts.length / sr);
      const amp = 0.25 + 0.25 * ((wi % 3) / 2);
      for (let i = 0; i < len * 0.11 * sr; i++) parts.push(amp * Math.sin((2 * Math.PI * 180 * i) / sr) + 0.02 * rnd());
      noise(0.07);
    });
    noise(0.7);
  });
  noise(0.8);
  const tokens = verses.flatMap((v, vi) => v.map((len, i) => ({ text: 'ב'.repeat(len), verseStart: i === 0 ? vi + 1 : undefined })));
  const r = alignFromEnvelope(envelope(Float32Array.from(parts), sr), 0.01, tokens);
  const err = r.timings.map((t, i) => Math.abs(t - starts[i]));
  assert.ok(Math.max(...err) < 0.35, `max error ${Math.max(...err).toFixed(2)}s`);
  assert.equal(r.mismatch, false);
});

test('verse taps: words land inside their verses', async () => {
  const { alignWithVerseStarts } = await import('./align.ts');
  const sr = 8000;
  const verses = [[4, 3, 5], [6, 4], [3, 3, 5, 4]];
  const parts: number[] = [];
  const starts: number[] = [];
  const vstarts: number[] = [];
  const sil = (s: number) => { for (let i = 0; i < s * sr; i++) parts.push(0); };
  sil(0.5);
  verses.forEach((v) => {
    vstarts.push(parts.length / sr);
    v.forEach((len) => {
      starts.push(parts.length / sr);
      for (let i = 0; i < len * 0.12 * sr; i++) parts.push(0.4 * Math.sin((2 * Math.PI * 200 * i) / sr));
      sil(0.07);
    });
    sil(0.5);
  });
  const tokens = verses.flatMap((v, vi) => v.map((len, i) => ({ text: 'ג'.repeat(len), verseStart: i === 0 ? vi + 1 : undefined })));
  // taps are a little late, like a person's
  const taps = vstarts.map((t) => t + 0.15);
  const t = alignWithVerseStarts(tokens, taps, parts.length / sr, envelope(Float32Array.from(parts), sr), 0.01);
  assert.equal(t.length, tokens.length);
  const err = t.map((x, i) => Math.abs(x - starts[i]));
  assert.ok(Math.max(...err) < 0.3, `max error ${Math.max(...err).toFixed(2)}`);
  const noAudio = alignWithVerseStarts(tokens, taps, parts.length / sr);
  assert.equal(noAudio.length, tokens.length);
});
