// Story: In This Town, Birthday Wishes Come True... Word for Word (standalone)
// Wishes come true EXACTLY as you say them: Dad wished for more hair -> he got ONE (very long, very proud).
// Max wished to fly -> one inch off the ground, forever. On her 10th birthday the girl narrator wished for a BIG brother.
// BOOM: a 50-foot boy rises over the roofs: "HI, SIS!" She named him Tiny. He ate the cake (and the table), hid behind a
// lantern post, hugged too hard. The town: "Next birthday, wish him away." He heard. Then the Ferris wheel broke loose with
// kids inside. Everybody ran; Tiny didn't. He caught it one inch from her nose. Kids: "AGAIN!" Now he gives the best rides.
// This year she wished for a LITTLE sister: thumb-sized on her palm. "Hi, sis!" ...Oops.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, rng,
    scene, crowd, makeAvatar, poseAvatar, blob, updParticles, canvas, sparks, motes, dust, skyM, hemi, moonL, lanterns, renderer, sunGlow, moon, moonCore, glowSprite } = E;
  const PI = Math.PI;
  const mine = [];
  const reg = (o, par = scene) => { par.add(o); mine.push(o); return o; };
  const RG = (w, h, d, r = .2) => new RoundedBoxGeometry(w, h, d, 2, Math.max(.01, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)));
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(RG(w, h, d, r), m); o.position.set(x, y, z); return o; };
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _e = new THREE.Euler();

  // ================= people =================
  const S = 9; // Tiny's scale
  const hero = reg(makeAvatar({ seed: 61, skin: '#d9a07a', hair: 'pigtails', hairColor: '#3a2418', iris: '#5a3a1e', shirt: { style: 'hoodie', base: '#f2b631', trim: '#b07a12' }, pants: '#3b5b8f', shoes: '#e2453a' }));
  const tiny = reg(makeAvatar({ seed: 62, skin: '#d9a07a', hair: 'spiky', hairColor: '#3a2418', iris: '#5a3a1e', shirt: { style: 'tee', base: '#e24a3a', trim: '#ffffff' }, pants: '#2f4a7a', shoes: '#f4f4f4' }));
  const dad = reg(makeAvatar({ seed: 63, skin: '#e8b48c', iris: '#4a6fb0', shirt: { style: 'jacket', base: '#4f8a5a', inner: '#f2efe6', trim: '#2f5a3a' }, sleeve: '#4f8a5a', pants: '#4a4036', shoes: '#3a2a20' }));
  const max = reg(makeAvatar({ seed: 64, skin: '#f0c4a0', hair: 'cap', hairColor: '#6b3a1e', capColor: '#2a6fd1', iris: '#2b5f9e', shirt: { style: 'tee', base: '#2a6fd1', trim: '#ffd83a' }, pants: '#2b2f3a', shoes: '#ffd83a' }));
  const sis = reg(makeAvatar({ seed: 65, skin: '#d9a07a', hair: 'bun', hairColor: '#3a2418', iris: '#5a3a1e', shirt: { style: 'hoodie', base: '#ff7ab0', trim: '#c2477a' }, pants: '#7a4fd1', shoes: '#ffffff' }));
  const kids = [
    reg(makeAvatar({ seed: 66, skin: '#f0c4a0', hair: 'pigtails', hairColor: '#c2401f', iris: '#2f7a3a', shirt: { style: 'hoodie', base: '#d23b3b', trim: '#8e1f24' }, pants: '#3b3550', shoes: '#fff' })),
    reg(makeAvatar({ seed: 67, skin: '#8d5a3b', hair: 'cap', hairColor: '#111', capColor: '#3fae6a', iris: '#4a2a14', shirt: { style: 'tee', base: '#3fae6a', trim: '#23704a' }, pants: '#2b2f3a', shoes: '#333' })),
    reg(makeAvatar({ seed: 68, skin: '#f5d0a9', hair: 'swoop', hairColor: '#e9c46a', iris: '#2b5f9e', shirt: { style: 'tee', base: '#2fa6b8', trim: '#1a6a78' }, pants: '#1f2430', shoes: '#e2453a' })),
  ];
  for (const a of [hero, tiny, dad, max, sis, ...kids]) a.userData.bl = blob(a, 3.2);
  // party hats (cone + pom)
  const hatTex = (c1, c2) => { const c = canvas(128, 128), g = c.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, 128, 128); g.fillStyle = c2; for (let i = -4; i < 8; i++) { g.save(); g.translate(i * 22, 0); g.rotate(.5); g.fillRect(0, -40, 9, 220); g.restore(); } return T(c); };
  const addHat = (av, c1, c2, pom) => { const g = new THREE.Group(); const cone = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.5, 20), new THREE.MeshStandardMaterial({ map: hatTex(c1, c2), roughness: .7 })); cone.position.y = .75; g.add(cone);
    const p = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), mat(pom, { roughness: .9 })); p.position.y = 1.55; g.add(p); g.position.set(.12, 1.5, -.05); g.rotation.z = -.12; av.userData.head.add(g); av.userData.hat = g; return g; };
  addHat(hero, '#7a4fd1', '#ffd83a', '#ff5a8a'); addHat(tiny, '#2fa6b8', '#ffffff', '#ffd83a'); addHat(sis, '#ffd83a', '#ff5a8a', '#7a4fd1');
  // Dad: bald, mustache, ONE long hair
  dad.userData.head.add(box(.9, .2, .1, mat('#5a3420'), 0, .48, .74));
  const hair1 = []; { let par = dad.userData.head; const hm = mat('#3a2418', { roughness: .6 }); for (let i = 0; i < 12; i++) { const g = new THREE.Group(); g.position.set(i ? 0 : .05, i ? .28 : 1.47, 0); g.add(box(.07, .3, .07, hm, 0, .14, 0)); par.add(g); hair1.push(g); par = g; } }
  const hairWave = (t, k = 1) => hair1.forEach((g, i) => { g.rotation.set(0, 0, k * (Math.sin(t * 5 - i * .6) * .16 + (i > 6 ? -.32 : .08))); g.scale.setScalar(1); });
  // Max: cape
  const cape = RB(1.9, 2.7, .1, mat('#d23b3b', { roughness: .8 }), 0, -1.2, -.6, .05); const capeG = new THREE.Group(); capeG.position.set(0, 4, 0); capeG.add(cape); max.add(capeG); capeG.position.z = -.05;
  // tear on Tiny
  const tear = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), new THREE.MeshStandardMaterial({ color: '#9fe6ff', emissive: '#4ab8ff', emissiveIntensity: .4, roughness: .2 })); tear.scale.set(1, 1.4, .6); tiny.userData.head.add(tear); tear.visible = false;

  function stand(av, x, y, z, ry, p = {}, o = {}) { av.visible = true; av.rotation.order = 'YXZ'; av.position.set(x, y, z); av.rotation.set(o.pitch || 0, ry, o.roll || 0); av.scale.setScalar(o.s || (av === tiny ? S : av === sis ? .16 : 1));
    if (o.sy) av.scale.y *= o.sy; poseAvatar(av, { expr: 'neutral', ...p }); const u = av.userData;
    if (o.arms) { if (o.arms[0]) u.armL.rotation.set(...o.arms[0]); if (o.arms[1]) u.armR.rotation.set(...o.arms[1]); }
    if (o.legs) { u.legL.rotation.set(...o.legs[0]); u.legR.rotation.set(...o.legs[1]); }
    if (u.hat) u.hat.visible = !o.noHat; if (u.bl) u.bl.visible = o.blob !== false && y > -1 * av.scale.x && y < .5 * av.scale.x;
    av.updateMatrixWorld(true); }
  const kneel = (av, x, z, ry, p = {}, o = {}) => { const s = o.s || (av === tiny ? S : 1); stand(av, x, -1.45 * s, z, ry, p, { legs: [[PI / 2, 0, 0], [PI / 2, 0, 0]], ...o }); };
  // point an arm at a world target (shoulder -> target)
  const aim = (av, side, target) => { av.updateMatrixWorld(true); const u = av.userData, arm = side < 0 ? u.armL : u.armR; const lt = av.worldToLocal(target.clone()); const d = lt.sub(arm.position).normalize(); arm.quaternion.setFromUnitVectors(V(0, -1, 0), d); av.updateMatrixWorld(true); };
  const aimL = (av, side, lp) => { const u = av.userData, arm = side < 0 ? u.armL : u.armR; const d = lp.clone().sub(arm.position).normalize(); arm.quaternion.setFromUnitVectors(V(0, -1, 0), d); av.updateMatrixWorld(true); };
  const TA = V(-26, 0, -74); // where Tiny first stands (left of the clock tower)
  const handPos = (av, side) => { av.updateMatrixWorld(true); const a = side < 0 ? av.userData.armL : av.userData.armR; return a.localToWorld(V(0, -1.62, 0)); };
  const facePos = (av) => { av.updateMatrixWorld(true); return av.userData.head.localToWorld(V(0, .75, .73)); };
  const faceDir = (av) => { av.userData.head.getWorldQuaternion(_q); return V(0, 0, 1).applyQuaternion(_q).setY(0).normalize(); };
  function fshot(av, o = {}) { const F0 = facePos(av), d = faceDir(av), a = o.yaw || 0, s = av.getWorldScale(V(0, 0, 0)).x;
    const dd2 = V(d.x * Math.cos(a) + d.z * Math.sin(a), 0, -d.x * Math.sin(a) + d.z * Math.cos(a)); const p = F0.clone().addScaledVector(dd2, (o.dist || 4) * s).add(V(0, (o.dy ?? -.35) * s, 0));
    const l = F0.clone().add(V(0, (o.look ?? -.55) * s, 0)); cam(p, l, o.fov || 40); return [p, l]; }
  const KC = (i = 1.4, c = '#fff0d8', up = 3, side = -2.5) => { const p = E.camera.position, l = E._look; const b = p.clone().sub(l).normalize(); const sd = V(0, 1, 0).cross(b).normalize(); const o = b.multiplyScalar(6).add(V(0, up, 0)).addScaledVector(sd, side); keyFrom(o.x, o.y, o.z, i, c); };
  const talk = (t, on, a = 'shout', b = 'happy', hz = 6) => on ? (Math.sin(t * hz * 2) > -.1 ? a : b) : b;

  // ================= party props =================
  const TB = V(0, 0, 10);
  const TBL = reg(new THREE.Group()); // origin at table-top centre
  { const cloth = mat('#ff8fb8', { roughness: .9 }), wood = mat('#8a5a2b', { roughness: .9 }), wht = mat('#ffffff', { roughness: .9 });
    TBL.add(RB(7.2, .3, 3.2, cloth, 0, -.15, 0, .08)); TBL.add(box(7.25, .7, 3.25, cloth, 0, -.55, 0)); TBL.add(box(7.3, .16, 3.3, wht, 0, -.85, 0));
    for (const [x, z] of [[-3.2, -1.2], [3.2, -1.2], [-3.2, 1.2], [3.2, 1.2]]) TBL.add(box(.35, 1.4, .35, wood, x, -1.0, z));
    for (const [x, c] of [[-2.4, '#5ac8fa'], [2.4, '#ffd83a'], [-1.4, '#7ad66a'], [1.5, '#ff7a59']]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.5, .45, .08, 20), wht); pl.position.set(x, .05, .8); TBL.add(pl); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.22, .17, .55, 14), mat(c, { roughness: .6 })); cup.position.set(x + .6, .3, .2); TBL.add(cup); } }
  // cake (child of table): 2 tiers + candles with flames
  const CAKE = new THREE.Group(); TBL.add(CAKE); CAKE.position.set(0, 0, -.1); CAKE.scale.setScalar(.75);
  const flames = [];
  { const pink = mat('#ffb3cf', { roughness: .85 }), cream = mat('#fff6ea', { roughness: .8 }), berry = mat('#e0304a', { roughness: .5 });
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, .8, 32), pink); t1.position.y = .4; CAKE.add(t1);
    const f1 = new THREE.Mesh(new THREE.CylinderGeometry(1.29, 1.29, .14, 32), cream); f1.position.y = .82; CAKE.add(f1);
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .6, 32), pink); t2.position.y = 1.18; CAKE.add(t2);
    const f2 = new THREE.Mesh(new THREE.CylinderGeometry(.89, .89, .12, 32), cream); f2.position.y = 1.5; CAKE.add(f2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), cream); b.position.set(Math.cos(a) * 1.25, .85, Math.sin(a) * 1.25); CAKE.add(b); }
    const st = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), berry); st.position.set(0, 1.62, 0); CAKE.add(st);
    const cm = ['#5ac8fa', '#ffd83a', '#7ad66a', '#ff7a59', '#b07aff'];
    const flM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, .9, .35), toneMapped: false });
    for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2 + .3; const x = Math.cos(a) * .6, z = Math.sin(a) * .6;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .5, 8), mat(cm[i % 5], { roughness: .6 })); c.position.set(x, 1.8, z); CAKE.add(c);
      const f = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), flM); f.scale.set(1, 1.8, 1); f.position.set(x, 2.13, z); CAKE.add(f); flames.push(f); c.userData.i = i; flames[flames.length - 1].userData.c = c; } }
  const candles = (n, lit) => flames.forEach((f, i) => { f.visible = i < n && lit; f.userData.c.visible = i < n; });
  const candleL = reg(new THREE.PointLight('#ffb050', 0, 14, 1.6));
  // balloons
  const BAL = reg(new THREE.Group());
  { const cols = ['#ff4a6a', '#ffd83a', '#5ac8fa', '#7ad66a', '#b07aff', '#ff8a3a'], sm2 = mat('#eeeeee'); const r = rng(5);
    const spots = [[-5, 2.4, 10], [5, 2.4, 10], [-14, 0, 2], [13, 0, 4], [-9, 0, -6], [10, 0, -4]];
    spots.forEach(([x, y0, z], k) => { for (let i = 0; i < 4; i++) { const c = cols[(i + k) % 6]; const b = new THREE.Mesh(new THREE.SphereGeometry(.85, 20, 14), mat(c, { roughness: .35 })); b.scale.set(1, 1.18, 1); const hx = x + (r() - .5) * 2, hz = z + (r() - .5) * 1.4, hy = y0 + 4.6 + r() * 1.6; b.position.set(hx, hy, hz); BAL.add(b);
      const L = hy - 1 - y0; const s = box(.04, L, .04, sm2, (hx + x) / 2, y0 + L / 2, (hz + z) / 2); s.rotation.z = Math.atan2(hx - x, L) * -1; BAL.add(s); } }); }
  // bunting between the 12 lantern posts
  const NF = 12 * 9; const FL = reg(new THREE.InstancedMesh((() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.55, 0, 0, .55, 0, 0, 0, -1.0, 0], 3)); g.computeVertexNormals(); return g; })(), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), NF));
  const STR = reg(new THREE.Group());
  { const cols = ['#ff4a6a', '#ffd83a', '#5ac8fa', '#7ad66a', '#b07aff', '#ffffff']; let n = 0; const sm3 = mat('#f4f4f4');
    for (let i = 0; i < 12; i++) { const a0 = i / 12 * PI * 2 + .13, a1 = (i + 1) / 12 * PI * 2 + .13; const A = V(Math.cos(a0) * 31, 7.2, Math.sin(a0) * 31), B = V(Math.cos(a1) * 31, 7.2, Math.sin(a1) * 31);
      let prev = A; for (let k = 1; k <= 9; k++) { const q = k / 10; const P = A.clone().lerp(B, q); P.y -= Math.sin(q * PI) * 1.6; const ang = Math.atan2(B.z - A.z, B.x - A.x);
        _e.set(0, -ang, 0); _q.setFromEuler(_e); _m.compose(P, _q, V(1, 1, 1)); FL.setMatrixAt(n, _m); FL.setColorAt(n, new THREE.Color(cols[(n * 7) % 6])); n++; }
      for (let k = 0; k < 10; k++) { const q0 = k / 10, q1 = (k + 1) / 10; const P0 = A.clone().lerp(B, q0), P1 = A.clone().lerp(B, q1); P0.y -= Math.sin(q0 * PI) * 1.6; P1.y -= Math.sin(q1 * PI) * 1.6; const d = P1.clone().sub(P0); const s = box(.06, d.length(), .06, sm3); s.position.copy(P0).add(P1).multiplyScalar(.5); s.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); STR.add(s); } } }

  // ================= Ferris wheel =================
  const R = 10, HUB = 10.8, WX0 = 18, WZ = -16;
  const STAND = reg(new THREE.Group()); STAND.position.set(WX0, 0, WZ);
  const WHL = reg(new THREE.Group()); // position = hub
  const WROT = new THREE.Group(); WHL.add(WROT);
  const gond = []; const bulbM = new THREE.MeshStandardMaterial({ color: '#fff3c0', emissive: '#ffd060', emissiveIntensity: 1.3 });
  { const steel = mat('#f4f4f4', { roughness: .6 }), red = mat('#e24a3a', { roughness: .6 }), dk = mat('#3a3f55', { roughness: .8 });
    for (const z of [-2.2, 2.2]) for (const s of [-1, 1]) { const L = Math.hypot(HUB, 6); const leg = box(.7, L, .7, red, s * 3, HUB / 2, z); leg.rotation.z = s * Math.atan(6 / HUB); STAND.add(leg); }
    STAND.add(box(1.4, 1.4, 5.2, dk, 0, HUB, 0)); STAND.add(box(8, .6, .6, red, 0, 1.2, -2.2)); STAND.add(box(8, .6, .6, red, 0, 1.2, 2.2)); STAND.add(box(6, .3, 7, mat('#c9b8a0'), 0, .15, 0));
    for (const z of [-1.3, 1.3]) { const o = new THREE.Mesh(new THREE.TorusGeometry(R, .38, 10, 72), red); o.position.z = z; WROT.add(o); const i2 = new THREE.Mesh(new THREE.TorusGeometry(R * .78, .22, 8, 64), steel); i2.position.z = z; WROT.add(i2);
      for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2; const sp = box(.22, R, .22, steel, Math.cos(a) * R / 2, Math.sin(a) * R / 2, z); sp.rotation.z = a - PI / 2; WROT.add(sp); } }
    WROT.add(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 3.4, 20).rotateX(PI / 2), dk)); WROT.add(new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 4.6, 16).rotateX(PI / 2), mat('#ffd83a')));
    // bulbs
    const NB = 64; const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 8, 6), bulbM, NB * 2); let n = 0;
    for (const z of [-1.75, 1.75]) for (let k = 0; k < NB; k++) { const a = k / NB * PI * 2; _m.makeTranslation(Math.cos(a) * R, Math.sin(a) * R, z); bulbs.setMatrixAt(n++, _m); } WROT.add(bulbs);
    const gc = ['#ff4a6a', '#ffd83a', '#5ac8fa', '#7ad66a', '#b07aff', '#ff8a3a', '#2fa6b8', '#ff7ab0'];
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + PI / 8; const piv = new THREE.Group(); piv.position.set(Math.cos(a) * R * .78, Math.sin(a) * R * .78, 0); WROT.add(piv);
      piv.add(box(.25, .25, 2.9, steel, 0, 0, 0)); const G = new THREE.Group(); piv.add(G); const gm = mat(gc[k], { roughness: .55 });
      G.add(box(.18, .5, .18, steel, 0, -.25, 0)); G.add(RB(2.9, .35, 2.4, gm, 0, -.35, 0, .12)); G.add(RB(2.7, 1.15, 2.2, gm, 0, -2.75, 0, .3)); G.add(box(2.4, .12, 1.9, mat('#3a2a20'), 0, -2.15, 0));
      for (const [x, z] of [[-1.25, -1.0], [1.25, -1.0], [-1.25, 1.0], [1.25, 1.0]]) G.add(box(.12, 1.7, .12, steel, x, -1.35, z));
      gond.push({ piv, G, a }); } }
  // kids sit in gondolas 0, 2, 5
  const KG = [0, 2, 5];
  function wheel(t, x, roll, o = {}) { WHL.visible = true; WHL.position.set(x, HUB + (o.y || 0), o.z ?? WZ); WHL.rotation.set(o.rx || 0, 0, o.tilt || 0); WROT.rotation.z = roll;
    gond.forEach((g, k) => { g.G.rotation.z = -roll - (o.tilt || 0) + Math.sin(t * 3 + k) * (o.swing || .04); });
    KG.forEach((gi, j) => { const kd = kids[j]; const G = gond[gi].G; WHL.updateMatrixWorld(true); const p = G.localToWorld(V(-.3 + j * .2, -3.3, 0)); stand(kd, p.x, p.y, p.z, o.kry ?? 0, { expr: o.kexpr || 'happy', armsUp: o.kup ? .8 + Math.sin(t * 12 + j) * .15 : 0, armsOut: o.kout || 0, bob: o.kup ? Math.abs(Math.sin(t * 10 + j)) * .1 : 0 }, { s: .45, blob: false, roll: o.kroll ? Math.sin(t * 9 + j) * .15 : 0 }); }); }

  // ================= env =================
  const MODES = {
    day: { top: '#2a7fe0', mid: '#7cc4f8', bot: '#e8f6ff', fog: '#cfe6f8', fd: .0016, hs: '#f2fbff', hg: '#8a9a68', hi: 1.3, exp: 1.0, sun: 1.8, sc: '#fff2d8', gr: '#6aa84a', win: .25 },
    sunset: { top: '#3a3a8a', mid: '#f08a5a', bot: '#ffcf80', fog: '#e8a07a', fd: .0014, hs: '#ffd8b8', hg: '#5a4a40', hi: 1.1, exp: 1.0, sun: 1.5, sc: '#ffa060', gr: '#6a8a3a', win: 1.2 },
  };
  let MODE = 'day';
  let FOGK = 1;
  function post() { const P = MODES[MODE]; const u = skyM.uniforms; E.ground.material.color.set(P.gr); E.plaza.material.color.set('#f4f0ea');
    u.top.value.set(P.top); u.mid.value.set(P.mid); u.bot.value.set(P.bot); u.stars.value = 0; scene.fog.color.set(P.fog); scene.fog.density = P.fd * FOGK;
    hemi.color.set(P.hs); hemi.groundColor.set(P.hg); hemi.intensity = P.hi; renderer.toneMappingExposure = P.exp; for (const l of lanterns) l.intensity = 0;
    moonL.intensity = P.sun; moonL.color.set(P.sc); moonL.position.set(60, 100, 90); moon.material.opacity = moonCore.material.opacity = 0;
    scene.userData.winMat.emissiveIntensity = P.win; sunGlow.material.opacity = MODE === 'sunset' ? .8 : 0; sunGlow.position.set(-300, 70, -900); }
  const DAYK = (i = 1.4, c = '#fff0d8') => KC(i, c);
  const RIMW = (i = 2.0, to = V(0, 5, 0)) => rim(V(-40, 60, -90), to, i, '#fff4d8');

  // ================= particles (sparkles / dust / confetti) =================
  const conf = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(.22, .04, .14), new THREE.MeshStandardMaterial({ roughness: .7 }), 160));
  { const cols = ['#ff4a6a', '#ffd83a', '#5ac8fa', '#7ad66a', '#b07aff', '#ffffff']; for (let i = 0; i < 160; i++) conf.setColorAt(i, new THREE.Color(cols[i % 6])); }
  const cs = Array.from({ length: 160 }, (_, i) => { const r = rng(i + 9); return [r(), r(), r(), r()]; });
  function confetti(t, c, Rr = 14, h = 16, n = 160, s = 1) { conf.visible = true; conf.count = n; cs.forEach((q, i) => { if (i >= n) return; const y = c.y + h - ((t * (1.2 + q[1]) + q[2] * h) % h); _e.set(t * 3 * q[0], t * 2 + q[3] * 6, t * 4 * q[1]); _q.setFromEuler(_e); _m.compose(V(c.x + (q[0] - .5) * Rr * 2 + Math.sin(t * 2 + i) * .5, y, c.z + (q[3] - .5) * Rr * 2), _q, V(s, s, s)); conf.setMatrixAt(i, _m); }); conf.instanceMatrix.needsUpdate = true; }
  const sparkle = (t, c, R0 = 2, up = 5, op = .8, spin = 1) => { sparks.visible = true; sparks.material.opacity = op; updParticles(sparks, s => { const life = (t * .7 + s[3]) % 1; const a = s[0] * 6.283 + t * spin, r = R0 * (.3 + s[1]) * (1 - life * .5); return [c.x + Math.cos(a) * r, c.y + life * up + s[2] * .5, c.z + Math.sin(a) * r]; }); };
  const dustAt = (c, e, R0 = 8, op = .5) => { if (e <= 0 || e >= 1) return; dust.visible = true; dust.material.opacity = op * (1 - e); updParticles(dust, s => { const a = s[0] * 6.283, r = R0 * (.2 + s[1]) * eOut(e); return [c.x + Math.cos(a) * r, c.y + .5 + s[2] * 3 * eOut(e), c.z + Math.sin(a) * r * .6]; }); };
  const flare = reg(glowSprite(new THREE.Color(2.2, 1.6, .8), 6));

  // ================= HUD =================
  function tag(str, a, y = .13, col = '#ffffff', size = 120, x = .5, rot = -.05) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W * x, H * y); hg.scale(z * s, z * s); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  const proj = (v) => { const p = v.clone().project(E.camera); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; };
  const tagAt = (str, v, a, col = '#ffe14a', size = 80, rot = 0) => () => { if (a <= 0) return; const [x, y] = proj(v); tag(str, a, y / H, col, size, x / W, rot)(); };
  const arrow = (from, to, a) => () => { if (a <= 0) return; const [ax, ay] = proj(from), [bx, by] = proj(to); const z = W / 1080; hg.save(); hg.globalAlpha = clamp(a * 2); hg.strokeStyle = '#ff2d2d'; hg.fillStyle = '#ff2d2d'; hg.lineWidth = 14 * z; hg.lineCap = 'round'; hg.beginPath(); hg.moveTo(ax, ay); hg.lineTo(bx, by); hg.stroke(); const an = Math.atan2(by - ay, bx - ax); hg.translate(bx, by); hg.rotate(an); hg.beginPath(); hg.moveTo(22 * z, 0); hg.lineTo(-18 * z, -20 * z); hg.lineTo(-18 * z, 20 * z); hg.fill(); hg.restore(); };
  const sizeBar = (y0, y1, x, a, label) => () => { if (a <= 0) return; const z = W / 1080; hg.save(); hg.globalAlpha = clamp(a * 2); hg.strokeStyle = '#ffe14a'; hg.lineWidth = 8 * z; hg.beginPath(); hg.moveTo(x - 20 * z, y0); hg.lineTo(x + 20 * z, y0); hg.moveTo(x, y0); hg.lineTo(x, y1); hg.moveTo(x - 20 * z, y1); hg.lineTo(x + 20 * z, y1); hg.stroke(); hg.restore(); tag(label, a, ((y0 + y1) / 2 + 80 * z) / H, '#ffe14a', 64, (x + 110 * z) / W, 0)(); };

  // ================= captions =================
  const CAPS = [
    [0, 2.5, 'IN THIS TOWN, BIRTHDAY *WISHES* COME TRUE...'], [2.6, 4.5, '*EXACTLY* THE WAY YOU SAY THEM.'], [4.6, 6.5, 'DAD WISHED FOR *MORE HAIR*.'], [6.6, 7.9, 'HE GOT *ONE*.'],
    [8.0, 9.4, 'MAX WISHED TO *FLY*.'], [9.5, 11.2, '*ONE INCH*. FOREVER.'], [11.3, 13.5, 'ON MY *10TH* BIRTHDAY, I CLOSED MY EYES...'], [13.6, 15.5, '...AND WISHED FOR A *BIG BROTHER*.'],
    [15.6, 17.5, 'I SHOULD HAVE SAID *"OLDER"*.'], [17.6, 18.8, '*"HI, SIS!"*'], [18.9, 20.4, 'I NAMED HIM *TINY*.'], [20.5, 22.5, 'HE ATE MY CAKE. AND THE *TABLE*.'],
    [22.6, 24.3, 'HE WAS GREAT AT *HIDE AND SEEK*.'], [24.4, 26.1, 'HIS HUGS WERE... *A LOT*.'], [26.2, 27.9, 'THE TOWN WANTED HIM *GONE*.'], [28.0, 29.9, '"NEXT BIRTHDAY, *WISH HIM AWAY*."'],
    [30.0, 31.5, 'HE *HEARD*.'], [31.6, 33.5, 'THEN THE FERRIS WHEEL *BROKE LOOSE*.'], [33.6, 35.2, 'WITH KIDS STILL *INSIDE*!'], [35.3, 36.7, 'EVERYBODY *RAN*.'],
    [36.8, 38.2, "TINY *DIDN'T*."], [38.3, 39.8, 'HE *CAUGHT* IT.'], [39.9, 41.5, 'ONE INCH FROM MY *NOSE*.'], [41.6, 42.7, '*"AGAIN!"*'],
    [42.8, 44.8, 'NOW THE WHOLE TOWN *LOVES* HIM.'], [44.9, 46.9, 'HE GIVES THE BEST *RIDES*.'], [47.0, 49.1, 'THIS YEAR I WISHED FOR A *LITTLE SISTER*.'], [49.2, 50.3, '*"HI, SIS!"*'],
    [50.4, 52.6, '...*OOPS*.'],
  ];
  const DURATION = 53.0;
  const B = CAPS.map(c => c[0]);
  const SEGMENTS = [0, 1.2, ...B.slice(1), DURATION];

  // ================= recurring stagings =================
  const HX = -9.6, HZ = WZ + 2.0;            // hero frozen in the wheel's path
  const TK = V(-8, 0, -31);             // Tiny kneels here to catch (faces +x)
  const STOPX = -.4;                        // wheel hub x when caught
  const catchPose = (t, o = {}) => { kneel(tiny, TK.x, TK.z, 0, { expr: o.expr || 'determined', pitch: o.pitch ?? -.05, yaw: 0 }, { pitch: o.lean ?? .35 });
    aim(tiny, -1, V(STOPX - 4.5, HUB + 8.5, WZ - .5)); aim(tiny, 1, V(STOPX - 10.5, HUB - 1, WZ - .5)); };
  const crowdParty = (t, o = {}) => { const P = [[-11, 4, .5], [-13, 9, .9], [-8, 14, .4], [9, 5, -.6], [12, 10, -.9], [7, 15, -.3], [-16, -2, .7], [15, -1, -.7]];
    P.forEach(([x, z, ry], i) => { const c = crowd[i]; const ph = t * 8 + i; stand(c, x, 0, z, ry, o.mode === 'cheer' ? { expr: 'happy', armsUp: .8 + Math.sin(ph) * .15, bob: Math.abs(Math.sin(ph)) * .2 } : o.mode === 'shock' ? { expr: 'shock', armsOut: .3, pitch: -.3 } : o.mode === 'angry' ? { expr: 'determined', pitch: -.1 } : { expr: i % 2 ? 'happy' : 'smile', bob: Math.sin(t * 2 + i) * .03 }, o.mode === 'angry' ? { arms: [[-1.0, 0, .55], [-1.0, 0, -.55]] } : {}); }); };
  const partyProps = (cake = true) => { TBL.visible = true; TBL.position.set(TB.x, 1.7, TB.z); TBL.rotation.set(0, 0, 0); CAKE.visible = cake; BAL.visible = true; FL.visible = STR.visible = true; STAND.visible = true; };

  function frame(t) {
    for (const o of mine) o.visible = false; tear.visible = false; MODE = 'day'; FOGK = 1; candleL.intensity = 0; flare.visible = false; capeG.visible = true; for (const k of kids) k.visible = false;
    E.gold.intensity = 0; E.fx.intensity = 0; candles(10, false); bulbM.emissiveIntensity = 1.1; hair1[0].visible = true; hair1.forEach(h => h.scale.setScalar(1)); hairWave(t, .5);
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .5, env = 0;
    const seg = B.findLastIndex(b => t >= b); const lt = t - B[seg];
    FL.visible = STR.visible = true; // bunting is part of the plaza in every shot

    if (seg === 0 && t < 1.2) { // HOOK: a giant boy's face bursts up over the rooftops, right at us
      const k = eOut(lin(0, .9, lt)); STAND.visible = true; wheel(t, WX0, t * .2); FOGK = .25;
      stand(tiny, TA.x, -10 + 10 * k, TA.z, .35, { expr: lt < .6 ? 'shout' : 'happy', armsUp: .5, pitch: .3 - .2 * k }, {});
      const F = facePos(tiny); cam(V(-6 + 2 * k, 3 + 2 * k, 10 - 8 * k), F.clone().add(V(0, -4, 0)), mix(34, 48, k));
      DAYK(1.0); RIMW(1.4, F); shk = .45 * (1 - lin(0, 1.0, lt)) + .05; bloomS = .5;
      extra = tag('BIG BROTHER?!', .6 + .4 * lin(0, .2, lt), .12, '#ffe14a', 118, .5, -.06);
    } else if (seg === 0) { // flash-forward: giant hands catch a runaway Ferris wheel full of kids, one inch from the girl
      const q = t - 1.2; const k = eOut(lin(0, .35, q)); const wx = STOPX + 3.2 * (1 - k);
      wheel(t, wx, -wx / R, { kexpr: 'shock', kout: .6, swing: .25 * (1 - k) }); catchPose(t);
      stand(hero, HX, 0, HZ, PI / 2 - .25, { expr: 'brace', pitch: -.15 }, { arms: [[-.4, 0, -.3], [-.4, 0, .3]] });
      cam(V(-2 - 3 * q, 2.5, 22 + 3 * q), V(-5, 13, WZ), 64); DAYK(1.5); RIMW(2.4, V(HX, 8, WZ)); flash = .7 * Math.exp(-q * 10); shk = .35 * Math.exp(-q * 3) + .05;
      dustAt(V(STOPX, 0, WZ), q / 1.2, 9, .6);
      extra = tag('GOT IT!', lin(.25, .4, q), .1, '#ffffff', 120, .5, -.05);
    } else if (seg === 1) { // establishing: the plaza birthday party, Ferris wheel, balloons, crane down
      partyProps(); wheel(t, WX0, t * .2); crowdParty(t); candles(10, false);
      stand(hero, 0, 0, TB.z - 2.4, 0, { expr: 'happy', wave: t * 8 }); stand(dad, -2.8, 0, TB.z - 2.6, .2, { expr: 'smile' }); hairWave(t, .6); stand(max, 3.2, .08, TB.z - 2.4, -.2, { expr: 'happy' }); max.rotation.x = 0;
      confetti(t, V(0, 2, 6), 16, 18, 120);
      const k = eIO(lin(0, 1.9, lt)); cam(V(-2 + 4 * k, 22 - 15 * k, 40 - 12 * k), V(1, 6 - 1 * k, -6), 54); DAYK(1.3); RIMW(2.0, V(0, 6, 0)); bloomS = .45;
    } else if (seg === 2) { // Dad wished for more hair (bald, blows a candle on a cupcake... sparkles)
      partyProps(); wheel(t, WX0, t * .2); crowdParty(t);
      stand(dad, -6, 0, 18, .3, { expr: lt < .9 ? 'determined' : 'happy', pitch: lt < .9 ? .1 : -.15 }, { arms: [[-1.3, 0, .55], [-1.3, 0, -.55]] }); hair1[0].visible = false; hair1.forEach(h => h.scale.setScalar(.001));
      if (lt > .9) sparkle(t, facePos(dad).add(V(0, 1.2, -.5)), 1.3, 3, .7 * (1 - lin(1.5, 1.9, lt)));
      fshot(dad, { yaw: .3, dist: 5.2, dy: -.5, look: -.2, fov: 46 }); DAYK(1.5); RIMW(2.2, facePos(dad));
      extra = tagAt('✨', facePos(dad).add(V(0, 2.4, 0)), lin(.85, 1.0, lt), '#ffffff', 90, 0);
    } else if (seg === 3) { // He got ONE. (one very long, very proud hair)
      partyProps(); wheel(t, WX0, t * .2);
      const grow = eBack(lin(0, .35, lt)); stand(dad, -6, 0, 18, .3, { expr: lt > .3 ? 'laugh' : 'shock', pitch: -.2 }); hair1[0].visible = true; hairWave(t, 1); hair1.forEach(h => h.scale.setScalar(Math.max(.001, grow)));
      const F = facePos(dad); cam(F.clone().add(V(1.6, -.6, 6.6)), F.clone().add(V(0, 1.1, 0)), 44); DAYK(1.6); RIMW(2.4, F.clone().add(V(0, 2, 0)));
      extra = both(tagAt('BOING!', F.clone().add(V(-1.2, 3.6, 0)), lin(.05, .15, lt), '#ffffff', 90, -.1), tagAt('x1', F.clone().add(V(1.9, 3.2, 0)), lin(.5, .6, lt), '#ffe14a', 90, .12));
    } else if (seg === 4) { // Max wished to fly (superhero pose, cape flapping... at walking speed)
      partyProps(); wheel(t, WX0, t * .2); crowdParty(t);
      const x = -6 + lt * 3.2; stand(max, x, .25, 19, PI / 2, { expr: 'determined', walk: 0 }, { pitch: .08, arms: [[-2.9, 0, -.15], [-.3, 0, .1]] }); capeG.rotation.x = .9 + Math.sin(t * 14) * .25;
      max.userData.legL.rotation.x = .25; max.userData.legR.rotation.x = -.1;
      cam(V(x + 1.5, 3.4, 30.5), V(x + .5, 3.2, 19), 50); DAYK(1.5); RIMW(2.2, V(x, 3, 19));
      extra = tag('WHOOSH!', lin(.2, .32, lt), .12, '#ffffff', 100, .5, -.05);
    } else if (seg === 5) { // ONE INCH. FOREVER. (feet close-up + arrow)
      partyProps(); const x = -1 + lt * 1.6; stand(max, x, .3, 19, PI / 2 - .55, { expr: 'determined' }, { pitch: .08, arms: [[-2.9, 0, -.15], [-.3, 0, .1]] }); capeG.rotation.x = .9 + Math.sin(t * 14) * .25;
      max.userData.legL.rotation.x = .25; max.userData.legR.rotation.x = -.1;
      cam(V(x + .6, 1.6, 35.5), V(x + .6, 2.9, 19), 36); DAYK(1.6); RIMW(2.0, V(x, 1, 19));
      const shoe = max.userData.legR.localToWorld(V(0, -2.0, .06)); const [, y1] = proj(V(shoe.x, 0, 19.6)), [, y0] = proj(V(shoe.x, shoe.y, 19.6)); const [bx] = proj(V(x + 1.4, 0, 19.6));
      extra = both(sizeBar(y0, y1, bx, lin(.15, .3, lt), '1 INCH'), tag('...FOREVER.', lin(1.0, 1.12, lt), .16, '#ffffff', 90, .5, -.03));
    } else if (seg === 6) { // On my 10th birthday I closed my eyes (candle glow on her face)
      partyProps(); wheel(t, WX0, t * .2); candles(10, true); crowdParty(t);
      stand(hero, 0, 0, TB.z - 2.3, 0, { expr: lt > .7 ? 'laugh' : 'happy', pitch: .28 }, { arms: [[-.9, 0, .45], [-.9, 0, -.45]] });
      candleL.visible = true; candleL.intensity = 5 + Math.sin(t * 20) * .6; candleL.position.set(0, 4.2, TB.z - .8);
      const F = facePos(hero); cam(F.clone().add(V(-.4, .7, 6.2 - lt * .4)), F.clone().add(V(0, -.9, 0)), 44); DAYK(.7, '#ffe0c0'); RIMW(1.6, F); bloomS = .35;
      extra = tag('10', lin(.2, .32, lt), .14, '#ffe14a', 140, .5, -.05);
    } else if (seg === 7) { // ...and wished for a BIG brother (whoosh: she blows, sparkles fly up into the sky)
      partyProps(); wheel(t, WX0, t * .2); const blown = lt > .55; candles(10, !blown); crowdParty(t);
      stand(hero, 0, 0, TB.z - 2.3, 0, { expr: blown ? 'determined' : 'brace', pitch: .2 }, { arms: [[-.9, 0, .45], [-.9, 0, -.45]] });
      if (!blown) { candleL.visible = true; candleL.intensity = 5; candleL.position.set(0, 4.2, TB.z - .8); }
      if (blown) { const k = lin(.55, 1.9, lt); sparks.visible = true; sparks.material.opacity = .8; updParticles(sparks, s => { const a = s[0] * 6.283, r = .5 + s[1] * 2.5 * (1 - k); return [Math.cos(a + k * 6) * r, 5 + k * 30 * (.5 + s[2]) , TB.z + Math.sin(a + k * 6) * r * .6]; }); }
      const k2 = eIO(lin(.5, 1.9, lt)); cam(V(.5, 4.3 + k2 * 1.5, TB.z + 6.5 - k2 * 1.5), V(0, 3.9 + k2 * 14, TB.z - 2), mix(46, 60, k2)); DAYK(.8); RIMW(1.6, V(0, 5, TB.z)); bloomS = .4;
      extra = tagAt('BIG BROTHER', V(0, 9 + k2 * 5, TB.z - 2), lin(.65, .8, lt), '#ffe14a', 90, -.04);
    } else if (seg === 8) { // BOOM. I should have said "older" (a giant boy rises behind the houses)
      partyProps(); wheel(t, WX0, t * .2); crowdParty(t, { mode: 'shock' });
      const k = eOut(lin(0, 1.4, lt)); stand(tiny, TA.x, -30 + 30 * k, TA.z, .35, { expr: 'happy', armsUp: .35 * k, pitch: .1 }, {});
      stand(hero, 1.5, 0, TB.z - 2.3, PI + .25, { expr: 'shock', pitch: -.55 });
      cam(V(4.5, 2.4, TB.z + 4), V(-16, 24, -60), 58); DAYK(1.3); RIMW(2.4, V(TA.x, 30, TA.z)); shk = .5 * Math.exp(-lt * 2.2) + .04 * (lt < 1.4 ? 1 : 0); flash = .25 * Math.exp(-lt * 8);
      dustAt(V(TA.x, 0, TA.z + 8), lt / 1.5, 30, .6);
      extra = tag('BOOM!', lin(0, .1, lt) * (1 - lin(.9, 1.1, lt)), .1, '#ffffff', 140, .5, -.07);
    } else if (seg === 9) { // "HI, SIS!" (huge face, big wave)
      partyProps(); stand(tiny, TA.x, 0, TA.z, .35, { expr: talk(t, lt < .9, 'shout', 'happy'), wave: t * 9, pitch: .32 }, {});
      fshot(tiny, { yaw: .12, dist: 3.3, dy: -1.1, look: -.6, fov: 46 }); DAYK(1.5); RIMW(2.4, facePos(tiny)); shk = .02;
    } else if (seg === 10) { // I named him Tiny. (deadpan girl in front, giant waving behind)
      partyProps(); stand(tiny, TA.x, 0, TA.z, .35, { expr: 'happy', wave: t * 6, pitch: .25 }, {}); crowdParty(t, { mode: 'shock' });
      stand(hero, -.5, 0, TB.z - 1.0, -.1, { expr: 'neutral', pitch: -.05 }, { arms: [null, [-.25, 0, -.1]] });
      const F = facePos(hero); cam(F.clone().add(V(1.6, -.6, 8.5)), F.clone().add(V(-2.4, 3.4, 0)), 54); DAYK(1.4); RIMW(2.2, F);
      extra = tagAt('TINY', facePos(tiny).add(V(0, 9, 0)), lin(.6, .75, lt), '#ffe14a', 100, -.05);
    } else if (seg === 11) { // He ate my cake. And the table.
      wheel(t, WX0, t * .2); STAND.visible = true; BAL.visible = true; crowdParty(t, { mode: 'shock' });
      kneel(tiny, 0, -20, 0, { expr: lt > .75 ? (Math.sin(t * 14) > 0 ? 'brace' : 'laugh') : 'shout', pitch: -.12 }, {});
      const F = facePos(tiny); const k = eIO(lin(0, .7, lt)); aim(tiny, 1, F.clone().add(V(mix(12, 7, k), mix(-22, -7, k), mix(14, 9, k)))); const hpp = handPos(tiny, 1); const tp = hpp.clone().add(V(-3.2, 2.2, 1));
      TBL.visible = true; CAKE.visible = lt < 1.2; TBL.position.copy(tp); TBL.rotation.set(-.4 * k, 0, .35 * k);
      stand(hero, 3.5, 0, -1.5, PI + .3, { expr: lt > 1.2 ? 'shock' : 'worried', pitch: -.6 });
      cam(V(8, 3, 26), F.clone().add(V(-1, -9, 0)), 64); DAYK(1.4); RIMW(2.4, F);
      extra = tag(lt > 1.2 ? 'CRUNCH!' : 'CHOMP!', lin(.75, .85, lt) * (lt < 1.2 ? 1 : 1), .12, '#ffffff', 110, .5, -.06);
    } else if (seg === 12) { // He was great at hide and seek (hides behind a lantern post, covering his eyes)
      partyProps(); wheel(t, WX0, t * .2);
      const post7 = V(Math.cos(7 / 12 * PI * 2 + .13) * 31, 0, Math.sin(7 / 12 * PI * 2 + .13) * 31); const dirIn = V(-post7.x, 0, -post7.z).normalize();
      const tp = post7.clone().addScaledVector(dirIn, -9); const ry = Math.atan2(dirIn.x, dirIn.z);
      kneel(tiny, tp.x, tp.z, ry, { expr: 'happy', pitch: .15 }, {});
      const fp = facePos(tiny); aimL(tiny, -1, V(-.42, 5.3, 1.25)); aimL(tiny, 1, V(.42, 5.3, 1.25));
      [0, 1, 2].forEach(i => { const kp = post7.clone().addScaledVector(dirIn, 10 + i * 1.2).add(V(i * 2.2 - 2.2, 0, i * 1.5)); stand(crowd[i + 3], kp.x, 0, kp.z, ry + PI, { expr: 'laugh', belly: i === 1 ? 1 : 0, pitch: -.35 }, { arms: i !== 1 ? [null, [-2.0, 0, -.1]] : null }); });
      const cp = post7.clone().addScaledVector(dirIn, 50).add(V(0, 8, 0)); cam(cp, post7.clone().addScaledVector(dirIn, -4).add(V(0, 19, 0)), 58); DAYK(1.4); RIMW(2.2, fp);
      extra = both(tagAt('I SEE YOU', post7.clone().addScaledVector(dirIn, 11).add(V(0, 8, 0)), lin(.5, .62, lt), '#ffffff', 64, -.05), tagAt("YOU CAN'T SEE ME!", fp.clone().add(V(0, 9, 0)), lin(1.0, 1.12, lt), '#ffe14a', 64, .04));
    } else if (seg === 13) { // His hugs were... a lot (she's squished against his cheek)
      partyProps(); kneel(tiny, 0, -20, 0, { expr: 'laugh', pitch: .05, roll: .15 }, {});
      const F = facePos(tiny); const hp = F.clone().add(V(6.6, -3.2, 1.2)); const sq = 1 - .25 * Math.abs(Math.sin(t * 5));
      stand(hero, hp.x, hp.y - 3, hp.z, -.5, { expr: 'brace', pitch: 0 }, { sy: sq, s: 1.0, arms: [[0, 0, -.6], [0, 0, .6]], legs: [[.3, 0, 0], [-.2, 0, 0]], blob: false }); hero.scale.x = 1 + (1 - sq) * .6;
      aim(tiny, 1, hp.clone().add(V(9.5, -.5, 0))); aim(tiny, -1, hp.clone().add(V(-14, -8, 2)));
      cam(F.clone().add(V(9, -4, 30)), F.clone().add(V(3.5, -3, 0)), 46); DAYK(1.5); RIMW(2.4, F);
      extra = both(tagAt('SQUEEZE', hp.clone().add(V(0, 4, 2)), lin(.2, .3, lt), '#ffffff', 80, -.08), tagAt('♥', F.clone().add(V(-5, 5, 0)), lin(.6, .7, lt), '#ff5a7a', 100, .1));
    } else if (seg === 14) { // The town wanted him gone (angry crowd, arms crossed; broken stuff)
      partyProps(false); TBL.visible = false; wheel(t, WX0, t * .2); crowdParty(t, { mode: 'angry' });
      kneel(tiny, -2, -28, 0, { expr: 'worried', pitch: .2 }, {}); aim(tiny, 1, facePos(tiny).add(V(2, -6, 6)));
      cam(V(0, 5, 42), V(-1, 13, -8), 58); DAYK(1.3); RIMW(2.2, V(0, 5, 0));
      extra = both(tagAt('HMPH!', V(-12, 8.5, 9), lin(.3, .4, lt), '#ffffff', 70, -.1), tagAt('HMPH!', V(11, 8.5, 8), lin(.6, .7, lt), '#ffffff', 70, .1));
    } else if (seg === 15) { // "Next birthday, wish him away." (adults pointing at him; she looks down)
      partyProps(false); TBL.visible = false;
      stand(hero, 0, 0, 6, 0, { expr: 'worried', pitch: .3 });
      stand(crowd[3], -3.2, 0, 4.8, .35, { expr: 'determined', pitch: -.1 }, { arms: [null, [-1.7, 0, .5]] }); stand(crowd[4], 3.4, 0, 4.6, -.4, { expr: 'determined', pitch: -.1 }, { arms: [[-1.7, 0, -.5], null] });
      kneel(tiny, -2, -28, 0, { expr: 'worried', pitch: .2 }, {});
      const F = facePos(hero); cam(F.clone().add(V(.3, -.9, 10)), F.clone().add(V(0, -.6, 0)), 52); DAYK(1.3); RIMW(2.2, F);
    } else if (seg === 16) { // He heard. (giant sad face, a tear)
      partyProps(false); TBL.visible = false; kneel(tiny, -2, -28, 0, { expr: 'worried', pitch: .32 }, {});
      tear.visible = true; const tk = lin(.3, 1.5, lt); tear.position.set(-.42, .5 - tk * .55, .76); tear.scale.set(1 + tk * .3, 1.4 + tk * .3, .6);
      fshot(tiny, { yaw: -.15, dist: 2.4, dy: -.75, look: -.4, fov: 40 }); DAYK(1.2, '#e8eeff'); RIMW(1.8, facePos(tiny));
      extra = tag('...', lin(.8, .9, lt), .14, '#ffffff', 110, .5, 0);
    } else if (seg === 17) { // Then the Ferris wheel BROKE LOOSE (bolts snap, it drops off the stand and starts rolling)
      partyProps(false); TBL.visible = false; crowdParty(t, { mode: lt > .6 ? 'shock' : 'happy' });
      const br = lt > .6; const k = lin(.75, 1.9, lt); const x = WX0 - (br ? 9 * k * k : 0); const roll = .2 * 31.6 + (br ? (WX0 - x) / R : (lt) * .2);
      wheel(t, x, roll, { y: br ? -Math.abs(Math.sin(lin(.6, .9, lt) * PI)) * .6 : 0, tilt: br ? Math.sin(t * 9) * .03 : 0, kexpr: br ? 'shock' : 'happy', kup: !br, kout: br ? .5 : 0, swing: br ? .3 : .04 });
      if (br) sparkle(t, V(WX0, HUB, WZ + 3), 2, 3, .9 * (1 - lin(.6, 1.6, lt)), 4);
      cam(V(6, 9, 36), V(11, 9, WZ), 54); DAYK(1.4); RIMW(2.2, V(WX0, 10, WZ)); shk = br ? .3 * Math.exp(-(lt - .6) * 3) + .05 : .01;
      extra = tagAt('CRACK!', V(WX0, HUB + 4, WZ + 2), lin(.6, .7, lt) * (1 - lin(1.5, 1.7, lt)), '#ffffff', 110, -.1);
    } else if (seg === 18) { // with kids still inside! (tracking close on a tumbling gondola)
      partyProps(false); TBL.visible = false; const x = 7 - lt * 8; const roll = (WX0 - x) / R + 6.32;
      wheel(t, x, roll, { tilt: Math.sin(t * 9) * .03, kexpr: 'shock', kout: .7, swing: .3, kroll: 1 });
      const kp = kids[0].userData.head.localToWorld(V(0, .7, 0)); cam(kp.clone().add(V(1.2, .2, 9)), kp.clone().add(V(-.3, -.6, 0)), 48); bulbM.emissiveIntensity = .5; DAYK(1.5); RIMW(2.2, kp); shk = .12;
      extra = tag('AAAAH!', lin(.1, .2, lt), .13, '#ffffff', 120, .5, -.06);
    } else if (seg === 19) { // Everybody ran. (crowd sprinting at camera; she's frozen; the wheel rolls in)
      partyProps(false); TBL.visible = false; const x = 22 - lt * 8; wheel(t, x, (WX0 - x) / R + 6.32, { kexpr: 'shock', kout: .7, swing: .3 });
      crowd.slice(0, 8).forEach((c, i) => { const z0 = -10 + (i % 4) * 3, sp = 7 + (i % 3); stand(c, -12 + i * 3.4, 0, z0 + lt * sp, Math.sin(i) * .2, { expr: 'shock', walk: t * 14 + i, walkAmp: 1.0, armsUp: i % 3 === 0 ? .8 : 0 }); });
      stand(hero, HX, 0, HZ, .6, { expr: 'shock', pitch: -.1 }, { arms: [[-.3, 0, -.4], [-.3, 0, .4]] });
      cam(V(-3, 4, 24 + lt * .5), V(1, 7, WZ), 58); DAYK(1.4); RIMW(2.2, V(0, 6, WZ)); shk = .06;
    } else if (seg === 20) { // Tiny didn't. (a giant sneaker SLAMS down beside her; low angle up at his determined face)
      partyProps(false); TBL.visible = false;
      const k = eIn(lin(0, .45, lt)); const hit = lt > .45; const ik = hit ? Math.exp(-(lt - .45) * 5) : 0;
      stand(tiny, TK.x, 0, TK.z - 4, .15, { expr: 'determined', pitch: .35 }, {}); tiny.userData.legR.rotation.x = -.9 * (1 - k); tiny.userData.legL.rotation.x = .2;
      stand(hero, HX, 0, HZ, PI / 2 + .3, { expr: 'shock', pitch: -.55 });
      cam(V(HX + 2.5, 1.2, HZ + 9), V(TK.x, 30, TK.z), 62); DAYK(1.4); RIMW(2.4, facePos(tiny)); shk = .5 * ik + .02; dustAt(V(TK.x + 4, 0, TK.z), (lt - .45) / 1.2, 10, .6);
      extra = tag('STOMP!', lin(.45, .55, lt), .1, '#ffffff', 120, .5, -.06);
    } else if (seg === 21) { // He CAUGHT it. (wide: kneeling giant, hands on the wheel, sliding to a stop)
      partyProps(false); TBL.visible = false; const k = eOut(lin(0, .6, lt)); const wx = STOPX + 4 * (1 - k);
      wheel(t, wx, (WX0 - wx) / R + 6.32, { kexpr: lt > .9 ? 'happy' : 'shock', kout: .6, swing: .3 * (1 - k) + .05 });
      catchPose(t, { expr: lt > .7 ? 'happy' : 'determined' }); stand(hero, HX, 0, HZ, PI / 2 + .2, { expr: 'brace', pitch: -.2 }, { arms: [[-.4, 0, -.3], [-.4, 0, .3]] });
      cam(V(-4, 6, 30), V(-5, 14, WZ), 60); DAYK(1.4); RIMW(2.4, V(-6, 12, WZ)); shk = .35 * Math.exp(-lt * 3) + .02; dustAt(V(STOPX - 2, 0, WZ), lt / 1.2, 12, .6);
      extra = tag('SKRRRT!', lin(.05, .15, lt) * (1 - lin(1.0, 1.2, lt)), .1, '#ffffff', 110, .5, -.06);
    } else if (seg === 22) { // One inch from my nose. (profile close-up: the rim, her nose, the gap)
      partyProps(false); TBL.visible = false; wheel(t, STOPX, (WX0 - STOPX) / R + 6.32, { kexpr: 'happy' }); catchPose(t, { expr: 'happy' });
      const op = lt > 1.0; stand(hero, HX, 0, HZ, PI / 2 - .75, { expr: op ? 'shock' : 'brace', pitch: -.05 }, { arms: [[-.3, 0, -.3], [-.3, 0, .3]] });
      const F = facePos(hero); cam(F.clone().add(V(-.1, .1, 5.6)), F.clone().add(V(-.1, -.2, 0)), 42); DAYK(1.5); RIMW(2.2, F); bulbM.emissiveIntensity = .35;
      extra = op ? tag('!!', lin(1.0, 1.1, lt), .16, '#ffffff', 110, .5, 0) : null;
    } else if (seg === 23) { // "AGAIN!" (kids in the gondola cheering)
      partyProps(false); TBL.visible = false; wheel(t, STOPX, (WX0 - STOPX) / R + 6.32, { kexpr: 'laugh', kup: 1, swing: .08 }); catchPose(t, { expr: 'happy' });
      const kp = kids[1].userData.head.localToWorld(V(0, .5, 0)); cam(kp.clone().add(V(.4, .5, 6.5)), kp.clone().add(V(0, -.4, 0)), 46); bulbM.emissiveIntensity = .4; DAYK(1.5); RIMW(2.2, kp);
      confetti(t, kp.clone().add(V(0, -3, 0)), 6, 8, 60, .8);
      extra = tag('AGAIN!', lin(0, .1, lt), .14, '#ffe14a', 140, .5, -.06);
    } else if (seg === 24) { // Now the whole town loves him. (cheering crowd around him, confetti, he blushes)
      partyProps(false); TBL.visible = false; STAND.visible = true; wheel(t, WX0, 0);
      kneel(tiny, 0, -24, 0, { expr: 'happy', pitch: .15 }, {}); aim(tiny, 1, facePos(tiny).add(V(2, -2, 3)));
      crowdParty(t, { mode: 'cheer' }); stand(hero, 0, 0, 4, PI, { expr: 'happy', armsUp: .9 });
      kids.forEach((kd, j) => stand(kd, -4 + j * 4, 0, 1 + (j % 2) * 2, PI + (j - 1) * .3, { expr: 'laugh', armsUp: .8 + Math.sin(t * 12 + j) * .15, bob: Math.abs(Math.sin(t * 10 + j)) * .15 }));
      confetti(t, V(0, 4, 0), 14, 20, 160);
      cam(V(-3 + lt * 1.2, 8, 35), V(0, 15, -12), 62); DAYK(1.4); RIMW(2.2, V(0, 10, -10)); bloomS = .45;
      extra = tagAt('♥', facePos(tiny).add(V(8, 5, 0)), lin(.5, .62, lt), '#ff5a7a', 110, .1);
    } else if (seg === 25) { // He gives the best rides. (sunset: walking with kids on his shoulders)
      MODE = 'sunset'; FL.visible = STR.visible = true; STAND.visible = true; wheel(t, WX0, t * .2);
      const wz = 10 - lt * 2; stand(tiny, -12 + lt * 2, 0, -22, .9, { expr: 'laugh', walk: t * 2.2, walkAmp: .35, pitch: .1 }, {});
      tiny.updateMatrixWorld(true); const sh = [V(-1.5, 3.95, .1), V(1.5, 3.95, .1), V(0, 5.6, -.1)];
      kids.forEach((kd, j) => { const p = (j < 2 ? tiny : tiny.userData.head).localToWorld(j < 2 ? sh[j] : V(0, 1.6, -.1)); stand(kd, p.x, p.y, p.z, .9, { expr: 'laugh', armsUp: .8 + Math.sin(t * 10 + j) * .15, sit: j < 2 }, { blob: false }); });
      stand(hero, -2 + lt * 3, 0, -10, .9, { expr: 'happy', walk: t * 8, walkAmp: .6 });
      const hp = tiny.userData.armR; tiny.userData.armR.rotation.set(-.4, 0, .25);
      cam(V(18, 6, 38), V(-8, 20, -20), 54); keyFrom(10, 8, 4, 1.5, '#ffc090'); rim(V(-300, 70, -900), V(-6, 20, -50), 3.2, '#ffb070'); bloomS = .65;
    } else if (seg === 26) { // This year I wished for a LITTLE sister (11 candles; Tiny right behind her)
      partyProps(); candles(11, lt < .9); kneel(tiny, 0, -26, 0, { expr: 'happy', pitch: .3 }, {});
      stand(hero, 0, 0, TB.z - 2.3, 0, { expr: lt < .9 ? 'brace' : 'smile', pitch: .2 }, { arms: [[-.9, 0, .45], [-.9, 0, -.45]] });
      if (lt < .9) { candleL.visible = true; candleL.intensity = 5; candleL.position.set(0, 4.2, TB.z - .8); }
      if (lt > .9) sparkle(t, V(0, 5.5, TB.z - .5), 1.5, 3, .8 * (1 - lin(1.6, 2.0, lt)));
      cam(V(-1.2, 5, TB.z + 16), V(0, 13, TB.z - 10), 60); DAYK(1.4); RIMW(2.2, V(0, 6, TB.z)); bloomS = .55;
      extra = tag('11', lin(.1, .22, lt), .11, '#ffe14a', 130, .5, -.05);
    } else if (seg === 27) { // "Hi, sis!" (a thumb-sized sister on her palm, waving)
      partyProps(); kneel(tiny, 0, -26, 0, { expr: 'shock', pitch: .4 }, {});
      stand(hero, 5.2, 0, TB.z + .8, -.2, { expr: 'shock', pitch: .45 }, { arms: [[-.2, 0, .1], [-1.35, -.2, -.1]] });
      const hp = hero.userData.armR.localToWorld(V(0, -1.62, .48)); const pop = eBack(lin(0, .3, lt));
      stand(sis, hp.x, hp.y, hp.z, -.2, { expr: talk(t, lt > .1 && lt < .8, 'shout', 'happy', 7), wave: t * 12 }, { s: .16 * Math.max(.01, pop), blob: false });
      flash = .35 * Math.exp(-lt * 9);
      cam(hp.clone().add(V(-.5, .75, 3.4)), hp.clone().add(V(0, .55, 0)), 38); DAYK(1.6); RIMW(2.2, hp);
      extra = tagAt('POOF!', hp.clone().add(V(-.6, 1.4, 0)), lin(0, .08, lt) * (1 - lin(.5, .7, lt)), '#ffffff', 80, -.1);
    } else { // ...Oops. (her deadpan face; Tiny cracking up behind; THE END)
      partyProps(); kneel(tiny, 6, -14, -.2, { expr: 'laugh', pitch: .25, roll: Math.sin(t * 6) * .05 }, {});
      stand(hero, 5.2, 0, TB.z + .8, -.2, { expr: 'worried', pitch: -.05 }, { arms: [[-.2, 0, .1], [-1.35, -.2, -.1]] });
      const hp = hero.userData.armR.localToWorld(V(0, -1.62, .48)); stand(sis, hp.x, hp.y, hp.z, -.2, { expr: 'happy', wave: t * 10 }, { s: .16, blob: false });
      const F = facePos(hero); cam(F.clone().add(V(-1.4, -1.2, 9)), F.clone().add(V(-.2, 2.6, 0)), 52); DAYK(1.4); RIMW(2.2, F);
      extra = tag('THE END', lin(1.4, 1.55, lt), .82, '#ffe14a', 96, .5, -.03); fade = sm(52.55, 53.0, t) * .6;
    }
    return { env, flash, fade, extra, shk, bloomS, post };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
