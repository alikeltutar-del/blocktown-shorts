// Story: In This Town, Nobody Has Ever Seen the Ground (Part 2/3)
// The giant cloud hand closes... and it's SOFT. The whole sea of clouds is Puff's mother, Mama Cloud, holding the town up on her back.
// A storm blew baby Puff up onto the boy's chimney 7 years ago; she has cried ever since (the rain below), and the sadder she gets, the
// heavier she gets: that's why the town is sinking. Grandma comes down in a balloon chair with her tea. Puff made the boy brave, so he does
// the bravest thing: he gives Puff back. Mama glows and lifts the whole town up; everybody cheers... except him. Without him Puff starts to
// rain, now BOTH are sad, and the town drops a mile in one second. PART 3 SOON.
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
  function badge(a, label = 'PART 3 SOON') { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4)); hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .82); hg.scale(z * s, z * s); hg.rotate(-.04); hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-290, -66, 580, 132, 30); hg.fill(); hg.stroke(); hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText(label, 0, 6); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  const hearts = (lt, n = 6, cx = .5, cy = .36) => () => { const z = W / 1080; for (let i = 0; i < n; i++) { const k = (lt * .7 + i / n) % 1; hg.save(); hg.globalAlpha = Math.sin(k * PI); hg.translate(W * (cx + Math.sin(i * 2.3) * .26), H * (cy - k * .14)); hg.scale(z * (.6 + (i % 3) * .25), z * (.6 + (i % 3) * .25)); hg.fillStyle = '#ff4f6f'; hg.strokeStyle = '#000'; hg.lineWidth = 7; hg.beginPath(); hg.moveTo(0, 30); hg.bezierCurveTo(-60, -10, -30, -60, 0, -28); hg.bezierCurveTo(30, -60, 60, -10, 0, 30); hg.fill(); hg.stroke(); hg.restore(); } };
  const speed = (lt, k = 1, dir = -1) => () => { const z = W / 1080, r = rng(7); hg.save(); hg.strokeStyle = 'rgba(255,255,255,.55)'; hg.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = r() * W, L = (120 + r() * 260) * z * k, y = ((r() * H * 1.4 + dir * lt * 2600 * z * (1 + r())) % (H * 1.4) + H * 1.4) % (H * 1.4) - H * .2; hg.lineWidth = (3 + r() * 6) * z; hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x, y + L); hg.stroke(); } hg.restore(); };
  const qmarks = (lt, pts) => () => { const z = W / 1080; pts.forEach(([x, y], i) => { const a = clamp((lt - i * .2) * 4); if (a <= 0) return; hg.save(); hg.translate(W * x, H * (y - Math.sin(lt * 3 + i) * .006)); hg.scale(z * eBack(a), z * eBack(a)); hg.font = 'bold 110px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineWidth = 20; hg.strokeStyle = '#000'; hg.lineJoin = 'round'; hg.strokeText('?', 0, 0); hg.fillStyle = '#fff'; hg.fillText('?', 0, 0); hg.restore(); }); };
  const waves = (lt, cx = .5, cy = .75) => () => { const z = W / 1080; hg.save(); for (let i = 0; i < 4; i++) { const k = (lt * .8 + i / 4) % 1; hg.globalAlpha = Math.sin(k * PI) * .8; hg.strokeStyle = '#d8c8ff'; hg.lineWidth = 12 * z; hg.beginPath(); hg.ellipse(W * cx, H * (cy - k * .3), W * (.12 + k * .3), H * (.02 + k * .05), 0, PI * 1.1, PI * 1.9); hg.stroke(); } hg.restore(); };


  // =================== PART 2: Mama Cloud's face, her soft palm, Grandma's balloon chair, tears ===================
  const mEye = (open, ang, mood = '') => { const k = 'M' + open.toFixed(1) + '|' + ang + '|' + mood; if (cache[k]) return cache[k];
    const c = canvas(512, 512), g = c.getContext('2d'), x = 256, y = 290, rx = 176, ry = 196, ink = '#1a2236'; g.lineCap = g.lineJoin = 'round';
    if (mood === 'happy') { g.strokeStyle = ink; g.lineWidth = 38; g.beginPath(); g.moveTo(x - 160, y + 60); g.quadraticCurveTo(x, y - 150, x + 160, y + 60); g.stroke();
      g.lineWidth = 30; g.beginPath(); g.moveTo(x - 170, 80 + ang * 40); g.quadraticCurveTo(x, 40, x + 170, 80 - ang * 40); g.stroke(); return cache[k] = T(c); }
    const ly = y - ry + (1 - open) * ry * 2;
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
    const gr = g.createLinearGradient(0, y - 120, 0, y + 180); gr.addColorStop(0, '#08142e'); gr.addColorStop(.55, '#2a74e0'); gr.addColorStop(1, '#bff0ff'); g.fillStyle = gr; g.beginPath(); g.arc(x, y + 34, 144, 0, 7); g.fill();
    g.fillStyle = '#040816'; g.beginPath(); g.arc(x, y + 34, 64, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 56, y - 30, 54, 0, 7); g.fill(); g.beginPath(); g.arc(x + 62, y + 92, 24, 0, 7); g.fill();
    if (mood === 'wet') { g.fillStyle = 'rgba(140,210,255,.62)'; g.beginPath(); g.ellipse(x, y + ry * .8, rx, ry * .34, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x - 110, y + ry * .55, 220, 9); }
    g.fillStyle = '#d4dae6'; g.fillRect(0, 0, 512, ly); g.restore();
    g.strokeStyle = ink; g.lineWidth = 24; g.save(); g.beginPath(); g.rect(0, ly - 4, 512, 512); g.clip(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); g.restore();
    const hw = rx * Math.sqrt(Math.max(0, 1 - Math.pow((ly - y) / ry, 2))); if (open < .98) { g.beginPath(); g.moveTo(x - hw - 12, ly); g.lineTo(x + hw + 12, ly); g.stroke(); }
    g.lineWidth = 32; g.beginPath(); g.moveTo(x - 180, 64 + ang * 50); g.quadraticCurveTo(x, 34, x + 180, 64 - ang * 50); g.stroke();
    return cache[k] = T(c); };
  const mMouth = k => { const key = 'MM' + k; if (cache[key]) return cache[key]; const c = canvas(512, 256), g = c.getContext('2d'); mouth(g, 256, 96, 2.5, k); return cache[key] = T(c); };
  const MAMA = reg(new THREE.Group()); const ma = {};
  { for (const [x, y, z, w, h, d] of [[0, 0, 0, 100, 50, 36], [-30, 18, -4, 50, 24, 34], [30, 18, -4, 50, 24, 34], [0, -24, 2, 64, 22, 32], [-40, -16, 2, 34, 26, 30], [40, -16, 2, 34, 26, 30],
      [-54, 4, -6, 26, 34, 28], [54, 4, -6, 26, 34, 28], [0, 22, -8, 70, 20, 30], [-22, -30, -2, 30, 16, 26], [22, -30, -2, 30, 16, 26]]) MAMA.add(RB(w, h, d, mamaM, x, y, z, 6));
    ma.eyes = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.position.set(s * 21, 5, 19.6); MAMA.add(m); return m; });
    ma.mouth = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); ma.mouth.position.set(0, -15, 19.6); MAMA.add(ma.mouth);
    ma.blush = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.CircleGeometry(5.5, 24), new THREE.MeshBasicMaterial({ color: '#ff8fb0', transparent: true, opacity: 0, depthWrite: false })); m.scale.y = .55; m.position.set(s * 36, -10, 19.5); MAMA.add(m); return m; }); }
  const FC = V(0, -12, -30);
  // o: {open, ang (+angry / -sad), mood: ''|'wet'|'happy', mouth, blush, s, p, yaw, pitch}
  function mama(t, o = {}) { MAMA.visible = true; MAMA.position.copy(o.p || FC); MAMA.position.y += Math.sin(t * .8) * .5; MAMA.rotation.set(o.pitch ?? .12, o.yaw || 0, 0); MAMA.scale.setScalar(o.s || .8);
    ma.eyes.forEach((e, i) => { const s = i ? 1 : -1; setMap(e.material, mEye(Math.round(clamp(o.open ?? 1) * 10) / 10, Math.round(s * (o.ang ?? 0) * 10) / 10, o.mood || '')); });
    ma.mouth.visible = o.mouth !== 'none'; if (ma.mouth.visible) setMap(ma.mouth.material, mMouth(o.mouth || 'frown')); ma.blush.forEach(b => b.material.opacity = o.blush || 0); MAMA.updateMatrixWorld(true); }
  const eyeW = i => ma.eyes[i].getWorldPosition(V(0, 0, 0));
  const glow = g => { mamaM.emissive.set('#7a8498').lerp(_c.set('#d8a060'), g); mamaM.emissiveIntensity = .3; underM.emissive.set('#7a8496').lerp(_c.set('#d0a070'), g); underM.emissiveIntensity = .35; };
  // soft palm (palm up)
  const PALM = reg(new THREE.Group()); const pa = { f: [] };
  { PALM.add(RB(17, 4.4, 14, mamaM, 0, 0, 0, 1.8)); for (let i = 0; i < 9; i++) { const r = rng(i + 30); PALM.add(RB(5 + r() * 4, 3 + r() * 2, 5 + r() * 3, mamaM, (r() - .5) * 13, -1.6 - r() * 1.6, (r() - .5) * 9, 1.4)); }
    for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-5.7 + i * 3.8, 1, -5.2); PALM.add(f); f.add(RB(3.5, 9 - Math.abs(i - 1.5) * .8, 3.6, mamaM, 0, 4.2, 0, 1.5)); pa.f.push(f); }
    const th = new THREE.Group(); th.position.set(8.2, .6, 1.2); PALM.add(th); th.add(RB(3.6, 7.5, 3.6, mamaM, 0, 3.4, 0, 1.5)); pa.th = th; }
  function palm(pos, ry = 0, curl = 0, s = 1, sq = 0) { PALM.visible = true; PALM.position.copy(pos); PALM.rotation.set(0, ry, 0); PALM.scale.set(s * (1 + sq * .3), s * (1 - sq), s * (1 + sq * .3)); pa.f.forEach((f, i) => f.rotation.set(-.25 + curl * 1.35 + Math.sin(i * 1.7) * .05, 0, (i - 1.5) * .07)); pa.th.rotation.set(0, 0, -.5 + curl * 1.2); }
  // Grandma's balloon chair
  const CHAIR = reg(new THREE.Group()); const CL4 = [[-1.4, -1.3], [1.4, -1.3], [-1.4, 1.3], [1.4, 1.3]];
  { CHAIR.add(RB(3.6, .5, 3.3, woodM, 0, 0, 0, .1)); CHAIR.add(RB(3.6, 3.8, .45, woodM, 0, 2.0, -1.45, .12)); for (const [x, z] of CL4) CHAIR.add(box(.35, 1.9, .35, woodD, x, -1.1, z)); CHAIR.add(RB(3.1, .45, 2.9, mat('#e86aa0', { roughness: .9 }), 0, .45, .1, .18)); CHAIR.add(RB(3.1, 2.4, .3, mat('#e86aa0', { roughness: .9 }), 0, 2.2, -1.2, .14)); }
  function chairAt(t, p, ry, pose = {}, o = {}) { CHAIR.visible = true; CHAIR.position.copy(p); CHAIR.rotation.set(Math.sin(t * 1.3) * .05, ry, Math.sin(t * 1.1) * .06); CHAIR.updateMatrixWorld(true);
    cluster(CHAIR.localToWorld(V(0, 4.2, -1.45)), o.n ?? 22, 12, t, { h: 6, sp: 2.6, s: 1.0 }); for (const [x, z] of CL4) STR.line(CHAIR.localToWorld(V(x, .3, z)), CHAIR.localToWorld(V(0, 4.2, -1.45)), { r: .035 });
    const sp = CHAIR.localToWorld(V(0, -.85, -.15)); stand(gran, sp.x, sp.y, sp.z, ry, { expr: 'happy', sit: true, ...pose }, { arms: [[-.5, 0, .15], o.sip ? [-2.0, 0, -.5] : [-1.3, 0, -.25]], roll: CHAIR.rotation.z, blob: false }); }
  // tears / tear streams
  const TEAR = reg(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: '#a8e0ff', roughness: .1, emissive: '#5ab0e8', emissiveIntensity: .5 })));
  const TD = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(.9, 3.4, .9), new THREE.MeshBasicMaterial({ color: '#5aaef0', transparent: true, opacity: .85, depthWrite: false }), 400)); TD.frustumCulled = false; let tdN = 0;
  function stream(t, p, n = 40, L = 50, w = 2.5, sp = 30) { const r = rng(n + (p.x | 0)); for (let i = 0; i < n && tdN < 400; i++) { const y = -((r() * L + t * sp) % L); _m.compose(V(p.x + (r() - .5) * w, p.y + y, p.z + (r() - .5) * w), _q.identity(), V(1, 1, 1)); TD.setMatrixAt(tdN++, _m); } }

  // =================== captions ===================
  const CAPS = [
    [0, 2.55, 'IN THIS TOWN, NOBODY HAS EVER SEEN THE *GROUND*.'], [2.6, 4.35, 'THEN A GIANT *HAND* GRABBED US.'], [4.4, 5.9, 'IT WAS... *SOFT*.'], [5.95, 7.7, 'THE CLOUDS HAD A *FACE*.'],
    [7.75, 9.4, 'SHE WASN\'T A *MONSTER*.'], [9.45, 11.4, '"HE\'S MY *BABY*."'], [11.45, 13.1, 'PUFF WAS *HER* CLOUD.'], [13.15, 15.0, 'SEVEN YEARS AGO, A *STORM*...'],
    [15.05, 16.6, 'BLEW HIM ONTO MY *CHIMNEY*.'], [16.65, 18.4, 'SHE CRIED *EVERY DAY* SINCE.'], [18.45, 20.0, 'ALL THAT RAIN? HER *TEARS*.'], [20.05, 21.8, 'THE *SADDER* SHE GOT...'],
    [21.85, 23.5, 'THE *HEAVIER* SHE GOT.'], [23.55, 25.3, 'WE WERE SINKING BECAUSE OF *ME*.'], [25.35, 27.0, 'PUFF HID IN MY *HOODIE*.'], [27.05, 28.5, 'AND *RAINED* ON ME.'],
    [28.55, 30.3, 'THEN *GRANDMA* CAME DOWN...'], [30.35, 31.9, 'WITH HER *TEA*.'], [31.95, 33.6, 'PUFF MADE ME *BRAVE*.'], [33.65, 35.4, 'SO I DID THE *BRAVEST* THING.'],
    [35.45, 37.1, 'I GAVE HIM *BACK*.'], [37.15, 38.8, 'MAMA STARTED TO *GLOW*.'], [38.85, 40.7, 'AND LIFTED THE WHOLE TOWN *UP*!'], [40.75, 42.3, 'EVERYBODY *CHEERED*.'],
    [42.35, 44.0, 'EVERYBODY... EXCEPT *ME*.'], [44.05, 45.8, 'WITHOUT ME, PUFF STARTED TO *RAIN*.'], [45.85, 47.5, 'NOW THEY WERE *BOTH* SAD.'], [47.55, 49.3, 'AND THE TOWN *DROPPED*.'],
    [49.35, 51.0, 'A *MILE*. IN ONE SECOND.'], [51.05, 53.0, '"*AAAAAH!*"'],
  ];
  const DURATION = 53.6;
  const SEGMENTS = [0, 1.2, 2.6, 4.4, 5.95, 7.75, 9.45, 11.45, 13.15, 15.05, 16.65, 18.45, 20.05, 21.85, 23.55, 25.35, 27.05, 28.55, 30.35, 31.95, 33.65, 35.45, 37.15, 38.85, 40.75, 42.35, 44.05, 45.85, 47.55, 49.35, 51.05, 53.6];
  const B = SEGMENTS.slice(0, -1);
  const PP = V(0, -34, 24), PT = PP.y + 2.2; // Mama's palm and its top
  const GP = V(9, -27, 26); // Grandma's chair below the clouds
  const HOUSE = V(-12, 40, 4);

  function frame(t) {
    for (const o of mine) o.visible = false; mode = 'day'; mk = null; sunDir = V(70, 120, 90); CL = 0; DARK = 0; balN = 0; tdN = 0; for (const b of BR) b.bounce = 0; glow(0);
    for (const p of people) p.rotation.order = 'YXZ'; boy.userData.baseScale = 1;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .16; gold.intensity = 0; fx.intensity = 0; fx.color.set('#ffffff');
    const bb = (u, d = 0, s = 0, h = 0) => bpt(BB, u).add(bdir(BB).multiplyScalar(d)).add(bside(BB).multiplyScalar(s)).add(V(0, h, 0));
    const bry = Math.atan2(bdir(BB).x, bdir(BB).z);
    const under = (dk = 0) => { mode = 'under'; UNDER.visible = true; GROUND.visible = true; SHAFTS.visible = true; CL = 23; UNDER.position.y = CL; if (dk) mk = ['dark', dk]; };
    const onPalm = (ry, pose = {}, o = {}) => { stand(boy, PP.x + (o.x || 0), PT + (o.h || 0), PP.z + (o.z ?? 1), ry, { expr: 'neutral', ...pose }, o); };
    const onHelm = (p = {}) => puff(t, helmTop(boy).add(V(0, .55 + (p.dy || 0), 0)), p);
    const seg = B.findLastIndex(b => t >= b), lt = t - B[seg];

    if (seg === 0) { // A1 FRAME 0: the giant cloud hand closes over the screaming boy and Puff (straight from part 1)
      under(); const y = -29 - lt * .6, c = V(0, y, 46);
      fly(boy, c, [1.1, 0, .1 + Math.sin(t * 22) * .05], { expr: 'shout', pitch: -.7 }, { arms: [[-1.3, 0, .6 + Math.sin(t * 25) * .1], [-1.3, 0, -.6]] });
      puff(t, boy.localToWorld(V(0, 3.0, 1.55)), { face: { eye: 'squeeze', mouth: 'shout', sweat: 1 }, arms: 'hug', pitch: .8 }); mama(t, { open: 1, ang: .6, mouth: 'none' });
      const hp0 = boy.userData.head.localToWorld(V(0, .75, 0)), k = eIO(lin(0, 1.2, lt)); hand(hp0.clone().add(V(0, mix(9.5, 7.2, k), mix(-7, -5.2, k))), [mix(-.15, -.02, k), 0, 0], mix(.8, 1.2, k), .6);
      cam(V(hp0.x + 1.3, hp0.y - 5.2 + lt * .6, hp0.z + 4.6 - lt * .9), V(hp0.x, hp0.y + 2.6, hp0.z - 3.2), mix(64, 54, eOut(lin(0, 1.2, lt)))); keyFrom(0, -6, 4, 1.3, '#e8f0ff'); rim(V(0, -200, 200), c, 1.2, '#ffffff');
      shk = .16 * (1 - lt / 1.2) + .04; rainVol(t, V(0, y - 20, 30), 50, 60, 200, 60); extra = tag('AAAH!', lin(-.2, .05, lt), .17, '#ffffff', 160, .5, -.07); bloomS = .3;
    } else if (seg === 1) { // A2 flash-forward: the whole town drops into the clouds
      townDrop(t, 8 + lt * 18 + lt * lt * 6, 1); flash = .7 * Math.exp(-lt * 8); shk = .14; extra = both(speed(lt, 1.2), tag('LATER...', lin(.1, .25, lt), .1, '#ffe14a', 80, .5, -.03));
    } else if (seg === 2) { // A3 the fist carries them to her face
      under(); mama(t, { open: 1, ang: .45, mouth: 'frown' }); const k = eIO(lin(0, 1.8, lt)); const HP = V(0, mix(-22, -27, k), mix(42, 30, k));
      hand(HP, [-.1, 0, mix(0, .12, k)], 1.2, .6); fly(boy, HP.clone().add(V(0, -6.0, 2.6)), [0, 0, Math.sin(t * 14) * .15], { expr: 'shout' }, { legs: [[Math.sin(t * 16) * .6, 0, 0], [-Math.sin(t * 16) * .6, 0, 0]], arms: [[-2.9, 0, .2], [-2.9, 0, -.2]] });
      cam(V(20 - lt * 1.5, -27, 62), V(-1, -20, 26), 58); keyFrom(-4, 2, 6, 1.3, '#e8f0ff'); rim(V(0, -200, 200), HP, 1.2, '#ffffff'); shk = .05; rainVol(t, V(0, -60, 20), 60, 60, 200, 60);
      extra = tag('GULP!', lin(.4, .55, lt), .2, '#ffffff', 120, .72, .08);
    } else if (seg === 3) { // A4 it was... soft (the fist opens into a palm, BOING)
      under(); const op = eOut(lin(0, .45, lt)), bt = Math.max(0, lt - .2), bh = Math.abs(Math.sin(bt * 6.5)) * 3.2 * Math.exp(-bt * 2.0), sq = bt > 0 ? Math.max(0, -Math.sin(bt * 6.5 + PI)) * .12 * Math.exp(-bt * 2) : 0;
      palm(PP, 0, mix(1.25, 0, op), 1, bh < .3 ? .1 * Math.exp(-bt * 3) : 0);
      onPalm(0, { expr: lt > .9 ? 'happy' : 'shock', pitch: -.1 }, { h: bh, arms: [[-.3, 0, -1.0 - Math.sin(t * 9) * .2], [-.3, 0, 1.0 + Math.sin(t * 9) * .2]], legs: bh > .3 ? [[-.5, 0, -.1], [.3, 0, .1]] : null });
      onHelm({ face: { eye: lt > .9 ? 'happy' : 'shock', mouth: lt > .9 ? 'grin' : 'o' }, squash: bh > .2 ? -.1 : .12, dy: bh * .15, arms: 'up' });
      cam(V(2.5, PT + 4.0, PP.z + 15), V(0, PT + 3.4, PP.z), 52); keyFrom(-3, 3, 6, 1.4, '#fff3e6'); rim(V(0, -200, 200), PP, 1.2, '#ffffff');
      extra = tag('BOING!', lin(.2, .32, lt) * (lt < 1.2 ? 1 : 0), .17, '#ffffff', 130, .7, .08);
    } else if (seg === 4) { // A5 the clouds had a face (reveal over the boy's shoulder)
      under(); palm(PP, PI / 2, 0); onPalm(PI, { expr: 'shock', pitch: -.5 }, { arms: [[-.2, 0, -.35], [-.2, 0, .35]] }); onHelm({ face: { eye: 'shock', mouth: 'o', look: [0, -.9], sweat: 1 }, yaw: .25, s: 1.2 });
      mama(t, { open: eOut(lin(0, .5, lt)) * .9 + .1, ang: .25, mouth: 'frown' });
      cam(V(3, PT + 2, PP.z + 31 - lt * 2), V(0, -6, -14), 62); keyFrom(0, -4, 5, 1.3, '#eef2ff'); rim(V(0, -200, 200), PP, 1.2, '#ffffff'); bloomS = .2;
    } else if (seg === 5) { // B1 she wasn't a monster: close on one giant eye, anger melts to sadness, a tear
      under(); const k = sm(.1, .7, lt); mama(t, { open: mix(1, .75, k), ang: mix(.3, -.5, k), mood: k > .5 ? 'wet' : '', mouth: 'frown' });
      const e = eyeW(0); TEAR.visible = lt > .7; const f = Math.max(0, lt - .7); TEAR.position.set(e.x + 4, e.y - 10 - f * f * 9, e.z + 1.5); TEAR.scale.set(1.3, 1.9, 1.3);
      cam(V(e.x + 7, e.y - 6, e.z + 30 - lt * 2), V(e.x + 3, e.y - 3.5, e.z), 50); keyFrom(0, -2, 5, 1.3, '#eef2ff'); rim(V(0, -200, 200), e, 1.2, '#ffffff');
    } else if (seg === 6) { // B2 "He's my baby." (she talks)
      under(); palm(PP, PI / 2, 0); onPalm(PI, { expr: 'shock', pitch: -.45 }); onHelm({ face: { eye: 'open', mouth: 'o', look: [-.3, -.9], blush: .5 }, yaw: -.3, s: 1.2 });
      const talk = lt > .05 && lt < 1.55; mama(t, { open: .85, ang: -.4, mood: 'wet', mouth: talk ? ['open', 'o', 'smile', 'o'][Math.floor(lt * 9) % 4] : 'w', blush: .35 });
      cam(V(-3.5, PT + 2.5, PP.z + 24), V(0, -8, -14), 58); keyFrom(0, -4, 5, 1.3, '#eef2ff'); rim(V(0, -200, 200), PP, 1.2, '#ffffff');
    } else if (seg === 7) { // B3 Puff was HER cloud (Puff close, the giant eye behind)
      under(); palm(PP, PI / 2, 0); onPalm(PI, { expr: 'neutral', pitch: -.3 }); const pp = helmTop(boy).add(V(0, .55, 0));
      puff(t, pp, { face: lt < .8 ? { eye: 'open', mouth: 'o', look: [-.7, -.6], blush: .3 } : { eye: 'shock', mouth: 'wob', look: [-.4, -.4], sweat: 1 }, yaw: .65, arms: lt < .8 ? 'down' : 'up' });
      mama(t, { open: .9, ang: -.2, mood: 'wet', mouth: 'w' });
      cam(pp.clone().add(V(4, -1.4, 5.2)), pp.clone().add(V(-2.2, 1.4, -6)), 50); keyFrom(-2, 1, 5, 1.4, '#eef2ff'); rim(V(0, -200, 200), pp, 1.4, '#ffffff');
      extra = tag('MAMA?!', lin(.75, .9, lt), .14, '#ffe14a', 120, .5, -.05);
    } else if (seg === 8) { // C1 flashback: seven years ago a storm blew baby Puff up
      mode = 'day'; mk = ['dark', 1]; DARK = 1; CL = 0; world(t, { decor: false }); const pp = V(18 + lt * 3, 30 + lt * 8 + Math.sin(lt * 7) * .8, 54);
      puff(t, pp, { s: .55, face: { eye: 'shock', mouth: 'o', tear: 1 }, arms: 'up', roll: lt * 6, pitch: Math.sin(lt * 5) * .5 });
      cam(V(pp.x + 1.6, pp.y - .5, pp.z + 4.6), pp.clone().add(V(-.3, .5, 0)), 52); keyFrom(-3, 2, 5, 1.0, '#e8dcff'); rim(V(-60, 60, -100), pp, 1.6, '#c8b8ff');
      fx.color.set('#d8c8ff'); fx.position.set(pp.x - 10, pp.y + 20, pp.z - 20); fx.intensity = (Math.sin(lt * 9) > .85 ? 3000 : 0); flash = .18 * (Math.sin(lt * 9) > .85 ? 1 : 0);
      extra = both(speed(lt, .8, 1), tag('7 YEARS AGO', lin(.05, .2, lt), .11, '#d8c8ff', 90, .5, -.03)); shk = .05;
    } else if (seg === 9) { // C2 ...onto my chimney (BONK), little me looking up
      world(t); const CH = V(-9.9, 49.6, 2.9), hit = lt > .2, d = Math.max(0, .2 - lt);
      puff(t, CH.clone().add(V(.4, .7 + d * 30, 1.1)), { s: .7, face: hit ? { eye: lt < .7 ? 'squeeze' : 'open', mouth: lt < .7 ? 'wob' : 'w', blush: lt > .7 ? .8 : 0 } : { eye: 'shock', mouth: 'o' }, squash: hit ? .3 * Math.exp(-(lt - .2) * 5) : -.1, arms: 'up' });
      stand(boy, -5.5, 40, 11, -1.0, { expr: lt > .7 ? 'happy' : 'shock', pitch: -.65 }, { s: .62, arms: [null, [-2.7, 0, .2]] });
      cam(V(-4.5, 47.5, 15), V(-9.6, 50.5, 3), 50); keyFrom(-3, 3, 6, 1.3, '#fff3dc'); rim(V(-40, 60, -80), CH, 1.8, '#d8f0ff');
      extra = both(tag('BONK!', lin(.2, .3, lt) * (lt < .9 ? 1 : 0), .2, '#ffffff', 130, .32, -.08), tag('7 YEARS AGO', 1, .11, '#ffe14a', 90, .5, -.03));
    } else if (seg === 10) { // C3 she cried every day since
      under(.2); mama(t, { open: .5, ang: -.6, mood: 'wet', mouth: 'wob' }); for (const i of [0, 1]) { const e = eyeW(i); stream(t, V(e.x + (i ? -3 : 3), e.y - 11, e.z + 3), 45, 70, 2.4, 34); }
      cam(V(0, -24, 64 - lt * 3), V(0, -14, -14), 58); keyFrom(0, -4, 5, 1.2, '#e6eeff'); rim(V(0, -200, 200), FC, 1.2, '#ffffff'); rainVol(t, V(0, -90, -10), 70, 70, 300, 70);
    } else if (seg === 11) { // C4 all that rain? her tears (down to the ground)
      under(.1); const y = -30 - lt * 2; cam(V(0, y, 60), V(0, GY + 80, -900), 60); keyFrom(0, -4, 5, 1.2, '#e6eeff'); rim(V(0, -200, 200), V(0, y, 0), 1.2, '#ffffff'); rainVol(t, V(0, y - 110, -20), 110, 140, 480, 90); extra = tag('DRIP', lin(.3, .45, lt), .14, '#bfe4ff', 100, .5, -.04);
    } else if (seg === 12) { // C5 the sadder she got...
      const k = sm(0, 1.6, lt); under(.15 + k * .35); mama(t, { open: mix(.75, .4, k), ang: -.65, mood: 'wet', mouth: 'frown' }); for (const i of [0, 1]) { const e = eyeW(i); stream(t, V(e.x + (i ? -3 : 3), e.y - 11, e.z + 3), 30, 60, 2, 30); }
      cam(V(0, -12, 62 - lt * 4), V(0, -9, -14), 62); keyFrom(0, -4, 5, 1.2, '#e6eeff'); rim(V(0, -200, 200), FC, 1.2, '#ffffff'); shk = .02;
    } else if (seg === 13) { // C6 the heavier she got (the islands sink, THUD THUD THUD)
      const st = Math.min(3, Math.floor(lt / .42)), ph = lt - st * .42, k = eOut(clamp(ph / .22)); mk = ['dark', .45]; DARK = .45; CL = mix([2, 9, 16, 23][Math.max(0, st - 1)] ?? 2, [2, 9, 16, 23][st], st ? k : 1); world(t);
      [[crowd[0], -6, 14, .3], [crowd[2], 5, 12, -.3], [crowd[5], -12, 16, .6], [crowd[8], 9, 17, -.5]].forEach(([c, x, z, ry], i) => stand(c, x, 40 + (ph < .2 ? Math.sin(ph * 15) * .6 : 0), z, ry, { expr: 'shock', armsOut: .6 }));
      cam(V(52, 36, 64), V(0, 26, 0), 56); keyFrom(-6, 6, 8, 1.1, '#fff3dc'); rim(V(-80, 80, -200), V(0, 30, 0), 1.5, '#d8f0ff'); shk = ph < .2 ? .3 : 0; extra = tag('THUD!', ph < .3 ? 1 : 0, .16, '#ffffff', 130, .5, -.05);
    } else if (seg === 14) { // D1 we were sinking because of me (close, guilty)
      under(.15); palm(PP, PI / 2, 0); onPalm(PI, { expr: 'worried', pitch: .35 }); onHelm({ face: { eye: 'open', mouth: 'wob', look: [0, .7], wet: 1 }, yaw: PI, pitch: .3 });
      const hp = boy.userData.head.localToWorld(V(0, .75, 0)); cam(V(hp.x - .8, hp.y - .5, hp.z - 6.8 + lt * .4), V(hp.x, hp.y - .35, hp.z), 46); keyFrom(-2, 1, 5, 1.3, '#eef2ff'); rim(V(0, 40, -200), hp, 1.6, '#ffffff'); rainVol(t, V(hp.x, hp.y - 30, hp.z + 20), 30, 40, 150, 50);
    } else if (seg === 15) { // D2 Puff hid in my hoodie
      under(.15); palm(PP, PI / 2, 0); onPalm(PI, { expr: 'worried', pitch: .5 }); puff(t, boy.userData.torso.localToWorld(V(0, .05, .8)), { s: .5, face: { eye: 'open', mouth: 'wob', look: [0, -.6], wet: 1, sweat: 1 }, yaw: PI, arms: 'hug' });
      cam(boy.localToWorld(V(.7, 4.6, 6.4)), boy.localToWorld(V(0, 4.0, 0)), 46); keyFrom(-2, 1, 5, 1.3, '#eef2ff'); rim(V(0, 40, -200), boy.position, 1.6, '#ffffff'); extra = tag('*hide*', lin(.3, .45, lt), .14, '#ffffff', 80, .68, .08);
    } else if (seg === 16) { // D3 ...and rained on me (deadpan)
      under(.15); palm(PP, PI / 2, 0); onPalm(PI, { expr: lt > .35 ? 'neutral' : 'worried', pitch: -.05 }); puff(t, helmTop(boy).add(V(0, 1.1, 0)).add(V(0, 0, -1.3)), { face: { eye: 'sad', mouth: 'wob', tear: 1 }, yaw: PI, rain: 1, rainL: 3.4 });
      cam(boy.localToWorld(V(.3, 5.0, 6.2)), boy.localToWorld(V(0, 5.4, 0)), 46); keyFrom(-2, 1, 5, 1.3, '#eef2ff'); rim(V(0, 40, -200), boy.position, 1.6, '#ffffff'); extra = tag('...', lin(.5, .6, lt), .14, '#ffffff', 120, .3, 0);
    } else if (seg === 17) { // D4 then Grandma came down... (balloon chair from the clouds)
      under(); palm(PP, PI / 2, 0); onPalm(PI / 2, { expr: 'shock', pitch: -.5 }); onHelm({ face: { eye: 'shock', mouth: 'o', look: [.6, -.6] }, yaw: PI / 2 });
      const gp = GP.clone(); gp.y = mix(13, GP.y, eOut(lin(0, 1.7, lt))); chairAt(t, gp, -.7, { pitch: .05 }); mama(t, { open: .9, ang: -.2, mood: 'wet', mouth: 'o' });
      cam(V(-7, PT + 2.5, PP.z + 15), V(6, -18 + lt * -2, 24), 60); keyFrom(-3, -2, 6, 1.3, '#eef2ff'); rim(V(0, -200, 200), gp, 1.2, '#ffffff');
    } else if (seg === 18) { // D5 ...with her tea (sip), Mr. Baxter floats by
      under(); const sip = lt > .25 && lt < 1.2; chairAt(t, GP, .25, { expr: sip ? 'laugh' : 'happy', pitch: sip ? -.15 : 0 }, { sip });
      fly(bax, V(19 - lt * 4, -15, 6), [Math.sin(t * 2) * .08, -.6, Math.sin(t * 2.3) * .1], { expr: 'happy', wave: t * 9 }, { arms: [[0, 0, -.3], [-2.9, 0, .15]], s: 1.22 }); cluster(bax.userData.armR.localToWorld(V(0, -1.9, 0)), 26, 7, t, { h: 6, sp: 2.6, s: .9 });
      const gh = gran.userData.head.localToWorld(V(0, .75, 0)); cam(V(gh.x + 3.5, gh.y - .8, gh.z + 11.5), V(gh.x + 1.6, gh.y + .9, gh.z), 52); keyFrom(-3, 2, 6, 1.4, '#fff3e6'); rim(V(0, -200, 200), gh, 1.3, '#ffffff');
      extra = both(tag('*sip*', lin(.3, .45, lt), .14, '#ffffff', 90, .3, -.06), tag('HI!', lin(.8, .95, lt), .1, '#ffe14a', 90, .76, .1));
    } else if (seg === 19) { // E1 Puff made me brave (memory: the leap from part 1, sunny)
      mode = 'day'; CL = 23; world(t); const k = lin(0, 1.65, lt);
      fly(boy, V(0, 44.5 + Math.sin(k * 2) * 1.5 - k * 2, 26 + 1 + k * 6), [.2, 0, Math.sin(t * 3) * .05], { expr: 'laugh', pitch: -.2 }, { arms: [[-1.25, 0, .55], [-1.25, 0, -.55]], legs: [[.6, 0, 0], [-.3, 0, 0]] });
      puff(t, boy.localToWorld(V(-.15, 3.35, 1.7)), { s: .95, face: { eye: 'happy', mouth: 'grin', blush: 1 }, arms: 'hug', roll: -.2 });
      cam(V(-1.5, 38.5, 38), V(0, 44.5, 29.5), 54, -.1); keyFrom(0, -4, 6, 1.4, '#fff3dc'); rim(V(-80, 60, -120), boy.position, 1.8, '#d8f0ff'); extra = speed(lt, .7); flash = .45 * Math.exp(-lt * 6); bloomS = .3;
    } else if (seg === 20) { // E2 so I did the bravest thing (holding Puff, determined)
      under(.1); palm(PP, PI / 2, 0); onPalm(PI, { expr: 'determined', pitch: .3 }, { arms: [[-1.25, 0, .55], [-1.25, 0, -.55]] });
      puff(t, boy.localToWorld(V(0, 2.7, 1.9)), { s: .9, face: { eye: 'open', mouth: 'wob', look: [0, -.9], wet: 1 }, yaw: PI, arms: 'hug' });
      const hp = boy.userData.head.localToWorld(V(0, .5, 0)); cam(V(hp.x + .9, hp.y - .5, hp.z - 8 + lt * .5), V(hp.x, hp.y - 1.6, hp.z), 50); keyFrom(-2, -1, 5, 1.3, '#fff3e6'); rim(V(0, 40, -200), hp, 1.6, '#ffffff');
    } else if (seg === 21) { // E3 I gave him back (Puff floats up to Mama's face)
      under(); palm(PP, PI / 2, 0); const k = eIO(lin(.25, 1.6, lt)); onPalm(PI, { expr: 'determined', pitch: mix(-.3, -.8, k), armsUp: mix(.75, .55, k) });
      const a = helmTop(boy).add(V(0, 2.4, -.6)), b = V(0, -24, 6); const pp = a.clone().lerp(b, k); pp.y += Math.sin(k * PI) * 4;
      puff(t, pp, { s: 1.1 + k * .6, face: { eye: 'open', mouth: 'wob', look: [0, .5], wet: 1 }, arms: k > .6 ? 'wave' : 'up' }); mama(t, { open: .95, ang: -.3, mood: 'wet', mouth: 'o' });
      cam(V(13, PT + 3, 42), V(0, -23, 14), 56); keyFrom(-2, 2, 6, 1.3, '#eef2ff'); rim(V(0, -200, 200), PP, 1.2, '#ffffff');
    } else if (seg === 22) { // E4 Mama started to glow
      under(); const g = sm(0, .9, lt); glow(g); mama(t, { open: 1, ang: -.2, mood: lt < .35 ? 'wet' : 'happy', mouth: lt < .35 ? 'o' : 'smile', blush: g * .9 });
      const pp = MAMA.localToWorld(V(-30, -8, 26)); puff(t, pp, { s: 4, face: { eye: 'happy', mouth: 'grin', blush: 1 }, arms: 'hug', roll: .2 });
      cam(V(0, -21, 100 - lt * 4), V(0, -14, -14), 58); keyFrom(0, -3, 5, 1.0, '#fff1da'); rim(V(0, -200, 200), FC, 1.2, '#ffe8c0');
      fx.color.set('#ffd88a'); fx.position.set(0, -10, 16); fx.intensity = 60 * g; bloomS = .2 + g * .2;
      sparks.visible = g > .1; sparks.material.opacity = .6 * g; updParticles(sparks, s => [(s[0] - .5) * 90, -12 + (s[1] - .5) * 50 + Math.sin(t + s[2] * 6) * 2, -6 + s[2] * 14]);
    } else if (seg === 23) { // E5 and lifted the whole town up! (clouds drop away, islands rise)
      const k = eIO(lin(0, 1.7, lt)); mode = 'day'; CL = mix(23, 0, k); world(t); crowdOn(t); glow(0);
      cam(V(-38 + lt * 3, 60 - lt * 7, 78), V(4, 38 - lt * 4, -10), 58); keyFrom(-6, 6, 8, 1.15, '#fff3dc'); rim(V(-80, 80, -200), V(0, 40, -60), 1.5, '#d8f0ff');
      cloudM.emissive.set('#ffe6b0'); cloudM.emissiveIntensity = .2 + .25 * Math.sin(k * PI); extra = tag('WHOOSH!', lin(.2, .35, lt) * (lt < 1.4 ? 1 : 0), .16, '#ffe14a', 120, .5, -.05); bloomS = .3; shk = .04 * Math.sin(k * PI);
    } else if (seg === 24) { // F1 everybody cheered (front edge of HOME, the sign behind)
      world(t); const P = [[crowd[0], -7, 20.5], [crowd[2], -3.4, 21.3], [crowd[5], 3.4, 21.3], [crowd[8], 7, 20.5], [crowd[1], -5.2, 17], [crowd[6], 0, 17.5], [crowd[3], 5.2, 17], [gran, 9.4, 18.5]];
      P.forEach(([c, x, z], i) => { const j = Math.max(0, Math.sin(t * 9 + i * 1.3)); stand(c, x, 40 + j * .9, z, -x * .02, c === gran ? { expr: 'happy' } : { expr: i % 2 ? 'laugh' : 'happy', armsUp: .9 + Math.sin(t * 12 + i) * .08 }, c === gran ? { arms: [[0, 0, -.2], [-2.6, 0, -.2]] } : {}); });
      for (let i = 0; i < 4; i++) cluster(V(-6 + i * 4, 44 + ((lt * 4 + i * 1.3) % 6), 18), 3, 40 + i, t, { h: 2, sp: 1, s: .7, str: false });
      cam(V(.5, 44.6, 42 - lt * .8), V(0, 43.4, 18), 48); keyFrom(-3, 3, 6, 1.35, '#fff3dc'); rim(V(-40, 60, -80), V(0, 43, 18), 1.8, '#d8f0ff');
      sparks.visible = true; sparks.material.opacity = .8; updParticles(sparks, s => [(s[0] - .5) * 22, 41 + ((s[1] * 12 - t * 3) % 12 + 12) % 12, 12 + s[2] * 10]); extra = hearts(lt, 5, .5, .28);
    } else if (seg === 25) { // F2 everybody... except me (alone on the bridge)
      mk = ['dark', .12]; world(t); const p = bb(.42); stand(boy, p.x, p.y + .12 - 1.35, p.z, bry + .9, { expr: 'worried', sit: true, pitch: .35 }, { arms: [[-.6, 0, .25], [-.6, 0, -.25]] });
      const sd = bside(BB), dr = bdir(BB); cam(p.clone().add(sd.clone().multiplyScalar(-24 - lt)).add(dr.clone().multiplyScalar(-5)).add(V(0, 4.5, 0)), p.clone().add(V(0, 1.2, 0)), 50); keyFrom(-3, 3, 6, 1.1, '#ffe8d0'); rim(V(-80, 60, -120), p, 1.6, '#d8f0ff');
    } else if (seg === 26) { // F3 without me, Puff started to rain (down under the clouds, on Mama's cheek)
      under(.3); mama(t, { open: .65, ang: -.5, mood: 'wet', mouth: 'frown' }); const pp = MAMA.localToWorld(V(-25, -12, 25));
      puff(t, pp, { s: 1.8, face: { eye: 'sad', mouth: 'wob', tear: 1 }, rain: 1, rainL: 16, arms: 'down', roll: -.1 });
      cam(pp.clone().add(V(4, -2, 20)), pp.clone().add(V(-1.5, 7, -6)), 52); keyFrom(-2, 1, 5, 1.2, '#e6eeff'); rim(V(0, -200, 200), pp, 1.2, '#ffffff');
    } else if (seg === 27) { // F4 now they were BOTH sad (heavy rain everywhere)
      under(.55); mama(t, { open: .45, ang: -.7, mood: 'wet', mouth: 'wob' }); for (const i of [0, 1]) { const e = eyeW(i); stream(t, V(e.x + (i ? -3 : 3), e.y - 11, e.z + 3), 45, 70, 2.4, 34); }
      puff(t, MAMA.localToWorld(V(-28, -22, 25)), { s: 1.8, face: { eye: 'sad', mouth: 'wob', tear: 1 }, rain: 1, rainL: 16 });
      cam(V(-14, -34 + lt, 78), V(0, -15, -10), 60); keyFrom(0, -4, 5, 1.0, '#dfe6ff'); rim(V(0, -200, 200), FC, 1.1, '#ffffff'); rainVol(t, V(0, -70, 20), 90, 90, 500, 80); shk = lt > 1.1 ? .08 : 0;
    } else if (seg === 28) { // G1 and the town DROPPED
      townDrop(t, 2 + eIn(lin(0, 1.6, lt)) * 40, 0); shk = .1 + .2 * lin(0, 1.6, lt); extra = both(lt > .25 ? speed(lt, 1.3) : null, tag('DROP!', lin(.15, .3, lt), .17, '#ff6a5a', 150, .5, -.06)); flash = .3 * Math.exp(-lt * 10);
    } else if (seg === 29) { // G2 a mile. In one second. (the boy clings to the bridge as the clouds rush up)
      mk = ['dark', .8]; DARK = .75; CL = 26 + lt * 6; BB.bounce = Math.sin(t * 7) * .6; world(t, { decor: false }); const p = bb(.42);
      stand(boy, p.x, p.y + .12, p.z, Math.atan2(bside(BB).x, bside(BB).z), { expr: 'shout', armsUp: .85 + Math.sin(t * 20) * .05, pitch: -.2, bob: Math.sin(t * 30) * .05 }, { legs: [[.3, 0, -.15], [-.3, 0, .15]] });
      const hp = boy.userData.head.localToWorld(V(0, .75, 0)); cam(V(hp.x, hp.y, hp.z).add(bside(BB).multiplyScalar(12)).add(V(0, -.5, 0)), hp.clone().add(V(0, -2.4, 0)), 56); keyFrom(-3, 2, 6, 1.2, '#efe8ff'); rim(V(0, 60, -200), hp, 1.6, '#c8b8ff');
      extra = both(speed(lt, 1.4), tag('1 MILE!', lin(.1, .25, lt), .14, '#ffe14a', 140, .5, -.05)); shk = .12;
    } else { // G3 "AAAAAH!" ...and Grandma, floating next to him in her balloon chair, sips her tea. PART 3 SOON
      mk = ['dark', .7]; DARK = .65; CL = 34; world(t, { decor: false });
      stand(boy, -.8, 40, 20, .15, { expr: 'shout', armsUp: .9 + Math.sin(t * 22) * .05, bob: Math.sin(t * 30) * .05 });
      const sip = lt > .55 && lt < 1.6; chairAt(t, V(4.2, 42.6 + Math.sin(t * 2) * .3, 18.5), -.45, { expr: sip ? 'laugh' : 'happy', pitch: sip ? -.25 : 0 }, { sip, n: 14 });
      cam(V(1.8, 44.6, 35), V(1.6, 43.9, 19.5), 52); keyFrom(-3, 2, 6, 1.25, '#efe8ff'); rim(V(0, 60, -200), V(0, 44, 20), 1.6, '#c8b8ff');
      extra = both(speed(lt, 1.2), tag('*sip*', lin(.6, .75, lt) * (lt < 1.7 ? 1 : 0), .2, '#ffffff', 80, .76, .08), badge(lin(1.0, 1.3, lt))); shk = .1; fade = sm(2.05, 2.5, lt) * .5;
    }
    TD.visible = tdN > 0; TD.count = tdN; TD.instanceMatrix.needsUpdate = true;
    ROPES.flush(); STR.flush(); SAFE.flush(); BAL.visible = balN > 0; BAL.count = balN; BAL.instanceMatrix.needsUpdate = true; if (BAL.instanceColor) BAL.instanceColor.needsUpdate = true;
    return { env: 0, post, flash, fade, extra, shk, bloomS };
  }
  // the town drops into the clouds (R = how far it has fallen, camera falls slower than the town)
  function townDrop(t, R, ff) { mode = 'day'; mk = ['dark', 1]; DARK = .85; CL = R; world(t, { decor: true });
    [[crowd[0], -6, 14, .3], [crowd[2], 5, 12, -.3], [crowd[5], -12, 16, .6], [crowd[8], 9, 17, -.5], [crowd[3], -2, 9, .1], [crowd[6], 13, 9, -.6], [boy, 1.5, 19, 0]].forEach(([c, x, z, ry], i) =>
      stand(c, x, 40 + Math.max(0, Math.sin(t * 11 + i)) * .6, z, ry, { expr: 'shout', armsUp: .85 + Math.sin(t * 13 + i) * .1, pitch: -.35 }));
    cam(V(26, 54 + R * .55, 66), V(0, 38 + R * .5, 0), 58); keyFrom(-6, 6, 8, 1.0, '#efe8ff'); rim(V(-80, 80, -200), V(0, 40, 0), 1.5, '#c8b8ff');
    fx.color.set('#c8b0ff'); fx.position.set(-20, CL - 4, 70); fx.intensity = Math.sin(t * 9) > .7 ? 3000 : 300; }
  // townsfolk on HOME, the bridges and I1 for wide shots
  function crowdOn(t) { const P = [[0, -8, 12, .3], [2, 6, 14, -.4], [5, -15, 8, .8], [7, 10, 18, -.2], [9, -3, -4, 2.8], [11, 18, 6, -1.2]]; P.forEach(([i, x, z, ry]) => stand(crowd[i], x, 40, z, ry, { expr: 'happy', walk: t * 6 + i, walkAmp: .4 }));
    const b = BR[1]; [.3, .62].forEach((u, i) => { const p = bpt(b, u), d = bdir(b); stand(crowd[i ? 10 : 3], p.x, p.y + .12, p.z, Math.atan2(d.x, d.z) + (i ? PI : 0), { expr: 'happy', walk: t * 8 + i, walkAmp: .6 }); }); }
  return { CAPS, DURATION, SEGMENTS, frame };
}
