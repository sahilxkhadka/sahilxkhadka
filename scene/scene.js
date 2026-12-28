// The land of the trek in 3D: mountains, valley, village, billboards. render.js takes the pictures of it.
// Units: 100 pixels of the picture are one unit. x goes right, y up, z towards you, which is down the page.

import * as THREE from 'three';
const T = 32 * Math.PI / 180, C = Math.cos(T), S = Math.sin(T), U0 = 14, H = 3300;
const mul = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const rnd = mul(7);
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1, y * 2.1) * .3 + noise(x * 4.3, y * 4.3) * .15;
const ridge = (x, y) => { let a = 0, w = .6; for (let k = 0; k < 3; k++) { a += w * (1 - Math.abs(2 * noise(x, y) - 1)); x *= 2.1; y *= 2.1; w *= .45; } return a; };
const peaks = [[-0.72, 0, 13.1, 8.6], [-6.8, -3.2, 7.6, 6], [6.3, -2.4, 8.6, 6.4], [4.1, 2.2, 5.6, 4.6], [-5, 2.6, 4.6, 4.4], [10.5, -4, 6.5, 6], [-11, -4.5, 6, 6]];
const river = z => 1.6 * Math.sin(z * .32 + .4) + .7 * Math.sin(z * .71);
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let ledges = [];
const height = (x, z) => { let h = raw(x, z); for (const [a, b, y] of ledges) { const d = Math.hypot((x - a) / 1.15, (z - b - .25) / .8); if (d < 1.5) h += (y - h) * smooth(1.5, .8, d); } return h; };
const raw = (x, z) => {
  let h = 0;
  for (const [cx, cz, top, r] of peaks) {
    const dx = x - cx, dz = z - cz, a = Math.atan2(dz, dx), d = Math.hypot(dx, dz);
    const ribs = 1 + .2 * Math.sin(a * 5 + cx * 3 + d * .35) * smooth(0, 2.5, d);
    const t = Math.max(0, 1 - d / (r * ribs));
    const k = top * (t ** 1.22) * (1 - .28 * (1 - ridge(x * .55 + cx, z * .55)) * smooth(0, 1.4, d));
    h = Math.max(h, k);
  }
  const valley = smooth(5, 11, z);
  const side = smooth(2.6, 7.5, Math.abs(x - river(z)));
  let hills = valley * (side * (2.6 * fbm(x * .22 + 5, z * .2) + 1.1) + .25 * fbm(x * .6, z * .6));
  const step = .3; hills = Math.floor(hills / step) * step + step * smooth(.78, 1, (hills / step) % 1);
  h = Math.max(h * (1 - valley * .85), hills + .12);
  h *= 1 - .92 * smooth(1.1, .45, Math.abs(x - river(z))) * smooth(6, 9, z);
  const lake = Math.hypot((x - river(28)) / 6.4, (z - 28.5) / 4.6);
  h = h * smooth(.8, 1.15, lake);
  return h;
};
const col = c => new THREE.Color(c);
const add = (scene, geo, color, x, y, z, ry = 0, em) => { const m = new THREE.Mesh(geo, em ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1 })); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = !em; scene.add(m); return m; };
const project = (x, y, z) => [+(window.half + 100 * x).toFixed(1), +((U0 - (y * C - z * S)) * 100).toFixed(1)];
const lights = (scene, night, far) => {
  scene.add(new THREE.HemisphereLight(night ? 0x7f9bff : 0xcfe6ff, night ? 0x33306a : 0x8f8a6a, night ? 1.15 : 1.5));
  const sun = new THREE.DirectionalLight(night ? 0xffbfa0 : 0xfff0d8, night ? 1.75 : 2.7);
  sun.position.set(26, night ? 20 : 30, 22); sun.target.position.set(0, 2, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 26, bottom: -26, near: 1, far: 90 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
  scene.add(sun, sun.target);
  const moon = new THREE.DirectionalLight(night ? 0x86a2ff : 0xbfd8ff, night ? 1.0 : .6); moon.position.set(-20, 18, 10); scene.add(moon);
};
// A picture without perspective, looking down at 32 degrees, so that the page can scroll along it.
const shoot = (scene, w, h, up) => {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(w, h, false); r.setClearColor(0, 0);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
  const cam = new THREE.OrthographicCamera(-w / 200, w / 200, h / 200, -h / 200, .1, 200);
  const dir = new THREE.Vector3(0, S, C), mid = up - h / 200; // picture centre, along the camera's up vector (0, C, -S)
  cam.position.set(0, C * mid, -S * mid).addScaledVector(dir, 80); cam.up.set(0, 1, 0); cam.rotation.set(-T, 0, 0);
  r.render(scene, cam); const url = r.domElement.toDataURL('image/png'); r.dispose(); r.forceContextLoss(); return url;
};
const terrain = (night) => {
  const g = new THREE.PlaneGeometry(26, 52, 88, 172).toNonIndexed(); g.rotateX(-Math.PI / 2); g.translate(0, 0, 17);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const ox = p.getX(i), oz = p.getZ(i); const x = ox + (hash(ox * 3.1, oz * 1.7) - .5) * .16, z = oz + (hash(ox * 1.3, oz * 4.1) - .5) * .16; p.setXYZ(i, x, height(x, z), z); }
  g.computeVertexNormals(); const n = g.attributes.normal, c = new Float32Array(p.count * 3);
  const snow = [col('#ffffff'), col('#eaf1ff')], rock = [col('#6c7391'), col('#5a6080'), col('#7c82a0')], green = [col('#5c9a62'), col('#6eaa62'), col('#4d8b5e')], gold = [col('#e0b552'), col('#c9c05c'), col('#93b65a')], shore = col('#d9c79a'), alp = [col('#5f7f6a'), col('#72886f')];
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, up = n.getY(i), q = hash(x * 9, z * 9);
    const line = 3.7 + 1.9 * noise(x * .8, z * .8); let k;
    if (y > line && (up > .3 || y > 9)) k = snow[+(q > .6)]; else if (y > 2.9 && z < 9) k = up > .8 && y < line ? alp[+(q > .5)] : rock[Math.floor(q * 3)];
    else if (y < .1) k = shore; else if (up < .8) k = rock[Math.floor(q * 3)].clone().lerp(green[0], .45);
    else if (z > 9 && Math.abs(x - river(z)) > 2.4) k = (Math.floor(y / .3 + .15) % 3 ? green : gold)[Math.floor(noise(x * .7, z * .7) * 2.99)]; else k = green[Math.floor(q * 3)];
    for (let j = 0; j < 3; j++) k.toArray(c, (i + j) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })); m.castShadow = m.receiveShadow = true; return m;
};
// Everything on the land. Places come from places.json; it also tells where they end up in the picture.
window.build = async ({ night, screens, boards, camps, trail, W, stupa }) => { window.half = W / 2; ledges = camps.map(([x, z]) => [x, z, raw(x, z) * .97]); trail = trail.map(([x, z]) => [z > 10 ? river(z) + x : x, z]);
  const scene = new THREE.Scene(); lights(scene, night); scene.add(terrain(night));
  const out = { points: {} };
  // water
  const water = add(scene, new THREE.PlaneGeometry(30, 40), night ? '#4c8fc6' : '#4fb0e8', 0, .07, 25, 0); water.receiveShadow = false; water.geometry.rotateX(-Math.PI / 2); water.castShadow = false; 
  // pines
  const taken = [...boards, ...camps, stupa].map(b => [b[0], b[1]]);
  const cone = new THREE.ConeGeometry(.17, .5, 6), greens = ['#2f7a5a', '#276b52', '#3b8a5f'];
  let trees = 0; for (let i = 0; i < 9000 && trees < 620; i++) {
    const x = -10 + rnd() * 20, z = 3 + rnd() * 33, y = height(x, z);
    if (y < .2 || y > 3.6 || fbm(x * .5 + 9, z * .5) < .47 || Math.abs(height(x + .2, z) - y) > .25) continue;
    if (taken.some(([a, b]) => Math.abs(a - x) < 2.1 && z > b - .9 && z < b + 2.6)) continue;
    const s = .7 + rnd() * .8, c = greens[i % 3]; const a = add(scene, cone, c, x, y + .3 * s, z); a.scale.setScalar(s); const b = add(scene, cone, c, x, y + .52 * s, z); b.scale.setScalar(s * .72); trees++;
  }
  // houses: white and ochre walls, tin roofs, lit windows
  const roofs = ['#d9482f', '#3f7fd0', '#e08a3a', '#4fa07a'];
  out.points.houses = [];
  for (let i = 0, n = 0; i < 4000 && n < 46; i++) {
    const x = -8.5 + rnd() * 17, z = 10 + rnd() * 23, y = height(x, z);
    if (y < .25 || y > 3.4 || Math.abs(x - river(z)) > 5.6 + rnd() * 3 || taken.some(([a, b]) => Math.abs(a - x) < (n >= 0 && taken.indexOf(taken.find(t => t[0] === a && t[1] === b)) < 12 ? 2.3 : 1.1) && z > b - 1 && z < b + (taken.findIndex(t => t[0] === a && t[1] === b) < 12 ? 2.6 : 1))) continue; taken.push([x, z]);
    const s = .8 + rnd() * .5, ry = (rnd() - .5) * .9, w = .62 * s, h = .5 * s, d = .46 * s, g = new THREE.Group(); g.position.set(x, y - .05, z); g.rotation.y = ry; scene.add(g);
    add(g, new THREE.BoxGeometry(w, h + .3, d), n % 3 ? '#f3ede0' : '#d9a066', 0, h / 2 - .15, 0);
    const roof = new THREE.CylinderGeometry(.001, 1, 1, 4, 1); roof.rotateY(Math.PI / 4); const r = add(g, roof, roofs[n % 4], 0, h + .13 * s, 0); r.scale.set(w * .92, .28 * s, d * .98);
    for (const k of [-1, 1]) add(g, new THREE.PlaneGeometry(.13 * s, .17 * s), night ? '#ffd27a' : '#44506e', k * w * .24, h * .52, d / 2 + .004, 0, 1);
    if (night) { const l = new THREE.PointLight(0xffa94d, .8, 1.6); l.position.set(0, h * .5, d); if (n % 3 === 0) g.add(l); }
    out.points.houses.push(project(x, y + h + .3, z)); n++;
  }
  // stupa on the lake shore
  { const [x, z] = stupa, y = height(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(1.25); scene.add(g);
    add(g, new THREE.BoxGeometry(2, .3, 2), '#f7f3ea', 0, .1, 0); add(g, new THREE.BoxGeometry(1.6, .25, 1.6), '#f7f3ea', 0, .36, 0);
    add(g, new THREE.SphereGeometry(.68, 18, 9, 0, 7, 0, Math.PI / 2), '#ffffff', 0, .48, 0); add(g, new THREE.BoxGeometry(.42, .36, .42), '#f0b429', 0, 1.3, 0, .25);
    add(g, new THREE.ConeGeometry(.26, .72, 4), '#f0b429', 0, 1.84, 0, .25 + Math.PI / 4); add(g, new THREE.SphereGeometry(.07, 8, 6), '#ffd95e', 0, 2.25, 0);
    out.points.stupa = project(x, y + 2.25 * 1.25, z); out.points.eyes = project(x, y + 1.3 * 1.25, z); }
  // tents
  const flap = pts => { const q = new THREE.Shape(); q.moveTo(...pts[0]); pts.slice(1).forEach(v => q.lineTo(...v)); return q; };
  out.points.camps = camps.map(([x, z]) => { const y = height(x, z) , g = new THREE.Group(); g.position.set(x, y + .12, z); g.rotation.y = .55; scene.add(g);
    const m = add(g, new THREE.ExtrudeGeometry(flap([[-.5, -.3], [.5, -.3], [.5, 0], [0, .66], [-.5, 0]]), { depth: .85, bevelEnabled: false }), '#ff9a3c', 0, 0, -.3); add(g, new THREE.ShapeGeometry(flap([[-.17, 0], [.17, 0], [0, .44]])), night ? '#fff0b8' : '#7a3b1a', 0, 0, .556, 0, 1);
    if (night) { m.material.emissive.set('#ff7a2a'); m.material.emissiveIntensity = .5; const l = new THREE.PointLight(0xffa04d, 1.6, 3); l.position.set(x + .5, y + 1, z + 1.5); scene.add(l); } return project(x, y + .4, z); });
  // the projects, as billboards
  const load = new THREE.TextureLoader();
  out.points.boards = [];
  for (const [i, [x, z, ry, w = 3.5]] of boards.entries()) {
    const y = Math.max(height(x - 1, z), height(x + 1, z), height(x, z)), h = w * .625, tex = await load.loadAsync(screens[i]); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, 0); scene.add(g); const lift = .75;
    for (const k of [-.36, .36]) add(g, new THREE.BoxGeometry(.13, 2.6, .13), '#6b4a34', k * w, .1, -.12);
    add(g, new THREE.BoxGeometry(w + .18, h + .18, .16), '#2a3046', 0, lift + h / 2, 0);
    const f = add(g, new THREE.PlaneGeometry(w, h), '#ffffff', 0, lift + h / 2, .085, 0, 1); f.material.map = tex; f.material.needsUpdate = true;
    if (night) { const l = new THREE.PointLight(0xbfd0ff, 5, 4.5); l.position.set(0, lift + .1, 1.4); g.add(l); }
    out.points.boards.push([project(x, y + lift, z), project(x, y + lift + h, z)]);
  }
  out.points.trail = trail.map(([x, z]) => project(x, height(x, z) + .06, z));
  out.points.summit = project(-.72, height(-.72, 0), 0);
  out.land = shoot(scene, W, H, U0);
  // the range behind
  const back = new THREE.Scene(); lights(back, night); { const g = new THREE.PlaneGeometry(26, 12, 80, 40).toNonIndexed(); g.rotateX(-Math.PI / 2); const p = g.attributes.position, tops = [[-11, 5.6], [-8.2, 7], [-5.6, 5.4], [-3, 5.8], [.4, 4.6], [3, 5.6], [5.8, 7.4], [8.6, 5.9], [11.4, 6.6]];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let h = 0; for (const [cx, t] of tops) h = Math.max(h, t * Math.max(0, 1 - Math.hypot(x - cx, z) / 4.6) ** 1.1 * (1 - .3 * (1 - ridge(x * .7 + cx, z * .7)))); p.setY(i, h); }
    const keep = []; for (let i = 0; i < p.count; i += 3) if (p.getY(i) + p.getY(i + 1) + p.getY(i + 2) > .6) for (let j = 0; j < 9; j++) keep.push(p.array[i * 3 + j]); g.setIndex(null); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(keep), 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: night ? '#8a90d8' : '#c7dcf5', flatShading: true, roughness: 1 })); m.position.set(0, 0, -11); back.add(m); }
  out.back = shoot(back, W, 1300, U0);
  // one cloud
  const sky = new THREE.Scene(); lights(sky, night); const cr = mul(23);
  for (let i = 0; i < 26; i++) { const t = (i / 25) * 2 - 1, s = (.5 + .5 * cr()) * (1.05 - Math.abs(t) * .75); const m = add(sky, new THREE.IcosahedronGeometry(s, 5), night ? '#dfe1ff' : '#ffffff', t * 3.1 + (cr() - .5) * .4, s * .45 + cr() * .2, (cr() - .5) * .9); m.material.flatShading = false; m.castShadow = false; m.receiveShadow = false; }
  out.cloud = shoot(sky, 820, 260, 1.75);
  return out;
};
