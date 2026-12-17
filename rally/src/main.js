import * as THREE from 'three';
import './style.css';
import { generateStage, dayKey, formatTime, SAMPLES, SECTORS, nearestIndex } from './track.js';
import { createCar, stepCar, resetCar } from './physics.js';
import { buildWorld, buildCar, makeGhost, createDust } from './world.js';
import { createInput } from './input.js';
import { createEngineSound } from './sound.js';
import { loadDay, saveLap, loadGhost, CAR_COLORS, loadSettings, saveSettings } from './storage.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const today = params.get('day') && /^\d{4}-\d{2}-\d{2}$/.test(params.get('day')) ? params.get('day') : dayKey();
const stage = generateStage(today);
const settings = loadSettings();

// ---------- Renderer & scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.3, 1400);
const world = buildWorld(scene, stage);
const dust = createDust(scene, stage.biome.dirt);

let carMesh = buildCar(CAR_COLORS[settings.color] ?? CAR_COLORS[0]);
scene.add(carMesh);
const ghostMesh = makeGhost(buildCar({ body: 0x9ad0ff, stripe: 0xffffff }));
ghostMesh.visible = false;
scene.add(ghostMesh);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 78 : 62;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ---------- Game state ----------
const input = createInput($('touch'));
const engine = createEngineSound();
let car = createCar(stage);
let state = 'menu'; // menu | countdown | racing | finished | paused
let countdown = 0;
let lapStart = 0, raceTime = 0;
let nextSector = 0; // 0,1 = sector boards, 2 = finish
let splits = [];
let wrongWayTimer = 0;
let recording = [];
let ghost = null;
let day = loadDay(today);

const minimap = $('minimap');
drawMinimapBase();

function startRace() {
  car = createCar(stage);
  state = 'countdown';
  countdown = 3.0;
  raceTime = 0;
  nextSector = 0;
  splits = [];
  recording = [];
  ghost = loadGhost(today);
  ghostMesh.visible = !!ghost && settings.ghost;
  show('hud');
  $('countdown').textContent = '3';
  $('countdown').hidden = false;
  engine.start(settings.sound);
  setSplitBox();
}

function finishLap() {
  state = 'finished';
  const ms = Math.round(raceTime * 1000);
  const result = saveLap(today, ms, splits.map((s) => Math.round(s * 1000)), recording);
  day = loadDay(today);
  engine.idle();
  const best = day.best;
  $('res-time').textContent = formatTime(ms);
  $('res-best').textContent = formatTime(best?.ms);
  $('res-note').textContent = result.isBest
    ? (day.laps.length === 1 ? 'זמן ראשון להיום! עכשיו תשפר אותו.' : 'שיא אישי חדש להיום! 🔥')
    : `${formatDelta(ms - best.ms)} מהשיא שלך`;
  $('res-note').className = result.isBest ? 'good' : 'bad';
  $('res-sectors').innerHTML = splits.map((s, i) => {
    const prev = i ? splits[i - 1] : 0;
    return `<span>S${i + 1} ${(s - prev).toFixed(2)}</span>`;
  }).join('');
  renderAttempts($('res-attempts'));
  show('result');
}

function formatDelta(ms) {
  const s = (ms / 1000).toFixed(3);
  return ms >= 0 ? `+${s}` : s;
}

// ---------- Main loop ----------
const clock = new THREE.Clock();
let acc = 0;
const STEP = 1 / 120;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let camInit = false;

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, clock.getDelta());
  const controls = input.read();

  if (controls.pause && (state === 'racing' || state === 'countdown')) pause();
  if (controls.reset && state === 'racing') resetCar(car, stage);
  if ((controls.restart && state === 'finished') || (controls.padRestart && (state === 'racing' || state === 'finished'))) startRace();

  if (state === 'countdown') {
    countdown -= dt;
    const n = Math.ceil(countdown);
    $('countdown').textContent = n > 0 ? String(n) : 'סע!';
    if (countdown <= 0) { state = 'racing'; lapStart = performance.now(); setTimeout(() => ($('countdown').hidden = true), 600); }
  }

  if (state === 'racing' || state === 'finished' || state === 'menu') {
    const drive = state === 'racing' ? controls
      : state === 'finished' ? { throttle: 0, brake: 0.4, steer: 0, handbrake: false }
      : null;
    if (drive) {
      acc += dt;
      while (acc >= STEP) {
        const prevIndex = car.hint;
        stepCar(car, drive, stage, STEP);
        if (state === 'racing') {
          raceTime += STEP;
          trackProgress(prevIndex, car.hint);
          if (recording.length < raceTime * 30) recording.push([+car.x.toFixed(2), +car.y.toFixed(2), +car.z.toFixed(2), +car.heading.toFixed(3)]);
          if (state !== 'racing') break;
        }
        acc -= STEP;
      }
    }
  }

  // Dust from the wheels when sliding or on grass.
  const sp = Math.abs(car.speed);
  if (sp > 4 && state !== 'menu') {
    const amount = Math.min(3, Math.floor((car.slip * 0.4 + sp * 0.04) * (car.onRoad ? 1 : 1.6) * dt * 30));
    const bx = car.x - Math.sin(car.heading) * 1.6, bz = car.z - Math.cos(car.heading) * 1.6;
    if (amount > 0) dust.emit(bx, car.y, bz, -car.vx, -car.vz, amount);
  }
  dust.update(dt);

  updateCarMesh(carMesh, car, dt);
  updateGhost();
  updateCamera(dt);
  updateHud(controls);
  engine.update(car.speed, controls.throttle, car.slip, state === 'racing' || state === 'countdown');

  // Keep the shadow box around the car.
  world.sun.position.set(car.x + 60, car.y + 120, car.z + 40);
  world.sun.target.position.set(car.x, car.y, car.z);

  renderer.render(scene, camera);
}

function trackProgress(prev, cur) {
  // Sector boards and the finish only count when crossed in order, driving forwards.
  const crossed = (target) => {
    const d = (cur - prev + SAMPLES) % SAMPLES;
    if (d === 0 || d > SAMPLES / 2) return false;
    return ((target - prev + SAMPLES) % SAMPLES) <= d && ((target - prev + SAMPLES) % SAMPLES) > 0;
  };
  if (nextSector < 2 && crossed(SECTORS[nextSector])) {
    splits.push(raceTime);
    nextSector++;
    flashSplit(nextSector - 1);
  } else if (nextSector === 2 && crossed(0)) {
    splits.push(raceTime);
    flashSplit(2);
    finishLap();
  }
  // Wrong way.
  const t = stage.tangents[cur];
  const along = car.vx * t.x + car.vz * t.z;
  wrongWayTimer = along < -3 ? wrongWayTimer + STEP : 0;
}

function flashSplit(i) {
  const best = day.best?.splits;
  const el = $('split');
  const mine = splits[i];
  if (best && best[i] != null) {
    const d = mine * 1000 - best[i];
    el.textContent = `S${i + 1}  ${formatDelta(d)}`;
    el.className = d <= 0 ? 'good show' : 'bad show';
  } else {
    el.textContent = `S${i + 1}  ${formatTime(mine * 1000)}`;
    el.className = 'show';
  }
  clearTimeout(flashSplit.t);
  flashSplit.t = setTimeout(() => (el.className = ''), 2200);
  setSplitBox();
}

function setSplitBox() {
  ['s1', 's2', 's3'].forEach((id, i) => $(id).classList.toggle('done', i < splits.length));
}

function updateCarMesh(mesh, c, dt) {
  mesh.position.set(c.x, c.y, c.z);
  mesh.rotation.set(0, 0, 0);
  mesh.rotateY(c.heading);
  mesh.rotateX(-c.pitch);
  mesh.rotateZ(c.roll);
  const wheels = mesh.userData.wheels;
  if (wheels) {
    const spin = (c.speed / 0.42) * dt;
    wheels.forEach((w, i) => {
      w.children[0].rotation.x += spin; w.children[1].rotation.x += spin;
      if (i < 2) w.rotation.y = -c.steer * 0.45;
    });
  }
}

function updateGhost() {
  if (!ghost || !ghostMesh.visible) return;
  const t = state === 'racing' ? raceTime : 0;
  const f = t * 30;
  const i = Math.min(ghost.length - 2, Math.floor(f));
  if (i < 0) return;
  const a = ghost[i], b = ghost[i + 1], k = Math.min(1, f - i);
  let dh = b[3] - a[3];
  while (dh > Math.PI) dh -= Math.PI * 2;
  while (dh < -Math.PI) dh += Math.PI * 2;
  ghostMesh.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
  ghostMesh.rotation.set(0, a[3] + dh * k, 0);
}

function updateCamera(dt) {
  const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
  // Blend between where the car points and where it is going (shows the drift).
  const vlen = Math.hypot(car.vx, car.vz);
  let dx = fx, dz = fz;
  if (vlen > 3 && car.speed > 0) { dx = fx * 0.6 + (car.vx / vlen) * 0.4; dz = fz * 0.6 + (car.vz / vlen) * 0.4; }
  const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;

  let target, look;
  if (state === 'menu') {
    const t = performance.now() / 1000 * 0.15;
    target = new THREE.Vector3(car.x + Math.sin(t) * 9, car.y + 3.2, car.z + Math.cos(t) * 9);
    look = new THREE.Vector3(car.x, car.y + 0.8, car.z);
  } else if (settings.camera === 'hood') {
    target = new THREE.Vector3(car.x + fx * 0.6, car.y + 1.45, car.z + fz * 0.6);
    look = new THREE.Vector3(car.x + fx * 20, car.y + 1.2, car.z + fz * 20);
  } else {
    const dist = settings.camera === 'far' ? 11 : 7.2;
    const height = settings.camera === 'far' ? 4.4 : 2.9;
    target = new THREE.Vector3(car.x - dx * dist, car.y + height, car.z - dz * dist);
    look = new THREE.Vector3(car.x + dx * 4, car.y + 1.1, car.z + dz * 4);
  }
  const k = !camInit || settings.camera === 'hood' ? 1 : 1 - Math.exp(-dt * 7);
  camPos.lerp(target, k);
  camLook.lerp(look, !camInit ? 1 : 1 - Math.exp(-dt * 10));
  camInit = true;
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  const sp = Math.abs(car.speed);
  const fov = (innerWidth < innerHeight ? 78 : 62) + Math.min(10, sp * 0.22);
  if (Math.abs(camera.fov - fov) > 0.1) { camera.fov += (fov - camera.fov) * 0.1; camera.updateProjectionMatrix(); }
}

function updateHud(controls) {
  if (state !== 'racing' && state !== 'countdown' && state !== 'finished') return;
  $('time').textContent = formatTime(raceTime * 1000);
  $('speed').textContent = Math.round(Math.abs(car.speed) * 3.6);
  $('best-mini').textContent = formatTime(day.best?.ms);
  $('wrong').hidden = wrongWayTimer < 1;
  $('offroad').hidden = car.onRoad || state !== 'racing';
  drawMinimapCar();
  void controls;
}

// ---------- Minimap ----------
let mapScale = 1, mapCx = 0, mapCz = 0;
function drawMinimapBase() {
  const c = minimap, g = c.getContext('2d');
  const W = c.width = 220, H = c.height = 220;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of stage.points) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); }
  mapScale = (W - 30) / Math.max(maxX - minX, maxZ - minZ);
  mapCx = (minX + maxX) / 2; mapCz = (minZ + maxZ) / 2;
  drawMinimapBase.path = new Path2D();
  stage.points.forEach((p, i) => {
    const [x, y] = toMap(p.x, p.z);
    i ? drawMinimapBase.path.lineTo(x, y) : drawMinimapBase.path.moveTo(x, y);
  });
  drawMinimapBase.path.closePath();
  g.clearRect(0, 0, W, H);
  renderMap(g);
  // Same picture on the menu card.
  const menuMap = $('menu-map');
  menuMap.width = W; menuMap.height = H;
  renderMap(menuMap.getContext('2d'));
}
function toMap(x, z) { return [110 + (x - mapCx) * mapScale, 110 - (z - mapCz) * mapScale]; }
function renderMap(g) {
  g.lineJoin = 'round';
  g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 9; g.stroke(drawMinimapBase.path);
  g.strokeStyle = '#f2e6d0'; g.lineWidth = 5; g.stroke(drawMinimapBase.path);
  const [sx, sy] = toMap(stage.points[0].x, stage.points[0].z);
  g.fillStyle = '#e8402a'; g.beginPath(); g.arc(sx, sy, 6, 0, Math.PI * 2); g.fill();
}
function drawMinimapCar() {
  const g = minimap.getContext('2d');
  g.clearRect(0, 0, 220, 220);
  renderMap(g);
  if (ghostMesh.visible) {
    const [gx, gy] = toMap(ghostMesh.position.x, ghostMesh.position.z);
    g.fillStyle = '#9ad0ff'; g.beginPath(); g.arc(gx, gy, 5, 0, Math.PI * 2); g.fill();
  }
  const [x, y] = toMap(car.x, car.z);
  g.fillStyle = '#ffd23f'; g.strokeStyle = '#111'; g.lineWidth = 2;
  g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); g.stroke();
}

// ---------- Screens ----------
function show(name) {
  for (const id of ['menu', 'hud', 'result', 'pause', 'garage', 'help']) $(id).hidden = id !== name;
  document.body.dataset.screen = name;
  document.body.classList.toggle('touch', input.isTouch());
  $('touch').hidden = !(name === 'hud' && input.isTouch());
}

function pause() {
  if (state !== 'racing' && state !== 'countdown') return;
  pause.prev = state;
  state = 'paused';
  engine.idle();
  show('pause');
}
function resume() {
  state = pause.prev || 'racing';
  if (state === 'racing') lapStart = performance.now() - raceTime * 1000;
  clock.getDelta();
  show('hud');
  engine.start(settings.sound);
}

function renderAttempts(el) {
  const laps = [...day.laps].sort((a, b) => a.ms - b.ms).slice(0, 5);
  el.innerHTML = laps.length
    ? laps.map((l, i) => `<li><b>${i + 1}</b><span>${formatTime(l.ms)}</span><small>${new Date(l.at).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}</small></li>`).join('')
    : '<li class="empty">עוד לא נסעת היום</li>';
}

function refreshMenu() {
  const d = new Date(today + 'T12:00:00');
  $('menu-date').textContent = d.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
  $('menu-biome').textContent = `${stage.biome.name} · ${(stage.length / 1000).toFixed(2)} ק״מ`;
  $('menu-best').textContent = formatTime(day.best?.ms);
  $('menu-count').textContent = day.laps.length;
  renderAttempts($('menu-attempts'));
  $('opt-sound').checked = settings.sound;
  $('opt-ghost').checked = settings.ghost;
  $('opt-camera').value = settings.camera;
  tickNextStage();
}

function tickNextStage() {
  const now = new Date();
  const mid = new Date(now); mid.setHours(24, 0, 0, 0);
  const s = Math.max(0, Math.floor((mid - now) / 1000));
  $('menu-next').textContent = `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
setInterval(() => state === 'menu' && tickNextStage(), 1000);

async function share() {
  const best = day.best?.ms;
  const url = location.origin + location.pathname;
  const text = best
    ? `עשיתי ${formatTime(best)} בשלב היומי של אבק 🏁 (${today}). תנסו לנצח אותי!`
    : `השלב היומי של אבק 🏁 (${today}). מי עושה זמן יותר טוב?`;
  if (navigator.share) {
    try { await navigator.share({ title: 'אבק · ראלי יומי', text, url }); return; }
    catch (e) { if (e?.name === 'AbortError') return; /* share blocked: copy instead */ }
  }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('הועתק! שלח לחברים'); }
  catch { toast('לא הצלחתי להעתיק'); }
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 2000);
}

function renderGarage() {
  const list = $('garage-list');
  list.innerHTML = '';
  CAR_COLORS.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'swatch' + (i === settings.color ? ' on' : '');
    b.style.background = `linear-gradient(135deg, #${c.body.toString(16).padStart(6, '0')} 60%, #${c.stripe.toString(16).padStart(6, '0')} 60%)`;
    b.title = c.name;
    b.setAttribute('aria-label', c.name);
    b.onclick = () => {
      settings.color = i; saveSettings(settings);
      scene.remove(carMesh);
      carMesh = buildCar(c);
      scene.add(carMesh);
      renderGarage();
    };
    list.appendChild(b);
  });
  $('garage-name').textContent = CAR_COLORS[settings.color].name;
}

$('btn-play').onclick = startRace;
$('btn-again').onclick = startRace;
$('btn-home').onclick = () => { state = 'menu'; engine.stop(); car = createCar(stage); refreshMenu(); show('menu'); };
$('btn-share').onclick = share;
$('btn-share2').onclick = share;
$('btn-resume').onclick = resume;
$('btn-restart').onclick = () => startRace();
$('btn-quit').onclick = () => { state = 'menu'; engine.stop(); car = createCar(stage); refreshMenu(); show('menu'); };
$('btn-pause').onclick = pause;
$('btn-garage').onclick = () => { renderGarage(); show('garage'); };
$('btn-garage-done').onclick = () => show('menu');
$('btn-help').onclick = () => show('help');
$('btn-help-done').onclick = () => show('menu');
$('opt-sound').onchange = (e) => { settings.sound = e.target.checked; saveSettings(settings); };
$('opt-ghost').onchange = (e) => { settings.ghost = e.target.checked; saveSettings(settings); };
$('opt-camera').onchange = (e) => { settings.camera = e.target.value; saveSettings(settings); };
$('btn-cam').onclick = () => {
  const order = ['chase', 'far', 'hood'];
  settings.camera = order[(order.indexOf(settings.camera) + 1) % order.length];
  saveSettings(settings);
};
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// Debug hook for automated checks; harmless for players.
window.__avak = { stage, get car() { return car; }, get state() { return state; }, startRace, nearestIndex };

refreshMenu();
show('menu');
frame();
