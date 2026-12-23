// Story: In This Town, Nobody Has Ever Seen the Ground (Part 1/3)
// Floating sky islands above a sea of clouds; bridges, balloons, a balloon bus. Rule #1: never go below the clouds.
// The narrator (boy, red helmet, mustard hoodie) is scared of heights. In a sky town. His best friend Puff is a tiny cloud:
// happy = rainbows, scared = rain (on him). Last week the town started sinking, a little lower every day; Mr. Baxter tried balloons
// (he floated away, his house didn't). The clouds rumble, Puff hears somebody calling and jumps. The boy jumps anyway, catches him,
// they fall through the clouds: he is the first kid ever to see the ground... then the clouds open two giant eyes: "Give him back."
// A giant cloud hand reaches for them. PART 2 SOON.  (Truth for part 2: the cloud sea is Puff's mother, holding the town up.)
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV, rng, mergeGeometries,
    scene, sky, skyM, hemi, renderer, lanterns, moon, moonCore, moonL, sunGlow, crowd, people, makeAvatar, poseAvatar, blob, blobTex, dust, motes, sparks,
    updParticles, canvas, gold, fx, camera, golems } = E;
  const PI = Math.PI;
  // ---- retire the night plaza ----
  { const keep = new Set([sky, moon, moonCore, sunGlow, ...people, ...golems, dust, motes, sparks, E.embers, E.snow, E.pebble]);
    for (const o of scene.children) if (!o.isLight && !keep.has(o) && (o.isMesh || o.isGroup)) { o.visible = false; o.traverse(q => q.layers.disableAll()); } }
  const mine = [];
  const reg = (o, par = scene) => { par.add(o); mine.push(o); return o; };
  const RG = (w, h, d, r = .2, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.max(.01, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)));
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(RG(w, h, d, r), m); o.position.set(x, y, z); return o; };
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const bg = (w, h, d, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateY(ry); g.translate(x, y, z); return g; };
  const norm = g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; };
  const addG = (map, m, g, mx) => { if (mx) g.applyMatrix4(mx); if (!map.has(m)) map.set(m, []); map.get(m).push(norm(g)); };
  const merged = (map, par) => { for (const k of map.keys()) par.add(new THREE.Mesh(mergeGeometries(map.get(k)), k)); };
  const TRM = (x, y, z, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
  const prism = (w, h, d, over = .6) => { const s = new THREE.Shape(); s.moveTo(-w / 2 - over, 0); s.lineTo(w / 2 + over, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d + over * 2, bevelEnabled: false }); g.translate(0, 0, -d / 2 - over); return g; };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), UP = V(0, 1, 0);

  // =================== tube sets (ropes, strings) ===================
  function tubeSet(N, m, radial = 5) { const mesh = reg(new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, radial), m, N)); mesh.frustumCulled = false; const S = { mesh, n: 0 };
    S.line = (A, B, o = {}) => { const n = o.n || 1, r = o.r || .08; const P = k => { const p = A.clone().lerp(B, k); p.y -= (o.sag || 0) * Math.sin(PI * k); if (o.wave) { const w = o.wave * Math.sin(PI * k); p.x += Math.sin(k * 9 + (o.ph || 0)) * w; p.z += Math.cos(k * 7 + (o.ph || 0)) * w; } return p; };
      let a = P(0); for (let i = 0; i < n && S.n < N; i++) { const b = P((i + 1) / n), d = b.clone().sub(a), L = d.length(); if (L > 1e-4) { _q.setFromUnitVectors(UP, d.normalize()); _m.compose(a.clone().add(b).multiplyScalar(.5), _q, V(r, L * 1.03, r)); mesh.setMatrixAt(S.n++, _m); } a = b; } };
    S.flush = () => { mesh.visible = S.n > 0; mesh.count = S.n; mesh.instanceMatrix.needsUpdate = true; S.n = 0; }; return S; }
  const ropeM = mat('#b98a52', { roughness: .9 }), strM = new THREE.MeshBasicMaterial({ color: '#f4f4f4' }), safeM = mat('#ff6a2a', { roughness: .7, emissive: '#ff5a1a', emissiveIntensity: .15 });
  const ROPES = tubeSet(900, ropeM), STR = tubeSet(1600, strM, 3), SAFE = tubeSet(120, safeM);

  // =================== materials ===================
  const grassM = mat('#7fd05a', { roughness: 1, flatShading: true }), grass2M = mat('#5fb848', { roughness: 1, flatShading: true }), dirtM = mat('#a87447', { roughness: 1, flatShading: true }),
    rockM = mat('#8b7a8e', { roughness: 1, flatShading: true }), rock2M = mat('#756479', { roughness: 1, flatShading: true }), woodM = mat('#a8743e', { roughness: .95 }), woodD = mat('#6e4a2a', { roughness: .95 });
  const walls = ['#fff3e0', '#ffe2ec', '#e4f2ff', '#fff6c8', '#e8ffe8'].map(c => mat(c, { roughness: .95 })), roofs = ['#ff6b5a', '#4fa3f0', '#ffb43a', '#b67cf0', '#3fc6a8', '#ff7fb0'].map(c => mat(c, { roughness: .8, flatShading: true }));
  const winM = mat('#9fdcff', { roughness: .25, emissive: '#5ab0e8', emissiveIntensity: .3 }), doorM = mat('#3f7fd0'), trunkM = mat('#8a5a34', { roughness: 1 }), leafM = [mat('#5cc04a', { roughness: 1 }), mat('#79d45a', { roughness: 1 }), mat('#48a83f', { roughness: 1 })];
  const flowerM = ['#ff6f9f', '#ffd23e', '#ffffff', '#b07cff'].map(c => mat(c));

  // =================== islands ===================
  const ISL = [];
  function cottage(M, x, z, ry, s, r, o = {}) { const w = (6 + r() * 2.4) * s, h = (4.6 + r() * 2.4) * s, d = (6 + r() * 2) * s, mx = TRM(x, 0, z, ry), wl = o.wall || walls[Math.floor(r() * walls.length)], rf = o.roof || roofs[Math.floor(r() * roofs.length)], rh = (3.6 + r() * 1.6) * s;
    addG(M, wl, bg(w, h, d, 0, h / 2, 0), mx); const pr = prism(w, rh, d, .6 * s); pr.translate(0, h, 0); addG(M, rf, pr, mx); const gb = prism(w - .4, rh - .4, d + .9, 0); gb.translate(0, h, 0); addG(M, wl, gb, mx);
    addG(M, o.door || doorM, bg(1.5 * s, 2.8 * s, .3, 0, 1.4 * s, d / 2 + .1), mx); for (const s2 of [-1, 1]) { addG(M, winM, bg(1.3 * s, 1.3 * s, .25, s2 * w * .3, h * .58, d / 2 + .1), mx); addG(M, woodM, bg(1.7 * s, .25 * s, .4, s2 * w * .3, h * .58 - .8 * s, d / 2 + .15), mx); addG(M, flowerM[Math.floor(r() * 4)], bg(1.5 * s, .35 * s, .5, s2 * w * .3, h * .58 - .6 * s, d / 2 + .35), mx); }
    if (o.chimney !== false) addG(M, mat('#c9b8a8', { roughness: 1 }), bg(1 * s, 2.6 * s, 1 * s, w * .26, h + rh * .62, -d * .15), mx); return { w, h, d, rh }; }
  function tree(M, x, z, s, r) { const mx = TRM(x, 0, z, r() * 6, s); addG(M, trunkM, bg(.8, 3.2, .8, 0, 1.6, 0), mx); const lm = leafM[Math.floor(r() * 3)]; for (let k = 0; k < 3; k++) addG(M, lm, bg(3.6 - k * .8 + r() * .4, 1.8, 3.6 - k * .8 + r() * .4, (r() - .5) * .5, 3.4 + k * 1.4, (r() - .5) * .5), mx); }
  function island(x, y, z, R, seed, o = {}) { const g = reg(new THREE.Group()); g.position.set(x, y, z); const M = new Map(), r = rng(seed);
    const top = new THREE.CylinderGeometry(R, R * .98, 1.6, 12); top.translate(0, -.8, 0); addG(M, grassM, top); const dt = new THREE.CylinderGeometry(R * .98, R * .9, 3.2, 12); dt.translate(0, -3.2, 0); addG(M, dirtM, dt);
    let rr = R * .9, yy = -4.8; for (let i = 0; i < 5; i++) { const h = R * (.3 - i * .02); const c = new THREE.CylinderGeometry(rr, rr * .7, h, 8); c.rotateY(r() * 3); c.translate((r() - .5) * R * .08, yy - h / 2, (r() - .5) * R * .08); addG(M, i % 2 ? rockM : rock2M, c); yy -= h * .92; rr *= .7; }
    for (let i = 0; i < 12; i++) { const a = r() * 6.28, q = R * (.25 + r() * .5), s = R * (.07 + r() * .07); addG(M, r() < .5 ? rockM : rock2M, bg(s, s * (1.5 + r() * 1.5), s, Math.sin(a) * q, -6 - r() * R * .55, Math.cos(a) * q, r())); }
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.28 + r() * .1; addG(M, grass2M, bg(R * .1, .7 + r() * 1.3, R * .08, Math.sin(a) * R * .97, -1.9 - r() * .8, Math.cos(a) * R * .97, a)); }
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * R * .9; addG(M, r() < .7 ? grass2M : flowerM[i % 4], bg(.4, .3, .4, Math.sin(a) * q, .12, Math.cos(a) * q)); }
    if (o.houses !== false) { const n = o.n ?? Math.max(1, Math.round(R / 7)); for (let i = 0; i < n; i++) { const a = (i + r() * .4) / n * PI * 2 + (o.a0 || 0), q = R * (.35 + r() * .25); cottage(M, Math.sin(a) * q, Math.cos(a) * q, a, .9 + r() * .3, r); } }
    const nt = o.trees ?? Math.round(R / 5); for (let i = 0; i < nt; i++) { const a = r() * 6.28, q = R * (.55 + r() * .3); tree(M, Math.sin(a) * q, Math.cos(a) * q, .8 + r() * .5, r); }
    if (o.extra) o.extra(M, r); merged(M, g); const I = { g, p: V(x, y, z), R }; ISL.push(I); return I; }
  // HOME island: the boy's house, Mr. Baxter's house, the edge with the rule sign
  const HOME = island(0, 40, 0, 26, 3, { houses: false, trees: 0, extra: (M, r) => {
    cottage(M, -12, 4, 0, 1.15, r, { wall: walls[2], roof: roofs[0], door: mat('#e84a3a') }); cottage(M, 13, 3, 0, 1.1, r, { wall: walls[3], roof: roofs[3] });
    cottage(M, -14, -13, .5, 1, r); cottage(M, 2, -17, 0, 1.1, r); cottage(M, 16, -12, -.5, 1, r);
    for (const [x, z] of [[-21, 3], [-20, -5], [21, -3], [8, -6], [-5, -6], [-23, 12], [22, 13]]) tree(M, x, z, .9, r);
    const FA = []; for (let i = 0; i <= 22; i++) FA.push(-1.15 + i / 22 * 2.3); const inGap = a => Math.abs(a) < .3;
    FA.forEach((a, i) => { if (inGap(a)) return; addG(M, woodM, bg(.45, 1.9, .45, 0, .95, 0), TRM(Math.sin(a) * 25.2, 0, Math.cos(a) * 25.2, a)); const b = FA[i + 1]; if (b === undefined || inGap(b)) return; const m = (a + b) / 2, L = 2 * 25.2 * Math.sin((b - a) / 2); for (const y of [.8, 1.5]) addG(M, woodM, bg(L, .28, .22, 0, y, 0), TRM(Math.sin(m) * 25.1, 0, Math.cos(m) * 25.1, m)); });
    const path = mat('#f2deb0', { roughness: 1 }); for (let i = 0; i < 9; i++) addG(M, path, bg(2.6, .14, 2.2, (i % 2 ? .4 : -.4), .08, 8 + i * 2));
  } });
  const I1 = island(-72, 52, -58, 21, 11), I2 = island(74, 40, -26, 17, 12, { n: 2 }), I4 = island(95, 66, -140, 24, 14), I5 = island(-130, 74, -175, 30, 15, { n: 6 }),
    I6 = island(10, 90, -270, 36, 16, { n: 7 }), I7 = island(165, 46, 30, 16, 17), I8 = island(-125, 36, 22, 18, 18), I9 = island(42, 28, -105, 13, 19, { n: 1 }), I10 = island(-34, 62, -150, 15, 20, { n: 2 });
  { const r = rng(99); for (let i = 0; i < 14; i++) { const a = -2.2 + i / 13 * 4.4 + (r() - .5) * .2, R = 330 + r() * 160; island(Math.sin(a) * R, 30 + r() * 90, -Math.cos(a) * R, 22 + r() * 26, 40 + i, { n: 3 }); } }
  // town hall clock tower on I6
  { const M = new Map(), t = I6.g; const wl = mat('#fff6e8', { roughness: .9 }); addG(M, wl, bg(9, 22, 9, 0, 11, 0)); const c = new THREE.ConeGeometry(7.4, 9, 4); c.rotateY(PI / 4); c.translate(0, 26.5, 0); addG(M, roofs[1], c); addG(M, winM, bg(4, 4, .4, 0, 16, 4.6)); merged(M, t); }

  // =================== bridges ===================
  const edge = (A, B, R) => { const d = B.p.clone().sub(A.p); d.y = 0; d.normalize(); return A.p.clone().add(d.multiplyScalar(R ?? A.R * .97)).add(V(0, -.25, 0)); };
  const BR = [[HOME, I2, 3.2], [HOME, I1, 4], [I1, I5, 6], [I2, I4, 6], [HOME, I8, 5], [I2, I9, 4], [I1, I10, 5]].map(([a, b, sag]) => ({ A: edge(a, b), B: edge(b, a), sag, bounce: 0 }));
  const BB = BR[0];
  const plankM = mat('#c4925a', { roughness: .95 });
  const PL = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), plankM, 600)); PL.frustumCulled = false;
  const bpt = (b, u) => { const p = b.A.clone().lerp(b.B, u); p.y -= b.sag * Math.sin(PI * u) + b.bounce * Math.sin(PI * u); return p; };
  const bdir = b => { const d = b.B.clone().sub(b.A); d.y = 0; return d.normalize(); };
  const bside = b => V(0, 1, 0).cross(bdir(b)).normalize();
  function bridges(t) { let n = 0; for (const b of BR) { const L = b.A.distanceTo(b.B), np = Math.floor(L / 1.25), d = bdir(b), s = bside(b), ry = Math.atan2(d.x, d.z);
      for (let i = 0; i <= np; i++) { const u = i / np, p = bpt(b, u), q = bpt(b, Math.min(1, u + .01)), pitch = Math.atan2(q.y - p.y, .01 * L); _e.set(-pitch, ry, Math.sin(i * 2.7) * .04, 'YXZ'); _q.setFromEuler(_e); _m.compose(p, _q, V(3.6, .22, .95)); PL.setMatrixAt(n++, _m); }
      for (const k of [-1, 1]) { const off = s.clone().multiplyScalar(k * 1.75); ROPES.line(b.A.clone().add(off).add(V(0, 1.7, 0)), b.B.clone().add(off).add(V(0, 1.7, 0)), { n: 14, sag: (b.sag + b.bounce) * .92, r: .1 });
        for (let i = 0; i <= np; i += 3) { const p = bpt(b, i / np).add(off); ROPES.line(p, p.clone().add(V(0, 1.7, 0)), { r: .07 }); } }
      for (const k of [-1, 1]) for (const e of [b.A, b.B]) { const p = e.clone().add(s.clone().multiplyScalar(k * 1.75)); ROPES.line(p.clone().add(V(0, -.2, 0)), p.clone().add(V(0, 2.1, 0)), { r: .2 }); } }
    PL.visible = true; PL.count = n; PL.instanceMatrix.needsUpdate = true; }

  // =================== balloons ===================
  const BAL_C = ['#ff4a5a', '#ffc93a', '#4aa8ff', '#5ad06a', '#ff7fc8', '#a77cff', '#ff8a3a', '#ffffff'].map(c => new THREE.Color(c));
  const balM = new THREE.MeshStandardMaterial({ roughness: .3, metalness: 0, emissive: '#222', emissiveIntensity: .25 });
  const BAL = reg(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), balM, 1200)); BAL.frustumCulled = false; let balN = 0;
  BAL.setColorAt(0, BAL_C[0]);
  function balloon(anchor, top, ci, s = 1, str = true) { if (balN >= 1200) return; _m.compose(top, _q.identity(), V(s, s * 1.18, s)); BAL.setMatrixAt(balN, _m); BAL.setColorAt(balN, BAL_C[ci % BAL_C.length]); balN++; if (str && anchor) STR.line(anchor, top.clone().add(V(0, -s * 1.1, 0)), { n: str === 1 ? 1 : 3, r: .035 * Math.max(1, s * .7), wave: .15 }); }
  function cluster(anchor, n, seed, t, o = {}) { const r = rng(seed); const h = o.h ?? 7, sp = o.sp ?? 1.8, s = o.s ?? .9; for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * sp, bob = Math.sin(t * 1.3 + i * 1.7 + seed) * .25;
      balloon(anchor, V(anchor.x + Math.sin(a) * q + Math.sin(t * .7 + i) * .15, anchor.y + h + r() * h * .45 + bob, anchor.z + Math.cos(a) * q), Math.floor(r() * 8), s * (.85 + r() * .3), o.str ?? true); } }
  const DECOR = []; for (const I of ISL) { if (I.p.length() > 300) continue; const r = rng(I.R * 13 | 0); const k = I === HOME ? 0 : Math.min(4, Math.round(I.R / 9)); for (let i = 0; i < k; i++) { const a = r() * 6.28, q = I.R * (.4 + r() * .4); DECOR.push([V(I.p.x + Math.sin(a) * q, I.p.y + 6 + r() * 3, I.p.z + Math.cos(a) * q), 4 + Math.floor(r() * 5), i + I.R | 0]); } }
  DECOR.push([V(-16, 48.6, 7), 6, 3], [V(-8, 47, -15), 5, 5], [V(17, 47, -10), 5, 9]);
  const decor = t => { for (const [a, n, s] of DECOR) cluster(a, n, s, t, { h: 5, str: a.distanceTo(camera.position) < 60 ? true : 1 }); };
  // hot-air balloon buses
  const BUS = []; { const st = canvas(512, 256), g = st.getContext('2d'); const cs = ['#ff5a5a', '#fff3e0', '#ffc93a', '#fff3e0', '#4aa8ff', '#fff3e0', '#5ad06a', '#fff3e0']; for (let i = 0; i < 16; i++) { g.fillStyle = cs[i % 8]; g.fillRect(i * 32, 0, 32, 256); } const tx = T(st);
    for (let k = 0; k < 4; k++) { const b = reg(new THREE.Group()); const env = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 12), new THREE.MeshStandardMaterial({ map: tx, roughness: .7 })); env.scale.set(1, 1.2, 1); env.position.y = 9; b.add(env); const bt = new THREE.Mesh(new THREE.ConeGeometry(3.2, 3.5, 16, 1, true), new THREE.MeshStandardMaterial({ map: tx, roughness: .7, side: THREE.DoubleSide })); bt.rotation.x = PI; bt.position.y = 2.6; b.add(bt);
      b.add(RB(3.2, 2, 3.2, mat('#9a6a3a'), 0, -1, 0, .2)); for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) b.add(box(.12, 3.6, .12, ropeM, x, 1.2, z)); BUS.push(b); } }
  const busAt = (i, x, y, z, s = 1) => { const b = BUS[i]; b.visible = true; b.position.set(x, y, z); b.scale.setScalar(s); b.rotation.y = i; };

  // =================== cloud sea ===================
  const cloudM = new THREE.MeshStandardMaterial({ color: '#e8f0fb', roughness: 1, emissive: '#9fbde2', emissiveIntensity: .2 });
  const CLOUDS = reg(new THREE.Group()); const NCL = 2600; const cl = new THREE.InstancedMesh(RG(1, 1, 1, .3, 1), cloudM, NCL); CLOUDS.add(cl);
  { const r = rng(5); for (let i = 0; i < NCL; i++) { const a = r() * 6.28, R = 20 + Math.pow(r(), .7) * 560, s = 7 + r() * 12 + R * .02; _m.compose(V(Math.sin(a) * R, -s * .2 + r() * 2, Math.cos(a) * R), _q.setFromEuler(_e.set(0, r() * 3, 0)), V(s * (1 + r() * .6), s * (.45 + r() * .3), s * (1 + r() * .5))); cl.setMatrixAt(i, _m); } }
  const base = new THREE.Mesh(new THREE.CircleGeometry(1800, 48), cloudM); base.rotation.x = -PI / 2; base.position.y = -1.5; CLOUDS.add(base);
  // underside (seen from below)
  const underM = new THREE.MeshStandardMaterial({ color: '#c9d0dc', roughness: 1, emissive: '#7a8496', emissiveIntensity: .35 });
  const UNDER = reg(new THREE.Group()); const NU = 900; const ucl = new THREE.InstancedMesh(RG(1, 1, 1, .3, 1), underM, NU); UNDER.add(ucl);
  { const r = rng(8); for (let i = 0; i < NU; i++) { const a = r() * 6.28, R = Math.pow(r(), .6) * 420, s = 9 + r() * 14 + R * .03; _m.compose(V(Math.sin(a) * R, -6 - s * .25 - r() * 3, Math.cos(a) * R), _q.setFromEuler(_e.set(0, r() * 3, 0)), V(s * (1 + r() * .6), s * (.5 + r() * .3), s * (1 + r() * .5))); ucl.setMatrixAt(i, _m); } }
  const ub = new THREE.Mesh(new THREE.CircleGeometry(1800, 48), underM); ub.rotation.x = PI / 2; ub.position.y = -6; UNDER.add(ub);
  // the ground (nobody has ever seen it)
  const GROUND = reg(new THREE.Group()); const GY = -620;
  { const S = 2048, c = canvas(S, S), g = c.getContext('2d'), r = rng(31); g.fillStyle = '#5aa846'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 1400; i++) { const x = r() * S, y = r() * S, s = 20 + r() * 70; g.fillStyle = ['#4c9a3c', '#3f8a38', '#66b84e', '#2f7a34', '#78c058', '#8fcf62'][i % 6]; g.fillRect(x, y, s, s * (.6 + r())); }
    for (let i = 0; i < 260; i++) { const x = r() * S, y = r() * S, s = 30 + r() * 50; g.fillStyle = r() < .5 ? '#2a6a2e' : '#24602a'; for (let k = 0; k < 6; k++) g.fillRect(x + (r() - .5) * s * 2, y + (r() - .5) * s * 2, s * .6, s * .6); }
    g.strokeStyle = '#5ec2f0'; g.lineWidth = 40; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(0, S * .3); g.bezierCurveTo(S * .3, S * .2, S * .35, S * .6, S * .55, S * .55); g.bezierCurveTo(S * .75, S * .5, S * .8, S * .85, S, S * .9); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 8; g.stroke();
    for (const [x, y, rx, ry] of [[.7, .25, 120, 80], [.25, .75, 90, 60], [.85, .6, 60, 45]]) { g.fillStyle = '#4fb4ea'; g.beginPath(); g.ellipse(x * S, y * S, rx, ry, .3, 0, 7); g.fill(); }
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ map: T(c), roughness: 1 })); gm.rotation.x = -PI / 2; GROUND.add(gm);
    const M = new Map(), hill = mat('#5fae4a', { roughness: 1, flatShading: true }), mnt = mat('#7f98b0', { roughness: 1, flatShading: true }), snowM = mat('#f2f6ff', { roughness: 1, flatShading: true });
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, R = 150 + r() * 900; const g2 = new THREE.ConeGeometry(40 + r() * 60, 30 + r() * 50, 6); g2.translate(Math.sin(a) * R, 15, Math.cos(a) * R); addG(M, hill, g2); }
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, R = 1300 + r() * 400, h = 260 + r() * 260; const g2 = new THREE.ConeGeometry(160 + r() * 120, h, 5); g2.translate(Math.sin(a) * R, h / 2, Math.cos(a) * R); addG(M, mnt, g2); const g3 = new THREE.ConeGeometry(60, h * .28, 5); g3.translate(Math.sin(a) * R, h * .86, Math.cos(a) * R); addG(M, snowM, g3); }
    merged(M, GROUND); GROUND.position.y = GY; }
  const rainM = new THREE.MeshBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: .55, depthWrite: false });
  const RAIN = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(.12, 3.2, .12), rainM, 500)); RAIN.frustumCulled = false;
  function rainVol(t, c, R, h, n = 500, sp = 60) { RAIN.visible = true; const r = rng(3); for (let i = 0; i < n; i++) { const x = (r() - .5) * R * 2, z = (r() - .5) * R * 2, y = h - ((r() * h + t * sp) % h); _m.compose(V(c.x + x, c.y + y, c.z + z), _q.identity(), V(1, 1, 1)); RAIN.setMatrixAt(i, _m); } RAIN.count = n; RAIN.instanceMatrix.needsUpdate = true; }
  const shaftM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.9, .85, .6), transparent: true, opacity: .045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const SHAFTS = reg(new THREE.Group()); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(14 + i * 3, 30 + i * 6, 600, 12, 1, true), shaftM); s.position.set([-160, 120, -60, 220, -260][i], -300, [-260, -320, -420, -200, -120][i]); s.rotation.z = .12; SHAFTS.add(s); }

  // =================== faces ===================
  const cache = {};
  function eye(g, x, y, s, k, o = {}) { const ink = '#1c2236', side = o.side || 1, look = o.look || [0, 0];
    if (k === 'happy') { g.strokeStyle = ink; g.lineWidth = 15 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 40 * s, y + 12 * s); g.quadraticCurveTo(x, y - 42 * s, x + 40 * s, y + 12 * s); g.stroke(); return; }
    if (k === 'closed') { g.strokeStyle = ink; g.lineWidth = 13 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 38 * s, y); g.quadraticCurveTo(x, y + 26 * s, x + 38 * s, y); g.stroke(); return; }
    if (k === 'squeeze') { g.strokeStyle = ink; g.lineWidth = 14 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + side * 36 * s, y - 26 * s); g.lineTo(x - side * 30 * s, y); g.lineTo(x + side * 36 * s, y + 26 * s); g.stroke(); return; }
    const big = k === 'shock' ? 1.12 : 1, rx = 48 * s * big, ry = 58 * s * big;
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.clip();
    const px = x + look[0] * 14 * s, py = y + look[1] * 16 * s + 6 * s, pr = (k === 'shock' ? 20 : k === 'dream' ? 44 : 40) * s;
    const gr = g.createLinearGradient(0, py - pr, 0, py + pr); gr.addColorStop(0, '#0a1430'); gr.addColorStop(.55, o.iris || '#2a6ad8'); gr.addColorStop(1, '#a8e6ff');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#060a18'; g.beginPath(); g.arc(px, py, pr * .48, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .38, py - pr * .42, pr * .4, 0, 7); g.fill(); g.beginPath(); g.arc(px + pr * .42, py + pr * .42, pr * .18, 0, 7); g.fill();
    if (k === 'dream' || k === 'sad') { g.fillStyle = o.lidC || '#ffffff'; g.fillRect(x - rx - 5, y - ry - 5, rx * 2 + 10, ry * (k === 'dream' ? .75 : .45) + 5); }
    if (k === 'sad' || o.wet) { g.fillStyle = 'rgba(140,210,255,.55)'; g.beginPath(); g.ellipse(x, y + ry * .75, rx, ry * .35, 0, 0, 7); g.fill(); }
    g.restore(); g.strokeStyle = ink; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke();
    if (k === 'dream' || k === 'sad') { g.lineWidth = 11 * s; g.beginPath(); g.moveTo(x - rx, y - ry * (k === 'dream' ? .25 : .55)); g.lineTo(x + rx, y - ry * (k === 'dream' ? .25 : .55)); g.stroke(); }
    if (k === 'sad' || o.worry) { g.lineWidth = 12 * s; g.beginPath(); g.moveTo(x - side * 44 * s, y - 88 * s); g.lineTo(x + side * 40 * s, y - 74 * s); g.stroke(); } }
  function mouth(g, x, y, s, k) { const ink = '#1c2236'; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = 9 * s;
    if (k === 'w') { g.beginPath(); g.moveTo(x - 30 * s, y - 4 * s); g.quadraticCurveTo(x - 15 * s, y + 18 * s, x, y); g.quadraticCurveTo(x + 15 * s, y + 18 * s, x + 30 * s, y - 4 * s); g.stroke(); }
    else if (k === 'wob') { g.beginPath(); g.moveTo(x - 34 * s, y + 6 * s); for (let i = 1; i <= 6; i++) g.lineTo(x - 34 * s + i * 68 / 6 * s, y + (i % 2 ? -4 : 8) * s); g.stroke(); }
    else if (k === 'frown') { g.beginPath(); g.moveTo(x - 28 * s, y + 16 * s); g.quadraticCurveTo(x, y - 6 * s, x + 28 * s, y + 16 * s); g.stroke(); }
    else if (k === 'smile') { g.beginPath(); g.moveTo(x - 40 * s, y - 6 * s); g.quadraticCurveTo(x, y + 36 * s, x + 40 * s, y - 6 * s); g.stroke(); }
    else { const big = k === 'open' ? 1 : k === 'grin' ? 1.25 : k === 'shout' ? 1.35 : .55; const rx = (k === 'grin' ? 46 : 28) * s * big, ry = 28 * s * big;
      g.fillStyle = '#3a1830'; g.beginPath(); if (k === 'grin') { g.moveTo(x - rx, y - 6 * s); g.quadraticCurveTo(x, y + ry * 2.2, x + rx, y - 6 * s); g.closePath(); } else g.ellipse(x, y + ry * .7, rx, ry, 0, 0, 7); g.fill();
      g.save(); g.clip(); g.fillStyle = '#ff7a9a'; g.beginPath(); g.ellipse(x, y + ry * 1.6, rx * .8, ry * .7, 0, 0, 7); g.fill(); g.restore(); g.stroke(); } }
  const puffFace = (o) => { const k = 'p' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 384), g = c.getContext('2d');
    if (o.blush) { g.fillStyle = `rgba(255,120,160,${.6 * o.blush})`; for (const x of [92, 420]) { g.beginPath(); g.ellipse(x, 268, 46, 26, 0, 0, 7); g.fill(); } }
    eye(g, 168, 178, 1.15, o.eye || 'open', { side: -1, look: o.look, wet: o.wet }); eye(g, 344, 178, 1.15, o.eye || 'open', { side: 1, look: o.look, wet: o.wet }); mouth(g, 256, 286, 1.15, o.mouth || 'w');
    if (o.tear) { g.fillStyle = '#7fd0ff'; g.strokeStyle = '#2a7ab0'; g.lineWidth = 5; for (const x of [210, 384]) { g.beginPath(); g.moveTo(x, 236); g.quadraticCurveTo(x + 18, 270, x, 284); g.quadraticCurveTo(x - 18, 270, x, 236); g.fill(); g.stroke(); } }
    if (o.sweat) { g.fillStyle = '#9fe0ff'; g.strokeStyle = '#2a7ab0'; g.lineWidth = 5; g.beginPath(); g.moveTo(470, 60); g.quadraticCurveTo(500, 112, 470, 128); g.quadraticCurveTo(440, 112, 470, 60); g.fill(); g.stroke(); }
    return cache[k] = T(c); };
  const planeM = () => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .8 });
  const setMap = (m, tx) => { if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } };

  // =================== Puff the little cloud ===================
  const puffM = new THREE.MeshStandardMaterial({ color: '#e6ecf6', roughness: 1, emissive: '#cfe2ff', emissiveIntensity: .1 });
  const PF = reg(new THREE.Group()); const pu = {};
  { const b = new THREE.Group(); PF.add(b); pu.b = b; for (const [x, y, z, w, h, d] of [[0, 0, 0, 1.6, 1.15, 1.15], [-.8, -.12, 0, 1.0, .85, .95], [.8, -.12, 0, 1.0, .85, .95], [-.36, .5, -.06, .95, .8, .9], [.4, .55, -.05, .85, .8, .9], [0, -.38, .05, 1.4, .55, 1.0], [0, .2, -.35, 1.3, 1, .7]]) b.add(RB(w, h, d, puffM, x, y, z, .32));
    pu.fm = planeM(); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.02), pu.fm); f.position.set(0, .02, .585); b.add(f);
    pu.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 1.15, -.1, .1); a.add(RB(.5, .42, .42, puffM, s * .18, 0, 0, .18)); b.add(a); return a; }); }
  const pdrops = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(.06, .42, .06), new THREE.MeshBasicMaterial({ color: '#7fc6ff' }), 60)); pdrops.frustumCulled = false;
  const RBOW = reg(new THREE.Group()); { const cols = ['#ff4a4a', '#ff9a2a', '#ffe03a', '#4ad85a', '#3aa0ff', '#8a5aff']; cols.forEach((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(3.4 - i * .3, .16, 6, 40, PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9 })); RBOW.add(m); }); }
  // p: {s, face:{eye,mouth,look,blush,tear,sweat}, arms:'down'|'wave'|'up'|'hug', rain, roll, yaw, pitch, squash}
  function puff(t, pos, p = {}) { PF.visible = true; PF.position.copy(pos); PF.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0); const s = p.s || 1, sq = p.squash || 0; PF.scale.set(s * (1 + sq), s * (1 - sq), s * (1 + sq * .5));
    pu.b.position.y = Math.sin(t * 3.2) * .06; const A = p.arms || 'down'; pu.arms.forEach((a, i) => { const sd = i ? 1 : -1; if (A === 'wave' && i) a.rotation.set(0, 0, 1.2 + Math.sin(t * 14) * .5); else if (A === 'up') a.rotation.set(0, 0, sd * (1.3 + Math.sin(t * 12 + i) * .3)); else if (A === 'hug') a.rotation.set(0, sd * .8, -sd * .2); else a.rotation.set(0, 0, sd * Math.sin(t * 4 + i) * .15); });
    setMap(pu.fm, puffFace({ eye: 'open', mouth: 'w', ...(p.face || {}) }));
    if (p.rain) { pdrops.visible = true; const r = rng(4); let n = 0; for (let i = 0; i < 60; i++) { const x = (r() - .5) * 1.9 * s, z = (r() - .5) * 1.1 * s, L = (p.rainL || 5), y = -((r() * L + t * 9) % L) - .5 * s; _m.compose(V(pos.x + x, pos.y + y, pos.z + z), _q.identity(), V(1, 1, 1)); pdrops.setMatrixAt(n++, _m); } pdrops.count = n; pdrops.instanceMatrix.needsUpdate = true; }
    PF.updateMatrixWorld(true); }

  // =================== people ===================
  const blobOf = new Map(); const prep = p => { p.rotation.order = 'YXZ'; const bl = p.children.find(c => c.material && c.material.map === blobTex) || blob(p, 3.2); blobOf.set(p, bl); p.userData.baseScale = p.userData.baseScale || 1; };
  const boy = makeAvatar({ seed: 91, skin: '#c98a5c', hair: 'spiky', hairColor: '#24160f', iris: '#7a4a1e', shirt: { style: 'hoodie', base: '#f2b632', trim: '#b9801a' }, pants: '#26375e', shoes: '#e0403a' }); reg(boy); prep(boy);
  const helmM = mat('#e8423a', { roughness: .45 }), whiteM = mat('#ffffff', { roughness: .6 });
  { const u = boy.userData; u.head.add(RB(1.92, .92, 1.86, helmM, 0, 1.62, -.04, .42)); u.head.add(RB(.4, .94, 1.9, whiteM, 0, 1.64, -.04, .16)); u.head.add(RB(2.0, .2, 1.96, mat('#b52a24'), 0, 1.2, -.04, .08)); u.head.add(RB(.9, .14, .5, helmM, 0, 1.18, .98, .06));
    for (const s of [-1, 1]) u.head.add(box(.08, .78, .1, mat('#2a2a2a'), s * .79, .82, .22));
    u.torso.add(RB(2.1, .3, 1.12, safeM, 0, -.72, 0, .06)); for (const s of [-1, 1]) u.torso.add(box(.24, 2.04, 1.1, safeM, s * .6, 0, 0)); const rg = new THREE.Mesh(new THREE.TorusGeometry(.22, .07, 6, 14), mat('#d8dde6', { roughness: .3 })); rg.position.set(0, -.72, .62); u.torso.add(rg);
    for (const L of [u.legL, u.legR]) L.add(RB(1.04, .6, .3, mat('#3f8fe0'), 0, -.9, .5, .1)); }
  const gran = makeAvatar({ seed: 92, skin: '#f2cfb0', hair: 'bun', hairColor: '#ecebf2', iris: '#5a6a8a', shirt: { style: 'jacket', base: '#c46ad8', inner: '#fff4e2', trim: '#8a3a9e' }, sleeve: '#c46ad8', pants: '#5a4a7a', shoes: '#7a4526' }); reg(gran); prep(gran);
  { const h = gran.userData.head; for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.TorusGeometry(.26, .05, 6, 18), mat('#c9862a')); g.position.set(s * .31, .8, .78); h.add(g); } h.add(box(.14, .05, .05, mat('#c9862a'), 0, .82, .78));
    const cup = new THREE.Group(); cup.add(RB(.55, .5, .55, whiteM, 0, 0, 0, .1)); cup.add(box(.45, .06, .45, mat('#8a4a1e'), 0, .23, 0)); cup.position.set(0, -1.95, .35); gran.userData.armR.add(cup); }
  const bax = makeAvatar({ seed: 93, skin: '#f0b892', hair: 'none', hairColor: '#333', iris: '#4a2a14', shirt: { style: 'tee', base: '#5ab0e8', trim: '#2a7ab0' }, pants: '#6a4a2a', shoes: '#333' }); reg(bax); prep(bax); bax.userData.baseScale = 1.22;
  { const h = bax.userData.head; h.add(RB(1.2, .3, .26, mat('#7a3a1a'), 0, .52, .8, .1)); for (const s of [-1, 1]) { const m = RB(.5, .26, .22, mat('#7a3a1a'), s * .5, .46, .8, .1); m.rotation.z = s * .4; h.add(m); h.add(RB(.24, .6, 1.0, mat('#c0c0c8'), s * .8, .85, -.15, .08)); }
    for (const s of [-1, 1]) bax.userData.torso.add(box(.2, 2.04, 1.06, mat('#d23a3a'), s * .5, 0, 0)); bax.userData.torso.add(RB(1.6, .6, .14, mat('#ffffff'), 0, .55, .52, .05)); }
  const scarfC = ['#ff5a5a', '#ffc93a', '#4aa8ff', '#5ad06a', '#ff7fc8', '#a77cff'];
  crowd.forEach((c, i) => { prep(c); if (i % 2 === 0) c.userData.torso.add(RB(2.12, .4, 1.14, mat(scarfC[i % 6], { roughness: .95 }), 0, .84, 0, .14)); if (i % 3 === 1) { const gl = new THREE.Group(); gl.position.set(0, 1.42, .72); for (const s of [-1, 1]) { const rg = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .2, 12), mat('#7a5a3a')); rg.rotation.x = PI / 2; rg.position.x = s * .36; gl.add(rg); const ln = new THREE.Mesh(new THREE.CircleGeometry(.24, 12), mat('#8fe0ff', { emissive: '#3aa0d0', emissiveIntensity: .3 })); ln.position.set(s * .36, 0, .11); gl.add(ln); } gl.add(box(1.7, .16, .1, mat('#5a3a2a'), 0, 0, -.05)); c.userData.head.add(gl); } });
  function stand(av, x, y, z, ry, pose, o = {}) { av.visible = true; av.position.set(x, y, z); av.rotation.order = 'YXZ'; av.rotation.set(o.pitch || 0, ry, o.roll || 0); av.scale.setScalar(o.s || av.userData.baseScale || 1); poseAvatar(av, { expr: 'neutral', ...pose });
    if (o.arms) { if (o.arms[0]) av.userData.armL.rotation.set(...o.arms[0]); if (o.arms[1]) av.userData.armR.rotation.set(...o.arms[1]); } if (o.legs) { av.userData.legL.rotation.set(...o.legs[0]); av.userData.legR.rotation.set(...o.legs[1]); }
    blobOf.get(av).visible = o.blob !== false && !o.pitch; av.updateMatrixWorld(true); }
  function fly(av, c, rot, pose, o = {}) { const s = o.s || av.userData.baseScale || 1; _e.set(rot[0], rot[1], rot[2], 'YXZ'); const off = V(0, 2.9 * s, 0).applyEuler(_e); stand(av, c.x - off.x, c.y - off.y, c.z - off.z, rot[1], pose, { ...o, pitch: rot[0], roll: rot[2], blob: false, s }); }
  // crawling on all fours (facing ry), knees on the floor at y
  function crawl(av, x, y, z, ry, t, o = {}) { const p = 1.42, ph = t * (o.speed ?? 5); stand(av, x, y + 1.62, z, ry, { expr: o.expr || 'worried', pitch: -1.15 + (o.hp || 0), yaw: o.yaw || 0 }, { pitch: p, blob: false, arms: [[-p + Math.sin(ph) * .25, 0, .12], [-p - Math.sin(ph) * .25, 0, -.12]], legs: [[-p - Math.sin(ph) * .2, 0, 0], [-p + Math.sin(ph) * .2, 0, 0]] }); }
  // lying on the belly at the edge, head over it (facing ry)
  function prone(av, x, y, z, ry, pose, o = {}) { stand(av, x, y + .55, z, ry, { expr: 'neutral', ...pose }, { pitch: PI / 2, blob: false, arms: o.arms || [[-2.9, 0, .25], [-2.9, 0, -.25]], legs: [[0, 0, .05], [0, 0, -.05]] }); }
  const helmTop = av => av.userData.head.localToWorld(V(0, 2.1, -.05));

  // =================== sign ===================
  const SIGN = reg(new THREE.Group()); { const c = canvas(640, 460), g = c.getContext('2d'); g.fillStyle = '#d9a466'; g.beginPath(); g.roundRect(6, 6, 628, 448, 30); g.fill(); g.strokeStyle = '#7a4a24'; g.lineWidth = 14; g.stroke(); g.fillStyle = 'rgba(90,50,20,.22)'; for (const y of [118, 232, 346]) g.fillRect(12, y, 616, 6);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6e0'; g.font = 'bold 86px Pop'; g.fillText('RULE #1', 320, 76); g.fillStyle = '#ffe14a'; g.font = 'bold 82px Pop'; g.fillText('NEVER GO BELOW', 320, 186, 600); g.fillText('THE CLOUDS', 320, 292, 600);
    g.fillStyle = '#e8423a'; g.beginPath(); g.moveTo(320, 440); g.lineTo(280, 380); g.lineTo(304, 380); g.lineTo(304, 340); g.lineTo(336, 340); g.lineTo(336, 380); g.lineTo(360, 380); g.closePath(); g.fill();
    for (const s of [-1, 1]) SIGN.add(box(.5, 6.4, .5, woodD, s * 2.6, 3.2, -.2)); const m = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 4.75), new THREE.MeshStandardMaterial({ map: T(c), roughness: .9, side: THREE.DoubleSide })); m.position.set(0, 4.6, .1); SIGN.add(m); SIGN.position.set(-6.2, 40, 23.2); SIGN.rotation.y = .22; }

  // =================== Mama cloud: giant eyes + hand (seen from below) ===================
  const mamaM = new THREE.MeshStandardMaterial({ color: '#d4dae6', roughness: 1, emissive: '#7a8498', emissiveIntensity: .3 });
  const bigEye = (open, ang) => { const k = 'E' + open.toFixed(1) + ang; if (cache[k]) return cache[k]; const c = canvas(512, 512), g = c.getContext('2d'); const x = 256, y = 280, rx = 190, ry = 210;
    if (open > .02) { g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
      const gr = g.createLinearGradient(0, y - 150, 0, y + 150); gr.addColorStop(0, '#08142e'); gr.addColorStop(.55, '#2a74e0'); gr.addColorStop(1, '#bff0ff'); g.fillStyle = gr; g.beginPath(); g.arc(x, y + 20, 150, 0, 7); g.fill(); g.fillStyle = '#040816'; g.beginPath(); g.arc(x, y + 20, 70, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 58, y - 48, 54, 0, 7); g.fill(); g.beginPath(); g.arc(x + 64, y + 76, 24, 0, 7); g.fill();
      g.fillStyle = '#d4dae6'; const ly = y - ry + (1 - open) * ry * 2; g.fillRect(0, 0, 512, ly); g.restore(); }
    const ly = y - ry + (1 - open) * ry * 2; g.strokeStyle = '#1a2236'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); if (open > .02) { g.save(); g.beginPath(); g.rect(0, ly - 4, 512, 512); g.clip(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); g.restore(); g.beginPath(); const hw = rx * Math.sqrt(Math.max(0, 1 - Math.pow((ly - y) / ry, 2))); g.moveTo(x - hw - 14, ly); g.lineTo(x + hw + 14, ly); g.stroke(); } else { g.moveTo(x - rx, y); g.quadraticCurveTo(x, y + 60, x + rx, y); g.stroke(); }
    g.lineWidth = 34; g.beginPath(); g.moveTo(x - 190, 60 + ang * 50); g.quadraticCurveTo(x, 40, x + 190, 60 - ang * 50); g.stroke(); return cache[k] = T(c); };
  const EYES = [-1, 1].map(s => { const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: '#ffffff' }); const p = reg(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m)); p.userData.s = s; return p; });
  function eyes(open, c, look, size = 46, gap = 30, ang = 0) { EYES.forEach(e => { const s = e.userData.s; e.visible = true; e.position.set(c.x + s * gap, c.y, c.z); e.lookAt(look); e.scale.set(size, size, 1); setMap(e.material, bigEye(Math.round(clamp(open) * 10) / 10, Math.round(s * ang * 10) / 10)); }); }
  const HAND = reg(new THREE.Group()); const hu = { f: [] };
  { HAND.add(RB(22, 7, 17, mamaM, 0, 0, 0, 3)); for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-7.6 + i * 5.07, -2.5, 3.5); HAND.add(f); f.add(RB(4.4, 10, 4.6, mamaM, 0, -5, 0, 1.9)); const j = new THREE.Group(); j.position.y = -9.6; f.add(j); j.add(RB(4.1, 8.5, 4.3, mamaM, 0, -4, 0, 1.8)); hu.f.push([f, j]); }
    const th = new THREE.Group(); th.position.set(10.5, -1, 5); th.rotation.z = .9; HAND.add(th); th.add(RB(5, 11, 5, mamaM, 0, -5, 0, 2.1)); hu.th = th; for (let i = 0; i < 9; i++) { const r = rng(i + 5); HAND.add(RB(6 + r() * 5, 4 + r() * 3, 6 + r() * 4, mamaM, (r() - .5) * 18, 3 + r() * 2, (r() - .5) * 12, 1.8)); } }
  function hand(pos, rot, curl, s = 1) { HAND.visible = true; HAND.position.copy(pos); HAND.rotation.set(rot[0], rot[1], rot[2]); HAND.scale.setScalar(s); hu.f.forEach(([f, j], i) => { f.rotation.x = -curl * .7 + Math.sin(i) * .05; j.rotation.x = -curl * 1.0; }); hu.th.rotation.set(-curl * .4, 0, .9 - curl * .5); }

  // =================== environment modes ===================
  let mode = 'day', mk = null, sunDir = V(70, 120, 90);
  const MODES = {
    day: { top: '#1a66d6', mid: '#5aaaf2', bot: '#cfe8fc', fog: '#bcdcf6', fd: .0006, hs: '#eef6ff', hg: '#a8c8e2', hi: 1.35, exp: .98, sun: 1.75, sc: '#fff1d6' },
    dark: { top: '#2e3560', mid: '#6e6c9a', bot: '#a49cb8', fog: '#8e88a8', fd: .0016, hs: '#c8c4e0', hg: '#5a5070', hi: 1.15, exp: .98, sun: .9, sc: '#e8dcff' },
    cloud: { top: '#e8f0fa', mid: '#f2f6fc', bot: '#ffffff', fog: '#eef4fb', fd: .03, hs: '#ffffff', hg: '#dde6f0', hi: 1.5, exp: .95, sun: 1.0, sc: '#ffffff' },
    under: { top: '#6a7890', mid: '#93a3b4', bot: '#b2c2c8', fog: '#a2b4bf', fd: .00085, hs: '#d2dce6', hg: '#5f8a5a', hi: 1.3, exp: 1.0, sun: .9, sc: '#f0f4ff' } };
  function post() { const P = MODES[mode], u = skyM.uniforms; const Q2 = mk ? MODES[mk[0]] : P, f = mk ? mk[1] : 0, C = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), f); u.top.value.copy(C(P.top, Q2.top)); u.mid.value.copy(C(P.mid, Q2.mid)); u.bot.value.copy(C(P.bot, Q2.bot)); u.stars.value = 0;
    scene.fog.color.copy(C(P.fog, Q2.fog)); scene.fog.density = mix(P.fd, Q2.fd, f); hemi.color.copy(C(P.hs, Q2.hs)); hemi.groundColor.copy(C(P.hg, Q2.hg)); hemi.intensity = mix(P.hi, Q2.hi, f); renderer.toneMappingExposure = mix(P.exp, Q2.exp, f);
    for (const l of lanterns) l.intensity = 0; moonL.intensity = mix(P.sun, Q2.sun, f); moonL.color.set(P.sc); moonL.position.copy(sunDir); moon.material.opacity = moonCore.material.opacity = 0; sunGlow.material.opacity = 0; }
  let CL = 0, DARK = 0; // cloud sea level, storm darkness
  const cloudSea = (t) => { CLOUDS.visible = true; CLOUDS.position.set(Math.sin(t * .05) * 3, CL, t * .6); cloudM.color.set('#e8f0fb').lerp(_c.set('#77738f'), DARK); cloudM.emissive.set('#9fbde2').lerp(_c.set('#3a3456'), DARK); };
  const world = (t, o = {}) => { for (const I of ISL) I.g.visible = true; SIGN.visible = true; bridges(t); if (o.decor !== false) decor(t); busAt(0, -38 + t * .8, 58 + Math.sin(t * .6) * 1.5, -95, 1.1); busAt(1, 120 - t * .5, 74, -210, 1.3); busAt(2, 58, 36 + Math.sin(t * .5), 60 - t * .3, 1.0); busAt(3, -200, 92, -60, 1.4); cloudSea(t); };

  // =================== HUD ===================
  function tag(str, a, y = .13, col = '#ffffff', size = 120, x = .5, rot = -.05) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W * x, H * y); hg.scale(z * s, z * s); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  function badge(a) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4)); hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .82); hg.scale(z * s, z * s); hg.rotate(-.04); hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-290, -66, 580, 132, 30); hg.fill(); hg.stroke(); hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('PART 2 SOON', 0, 6); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  const hearts = (lt, n = 6, cx = .5, cy = .36) => () => { const z = W / 1080; for (let i = 0; i < n; i++) { const k = (lt * .7 + i / n) % 1; hg.save(); hg.globalAlpha = Math.sin(k * PI); hg.translate(W * (cx + Math.sin(i * 2.3) * .26), H * (cy - k * .14)); hg.scale(z * (.6 + (i % 3) * .25), z * (.6 + (i % 3) * .25)); hg.fillStyle = '#ff4f6f'; hg.strokeStyle = '#000'; hg.lineWidth = 7; hg.beginPath(); hg.moveTo(0, 30); hg.bezierCurveTo(-60, -10, -30, -60, 0, -28); hg.bezierCurveTo(30, -60, 60, -10, 0, 30); hg.fill(); hg.stroke(); hg.restore(); } };
  const speed = (lt, k = 1, dir = -1) => () => { const z = W / 1080, r = rng(7); hg.save(); hg.strokeStyle = 'rgba(255,255,255,.55)'; hg.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = r() * W, L = (120 + r() * 260) * z * k, y = ((r() * H * 1.4 + dir * lt * 2600 * z * (1 + r())) % (H * 1.4) + H * 1.4) % (H * 1.4) - H * .2; hg.lineWidth = (3 + r() * 6) * z; hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x, y + L); hg.stroke(); } hg.restore(); };
  const qmarks = (lt, pts) => () => { const z = W / 1080; pts.forEach(([x, y], i) => { const a = clamp((lt - i * .2) * 4); if (a <= 0) return; hg.save(); hg.translate(W * x, H * (y - Math.sin(lt * 3 + i) * .006)); hg.scale(z * eBack(a), z * eBack(a)); hg.font = 'bold 110px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineWidth = 20; hg.strokeStyle = '#000'; hg.lineJoin = 'round'; hg.strokeText('?', 0, 0); hg.fillStyle = '#fff'; hg.fillText('?', 0, 0); hg.restore(); }); };
  const waves = (lt, cx = .5, cy = .75) => () => { const z = W / 1080; hg.save(); for (let i = 0; i < 4; i++) { const k = (lt * .8 + i / 4) % 1; hg.globalAlpha = Math.sin(k * PI) * .8; hg.strokeStyle = '#d8c8ff'; hg.lineWidth = 12 * z; hg.beginPath(); hg.ellipse(W * cx, H * (cy - k * .3), W * (.12 + k * .3), H * (.02 + k * .05), 0, PI * 1.1, PI * 1.9); hg.stroke(); } hg.restore(); };

  // =================== captions ===================
  const CAPS = [
    [0, 2.55, 'IN THIS TOWN, NOBODY HAS EVER SEEN THE *GROUND*.'], [2.6, 4.35, 'WE LIVE ON *FLOATING ISLANDS*.'], [4.4, 6.1, 'ABOVE A SEA OF *CLOUDS*.'], [6.15, 8.2, 'RULE ONE: NEVER GO *BELOW* THE CLOUDS.'],
    [8.25, 10.0, 'NOBODY KNOWS WHAT\'S *DOWN THERE*.'], [10.05, 11.75, 'AND I\'M SCARED OF *HEIGHTS*.'], [11.8, 13.3, 'IN A *SKY TOWN*.'], [13.35, 15.0, 'THIS IS *PUFF*.'],
    [15.05, 16.8, 'MY BEST FRIEND IS A *CLOUD*.'], [16.85, 18.55, 'WHEN HE\'S HAPPY... *RAINBOWS*.'], [18.6, 20.3, 'WHEN HE\'S SCARED... *RAIN*.'], [20.35, 22.25, 'LAST WEEK, THE TOWN STARTED *SINKING*.'],
    [22.3, 24.1, 'A LITTLE LOWER *EVERY DAY*.'], [24.15, 25.9, 'MR. BAXTER TRIED *BALLOONS*.'], [25.95, 27.4, 'IT DID *NOT* WORK.'], [27.45, 29.3, 'THEN THE CLOUDS STARTED TO *RUMBLE*.'],
    [29.35, 31.0, 'PUFF *HEARD* SOMETHING.'], [31.05, 32.75, 'LIKE SOMEBODY WAS *CALLING* HIM.'], [32.8, 34.3, 'THEN HE *JUMPED*.'], [34.35, 35.8, '"*PUFF, NO!*"'],
    [35.85, 37.5, 'I\'M SCARED OF *HEIGHTS*.'], [37.55, 39.1, 'I *JUMPED* ANYWAY.'], [39.15, 40.75, 'I *CAUGHT* HIM!'], [40.8, 42.4, 'WE FELL THROUGH THE *CLOUDS*...'],
    [42.45, 44.35, 'AND I SAW THE *GROUND*.'], [44.4, 46.1, 'THE FIRST KID *EVER*.'], [46.15, 48.0, 'THEN THE CLOUDS *OPENED THEIR EYES*.'], [48.05, 50.1, '"GIVE HIM... *BACK*."'],
  ];
  const DURATION = 52.6;
  const SEGMENTS = [0, 2.6, 6.15, 10.05, 13.35, 16.85, 20.35, 24.15, 27.45, 31.05, 34.35, 37.55, 40.8, 42.45, 46.15, 48.05, 50.15, 52.6];

  const J = V(0, 40, 25.2); // jump point at the front edge of HOME
  const HOUSE = V(-12, 40, 4); // the boy's house
  const BAXH = V(13, 40, 3);

  function frame(t) {
    for (const o of mine) o.visible = false; mode = 'day'; mk = null; sunDir = V(70, 120, 90); CL = 0; DARK = 0; balN = 0; for (const b of BR) b.bounce = 0;
    for (const p of people) p.rotation.order = 'YXZ'; boy.userData.baseScale = 1;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .16; gold.intensity = 0; fx.intensity = 0; fx.color.set('#ffffff');
    const bb = (u, d = 0, s = 0, h = 0) => bpt(BB, u).add(bdir(BB).multiplyScalar(d)).add(bside(BB).multiplyScalar(s)).add(V(0, h, 0));
    const bry = Math.atan2(bdir(BB).x, bdir(BB).z);

    if (t < 2.6) { // A1 frame 0: the boy frozen on a swaying rope bridge high above the cloud sea, Puff on his helmet raining
      const lt = t; BB.bounce = Math.sin(t * 5) * .35; world(t); const p = bb(.5);
      stand(boy, p.x, p.y + .12, p.z, bry - 1.25, { expr: 'shock', pitch: .12, yaw: -.15, bob: Math.sin(t * 30) * .03 }, { arms: [[-.4, 0, -.9 + Math.sin(t * 25) * .04], [-.4, 0, .9]], legs: [[.15, 0, -.1], [-.1, 0, .1]] });
      puff(t, helmTop(boy).add(V(0, .55, 0)), { face: { eye: 'shock', mouth: 'wob', sweat: 1 }, rain: 1, rainL: 1.0, roll: Math.sin(t * 6) * .1 });
      const c = lerpV(bb(.5, 2.6, -8.4, 5.5), bb(.5, 4.2, -11.5, 6.8), eIO(lin(0, 2.6, lt))); cam(c, bb(.5, 0, 0, 3.9 - lt * .2), 50); keyFrom(-4, 4, 6, 1.3, '#fff3dc'); rim(V(-80, 60, -120), p, 1.6, '#d8f0ff');
      extra = tag('HELP...', lin(1.3, 1.5, lt), .2, '#ffffff', 90, .72, .08);
    } else if (t < 4.4) { // A2 wide establishing: floating islands, bridges, balloons, balloon buses
      const lt = t - 2.6; world(t); crowdOn(t);
      cam(V(-62 + lt * 6, 78 - lt * 1.5, 118 - lt * 3), V(8, 46, -60), 58); keyFrom(-6, 6, 8, 1.1, '#fff3dc'); rim(V(-80, 80, -200), V(0, 40, -60), 1.5, '#d8f0ff');
    } else if (t < 6.15) { // A3 over the edge: down to the sea of clouds
      const lt = t - 4.4, k = eIO(lin(0, 1.75, lt)); world(t); crowdOn(t); busAt(2, 26, 16 + Math.sin(t), 92, 1.2);
      cam(V(14 - k * 4, 10 + k * 3, 96 - k * 6), V(0, 38 + k * 2, 0), 58); keyFrom(-4, 6, 6, 1.1, '#fff3dc'); rim(V(-80, 80, -200), V(0, 10, 60), 1.4, '#d8f0ff');
    } else if (t < 8.25) { // A4 the rule sign; the mayor points at it
      const lt = t - 6.15; world(t); stand(crowd[4], -1.2, 40, 22.0, -.25, { expr: 'determined', pitch: .05, yaw: -.3 }, { arms: [null, [-2.4, 0, -.7 - Math.sin(lt * 9) * .08]] });
      cam(V(-3.2, 43.6, 39.5 - lt * .6), V(-5.0, 44.2, 22), 48); keyFrom(-5, 4, 6, 1.2, '#fff3dc'); rim(V(-60, 60, -100), V(-5, 44, 22), 1.6, '#d8f0ff');
    } else if (t < 10.05) { // A5 kids peek over the edge: what's down there?
      const lt = t - 8.25; world(t); [[crowd[1], -3.6, .12], [crowd[6], 0, 0], [crowd[3], 3.6, -.12]].forEach(([c, x, ry], i) => prone(c, x, 40, 21.6, ry, { expr: i === 1 ? 'shock' : 'worried', pitch: -.75, yaw: Math.sin(t * 2 + i) * .12 }, { arms: [[-1.55, 0, .25], [-1.55, 0, -.25]] }));
      cam(V(.3, 35.2, 33.0), V(0, 40.2, 26.5), 50); keyFrom(0, -3, 6, 1.4, '#fff3dc'); rim(V(0, 80, -40), V(0, 40, 24), 1.4, '#d8f0ff'); extra = qmarks(lt - .5, [[.24, .17], [.5, .13], [.76, .17]]);
    } else if (t < 11.8) { // B1 the boy crawls across the bridge, five safety ropes
      const lt = t - 10.05; BB.bounce = Math.sin(t * 3) * .12; world(t); const u = .36 + lt * .015, p = bb(u); crawl(boy, p.x, p.y + .12, p.z, bry, t, { expr: 'worried', speed: 3, hp: -.25 });
      const hr = boy.localToWorld(V(0, 2.3, .7)); for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1; SAFE.line(hr, bb(u - .03 - i * .025, 0, s * 1.75, 1.6), { n: 6, sag: .5, r: .07 }); }
      puff(t, boy.userData.torso.localToWorld(V(0, 1.6, -.4)).add(V(0, 1.2, 0)), { s: .85, face: { eye: 'open', mouth: 'w', look: [0, .3] }, arms: 'up' });
      cam(bb(u + .3, 0, -.6, 2.6 + lt * .1), bb(u, 4.2, 0, 1.9), 44); keyFrom(-4, 4, 6, 1.3, '#fff3dc'); rim(V(-80, 60, -120), p, 1.6, '#d8f0ff');
    } else if (t < 13.35) { // B2 in a sky town: Grandma strolls past with her tea
      const lt = t - 11.8; BB.bounce = Math.abs(Math.sin(t * 6)) * .25; world(t); const u = .41, p = bb(u); crawl(boy, p.x, p.y + .12, p.z, bry, t, { expr: lt > .5 ? 'shock' : 'worried', speed: 2, hp: lt > .5 ? .3 : 0, yaw: lt > .5 ? .3 : 0 });
      const hr = boy.localToWorld(V(0, 2.3, .7)); for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1; SAFE.line(hr, bb(u - .03 - i * .025, 0, s * 1.75, 1.6), { n: 6, sag: .5, r: .07 }); }
      const gu = mix(.62, .3, lt / 1.55), gp = bb(gu, 0, .5); stand(gran, gp.x, gp.y + .12, gp.z, bry + PI, { expr: 'happy', walk: t * 9, walkAmp: .6, pitch: .1 }, { arms: [[Math.sin(t * 9) * .5, 0, 0], [-1.3, 0, -.25]] });
      cam(bb(.44, -1.0, -15, 4.0), bb(.45, 0, 0, 2.4), 50); keyFrom(-4, 4, 6, 1.3, '#fff3dc'); rim(V(-80, 60, -120), p, 1.6, '#d8f0ff'); extra = tag('*sip*', lin(.4, .55, lt), .12, '#ffffff', 80, .7, .06);
    } else if (t < 15.05) { // B3 this is Puff (on top of the helmet, waving), in front of the boy's house
      const lt = t - 13.35; world(t); const bp = V(HOUSE.x + 1.5, 40, HOUSE.z + 9.5); stand(boy, bp.x, 40, bp.z, -.15, { expr: 'happy', pitch: -.25 }); const pp = helmTop(boy).add(V(0, .65, 0));
      puff(t, pp, { face: { eye: lt > .25 ? 'happy' : 'open', mouth: 'grin', blush: .6 }, arms: 'wave', squash: Math.max(0, Math.sin(lt * 8)) * .06 * (lt < .8 ? 1 : 0) });
      cam(V(pp.x + .7, pp.y - .25, pp.z + 4.6 - lt * .25), V(pp.x, pp.y - .5, pp.z), 44); keyFrom(-3, 3, 5, 1.4, '#fff3dc'); rim(V(-40, 60, -80), pp, 2.0, '#d8f0ff'); extra = tag('PUFF', lin(.15, .35, lt), .14, '#ffe14a', 140);
    } else if (t < 16.85) { // B4 my best friend is a cloud (hug)
      const lt = t - 15.05; world(t); const bp = V(HOUSE.x + 1.5, 40, HOUSE.z + 9.5); stand(boy, bp.x, 40, bp.z, -.15, { expr: 'laugh', pitch: .12, roll: .1 }, { arms: [[-1.25, 0, .55], [-1.25, 0, -.55]] });
      const pp = boy.localToWorld(V(-.15, 3.35, 1.7)); puff(t, pp, { s: .95, face: { eye: 'happy', mouth: 'w', blush: 1 }, arms: 'hug', roll: -.25 + Math.sin(t * 5) * .06, yaw: .2 });
      cam(V(bp.x + 1.4, 44.4, bp.z + 8.4 - lt * .3), V(bp.x - .1, 43.6, bp.z), 46); keyFrom(-3, 3, 5, 1.4, '#fff3dc'); rim(V(-40, 60, -80), V(bp.x, 44, bp.z), 2.0, '#d8f0ff'); extra = hearts(lt, 6, .5, .3);
    } else if (t < 18.6) { // B5 happy: rainbows
      const lt = t - 16.85; world(t); SIGN.visible = false; const bp = V(HOUSE.x + 1.5, 40, HOUSE.z + 9.5); stand(boy, bp.x, 40, bp.z, 0, { expr: 'happy', pitch: -.5 }, { arms: [[-.2, 0, -.2], [-.2, 0, .2]] }); [[crowd[1], -3.8, -1.5, .4], [crowd[6], 4.2, -1.2, -.4]].forEach(([c, x, z, ry]) => stand(c, bp.x + x, 40, bp.z + z, ry, { expr: 'shock', pitch: -.45 }));
      const pp = V(bp.x, 47.2 + Math.sin(t * 3) * .2, bp.z); puff(t, pp, { s: 1.2, face: { eye: 'happy', mouth: 'grin', blush: .8 }, arms: 'up' });
      RBOW.visible = true; RBOW.position.set(pp.x + 3.2, pp.y - .2, pp.z - .4); RBOW.scale.setScalar(eBack(lin(.15, .6, lt)) * 1.5); RBOW.rotation.set(0, 0, 0);
      sparks.visible = true; sparks.material.opacity = .5; updParticles(sparks, s => { const a = s[0] * PI, r = 4.8 + (s[1] - .5) * 1.5; return [pp.x + 3.2 - Math.cos(a) * r, pp.y - .2 + Math.sin(a) * r, pp.z - .3 + (s[2] - .5)]; });
      cam(V(bp.x + 1.0, 41.8, bp.z + 17), V(bp.x + 1.4, 46.2, bp.z), 52); keyFrom(-3, 3, 5, 1.3, '#fff3dc'); rim(V(-40, 60, -80), pp, 2.0, '#d8f0ff'); bloomS = .4;
    } else if (t < 20.35) { // B6 scared: rain (a balloon pops)
      const lt = t - 18.6; world(t); const bp = V(HOUSE.x + 1.5, 40, HOUSE.z + 9.5); const pop = lt > .35; stand(boy, bp.x, 40, bp.z, -.1, { expr: pop ? (lt > .8 ? 'worried' : 'shock') : 'smile', pitch: pop ? -.05 : -.3 }, { arms: [[0, 0, -.1], [0, 0, .1]] });
      const pp = helmTop(boy).add(V(0, 1.6, 0)); puff(t, pp, { s: 1.05, face: pop ? { eye: 'shock', mouth: 'wob', sweat: 1 } : { eye: 'open', mouth: 'w' }, rain: pop, rainL: 3.5, squash: pop ? -.12 * Math.exp(-(lt - .35) * 6) : 0 });
      if (!pop) balloon(null, V(pp.x + 1.9, pp.y + .4, pp.z + .3), 0, .8, false); else { sparks.visible = lt < .6; sparks.material.opacity = 1 - (lt - .35) * 4; updParticles(sparks, (s, i) => i > 50 ? [0, -999, 0] : [pp.x + 1.9 + (s[0] - .5) * 4 * (lt - .3), pp.y + .4 + (s[1] - .5) * 4 * (lt - .3), pp.z + .3 + (s[2] - .5)]); }
      cam(V(bp.x + .6, 44.6, bp.z + 9.2 - lt * .3), V(bp.x + .2, 45.8, bp.z), 48); keyFrom(-3, 3, 5, 1.3, '#fff3dc'); rim(V(-40, 60, -80), pp, 1.8, '#d8f0ff'); extra = both(tag('POP!', lin(.35, .5, lt) * (lt < 1.0 ? 1 : 0), .2, '#ff5a5a', 150, .72, .1), lt > 1.0 ? tag('...', 1, .3, '#ffffff', 110, .3, 0) : null);
    } else if (t < 22.3) { // C1 the town started sinking (THUD)
      const lt = t - 20.35, D = .55, hit = lt > D, k = hit ? Math.exp(-(lt - D) * 5) : 0; CL = hit ? 5 : 0; world(t);
      [[crowd[0], -6, 14, .3], [crowd[2], 5, 12, -.3], [crowd[5], -12, 16, .6], [crowd[8], 9, 17, -.5], [boy, 1, 18, 0]].forEach(([c, x, z, ry], i) => stand(c, x, 40 + (hit ? Math.max(0, Math.sin((lt - D) * 9)) * .8 * k : 0), z, ry, { expr: hit ? 'shock' : 'neutral', armsOut: hit ? .6 : 0, pitch: hit ? -.2 : 0 }));
      cam(V(14, 50 - (hit ? 0 : 0), 62), V(0, 34, 0), 56); keyFrom(-6, 6, 8, 1.1, '#fff3dc'); rim(V(-80, 80, -200), V(0, 40, 0), 1.5, '#d8f0ff'); shk = hit ? .7 * k : 0; extra = tag('THUD!', lin(D, D + .14, lt) * (lt < 1.5 ? 1 : 0), .2, '#ffffff', 150, .5, -.06);
    } else if (t < 24.15) { // C2 a little lower every day: the cloud sea swallows the rock under the island
      const lt = t - 22.3, st = Math.min(3, Math.floor(lt / .45)), ph = lt - st * .45, k = eOut(clamp(ph / .25)); CL = mix([5, 11, 17, 23][Math.max(0, st - 1)] ?? 5, [5, 11, 17, 23][st], k); world(t);
      cam(V(52, 36, 64), V(0, 26, 0), 56); keyFrom(-6, 6, 8, 1.1, '#fff3dc'); rim(V(-80, 80, -200), V(0, 30, 0), 1.5, '#d8f0ff'); shk = ph < .2 ? .25 : 0; extra = tag(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'TODAY'][st], eOut(clamp(ph * 6)), .15, st === 3 ? '#ff6a5a' : '#ffe14a', 110, .5, -.04);
    } else if (t < 25.95) { // C3 Mr. Baxter tried balloons
      const lt = t - 24.15; CL = 23; world(t); stand(bax, BAXH.x - .5, 40, BAXH.z + 8.5, -.1, { expr: 'happy', pitch: -.15 }, { arms: [[0, 0, -.2], [-2.8, 0, .2]] });
      const hp = bax.userData.armR.localToWorld(V(0, -1.9, 0)); cluster(hp, 26, 7, t, { h: 6, sp: 2.6, s: .9 }); for (let i = 0; i < 6; i++) { const a = V(BAXH.x - 5 + i * 2, 49.5 + (i % 2) * .6, BAXH.z - 1); cluster(a, 7, 20 + i, t, { h: 5, sp: 1.6, s: .85 }); }
      cam(V(BAXH.x + .5, 44.5, BAXH.z + 26 - lt * .8), V(BAXH.x - .3, 48.5, BAXH.z), 54); keyFrom(-4, 4, 6, 1.3, '#fff3dc'); rim(V(-40, 60, -80), V(BAXH.x, 46, BAXH.z), 1.8, '#d8f0ff'); extra = tag('100 BALLOONS', lin(.3, .5, lt), .14, '#ffe14a', 90, .5, -.04);
    } else if (t < 27.45) { // C4 it did not work: Baxter floats away, the house stays
      const lt = t - 25.95, k = eIn(lin(.05, 1.5, lt)) * .6 + lin(.05, 1.5, lt) * .4; CL = 23; world(t); for (let i = 0; i < 6; i++) { const a = V(BAXH.x - 5 + i * 2, 49.5 + (i % 2) * .6, BAXH.z - 1); cluster(a, 7, 20 + i, t, { h: 5, sp: 1.6, s: .85 }); }
      const y = 40 + k * 15; fly(bax, V(BAXH.x - .5, y + 3.5, BAXH.z + 8.5), [Math.sin(t * 2) * .08, -.1, Math.sin(t * 2.3) * .1], { expr: lt > .5 ? 'happy' : 'shock', wave: t * 9, walk: t * 3, walkAmp: .3, pitch: .3 }, { arms: [[0, 0, -.3], [-2.9, 0, .15]], s: 1.22 });
      const hp = bax.userData.armR.localToWorld(V(0, -1.9, 0)); cluster(hp, 26, 7, t, { h: 6, sp: 2.6, s: .9 }); if (lt > .5) bax.userData.armL.rotation.set(-2.7, 0, -.3 - Math.sin(t * 12) * .3);
      cam(V(BAXH.x + .5, 44 + k * 7, BAXH.z + 25), V(BAXH.x - .3, 47 + k * 11, BAXH.z), 56); keyFrom(-4, 4, 6, 1.3, '#fff3dc'); rim(V(-40, 60, -80), V(BAXH.x, 46, BAXH.z), 1.8, '#d8f0ff'); extra = tag('BYE!', lin(.7, .85, lt), .16, '#ffffff', 110, .72, .1);
    } else if (t < 29.35) { // C5 the clouds rumble (dark, flickering), people look down
      const lt = t - 27.45; mode = 'day'; mk = ['dark', sm(0, .5, lt)]; CL = 23; DARK = sm(0, .5, lt) * (.85 + .15 * Math.sin(t * 23)); world(t, { decor: true });
      [[crowd[0], -10, .3], [crowd[2], -7, .1], [crowd[5], 7, -.1], [crowd[8], 10, -.3]].forEach(([c, x, ry], i) => stand(c, x, 40, 21.0, ry, { expr: 'worried', pitch: .5, bob: Math.sin(t * 30 + i) * .02 }, { arms: [[-.3, 0, -.4], [-.3, 0, .4]] }));
      cam(V(.4, 53, 4), V(0, 22, 70), 58); keyFrom(-4, 4, 6, mix(1.2, .8, DARK), '#fff3dc'); rim(V(0, 30, 100), V(0, 40, 20), 1.4, '#c8b8ff'); shk = .12 + .1 * Math.sin(t * 17); fx.color.set('#c8b0ff'); fx.position.set(-10, CL - 6, 90); fx.intensity = (Math.sin(t * 9) > .6 ? 4000 : 400) * sm(0, .5, lt); extra = tag('RUMBLE', lin(.3, .5, lt), .2, '#c8b8ff', 110, .5, -.04);
    } else if (t < 31.05) { // C6 Puff heard something
      const lt = t - 29.35; mk = ['dark', 1]; mode = 'day'; CL = 23; DARK = .85; world(t); const bp = V(-2.5, 40, 19.5); stand(boy, bp.x, 40, bp.z, .1, { expr: 'worried', pitch: -.2 }); const pp = helmTop(boy).add(V(.1, .6, 0));
      puff(t, pp, { face: { eye: 'shock', mouth: 'o', look: [.3, .9] }, pitch: .25 * sm(.2, .6, lt), yaw: .15 });
      const hp = boy.userData.head.localToWorld(V(0, .75, 0)); cam(V(hp.x + 2.0, hp.y - .3, hp.z + 8.4 - lt * .4), V(hp.x + .2, hp.y - .25, hp.z), 46); keyFrom(-3, 2, 5, 1.2, '#f0e8ff'); rim(V(0, 30, 100), pp, 1.8, '#c8b8ff'); extra = tag('!', lin(.3, .45, lt), .1, '#ffe14a', 160, .68, .1); shk = .03;
    } else if (t < 32.8) { // C7 like somebody was calling him: Puff drifts to the edge, dreamy
      const lt = t - 31.05; mk = ['dark', 1]; CL = 23; DARK = .85; world(t); const k = eIO(lin(0, 1.7, lt)); const pp = V(mix(-1.5, 0, k), mix(46.2, 43.5, k), mix(19.8, 25.6, k)); puff(t, pp, { s: 1.1, face: { eye: 'dream', mouth: 'o', look: [0, .6] }, pitch: .3 });
      stand(boy, -2.5, 40, 18.5, .1, { expr: 'worried', pitch: -.1 }, { arms: [null, [-1.6, 0, -.2]] });
      cam(V(4.4, 44.6, 33), V(-.4, 43.3, 20), 48); keyFrom(-3, 3, 5, 1.0, '#f0e8ff'); rim(V(0, 30, 100), pp, 2.0, '#c8b8ff'); extra = waves(lt, .5, .78); fx.color.set('#c8b0ff'); fx.position.set(0, CL - 4, 60); fx.intensity = 600;
    } else if (t < 34.35) { // D1 then he jumped
      const lt = t - 32.8; mk = ['dark', 1]; CL = 23; DARK = .85; world(t); const k = lin(.25, 1.5, lt); const pp = V(0, 43.5 + Math.sin(k * 2.2) * 2 - k * k * 14, 26 + k * 7); puff(t, pp, { s: 1.1, face: { eye: k > 0 ? 'closed' : 'dream', mouth: k > 0 ? 'grin' : 'o' }, arms: 'up', pitch: k * 1.4 });
      cam(V(4.5, 42.0, 35), V(0, 41.5, 27.5), 50); keyFrom(-3, 3, 5, 1.0, '#f0e8ff'); rim(V(0, 30, 100), pp, 2.0, '#c8b8ff'); extra = tag('BOING!', lin(.2, .35, lt) * (lt < .9 ? 1 : 0), .22, '#ffffff', 110, .4, -.06);
    } else if (t < 35.85) { // D2 "PUFF, NO!" at the edge
      const lt = t - 34.35; mk = ['dark', 1]; CL = 23; DARK = .85; world(t); prone(boy, 0, 40, 21.6, 0, { expr: 'shout', pitch: -.6 }, { arms: [[-2.0, 0, .3], [-1.45 + Math.sin(t * 20) * .1, 0, -.1]] });
      cam(V(.6, 35.4, 33.4), V(0, 40.4, 26.5), 48); keyFrom(0, -3, 6, 1.3, '#f0e8ff'); rim(V(0, 80, -40), V(0, 40, 24), 1.6, '#c8b8ff'); shk = .05;
    } else if (t < 37.55) { // D3 I'm scared of heights (close, terrified, still clipped to a post)
      const lt = t - 35.85; mk = ['dark', 1]; CL = 23; DARK = .85; world(t); stand(boy, 0, 40, J.z - 1.0, 0, { expr: lt > .9 ? 'brace' : 'worried', pitch: .32, roll: Math.sin(t * 28) * .03, bob: Math.sin(t * 30) * .02 }, { arms: [[-.35, 0, -.35 + Math.sin(t * 25) * .04], [-.35, 0, .35]], legs: [[.08, 0, -.05], [-.08, 0, .05]] });
      const hr = boy.localToWorld(V(0, 2.3, -.6)); SAFE.line(hr, V(4.2, 41.4, 18.8), { n: 6, sag: .4, r: .08 });
      const hp = boy.userData.head.localToWorld(V(0, .75, 0)); cam(V(hp.x + .7, hp.y - .7, hp.z + 6.6 - lt * .5), V(hp.x, hp.y - .55, hp.z), 46); keyFrom(-2, 1, 5, 1.3, '#f0e8ff'); rim(V(0, 80, -40), hp, 1.6, '#c8b8ff'); shk = .03;
    } else if (t < 39.15) { // D4 I jumped anyway (unclip, leap: low hero angle)
      const lt = t - 37.55; mk = ['dark', 1]; CL = 23; DARK = .85; world(t); const k = lin(.35, 1.55, lt), ks = k * .55 + eIn(k) * .45;
      if (lt < .35) stand(boy, 0, 40, J.z - 1.2, 0, { expr: 'determined', pitch: .2 }, { arms: [[-.6, 0, -.3], [-.6, 0, .3]], legs: [[-.5, 0, 0], [.3, 0, 0]] });
      else fly(boy, V(0, 43.2 + Math.sin(k * 2.5) * 2.4 - ks * 6, J.z + 1 + k * 8), [mix(.3, 1.3, k), 0, Math.sin(t * 3) * .05], { expr: 'shout', pitch: -.3 }, { arms: [[-2.9, 0, .25], [-2.9, 0, -.25]], legs: [[.6, 0, 0], [-.3, 0, 0]] });
      if (lt < .35) SAFE.line(boy.localToWorld(V(0, 2.3, -.6)), V(4.2, 41.4, 18.8), { n: 6, sag: .4, r: .08 }); else { const e = lt - .35; SAFE.line(V(4.2, 41.4, 18.8), V(4.2 - e * 4, 41.4 - e * 2 - e * e * 5, 18.8 + e * 5), { n: 6, wave: .5, ph: t * 9, r: .08 }); }
      cam(V(-2.5, 34.2, 39), V(0, 42.4, 28), 58, -.12); keyFrom(0, -4, 6, 1.4, '#f0e8ff'); rim(V(0, 80, -40), V(0, 42, 28), 1.8, '#c8b8ff'); extra = tag('CLICK', lin(.15, .28, lt) * (lt < .7 ? 1 : 0), .25, '#ffffff', 100, .3, -.06); bloomS = .35;
    } else if (t < 40.8) { // D5 I caught him! (free fall together above the clouds)
      const lt = t - 39.15; mk = ['dark', 1]; CL = 23; DARK = .85; world(t); const y = CL + 13 - lt * 2.5, c = V(0, y, 46);
      fly(boy, c, [-1.4, 0, Math.sin(t * 2) * .12], { expr: lt > .5 ? 'laugh' : 'shock', pitch: -.2 }, { arms: [[-1.3, 0, .6], [-1.3, 0, -.6]], legs: [[.4 + Math.sin(t * 9) * .2, 0, .1], [-.2 - Math.sin(t * 9) * .2, 0, -.1]] });
      const pp = boy.localToWorld(V(0, 2.5, 1.45)); puff(t, pp, { face: { eye: lt > .5 ? 'happy' : 'shock', mouth: lt > .5 ? 'grin' : 'o', blush: .6 }, arms: 'hug', pitch: -.9 });
      cam(V(1.0, y + 8.5, 50.5), V(0, y + .5, 44.4), 50); keyFrom(-3, 2, 6, 1.3, '#f0e8ff'); rim(V(0, 80, -40), c, 1.8, '#c8b8ff'); extra = speed(lt); shk = .05;
    } else if (t < 42.45) { // D6 through the clouds (white-out)
      const lt = t - 40.8, k = lt / 1.65; mk = ['cloud', sm(.25, .55, k) * (1 - sm(.75, 1, k))]; CL = 23; DARK = .6 * (1 - k); world(t, { decor: false }); const y = mix(CL + 9, CL - 14, k), c = V(0, y, 46);
      fly(boy, c, [-1.3, .3 + lt, .2], { expr: 'shock', pitch: -.7 }, { arms: [[-1.3, 0, .6], [-1.3, 0, -.6]], legs: [[.3, 0, .1], [-.3, 0, -.1]] }); const pp = boy.localToWorld(V(0, 3.0, 1.55)); puff(t, pp, { face: { eye: 'shock', mouth: 'o' }, arms: 'hug', pitch: -.9 });
      if (k > .55) { UNDER.visible = true; UNDER.position.y = CL; GROUND.visible = true; mode = 'under'; mk = ['cloud', 1 - sm(.6, .95, k)]; }
      cam(V(.6, y - 3.5, 52), V(0, y + .8, 46), 56); keyFrom(-3, -2, 6, 1.3, '#ffffff'); rim(V(0, 80, -40), c, 1.4, '#ffffff'); extra = speed(lt, 1.3); flash = .55 * Math.sin(clamp((k - .3) / .5) * PI); shk = .08;
    } else if (t < 46.15) { // E1/E2 below the clouds: the ground
      mode = 'under'; UNDER.visible = true; GROUND.visible = true; SHAFTS.visible = true; CL = 23; UNDER.position.y = CL;
      if (t < 44.4) { const lt = t - 42.45, y = -14 - lt * 1.5, c = V(0, y, 46); fly(boy, c, [1.45, PI, Math.sin(t * 1.5) * .1], { expr: 'shock', pitch: .4 }, { arms: [[-1.3, 0, .6], [-1.3, 0, -.6]], legs: [[.5, 0, .2], [-.1, 0, -.2]] });
        const pp = boy.localToWorld(V(0, 3.0, 1.55)); puff(t, pp, { face: { eye: 'open', mouth: 'o', look: [0, 1] }, arms: 'hug', pitch: 1.2 }); rainVol(t, V(0, y - 140, -40), 120, 160, 220, 90);
        cam(V(2.4, y + 5.6 - lt * .3, 56 + lt * .5), V(0, GY + 60, -1100), 60); keyFrom(-3, 6, 4, 1.2, '#f4f0e0'); rim(V(0, -400, -300), c, 1.2, '#b8e8a8'); extra = speed(lt, .6); }
      else { const lt = t - 44.4, y = -17 - lt * 1.5, c = V(0, y, 46); fly(boy, c, [.22, 0, Math.sin(t * 1.5) * .08], { expr: lt > .8 ? 'happy' : 'shock', pitch: .08 }, { arms: [[-1.3, 0, .6], [-1.3, 0, -.6]], legs: [[.5, 0, .2], [-.1, 0, -.2]] });
        const pp = boy.localToWorld(V(0, 2.4, 1.5)); puff(t, pp, { face: { eye: lt > .8 ? 'happy' : 'open', mouth: lt > .8 ? 'w' : 'o', look: [0, 1] }, arms: 'hug', pitch: .5 }); const hp = boy.userData.head.localToWorld(V(0, .75, .2));
        cam(V(hp.x + 1.0, hp.y - 1.5, hp.z + 6.6 - lt * .4), V(hp.x, hp.y - .75, hp.z), 48); keyFrom(0, -6, -2, 1.5, '#e8f4d8'); rim(V(0, 60, 200), hp, 1.2, '#ffffff'); rainVol(t, V(hp.x, hp.y - 40, hp.z - 30), 40, 60, 160, 60); extra = speed(lt, .5); }
    } else { // E3-E5: the clouds open their eyes; "Give him... back."; the giant cloud hand
      mode = 'under'; UNDER.visible = true; GROUND.visible = true; SHAFTS.visible = true; CL = 23; UNDER.position.y = CL; const UY = CL - 6; const ec = V(0, UY - 21, -12), eyeLook = V(0, -40, 90);
      if (t < 48.05) { const lt = t - 46.15, y = -24 - lt * 1.2, c = V(0, y, 46); fly(boy, c, [-1.0, PI, .1], { expr: 'shock', pitch: -.6 }, { arms: [[-1.3, 0, .6], [-1.3, 0, -.6]] }); const pp = boy.localToWorld(V(0, 3.0, 1.55)); puff(t, pp, { face: { eye: 'shock', mouth: 'o', look: [0, -1] }, arms: 'hug', pitch: .8 });
        eyes(eOut(lin(.3, 1.2, lt)), ec, eyeLook, 48, 25, .5); cam(V(2, y - 9, 98), V(0, UY - 30, -12), 60); keyFrom(0, -6, 4, 1.2, '#e8f0ff'); rim(V(0, -200, 200), c, 1.2, '#ffffff'); shk = lt > .3 ? .06 : 0; rainVol(t, V(0, y - 20, 30), 50, 60, 200, 60); }
      else if (t < 50.15) { const lt = t - 48.05, y = -26 - lt * 1.0, c = V(0, y, 46); fly(boy, c, [-1.0, PI, .1], { expr: 'shout', pitch: -.7 }, { arms: [[-1.3, 0, .6], [-1.3, 0, -.6]] }); const pp = boy.localToWorld(V(0, 3.0, 1.55)); puff(t, pp, { face: { eye: 'shock', mouth: 'wob', look: [0, -1], sweat: 1 }, arms: 'hug', pitch: .8 });
        eyes(1, ec, eyeLook, 48, 25, .55 + .1 * Math.sin(lt * 4)); const k = eOut(lin(.2, 2.0, lt)); hand(V(0, mix(UY - 4, UY - 22, k), mix(-6, 24, k)), [mix(-.2, -.95, k), 0, 0], .1, 1.0);
        cam(V(1.5, y - 9, 98), V(0, UY - 30, -6), 62); keyFrom(0, -6, 4, 1.2, '#e8f0ff'); rim(V(0, -200, 200), c, 1.2, '#ffffff'); shk = .1; rainVol(t, V(0, y - 20, 30), 50, 60, 200, 60); }
      else { const lt = t - 50.15, y = -27 - lt * .8, c = V(0, y, 46); fly(boy, c, [1.1, 0, .1], { expr: 'shout', pitch: -.7 }, { arms: [[-1.3, 0, .6], [-1.3, 0, -.6]] }); const pp = boy.localToWorld(V(0, 3.0, 1.55)); puff(t, pp, { face: { eye: 'squeeze', mouth: 'shout', sweat: 1 }, arms: 'hug', pitch: .8 });
        eyes(1, ec, eyeLook, 54, 33, .6); const k = eIO(lin(0, 1.6, lt)); const hp0 = boy.userData.head.localToWorld(V(0, .75, 0)); hand(hp0.clone().add(V(0, mix(14, 9, k), mix(-10, -7, k))), [mix(-.4, -.15, k), 0, 0], mix(.1, .9, sm(.6, 2.0, lt)), .6);
        const hp = boy.userData.head.localToWorld(V(0, .75, 0)); cam(V(hp.x + 1.3, hp.y - 5.2, hp.z + 4.6), V(hp.x, hp.y + 2.6, hp.z - 3.2), 60); keyFrom(0, -6, 4, mix(1.3, .8, k), '#e8f0ff'); rim(V(0, -200, 200), c, 1.2, '#ffffff'); shk = .12; rainVol(t, V(0, y - 20, 30), 50, 60, 200, 60);
        extra = both(tag('AAAH!', lin(.1, .25, lt), .2, '#ffffff', 140, .5, -.06), badge(lin(.95, 1.25, lt))); fade = sm(2.05, 2.45, lt) * .5; }
    }
    ROPES.flush(); STR.flush(); SAFE.flush(); BAL.visible = balN > 0; BAL.count = balN; BAL.instanceMatrix.needsUpdate = true; if (BAL.instanceColor) BAL.instanceColor.needsUpdate = true;
    return { env: 0, post, flash, fade, extra, shk, bloomS };
  }
  // townsfolk on HOME, the bridges and I1 for wide shots
  function crowdOn(t) { const P = [[0, -8, 12, .3], [2, 6, 14, -.4], [5, -15, 8, .8], [7, 10, 18, -.2], [9, -3, -4, 2.8], [11, 18, 6, -1.2]]; P.forEach(([i, x, z, ry]) => stand(crowd[i], x, 40, z, ry, { expr: 'happy', walk: t * 6 + i, walkAmp: .4 }));
    const b = BR[1]; [.3, .62].forEach((u, i) => { const p = bpt(b, u), d = bdir(b); stand(crowd[i ? 10 : 3], p.x, p.y + .12, p.z, Math.atan2(d.x, d.z) + (i ? PI : 0), { expr: 'happy', walk: t * 8 + i, walkAmp: .6 }); }); }
  return { CAPS, DURATION, SEGMENTS, frame };
}
