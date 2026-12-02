// Renders hanukkah.html frame by frame into an mp4 with ffmpeg, plus a still of the last frame.
// Serve this folder first: python3 -m http.server 8766
// Usage: [PAGE=story] node render.mjs <width> <height> <out.mp4> <soundtrack.wav> [still.jpg]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'child_process';
const [w, h, out, wav, still] = process.argv.slice(2);
const FPS = 30;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto(`http://localhost:8766/${process.env.PAGE || 'hanukkah'}.html?w=${w}&h=${h}`);
await p.evaluate(() => window.ready); await p.waitForTimeout(300);
const dur = await p.evaluate(() => window.DURATION);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', wav,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
  '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const frames = Math.round(dur * FPS);
for (let i = 0; i < frames; i++) {
  await p.evaluate((t) => render(t), i / FPS);
  const buf = await p.screenshot({ type: 'jpeg', quality: 94 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log(w + 'x' + h, i, '/', frames);
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
if (still) { await p.evaluate((t) => render(t), dur - 0.5); await p.screenshot({ path: still, type: 'jpeg', quality: 92 }); }
await b.close();
console.log('done', out);
