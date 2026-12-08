export const pairKey = (a, b) => (a < b ? `${a}+${b}` : `${b}+${a}`);

/** Loads elements.json and builds the lookup tables the game needs. */
export async function loadData(url = 'data/elements.json') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`elements.json: ${res.status}`);
  const d = await res.json();
  const byId = new Map(d.elements.map((e, i) => [e.id, { ...e, order: i }]));
  const groups = d.groups.map((g) => ({ ...g, elements: [] }));
  const groupById = new Map(groups.map((g) => [g.id, g]));
  for (const e of byId.values()) groupById.get(e.group).elements.push(e);

  const recipes = new Map();
  const makes = new Map(); // result -> [[a,b], ...]
  const uses = new Map(); // ingredient -> [[a,b,r], ...]
  const push = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  for (const [a, b, r] of d.recipes) {
    recipes.set(pairKey(a, b), r);
    push(makes, r, [a, b]);
    push(uses, a, [a, b, r]);
    if (a !== b) push(uses, b, [a, b, r]);
  }
  const final = new Set([...byId.keys()].filter((id) => !uses.has(id)));

  // How many combinations deep each element sits, used to suggest the gentlest next hint.
  const depth = new Map(d.start.map((s) => [s, 0]));
  let changed = true;
  while (changed) {
    changed = false;
    for (const [a, b, r] of d.recipes) {
      if (depth.has(a) && depth.has(b)) {
        const v = Math.max(depth.get(a), depth.get(b)) + 1;
        if (!depth.has(r) || v < depth.get(r)) { depth.set(r, v); changed = true; }
      }
    }
  }

  return {
    raw: d, start: d.start, byId, groups, groupById, recipes, makes, uses, final, depth,
    missions: d.missions, puzzles: d.puzzles, ranks: d.ranks, total: byId.size,
  };
}
