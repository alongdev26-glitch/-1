import { createAudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';
import { alignByDuration, alignFromEnvelope, envelope, type AlignResult, type AlignToken } from './align';

const FRAME = 0.01;

/** Decode the file in the browser and read its loudness frame by frame. */
async function decodeWeb(uri: string): Promise<Float32Array | null> {
  const Ctx = (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
    ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  const data = await (await fetch(uri)).arrayBuffer();
  const ctx = new Ctx();
  try {
    const buf = await ctx.decodeAudioData(data);
    const mono = new Float32Array(buf.length);
    for (let ch = 0; ch < buf.numberOfChannels; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < d.length; i++) mono[i] += d[i] / buf.numberOfChannels;
    }
    return envelope(mono, buf.sampleRate, FRAME);
  } finally {
    ctx.close().catch(() => {});
  }
}

/** Length of the recording via the audio player, for devices that can't decode samples. */
function readDuration(uri: string): Promise<number> {
  return new Promise((resolve) => {
    const p = createAudioPlayer({ uri });
    const started = Date.now();
    const tick = setInterval(() => {
      if ((p.isLoaded && p.duration > 0) || Date.now() - started > 8000) {
        clearInterval(tick);
        const d = p.duration || 0;
        p.remove();
        resolve(d);
      }
    }, 150);
  });
}

export type SyncResult = AlignResult & { approximate: boolean; env: Float32Array | null };

/** Automatic word timings for a recording of the given words. */
export async function autoSync(uri: string, tokens: AlignToken[]): Promise<SyncResult> {
  if (Platform.OS === 'web') {
    const env = await decodeWeb(uri).catch(() => null);
    if (env && env.length > 50) return { ...alignFromEnvelope(env, FRAME, tokens), approximate: false, env };
  }
  const duration = await readDuration(uri);
  return { ...alignByDuration(duration, tokens), approximate: true, env: null };
}
