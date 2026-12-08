// Progress is saved on the device (localStorage), after every discovery and settings change.
const KEY = 'bereshit.save.v1';

export function defaults(start) {
  return {
    discovered: [...start],
    unseen: [],
    newGroups: [],
    islandPending: [],
    hints: 1,
    hintClock: 0,
    hintTarget: null,
    missionsDone: [],
    puzzles: {},
    events: [],
    tutorialDone: false,
    settings: { sound: true, music: true, vibrate: true, night: false, cb: false, islandPeek: true, lang: 'he' },
    stats: { combos: 0, started: Date.now() },
  };
}

export function load(start) {
  const base = defaults(start);
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const s = JSON.parse(raw);
    return { ...base, ...s, settings: { ...base.settings, ...(s.settings || {}) }, stats: { ...base.stats, ...(s.stats || {}) } };
  } catch {
    return base;
  }
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep playing */ }
}

export function wipe() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
