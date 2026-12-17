// The daily stage: a closed dirt loop generated from the date, so every
// player gets the same track on the same day.

export function dayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth value noise for rolling hills.
export function makeNoise(rand) {
  const perm = new Uint8Array(512);
  const vals = new Float32Array(256);
  for (let i = 0; i < 256; i++) { perm[i] = i; vals[i] = rand() * 2 - 1; }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const fade = (t) => t * t * (3 - 2 * t);
  const v = (x, y) => vals[perm[(perm[x & 255] + y) & 255]];
  return function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = fade(xf), w = fade(yf);
    const a = v(xi, yi), b = v(xi + 1, yi), c = v(xi, yi + 1), d = v(xi + 1, yi + 1);
    return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * w;
  };
}

export const ROAD_WIDTH = 13;
export const SAMPLES = 720;

// Closed Catmull-Rom (centripetal is overkill here; uniform works with our spacing).
function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

function buildLoop(ctrl, dense) {
  const n = ctrl.length;
  const raw = [];
  for (let i = 0; i < n; i++) {
    const p0 = ctrl[(i - 1 + n) % n], p1 = ctrl[i], p2 = ctrl[(i + 1) % n], p3 = ctrl[(i + 2) % n];
    for (let k = 0; k < dense; k++) {
      const t = k / dense;
      raw.push([catmull(p0[0], p1[0], p2[0], p3[0], t), catmull(p0[1], p1[1], p2[1], p3[1], t)]);
    }
  }
  return raw;
}

// Re-sample a closed polyline at even spacing.
function resample(raw, count) {
  const n = raw.length;
  const cum = [0];
  for (let i = 1; i <= n; i++) {
    const a = raw[i - 1], b = raw[i % n];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = cum[n];
  const out = [];
  let j = 0;
  for (let k = 0; k < count; k++) {
    const s = (k / count) * total;
    while (cum[j + 1] < s) j++;
    const a = raw[j], b = raw[(j + 1) % n];
    const t = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return { pts: out, length: total };
}

// True when two parts of the loop that are far apart along the road come
// too close in space (the road would cross or touch itself).
export function selfOverlaps(pts, minGap, spacing = 1) {
  const n = pts.length;
  const cell = minGap;
  const grid = new Map();
  const key = (x, z) => `${Math.floor(x / cell)},${Math.floor(z / cell)}`;
  pts.forEach((p, i) => {
    const k = key(p[0], p[1]);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(i);
  });
  const skip = Math.ceil((minGap * 2.2) / spacing); // samples that are simply the same stretch of road
  for (let i = 0; i < n; i++) {
    const [x, z] = pts[i];
    const cx = Math.floor(x / cell), cz = Math.floor(z / cell);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      const list = grid.get(`${cx + dx},${cz + dz}`);
      if (!list) continue;
      for (const j of list) {
        let sep = Math.abs(i - j);
        sep = Math.min(sep, n - sep);
        if (sep < skip) continue;
        if (Math.hypot(pts[j][0] - x, pts[j][1] - z) < minGap) return true;
      }
    }
  }
  return false;
}

const BIOMES = [
  { name: 'יער אורנים', ground: 0x5f7d3a, ground2: 0x86934a, dirt: 0xa67a4f, sky: 0x9cc7e6, fog: 0xbfd6e4, trees: 'pine' },
  { name: 'מדבר אדום', ground: 0xc27c48, ground2: 0xd9a066, dirt: 0xb5653a, sky: 0xf2c9a0, fog: 0xf0d2b0, trees: 'cactus' },
  { name: 'סתיו', ground: 0x8a7a3a, ground2: 0xa8873f, dirt: 0x8f6a45, sky: 0xc9d8e8, fog: 0xd8dccf, trees: 'autumn' },
  { name: 'שלג', ground: 0xe8eef2, ground2: 0xcfd9e0, dirt: 0x8e7f72, sky: 0xb9cde0, fog: 0xdbe5ee, trees: 'snowpine' },
];

export function generateStage(key = dayKey()) {
  const seed = hashString('avak:' + key);
  for (let attempt = 0; attempt < 40; attempt++) {
    const rand = mulberry32(seed + attempt * 7919);
    const n = 11 + Math.floor(rand() * 6);
    const base = 190 + rand() * 50;
    const ctrl = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (rand() - 0.5) * (Math.PI / n) * 0.9;
      const r = base * (0.68 + rand() * 0.5);
      ctrl.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const { pts, length } = resample(buildLoop(ctrl, 40), SAMPLES);
    const spacing = length / SAMPLES;
    if (selfOverlaps(pts, ROAD_WIDTH * 2.6, spacing)) continue;
    if (spacing / maxTurn(pts) < 18) continue; // no hairpin tighter than an 18 m radius

    const noise = makeNoise(mulberry32(seed ^ 0x9e3779b9));
    const hills = (x, z) =>
      noise(x / 140, z / 140) * 16 + noise(x / 55 + 40, z / 55 - 17) * 4;

    // Road height follows the hills, smoothed along the road.
    const rawY = pts.map(([x, z]) => hills(x, z));
    const ys = rawY.map((_, i) => {
      let s = 0, c = 0;
      for (let k = -24; k <= 24; k++) { s += rawY[(i + k + SAMPLES) % SAMPLES]; c++; }
      return s / c;
    });
    const points = pts.map(([x, z], i) => ({ x, y: ys[i], z }));
    const tangents = points.map((_, i) => {
      const a = points[(i - 1 + SAMPLES) % SAMPLES], b = points[(i + 1) % SAMPLES];
      const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
      return { x: dx / l, z: dz / l };
    });
    const biome = BIOMES[Math.floor(mulberry32(seed + 3)() * BIOMES.length)];
    return { key, seed, attempt, points, tangents, length, hills, biome, rand: mulberry32(seed + 101) };
  }
  throw new Error('could not build a stage for ' + key);
}

function maxTurn(pts) {
  // Largest heading change between samples, in radians per sample.
  let m = 0;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
    const h1 = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const h2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
    let d = h2 - h1;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    m = Math.max(m, Math.abs(d));
  }
  return m;
}

// Nearest road sample to (x, z), searching near a hint index first.
export function nearestIndex(stage, x, z, hint = -1, window = 40) {
  const pts = stage.points;
  const n = pts.length;
  let best = -1, bestD = Infinity;
  const check = (i) => {
    const p = pts[(i + n) % n];
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < bestD) { bestD = d; best = (i + n) % n; }
  };
  if (hint >= 0) {
    for (let k = -window; k <= window; k++) check(hint + k);
    if (bestD < (ROAD_WIDTH * 3) ** 2) return { index: best, dist: Math.sqrt(bestD) };
    best = -1; bestD = Infinity;
  }
  for (let i = 0; i < n; i++) check(i);
  return { index: best, dist: Math.sqrt(bestD) };
}

// Signed lateral offset from the centre line, and the road height there.
export function roadFrame(stage, x, z, hint) {
  const { index } = nearestIndex(stage, x, z, hint);
  const p = stage.points[index], t = stage.tangents[index];
  const dx = x - p.x, dz = z - p.z;
  const lateral = dx * -t.z + dz * t.x; // right-hand normal
  const along = dx * t.x + dz * t.z;
  const nxt = stage.points[(index + (along >= 0 ? 1 : -1) + SAMPLES) % SAMPLES];
  const frac = Math.min(1, Math.abs(along) / (Math.hypot(nxt.x - p.x, nxt.z - p.z) || 1));
  const y = p.y + (nxt.y - p.y) * frac;
  return { index, lateral, y };
}

const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Ground height anywhere: flat road, blending out into hills.
export function groundHeight(stage, x, z, hint) {
  const f = roadFrame(stage, x, z, hint);
  const off = Math.abs(f.lateral);
  const t = smooth(ROAD_WIDTH / 2 + 1, ROAD_WIDTH / 2 + 22, off);
  return { y: f.y + (stage.hills(x, z) - f.y) * t, frame: f };
}

// Sector split points (index along the road), start line at 0.
export const SECTORS = [Math.floor(SAMPLES / 3), Math.floor((2 * SAMPLES) / 3)];

export function formatTime(ms) {
  if (ms == null || !isFinite(ms)) return '—';
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = Math.floor(ms % 1000);
  return `${m}:${String(s).padStart(2, '0')}.${String(r).padStart(3, '0')}`;
}
