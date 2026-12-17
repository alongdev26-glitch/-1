// Everything you see: ground, the dirt road, scenery and the car models.
import * as THREE from 'three';
import { groundHeight, ROAD_WIDTH, SAMPLES, SECTORS, mulberry32, nearestIndex } from './track.js';

function canvasTexture(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function dirtTexture(color, rand) {
  const base = new THREE.Color(color);
  return canvasTexture(256, (g, s) => {
    g.fillStyle = '#' + base.getHexString();
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 4200; i++) {
      const c = base.clone().offsetHSL(0, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.16);
      g.fillStyle = '#' + c.getHexString();
      const r = rand() * 2.4 + 0.4;
      g.fillRect(rand() * s, rand() * s, r, r);
    }
    // Wheel ruts along the road (texture v runs along the road).
    g.globalAlpha = 0.18;
    g.fillStyle = '#000';
    for (const u of [0.3, 0.7]) g.fillRect(u * s - 10, 0, 20, s);
    g.globalAlpha = 1;
  });
}

function grassTexture(c1, c2, rand) {
  const a = new THREE.Color(c1), b = new THREE.Color(c2);
  return canvasTexture(256, (g, s) => {
    g.fillStyle = '#' + a.getHexString();
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) {
      const c = a.clone().lerp(b, rand()).offsetHSL(0, 0, (rand() - 0.5) * 0.08);
      g.fillStyle = '#' + c.getHexString();
      g.fillRect(rand() * s, rand() * s, rand() * 3 + 1, rand() * 3 + 1);
    }
  });
}

export function buildWorld(scene, stage) {
  const rand = mulberry32(stage.seed + 55);
  const B = stage.biome;
  scene.background = new THREE.Color(B.sky);
  scene.fog = new THREE.Fog(B.fog, 140, 520);

  const hemi = new THREE.HemisphereLight(0xffffff, B.ground, 1.6);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
  sun.position.set(120, 200, 80);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -60; sc.right = sc.top = 60; sc.near = 10; sc.far = 500;
  scene.add(sun, sun.target);

  // --- Terrain -----------------------------------------------------------
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of stage.points) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
  }
  const pad = 260;
  const sizeX = maxX - minX + pad * 2, sizeZ = maxZ - minZ + pad * 2;
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  const segs = 220;
  const tg = new THREE.PlaneGeometry(sizeX, sizeZ, segs, segs);
  tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position;
  let hint = 0;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + cx, z = pos.getZ(i) + cz;
    const g = groundHeight(stage, x, z, hint);
    hint = g.frame.index;
    // Hide the terrain just under the road so it never pokes through.
    const under = Math.abs(g.frame.lateral) < ROAD_WIDTH / 2 + 0.5 ? -0.25 : 0;
    pos.setXYZ(i, x, g.y + under, z);
  }
  tg.computeVertexNormals();
  const uv = tg.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sizeX / 9, uv.getY(i) * sizeZ / 9);
  const terrain = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ map: grassTexture(B.ground, B.ground2, rand) }));
  terrain.receiveShadow = true;
  scene.add(terrain);

  // --- Road ribbon --------------------------------------------------------
  const verts = [], uvs = [], idx = [];
  const half = ROAD_WIDTH / 2;
  let v = 0;
  for (let i = 0; i <= SAMPLES; i++) {
    const p = stage.points[i % SAMPLES], t = stage.tangents[i % SAMPLES];
    const nx = -t.z, nz = t.x;
    // Slightly wider "shoulder" pieces fade into the grass.
    for (const [o, u] of [[-half - 1.6, -0.12], [-half, 0], [half, 1], [half + 1.6, 1.12]]) {
      verts.push(p.x + nx * o, p.y + 0.04 - (Math.abs(o) > half ? 0.03 : 0), p.z + nz * o);
      uvs.push(u, v);
    }
    v += stage.length / SAMPLES / 10;
    if (i < SAMPLES) {
      const a = i * 4, b = (i + 1) * 4;
      for (let k = 0; k < 3; k++) idx.push(a + k, a + k + 1, b + k, a + k + 1, b + k + 1, b + k);
    }
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  rg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  rg.setIndex(idx);
  rg.computeVertexNormals();
  const road = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ map: dirtTexture(B.dirt, rand), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
  road.receiveShadow = true;
  scene.add(road);

  // --- Start gate, sector boards, marker posts --------------------------
  addGate(scene, stage, 0, 0xe8402a, 'זינוק');
  SECTORS.forEach((s, i) => addGate(scene, stage, s, 0x2f6fde, `S${i + 1}`, true));
  addPosts(scene, stage);

  // --- Scenery ------------------------------------------------------------
  addScenery(scene, stage, rand, { minX: minX - pad, maxX: maxX + pad, minZ: minZ - pad, maxZ: maxZ + pad });

  return { sun, terrain };
}

function labelTexture(text, bg, fg = '#fff') {
  return canvasTexture(256, (g, s) => {
    g.fillStyle = bg; g.fillRect(0, 0, s, s);
    g.fillStyle = fg;
    g.font = `bold ${text.length > 3 ? 64 : 110}px sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.direction = /[\u0590-\u05FF]/.test(text) ? 'rtl' : 'ltr';
    g.fillText(text, s / 2, s / 2 + 4);
  });
}

function addGate(scene, stage, i, color, text, small = false) {
  const p = stage.points[i], t = stage.tangents[i];
  const nx = -t.z, nz = t.x;
  const half = ROAD_WIDTH / 2 + 1.2;
  const h = small ? 4.2 : 6;
  const mat = new THREE.MeshLambertMaterial({ color });
  const group = new THREE.Group();
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, 0.5), mat);
    post.position.set(p.x + nx * half * s, p.y + h / 2, p.z + nz * half * s);
    post.castShadow = true;
    group.add(post);
  }
  // A plain beam with a flat sign on each side; each sign faces outwards so
  // the text reads correctly from both directions.
  const hex = '#' + new THREE.Color(color).getHexString();
  const bw = half * 2 + 0.5, bh = small ? 1.1 : 1.6;
  const banner = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.3), new THREE.MeshLambertMaterial({ color }));
  banner.position.set(p.x, p.y + h - 0.6, p.z);
  banner.rotation.y = Math.atan2(nx, nz) + Math.PI / 2;
  banner.castShadow = true;
  const tex = labelTexture(text, hex);
  tex.repeat.set(small ? 3 : 4, 1);
  for (const side of [1, -1]) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.1, bh - 0.1), new THREE.MeshLambertMaterial({ map: tex }));
    sign.position.z = 0.16 * side;
    if (side < 0) sign.rotation.y = Math.PI;
    banner.add(sign);
  }
  group.add(banner);
  if (!small) {
    // Chequered line on the road.
    const chk = canvasTexture(64, (g, s) => {
      for (let y = 0; y < 2; y++) for (let x = 0; x < 8; x++) {
        g.fillStyle = (x + y) % 2 ? '#111' : '#f4f4f4';
        g.fillRect((x * s) / 8, (y * s) / 2, s / 8, s / 2);
      }
    });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 1.4), new THREE.MeshLambertMaterial({ map: chk, polygonOffset: true, polygonOffsetFactor: -4 }));
    line.rotation.x = -Math.PI / 2;
    line.rotation.z = Math.atan2(nx, nz) + Math.PI / 2;
    line.position.set(p.x, p.y + 0.07, p.z);
    group.add(line);
  }
  scene.add(group);
}

function addPosts(scene, stage) {
  // Red/white posts on the outside of each bend help read the corner.
  const geo = new THREE.CylinderGeometry(0.12, 0.12, 1.2, 6);
  const mats = [new THREE.MeshLambertMaterial({ color: 0xffffff }), new THREE.MeshLambertMaterial({ color: 0xd8342a })];
  const spots = [];
  for (let i = 0; i < SAMPLES; i += 9) {
    const a = stage.tangents[(i - 6 + SAMPLES) % SAMPLES], b = stage.tangents[(i + 6) % SAMPLES];
    const turn = a.x * b.z - a.z * b.x; // >0: road bends left
    if (Math.abs(turn) < 0.05) continue;
    spots.push({ i, side: turn > 0 ? 1 : -1 });
  }
  for (const [k, mat] of mats.entries()) {
    const list = spots.filter((_, j) => j % 2 === k);
    const inst = new THREE.InstancedMesh(geo, mat, list.length);
    const m = new THREE.Matrix4();
    list.forEach(({ i, side }, j) => {
      const p = stage.points[i], t = stage.tangents[i];
      const o = (ROAD_WIDTH / 2 + 1.4) * side; // outside of the bend = right-hand normal side
      m.makeTranslation(p.x - t.z * o, p.y + 0.6, p.z + t.x * o);
      inst.setMatrixAt(j, m);
    });
    scene.add(inst);
  }
}

function addScenery(scene, stage, rand, box) {
  const B = stage.biome;
  const kinds = {
    pine: () => ({ trunk: 0x6b4a2b, crowns: [0x2f5a2a, 0x3b6b30, 0x27502a], shape: 'cone' }),
    snowpine: () => ({ trunk: 0x5a4230, crowns: [0x2e4d3a, 0x3c5c44, 0xe9f0f4], shape: 'cone' }),
    autumn: () => ({ trunk: 0x5e4128, crowns: [0xd2722a, 0xe0a23a, 0xa8432a, 0x6f7f2e], shape: 'ball' }),
    cactus: () => ({ trunk: 0x4f7a3a, crowns: [0x5d8c43, 0x4a7a36], shape: 'cactus' }),
  };
  const K = kinds[B.trees]();
  const spots = [];
  let hint = 0;
  const tries = 4200;
  for (let n = 0; n < tries; n++) {
    const x = box.minX + rand() * (box.maxX - box.minX);
    const z = box.minZ + rand() * (box.maxZ - box.minZ);
    const near = nearestIndex(stage, x, z, -1);
    if (near.dist < ROAD_WIDTH / 2 + 5) continue;
    // Denser close to the road, sparse far away.
    if (near.dist > 60 && rand() < 0.55) continue;
    const g = groundHeight(stage, x, z, near.index);
    hint = g.frame.index;
    spots.push({ x, y: g.y, z, s: 0.7 + rand() * 0.9, r: rand() * Math.PI * 2, c: Math.floor(rand() * K.crowns.length) });
  }
  void hint;

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  const place = (geo, color, list, lift, stretch = 1) => {
    const inst = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color, flatShading: true }), list.length);
    list.forEach((t, j) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.r);
      sc.set(t.s, t.s * stretch, t.s);
      ps.set(t.x, t.y + lift * t.s * stretch, t.z);
      m.compose(ps, q, sc);
      inst.setMatrixAt(j, m);
    });
    inst.castShadow = true;
    scene.add(inst);
  };

  if (K.shape === 'cactus') {
    place(new THREE.CylinderGeometry(0.45, 0.55, 5, 7), K.trunk, spots, 2.5);
    const arms = spots.filter((_, i) => i % 2 === 0);
    place(new THREE.CapsuleGeometry(0.32, 1.6, 3, 6).translate(1.0, 0.8, 0), K.crowns[0], arms, 2.2);
  } else {
    place(new THREE.CylinderGeometry(0.25, 0.35, 2.4, 6), K.trunk, spots, 1.2);
    K.crowns.forEach((color, ci) => {
      const list = spots.filter((t) => t.c === ci);
      if (K.shape === 'cone') {
        place(new THREE.ConeGeometry(2.4, 6.5, 7), color, list, 5.0);
      } else {
        place(new THREE.IcosahedronGeometry(2.6, 0), color, list, 4.2);
      }
    });
  }

  // Rocks near the road edge.
  const rocks = [];
  for (let n = 0; n < 260; n++) {
    const i = Math.floor(rand() * SAMPLES);
    const p = stage.points[i], t = stage.tangents[i];
    const side = rand() < 0.5 ? -1 : 1;
    const o = (ROAD_WIDTH / 2 + 3 + rand() * 14) * side;
    const x = p.x - t.z * o, z = p.z + t.x * o;
    rocks.push({ x, y: groundHeight(stage, x, z, i).y - 0.2, z, s: 0.4 + rand() * 1.1, r: rand() * 6, c: 0 });
  }
  place(new THREE.DodecahedronGeometry(1, 0), 0x8b8680, rocks, 0.3, 0.7);

  // Distant mountain ring.
  const cx = (box.minX + box.maxX) / 2, cz = (box.minZ + box.maxZ) / 2;
  const R = Math.max(box.maxX - box.minX, box.maxZ - box.minZ) * 0.75;
  const mount = [];
  for (let k = 0; k < 40; k++) {
    const a = (k / 40) * Math.PI * 2 + rand() * 0.1;
    mount.push({ x: cx + Math.cos(a) * R, y: -10, z: cz + Math.sin(a) * R, s: 50 + rand() * 60, r: rand() * 6, c: 0 });
  }
  const mcol = new THREE.Color(B.fog).lerp(new THREE.Color(0x6d7a86), 0.45).getHex();
  place(new THREE.ConeGeometry(1.6, 1.4, 6), mcol, mount, 0.6);
}

// A chunky little rally hatchback, built from boxes. Original design.
export function buildCar(colors = {}) {
  const body = colors.body ?? 0xf27a1a;
  const stripe = colors.stripe ?? 0xffffff;
  const g = new THREE.Group();
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.1, ...o });
  const bodyMat = mat(body);
  const dark = mat(0x1d1f24, { roughness: 0.8 });
  const glass = mat(0x22303a, { roughness: 0.15, metalness: 0.4 });

  const add = (geo, m, x, y, z) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    g.add(mesh);
    return mesh;
  };
  add(new THREE.BoxGeometry(1.9, 0.55, 3.9), bodyMat, 0, 0.62, 0);          // lower body
  add(new THREE.BoxGeometry(1.7, 0.6, 2.0), bodyMat, 0, 1.18, -0.35);       // cabin
  add(new THREE.BoxGeometry(1.62, 0.5, 0.08), glass, 0, 1.2, 0.67).rotation.x = -0.35; // windscreen
  add(new THREE.BoxGeometry(1.62, 0.45, 0.08), glass, 0, 1.2, -1.36);        // rear window
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.06, 0.4, 1.6), glass, 0.86 * s, 1.22, -0.35);
  add(new THREE.BoxGeometry(0.4, 0.02, 3.92), mat(stripe), 0, 0.905, 0);    // bonnet stripe
  add(new THREE.BoxGeometry(0.4, 0.02, 2.0), mat(stripe), 0, 1.485, -0.35);
  add(new THREE.BoxGeometry(2.05, 0.25, 4.0), dark, 0, 0.36, 0);            // skirts / bumpers
  add(new THREE.BoxGeometry(1.75, 0.06, 1.5), dark, 0, 1.52, -0.45);        // roof rack
  add(new THREE.BoxGeometry(1.9, 0.08, 0.35), bodyMat, 0, 1.45, -1.5);      // spoiler
  for (const s of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 12), mat(0xfff6c8, { emissive: 0xfff2a0, emissiveIntensity: 0.6 }), 0.55 * s, 0.72, 1.96).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 10), mat(0xfff6c8, { emissive: 0xfff2a0, emissiveIntensity: 0.5 }), 0.25 * s, 0.4, 2.0).rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.35, 0.14, 0.05), mat(0xb0161b, { emissive: 0x80080b, emissiveIntensity: 0.5 }), 0.7 * s, 0.75, -1.96);
  }
  // Race number door panels.
  const numTex = labelTexture('7', '#ffffff', '#111');
  for (const s of [-1, 1]) {
    const plate = add(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshLambertMaterial({ map: numTex }), 0.955 * s, 0.68, 0.1);
    plate.rotation.y = (Math.PI / 2) * s;
  }

  const wheels = [];
  const tyre = new THREE.CylinderGeometry(0.42, 0.42, 0.36, 16);
  tyre.rotateZ(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.22, 0.22, 0.38, 8);
  hub.rotateZ(Math.PI / 2);
  for (const [x, z] of [[-0.88, 1.3], [0.88, 1.3], [-0.88, -1.3], [0.88, -1.3]]) {
    const w = new THREE.Group();
    w.position.set(x, 0.42, z);
    const t = new THREE.Mesh(tyre, dark); t.castShadow = true;
    const h = new THREE.Mesh(hub, mat(0xd9d9d9, { metalness: 0.6, roughness: 0.3 }));
    w.add(t, h);
    g.add(w);
    wheels.push(w);
  }
  g.userData.wheels = wheels;
  return g;
}

export function makeGhost(car) {
  car.traverse((o) => {
    if (o.isMesh) {
      o.material = o.material.clone();
      o.material.transparent = true;
      o.material.opacity = 0.35;
      o.material.depthWrite = false;
      o.castShadow = false;
    }
  });
  return car;
}

// Dust kicked up by the wheels.
export function createDust(scene, color) {
  const N = 260;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3).fill(-9999);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = canvasTexture(64, (g, s) => {
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, 'rgba(255,255,255,0.9)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, s, s);
  });
  const mat = new THREE.PointsMaterial({ size: 2.6, map: tex, color: new THREE.Color(color).offsetHSL(0, -0.1, 0.12), transparent: true, opacity: 0.55, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  const vel = new Float32Array(N * 3), life = new Float32Array(N);
  let next = 0;
  return {
    emit(x, y, z, vx, vz, amount) {
      for (let k = 0; k < amount; k++) {
        const i = next; next = (next + 1) % N;
        pos[i * 3] = x + (Math.random() - 0.5); pos[i * 3 + 1] = y + 0.3; pos[i * 3 + 2] = z + (Math.random() - 0.5);
        vel[i * 3] = vx * 0.25 + (Math.random() - 0.5) * 2; vel[i * 3 + 1] = 1 + Math.random() * 1.5; vel[i * 3 + 2] = vz * 0.25 + (Math.random() - 0.5) * 2;
        life[i] = 1.2;
      }
    },
    update(dt) {
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) continue;
        life[i] -= dt;
        if (life[i] <= 0) { pos[i * 3 + 1] = -9999; continue; }
        pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        vel[i * 3 + 1] *= 0.96;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
