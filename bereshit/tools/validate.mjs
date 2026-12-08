// Checks bereshit/data/elements.json: every id is defined, no recipe pair is used twice,
// every element can be reached from the four starting elements, and every puzzle can be
// solved inside its move limit. Run: node bereshit/tools/validate.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../data/elements.json', import.meta.url));
const data = JSON.parse(readFileSync(file, 'utf8'));
const errors = [];
const warn = [];

const groups = new Set(data.groups.map((g) => g.id));
const els = new Map();
const names = new Set();
for (const e of data.elements) {
  if (els.has(e.id)) errors.push(`duplicate id ${e.id}`);
  if (names.has(e.name)) errors.push(`duplicate name ${e.name}`);
  if (!groups.has(e.group)) errors.push(`${e.id}: unknown group ${e.group}`);
  for (const k of ['name', 'icon', 'quote']) if (!e[k]) errors.push(`${e.id}: missing ${k}`);
  els.set(e.id, e);
  names.add(e.name);
}

const key = (a, b) => (a < b ? `${a}+${b}` : `${b}+${a}`);
const pairs = new Map();
const produced = new Set();
const used = new Set();
for (const [a, b, r] of data.recipes) {
  for (const id of [a, b, r]) if (!els.has(id)) errors.push(`recipe ${a}+${b}=${r}: unknown ${id}`);
  const k = key(a, b);
  if (pairs.has(k)) errors.push(`pair ${k} used twice (${pairs.get(k)} and ${r})`);
  pairs.set(k, r);
  if (r === a || r === b) errors.push(`recipe ${k} produces its own ingredient`);
  produced.add(r);
  used.add(a);
  used.add(b);
}

function closure(start, limit = Infinity) {
  const have = new Set(start);
  const depth = new Map(start.map((s) => [s, 0]));
  let changed = true;
  while (changed) {
    changed = false;
    for (const [a, b, r] of data.recipes) {
      if (have.has(a) && have.has(b) && !have.has(r)) {
        const d = Math.max(depth.get(a), depth.get(b)) + 1;
        if (d > limit) continue;
        have.add(r);
        depth.set(r, d);
        changed = true;
      }
    }
  }
  return { have, depth };
}

const { have, depth } = closure(data.start);
for (const id of els.keys()) {
  if (!have.has(id)) errors.push(`unreachable: ${id}`);
  if (!data.start.includes(id) && !produced.has(id)) errors.push(`no recipe makes ${id}`);
}

// Fewest combinations needed to make `goal` from `given` (counting each made element once).
function minSteps(given, goal) {
  const best = new Map(given.map((g) => [g, new Set()]));
  let changed = true;
  while (changed) {
    changed = false;
    for (const [a, b, r] of data.recipes) {
      if (!best.has(a) || !best.has(b)) continue;
      const set = new Set([...best.get(a), ...best.get(b), r]);
      if (!best.has(r) || set.size < best.get(r).size) {
        best.set(r, set);
        changed = true;
      }
    }
  }
  return best.has(goal) ? best.get(goal).size : Infinity;
}

for (const p of data.puzzles) {
  for (const id of [p.goal, ...p.given]) if (!els.has(id)) errors.push(`puzzle ${p.id}: unknown ${id}`);
  const n = minSteps(p.given, p.goal);
  if (n === Infinity) errors.push(`puzzle ${p.id} cannot be solved`);
  else if (n > p.moves) errors.push(`puzzle ${p.id} needs ${n} moves, limit ${p.moves}`);
}
for (const m of data.missions) {
  if (m.type === 'element' && !els.has(m.target)) errors.push(`mission ${m.id}: unknown ${m.target}`);
  if (m.type === 'group' && !groups.has(m.target)) errors.push(`mission ${m.id}: unknown group ${m.target}`);
}

const finals = [...els.keys()].filter((id) => !used.has(id));
const perGroup = {};
for (const e of els.values()) perGroup[e.group] = (perGroup[e.group] || 0) + 1;
const deepest = [...depth.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

console.log(`elements: ${els.size}, recipes: ${data.recipes.length}, final: ${finals.length}`);
console.log('per group:', JSON.stringify(perGroup));
console.log('deepest:', deepest.map(([id, d]) => `${id}(${d})`).join(' '));
for (const w of warn) console.warn('warning:', w);
if (errors.length) {
  for (const e of errors) console.error('error:', e);
  process.exit(1);
}
console.log('ok');
