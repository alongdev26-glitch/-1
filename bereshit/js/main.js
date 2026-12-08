import { loadData, pairKey } from './data.js';
import * as store from './store.js';
import * as sfx from './audio.js';
import { Island, STAGES, stageOf } from './island.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

const HINT_EVERY = 120000; // a hint every 2 minutes of play
const HINT_CAP = 3;
const FAIL_LINES = ['לא הפעם...', 'נסה משהו אחר', 'העולם עוד לא מוכן לזה', 'הקלחת מתלבטת...', 'כמעט! או שלא.', 'פוף! אולי שילוב אחר?'];

let D; // game data
let S; // saved state
let has; // Set of discovered ids
let island;
let cur = 'splash';

const play = {
  mode: 'main', // 'main' | 'puzzle'
  sel: { r: null, l: null },
  open: { r: null, l: null },
  scroll: {},
  busy: false,
  hl: null, // hint highlight: { group } | { el } | { el, el2 }
  puzzle: null,
};

// ---------- helpers ----------

const el = (id) => D.byId.get(id);
const groupOf = (id) => D.groupById.get(el(id).group);
const countIn = (g) => g.elements.reduce((n, e) => n + (has.has(e.id) ? 1 : 0), 0);
const exhausted = (id) => (D.uses.get(id) || []).every(([, , r]) => has.has(r));
const groupDone = (g) => g.elements.every((e) => has.has(e.id) && exhausted(e.id));
const unlockedGroups = () => D.groups.filter((g) => countIn(g) > 0);
const rankFor = (n) => [...D.ranks].reverse().find((r) => n >= r.at).name;
const save = () => store.save(S);
const infoOf = (id) => { const e = D.byId.get(id); return e && { icon: e.icon, group: e.group }; };

function coin(e, o = {}) {
  const g = D.groupById.get(e.group);
  const cls = ['coin'];
  if (o.unknown) cls.push('unknown');
  else {
    if (D.final.has(e.id)) cls.push('final');
    if (o.isNew) cls.push('new');
  }
  if (o.cls) cls.push(o.cls);
  const tag = o.tag || 'button';
  const attrs = tag === 'button' ? ` type="button" aria-label="${o.unknown ? 'יסוד שעוד לא התגלה' : e.name}"` : '';
  return `<${tag} class="${cls.join(' ')}" data-id="${e.id}" style="--g:${o.unknown ? '#A59C8C' : g.color}"${attrs}>` +
    `<span class="coin-face"><span class="coin-emoji">${e.icon}</span><span class="coin-sym">${g.symbol}</span></span>` +
    (o.name === false ? '' : `<span class="coin-name">${o.unknown ? '???' : e.name}</span>`) +
    `</${tag}>`;
}

function vibrate(p) {
  if (S.settings.vibrate && navigator.vibrate) navigator.vibrate(p);
}

const toastQ = [];
let toastBusy = false;
function toast(text, ms = 2300) {
  toastQ.push([text, ms]);
  if (!toastBusy) nextToast();
}
async function nextToast() {
  const t = $('#toast');
  const item = toastQ.shift();
  if (!item) { toastBusy = false; return; }
  toastBusy = true;
  t.textContent = item[0];
  t.classList.add('show');
  await wait(item[1]);
  t.classList.remove('show');
  await wait(320);
  nextToast();
}

function tornClip() {
  const pts = [];
  const n = 18;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n * 100).toFixed(1)}% ${(Math.random() * 2.2).toFixed(2)}%`);
  for (let i = 1; i < 6; i++) pts.push(`${(99.2 + Math.random() * .8).toFixed(2)}% ${(i / 6 * 100).toFixed(1)}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n * 100).toFixed(1)}% ${(97.8 + Math.random() * 2.2).toFixed(2)}%`);
  for (let i = 5; i > 0; i--) pts.push(`${(Math.random() * .8).toFixed(2)}% ${(i / 6 * 100).toFixed(1)}%`);
  return `polygon(${pts.join(',')})`;
}

// ---------- overlays ----------

const overlays = [];
function openOverlay(html, { dismissable = true, onOpen } = {}) {
  return new Promise((resolve) => {
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="card-wrap"><div class="card torn">${html}</div></div>`;
    $('.card', ov).style.setProperty('--torn', tornClip());
    const entry = {
      close(value) {
        if (entry.closed) return;
        entry.closed = true;
        overlays.splice(overlays.indexOf(entry), 1);
        ov.classList.add('closing');
        setTimeout(() => ov.remove(), 230);
        resolve(value);
      },
    };
    ov.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-close]');
      if (btn) { sfx.tick(); entry.close(btn.dataset.close || true); return; }
      if (dismissable && e.target === ov) entry.close(null);
    });
    $('#overlay-root').append(ov);
    overlays.push(entry);
    onOpen?.(ov, entry);
  });
}

function openCine(cls, html, { minTime = 2600, onOpen } = {}) {
  return new Promise((resolve) => {
    const c = document.createElement('div');
    c.className = `cine ${cls}`;
    c.innerHTML = html + '<p class="cine-tap">לחץ כדי להמשיך</p>';
    const t0 = Date.now();
    const entry = {
      close() {
        if (entry.closed) return;
        entry.closed = true;
        overlays.splice(overlays.indexOf(entry), 1);
        entry.cleanup?.();
        c.classList.add('closing');
        setTimeout(() => c.remove(), 400);
        resolve();
      },
    };
    c.addEventListener('click', () => { if (Date.now() - t0 > minTime) entry.close(); });
    $('#overlay-root').append(c);
    overlays.push(entry);
    onOpen?.(c, entry);
  });
}

// ---------- navigation ----------

const onEnter = {
  home: renderHome,
  play: enterPlay,
  collection: () => renderCollection(),
  missions: renderMissions,
  puzzles: renderPuzzles,
  settings: renderSettings,
};

function show(name) {
  if (cur === name) { onEnter[name]?.(); return; }
  const prev = $('#' + cur);
  const next = $('#' + name);
  prev.classList.remove('active', 'flip-in');
  prev.classList.add('flip-out');
  next.classList.add('active', 'flip-in');
  setTimeout(() => { prev.classList.remove('flip-out'); next.classList.remove('flip-in'); }, 520);
  if (cur !== 'splash') sfx.page();
  if (cur === 'play') leavePlay();
  cur = name;
  onEnter[name]?.();
  if (name !== 'home' && !inHistory()) pushHistory();
}

function pushHistory() {
  try { history.pushState({ s: 1 }, ''); } catch { /* sandboxed frames may refuse: the on-screen back button still works */ }
}
const inHistory = () => { try { return !!history.state?.s; } catch { return false; } };

const parentOf = () => (cur === 'play' && play.mode === 'puzzle' ? 'puzzles' : 'home');

function goBack() {
  if (inHistory()) history.back();
  else show(parentOf());
}

window.addEventListener('popstate', () => {
  if (overlays.length) {
    const top = overlays[overlays.length - 1];
    if (!top.locked) top.close(null);
    if (cur !== 'home') pushHistory();
    return;
  }
  if (cur === 'home' || cur === 'splash') return;
  const parent = parentOf();
  show(parent);
  if (parent !== 'home') pushHistory();
});

// ---------- home ----------

function renderHome() {
  const n = has.size;
  $('#h-count').textContent = n;
  $('#h-total').textContent = D.total;
  $('#h-rank').textContent = rankFor(n);
  requestAnimationFrame(() => { $('#h-bar').style.width = `${(n / D.total * 100).toFixed(1)}%`; });
  island.update(has, S.discovered);
  const pending = (S.islandPending || []).filter((id) => has.has(id)).slice(-6);
  if (pending.length) {
    S.islandPending = [];
    save();
    pending.forEach((id, i) => setTimeout(() => { if (cur === 'home' && island.arrive(id, { label: i === pending.length - 1 })) sfx.land(); }, 650 + i * 700));
  }
  let cap = STAGES[stageOf(has)].text;
  if (has.has('rocket')) cap += ' · והדרך לחלל פתוחה';
  $('#island-caption').textContent = cap;
}

// ---------- play screen ----------

function enterPlay() {
  const groups = unlockedGroups();
  if (play.mode === 'main' && groups.length === 1) {
    play.open.r = play.open.r || groups[0].id;
    play.open.l = play.open.l || groups[0].id;
  }
  $('#goalbar').hidden = play.mode !== 'puzzle';
  $('#hint-btn').style.visibility = play.mode === 'puzzle' ? 'hidden' : '';
  renderAllPlay();
  if (play.mode === 'main' && !S.tutorialDone) startTutorial();
}

function leavePlay() {
  endTutorial(false);
  save();
}

function renderAllPlay() {
  renderColumn('r');
  renderColumn('l');
  if (S.newGroups.length) { S.newGroups = []; save(); }
  renderSlots();
  renderCounter();
  renderHintBtn();
  if (play.mode === 'puzzle') renderGoal();
}

function renderCounter() {
  $('#p-count').textContent = play.mode === 'puzzle' ? 'חידה' : `${has.size}/${D.total}`;
}

const backArrow = '<svg viewBox="0 0 24 24"><path d="M5 12.5c4-.3 9 .2 14-.4M13 6c2.3 2 4.6 4.3 6.2 6.2-1.9 2-4 4-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function renderColumn(side, animate = false) {
  const col = $('#col-' + side);
  const old = $('.col-body', col);
  const sel = play.sel[side];
  const hl = play.hl;
  const unseen = new Set(S.unseen);
  let view;
  let html;
  if (play.mode === 'puzzle') {
    view = 'puzzle';
    html = `<div class="col-head"><span class="col-title" style="--g:var(--ink)">היסודות שלך</span></div>` +
      `<div class="col-body"><div class="grid3">${play.puzzle.avail.map((id) => coin(el(id), { cls: id === sel ? 'selected' : '' })).join('')}</div></div>`;
  } else if (play.open[side]) {
    const g = D.groupById.get(play.open[side]);
    view = g.id;
    const items = g.elements.filter((e) => has.has(e.id));
    html = `<div class="col-head" style="--g:${g.color}"><button class="col-back" type="button" aria-label="חזרה לקבוצות">${backArrow}<span>קבוצות</span></button><span class="col-title">${g.name}</span></div>` +
      `<div class="col-body${animate ? ' open' : ''}"><div class="grid3">${items.map((e) => {
        const c = [];
        if (e.id === sel) c.push('selected');
        if (hl && (hl.el === e.id || (side === 'l' && hl.el2 === e.id))) c.push('hinted');
        return coin(e, { cls: c.join(' '), isNew: unseen.has(e.id) });
      }).join('')}</div></div>`;
  } else {
    view = 'groups';
    const tiles = unlockedGroups().map((g) => {
      const n = countIn(g);
      const c = ['gtile'];
      if (groupDone(g)) c.push('done');
      if (S.newGroups.includes(g.id)) c.push('ink-in');
      if (hl && (hl.group === g.id || (hl.el && el(hl.el).group === g.id && side === 'r') || (hl.el2 && el(hl.el2).group === g.id && side === 'l'))) c.push('hinted');
      const dot = g.elements.some((e) => unseen.has(e.id)) ? '<span class="gnew"></span>' : '';
      return `<button type="button" class="${c.join(' ')}" data-group="${g.id}" style="--g:${g.color}">` +
        `<span class="gtile-icon">${g.icon}<i>${g.symbol}</i></span>` +
        `<span class="gtile-text"><span class="gtile-name">${g.name}</span><span class="gtile-count num">${n}/${g.elements.length}</span></span>${dot}</button>`;
    });
    html = `<div class="col-body${animate ? ' open' : ''}">${tiles.join('')}</div>`;
  }
  const key = side + ':' + view;
  if (old && col.dataset.view) play.scroll[side + ':' + col.dataset.view] = old.scrollTop;
  col.dataset.view = view;
  col.innerHTML = html;
  const body = $('.col-body', col);
  if (play.scroll[key] && !animate) body.scrollTop = play.scroll[key];
  else if (animate) body.scrollTop = 0;
  if (tut.on) requestAnimationFrame(placeTutorial);
}

function renderSlots() {
  for (const side of ['r', 'l']) {
    const slot = $('#slot-' + side);
    const id = play.sel[side];
    slot.classList.toggle('filled', !!id);
    slot.innerHTML = id ? coin(el(id), { tag: 'span' }) : '<span>בחר<br>יסוד</span>';
  }
  $('#cauldron').classList.toggle('ready', !!(play.sel.r && play.sel.l));
}

function select(side, id) {
  play.sel[side] = play.sel[side] === id ? null : id;
  sfx.select();
  if (S.unseen.includes(id)) { S.unseen = S.unseen.filter((x) => x !== id); }
  for (const c of $$('#col-' + side + ' .coin')) {
    c.classList.toggle('selected', c.dataset.id === play.sel[side]);
    if (c.dataset.id === id) c.classList.remove('new');
  }
  renderSlots();
  tutorialStep();
}

let msgTimer;
function msg(text) {
  const m = $('#mix-msg');
  m.textContent = text;
  m.classList.remove('show');
  void m.offsetWidth;
  m.classList.add('show');
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => { m.textContent = ''; }, 2600);
}

function center(node) {
  const r = node.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
}

function fx(html, cls, x, y) {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = html;
  d.style.left = `${x}px`;
  d.style.top = `${y}px`;
  $('#fx-root').append(d);
  return d;
}

async function flyIn(a, b) {
  const pot = center($('#cauldron'));
  const tx = pot.x;
  const ty = pot.y - pot.h * 0.12;
  const flights = [['r', a], ['l', b]].map(([side, id]) => {
    const slot = $('#slot-' + side);
    const s = center(slot);
    slot.style.visibility = 'hidden';
    const node = fx(coin(el(id), { tag: 'div' }), 'fly-coin', s.x, s.y);
    const dx = tx - s.x;
    const dy = ty - s.y;
    return node.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(.85)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.55)` },
    ], { duration: 300, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'forwards' }).finished.then(() => node.remove());
  });
  await Promise.all(flights);
  const orbit = fx(`<div class="fly-coin" style="position:absolute;left:-18px;top:0">${coin(el(a), { tag: 'div' })}</div><div class="fly-coin" style="position:absolute;left:18px;top:0">${coin(el(b), { tag: 'div' })}</div>`, 'orbit', tx, ty);
  orbit.style.position = 'fixed';
  orbit.style.width = '0';
  orbit.style.height = '0';
  for (const f of $$('.fly-coin', orbit)) f.style.transform = 'scale(.55)';
  await orbit.animate([
    { transform: 'rotate(0) scale(1)' },
    { transform: 'rotate(300deg) scale(.8)', offset: 0.75 },
    { transform: 'rotate(420deg) scale(.15)' },
  ], { duration: 340, easing: 'ease-in', fill: 'forwards' }).finished;
  orbit.remove();
  $('#slot-r').style.visibility = '';
  $('#slot-l').style.visibility = '';
}

function burst(x, y, colors, n = 26) {
  const flash = fx('', 'flashburst', x, y);
  flash.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 650, easing: 'ease-out' }).finished.then(() => flash.remove());
  for (let i = 0; i < n; i++) {
    const p = fx('', 'particle' + (i % 3 === 0 ? ' star' : ''), x, y);
    p.style.background = colors[i % colors.length];
    const ang = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 90;
    const dx = Math.cos(ang) * dist;
    const dy = Math.sin(ang) * dist - 30;
    p.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(.9)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${dx * 1.1}px, ${dy + 40}px) scale(.3)`, opacity: 0 },
    ], { duration: 800 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.then(() => p.remove());
  }
}

function smoke(x, y) {
  for (let i = 0; i < 7; i++) {
    const s = fx('', 'smoke', x + (Math.random() - 0.5) * 30, y);
    const dx = (Math.random() - 0.5) * 70;
    s.animate([
      { transform: 'translate(0,0) scale(.4)', opacity: 0.9 },
      { transform: `translate(${dx}px, ${-50 - Math.random() * 40}px) scale(${1.8 + Math.random()})`, opacity: 0 },
    ], { duration: 900 + Math.random() * 400, easing: 'ease-out', delay: i * 40 }).finished.then(() => s.remove());
  }
}

function speech(text, x, y, ms = 1500) {
  const s = fx(text, 'speech', x, y);
  s.animate([{ opacity: 0, transform: 'translate(-50%, -80%) scale(.7)' }, { opacity: 1, transform: 'translate(-50%, -100%) scale(1)' }], { duration: 280, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  setTimeout(() => s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).finished.then(() => s.remove()), ms);
}

async function growFromPot(id) {
  const pot = center($('#cauldron'));
  const g = fx(coin(el(id), { tag: 'div' }), 'grow-coin', pot.x, pot.y - pot.h * 0.15);
  await g.animate([
    { transform: 'translateY(0) scale(0)' },
    { transform: 'translateY(-70px) scale(1.25)', offset: 0.6 },
    { transform: 'translateY(-58px) scale(.95)', offset: 0.8 },
    { transform: 'translateY(-62px) scale(1)' },
  ], { duration: 650, easing: 'ease-out', fill: 'forwards' }).finished;
  return g;
}

async function combine() {
  if (play.busy) return;
  sfx.unlock();
  const a = play.sel.r;
  const b = play.sel.l;
  if (!a || !b) {
    sfx.nudge();
    for (const side of ['r', 'l']) {
      if (!play.sel[side]) {
        const s = $('#slot-' + side);
        s.classList.remove('nudge'); void s.offsetWidth; s.classList.add('nudge');
      }
    }
    msg('בחר יסוד בכל צד');
    return;
  }
  play.busy = true;
  try {
    S.stats.combos++;
    await flyIn(a, b);
    const r = D.recipes.get(pairKey(a, b));
    if (play.mode === 'puzzle') await puzzleResult(r);
    else if (!r) failFx();
    else if (has.has(r)) alreadyFx(r);
    else await discover(r, a, b);
  } finally {
    play.busy = false;
  }
}

function failFx() {
  const pot = center($('#cauldron'));
  sfx.poof();
  vibrate(15);
  smoke(pot.x, pot.y - pot.h * 0.25);
  const c = $('#cauldron');
  c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
  msg(rnd(FAIL_LINES));
}

function alreadyFx(r) {
  const pot = center($('#cauldron'));
  sfx.already();
  speech(`${el(r).icon} ${el(r).name} · כבר גילית את זה!`, pot.x, pot.y - pot.h * 0.4);
  for (const c of $$(`.col .coin[data-id="${r}"]`)) {
    c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
  }
}

async function discover(r, a, b) {
  const g = groupOf(r);
  const newGroup = countIn(g) === 0;
  has.add(r);
  S.discovered.push(r);
  S.unseen.push(r);
  if (newGroup) S.newGroups.push(g.id);
  if (S.hintTarget && S.hintTarget[2] === r) S.hintTarget = null;
  play.hl = null;
  const done = checkMissions();
  save();

  const pot = center($('#cauldron'));
  burst(pot.x, pot.y - pot.h * 0.2, [groupOf(a).color, groupOf(b).color, '#E0A526', '#FFF3C4']);
  sfx.chime();
  sfx.groupVoice(g.id);
  vibrate([30, 40, 30]);
  const grown = await growFromPot(r);
  await wait(220);
  play.sel.r = null;
  play.sel.l = null;
  grown.remove();
  renderAllPlay();
  if (tut.on) endTutorial(true);
  await showDiscovery(r, a, b, newGroup ? g : null);
  if (S.settings.islandPeek) await islandPeek(r);
  else { S.islandPending.push(r); save(); }

  const n = has.size;
  if (r === 'human' && !S.events.includes('human')) { S.events.push('human'); save(); await humanCine(); }
  if (r === 'city' && !S.events.includes('city')) { S.events.push('city'); save(); await cityCine(); }
  if (n % 50 === 0 && n < D.total && !S.events.includes('m' + n)) { S.events.push('m' + n); save(); await milestoneCine(n); }
  if (n === D.total && !S.events.includes('complete')) { S.events.push('complete'); save(); await finaleCine(); }
  for (const m of done) {
    sfx.fanfare();
    toast(`📜 משימה הושלמה: ${m.title} · +${m.reward} 💡`, 2800);
  }
  renderHintBtn();
}

function showDiscovery(r, a, b, newGroup) {
  const e = el(r);
  const final = D.final.has(r);
  return openOverlay(`
    <h2 class="gold">גילית יסוד חדש!</h2>
    <div class="hero"><div class="rays"></div>${coin(e, { tag: 'div', name: false })}</div>
    <p class="big-name">${e.name}</p>
    <p class="formula">${el(a).name} + ${el(b).name} = ${e.name}</p>
    <p class="quote">״${e.quote}״</p>
    ${final ? '<span class="tag" style="color:var(--gold-deep)">★ יסוד סופי: אי אפשר לחבר אותו הלאה</span>' : ''}
    ${newGroup ? `<div class="note">נפתחה קבוצה חדשה: ${newGroup.icon} ${newGroup.name}</div>` : ''}
    <button class="btn" data-close>יופי!</button>`, { dismissable: false });
}

// ---------- hints ----------

function hintRecipe() {
  const t = S.hintTarget;
  if (t && has.has(t[0]) && has.has(t[1]) && !has.has(t[2])) return t;
  let best = [];
  let bestD = Infinity;
  for (const [k, r] of D.recipes) {
    if (has.has(r)) continue;
    const [a, b] = k.split('+');
    if (!has.has(a) || !has.has(b)) continue;
    const d = D.depth.get(r) ?? 99;
    if (d < bestD) { bestD = d; best = []; }
    if (d === bestD) best.push([a, b, r]);
  }
  S.hintTarget = best.length ? rnd(best) : null;
  return S.hintTarget;
}

function renderHintBtn() {
  const btn = $('#hint-btn');
  $('#hint-count').textContent = S.hints;
  btn.classList.toggle('has-hint', S.hints > 0);
  btn.classList.toggle('empty', S.hints === 0);
  $('#hint-ring').style.setProperty('--p', S.hints >= HINT_CAP ? 0 : (S.hintClock / HINT_EVERY).toFixed(3));
}

async function openHints() {
  sfx.tick();
  const target = hintRecipe();
  if (!target) { toast('אין עוד מה לגלות. השלמת הכול!'); return; }
  const left = Math.max(0, HINT_EVERY - S.hintClock);
  const mm = Math.floor(left / 60000);
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
  const opt = (type, ic, title, sub, cost) => `<button class="opt" data-close="${type}" ${S.hints < cost ? 'disabled' : ''}><span class="ic">${ic}</span><span><b>${title}</b><span>${sub}</span></span><span class="cost">${cost} 💡</span></button>`;
  const pick = await openOverlay(`
    <div class="hint-sheet">
      <h2>רמזים</h2>
      <p>יש לך <b class="num">${S.hints}</b> רמזים. ${S.hints >= HINT_CAP ? 'הנורה מלאה!' : `רמז חדש בעוד <b class="num">${mm}:${ss}</b> של משחק.`}</p>
      ${opt('light', '🔎', 'רמז קל', 'מאיר קבוצה שכדאי לפתוח', 1)}
      ${opt('strong', '✨', 'רמז חזק', 'מאיר יסוד שמשתתף בחיבור הבא', 2)}
      ${opt('full', '📜', 'גילוי מלא', 'מראה נוסחה שלמה', 3)}
      <p style="font-size:13px;color:var(--ink-soft);margin-top:12px">רמזים נוספים מקבלים על השלמת משימות.</p>
      <button class="btn ghost" data-close>אחר כך</button>
    </div>`);
  if (!pick || pick === true) return;
  const cost = { light: 1, strong: 2, full: 3 }[pick];
  if (S.hints < cost) return;
  S.hints -= cost;
  save();
  renderHintBtn();
  const [a, b, r] = target;
  if (pick === 'light') {
    const g = groupOf(a);
    play.hl = { group: g.id };
    play.open.r = null;
    play.open.l = null;
    renderColumn('r'); renderColumn('l');
    msg(`כדאי להציץ בקבוצה: ${g.name}`);
  } else if (pick === 'strong') {
    play.hl = { el: a };
    play.open.r = el(a).group;
    renderColumn('r', true);
    renderColumn('l');
    msg(`נסה להתחיל עם: ${el(a).name}`);
  } else {
    play.hl = { el: a, el2: b };
    play.open.r = el(a).group;
    play.open.l = el(b).group;
    play.sel.r = a;
    play.sel.l = b;
    renderColumn('r', true);
    renderColumn('l', true);
    renderSlots();
    await openOverlay(`
      <h2 class="gold">הנוסחה</h2>
      <div class="formula-list"><div class="formula-row" style="justify-content:center;font-size:18px;border:0">
        <span class="e"><i>${el(a).icon}</i>${el(a).name}</span><span class="op">+</span>
        <span class="e"><i>${el(b).icon}</i>${el(b).name}</span><span class="op">=</span>
        <span class="e"><i>${el(r).icon}</i>${el(r).name}</span></div></div>
      <p>שמתי אותם בקלחת. עכשיו רק לחבר!</p>
      <button class="btn" data-close>לקלחת</button>`);
  }
}

function hintTick() {
  if (cur !== 'play' || play.mode !== 'main' || document.hidden) return;
  if (S.hints >= HINT_CAP) { S.hintClock = 0; renderHintBtn(); return; }
  S.hintClock += 1000;
  if (S.hintClock >= HINT_EVERY) {
    S.hintClock = 0;
    S.hints++;
    save();
    toast('💡 קיבלת רמז חדש');
  }
  if (S.hintClock % 10000 === 0) save();
  renderHintBtn();
}

// ---------- tutorial (three steps, with a drawn hand) ----------

const tut = { on: false, step: 0, node: null };
const HAND = '<svg class="tut-hand" viewBox="0 0 64 64"><path d="M26 6c3 0 5 2 5 5v17l2-1c2-1 5 0 6 2l1 1c2-1 5 0 6 2l1 2c2-1 5 1 5 3v11c0 9-6 15-15 15h-3c-6 0-10-3-13-8l-7-11c-1-2 0-5 2-6 2-1 4 0 5 1l3 4V11c0-3 2-5 5-5z" fill="#FFF6E5" stroke="#3B2A1E" stroke-width="2.5" stroke-linejoin="round"/><path d="M31 28v10M39 30v8M46 33v6" stroke="#3B2A1E" stroke-width="1.6" stroke-linecap="round" opacity=".5"/></svg>';

function startTutorial() {
  if (tut.on) return;
  tut.on = true;
  tut.step = 0;
  play.open.r = 'base';
  play.open.l = 'base';
  renderColumn('r'); renderColumn('l');
  tut.node = document.createElement('div');
  tut.node.className = 'tut';
  tut.node.innerHTML = HAND + '<div class="tut-bubble"></div>';
  document.body.append(tut.node);
  tutorialStep();
  setTimeout(placeTutorial, 560); // re-measure once the page-flip animation has settled
  window.addEventListener('resize', placeTutorial);
}

function tutorialStep() {
  if (!tut.on) return;
  if (play.sel.r !== 'fire') tut.step = 0;
  else if (play.sel.l !== 'water') tut.step = 1;
  else tut.step = 2;
  placeTutorial();
}

function placeTutorial() {
  if (!tut.on || !tut.node) return;
  const targets = [
    [$('#col-r .coin[data-id="fire"]'), 'בחר אש'],
    [$('#col-l .coin[data-id="water"]'), 'בחר מים'],
    [$('#cauldron'), 'חבר אותם בקלחת'],
  ];
  const [node, text] = targets[tut.step];
  if (!node) return;
  const r = node.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = tut.step === 2 ? r.top + r.height * 0.55 : r.top + r.height * 0.45;
  const hand = $('.tut-hand', tut.node);
  hand.style.left = `${x - 23}px`;
  hand.style.top = `${y}px`;
  const bubble = $('.tut-bubble', tut.node);
  bubble.textContent = text;
  const bw = 170;
  const bx = Math.min(window.innerWidth - bw / 2 - 8, Math.max(bw / 2 + 8, x));
  bubble.style.left = `${bx}px`;
  bubble.style.top = `${r.top - 54}px`;
}

function endTutorial(completed) {
  if (!tut.on) return;
  tut.on = false;
  tut.node?.remove();
  tut.node = null;
  window.removeEventListener('resize', placeTutorial);
  if (completed) { S.tutorialDone = true; save(); }
}

// ---------- missions ----------

function missionProgress(m) {
  if (m.type === 'element') return [has.has(m.target) ? 1 : 0, 1];
  if (m.type === 'group') return [Math.min(m.count, countIn(D.groupById.get(m.target))), m.count];
  return [Math.min(m.count, has.size), m.count];
}

function checkMissions() {
  const done = [];
  for (const m of D.missions) {
    if (S.missionsDone.includes(m.id)) continue;
    const [p, t] = missionProgress(m);
    if (p >= t) {
      S.missionsDone.push(m.id);
      S.hints += m.reward;
      done.push(m);
    }
  }
  return done;
}

function renderMissions() {
  $('#m-count').textContent = `${S.missionsDone.length}/${D.missions.length}`;
  $('#m-list').innerHTML = D.missions.map((m) => {
    const [p, t] = missionProgress(m);
    const isDone = S.missionsDone.includes(m.id);
    return `<div class="scroll-card${isDone ? ' done' : ''}">
      <span class="ic">${m.icon}</span>
      <div class="body">
        <h3>${m.title}</h3>
        <p>${m.desc}</p>
        <div class="mini-bar"><i style="width:${(p / t * 100).toFixed(0)}%"></i></div>
        <div class="meta"><span class="num">${p}/${t}</span><span>פרס: ${m.reward} 💡</span></div>
      </div>
      ${isDone ? '<span class="wax-seal">הושלם</span>' : ''}
    </div>`;
  }).join('');
}

// ---------- collection (encyclopedia) ----------

let colFilter = 'all';
function renderCollection() {
  $('#c-count').textContent = `${has.size}/${D.total}`;
  $('#c-chips').innerHTML = [`<button class="chip${colFilter === 'all' ? ' on' : ''}" data-f="all">הכול</button>`]
    .concat(D.groups.map((g) => `<button class="chip${colFilter === g.id ? ' on' : ''}" data-f="${g.id}" style="--g:${g.color}"><span class="sym">${g.symbol}</span>${g.name}</button>`)).join('');
  const q = $('#c-search').value.trim();
  const groups = colFilter === 'all' ? D.groups : [D.groupById.get(colFilter)];
  const html = groups.map((g) => {
    let items = g.elements;
    if (q) items = items.filter((e) => has.has(e.id) && e.name.includes(q));
    if (!items.length) return '';
    return `<section class="c-section" style="--g:${g.color}"><h3>${g.symbol} ${g.name} <small class="num">${countIn(g)}/${g.elements.length}</small></h3>
      <div class="grid-c">${items.map((e) => coin(e, { unknown: !has.has(e.id) })).join('')}</div></section>`;
  }).join('');
  $('#c-list').innerHTML = html || '<p class="empty-note">לא נמצאו יסודות. אולי עוד לא גילית אותם?</p>';
}

function elementCard(id) {
  const e = el(id);
  const g = groupOf(id);
  const name = (x) => (has.has(x) ? `<span class="e"><i>${el(x).icon}</i>${el(x).name}</span>` : '<span class="q">?</span>');
  const makes = D.makes.get(id) || [];
  const uses = D.uses.get(id) || [];
  const known = uses.filter(([, , r]) => has.has(r));
  const hidden = uses.length - known.length;
  const row = (a, b, r) => `<div class="formula-row">${name(a)}<span class="op">+</span>${name(b)}<span class="op">=</span>${name(r)}</div>`;
  openOverlay(`
    <div class="hero" style="width:140px;height:140px"><div class="rays"></div>${coin(e, { tag: 'div', name: false })}</div>
    <p class="big-name">${e.name}</p>
    <span class="tag" style="color:${g.color}">${g.symbol} ${g.name}</span>
    ${D.final.has(id) ? '<span class="tag" style="color:var(--gold-deep)">★ יסוד סופי</span>' : ''}
    <p class="quote">״${e.quote}״</p>
    <div class="formula-list">
      <h3>איך יוצרים אותו</h3>
      ${D.start.includes(id) ? '<p>אחד מארבעת היסודות שאיתם הכול התחיל.</p>' : makes.map(([a, b]) => row(a, b, id)).join('')}
      <h3>משתתף בחיבורים</h3>
      ${known.map(([a, b, r]) => row(a, b, r)).join('') || (uses.length ? '' : '<p>אי אפשר לחבר אותו הלאה.</p>')}
      ${hidden ? `<p style="font-size:14px;color:var(--ink-soft)">ועוד ${hidden} ${hidden === 1 ? 'חיבור' : 'חיבורים'} שעוד לא גילית.</p>` : ''}
    </div>
    <button class="btn" data-close>סגור</button>`);
}

// ---------- puzzles ----------

function minSteps(given, goal) {
  const best = new Map(given.map((g) => [g, new Set()]));
  let changed = true;
  while (changed) {
    changed = false;
    for (const [a, b, r] of D.raw.recipes) {
      if (!best.has(a) || !best.has(b)) continue;
      const set = new Set([...best.get(a), ...best.get(b), r]);
      if (!best.has(r) || set.size < best.get(r).size) { best.set(r, set); changed = true; }
    }
  }
  return best.has(goal) ? best.get(goal).size : Infinity;
}

const starsFor = (p, moves) => {
  const min = minSteps(p.given, p.goal);
  return moves <= min ? 3 : moves <= min + 1 ? 2 : 1;
};

function renderPuzzles() {
  const solved = D.puzzles.filter((p) => S.puzzles[p.id]?.best).length;
  $('#z-count').textContent = `${solved}/${D.puzzles.length}`;
  $('#z-list').innerHTML = D.puzzles.map((p, i) => {
    const rec = S.puzzles[p.id];
    const unlocked = i === 0 || S.puzzles[D.puzzles[i - 1].id]?.best;
    const goal = el(p.goal);
    const stars = rec?.best ? '★'.repeat(starsFor(p, rec.best)) + '☆'.repeat(3 - starsFor(p, rec.best)) : '';
    return `<button type="button" class="scroll-card puz-card${unlocked ? '' : ' locked'}" data-p="${p.id}" ${unlocked ? '' : 'aria-disabled="true"'}>
      <span class="ic">${unlocked ? goal.icon : '🔒'}</span>
      <span class="body">
        <h3>${i + 1}. ${p.title}</h3>
        <p>${unlocked ? `מטרה: ${goal.name} · עד ${p.moves} מהלכים` : 'פתור את החידה הקודמת כדי לפתוח'}</p>
        ${unlocked ? `<span class="puz-given">${p.given.map((id) => el(id).icon).join(' ')}</span>` : ''}
      </span>
      ${rec?.best ? `<span class="stars">${stars}<br><small style="font-size:12px;color:var(--ink-soft)">${rec.best} מהלכים</small></span>` : ''}
    </button>`;
  }).join('');
}

function startPuzzle(id) {
  const p = D.puzzles.find((x) => x.id === id);
  play.mode = 'puzzle';
  play.puzzle = { def: p, avail: [...p.given], moves: 0, over: false };
  play.sel = { r: null, l: null };
  play.hl = null;
  if (cur === 'play') enterPlay();
  else show('play');
}

function renderGoal() {
  const { def, moves } = play.puzzle;
  const left = def.moves - moves;
  $('#goalbar').innerHTML = `<span class="goal">מטרה: ${coin(el(def.goal), { tag: 'span', name: false })} ${el(def.goal).name}</span>` +
    `<span class="moves num${left <= 1 ? ' low' : ''}">מהלכים: ${moves}/${def.moves}</span>`;
}

async function puzzleResult(r) {
  const P = play.puzzle;
  P.moves++;
  const pot = center($('#cauldron'));
  if (r && !P.avail.includes(r)) {
    P.avail.push(r);
    burst(pot.x, pot.y - pot.h * 0.2, [groupOf(r).color, '#E0A526', '#FFF3C4'], 18);
    sfx.chime();
    vibrate(30);
    const g = await growFromPot(r);
    await wait(200);
    g.remove();
    play.sel = { r: null, l: null };
    msg(`${el(r).icon} ${el(r).name}!`);
  } else if (r) {
    sfx.already();
    speech(`${el(r).icon} כבר יש לך את זה`, pot.x, pot.y - pot.h * 0.4);
  } else {
    failFx();
  }
  renderAllPlay();
  if (r === P.def.goal) {
    P.over = true;
    const rec = S.puzzles[P.def.id] || {};
    rec.best = rec.best ? Math.min(rec.best, P.moves) : P.moves;
    S.puzzles[P.def.id] = rec;
    save();
    sfx.fanfare();
    const stars = starsFor(P.def, P.moves);
    const idx = D.puzzles.indexOf(P.def);
    const next = D.puzzles[idx + 1];
    const choice = await openOverlay(`
      <h2 class="gold">פתרת את החידה!</h2>
      <div class="hero" style="width:140px;height:140px"><div class="rays"></div>${coin(el(P.def.goal), { tag: 'div', name: false })}</div>
      <p class="big-name">${el(P.def.goal).name}</p>
      <p style="font-size:30px;color:var(--gold);letter-spacing:4px">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
      <p>ב־<b class="num">${P.moves}</b> מהלכים</p>
      ${next ? '<button class="btn" data-close="next">לחידה הבאה</button>' : ''}
      <button class="btn ghost" data-close="list">לכל החידות</button>`, { dismissable: false });
    if (choice === 'next' && next) startPuzzle(next.id);
    else goBack();
    return;
  }
  if (P.moves >= P.def.moves) {
    P.over = true;
    const choice = await openOverlay(`
      <h2>נגמרו המהלכים</h2>
      <p style="font-size:44px;margin:8px 0">🌀</p>
      <p>לא נורא, הקלחת מחכה. רוצה לנסות שוב?</p>
      <button class="btn" data-close="retry">נסה שוב</button>
      <button class="btn ghost" data-close="list">לכל החידות</button>`, { dismissable: false });
    if (choice === 'retry') startPuzzle(P.def.id);
    else goBack();
  }
}

// ---------- settings ----------

function applySettings() {
  const st = S.settings;
  document.body.classList.toggle('night', st.night);
  document.body.classList.toggle('cb', st.cb);
  $('meta[name="theme-color"]').content = st.night ? '#1B2340' : '#F4EBD9';
  sfx.setSound(st.sound);
  sfx.setMusic(st.music);
}

function renderSettings() {
  const st = S.settings;
  const sw = (key, ic, title, sub) => `<div class="setting"><span class="ic">${ic}</span><span class="lbl"><b>${title}</b><span>${sub}</span></span>
    <button type="button" class="wood-switch" role="switch" aria-checked="${st[key]}" aria-label="${title}" data-key="${key}"></button></div>`;
  $('#s-list').innerHTML = `
    ${sw('sound', '🔔', 'צלילים', 'עיפרון, צ׳ימס ופוף')}
    ${sw('music', '🎵', 'מוזיקה', 'נבל, חליל ופסנתר רך')}
    ${sw('vibrate', '📳', 'רטט', 'רטט קצר בגילוי')}
    ${sw('night', '🌙', 'מצב לילה', 'כחול לילה עם כוכבים')}
    ${sw('cb', '👁️', 'מצב עיוורי צבעים', 'סמל של הקבוצה על כל יסוד')}
    ${sw('islandPeek', '🏝️', 'הופעה על האי', 'אחרי כל גילוי, היסוד נוחת על האי מול העיניים')}
    <div class="setting"><span class="ic">🌐</span><span class="lbl"><b>שפה</b><span>שפות נוספות בהמשך</span></span>
      <select class="select-pill" aria-label="שפה"><option selected>עברית</option></select></div>
    <div class="setting"><span class="ic">👆</span><span class="lbl"><b>הדרכה</b><span>להציג שוב את שלושת הצעדים</span></span>
      <button type="button" class="btn ghost" data-act="tutorial">הצג שוב</button></div>
    <div class="setting"><span class="ic">🧹</span><span class="lbl"><b>איפוס התקדמות</b><span>מוחק את כל הגילויים</span></span>
      <button type="button" class="btn danger" data-act="reset">איפוס</button></div>
    <p class="about">בראשית · ${D.total} יסודות ב־${D.groups.length} קבוצות<br>המשחק עובד גם בלי אינטרנט, וההתקדמות נשמרת במכשיר אחרי כל גילוי.</p>`;
}

async function settingsClick(e) {
  const swb = e.target.closest('.wood-switch');
  if (swb) {
    const key = swb.dataset.key;
    S.settings[key] = !S.settings[key];
    swb.setAttribute('aria-checked', S.settings[key]);
    applySettings();
    save();
    sfx.tick();
    return;
  }
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'tutorial') {
    S.tutorialDone = false;
    save();
    toast('ההדרכה תופיע במסך החיבור');
  } else if (act === 'reset') {
    const a = await openOverlay(`<h2>לאפס את ההתקדמות?</h2><p>כל ${has.size} הגילויים, המשימות והחידות יימחקו.</p>
      <button class="btn danger" data-close="yes">כן, לאפס</button><button class="btn ghost" data-close>ביטול</button>`);
    if (a !== 'yes') return;
    const b = await openOverlay(`<h2>בטוח לגמרי?</h2><p>אי אפשר לבטל את זה. העולם יחזור להיות סלע ריק.</p>
      <button class="btn danger" data-close="yes">מחק הכול</button><button class="btn ghost" data-close>לא, השאר</button>`);
    if (b !== 'yes') return;
    store.wipe();
    location.reload();
  }
}

// ---------- the new element arrives on the island ----------

function islandPeek(id) {
  return new Promise((resolve) => {
    const e = el(id);
    const ov = document.createElement('div');
    ov.className = 'peek';
    ov.innerHTML = `<div class="peek-card"><div class="peek-isl"></div><p class="peek-cap"><span class="ico">${e.icon}</span> ${e.name} הופיע על האי!</p></div>`;
    $('#overlay-root').append(ov);
    const isl = new Island($('.peek-isl', ov), { nameOf: (x) => `${el(x).icon} ${el(x).name}`, infoOf });
    isl.update(has, S.discovered);
    isl.arrive(id, { label: true });
    setTimeout(() => sfx.land(), 650);
    const t0 = Date.now();
    const entry = {
      close() {
        if (entry.closed) return;
        entry.closed = true;
        overlays.splice(overlays.indexOf(entry), 1);
        clearTimeout(timer);
        isl.destroy();
        ov.classList.add('closing');
        setTimeout(() => ov.remove(), 300);
        resolve();
      },
    };
    const timer = setTimeout(() => entry.close(), 3300);
    ov.addEventListener('click', () => { if (Date.now() - t0 > 500) entry.close(); });
    overlays.push(entry);
  });
}

// ---------- celebrations ----------

const FIGURE = `<svg class="figure" viewBox="0 0 50 76"><circle cx="25" cy="12" r="9" fill="#E8C49A" stroke="#2B1D12" stroke-width="2.5"/>
  <path d="M14 30 Q25 22 36 30 L38 58 L12 58 Z" fill="#8A6A3B" stroke="#2B1D12" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M18 58 L17 74 M32 58 L33 74" stroke="#2B1D12" stroke-width="3" stroke-linecap="round"/>
  <path d="M15 32 L8 50" stroke="#2B1D12" stroke-width="3" stroke-linecap="round"/>
  <path class="arm" d="M34 34 L44 18" stroke="#2B1D12" stroke-width="3" stroke-linecap="round"/></svg>`;

function humanCine() {
  setTimeout(() => sfx.bell(), 300);
  setTimeout(() => sfx.chime(), 1500);
  return openCine('cine-human', `<div class="beam"></div><div class="mud-mound"></div>${FIGURE}
    <p class="cine-caption">ויהי אדם</p><p class="cine-sub">דמות קטנה קמה מהבוץ, ומנופפת לך לשלום</p>`, { minTime: 3000 });
}

function cityCine() {
  sfx.fanfare();
  return openCine('cine-paper', `<div class="zoom-wrap" id="zoom-isl"></div>
    <p class="cine-caption">העיר הראשונה!</p><p class="cine-sub">תראה כמה העולם שלך גדל</p>`, {
    minTime: 3200,
    onOpen(c, entry) {
      const isl = new Island($('#zoom-isl', c), { nameOf: (id) => el(id).name, infoOf });
      isl.update(has, S.discovered);
      entry.cleanup = () => isl.destroy();
    },
  });
}

function fireworks(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const resize = () => { canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; };
  resize();
  const colors = ['#E0A526', '#E8572A', '#2E8BC0', '#5E9C3A', '#F6DC93', '#E86A92', '#FFFFFF'];
  const parts = [];
  let last = 0;
  let raf;
  const spawn = () => {
    const x = (0.15 + Math.random() * 0.7) * canvas.width;
    const y = (0.15 + Math.random() * 0.35) * canvas.height;
    const c = rnd(colors);
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      const v = (1.6 + Math.random() * 1.6) * dpr;
      parts.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c });
    }
  };
  const frame = (t) => {
    if (t - last > 650) { spawn(); last = t; }
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'round';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.px = p.x; p.py = p.y;
      p.vy += 0.035 * dpr;
      p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx; p.y += p.vy;
      p.life -= 0.012;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.strokeStyle = p.c;
      ctx.globalAlpha = p.life;
      ctx.lineWidth = 2.6 * dpr;
      ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

function milestoneCine(n) {
  sfx.fanfare();
  setTimeout(() => sfx.chime(), 500);
  return openCine('cine-dark', `<canvas class="firework-canvas"></canvas>
    <p class="cine-caption">הבורא מתקדם!</p><p class="cine-sub">גילית ${n} יסודות · דרגה חדשה: ${rankFor(n)}</p>`, {
    minTime: 2400,
    onOpen(c, entry) { entry.cleanup = fireworks($('canvas', c)); },
  });
}

function finaleCine() {
  sfx.bell();
  setTimeout(() => sfx.fanfare(), 1200);
  return openCine('cine-dark', `<canvas class="firework-canvas"></canvas><div class="planet"></div>
    <p class="cine-caption">השלמת את הבריאה!</p><p class="cine-sub">האי הפך לכוכב לכת שלם. דרגה: בורא</p>`, {
    minTime: 3500,
    onOpen(c, entry) { entry.cleanup = fireworks($('canvas', c)); },
  });
}

// ---------- wiring ----------

function wire() {
  document.addEventListener('pointerdown', () => sfx.unlock(), { passive: true });
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => {
    sfx.unlock();
    const to = b.dataset.go;
    if (to === 'play') { play.mode = 'main'; play.puzzle = null; play.sel = { r: null, l: null }; }
    show(to);
  }));
  $$('[data-back]').forEach((b) => b.addEventListener('click', () => { sfx.tick(); goBack(); }));

  $('.columns').addEventListener('click', (e) => {
    if (play.busy) return;
    const col = e.target.closest('.col');
    if (!col) return;
    const side = col.dataset.side;
    const tile = e.target.closest('.gtile');
    if (tile) { sfx.page(); play.open[side] = tile.dataset.group; renderColumn(side, true); return; }
    if (e.target.closest('.col-back')) { sfx.page(); play.open[side] = null; renderColumn(side, true); return; }
    const c = e.target.closest('.coin');
    if (c) select(side, c.dataset.id);
  });
  $$('.slot').forEach((s) => s.addEventListener('click', () => {
    if (play.busy) return;
    const side = s.dataset.side;
    if (!play.sel[side]) return;
    sfx.tick();
    play.sel[side] = null;
    for (const c of $$('#col-' + side + ' .coin.selected')) c.classList.remove('selected');
    renderSlots();
    tutorialStep();
  }));
  $('#cauldron').addEventListener('click', combine);
  $('#hint-btn').addEventListener('click', () => { if (!play.busy) openHints(); });

  $('#c-search').addEventListener('input', () => renderCollection());
  $('#c-chips').addEventListener('click', (e) => {
    const c = e.target.closest('.chip');
    if (!c) return;
    sfx.tick();
    colFilter = c.dataset.f;
    renderCollection();
  });
  $('#c-list').addEventListener('click', (e) => {
    const c = e.target.closest('.coin');
    if (!c) return;
    if (!has.has(c.dataset.id)) { sfx.nudge(); toast('עוד לא גילית את היסוד הזה'); return; }
    sfx.tick();
    elementCard(c.dataset.id);
  });
  $('#z-list').addEventListener('click', (e) => {
    const c = e.target.closest('.puz-card');
    if (!c || c.classList.contains('locked')) { if (c) sfx.nudge(); return; }
    sfx.tick();
    startPuzzle(c.dataset.p);
  });
  $('#s-list').addEventListener('click', settingsClick);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { save(); sfx.pauseAll(); } else sfx.resumeAll();
  });
  setInterval(hintTick, 1000);
}

async function boot() {
  try {
    D = await loadData();
  } catch (err) {
    document.body.insertAdjacentHTML('beforeend', `<p style="position:fixed;inset:auto 0 40% 0;text-align:center;font-size:18px">לא הצלחתי לטעון את נתוני המשחק.<br>נסה לרענן את הדף.</p>`);
    throw err;
  }
  S = store.load(D.start);
  S.discovered = S.discovered.filter((id) => D.byId.has(id));
  has = new Set(S.discovered);
  if (checkMissions().length) save(); // e.g. missions added in a newer version of the data
  applySettings();
  island = new Island($('#island'), { nameOf: (id) => `${el(id).icon} ${el(id).name}`, infoOf, onTap: () => sfx.tick() });
  wire();
  renderHome();
  sfx.bell();
  setTimeout(() => show('home'), 2700);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

boot();
