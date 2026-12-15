import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, clamp, sm, lin, eOut, eIn, eIO, eBack, mix, V, makeAvatar, poseAvatar, makeGolem, poseGolem, makePebble, posePebble,
  skyMaterial, glowSprite, dotTexture, cobbleTex, box, mat, canvas, tex } from './lib.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920), SAMPLES = +(Q.get('aa') ?? 4);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 3000);
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: SAMPLES });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .7, .45, 1.0); composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- environment ----------
scene.fog = new THREE.FogExp2('#1b2440', .0042);
const skyM = skyMaterial(); const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyM); scene.add(sky);
const moon = glowSprite('#dfe8ff', 90); scene.add(moon); const moonCore = glowSprite('#ffffff', 34); scene.add(moonCore);
const hemi = new THREE.HemisphereLight('#6f86c9', '#2a2420', .9); scene.add(hemi);
const moonL = new THREE.DirectionalLight('#9fb4ff', 1.2); moonL.position.set(-60, 120, -100); scene.add(moonL);
const keyL = new THREE.DirectionalLight('#ffd9b0', 1.6); scene.add(keyL); scene.add(keyL.target);
const rimL = new THREE.DirectionalLight('#7fa8ff', 1.4); scene.add(rimL); scene.add(rimL.target);
const fx = new THREE.PointLight('#ffffff', 0, 250, 1.4); scene.add(fx);
const gold = new THREE.PointLight('#ffb52e', 0, 60, 1.6); scene.add(gold);
const lanterns = [];
for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; const l = new THREE.PointLight('#ffaa55', 60, 45, 1.8); l.position.set(Math.cos(a) * 24, 6, Math.sin(a) * 24); scene.add(l); lanterns.push(l); }

const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ color: '#2b3a2c', roughness: 1 }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
const ct = cobbleTex(); ct.repeat.set(9, 9);
const plaza = new THREE.Mesh(new THREE.CircleGeometry(34, 64), new THREE.MeshStandardMaterial({ map: ct, roughness: .9 }));
plaza.rotation.x = -Math.PI / 2; plaza.position.y = .02; scene.add(plaza);

// houses (merged)
{
  const r = rng(5); const byMat = {}; const add = (m, g) => (byMat[m] = byMat[m] || []).push(g);
  const walls = ['#c9b8a0', '#a99b8c', '#d8cfc0', '#8f8a84', '#b6a38a'], roofs = ['#5a2d2a', '#3a3f55', '#4d3326', '#2f4040'];
  const place = (x, z, rot, s) => {
    const w = 8 + r() * 5, h = 6 + r() * 6, d = 8 + r() * 4;
    const tr = new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), V(s, s, s));
    const b = new THREE.BoxGeometry(w, h, d); b.translate(0, h / 2, 0); b.applyMatrix4(tr); add('w' + Math.floor(r() * walls.length), b);
    const rf = new THREE.ConeGeometry(Math.max(w, d) * .78, 4 + r() * 3, 4); rf.rotateY(Math.PI / 4); rf.scale(w / Math.max(w, d), 1, d / Math.max(w, d)); rf.translate(0, h + 2.2, 0); rf.applyMatrix4(tr); add('r' + Math.floor(r() * roofs.length), rf);
    const ch = new THREE.BoxGeometry(1.2, 3, 1.2); ch.translate(w * .25, h + 3, 0); ch.applyMatrix4(tr); add('w3', ch);
    for (let k = 0; k < 2 + Math.floor(r() * 3); k++) { if (r() < .35) continue; const win = new THREE.BoxGeometry(1.3, 1.7, .2); win.translate((k - 1.5) * 2.2, h * (.35 + r() * .3), d / 2 + .05); win.applyMatrix4(tr); add('win', win); }
    for (let k = 0; k < 2; k++) { if (r() < .5) continue; const win = new THREE.BoxGeometry(1.3, 1.7, .2); win.translate((k - .5) * 3, h * .5, -d / 2 - .05); win.applyMatrix4(tr); add('win', win); }
  };
  for (let ring = 0; ring < 4; ring++) {
    const R = 44 + ring * 20, n = 14 + ring * 6;
    for (let i = 0; i < n; i++) { const a = (i + r() * .4 + ring * .5) / n * Math.PI * 2; const x = Math.cos(a) * (R + r() * 6), z = Math.sin(a) * (R + r() * 6);
      if (Math.abs(x) < 10 && z < -30 && z > -70) continue; place(x, z, -a + Math.PI / 2, 1); }
  }
  for (const k in byMat) {
    let m;
    if (k === 'win') m = new THREE.MeshStandardMaterial({ color: '#ffcf7a', emissive: '#ffb450', emissiveIntensity: 2.2 });
    else if (k[0] === 'w') m = new THREE.MeshStandardMaterial({ color: walls[+k[1]], roughness: .95 });
    else m = new THREE.MeshStandardMaterial({ color: roofs[+k[1]], roughness: .85, flatShading: true });
    const me = new THREE.Mesh(mergeGeometries(byMat[k]), m); scene.add(me); if (k === 'win') scene.userData.winMat = m;
  }
}
// clock tower
const tower = new THREE.Group(); tower.position.set(0, 0, -50); scene.add(tower);
{
  const st = mat('#6c6670', { roughness: .95 }), dk = mat('#3e3a45', { roughness: .9 });
  tower.add(box(12, 30, 12, st, 0, 15, 0)); tower.add(box(13.5, 1.5, 13.5, dk, 0, 30, 0)); tower.add(box(10, 9, 10, st, 0, 35, 0));
  const rf = new THREE.Mesh(new THREE.ConeGeometry(9, 12, 4), mat('#3a3f55', { flatShading: true })); rf.rotation.y = Math.PI / 4; rf.position.y = 45.5; tower.add(rf);
  const cm = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ffcf70', emissiveIntensity: .75 });
  const face = new THREE.Mesh(new THREE.CircleGeometry(3.3, 32), cm); face.position.set(0, 35, 5.05); tower.add(face);
  const hm = mat('#1e1a18'); const h1 = box(.35, 2.6, .1, hm, 0, 36.1, 5.12); tower.add(h1); const h2 = box(.35, 2.0, .1, hm, .3, 35.9, 5.14); h2.rotation.z = -.2; tower.add(h2);
  for (let i = 0; i < 4; i++) tower.add(box(1.4, 2.6, .2, new THREE.MeshStandardMaterial({ color: '#ffcf7a', emissive: '#ffb450', emissiveIntensity: 2 }), -3 + i * 2, 20 - (i % 2) * 6, 6.05));
  for (let i = 0; i < 4; i++) { const f = box(.2, 3, 2, mat('#22304f'), -6.15, 24, -3 + i * 2); tower.add(f); }
}
// mountains
{
  const r = rng(9); const gs = [];
  for (let i = 0; i < 26; i++) { const a = -Math.PI * .95 + i / 26 * Math.PI * 1.9 + r() * .1; const R = 520 + r() * 260; const h = 120 + r() * 220;
    const c = new THREE.ConeGeometry(70 + r() * 90, h, 5 + Math.floor(r() * 2)); c.translate(Math.sin(a) * R, h / 2 - 5, -Math.cos(a) * R); gs.push(c); }
  scene.add(new THREE.Mesh(mergeGeometries(gs), new THREE.MeshStandardMaterial({ color: '#2c3d4e', flatShading: true, roughness: 1 })));
}
// lantern posts + banners
{
  const pm = mat('#222'), lm = new THREE.MeshStandardMaterial({ color: '#ffcf8a', emissive: '#ff9f40', emissiveIntensity: 3 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .13; const x = Math.cos(a) * 31, z = Math.sin(a) * 31;
    scene.add(box(.4, 6, .4, pm, x, 3, z)); scene.add(box(1, 1.2, 1, lm, x, 6.4, z)); }
}
// wall for night scenes, crate
const wall = box(10, 2, 1.6, mat('#7b746c', { roughness: 1 }), 16, 1, 13.4); scene.add(wall);
const crate = box(1.6, 1.6, 1.6, mat('#8a5a2b', { roughness: .9 }), 19, .8, 17.5); scene.add(crate); const crateMat = crate.material;

// blob shadow
const blobTex = (() => { const c = canvas(64, 64), g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function blob(parent, s) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .05; parent.add(m); return m; }

// ---------- actors ----------
const hero = makeAvatar({ seed: 2, skin: '#e9b98f', hair: 'spiky', hairColor: '#2a1e1a', iris: '#6b3b1e', shirt: { style: 'jacket', base: '#e0a62a', inner: '#f2efe6', trim: '#8a5a12', emblem: '#e0a62a' }, sleeve: '#e0a62a', pants: '#2b2f3a', shoes: '#f0f0f0' });
const mia = makeAvatar({ seed: 4, skin: '#f0c4a0', hair: 'pigtails', hairColor: '#c2401f', iris: '#2f7a3a', shirt: { style: 'hoodie', base: '#d23b3b', trim: '#8e1f24' }, pants: '#3b3550', shoes: '#ffffff' });
const leo = makeAvatar({ seed: 6, skin: '#f5d0a9', hair: 'swoop', hairColor: '#e9c46a', iris: '#2b5f9e', shirt: { style: 'varsity', base: '#2a5bb8', inner: '#ffffff', trim: '#ffffff' }, sleeve: '#f2f2f2', pants: '#1f2430', shoes: '#333' });
const crowd = [];
{
  const r = rng(21), cols = ['#3fa34d', '#7d4fd1', '#e07b39', '#2fa6b8', '#d44f86', '#5b6b7a', '#c9a227', '#4a7bd1', '#b53d3d', '#3c9c7a'];
  const hairs = ['cap', 'bun', 'swoop', 'spiky', 'pigtails'], hc = ['#2a1e1a', '#6b3a1e', '#111', '#c79a4a', '#8a2b1a'], sk = ['#f0c4a0', '#c68b5e', '#8d5a3b', '#f5d6b8', '#e2a878'];
  for (let i = 0; i < 12; i++) { const c = cols[i % cols.length]; crowd.push(makeAvatar({ seed: 30 + i, skin: sk[i % 5], hair: hairs[i % 5], hairColor: hc[(i * 3) % 5], capColor: cols[(i + 3) % 10], iris: '#4a2a14', shirt: { style: 'tee', base: c, trim: '#222' }, pants: ['#2b2f3a', '#3a2b20', '#1f3550'][i % 3] })); }
}
const people = [hero, mia, leo, ...crowd]; for (const p of people) { blob(p, 3.2); scene.add(p); }
const pebble = makePebble(); blob(pebble, 1.8); scene.add(pebble);
const hookG = makeGolem({ seed: 3, h: 60, rock: '#3a4150', crack: '#47a8ff', eye: '#8fd3ff' });
const fireG = makeGolem({ seed: 4, h: 22, rock: '#2c2522', crack: '#ff6a1a', eye: '#ffb347', spikes: true });
const iceG = makeGolem({ seed: 5, h: 22, rock: '#6f8fae', crack: '#7fe6ff', eye: '#c9f6ff', spikes: true });
const colossal = makeGolem({ seed: 8, h: 55, rock: '#77706a', crack: '#ffc23a', eye: '#ffd76a', cuteEyes: true });
const storm = makeGolem({ seed: 9, h: 120, rock: '#4a3266', crack: '#b04dff', eye: '#ff2b3d', horns: true, spikes: true });
for (const g of [hookG, fireG, iceG, colossal, storm]) { blob(g, 9); scene.add(g); }
const golems = [hookG, fireG, iceG, colossal, storm];

// storm clouds (instanced)
const cloudMat = new THREE.MeshStandardMaterial({ color: '#2a2238', roughness: 1, flatShading: true });
const NC = 260; const clouds = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cloudMat, NC); scene.add(clouds);
const cloudSeed = []; { const r = rng(44); for (let i = 0; i < NC; i++) cloudSeed.push([r(), r(), r(), r(), r()]); }
// far clouds + eyes for ending
const farClouds = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#4a3458', emissive: '#2a0f2a', roughness: 1, flatShading: true }), 200); scene.add(farClouds);
const farEyes = new THREE.Group(); scene.add(farEyes);
const redM = new THREE.MeshStandardMaterial({ color: '#ff2b3d', emissive: '#ff2b3d', emissiveIntensity: 5 });
const eyePairs = [];
for (let i = 0; i < 3; i++) { const g = new THREE.Group(); for (const s of [-1, 1]) { const e = box(26, 7, 2, redM.clone(), s * 22, 0, 0); e.rotation.z = -s * .22; g.add(e); const gl = glowSprite(new THREE.Color(1.8, .2, .3), 34); gl.position.set(s * 22, 0, 4); g.add(gl); } farEyes.add(g); eyePairs.push(g); }

// stones (pile + assembly)
const NS = 1100;
const stoneMat = new THREE.MeshStandardMaterial({ color: '#8d8780', roughness: .95, flatShading: true });
const stones = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), stoneMat, NS); scene.add(stones);
const PILE = V(25, 0, 5);
const stoneData = [];
{
  const r = rng(77);
  for (let i = 0; i < NS; i++) {
    const u = r(); const hh = 7 * (1 - Math.sqrt(1 - u)); // more at bottom
    const rad = (1 - hh / 7.6) * 4.6 * Math.sqrt(r()); const a = r() * Math.PI * 2;
    stoneData.push({ pile: V(PILE.x + Math.cos(a) * rad, hh * .92 + .3, PILE.z + Math.sin(a) * rad), s: .55 + r() * .5, rot: new THREE.Euler(r() * 3, r() * 3, r() * 3), rnd: r() });
  }
  stoneData.sort((a, b) => a.pile.y - b.pile.y);
}
// colossal targets: sample its rocks in world at the H pose
const COL_POS = V(0, 0, -10);
function computeTargets() {
  colossal.position.copy(COL_POS); colossal.rotation.set(0, 0, 0); poseGolem(colossal, {}); colossal.updateMatrixWorld(true);
  const pts = []; const r = rng(91);
  colossal.traverse(o => { if (o.userData.rocks) for (const rk of o.userData.rocks) { const mw = new THREE.Matrix4().multiplyMatrices(o.matrixWorld, rk.m); pts.push({ mw, vol: rk.w * rk.h * rk.d }); } });
  const tot = pts.reduce((a, p) => a + p.vol, 0); const out = [];
  for (let i = 0; i < NS; i++) { let x = r() * tot, k = 0; while (x > pts[k].vol && k < pts.length - 1) { x -= pts[k].vol; k++; }
    const p = V(r() - .5, r() - .5, r() - .5).multiplyScalar(.85); // local in unit rock (scaled by w,h,d below)
    const rk = []; colossal.traverse(o => { if (o.userData.rocks) for (const q of o.userData.rocks) rk.push(q); });
    const q = rk[k]; p.multiply(V(q.w, q.h, q.d)); p.applyMatrix4(pts[k].mw); out.push(p); }
  // assign: lowest targets to lowest-sorted stones by y
  out.sort((a, b) => a.y - b.y); for (let i = 0; i < NS; i++) stoneData[i].target = out[i];
}
computeTargets();

// particles
const dotT = dotTexture();
function particles(n, color, size, add = true, opacity = 1) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.PointsMaterial({ color, size, map: dotT, transparent: true, depthWrite: false, opacity, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true, toneMapped: !add });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); const r = rng(n * 7 + size * 100 | 0); p.userData.seed = Array.from({ length: n }, () => [r(), r(), r(), r()]); return p;
}
const embers = particles(260, new THREE.Color(2.4, .9, .25), .35);
const snow = particles(260, new THREE.Color(.9, 1.2, 1.5), .3);
const dust = particles(320, '#a58f78', 1.8, false, .55);
const sparks = particles(400, new THREE.Color(3, 2.1, .6), .45);
const motes = particles(220, new THREE.Color(2, 1.6, 1), .25);
function updParticles(p, f) { const a = p.geometry.attributes.position; p.userData.seed.forEach((s, i) => { const v = f(s, i); a.setXYZ(i, v[0], v[1], v[2]); }); a.needsUpdate = true; }

// ground cracks
const crackGroup = new THREE.Group(); scene.add(crackGroup);
const crackM = new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb21a', emissiveIntensity: 3 });
const crackSegs = [];
{
  const r = rng(33);
  const grow = (x, z, a, depth, d0) => { let d = d0; for (let s = 0; s < 6; s++) { const len = .9 + r() * 1.3; a += (r() - .5) * 1.1; const nx = x + Math.cos(a) * len, nz = z + Math.sin(a) * len;
      const m = box(len + .1, .06, .16 * (1 - s / 8), crackM, (x + nx) / 2, .04, (z + nz) / 2); m.rotation.y = -a; crackGroup.add(m); d += len; crackSegs.push({ m, d });
      if (depth < 2 && r() < .3) grow(nx, nz, a + (r() < .5 ? 1 : -1), depth + 1, d); x = nx; z = nz; } };
  for (let i = 0; i < 7; i++) grow(0, 0, i / 7 * Math.PI * 2 + r() * .4, 0, 0);
}
// beam
const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 90, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.1, .45), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
beam.position.y = 45; crackGroup.add(beam);
const beamGlow = glowSprite(new THREE.Color(3, 2, .7), 14); crackGroup.add(beamGlow);
const sunGlow = glowSprite(new THREE.Color(2.2, 1.6, 1.0), 420); scene.add(sunGlow);
const eyeFlare = glowSprite(new THREE.Color(1, 2, 3), 30); scene.add(eyeFlare);
const halo = glowSprite(new THREE.Color(.7, .25, 1.2), 380); scene.add(halo);

// lightning
const boltM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 4), toneMapped: false });
const bolts = [];
for (let b = 0; b < 4; b++) {
  const r = rng(100 + b), gs = []; let x = 0, z = 0;
  const N = 14; for (let i = 0; i < N; i++) { const y0 = -i / N, y1 = -(i + 1) / N; const nx = x + (r() - .5) * .12, nz = z + (r() - .5) * .06;
    const len = Math.hypot(nx - x, y1 - y0, nz - z); const g = new THREE.BoxGeometry(.009, len, .009);
    const dir = V(nx - x, y1 - y0, nz - z).normalize(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
    g.applyMatrix4(new THREE.Matrix4().compose(V((x + nx) / 2, (y0 + y1) / 2, (z + nz) / 2), q, V(1, 1, 1))); gs.push(g);
    if (r() < .25) { const bx = nx + (r() - .5) * .15, by = y1 - .08; const bl = Math.hypot(bx - nx, by - y1); const bg = new THREE.BoxGeometry(.006, bl, .006);
      bg.applyMatrix4(new THREE.Matrix4().compose(V((nx + bx) / 2, (y1 + by) / 2, nz), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(bx - nx, by - y1, 0).normalize()), V(1, 1, 1))); gs.push(bg); }
    x = nx; z = nz; }
  const m = new THREE.Mesh(mergeGeometries(gs), boltM); m.visible = false; scene.add(m); bolts.push(m);
}
function bolt(i, from, to) { const m = bolts[i]; m.visible = true; m.position.copy(from); const d = to.clone().sub(from); const len = d.length();
  m.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); m.scale.setScalar(len); }

// ---------- HUD ----------
const hc = canvas(W, H), hg = hc.getContext('2d');
const hudTex = new THREE.CanvasTexture(hc); hudTex.colorSpace = THREE.SRGBColorSpace;
const hudScene = new THREE.Scene(); const hudCam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0, 10);
const hudPlane = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: hudTex, transparent: true, toneMapped: false, depthTest: false }));
hudPlane.position.z = -1; hudScene.add(hudPlane);
const vig = (() => { const c = canvas(W, H), g = c.getContext('2d'); const gr = g.createRadialGradient(W / 2, H * .5, H * .25, W / 2, H * .5, H * .72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); return c; })();

let CAPS = [];
function drawCaption(text, age) {
  const words = text.split(' '); const size = 88 * W / 1080; hg.font = `bold ${size}px Pop`;
  const lines = []; let cur = [];
  for (const w of words) { const test = [...cur, w].join(' ').replace(/\*/g, ''); if (hg.measureText(test).width > W * .84 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); }
  lines.push(cur);
  const sc = 1 + .22 * (1 - eOut(age / .16)); const y0 = H * .64 - (lines.length - 1) * size * .55;
  hg.save(); hg.translate(W / 2, y0); hg.scale(sc, sc); hg.globalAlpha = clamp(age / .06);
  lines.forEach((ln, li) => {
    const full = ln.join(' ').replace(/\*/g, ''); let x = -hg.measureText(full).width / 2; const y = li * size * 1.12;
    let hl = false;
    for (let wi = 0; wi < ln.length; wi++) {
      let w = ln[wi]; const s = w.startsWith('*'); if (s) hl = true; const clean = w.replace(/\*/g, ''); const piece = clean + (wi < ln.length - 1 ? ' ' : '');
      hg.lineJoin = 'round'; hg.lineWidth = 16 * W / 1080; hg.strokeStyle = '#000'; hg.shadowColor = 'rgba(0,0,0,.6)'; hg.shadowBlur = 18 * W / 1080; hg.shadowOffsetY = 6 * W / 1080;
      hg.strokeText(clean, x, y); hg.shadowColor = 'transparent';
      hg.fillStyle = hl ? '#ffd83a' : '#ffffff'; hg.fillText(clean, x, y);
      if (w.endsWith('*') || w.endsWith('*.') || w.endsWith('*,') || /\*[\.\,"]*$/.test(w)) hl = false;
      x += hg.measureText(piece).width;
    }
  });
  hg.restore();
}
function drawHUD(t, flash, fade, extra) {
  hg.clearRect(0, 0, W, H); hg.textBaseline = 'middle'; hg.drawImage(vig, 0, 0);
  for (const [a, b, s] of CAPS) if (t >= a && t < b) drawCaption(s, t - a);
  if (extra) extra();
  if (flash > 0) { hg.fillStyle = `rgba(255,250,235,${clamp(flash)})`; hg.fillRect(0, 0, W, H); }
  if (fade > 0) { hg.fillStyle = `rgba(0,0,0,${clamp(fade)})`; hg.fillRect(0, 0, W, H); }
  hudTex.needsUpdate = true;
}

// ---------- helpers ----------
const _look = V(0, 0, 0);
function cam(p, l, fov = 52, roll = 0) { camera.position.copy(p); _look.copy(l); camera.lookAt(_look); camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
function lerpV(a, b, k) { return a.clone().lerp(b, k); }
function shake(t, amp) { if (amp <= 0) return; camera.position.x += (Math.sin(t * 53) + Math.sin(t * 31.7)) * amp * .5; camera.position.y += (Math.sin(t * 47.3) + Math.cos(t * 23.1)) * amp * .5; camera.rotateZ(Math.sin(t * 41) * amp * .01); }
function place(o, x, y, z, ry = 0) { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(o.userData.baseScale || o.scale.x); }
for (const g of golems) g.userData.baseScale = g.scale.x;
function setEnv(k) { // k: 0 night, 1 storm, 2 dawn, 3 ominous
  const P = [
    { top: '#0b1230', mid: '#1f2d5a', bot: '#3c4a78', fog: '#1b2440', fd: .0042, hemiS: '#6f86c9', hemiG: '#2a2420', hi: .9, stars: 1, moon: 1, win: 2.2, lan: 60, exp: 1.05 },
    { top: '#0a0612', mid: '#2e1648', bot: '#55306e', fog: '#241638', fd: .0016, hemiS: '#6a4c9c', hemiG: '#1e1a22', hi: .8, stars: .1, moon: 0, win: 1.6, lan: 45, exp: 1.0 },
    { top: '#3d6fb8', mid: '#f0a46a', bot: '#ffd39a', fog: '#e9b58c', fd: .0022, hemiS: '#ffe2c0', hemiG: '#6a5a40', hi: 1.5, stars: 0, moon: 0, win: .4, lan: 10, exp: 1.0 },
    { top: '#07040c', mid: '#2a1030', bot: '#6a2440', fog: '#2a1222', fd: .0012, hemiS: '#5c3c6c', hemiG: '#1a1418', hi: .7, stars: .05, moon: 0, win: 1.6, lan: 40, exp: 1.0 },
  ];
  const a = P[Math.floor(k)], b = P[Math.min(3, Math.floor(k) + 1)], f = k - Math.floor(k);
  const C = (x, y) => new THREE.Color(x).lerp(new THREE.Color(y), f);
  skyM.uniforms.top.value.copy(C(a.top, b.top)); skyM.uniforms.mid.value.copy(C(a.mid, b.mid)); skyM.uniforms.bot.value.copy(C(a.bot, b.bot));
  skyM.uniforms.stars.value = mix(a.stars, b.stars, f); scene.fog.color.copy(C(a.fog, b.fog)); scene.fog.density = mix(a.fd, b.fd, f);
  hemi.color.copy(C(a.hemiS, b.hemiS)); hemi.groundColor.copy(C(a.hemiG, b.hemiG)); hemi.intensity = mix(a.hi, b.hi, f);
  moon.material.opacity = moonCore.material.opacity = mix(a.moon, b.moon, f);
  scene.userData.winMat.emissiveIntensity = mix(a.win, b.win, f); for (const l of lanterns) l.intensity = mix(a.lan, b.lan, f);
  renderer.toneMappingExposure = mix(a.exp, b.exp, f);
  sunGlow.material.opacity = (Math.floor(k) === 2 ? 1 - f : 0) + (Math.floor(k) === 1 ? f : 0);
}
function keyFrom(dirX, dirY, dirZ, inten, color = '#ffd9b0') { // key light relative to camera
  keyL.position.copy(camera.position).add(V(dirX, dirY, dirZ)); keyL.target.position.copy(_look); keyL.intensity = inten; keyL.color.set(color);
}
function rim(from, to, inten, color = '#7fa8ff') { rimL.position.copy(from); rimL.target.position.copy(to); rimL.intensity = inten; rimL.color.set(color); }

function hideAll() {
  for (const p of people) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  pebble.visible = false; pebble.scale.setScalar(1); pebble.rotation.set(0, 0, 0);
  for (const g of golems) { g.visible = false; g.rotation.set(0, 0, 0); g.userData.eye(1); g.userData.glow(1); g.traverse(o => { if (o.userData.off) { o.position.sub(o.userData.off); o.userData.off = null; } }); }
  clouds.visible = farClouds.visible = farEyes.visible = false; stones.visible = false; crackGroup.visible = false;
  for (const b of bolts) b.visible = false;
  for (const p of [embers, snow, dust, sparks, motes]) p.visible = false;
  wall.visible = crate.visible = false; crate.position.set(19, .8, 17.5); crate.rotation.set(0, 0, 0); crate.scale.setScalar(1); crate.material = crateMat; stoneMat.emissiveIntensity = 0;
  fx.intensity = 0; gold.intensity = 0; eyeFlare.visible = false; halo.visible = false; sky.rotation.set(0, 0, 0);
  moon.position.set(-260, 420, -900); moonCore.position.copy(moon.position);
  sunGlow.position.set(300, 120, -900);
}
function stormClouds(t, center, R, spread, k = 1) {
  clouds.visible = true; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  cloudSeed.forEach((s, i) => { const a = s[0] * 6.283 + t * (.15 + s[1] * .12); const rad = R * (.4 + s[2] * .9) + spread * s[3];
    const y = center.y + (s[1] - .55) * R * 1.0 - spread * .2 * s[4];
    const p = V(center.x + Math.cos(a) * rad, y, center.z + Math.sin(a) * rad * .6);
    const sz = R * (.12 + s[3] * .22) * k; e.set(s[0] * 3, a, s[4]); q.setFromEuler(e); m.compose(p, q, V(sz, sz * .6, sz)); clouds.setMatrixAt(i, m); });
  clouds.instanceMatrix.needsUpdate = true;
}
function setStones(n, f) { stones.visible = true; const m = new THREE.Matrix4(), q = new THREE.Quaternion(); stones.count = n;
  for (let i = 0; i < n; i++) { const r = f(stoneData[i], i); q.setFromEuler(r.rot); m.compose(r.p, q, V(r.s, r.s * .8, r.s)); stones.setMatrixAt(i, m); }
  stones.instanceMatrix.needsUpdate = true; }
function crowdRing(t, mode, opts = {}) {
  const r = rng(5); crowd.forEach((c, i) => {
    const a = (i / crowd.length) * Math.PI * 1.1 + Math.PI * .95 + (r() - .5) * .2; const R = opts.R || 15 + (i % 3) * 3;
    place(c, Math.cos(a) * R + (opts.cx || 0), 0, Math.sin(a) * R * .6 + (opts.cz || -4), 0);
    c.lookAt(opts.lx ?? 0, 0, opts.lz ?? 6);
    const ph = t * 9 + i;
    if (mode === 'laugh') poseAvatar(c, { bob: Math.abs(Math.sin(ph)) * .12, expr: 'laugh', belly: 1, pitch: -.15 });
    else if (mode === 'cheer') poseAvatar(c, { bob: Math.abs(Math.sin(ph)) * .25, expr: 'happy', armsUp: .8 + Math.sin(ph) * .2 });
    else if (mode === 'shock') poseAvatar(c, { expr: 'shock', armsOut: .3 });
    else poseAvatar(c, { expr: i % 2 ? 'happy' : 'neutral', bob: Math.sin(t * 2 + i) * .03 });
  });
}


// ---------- story hookup ----------
const E = { H, hg, sky, moonCore, COL_POS, NC, NS, PILE, Q, THREE, V, W, _look, beam, beamGlow, blob, blobTex, bloom, bolt, boltM, bolts, box, cam, camera, canvas, clamp, cloudMat, cloudSeed, cobbleTex, colossal, composer, computeTargets, crackGroup, crackM, crackSegs, crate, crowd, crowdRing, ct, dotT, dotTexture, drawCaption, drawHUD, dust, eBack, eIO, eIn, eOut, embers, eyeFlare, eyePairs, farClouds, farEyes, fireG, fx, glowSprite, gold, golems, ground, halo, hc, hemi, hero, hideAll, hookG, hudPlane, hudScene, hudTex, iceG, keyFrom, keyL, lanterns, leo, lerpV, lin, makeAvatar, makeGolem, makePebble, mat, mergeGeometries, mia, mix, moon, moonL, motes, particles, pebble, people, place, plaza, poseAvatar, poseGolem, posePebble, redM, renderer, rim, rimL, rng, rt, scene, setEnv, setStones, shake, skyM, skyMaterial, sm, snow, sparks, stoneData, stoneMat, stones, storm, stormClouds, sunGlow, tex, tower, updParticles, vig, wall };
const storyId = Q.get('story') || 'stone-giant-p1';
const storyMod = await import(`../stories/${storyId}/story.js?v=${Date.now()}`);
const story = storyMod.default(E);
CAPS = story.CAPS;
function frame(t) {
  hideAll();
  const r = story.frame(t) || {};
  bloom.strength = r.bloomS ?? .7;
  setEnv(r.env ?? 0); if (r.post) r.post(); camera.updateMatrixWorld(); shake(t, r.shk || 0);
  drawHUD(t, r.flash || 0, r.fade || 0, r.extra || null);
}
window.DURATION = story.DURATION;
window.STORY = { CAPS: story.CAPS, DURATION: story.DURATION, SEGMENTS: story.SEGMENTS };
if (story.thumb) window.storyThumb = (o) => { story.thumb(o); hudTex.needsUpdate = true; composer.render(); renderer.autoClear = false; renderer.render(hudScene, hudCam); renderer.autoClear = true; return renderer.domElement.toDataURL('image/jpeg', .95); };
window.renderAt = (t, q = .92) => {
  frame(t); composer.render(); renderer.autoClear = false; renderer.render(hudScene, hudCam); renderer.autoClear = true;
  return renderer.domElement.toDataURL('image/jpeg', q);
};
document.fonts.load('bold 80px Pop').then(() => { window.ready = true; });

// ---------- thumbnail ----------
window.renderThumb = (o = {}) => {
  hideAll(); const t = 39;
  setEnv(1.15); bloom.strength = .8;
  halo.visible = true; halo.position.set(30, 90, -260); halo.material.opacity = .55;
  place(storm, 45, 10, -200, -.3); storm.userData.eye(1.4); poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2 });
  stormClouds(3, V(45, 20, -200), 90, 100);
  place(colossal, o.cx ?? -10, 0, o.cz ?? -55, .25); poseGolem(colossal, { aLx: -.4, aRx: -.4, aLz: -1.0, aRz: 1.0, fLx: -1.1, fRx: -1.1, pitch: -.05 });
  colossal.userData.eye(1.6); colossal.userData.glow(.7);
  place(hero, o.hx ?? -2.6, 0, o.hz ?? 9, .35); poseAvatar(hero, { expr: 'shock', armsOut: .55, pitch: -.05 });
  place(pebble, o.px ?? 1.9, 0, o.pz ?? 10.5, -.2); posePebble(pebble, { expr: 'happy', glow: 1.1, aRx: -2.7, aRz: .4, aLx: 0 }); pebble.scale.setScalar(1.15);
  sparks.visible = true; sparks.material.opacity = .6; updParticles(sparks, s => { const life = (t * .5 + s[3]) % 1; const a = s[0] * 6.28, R = 2 + s[1] * 30; return [Math.cos(a) * R - 10, life * 60, -40 + Math.sin(a) * R * .5]; });
  gold.position.set(o.px ?? 2, 1.5, (o.pz ?? 10) + 1.5); gold.intensity = 5;
  cam(V(...(o.cam || [0.5, 2.2, 17])), V(...(o.look || [-1, 8.5, 0])), o.fov || 52);
  keyFrom(-6, 6, 6, 2.0, '#ffe0c0'); rim(V(-30, 60, -150), V(0, 10, 0), 4, '#c070ff');
  camera.updateMatrixWorld();
  hg.clearRect(0, 0, W, H); hg.drawImage(vig, 0, 0);
  const sc = W / 1280, vert = H > W;
  const txt = (s, x, y, size, fill, rot = 0) => { hg.save(); hg.translate(x, y); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle';
    hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.shadowColor = 'rgba(0,0,0,.7)'; hg.shadowBlur = size * .25; hg.shadowOffsetY = size * .06; hg.strokeText(s, 0, 0);
    hg.shadowColor = 'transparent'; hg.fillStyle = fill; hg.fillText(s, 0, 0); hg.restore(); };
  if (vert) { txt('MY GIANT', W / 2, H * .12, 150, '#ffffff', -.03); txt('WAS TINY?!', W / 2, H * .2, 150, '#ffd83a', -.03); }
  else { txt('MY GIANT', W * .73, H * .2, 118 * sc, '#ffffff', -.04); txt('WAS TINY?!', W * .73, H * .37, 118 * sc, '#ffd83a', -.04); }
  if (o.arrow) { const [ax, ay, bx, by] = o.arrow; hg.save(); hg.strokeStyle = '#ff2d2d'; hg.fillStyle = '#ff2d2d'; hg.lineWidth = 22 * sc; hg.lineCap = 'round';
    hg.shadowColor = 'rgba(0,0,0,.6)'; hg.shadowBlur = 10; hg.beginPath(); hg.moveTo(ax, ay); hg.quadraticCurveTo((ax + bx) / 2 + 60 * sc, (ay + by) / 2 - 40 * sc, bx, by); hg.stroke();
    const ang = Math.atan2(by - ((ay + by) / 2 - 40 * sc), bx - ((ax + bx) / 2 + 60 * sc)); hg.translate(bx, by); hg.rotate(ang); hg.beginPath(); hg.moveTo(30 * sc, 0); hg.lineTo(-22 * sc, -26 * sc); hg.lineTo(-22 * sc, 26 * sc); hg.fill(); hg.restore(); }
  hudTex.needsUpdate = true;
  composer.render(); renderer.autoClear = false; renderer.render(hudScene, hudCam); renderer.autoClear = true;
  return renderer.domElement.toDataURL('image/jpeg', .95);
};

// ---------- brand ----------
window.renderBrand = (kind, o = {}) => {
  hideAll(); const t = 39; const sc = W / 1280;
  const txt = (s, x, y, size, fill, rot = 0, stroke = .2) => { hg.save(); hg.translate(x, y); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle';
    hg.lineJoin = 'round'; hg.lineWidth = size * stroke; hg.strokeStyle = '#120a1e'; hg.shadowColor = 'rgba(0,0,0,.7)'; hg.shadowBlur = size * .25; hg.shadowOffsetY = size * .06; hg.strokeText(s, 0, 0);
    hg.shadowColor = 'transparent'; hg.fillStyle = fill; hg.fillText(s, 0, 0); hg.restore(); };
  if (kind === 'pp') {
    setEnv(1.0); bloom.strength = .5; wall.visible = crate.visible = false;
    halo.visible = true; halo.position.set(0, 2, -30); halo.material.opacity = .45; halo.scale.setScalar(45);
    place(pebble, 0, 0, 0, 0); posePebble(pebble, { expr: 'happy', glow: .9, aRx: -2.6, aRz: .35, aLx: 0 });
    sparks.visible = true; sparks.material.opacity = .35; updParticles(sparks, s => { const a = s[0] * 6.28, R = 1.5 + s[1] * 5; return [Math.cos(a) * R, s[2] * 4, -2 + Math.sin(a) * R * .5]; });
    gold.position.set(0, 1.5, 2.5); gold.intensity = 3;
    cam(V(0, 1.0, 3.0), V(0, 1.02, 0), 40);
    keyFrom(-2, 3, 3, 2.2, '#fff0d8'); rim(V(0, 4, -6), V(0, 1, 0), 3, '#c070ff');
    camera.updateMatrixWorld();
    hg.clearRect(0, 0, W, H);
  } else {
    setEnv(1.1); bloom.strength = .8;
    halo.visible = true; halo.position.set(60, 70, -230); halo.material.opacity = .55; halo.scale.setScalar(380);
    place(storm, 75, 6, -190, -.35); storm.userData.eye(1.4); poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2 });
    stormClouds(3, V(75, 15, -190), 80, 90);
    place(colossal, -46, 0, -70, .45); poseGolem(colossal, { aLx: -.4, aRx: -.4, aLz: -1.0, aRz: 1.0, fLx: -1.1, fRx: -1.1 }); colossal.userData.eye(1.6); colossal.userData.glow(.7);
    place(fireG, -16, 0, -22, .3); poseGolem(fireG, { aLx: -2.6, aRx: -2.6 }); place(iceG, 18, 0, -24, -.3); poseGolem(iceG, { aLx: -1.4, aRx: -1.4, fLx: -1.5, fRx: -1.5, aLz: -1, aRz: 1 });
    place(hero, -11.5, 0, 6, .35); poseAvatar(hero, { expr: 'happy', wave: 1.2 });
    place(pebble, -8.2, 0, 7.5, .2); posePebble(pebble, { expr: 'happy', glow: 1.0, aRx: -2.7, aRz: .4, aLx: 0 });
    place(mia, -15.5, 0, 2, .45); poseAvatar(mia, { expr: 'happy', armsUp: .9 }); place(leo, 12.5, 0, 4, -.4); poseAvatar(leo, { expr: 'smile', belly: 1 });
    sparks.visible = true; sparks.material.opacity = .5; updParticles(sparks, s => { const life = (t * .5 + s[3]) % 1; const a = s[0] * 6.28, R = 4 + s[1] * 40; return [Math.cos(a) * R, life * 50, -30 + Math.sin(a) * R * .5]; });
    gold.position.set(-8, 1.5, 9.5); gold.intensity = 4;
    cam(V(0, 3.4, 30), V(0, 8.2, 0), 36);
    keyFrom(-6, 6, 6, 2.0, '#ffe0c0'); rim(V(-30, 60, -150), V(0, 10, 0), 4, '#c070ff');
    camera.updateMatrixWorld();
    hg.clearRect(0, 0, W, H); hg.drawImage(vig, 0, 0);
    // safe area 1546x423 centered on 2560x1440
    const cy = H / 2;
    txt('BLOCKTOWN', W / 2, cy - 95 * sc * .62, 230 * sc * .62, '#ffffff', -.02);
    txt('TALES', W / 2, cy + 85 * sc * .62, 230 * sc * .62, '#ffd83a', -.02);
    txt('NEW “IN THIS TOWN” STORIES EVERY DAY', W / 2, cy + 190 * sc * .62, 52 * sc * .62, '#ffffff', 0, .28);
  }
  hudTex.needsUpdate = true;
  composer.render(); renderer.autoClear = false; renderer.render(hudScene, hudCam); renderer.autoClear = true;
  return renderer.domElement.toDataURL('image/png');
};
