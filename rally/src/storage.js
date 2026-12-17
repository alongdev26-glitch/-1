// Times, ghosts and settings live on this device (localStorage).
const PREFIX = 'avak:';
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(PREFIX + k)) ?? d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

export const CAR_COLORS = [
  { name: 'כתום מדבר', body: 0xf27a1a, stripe: 0xffffff },
  { name: 'כחול לילה', body: 0x1f4fb8, stripe: 0xffd23f },
  { name: 'ירוק יער', body: 0x2d7a3e, stripe: 0xf4f1e6 },
  { name: 'אדום', body: 0xd2262f, stripe: 0x111111 },
  { name: 'לבן שלג', body: 0xf1f1ee, stripe: 0x1f4fb8 },
  { name: 'שחור', body: 0x1b1c20, stripe: 0xff4fa0 },
  { name: 'צהוב', body: 0xf5c518, stripe: 0x1b1c20 },
  { name: 'סגול', body: 0x6b3fc8, stripe: 0x52e3c2 },
];

export function loadSettings() {
  return { sound: true, ghost: true, camera: 'chase', color: 0, ...get('settings', {}) };
}
export function saveSettings(s) { set('settings', s); }

export function loadDay(key) {
  const d = get('day:' + key, { laps: [], best: null });
  return d;
}

export function saveLap(key, ms, splits, ghost) {
  const d = loadDay(key);
  const lap = { ms, splits, at: Date.now() };
  d.laps.push(lap);
  if (d.laps.length > 50) d.laps = [...d.laps].sort((a, b) => a.ms - b.ms).slice(0, 50);
  const isBest = !d.best || ms < d.best.ms;
  if (isBest) {
    d.best = lap;
    set('ghost:' + key, ghost);
    cleanupOld(key);
  }
  set('day:' + key, d);
  return { isBest };
}

export function loadGhost(key) {
  const g = get('ghost:' + key, null);
  return Array.isArray(g) && g.length > 2 ? g : null;
}

// Keep only the last week of ghosts so storage does not fill up.
function cleanupOld(currentKey) {
  try {
    const cutoff = new Date(currentKey + 'T00:00:00').getTime() - 7 * 864e5;
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      const m = k && k.match(/^avak:ghost:(\d{4}-\d{2}-\d{2})$/);
      if (m && new Date(m[1] + 'T00:00:00').getTime() < cutoff) localStorage.removeItem(k);
    }
  } catch { /* ignore */ }
}
