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

const CAPS = [
  [0.05, 1.15, 'IN THIS TOWN,'], [1.15, 2.25, 'WHEN YOU TURN *12*...'], [2.25, 3.8, 'A *STONE GIANT* CHOOSES YOU.'],
  [3.85, 5.6, 'MIA GOT A *FIRE* GIANT.'], [5.65, 7.4, 'LEO GOT AN *ICE* GIANT.'],
  [7.45, 9.0, 'THEN IT WAS *MY* TURN.'], [9.05, 10.6, 'THE GROUND *SHOOK*...'], [10.65, 12.0, 'AND OUT CAME...'], [12.05, 13.4, '*THIS.*'],
  [13.45, 15.0, 'EVERYONE *LAUGHED*.'], [15.05, 16.6, 'I NAMED HIM *PEBBLE*.'], [16.65, 18.0, 'HE COULDN\'T *FIGHT*.'], [18.05, 19.4, 'HE COULDN\'T *FLY*.'],
  [19.45, 21.6, 'BUT EVERY NIGHT...'], [21.65, 24.4, 'HE SAVED *ONE STONE*.'],
  [24.45, 26.4, 'THEN THE *STORM KING* CAME.'], [26.45, 28.0, 'THE FIRE GIANT *FELL*.'], [28.05, 29.6, 'THE ICE GIANT *FELL*.'], [29.65, 31.0, 'EVERYONE *RAN*.'],
  [31.05, 32.6, 'PEBBLE LOOKED AT ME...'], [32.65, 34.0, 'AND *SMILED*.'],
  [34.05, 35.7, 'EVERY STONE HE SAVED...'], [35.75, 37.0, 'CAME *BACK*.'], [38.3, 40.6, 'THE *BIGGEST* GIANT EVER.'],
  [40.65, 42.6, '*ONE PUNCH.*'], [43.05, 45.4, 'NOW NOBODY LAUGHS AT *SMALL* THINGS.'],
  [45.5, 46.9, 'BUT THE STORM *WHISPERED*...'], [46.95, 48.6, '"I HAVE *BROTHERS*."'],
];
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
  wall.visible = crate.visible = true; crate.position.set(19, .8, 17.5); crate.rotation.set(0, 0, 0); crate.scale.setScalar(1); crate.material = crateMat; stoneMat.emissiveIntensity = 0;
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

// ---------- timeline ----------
function frame(t) {
  hideAll();
  let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .7;
  const hY = (g) => g.position.y;
  if (t < 3.8) { // A: hook
    env = 0;
    const rise = mix(-20, 0, eOut(lin(0, 3.3, t)));
    place(hookG, -24, rise, -92, .3); hookG.userData.eye(.6 + .4 * sm(0, .35, t) + 1.2 * Math.exp(-Math.max(0, t - .35) * 5) * (t > .35));
    hookG.userData.glow(.7 + sm(.3, 1.2, t) * .6);
    poseGolem(hookG, { aLx: -.25 - sm(1.8, 3.4, t) * .9, aRx: -.25 - sm(1.8, 3.4, t) * .9, aLz: -.3 - sm(1.8, 3.4, t) * .6, aRz: .3 + sm(1.8, 3.4, t) * .6, fLx: -.4 - sm(1.8, 3.4, t) * .8, fRx: -.4 - sm(1.8, 3.4, t) * .8, pitch: .18, lean: .1 });
    const headY = rise + 57.5, hz = -92 + 3, hx = -24 + 3 * Math.sin(.3);
    eyeFlare.visible = true; eyeFlare.position.set(hx + 1.6, headY + .2, hz + 4.5); eyeFlare.scale.setScalar(2.2 * (1 + Math.exp(-Math.max(0, t - .35) * 5))); eyeFlare.material.color.setRGB(.8, 1.8, 3);
    const k = eOut(lin(.85, 3.6, t));
    const p = lerpV(V(hx + 10, headY - 6, hz + 34 - t * 4), V(16, 8, 34), k), l = lerpV(V(hx, headY - 2, hz), V(-12, 34, -68), k);
    cam(p, l, mix(46, 60, k), mix(.04, -.02, k)); shk = .9 * (1 - lin(2.6, 3.8, t)) * sm(.3, .9, t);
    dust.visible = true; updParticles(dust, (s) => { const life = (t * .4 + s[3]) % 1; const a = s[0] * 6.283, R = 14 + s[1] * 26; return [-24 + Math.cos(a) * R, life * 18 * s[2], -92 + Math.sin(a) * R * .7]; });
    keyL.position.set(hx + 30, headY + 20, hz + 60); keyL.target.position.set(hx, headY - 6, hz); keyL.intensity = 2.2; keyL.color.set('#a9c8ff'); rim(V(-60, 100, -200), V(hx, 40, -92), 3.5, '#8fb8ff');
    fx.position.set(hx, headY, hz + 12); fx.color.set('#7fc8ff'); fx.intensity = 45;
    flash = .12 * Math.exp(-Math.max(0, t - .35) * 8) * (t > .35);
  } else if (t < 7.4) { // B: Mia / Leo
    env = 0; const isMia = t < 5.6; const lt = isMia ? t - 3.8 : t - 5.6; const s = isMia ? -1 : 1;
    const kid = isMia ? mia : leo, G = isMia ? fireG : iceG;
    place(kid, s * 8, 0, 4, -s * .25); place(G, s * 15, 0, -14, -s * .35);
    place(isMia ? leo : mia, -s * 8, 0, 4, s * .3); poseAvatar(isMia ? leo : mia, { expr: 'neutral', yaw: -s * .5 });
    place(isMia ? iceG : fireG, -s * 15, 0, -14, s * .35); poseGolem(isMia ? iceG : fireG, { pitch: .1 });
    crowdRing(t, 'idle');
    if (isMia) poseAvatar(mia, { expr: 'happy', wave: t * 9, yaw: -.15, bob: Math.abs(Math.sin(t * 7)) * .06 });
    else poseAvatar(leo, { expr: 'determined', belly: 1, yaw: .1, pitch: -.05 });
    const flex = eBack(lin(.15, .7, lt));
    if (isMia) poseGolem(fireG, { aLx: -1.4 * flex, aRx: -1.4 * flex, aLz: -1.1 * flex - .1, aRz: 1.1 * flex + .1, fLx: -.3 - 1.5 * flex, fRx: -.3 - 1.5 * flex, pitch: .15 - .2 * flex, bob: -.15 * flex });
    else poseGolem(iceG, { aLx: -2.7 * flex, aRx: -2.7 * flex, aLz: -.4, aRz: .4, fLx: -.2, fRx: -.2, pitch: -.35 * flex, lean: -.1 * flex });
    G.userData.glow(isMia ? 1 + flex * .6 : .45 + flex * .25);
    const k = lt / 1.8; cam(V(s * (4.4 + k * .8), 1.6, 15.5 - k * 1.6), V(s * 10.5, 9 + k * 1.2, -6), 56);
    keyFrom(-s * 10, 6, 6, 1.6); rim(V(s * 15, 30, -40), V(s * 8, 3, 4), 2.5, isMia ? '#ff8a3a' : '#7fe6ff');
    fx.position.set(s * 13, 12, -8); fx.color.set(isMia ? '#ff7a2a' : '#6fdcff'); fx.intensity = isMia ? 220 : 90;
    const P = isMia ? embers : snow; P.visible = true;
    updParticles(P, isMia ? (q) => { const life = (t * .5 + q[3]) % 1; return [-15 + (q[0] - .5) * 18 + Math.sin(life * 6 + q[1] * 9) * 1.2, life * 26, -14 + (q[1] - .5) * 12]; }
      : (q) => { const life = (t * .18 + q[3]) % 1; return [15 + (q[0] - .5) * 26 + Math.sin(life * 4 + q[2] * 9), 28 - life * 28, -10 + (q[1] - .5) * 22]; });
    flash = .22 * Math.exp(-lt * 10);
  } else if (t < 13.4) { // C: my turn
    env = 0; place(hero, 0, 0, 4, 0); place(mia, -7, 0, -1, .5); place(leo, 7, 0, -1, -.5);
    place(fireG, -15, 0, -16, .3); place(iceG, 15, 0, -16, -.3); poseGolem(fireG, { pitch: .25 }); poseGolem(iceG, { pitch: .25 });
    crowdRing(t, t > 9 ? 'shock' : 'idle', { cz: -6 });
    poseAvatar(mia, { expr: t > 9 ? 'shock' : 'neutral', yaw: .3 }); poseAvatar(leo, { expr: t > 9 ? 'shock' : 'smile', yaw: -.3, belly: t < 9 ? 1 : 0 });
    crackGroup.visible = t > 9.0; crackGroup.position.set(0, 0, 7.5);
    const reveal = eOut(lin(9.1, 10.4, t)) * 9; crackSegs.forEach(c => c.m.visible = c.d < reveal);
    crackM.emissiveIntensity = t < 12 ? 1.5 + 1.5 * sm(10.4, 11.8, t) : .8;
    beam.material.opacity = t < 12 ? sm(10.6, 11.6, t) * .22 : 0; beam.scale.set(1 + sm(11, 12, t) * .6, 1, 1 + sm(11, 12, t) * .6);
    beamGlow.material.opacity = t < 12 ? sm(9.5, 11.5, t) : 0; beamGlow.scale.setScalar(5 + 7 * sm(10.5, 12, t)); beamGlow.position.y = 1;
    gold.position.set(0, 3, 8); gold.intensity = t < 12 ? 70 * sm(9.2, 11.8, t) : 30 * Math.exp(-(t - 12) * 3);
    if (t < 9.0) { // C1 close up
      const k = lin(7.4, 9, t); poseAvatar(hero, { expr: 'worried', pitch: .08, bob: Math.sin(t * 3) * .02 });
      cam(V(.8, 5.0, 12.2 - k * 1.4), V(0, 4.15, 4), 46); keyFrom(-6, 3, 4, 1.8); rim(V(10, 12, -20), V(0, 5, 4), 2.5);
    } else if (t < 10.6) { // C2 shake
      poseAvatar(hero, { expr: 'shock', armsOut: .55, pitch: .35 }); const k = lin(9, 10.6, t);
      cam(V(3.2, 1.0, 15.5 - k), V(0, 2.6, 5), 54); shk = .35; keyFrom(-6, 3, 6, 1.3);
      dust.visible = true; updParticles(dust, s => { const life = (t * .8 + s[3]) % 1; const a = s[0] * 6.28, R = 1 + s[1] * 6; return [Math.cos(a) * R, life * 4 * s[2], 7.5 + Math.sin(a) * R]; });
      rim(V(0, 2, 9), V(0, 3, 4), 2.5, '#ffb84a');
    } else if (t < 12.0) { // C3 beam
      poseAvatar(hero, { expr: 'shock', armsOut: .9, pitch: -.5 * sm(10.6, 11.5, t) });
      const k = eIO(lin(10.6, 12, t)); cam(V(-2.5, 1.4, 19), lerpV(V(0, 3, 6), V(0, 16, 2), k), 56); shk = .25 + .4 * k;
      sparks.visible = true; updParticles(sparks, s => { const life = (t * .9 + s[3]) % 1; const a = s[0] * 6.28 + life * 3, R = .5 + s[1] * 3; return [Math.cos(a) * R, life * 30, 7.5 + Math.sin(a) * R]; });
      keyFrom(-4, 2, 6, .8); rim(V(0, 2, 9), V(0, 3, 4), 2.2, '#ffb84a'); sparks.material.opacity = .5;
    } else { // C4 pebble
      const lt = t - 12; flash = .9 * Math.exp(-lt * 7);
      const pop = eBack(lin(0, .35, lt)); place(pebble, 0, Math.max(0, Math.sin(clamp(lt / .5) * Math.PI) * 1.4), 8.5, 0); pebble.scale.setScalar(Math.max(.01, pop));
      posePebble(pebble, { expr: lt > .45 ? 'happy' : 'shock', aRx: lt > .55 ? -2.6 : 0, aRz: lt > .55 ? .4 + Math.sin(lt * 18) * .4 : .15, bob: 0 });
      poseAvatar(hero, { expr: 'shock', pitch: .4, armsOut: .4 });
      cam(V(.6, 1.15, 13.2), V(0, 1.9, 7.5), 50); keyFrom(-3, 2, 5, 1.8); rim(V(5, 8, -5), V(0, 1, 8), 2.5);
      dust.visible = true; updParticles(dust, s => { const e = eOut(lt * 1.5), a = s[0] * 6.28, R = .4 + s[1] * 3 * e; return [Math.cos(a) * R, .2 + s[2] * 1.5 * e, 8.5 + Math.sin(a) * R]; });
      dust.material.opacity = .3 * (1 - lin(0, 1.0, lt));
    }
  } else if (t < 15.0) { // D: laughing
    env = 0; place(mia, -3.6, 0, -1, .35); place(leo, 3.6, 0, -1, -.35);
    poseAvatar(mia, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(t * 11)) * .15, pitch: -.2, roll: Math.sin(t * 11) * .05 });
    poseAvatar(leo, { expr: 'laugh', bob: Math.abs(Math.sin(t * 10 + 1)) * .15, pitch: -.25, wave: t * 6 });
    leo.userData.armR.rotation.set(-1.6, 0, -.3); // pointing
    place(fireG, -11, 0, -16, .35); place(iceG, 11, 0, -16, -.35);
    poseGolem(fireG, { bob: Math.abs(Math.sin(t * 8)) * .25, aLx: -.8, aRx: -.8, aLz: .2, aRz: -.2, fLx: -1.2, fRx: -1.2, pitch: -.2 });
    poseGolem(iceG, { bob: Math.abs(Math.sin(t * 8 + 1)) * .25, aRx: -1.4, fRx: -.3, pitch: -.25 });
    crowdRing(t, 'laugh', { cz: -5, R: 12 });
    const k = lin(13.4, 15, t); cam(V(0, 3.4, 12.5 - k * 1.5), V(0, 5.2, -3), 56, Math.sin(t * 3) * .01);
    keyFrom(0, 6, 6, 1.6); rim(V(0, 30, -50), V(0, 3, -1), 2.2);
  } else if (t < 19.4) { // E1 night with pebble
    env = 0;
    if (t < 16.6) {
      place(hero, 14.6, 0, 13.6, 0); poseAvatar(hero, { sit: 1, expr: 'smile', yaw: .25, pitch: .1 });
      place(pebble, 17.0, 2.0, 13.6, -.4); posePebble(pebble, { expr: 'happy', aRx: -2.7, aRz: .3 + Math.sin(t * 14) * .4 });
      const k = lin(15, 16.6, t); cam(V(16.4 - k * .4, 3.6, 24.5 - k * .8), V(15.9, 3.0, 13.6), 48);
      keyFrom(-4, 5, 6, 1.4, '#c9d6ff'); rim(V(10, 25, -20), V(15, 3, 13), 3, '#9fc0ff');
    } else if (t < 18.0) {
      const lt = t - 16.6; place(hero, 13.8, 0, 13.6, 0); poseAvatar(hero, { sit: 1, expr: lt > .7 ? 'smile' : 'neutral', yaw: .6 });
      // punch crate, bounce back
      const hit = .45, bx = lt < hit ? 16.2 + eIn(lin(.15, hit, lt)) * .9 : 17.1 - eOut(lin(hit, 1.0, lt)) * 2.0;
      const fall = eOut(lin(hit, .9, lt));
      place(pebble, bx, Math.sin(clamp((lt - hit) / .5) * Math.PI) * .9, 17.5, Math.PI / 2); pebble.rotation.x = 0; pebble.rotation.z = fall * 1.45;
      posePebble(pebble, { expr: lt < hit ? 'neutral' : 'shock', aRx: lt < hit ? -1.6 * eIn(lin(.1, hit, lt)) : -2.8, aLx: -1.0, walk: lt * 20 * (lt < hit), walkAmp: .5 });
      crate.rotation.z = -.08 * Math.sin(clamp((lt - hit) * 6) * Math.PI);
      cam(V(16.8, 2.2, 28.5), V(16.8, 1.3, 17.5), 48); keyFrom(-3, 4, 6, 1.6, '#d0dcff'); rim(V(25, 10, 5), V(17, 1, 17.5), 2.5, '#9fc0ff');
      flash = lt > hit && lt < hit + .1 ? .12 : 0; shk = lt > hit && lt < hit + .25 ? .12 : 0;
    } else {
      const lt = t - 18.0; place(hero, 13.8, 0, 13.6, 0); poseAvatar(hero, { sit: 1, expr: lt > .9 ? 'laugh' : 'smile', yaw: .5, bob: lt > .9 ? Math.abs(Math.sin(t * 10)) * .08 : 0 });
      const jump = lt > .35 ? clamp((lt - .35) / .55) : 0; const yy = 2.0 + Math.sin(jump * Math.PI * .5) * 1.2 * (jump < .4 ? jump / .4 : 1) - (jump > .4 ? eIn((jump - .4) / .6) * 3.2 : 0);
      place(pebble, 17.0 + jump * .6, Math.max(0, yy), 13.6 + jump * 1.6, 0);
      const flap = Math.sin(lt * 38);
      posePebble(pebble, { expr: jump > .5 ? 'shock' : 'neutral', look: [0, -1], aLz: -1.4 - flap * .6, aRz: 1.4 + flap * .6, aLx: 0, aRx: 0 });
      if (yy <= 0.01 && jump > .9) { pebble.scale.set(1.3, .7, 1.3); }
      cam(V(16.2, 3.0, 25.5), V(16.4, 1.6, 14.5), 50); keyFrom(-4, 5, 6, 1.4, '#c9d6ff'); rim(V(10, 25, -20), V(15, 3, 13), 3, '#9fc0ff');
      dust.visible = jump > .9; if (jump > .9) { const e = eOut((lt - 1.25) * 2); updParticles(dust, s => { const a = s[0] * 6.28, R = .3 + s[1] * 1.5 * e; return [17.6 + Math.cos(a) * R, .1 + s[2] * .5 * e, 15.2 + Math.sin(a) * R]; }); dust.material.opacity = .5 * (1 - e); }
    }
  } else if (t < 24.4) { // E2 timelapse
    env = 0; const lt = t - 19.4;
    const g = eIO(lin(0.6, 4.6, lt)); const n = Math.max(1, Math.floor(g * NS));
    setStones(n, d => ({ p: d.pile, s: d.s, rot: d.rot }));
    wall.visible = false;
    const cyc = (lt * mix(1.6, 4, lin(0, 4, lt))) % 1; const top = stoneData[Math.min(NS - 1, n)].pile;
    const from = V(20, 0, 13), to = V(top.x - 2.4, 0, top.z + 2.4);
    const pp = lerpV(from, to, cyc < .8 ? cyc / .8 : 1);
    place(pebble, pp.x, 0, pp.z, Math.atan2(to.x - from.x, to.z - from.z)); posePebble(pebble, { expr: 'happy', walk: lt * 30, walkAmp: .6, aLx: -3.0, aRx: -3.0, aLz: .2, aRz: -.2 });
    const rockHeld = stoneData[NS - 1]; // reuse: draw held stone via crate? use a box
    crate.visible = cyc < .8; crate.position.set(pp.x, 2.05, pp.z); crate.rotation.set(0, lt * 3, 0); crate.scale.setScalar(.5); crate.material = stoneMat;
    sky.rotation.y = lt * .25; moon.position.set(-260 + lt * 160, 420 - Math.abs(lt - 2.5) * 40, -900); moonCore.position.copy(moon.position);
    cam(V(13.5 + lt * .4, 7.5 - lt * .2, 20 - lt * .2), V(23.5, 2.2, 7), 54);
    keyFrom(-10, 8, 6, 1.3, '#c9d6ff'); rim(V(10, 25, -20), V(25, 3, 6), 2.5, '#9fc0ff');
    extra = () => { const nn = Math.max(1, Math.round(1 + eIO(lin(.3, 4.7, lt)) * 364)); const a2 = clamp(lt / .3);
      hg.save(); hg.globalAlpha = a2; hg.font = 'bold 64px Pop'; hg.textAlign = 'center'; hg.lineWidth = 12; hg.strokeStyle = '#000'; hg.strokeText('NIGHT', W / 2, H * .17); hg.fillStyle = '#fff'; hg.fillText('NIGHT', W / 2, H * .17);
      hg.font = 'bold 170px Pop'; hg.lineWidth = 18; hg.strokeText(String(nn), W / 2, H * .17 + 135); hg.fillStyle = '#ffd83a'; hg.fillText(String(nn), W / 2, H * .17 + 135); hg.restore(); hg.textAlign = 'left'; };
  } else if (t < 31.0) { // F: storm
    env = Math.min(1, lin(24.4, 25.2, t)); bloomS = 1.0;
    place(storm, 0, 32, -230, 0); storm.userData.eye(sm(24.7, 25.1, t) * 1.2); storm.userData.glow(.8 + .4 * Math.sin(t * 5));
    poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2, bob: Math.sin(t * 1.3) * 1.5 });
    stormClouds(t, V(0, 30, -230), 120, 140);
    setStones(NS, d => ({ p: d.pile, s: d.s, rot: d.rot }));
    const flick = (k) => (Math.sin(t * 37 + k) > .6 ? .5 : 1);
    if (t < 26.4) {
      const lt = t - 24.4; const k = eOut(lt / 2); cam(V(-8 + k * 2, 2.5 + k * 1.5, 34 - k * 5), V(6, 78 + k * 10, -170), 62);
      keyFrom(0, 10, 10, .6, '#b9a0ff'); rim(V(0, 100, -230), V(0, 3, 0), 2, '#b04dff');
      if (lt > .5 && lt < .62) { bolt(0, V(-60, 150, -200), V(-30, 0, -120)); flash = .35; fx.intensity = 700; fx.position.set(-30, 40, -100); fx.color.set('#c9b0ff'); }
      if (lt > 1.3 && lt < 1.42) { bolt(1, V(70, 160, -210), V(40, 0, -110)); flash = .25; fx.intensity = 700; fx.position.set(40, 40, -100); }
      place(hero, -3, 0, 22, Math.PI - .3); poseAvatar(hero, { pitch: -.5 }); place(pebble, -1.4, 0, 21.5, Math.PI - .3); posePebble(pebble, { expr: 'shock' });
      storm.position.set(10, 20, -170); storm.scale.setScalar(storm.userData.baseScale * 1.15);
      halo.visible = true; halo.position.set(10, 110, -230); halo.material.opacity = .55 * sm(0, .8, lt);
    } else if (t < 29.6) {
      const isF = t < 28.0, lt = isF ? t - 26.4 : t - 28.0, s = isF ? -1 : 1, G = isF ? fireG : iceG;
      place(isF ? iceG : fireG, -s * 15, 0, -16, s * .3); poseGolem(isF ? iceG : fireG, { pitch: -.3, aLx: -.6, aRx: -.6 });
      if (!isF) { place(fireG, -15, 0, -16, 0); fireG.rotation.z = 1.45; fireG.userData.eye(0); fireG.userData.glow(.2); }
      place(G, s * 15, 0, -16, s * .3);
      const fall = eIn(lin(.35, 1.15, lt));
      if (isF) G.rotation.z = fall * 1.45; else { G.rotation.x = -fall * 1.45; G.rotation.y = s * .3; }
      G.userData.eye(1 - fall); G.userData.glow(mix(1.6, .2, fall));
      poseGolem(G, { aLx: -.6 - fall * 1.5, aRx: -.6 - fall * 1.5, aLz: -.4 - fall, aRz: .4 + fall, pitch: -.3 + fall * .6 });
      if (lt > .1 && lt < .3) { bolt(isF ? 2 : 3, V(s * 15 + 20, 200, -200), V(s * 15, 22, -16)); flash = .35; fx.intensity = 700; fx.position.set(s * 15, 30, -10); fx.color.set('#d8c4ff'); }
      cam(V(s * 5, 3.5, 15 + lt), V(s * 15, 10 - fall * 4, -14), 58); shk = lt > 1.1 && lt < 1.5 ? .6 : (lt > .1 && lt < .4 ? .3 : 0);
      keyFrom(-s * 10, 8, 8, .9, '#c9b6ff'); rim(V(0, 80, -230), V(s * 15, 10, -16), 2.4, '#b04dff');
      dust.visible = lt > 1.1; if (lt > 1.1) { const e = eOut((lt - 1.1) * 1.4); updParticles(dust, q => { const a = q[0] * 6.28, R = 3 + q[1] * 16 * e; return [s * 15 + (isF ? s * 14 : 0) + Math.cos(a) * R, q[2] * 7 * e, -16 + (isF ? 0 : 14) + Math.sin(a) * R * .6]; }); dust.material.opacity = .6 * (1 - lin(1.1, 1.6, lt) * .5); }
      const P = isF ? embers : snow; P.visible = true; updParticles(P, q => { const life = (t * .4 + q[3]) % 1; return [s * 20 + (q[0] - .5) * 30, life * 20 * (1 - fall * .7), -12 + (q[1] - .5) * 20]; });
    } else {
      const lt = t - 29.6;
      place(fireG, -15, 0, -16, 0); fireG.rotation.z = 1.45; fireG.userData.eye(0); fireG.userData.glow(.2);
      place(iceG, 15, 0, -16, .3); iceG.rotation.x = -1.45; iceG.userData.eye(0); iceG.userData.glow(.2);
      place(hero, 0, 0, 2, 0); poseAvatar(hero, { expr: 'worried', pitch: -.3, yaw: .2 });
      place(pebble, 1.8, 0, 2.4, -.3); posePebble(pebble, { expr: 'neutral', look: [-.6, -.6] });
      const all = [mia, leo, ...crowd];
      all.forEach((c, i) => { const dir = i % 2 ? 1 : -1; const z = 9 - (i % 5) * 3.2 + (i % 3); const x = -dir * 22 + dir * (lt * 17 + (i * 2.3) % 7);
        place(c, x, 0, z, dir * Math.PI / 2); poseAvatar(c, { walk: lt * 16 + i, walkAmp: 1.1, expr: 'shock', bob: Math.abs(Math.sin(lt * 16 + i)) * .18, pitch: .1 }); });
      cam(V(.5, 3.2, 20), V(0, 3.8, 0), 56); keyFrom(4, 6, 6, 1.0, '#c9b6ff'); rim(V(0, 60, -200), V(0, 3, 2), 2.5, '#b04dff');
      if (lt > .55 && lt < .66) { bolt(0, V(-40, 150, -150), V(-20, 0, -60)); flash = .3; fx.intensity = 700; fx.position.set(-20, 40, -40); }
    }
  } else if (t < 34.0) { // G: pebble looks up
    env = 1; const lt = t - 31.0; halo.visible = true; halo.position.set(0, 120, -290); halo.material.opacity = .4;
    setStones(NS, d => ({ p: d.pile, s: d.s, rot: d.rot }));
    place(pebble, 0, 0, 5.5, .0); posePebble(pebble, { expr: lt > 1.6 ? 'happy' : 'neutral', look: [0, -1], glow: 1.6 * sm(2.0, 3.0, lt), aLx: 0, aRx: 0 });
    pebble.userData.body.rotation.x = -.25;
    place(storm, 0, 32, -230, 0); storm.userData.eye(1.2); stormClouds(t, V(0, 30, -230), 120, 140);
    poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2 });
    const k = lin(0, 3, lt); cam(V(0, 4.2 - k * .5, 9.6 - k * .9), V(0, .9, 5.5), 50);
    keyFrom(0, 3, 4, 1.4, '#ffe0c0'); rim(V(0, 10, -10), V(0, 1, 5.5), 2.5, '#b04dff');
    gold.position.set(0, 1.5, 7); gold.intensity = 18 * sm(1.8, 3, lt);
    sparks.visible = lt > 2; updParticles(sparks, s => { const life = (t * .7 + s[3]) % 1; const a = s[0] * 6.28 + life * 4, R = .6 + s[1] * 1.6; return [Math.cos(a) * R, life * 4, 5.5 + Math.sin(a) * R]; });
    sparks.material.opacity = .5 * sm(2, 3, lt);
  } else if (t < 40.6) { // H: assembly + reveal
    env = 1; bloomS = .75; halo.visible = true; halo.position.set(0, 120, -290); halo.material.opacity = .4;
    place(storm, 0, 32, -230, 0); storm.userData.eye(1.2); stormClouds(t, V(0, 30, -230), 120, 140);
    poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2 });
    place(fireG, -32, 0, -6, 0); fireG.rotation.z = 1.45; fireG.userData.eye(0); fireG.userData.glow(.2);
    place(iceG, 32, 0, -8, .3); iceG.rotation.x = -1.45; iceG.userData.eye(0); iceG.userData.glow(.2);
    if (t < 37.0) {
      const lt = t - 34.0;
      place(pebble, 0, 0, -6, 0); posePebble(pebble, { expr: 'happy', glow: 4, aLx: -2.8, aRx: -2.8, aLz: -.4, aRz: .4 }); pebble.visible = lt < .9; pebble.scale.setScalar(1 + lt * .8);
      gold.position.set(0, 4, -4); gold.intensity = (60 + lt * 40) * (lt < 1.2 ? 1 : .4);
      setStones(NS, (d, i) => { const st = .15 + (i / NS) * 2.2 + d.rnd * .25, k = clamp((lt - st) / .7); const e = eIO(k);
        const p = lerpV(d.pile, d.target, e); p.y += Math.sin(k * Math.PI) * (8 + d.rnd * 10);
        const ang = (1 - e) * 2.5; p.x += Math.sin(ang * 3 + i) * (1 - e) * 2; const sc = mix(d.s, 3.6 + d.rnd * 1.6, eOut(k));
        return { p, s: sc, rot: new THREE.Euler(d.rot.x + k * 6, d.rot.y + k * 4, d.rot.z) }; });
      stoneMat.emissive.set('#ff9a1a'); stoneMat.emissiveIntensity = .12 * sm(0, 1, lt);
      const k = eIO(lin(0, 3, lt)); cam(lerpV(V(20, 16, 36), V(16, 24, 62), k), lerpV(V(14, 6, 0), V(0, 26, -10), k), 60);
      keyFrom(-10, 10, 10, 1.0, '#ffe0c0'); rim(V(0, 50, -120), V(0, 20, -10), 2.5, '#b04dff');
      place(hero, 8, 0, 16, Math.PI + .4); poseAvatar(hero, { pitch: -.5, armsOut: .2 });
      sparks.visible = true; sparks.material.opacity = 1; updParticles(sparks, s => { const life = (t * .5 + s[3]) % 1; const a = s[0] * 6.28 + life * 6, R = 6 + s[1] * 22; return [Math.cos(a) * R, life * 70, -10 + Math.sin(a) * R * .6]; });
      shk = .2 + .25 * lin(0, 3, lt);
    } else {
      const lt = t - 37.0; flash = 1.0 * Math.exp(-lt * 4);
      place(colossal, COL_POS.x, 0, COL_POS.z, 0);
      const roar = sm(1.0, 1.6, lt);
      poseGolem(colossal, { aLx: -.4 * roar, aRx: -.4 * roar, aLz: -.12 - .9 * roar, aRz: .12 + .9 * roar, fLx: -.25 - .9 * roar, fRx: -.25 - .9 * roar, pitch: .2 - .25 * roar, bob: Math.sin(lt * 2) * .05 });
      colossal.userData.eye(sm(.9, 1.2, lt) * (1 + 1.5 * Math.exp(-Math.max(0, lt - 1.2) * 4))); colossal.userData.glow(.4 + .25 * roar);
      place(hero, 3.5, 0, 12, Math.PI + .3); poseAvatar(hero, { pitch: -.6, expr: 'shock' });
      cam(V(11 - lt * 1.2, 1.8 + lt * .3, 31 - lt * .6), V(0, 30 + lt * 1.2, -10), 66);
      keyFrom(-20, 10, 10, 1.6, '#ffe0c0'); rim(V(-60, 80, -150), V(0, 40, -10), 4, '#c070ff');
      gold.position.set(0, 60, 20); gold.intensity = 30 * sm(.9, 1.3, lt);
      shk = lt < .6 ? .5 * (1 - lt / .6) : (lt > 1.0 && lt < 1.8 ? .35 : 0);
      dust.visible = true; const e = eOut(lt * .7); updParticles(dust, s => { const ang = s[0] * 6.28, R = 10 + s[1] * 40 * e; return [Math.cos(ang) * R, s[2] * 12 * e, -10 + Math.sin(ang) * R * .6]; }); dust.material.opacity = .55 * (1 - lin(0, 3.6, lt));
    }
  } else if (t < 43.0) { // I: punch
    const lt = t - 40.6; bloomS = 1.2;
    const hit = .62;
    env = lt < 1.0 ? 1 : 1 + sm(1.0, 2.4, lt);
    place(colossal, -14, 0, -40, Math.PI - .25);
    const wind = eIO(lin(0, .4, lt)), pun = eIn(lin(.4, hit, lt)), rec = eOut(lin(hit + .3, 2.4, lt));
    poseGolem(colossal, { aRx: mix(mix(0, .7, wind), -1.75, pun) * (1 - rec * .4), aRz: .15, fRx: mix(-1.3 * wind, 0, pun), aLx: -.6 * wind + .4 * pun, aLz: -.3, fLx: -1.2,
      twist: mix(.45 * wind, -.35, pun) * (1 - rec), lean: .25 * pun * (1 - rec * .5), pitch: .1 });
    colossal.position.z = -40 - 10 * pun; colossal.position.x = -14 + 3 * pun; colossal.userData.eye(1.3); colossal.userData.glow(.8);
    place(storm, 18, 14, -140, -.25); poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2 });
    const ex = clamp((lt - hit) / 1.6);
    if (lt > hit) { storm.userData.eye(1.2 * (1 - ex)); storm.userData.glow(1 - ex);
      let i = 0; storm.traverse(o => { if (o.isMesh) { const r = rng(i++ + 1); const off = V((r() - .5) * 2, r() * 1.2 - .2, -r() * 1.5).multiplyScalar(eOut(ex) * 90 / storm.scale.x); o.position.add(off); o.userData.off = off; } });
      storm.visible = ex < .98; }
    if (lt < hit + 1.2) stormClouds(t, V(18, 26, -140), 100 * (1 + (lt > hit ? eOut(ex) * 2 : 0)), 100, lt > hit ? 1 - eOut(ex) : 1);
    flash = lt > hit ? 1.1 * Math.exp(-(lt - hit) * 3) : 0;
    shk = lt > hit ? 1.2 * Math.exp(-(lt - hit) * 2.5) : .15;
    const k = eOut(lin(0, 2.4, lt));
    cam(V(-62 + k * 6, 24 + k * 4, 28 + k * 6), V(6, 58, -105), 56, .03);
    keyFrom(-20, 10, 10, 1.2, '#ffe0c0'); rim(V(0, 60, -150), V(0, 60, -45), 3, lt > hit ? '#ffd48a' : '#b04dff');
    sparks.visible = lt > hit; updParticles(sparks, s => { const e = eOut((lt - hit) * .8); const a = s[0] * 6.28, b = s[1] * 3.14; const R = e * 120 * (.3 + s[2]); return [10 + Math.cos(a) * Math.sin(b) * R, 70 + Math.cos(b) * R, -105 + Math.sin(a) * Math.sin(b) * R]; });
    sparks.material.opacity = 1 - lin(hit, 2.4, lt);
  } else if (t < 45.4) { // J: dawn
    env = 2; const lt = t - 43.0;
    place(hero, 0, 0, 4, 0); poseAvatar(hero, { expr: 'happy', bob: Math.abs(Math.sin(t * 6)) * .05, yaw: .15 });
    hero.userData.armL.rotation.set(-2.7, 0, -.3);
    place(pebble, 1.55, 4.22, 4.1, -.2); posePebble(pebble, { expr: lt > 1.4 ? 'wink' : 'happy', aRx: -2.7, aRz: .3 + Math.sin(t * 10) * .35, glow: .6 });
    pebble.scale.setScalar(.75);
    place(mia, -4.5, 0, 1.5, .35); poseAvatar(mia, { expr: 'happy', armsUp: .9, bob: Math.abs(Math.sin(t * 8)) * .25 });
    place(leo, 4.5, 0, 1.5, -.35); poseAvatar(leo, { expr: 'happy', armsUp: .9, bob: Math.abs(Math.sin(t * 8 + 1)) * .25 });
    crowdRing(t, 'cheer', { cz: -5, R: 12 });
    place(fireG, -14, 0, -16, .3); place(iceG, 14, 0, -16, -.3); poseGolem(fireG, { aLx: -2.6, aRx: -2.6, bob: Math.abs(Math.sin(t * 5)) * .2 }); poseGolem(iceG, { aLx: -2.6, aRx: -2.6, bob: Math.abs(Math.sin(t * 5 + 1)) * .2 });
    const k = lt / 2.4; cam(V(1.6 - k * 1.2, 4.6, 13.2 - k * 1.2), V(.4, 5.0, 4), 50);
    keyFrom(-6, 6, 5, 2.2, '#ffd6a0'); rim(V(30, 30, -60), V(0, 4, 4), 3.5, '#ffb66a');
    sunGlow.position.set(120, 60, -600);
    motes.visible = true; updParticles(motes, s => { const life = (t * .1 + s[3]) % 1; return [(s[0] - .5) * 20, 1 + s[1] * 10 + life * 3, (s[2] - .5) * 10 + 4]; });
    sparks.visible = true; sparks.material.opacity = .35; updParticles(sparks, s => { const life = (t * .35 + s[3]) % 1; return [(s[0] - .5) * 26, 18 - life * 18, (s[1] - .5) * 14 - 6]; });
  } else { // K: brothers
    const lt = t - 45.4; env = 2 + sm(0, .9, lt); bloomS = 1.0;
    farClouds.visible = true; farEyes.visible = true;
    { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), r = rng(66);
      for (let i = 0; i < 200; i++) { const x = (r() - .5) * 900, y = 90 + r() * 200 * (1 - Math.abs(x) / 600), z = -520 - r() * 120; const s = 30 + r() * 60;
        q.setFromEuler(new THREE.Euler(r(), r() + t * .02, r())); m.compose(V(x + Math.sin(t * .3 + i) * 6, y, z), q, V(s, s * .6, s)); farClouds.setMatrixAt(i, m); }
      farClouds.instanceMatrix.needsUpdate = true; }
    const pos = [[-150, 170, -470], [0, 225, -480], [150, 160, -470]];
    eyePairs.forEach((g, i) => { const o = sm(.5 + i * .55, .75 + i * .55, lt); g.position.set(...pos[i]); g.scale.set(1, Math.max(.01, o), 1); g.children.forEach(c => { if (c.isSprite) c.material.opacity = o; else c.material.emissiveIntensity = 5 * o * (1 + .3 * Math.sin(t * 6 + i)); }); });
    const k = eOut(lin(0, 3.1, lt)); cam(V(-6, 38 + k * 4, 70 - k * 10), V(0, 185 + k * 15, -480), 58);
    keyFrom(0, 10, 10, .6, '#b9a0ff'); rim(V(0, 100, -400), V(0, 3, 0), 2, '#ff2b3d');
    if (lt > 1.3 && lt < 1.4) { bolt(1, V(-80, 300, -470), V(-40, 0, -300)); flash = .25; fx.intensity = 500; fx.position.set(-40, 40, -200); fx.color.set('#ff9aa0'); }
    if (lt > 2.4 && lt < 2.5) { bolt(2, V(120, 300, -470), V(80, 0, -300)); flash = .2; fx.intensity = 500; fx.position.set(80, 40, -200); }
    place(hero, 0, 0, 22, Math.PI); poseAvatar(hero, { pitch: -.3 }); place(pebble, 1.55, 4.22, 22.1, Math.PI); pebble.scale.setScalar(.75); posePebble(pebble, { expr: 'shock', aLx: 0, aRx: 0 });
    fade = lin(48.25, 48.6, t);
  }
  bloom.strength = bloomS;
  setEnv(env); camera.updateMatrixWorld(); shake(t, shk);
  drawHUD(t, flash, fade, extra);
}

window.renderAt = (t, q = .92) => {
  frame(t); composer.render(); renderer.autoClear = false; renderer.render(hudScene, hudCam); renderer.autoClear = true;
  return renderer.domElement.toDataURL('image/jpeg', q);
};
window.DURATION = 48.6;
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
    // YouTube safe area (visible on every device): 1546x423 centered on 2560x1440
    const cy = H / 2, SW = 1546 * W / 2560;
    const g = hg.createRadialGradient(W / 2, cy, 0, W / 2, cy, SW * .62); g.addColorStop(0, 'rgba(10,4,24,.55)'); g.addColorStop(1, 'rgba(10,4,24,0)');
    hg.save(); hg.translate(W / 2, cy); hg.scale(1, .42); hg.translate(-W / 2, -cy); hg.fillStyle = g; hg.fillRect(0, 0, W, H * 2); hg.restore();
    const fit = (s, size, maxW) => { hg.font = `bold ${size}px Pop`; const w = hg.measureText(s).width; return w > maxW ? size * maxW / w : size; };
    const t1 = fit('BLOCKTOWN TALES', 170 * sc / 2, SW * .9);
    // two-colour title on one line, centred as a whole
    hg.font = `bold ${t1}px Pop`; const wa = hg.measureText('BLOCKTOWN ').width, wb = hg.measureText('TALES').width, x0 = W / 2 - (wa + wb) / 2;
    txt('BLOCKTOWN ', x0 + wa / 2, cy - 38 * sc / 2, t1, '#ffffff', 0, .2);
    txt('TALES', x0 + wa + wb / 2, cy - 38 * sc / 2, t1, '#ffd83a', 0, .2);
    txt('NEW “IN THIS TOWN” STORIES EVERY DAY', W / 2, cy + 82 * sc / 2, fit('NEW “IN THIS TOWN” STORIES EVERY DAY', 50 * sc / 2, SW * .9), '#ffffff', 0, .28);
  }
  hudTex.needsUpdate = true;
  composer.render(); renderer.autoClear = false; renderer.render(hudScene, hudCam); renderer.autoClear = true;
  return renderer.domElement.toDataURL('image/png');
};
