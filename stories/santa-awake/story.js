// Story: In This Town, Santa Won't Land If One Kid Is Awake (standalone, Christmas Eve)
// Rule: if even one kid is awake on Christmas Eve, Santa's sleigh only circles the clock tower (the tower counts: AWAKE 1) and leaves.
// The narrator (boy, sky-blue star pajamas, navy nightcap) has never slept on Christmas Eve. The town tries warm milk, Grandpa's
// boring story (Grandpa falls asleep) and a lullaby (now EVERYBODY is awake: 214). Then Santa falls asleep and the sleigh falls.
// The boy knows those reindeer: every year he waved, and the little one, Biscuit, waved back. "BISCUIT! PULL UP!" They land on
// his roof. "You never sleep either, huh?" "Never." "Want a job?" Now every Christmas Eve he drives, and Santa finally sleeps.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, rng, mergeGeometries,
    scene, skyM, hemi, renderer, lanterns, ground, plaza, tower, crowd, makeAvatar, poseAvatar, blob, particles, updParticles,
    canvas, glowSprite, moon, moonCore } = E;
  const PI = Math.PI;
  const mine = [];
  const reg = (o, par = scene) => { par.add(o); mine.push(o); return o; };
  const RG = (w, h, d, r = .2) => new RoundedBoxGeometry(w, h, d, 2, Math.max(.01, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)));
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(RG(w, h, d, r), m); o.position.set(x, y, z); return o; };
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const norm = g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; };
  const addG = (map, m, g) => { if (!map.has(m)) map.set(m, []); map.get(m).push(norm(g)); };
  const merged = (map, par) => { for (const k of map.keys()) par.add(new THREE.Mesh(mergeGeometries(map.get(k)), k)); };
  const bg = (w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateZ(rz); g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z); return g; };
  const _m = new THREE.Matrix4(), _c = new THREE.Color(), _q = new THREE.Quaternion();
  const cache = {};
  const planeM = () => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .8 });
  const setMap = (m, tx) => { if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } };
  const talk = (t, on, a = 'open', b = 'o', hz = 8) => on ? ((Math.sin(t * hz * 2) > -.1) ? a : b) : null;

  // ================= snowy night town =================
  ground.material.color.set('#dfe7f3'); plaza.visible = false;
  for (const o of [...scene.children, ...tower.children]) {
    if (!o.isMesh || !o.material || !o.material.color) continue; const m = o.material, hex = m.color.getHexString();
    if (m.flatShading && ['5a2d2a', '3a3f55', '4d3326', '2f4040'].includes(hex)) m.color.set('#eef3fb');
    if (m.flatShading && hex === '2c3d4e') m.color.set('#9fb0c8');
  }
  const hands = tower.children.filter(o => o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01);
  const hand = (o, a, len) => { o.position.set(Math.sin(a) * len / 2, 35 + Math.cos(a) * len / 2, o.position.z); o.rotation.set(0, 0, -a); };
  const clockSet = (h, m) => { const [h1, h2] = hands[0].geometry.parameters.height > 2.3 ? hands : [hands[1], hands[0]]; hand(h1, m / 60 * PI * 2, 2.6); hand(h2, ((h % 12) + m / 60) / 12 * PI * 2, 2.0); };
  // the AWAKE counter on the tower (textures are made lazily: the font is only ready once rendering starts)
  const cntM = new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(1.2, 1.2, 1.2) });
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.2), cntM); p.position.set(0, 26.4, 6.09); tower.add(p); }
  const cntTex = n => cache['c' + n] || (cache['c' + n] = (() => { const c = canvas(512, 256), g = c.getContext('2d');
    g.fillStyle = '#c9a227'; g.beginPath(); g.roundRect(0, 0, 512, 256, 30); g.fill(); g.fillStyle = '#17110c'; g.beginPath(); g.roundRect(14, 14, 484, 228, 22); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd36a'; g.font = 'bold 50px Pop'; g.fillText('AWAKE', 256, 58);
    g.font = 'bold 150px Pop'; g.fillStyle = n === 0 ? '#8dffa8' : '#ffcf4a'; g.fillText(String(n), 256, 168); return T(c); })());
  let numTexOK = false;
  function initLazy() { if (numTexOK) return; numTexOK = true;
    const c = canvas(512, 512), g = c.getContext('2d'); g.fillStyle = '#2a1e18'; g.font = 'bold 64px Pop'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; g.fillText(String(i), 256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); } g.lineWidth = 14; g.strokeStyle = '#2a1e18'; g.beginPath(); g.arc(256, 256, 248, 0, 7); g.stroke(); g.fillStyle = '#2a1e18'; g.beginPath(); g.arc(256, 256, 18, 0, 7); g.fill();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 6.6), new THREE.MeshBasicMaterial({ map: T(c), transparent: true, depthWrite: false })); p.position.set(0, 35, 5.08); tower.add(p);
    drawingTex(); bookTex(); }

  // ================= town tree (small, beside the square) =================
  const TR = reg(new THREE.Group()); TR.position.set(-19, 0, -15); TR.scale.setScalar(.62); const TH = 36.5;
  const bulbsT = []; const PAL = [[2.6, .5, .4], [2.6, 1.9, .55], [.6, 1.2, 2.8], [.6, 2.4, .9], [2.6, 2.3, 1.9], [2.4, .9, 2.2]].map(a => new THREE.Color(...a));
  { const M = new Map(), r = rng(12); const g1 = mat('#1d6b3d', { roughness: .9, flatShading: true }), g2 = mat('#2a8048', { roughness: .9, flatShading: true }), sn = mat('#f2f6ff', { roughness: .9 }), bark = mat('#6b4426', { roughness: 1 });
    addG(M, bark, bg(3.2, 4, 3.2, 0, 2, 0)); const N = 9;
    for (let i = 0; i < N; i++) { const s = mix(21, 3.6, i / (N - 1)), y = 3.2 + i * 3.75, ry = (i % 2) * PI / 4;
      addG(M, i % 2 ? g2 : g1, bg(s, 4.0, s, 0, y + 2.0, 0, 0, ry)); addG(M, sn, bg(s * .62, .35, s * .62, 0, y + 4.05, 0, 0, ry));
      for (let k = 0; k < 6; k++) { const a = r() * PI * 2, q = s * .5 * (.6 + r() * .35); addG(M, sn, bg(1 + r(), .25, .8 + r() * .6, Math.sin(a) * q, y + 4.05, Math.cos(a) * q, 0, a)); }
      const per = Math.max(6, Math.round(s * 1.25)); for (let k = 0; k < per * 4; k++) { const side = Math.floor(k / per), u = (k % per + .5) / per - .5; let x = u * s, z = s / 2 + .15; for (let q = 0; q < side; q++) { const nx = -z, nz = x; x = nx; z = nz; } const c = Math.cos(ry), sn2 = Math.sin(ry); bulbsT.push([x * c + z * sn2, y + .55 + (k % 2) * .25, -x * sn2 + z * c, (k + i) % PAL.length]); }
    }
    merged(M, TR);
    const orn = ['#e8343a', '#ffc634', '#3f8fe0', '#e8e8f0'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .35, emissive: c, emissiveIntensity: .12 }));
    const OM = new Map(); for (let i = 0; i < N - 1; i++) { const s = mix(21, 3.6, i / (N - 1)), y = 3.2 + i * 3.75, ry = (i % 2) * PI / 4; for (let k = 0; k < 4; k++) { const a = ry + PI / 4 + k * PI / 2, q = s * .7; addG(OM, orn[(i + k) % 4], RG(1.1, 1.1, 1.1, .45).translate(Math.sin(a) * q, y + .4, Math.cos(a) * q)); } }
    merged(OM, TR);
  }
  const bulbMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const tBulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .5, .5), bulbMat, bulbsT.length); TR.add(tBulbs);
  bulbsT.forEach((b, i) => { _m.makeTranslation(b[0], b[1], b[2]); tBulbs.setMatrixAt(i, _m); tBulbs.setColorAt(i, PAL[b[3]]); });
  const starM = new THREE.MeshStandardMaterial({ color: '#ffd04a', emissive: '#ffb21a', emissiveIntensity: 2, roughness: .4 });
  { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, r = i % 2 ? 1.25 : 3; const p = [Math.sin(a) * r, Math.cos(a) * r]; i ? s.lineTo(...p) : s.moveTo(...p); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelSize: .2, bevelThickness: .2, bevelSegments: 1 }); g.translate(0, 0, -.5); const st = new THREE.Mesh(g, starM); st.position.set(0, TH + 3.2, 0); TR.add(st); }
  function treeLights(t, k = 1) { for (let i = 0; i < bulbsT.length; i++) { _c.copy(PAL[bulbsT[i][3]]).multiplyScalar(k * (.82 + .18 * Math.sin(t * 3.1 + i * 1.7))); tBulbs.setColorAt(i, _c); } tBulbs.instanceColor.needsUpdate = true; }

  // ================= the boy's house (front faces the square, -z) =================
  const HX0 = -5, HX1 = 15, HZ0 = 32, HZ1 = 40, F2 = 6.6, EAVE = 13.6, RIDGE = 17.6, RZ = 36; // ridge along x at z=36
  const W1 = [-.8, 2.8, 8.8, 12.2]; // bedroom window (open), x0 x1 y0 y1
  const HOUSE = reg(new THREE.Group());
  const winH = new THREE.MeshStandardMaterial({ color: '#ffd58a', emissive: '#ffb450', emissiveIntensity: 1.6, roughness: .5 });
  const wallpaper = (() => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#a9c4ec'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c9dcf6'; for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { const ox = x + ((y / 64) % 2) * 32 + 16, oy = y + 22; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? 4 : 10; g.lineTo(ox + Math.cos(a) * r, oy + Math.sin(a) * r); } g.fill(); } const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })();
  const planks = (() => { const c = canvas(256, 256), g = c.getContext('2d'), r = rng(4); for (let i = 0; i < 8; i++) { const v = 120 + r() * 30; g.fillStyle = `rgb(${v},${v * .62 | 0},${v * .38 | 0})`; g.fillRect(0, i * 32, 256, 31); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 32 + 30, 256, 2); g.fillRect(r() * 256, i * 32, 2, 32); } const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })();
  { const M = new Map(); const pl = mat('#efe2c8', { roughness: .95 }), tim = mat('#6b4426', { roughness: .9 }), roof = mat('#8a2e2a', { roughness: .85 }), snowM = mat('#f4f7ff', { roughness: .9 }), sh = mat('#2f8a7a', { roughness: .8 }), door = mat('#2f6b45', { roughness: .8 }), brick = mat('#8a4a3a', { roughness: .95 });
    // a wall in the xy plane with rectangular holes
    const wallXY = (x0, x1, y0, y1, z0, z1, holes, m) => { const xs = [...new Set([x0, x1, ...holes.flatMap(h => [h[0], h[1]])])].sort((a, b) => a - b);
      for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1], mid = (a + b) / 2; const hs = holes.filter(h => h[0] < mid && h[1] > mid).sort((p, q) => p[2] - q[2]); let y = y0;
        const put = (ya, yb) => { if (yb - ya > .01) addG(M, m, bg(b - a, yb - ya, z1 - z0, mid, (ya + yb) / 2, (z0 + z1) / 2)); };
        for (const h of hs) { put(y, h[2]); y = h[3]; } put(y, y1); } };
    const W2 = [8.6, 11.4, 8.8, 12.2], W3 = [-2.6, .4, 1.6, 4.4], W4 = [10, 13, 1.6, 4.4], DR = [4.0, 6.4, 0, 4.6];
    wallXY(HX0, HX1, 0, EAVE, HZ0, HZ0 + .6, [W1, W2, W3, W4, DR], pl);
    addG(M, pl, bg(20, EAVE, .6, 5, EAVE / 2, HZ1 - .3)); for (const x of [HX0 + .3, HX1 - .3]) addG(M, pl, bg(.6, EAVE, 8, x, EAVE / 2, 36));
    addG(M, pl, bg(.4, EAVE - F2, 7, 6.2, (EAVE + F2) / 2, 36)); // bedroom partition
    addG(M, tim, bg(20.2, .5, .8, 5, F2 - .1, HZ0 + .2)); for (const x of [HX0 + .2, HX1 - .2]) addG(M, tim, bg(.5, EAVE, .8, x, EAVE / 2, HZ0 + .2));
    // gables
    for (const x of [HX0, HX1 - .6]) { const s = new THREE.Shape(); s.moveTo(-4, 0); s.lineTo(4, 0); s.lineTo(0, RIDGE - EAVE); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .6, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(x, EAVE, RZ); addG(M, pl, g); }
    // roof slabs + snow
    const run = 4.8, rise = RIDGE - EAVE + .4, a = Math.atan2(rise, run), Lr = Math.hypot(run, rise) + .3;
    for (const s of [-1, 1]) { const cz = RZ + s * run / 2, cy = EAVE - .2 + rise / 2; addG(M, roof, bg(21.6, .45, Lr, 5, cy, cz, s < 0 ? -a : a)); addG(M, snowM, bg(21.2, .4, Lr - .2, 5, cy + .38 * Math.cos(a), cz + s * .38 * Math.sin(a), s < 0 ? -a : a)); }
    addG(M, snowM, bg(21.2, .5, .9, 5, RIDGE + .55, RZ));
    // chimney
    addG(M, brick, bg(1.8, 4.6, 1.8, 13.4, RIDGE + .9, 37.6)); addG(M, snowM, bg(2.1, .45, 2.1, 13.4, RIDGE + 3.3, 37.6));
    // window frames + shutters
    const frame = (h, open) => { const [x0, x1, y0, y1] = h, cx = (x0 + x1) / 2, w = x1 - x0, hh = y1 - y0; addG(M, tim, bg(w + .6, .3, .5, cx, y0 - .15, HZ0 - .1)); addG(M, tim, bg(w + .6, .3, .4, cx, y1 + .15, HZ0 - .05)); for (const x of [x0 - .15, x1 + .15]) addG(M, tim, bg(.3, hh + .6, .4, x, (y0 + y1) / 2, HZ0 - .05));
      addG(M, snowM, bg(w + .7, .22, .7, cx, y0 + .06, HZ0 - .3)); for (const s of [-1, 1]) addG(M, sh, bg(w * .48, hh + .2, .18, s < 0 ? x0 - .3 - w * .24 : x1 + .3 + w * .24, (y0 + y1) / 2, HZ0 - .15));
      if (!open) { addG(M, winH, bg(w, hh, .12, cx, (y0 + y1) / 2, HZ0 + .3)); addG(M, tim, bg(.18, hh, .16, cx, (y0 + y1) / 2, HZ0 + .2)); addG(M, tim, bg(w, .18, .16, cx, (y0 + y1) / 2, HZ0 + .2)); } };
    frame(W1, true); frame(W2); frame(W3); frame(W4);
    addG(M, door, bg(2.4, 4.6, .3, 5.2, 2.3, HZ0 + .35)); addG(M, tim, bg(3.0, .35, .5, 5.2, 4.75, HZ0 - .05));
    // wreath on the door
    for (let i = 0; i < 12; i++) { const an = i / 12 * PI * 2; addG(M, mat('#2a7a3a', { roughness: .9 }), bg(.42, .42, .3, 5.2 + Math.sin(an) * .62, 3.2 + Math.cos(an) * .62, HZ0 - .05, 0, 0, an)); }
    addG(M, mat('#d8262e'), bg(.5, .32, .32, 5.2, 2.55, HZ0 - .12));
    // interior: floor, ceiling, wallpaper, partition
    const flM = new THREE.MeshStandardMaterial({ map: planks, roughness: .85 }), wpM = new THREE.MeshStandardMaterial({ map: wallpaper, roughness: .95 });
    addG(M, tim, bg(19, .3, 7.4, 5, F2 - .15, 36));
    merged(M, HOUSE);
    const pl2 = (w, h, m, x, y, z, ry, rx = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0, 'YXZ'); HOUSE.add(p); return p; };
    pl2(10.6, 7.4, flM, .9, F2 + .01, 36, 0, -PI / 2); pl2(10.6, 7.4, mat('#e8e0d4'), .9, EAVE - .02, 36, 0, PI / 2);
    pl2(10.6, 7, wpM, .9, (F2 + EAVE) / 2, HZ1 - .62, PI); pl2(7, 7, wpM, HX0 + .62, (F2 + EAVE) / 2, 36, PI / 2); pl2(7, 7, wpM, 5.98, (F2 + EAVE) / 2, 36, -PI / 2);
    // front wall inside, with the window hole
    { const s = new THREE.Shape(); s.moveTo(HX0 + .6, F2); s.lineTo(6, F2); s.lineTo(6, EAVE); s.lineTo(HX0 + .6, EAVE); s.closePath(); const h = new THREE.Path(); h.moveTo(W1[0], W1[2]); h.lineTo(W1[0], W1[3]); h.lineTo(W1[1], W1[3]); h.lineTo(W1[1], W1[2]); h.closePath(); s.holes.push(h);
      const g = new THREE.ShapeGeometry(s); const m = new THREE.Mesh(g, wpM); m.position.z = HZ0 + .62; HOUSE.add(m); }
  }
  // eave lights (colored bulbs) along the front
  const eaveB = []; for (let i = 0; i < 34; i++) eaveB.push([HX0 - .4 + i * .64, EAVE - .55 - Math.sin((i % 6) / 6 * PI) * .35, HZ0 - 1.0, i % PAL.length]);
  const eBulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(.32, .32, .32), bulbMat, eaveB.length); HOUSE.add(eBulbs);
  eaveB.forEach((b, i) => { _m.makeTranslation(b[0], b[1], b[2]); eBulbs.setMatrixAt(i, _m); _c.copy(PAL[b[3]]).multiplyScalar(.8); eBulbs.setColorAt(i, _c); });
  // bedroom furniture
  const ROOM = reg(new THREE.Group());
  const BP = V(-2.6, 6.58, 38.1);
  { const wood = mat('#8a5a32', { roughness: .85 }), sheet = mat('#f6f2ea', { roughness: .95 }), quilt = (() => { const c = canvas(256, 256), g = c.getContext('2d'); const cols = ['#d84a4a', '#3a8a5a', '#f2c84a', '#4a7ad8']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = cols[(x + y) % 4]; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = '#fff6e0'; g.lineWidth = 4; g.setLineDash([8, 6]); g.strokeRect(x * 64 + 5, y * 64 + 5, 54, 54); } return new THREE.MeshStandardMaterial({ map: T(c), roughness: .95 }); })();
    ROOM.add(RB(3.6, .9, 5.6, wood, -2.6, F2 + .45, 36.6, .12)); ROOM.add(RB(3.3, .7, 5.3, sheet, -2.6, F2 + 1.2, 36.6, .2)); ROOM.add(RB(3.6, 3.6, .45, wood, -2.6, F2 + 1.8, 39.15, .15)); ROOM.add(RB(3.5, 1.1, .4, wood, -2.6, F2 + 1.2, 34.0, .12));
    ROOM.add(RB(2.5, .7, 1.1, sheet, -2.6, F2 + 1.8, 38.75, .3)); ROOM.add(RB(3.5, 1.1, 3.3, quilt, -2.6, F2 + 2.05, 36.0, .3));
    ROOM.add(RB(1.7, 1.9, 1.6, wood, .1, F2 + .95, 38.6, .1)); ROOM.add(box(.28, .7, .28, mat('#fff8e8'), -.2, F2 + 2.25, 38.6)); ROOM.add(box(.5, .12, .5, mat('#c9a227'), -.2, F2 + 1.95, 38.6));
    const fl = new THREE.Mesh(new THREE.BoxGeometry(.16, .28, .16), new THREE.MeshStandardMaterial({ color: '#ffb040', emissive: '#ff9020', emissiveIntensity: 2.2 })); fl.position.set(-.2, F2 + 2.75, 38.6); ROOM.add(fl);
    // armchair for Grandpa
    const ch = mat('#7a3a5a', { roughness: .9 }); const AC = new THREE.Group(); AC.position.set(2.6, F2, 37.7); AC.rotation.y = -2.1; ROOM.add(AC); AC.userData.isChair = true;
    AC.add(RB(3.0, 1.4, 2.6, ch, 0, .9, 0, .25)); AC.add(RB(3.0, 2.8, .7, ch, 0, 2.2, -1.1, .25)); for (const s of [-1, 1]) AC.add(RB(.6, 1.0, 2.6, ch, s * 1.4, 1.9, 0, .2));
    // rug
    const rug = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), mat('#c84a4a', { roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(1.2, F2 + .03, 36.0); ROOM.add(rug);
  }
  const roomLight = new THREE.PointLight('#ffb870', 0, 22, 1.6); roomLight.position.set(.4, F2 + 4.6, 37.0); scene.add(roomLight);
  // the boy's drawings on the wall above the bed (lazy: text)
  const drawM = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ roughness: .9, transparent: true }));
  [[-3.9, 11.4, .1], [-2.1, 12.1, -.06], [-.7, 11.2, .08]].forEach(([x, y, r], i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), drawM[i]); p.position.set(x, y, HZ1 - .66); p.rotation.set(0, PI, r); ROOM.add(p); });
  function drawingTex() { const mk = (f) => { const c = canvas(256, 205), g = c.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 256, 205); g.lineWidth = 6; g.lineCap = 'round'; f(g); return T(c); };
    drawM[0].map = mk(g => { g.strokeStyle = '#8a5a32'; g.beginPath(); g.ellipse(128, 120, 60, 34, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(190, 80, 22, 0, 7); g.stroke(); for (const x of [90, 110, 150, 166]) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x, 185); g.stroke(); } g.beginPath(); g.moveTo(186, 58); g.lineTo(176, 30); g.moveTo(198, 58); g.lineTo(210, 30); g.stroke(); g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(196, 78, 5, 0, 7); g.fill(); g.fillStyle = '#d8262e'; g.font = 'bold 34px Pop'; g.fillText('BISCUIT', 20, 40); });
    drawM[1].map = mk(g => { g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(150, 90, 60, 0, 7); g.fill(); g.strokeStyle = '#d8262e'; g.beginPath(); g.moveTo(40, 150); g.quadraticCurveTo(90, 190, 140, 150); g.stroke(); g.strokeStyle = '#8a5a32'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(170 + i * 28, 140 - i * 10, 12, 7, 0, 0, 7); g.stroke(); } g.fillStyle = '#2a4fb0'; g.font = 'bold 28px Pop'; g.fillText('SANTA', 20, 40); });
    drawM[2].map = mk(g => { g.strokeStyle = '#2a1a14'; for (let i = 0; i < 8; i++) { const x = 40 + (i % 4) * 26 + Math.floor(i / 4) * 120; g.beginPath(); g.moveTo(x, 70); g.lineTo(x + 6, 160); g.stroke(); } g.beginPath(); g.moveTo(26, 140); g.lineTo(136, 90); g.stroke(); g.fillStyle = '#2a1a14'; g.font = 'bold 28px Pop'; g.fillText('YEARS AWAKE', 22, 40); });
    drawM.forEach(m => m.needsUpdate = true); }

  // ================= faces =================
  function hface(o) { const k = 'h' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 512), g = c.getContext('2d'); g.scale(2, 2); g.lineCap = g.lineJoin = 'round';
    const ink = '#2a1a14', ex = [78, 178], ey = 122, eye = o.eye || 'open', look = o.look || [0, 0], my = o.my || 196;
    if (o.beard) { g.fillStyle = '#fbfbf6'; g.beginPath(); g.moveTo(0, 150); g.lineTo(256, 150); g.lineTo(256, 256); g.lineTo(0, 256); g.closePath(); g.fill(); for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(4 + i * 27.6, 152 + (i % 2) * 5, 17, 0, 7); g.fill(); } }
    if (o.bags) { g.fillStyle = 'rgba(70,30,100,.32)'; for (const x of ex) { g.beginPath(); g.ellipse(x, ey + 36, 21, 7, 0, 0, PI); g.fill(); } }
    if (o.blush || o.cheeks) { g.fillStyle = o.cheeks ? 'rgba(235,80,90,.6)' : `rgba(240,100,110,${.4 * (o.blush || 1)})`; for (const x of [42, 214]) { g.beginPath(); g.ellipse(x, o.cheeks ? 146 : 166, o.cheeks ? 22 : 16, o.cheeks ? 15 : 8, 0, 0, 7); g.fill(); } }
    for (let i = 0; i < 2; i++) { const x = ex[i], s = i ? 1 : -1, kind = (eye === 'wink' && i === 1) ? 'happy' : eye;
      if (kind === 'happy') { g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 22, ey + 8); g.quadraticCurveTo(x, ey - 20, x + 22, ey + 8); g.stroke(); }
      else if (kind === 'closed') { g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 22, ey + 2); g.quadraticCurveTo(x, ey + 17, x + 22, ey + 2); g.stroke(); g.lineWidth = 4; for (const q of [-12, 0, 12]) { g.beginPath(); g.moveTo(x + q, ey + 9 + (q ? 0 : 2)); g.lineTo(x + q * 1.25, ey + 17); g.stroke(); } }
      else if (kind === 'squeeze') { g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x + s * 22, ey - 12); g.lineTo(x - s * 18, ey + 4); g.lineTo(x + s * 22, ey + 20); g.stroke(); }
      else { const big = kind === 'wide' ? 1.2 : kind === 'shock' ? 1.18 : 1, rx = 22 * big, ry = 28 * big;
        g.save(); g.translate(x, ey); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, 7); g.clip();
        const ir = kind === 'shock' ? 9 : kind === 'wide' ? 16 : 18, px = look[0] * 8, py = 6 + look[1] * 9;
        const gr = g.createLinearGradient(0, py - ir, 0, py + ir); gr.addColorStop(0, '#1d0f08'); gr.addColorStop(.55, o.iris || '#7a4a22'); gr.addColorStop(1, '#f0c27a');
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, ir, 0, 7); g.fill(); g.fillStyle = '#120804'; g.beginPath(); g.arc(px, py, ir * .45, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px - ir * .4, py - ir * .5, ir * .4, 0, 7); g.fill(); g.beginPath(); g.arc(px + ir * .45, py + ir * .4, ir * .18, 0, 7); g.fill();
        if (kind === 'half') { g.fillStyle = o.skin || '#7a4a2e'; g.fillRect(-rx - 3, -ry - 3, rx * 2 + 6, ry + 4); }
        g.restore(); g.strokeStyle = ink; g.lineWidth = 6.5; g.beginPath(); g.ellipse(0, 2, rx + 1, ry + 1, 0, PI * 1.08, PI * 1.92); g.stroke();
        if (kind === 'half') { g.lineWidth = 6; g.beginPath(); g.moveTo(-rx - 1, 1); g.lineTo(rx + 1, 1); g.stroke(); }
        g.lineWidth = 4; g.beginPath(); g.moveTo(s * (rx - 1), -10 * big); g.lineTo(s * (rx + 7), -17 * big); g.stroke(); g.restore(); }
      const b = o.brow || 0, by = 74 - (eye === 'wide' || eye === 'shock' ? 9 : 0); g.strokeStyle = o.browC || ink; g.lineWidth = o.browW || 8;
      g.beginPath(); g.moveTo(x - s * 20, by + b * 12); g.quadraticCurveTo(x, by - 6, x + s * 22, by - b * 6 - 3); g.stroke(); }
    if (o.glasses) { g.strokeStyle = '#3a2a1a'; g.lineWidth = 5; for (const x of ex) { g.beginPath(); g.arc(x, ey + 2, 34, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(112, 118); g.quadraticCurveTo(128, 110, 144, 118); g.stroke(); }
    g.strokeStyle = ink; g.fillStyle = '#5a1e1e'; g.lineWidth = 6; const mk = o.mouth || 'smile';
    if (mk === 'smile') { g.beginPath(); g.moveTo(108, my - 4); g.quadraticCurveTo(128, my + 16, 148, my - 4); g.stroke(); }
    else if (mk === 'grin') { g.beginPath(); g.moveTo(98, my - 10); g.lineTo(158, my - 10); g.quadraticCurveTo(156, my + 28, 128, my + 28); g.quadraticCurveTo(100, my + 28, 98, my - 10); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 17, 14, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(103, my - 8, 50, 7); }
    else if (mk === 'o' || mk === 'snore' || mk === 'sip') { const r = mk === 'sip' ? 7 : mk === 'snore' ? 9 : 11; g.beginPath(); g.ellipse(128, my + 4, r, r * 1.3, 0, 0, 7); g.fill(); g.stroke(); }
    else if (mk === 'open' || mk === 'sing') { g.beginPath(); g.ellipse(128, my + 4, mk === 'sing' ? 15 : 19, mk === 'sing' ? 19 : 15, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 12, 10, 5, 0, 0, 7); g.fill(); }
    else if (mk === 'shout') { g.beginPath(); g.ellipse(128, my + 6, 25, 22, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 18, 14, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(112, my - 12, 32, 7); }
    else if (mk === 'flat') { g.beginPath(); g.moveTo(112, my); g.lineTo(144, my); g.stroke(); }
    else if (mk === 'frown') { g.beginPath(); g.moveTo(110, my + 8); g.quadraticCurveTo(128, my - 8, 146, my + 8); g.stroke(); }
    else if (mk === 'wavy') { g.beginPath(); g.moveTo(110, my + 4); g.quadraticCurveTo(119, my - 5, 128, my + 2); g.quadraticCurveTo(137, my + 9, 146, my); g.stroke(); }
    else if (mk === 'smirk') { g.beginPath(); g.moveTo(110, my + 2); g.quadraticCurveTo(132, my + 8, 150, my - 8); g.stroke(); }
    if (o.stache) { g.fillStyle = o.stache; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 24, my - 16, 28, 13, s * .28, 0, 7); g.fill(); } }
    return cache[k] = T(c); }
  // animal eyes (from hamster-lights)
  function eye(g, x, y, s, k, o = {}) { const ink = '#1c120c', side = o.side || 1, look = o.look || [0, 0];
    if (k === 'happy') { g.strokeStyle = ink; g.lineWidth = 15 * s; g.beginPath(); g.moveTo(x - 40 * s, y + 12 * s); g.quadraticCurveTo(x, y - 42 * s, x + 40 * s, y + 12 * s); g.stroke(); return; }
    if (k === 'closed') { g.strokeStyle = ink; g.lineWidth = 13 * s; g.beginPath(); g.moveTo(x - 38 * s, y); g.quadraticCurveTo(x, y + 26 * s, x + 38 * s, y); g.stroke(); return; }
    const rx = 48 * s * (k === 'shock' ? 1.08 : 1), ry = 56 * s * (k === 'shock' ? 1.1 : 1);
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.clip();
    const px = x + look[0] * 14 * s, py = y + look[1] * 14 * s + 6 * s, pr = (k === 'shock' ? 22 : 40) * s;
    const gr = g.createLinearGradient(0, py - pr, 0, py + pr); gr.addColorStop(0, '#120a06'); gr.addColorStop(.6, o.iris || '#4a2a14'); gr.addColorStop(1, '#c98a4a');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#0a0604'; g.beginPath(); g.arc(px, py, pr * .5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .38, py - pr * .42, pr * .38, 0, 7); g.fill(); g.beginPath(); g.arc(px + pr * .4, py + pr * .42, pr * .17, 0, 7); g.fill();
    if (k === 'tired' || k === 'angry') { g.fillStyle = o.lidC || '#e9a04e'; g.beginPath(); const ly = y - ry * (k === 'tired' ? -.05 : .25); if (k === 'tired') g.rect(x - rx - 5, y - ry - 5, rx * 2 + 10, ry + ly - y + 5); else { g.moveTo(x - rx - 5, y - ry - 5); g.lineTo(x + rx + 5, y - ry - 5); g.lineTo(x + rx + 5, ly - side * 22 * s); g.lineTo(x - rx - 5, ly + side * 22 * s); } g.fill(); }
    g.restore();
    g.strokeStyle = ink; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke();
    g.lineWidth = 7 * s; for (const q of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + side * (20 + q * 16) * s, y - ry * .92); g.lineTo(x + side * (30 + q * 22) * s, y - ry * 1.18); g.stroke(); }
    if (k === 'tired') { g.lineWidth = 11 * s; g.beginPath(); g.moveTo(x - rx, y + 3 * s); g.lineTo(x + rx, y + 3 * s); g.stroke(); }
    if (k === 'angry') { g.lineWidth = 16 * s; g.beginPath(); g.moveTo(x - side * 54 * s, y - 52 * s); g.lineTo(x + side * 46 * s, y - 84 * s); g.stroke(); }
    if (k === 'sad') { g.lineWidth = 12 * s; g.beginPath(); g.moveTo(x - side * 44 * s, y - 84 * s); g.lineTo(x + side * 40 * s, y - 70 * s); g.stroke(); } }
  const eyeTex = (o) => { const k = 'e' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 256), g = c.getContext('2d');
    if (o.blush) { g.fillStyle = 'rgba(255,110,130,.55)'; for (const x of [62, 450]) { g.beginPath(); g.ellipse(x, 206, 44, 24, 0, 0, 7); g.fill(); } }
    const k1 = o.eye === 'wink' ? 'open' : o.eye || 'open', k2 = o.eye === 'wink' ? 'happy' : o.eye || 'open';
    eye(g, 148, 132, 1.0, k1, { side: -1, look: o.look, iris: o.iris, lidC: o.lidC }); eye(g, 364, 132, 1.0, k2, { side: 1, look: o.look, iris: o.iris, lidC: o.lidC });
    return cache[k] = T(c); };
  const dmouth = (kind) => { const k = 'm' + kind; if (cache[k]) return cache[k]; const c = canvas(256, 128), g = c.getContext('2d'); g.lineCap = 'round'; g.strokeStyle = '#2a160c'; g.lineWidth = 10; g.fillStyle = '#4a1418';
    if (kind === 'w') { g.beginPath(); g.moveTo(90, 40); g.quadraticCurveTo(109, 66, 128, 46); g.quadraticCurveTo(147, 66, 166, 40); g.stroke(); }
    else if (kind === 'o') { g.beginPath(); g.ellipse(128, 56, 22, 28, 0, 0, 7); g.fill(); g.stroke(); }
    else if (kind === 'open') { g.beginPath(); g.moveTo(84, 36); g.quadraticCurveTo(128, 118, 172, 36); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(128, 76, 22, 12, 0, 0, 7); g.fill(); }
    else if (kind === 'grit') { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(84, 34, 88, 40, 12); g.fill(); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(85, 54); g.lineTo(171, 54); g.stroke(); }
    else { g.beginPath(); g.moveTo(98, 50); g.lineTo(158, 50); g.stroke(); }
    return cache[k] = T(c); };

  // ================= people =================
  const capAdd = (av, col, pom, band) => { const h = av.userData.head, m = mat(col, { roughness: .95 });
    h.add(RB(1.76, .42, 1.68, mat(band || '#f4f2ee', { roughness: .95 }), 0, 1.46, -.02, .16)); h.add(RB(1.6, .6, 1.5, m, 0, 1.88, -.06, .22));
    const d = new THREE.Group(); d.position.set(0, 2.05, -.12); h.add(d); d.add(RB(1.2, .78, 1.1, m, .3, .18, 0, .26));
    const d2 = new THREE.Group(); d2.position.set(.78, .26, 0); d.add(d2); d2.add(RB(.78, .64, .74, m, .32, -.1, 0, .22)); d2.add(RB(.5, .5, .5, mat(pom, { roughness: .95 }), .78, -.38, 0, .22));
    av.userData.cap = d; av.userData.cap2 = d2; return d; };
  const trimHair = (av, y = 1.72) => av.userData.head.children.forEach((m, i) => { if (i > 1 && m.isMesh && (m.position.y > y || (m.position.y > 1.3 && m.position.z > .9))) m.visible = false; });
  const pjTex = (base, star, trim) => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = star; const r = rng(3);
    for (let i = 0; i < 14; i++) { const ox = r() * 256, oy = 30 + r() * 210; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * PI / 5 - PI / 2, q = k % 2 ? 6 : 14; g.lineTo(ox + Math.cos(a) * q, oy + Math.sin(a) * q); } g.fill(); }
    g.fillStyle = trim; g.beginPath(); g.moveTo(70, 0); g.lineTo(128, 50); g.lineTo(186, 0); g.fill(); g.fillStyle = base; g.beginPath(); g.moveTo(92, 0); g.lineTo(128, 32); g.lineTo(164, 0); g.fill(); g.fillStyle = '#fff'; for (const y of [70, 120, 170]) { g.beginPath(); g.arc(128, y, 7, 0, 7); g.fill(); } g.fillStyle = trim; g.fillRect(0, 236, 256, 20); return T(c); };
  const setFront = (av, tex) => { const f = av.userData.torso.children[0]; f.material = new THREE.MeshStandardMaterial({ map: tex, roughness: .85 }); };
  const mkAv = (o, extra = {}) => { const a = makeAvatar(o); a.userData.iris = o.iris; a.userData.skin = o.skin; a.userData.fm = a.userData.head.children[1].material; Object.assign(a.userData, extra); return a; };
  const boy = reg(mkAv({ seed: 91, skin: '#7a4a2e', hair: 'spiky', hairColor: '#17100c', iris: '#c47a12', shirt: { style: 'tee', base: '#4f8ff0', trim: '#2a4fb0' }, sleeve: '#4f8ff0', pants: '#4f8ff0', shoes: '#c98a4a' }));
  trimHair(boy); capAdd(boy, '#25356e', '#ffd23e', '#ffd23e'); setFront(boy, pjTex('#4f8ff0', '#ffe066', '#2a4fb0')); blob(boy, 3.2);
  const mom = reg(mkAv({ seed: 92, skin: '#7a4a2e', hair: 'bun', hairColor: '#17100c', iris: '#c47a12', shirt: { style: 'jacket', base: '#9b59c9', inner: '#f6dcf2', trim: '#6a2f95' }, sleeve: '#9b59c9', pants: '#6a2f95', shoes: '#ff9ab8' }));
  const gpa = reg(mkAv({ seed: 93, skin: '#6e4329', hair: 'swoop', hairColor: '#dedede', iris: '#6b3b1e', shirt: { style: 'jacket', base: '#3f8a5a', inner: '#f2efe6', trim: '#2a5a3a' }, sleeve: '#3f8a5a', pants: '#5a4030', shoes: '#3a2a20' }));
  trimHair(gpa, 1.6); capAdd(gpa, '#c8343a', '#ffffff', '#ffffff');
  // Santa
  const santa = mkAv({ seed: 7, skin: '#f2c2a2', hair: 'swoop', hairColor: '#f4f2ee', iris: '#3a7ad0', shirt: { style: 'jacket', base: '#d0202a', inner: '#ffffff', trim: '#ffffff' }, sleeve: '#d0202a', pants: '#d0202a', shoes: '#1a1414' });
  { const u = santa.userData, red = mat('#d0202a', { roughness: .7 }), wh = mat('#fbfbf6', { roughness: .95 }), blk = mat('#1a1414', { roughness: .6 }), gld = mat('#ffc634', { roughness: .35 });
    u.torso.add(RB(2.3, 1.7, 1.0, red, 0, -.15, .42, .4)); u.torso.add(box(.42, 1.66, .06, wh, 0, -.15, .93)); u.torso.add(box(2.36, .36, 1.62, blk, 0, -.62, .2)); u.torso.add(box(.56, .48, .08, gld, 0, -.62, 1.03));
    u.head.add(RB(1.42, 1.15, .6, wh, 0, -.4, .5, .25));
    trimHair(santa, 1.6); const h = u.head; h.add(RB(1.8, .45, 1.72, wh, 0, 1.42, -.02, .18)); h.add(RB(1.62, .75, 1.55, red, 0, 1.92, -.08, .25));
    const d = new THREE.Group(); d.position.set(0, 2.25, -.15); h.add(d); d.add(RB(1.15, .9, 1.05, red, .35, .15, 0, .28)); d.add(RB(.6, .6, .6, wh, 1.05, -.2, 0, .25)); u.cap = d;
    for (const a of [u.armL, u.armR]) a.add(RB(1.04, .32, 1.04, wh, 0, -1.3, 0, .12));
    u.watch = new THREE.Group(); u.watch.add(new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .1, 16), gld)); u.watch.children[0].rotation.x = PI / 2; u.watch.position.set(0, -2.1, .55); u.armR.add(u.watch); }
  const DSKIN = '#f2c2a2';
  // crowd in pajamas: nightcaps + candles + stockings
  const capC = ['#d8262e', '#2f9e5a', '#3f7fd0', '#e8a52e', '#8a4fc0', '#e06a9a', '#2fa08a', '#c9542e', '#4a5fb0', '#b0303a', '#e0b030', '#3f9e4a'];
  crowd.forEach((c, i) => { trimHair(c, 1.62); capAdd(c, capC[i], '#ffffff', i % 2 ? '#ffffff' : '#f2e0c0'); c.userData.fm = c.userData.head.children[1].material; c.userData.iris = '#4a2a14';
    c.userData.skin = ['#f0c4a0', '#c68b5e', '#8d5a3b', '#f5d6b8', '#e2a878'][i % 5];
    const cd = new THREE.Group(); cd.add(box(.24, .7, .24, mat('#fff4dc'), 0, 0, 0)); const fl = box(.16, .26, .16, new THREE.MeshStandardMaterial({ color: '#ffb040', emissive: '#ff9020', emissiveIntensity: 2.4 }), 0, .5, 0); cd.add(fl); cd.position.set(0, -2.0, .45); c.userData.armR.add(cd); c.userData.candle = cd;
    const st = new THREE.Group(); st.add(RB(.62, 1.0, .34, mat('#d8262e'), 0, -.3, 0, .1)); st.add(RB(.7, .3, .4, mat('#fbfbf6'), 0, .3, 0, .1)); st.add(RB(.55, .4, .34, mat('#d8262e'), .25, -.85, 0, .1)); st.position.set(0, -2.3, .3); c.userData.armR.add(st); c.userData.stock = st; });
  // props
  const mkMug = (col) => { const g = new THREE.Group(); g.add(RB(.46, .56, .46, mat(col), 0, 0, 0, .08)); g.add(box(.36, .05, .36, mat('#fff8ec'), 0, .26, 0)); g.add(RB(.12, .32, .2, mat(col), .28, 0, 0, .04)); return g; };
  const momMug = mkMug('#ffffff'); momMug.position.set(0, -2.15, .4); mom.userData.armR.add(momMug);
  const boyMug = mkMug('#ffffff'); boyMug.position.set(.15, -2.2, .45); boyMug.rotation.x = -.4; boy.userData.armR.add(boyMug);
  const bookM = new THREE.MeshStandardMaterial({ roughness: .8 }); const BOOK = new THREE.Group(); BOOK.add(RB(2.4, 1.7, .32, mat('#6a3a1e'), 0, 0, 0, .06)); { const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), bookM); f.position.z = .17; BOOK.add(f); } BOOK.add(box(2.2, 1.55, .2, mat('#fff6e0'), 0, 0, -.12)); gpa.add(BOOK);
  function bookTex() { const c = canvas(256, 175), g = c.getContext('2d'); g.fillStyle = '#7a4424'; g.fillRect(0, 0, 256, 175); g.strokeStyle = '#e8b23a'; g.lineWidth = 6; g.strokeRect(10, 10, 236, 155); g.fillStyle = '#ffd36a'; g.textAlign = 'center'; g.font = 'bold 34px Pop'; g.fillText('THE HISTORY', 128, 62); g.fillText('OF SOCKS', 128, 102); g.font = 'bold 22px Pop'; g.fillText('VOL. 9', 128, 140); bookM.map = T(c); bookM.needsUpdate = true; }
  const SIGN = new THREE.Group(); { const sm2 = new THREE.MeshStandardMaterial({ roughness: .9 }); SIGN.add(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), sm2)); SIGN.userData.m = sm2; SIGN.position.set(-.2, -2.35, .75); boy.userData.armL.add(SIGN); }
  const signTex = () => cache.sign || (cache.sign = (() => { const c = canvas(256, 160), g = c.getContext('2d'); g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 160); g.textAlign = 'center'; g.font = 'bold 64px Pop'; g.fillStyle = '#d8262e'; g.fillText('HI!', 128, 78); g.font = 'bold 26px Pop'; g.fillStyle = '#2a4fb0'; g.fillText('REINDEER', 128, 128); return T(c); })());

  function setFace(av, f) { if (!av.userData.fm) return; setMap(av.userData.fm, hface({ iris: av.userData.iris, skin: av.userData.skin, ...f })); }
  function stand(av, x, y, z, ry, p = {}, o = {}) { if (o.parent) { if (av.parent !== o.parent) o.parent.add(av); } else if (av.parent !== scene && av !== santa) scene.add(av);
    av.visible = true; av.rotation.order = 'YXZ'; av.position.set(x, y, z); av.rotation.set(o.pitch || 0, ry, o.roll || 0); av.scale.setScalar(o.s || 1); poseAvatar(av, { expr: 'neutral', ...p }); const u = av.userData;
    if (o.arms) { if (o.arms[0]) u.armL.rotation.set(...o.arms[0]); if (o.arms[1]) u.armR.rotation.set(...o.arms[1]); } if (o.legs) { u.legL.rotation.set(...o.legs[0]); u.legR.rotation.set(...o.legs[1]); }
    if (o.face) setFace(av, o.face); if (u.cap) { u.cap.rotation.z = -.35 + Math.sin((o.t || 0) * 3) * .06 + (o.capR || 0); if (u.cap2) u.cap2.rotation.z = -.55 + (o.capR || 0) * .6; }
    if (u.candle) u.candle.visible = !!o.candle; if (u.stock) u.stock.visible = !!o.stock; if (av === boy) { boyMug.visible = !!o.mug; SIGN.visible = !!o.sign; if (o.sign) setMap(SIGN.userData.m, signTex()); } if (av === mom) momMug.visible = !!o.mug;
    if (av === gpa) BOOK.visible = !!o.book; if (av === santa) u.watch.visible = !!o.watch; av.updateMatrixWorld(true); }
  const facePos = (av) => { av.updateMatrixWorld(true); return av.userData.head.localToWorld(V(0, .75, .73)); };
  const faceDir = (av) => { av.userData.head.getWorldQuaternion(_q); return V(0, 0, 1).applyQuaternion(_q).setY(0).normalize(); };
  // camera in front of a face: yaw (rad) around it, dist, dy = camera height vs face, look = aim point vs face (negative = face sits higher in frame)
  function fshot(av, o = {}) { const F = facePos(av), d = faceDir(av), a = o.yaw || 0, s = av.getWorldScale(V(0, 0, 0)).x;
    const dd = V(d.x * Math.cos(a) + d.z * Math.sin(a), 0, -d.x * Math.sin(a) + d.z * Math.cos(a)); const p = F.clone().addScaledVector(dd, (o.dist || 4) * s).add(V(0, (o.dy ?? -.35) * s, 0));
    const l = F.clone().add(V(0, (o.look ?? -.55) * s, 0)); if (o.side) l.addScaledVector(V(dd.z, 0, -dd.x), o.side * s); cam(p, l, o.fov || 40); return [p, l]; }

  // ================= reindeer + sleigh =================
  function makeDeer(o) { const g = new THREE.Group(), u = { o }; const fur = mat(o.fur, { roughness: .9 }), bel = mat(o.belly, { roughness: .9 }), dk = mat('#2a1a12', { roughness: .6 }), ant = mat(o.ant || '#e0c890', { roughness: .8 });
    const B = new THREE.Group(); B.position.y = 2.4; g.add(B); u.B = B;
    B.add(RB(1.5, 1.35, 3.0, fur, 0, 0, 0, .4)); B.add(RB(1.2, .3, 2.3, bel, 0, -.6, .1, .12)); B.add(RB(1.25, .95, .55, bel, 0, .05, 1.38, .22));
    const N = new THREE.Group(); N.position.set(0, .45, 1.2); B.add(N); u.N = N; N.add(RB(.78, 1.5, .82, fur, 0, .62, .12, .28));
    const Hd = new THREE.Group(); Hd.position.set(0, 1.45, .38); N.add(Hd); u.head = Hd;
    Hd.add(RB(1.18, 1.08, 1.15, fur, 0, 0, 0, .38)); Hd.add(RB(.84, .56, .74, bel, 0, -.3, .7, .24)); u.nose = RB(.42, .28, .16, o.nose ? mat(o.nose) : dk, 0, -.12, 1.08, .08); Hd.add(u.nose);
    u.fm = planeM(); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.12, .56), u.fm); f.position.set(0, .17, .585); Hd.add(f);
    u.mm = planeM(); const mo = new THREE.Mesh(new THREE.PlaneGeometry(.56, .28), u.mm); mo.position.set(0, -.44, 1.075); Hd.add(mo);
    u.ears = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * .58, .3, -.1); e.add(RB(.62, .24, .34, fur, s * .26, 0, 0, .1)); Hd.add(e); return e; });
    const LA = o.small ? .55 : 1; for (const s of [-1, 1]) { const A = new THREE.Group(); A.position.set(s * .3, .5, -.18); A.rotation.z = -s * .35; Hd.add(A); const Ls = LA * (o.lopsided && s > 0 ? .7 : 1);
      A.add(box(.17, 1.4 * Ls, .17, ant, 0, .7 * Ls, 0)); const t1 = box(.14, .7 * Ls, .14, ant, s * .28 * Ls, .95 * Ls, 0); t1.rotation.z = -s * .85; A.add(t1); const t2 = box(.13, .6 * Ls, .13, ant, -s * .16 * Ls, 1.25 * Ls, .04); t2.rotation.z = s * .65; A.add(t2); A.add(box(.12, .5 * Ls, .12, ant, s * .1, 1.5 * Ls, -.1)); }
    u.legs = [[-1, 1.05], [1, 1.05], [-1, -1.05], [1, -1.05]].map(([s, z]) => { const l = new THREE.Group(); l.position.set(s * .45, -.45, z); l.add(RB(.34, 1.6, .36, fur, 0, -.8, 0, .1)); l.add(RB(.38, .26, .44, dk, 0, -1.62, .03, .06)); B.add(l); return l; });
    B.add(RB(.42, .36, .3, mat('#fff6ea'), 0, .42, -1.55, .12));
    B.add(RB(1.6, .32, .4, mat('#c8202a'), 0, .2, .7, .1)); for (const s of [-1, 1]) B.add(RB(.28, .28, .28, mat('#ffc634', { roughness: .35 }), s * .84, .0, .7, .1));
    if (o.collar) { N.add(RB(.98, .3, 1.0, mat('#2f8a5a'), 0, 1.0, .12, .12)); N.add(RB(.42, .42, .42, mat('#ffc634', { roughness: .3 }), 0, .7, .66, .18)); }
    g.userData = u; g.scale.setScalar(o.s || 1); return g; }
  // mode: fly | stand | panic | pull
  function deer(d, t, mode, p = {}) { const u = d.userData; d.visible = true; const ph = t * 7.5 + (p.ph || 0);
    u.B.position.y = 2.4 + (mode === 'stand' ? 0 : Math.sin(ph) * .14); u.B.rotation.set((p.pitch || 0) + (mode === 'stand' ? 0 : Math.sin(ph) * .05), 0, p.roll || 0);
    u.legs.forEach((l, i) => { const front = i < 2; let rx = 0;
      if (mode === 'fly' || mode === 'pull') rx = front ? -.95 + Math.sin(ph + i * .5) * .55 : .85 + Math.sin(ph + 1.2 + i * .5) * .5;
      else if (mode === 'panic') rx = Math.sin(t * 22 + i * 1.7) * 1.1; l.rotation.set(rx, 0, 0); });
    if (p.wave) { u.legs[1].rotation.set(-2.3 + Math.sin(t * 12) * .35, 0, .35); }
    u.N.rotation.set((p.neck || 0) + (mode === 'pull' ? .35 : 0), p.yaw || 0, 0); u.head.rotation.set(p.hp || 0, p.hy || 0, p.hr || 0);
    const er = p.ear ?? .15; u.ears[0].rotation.z = -er + (u.o.floppy ? -.75 : 0) + Math.sin(t * 6) * .05; u.ears[1].rotation.z = er + Math.sin(t * 6 + 1) * .05;
    setMap(u.fm, eyeTex({ eye: 'open', iris: u.o.iris || '#4a2a14', lidC: u.o.fur, ...(p.face || {}) })); setMap(u.mm, dmouth(p.mouth || 'w')); }
  const TEAM = reg(new THREE.Group()); TEAM.rotation.order = 'YXZ'; const SL = new THREE.Group(); TEAM.add(SL);
  { const M = new Map(); const red = mat('#c8202a', { roughness: .55 }), gold = mat('#e8b23a', { roughness: .4 }), dred = mat('#6a1018', { roughness: .85 }), sackM = mat('#9a6a3a', { roughness: .95 });
    addG(M, red, RG(5.2, 1.7, 6.0, .4).translate(0, 1.95, 0)); addG(M, red, RG(5.2, 3.0, .8, .3).translate(0, 3.0, -2.9)); addG(M, red, RG(5.2, 2.2, .8, .3).translate(0, 2.6, 3.0)); addG(M, red, RG(5.2, 1.0, 1.4, .45).translate(0, 3.65, 3.3));
    for (const s of [-1, 1]) { addG(M, gold, RG(.3, .3, 6.4, .1).translate(s * 2.62, 2.85, 0)); addG(M, gold, RG(.28, .28, 7.6, .1).translate(s * 2.1, .14, -.2)); addG(M, gold, bg(.28, 1.9, .28, s * 2.1, .95, 3.85, -.45)); addG(M, gold, bg(.28, .28, 1.0, s * 2.1, 1.75, 4.05)); for (const z of [-2.2, 2.0]) addG(M, gold, bg(.22, 1.0, .22, s * 2.1, .65, z)); }
    addG(M, gold, RG(5.4, .3, .3, .1).translate(0, 4.5, -2.9)); addG(M, gold, RG(5.4, .3, .3, .1).translate(0, 4.15, 3.95));
    addG(M, dred, RG(4.6, .5, 2.6, .2).translate(0, 2.95, -.4)); addG(M, sackM, RG(3.4, 2.6, 1.7, .7).translate(0, 4.4, -2.0));
    merged(M, SL);
    const gc = [['#3f8fe0', '#ffc634'], ['#2fa05a', '#d8262e'], ['#e8343a', '#ffffff'], ['#a050d0', '#ffc634']]; [[-1.0, 6.1, -2.1, .4], [.9, 6.0, -1.8, -.3], [.1, 6.6, -2.4, .2], [1.5, 5.4, -1.2, .6]].forEach(([x, y, z, r], i) => { const g = new THREE.Group(); g.add(RB(1.0, .9, 1.0, mat(gc[i][0]), 0, 0, 0, .08)); g.add(box(1.04, .94, .22, mat(gc[i][1]), 0, 0, 0)); g.add(box(.22, .94, 1.04, mat(gc[i][1]), 0, 0, 0)); g.position.set(x, y, z); g.rotation.y = r; SL.add(g); }); }
  const D1 = makeDeer({ fur: '#8a5a3a', belly: '#e8d4b8', iris: '#3a2412' }), D2 = makeDeer({ fur: '#7a4e32', belly: '#e8d4b8', iris: '#3a2412' });
  const BIS = makeDeer({ fur: '#e0b47a', belly: '#fff2dc', iris: '#6a3a14', small: true, floppy: true, lopsided: true, collar: true, s: .72, nose: '#3a2418' });
  TEAM.add(D1, D2, BIS); TEAM.add(santa);
  const DPOS = [V(-1.55, 0, 8.6), V(1.55, 0, 8.6), V(0, 0, 13.4)];
  const reinM = new THREE.LineBasicMaterial({ color: '#3a2010' }); const reinG = new THREE.BufferGeometry(); reinG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(8 * 3), 3)); const REINS = new THREE.LineSegments(reinG, reinM); REINS.frustumCulled = false; TEAM.add(REINS);
  // o: { pitch, roll, fly(bool), deer: mode, dpitch, santa: {...face}, sp: santa pose, dface: [faces], bis: {...} }
  function team(t, pos, yaw, o = {}) { TEAM.visible = true; TEAM.position.copy(pos); TEAM.rotation.set(o.pitch || 0, yaw, o.roll || 0); const fly = o.fly !== false;
    const bob = fly ? Math.sin(t * 3.2) * .22 : 0; SL.position.y = bob; SL.rotation.set(fly ? Math.sin(t * 3.2 + .6) * .03 : 0, 0, 0);
    [D1, D2, BIS].forEach((d, i) => { d.position.copy(DPOS[i]); if (fly) d.position.y = .8 + Math.sin(t * 3.4 + i) * .25 + (o.dy || [0, 0, 0])[i]; else d.position.y = (o.dy || [0, 0, 0])[i]; d.rotation.set(0, (o.dyaw || [0, 0, 0])[i], 0);
      deer(d, t + i * .37, (o.dmode || [])[i] || o.deer || (fly ? 'fly' : 'stand'), { ph: i * 1.3, pitch: o.dpitch || 0, ...((o.dp || [])[i] || {}) }); });
    const sp = o.sp || {}; if (o.santa !== false) { stand(santa, sp.x || 0, (sp.y ?? 1.25) + bob, sp.z ?? -.55, sp.ry || 0, { sit: true, expr: 'neutral', pitch: sp.hp || 0, yaw: sp.hy || 0, roll: sp.hr || 0 },
      { s: 1.3, pitch: sp.pitch || 0, roll: sp.roll || 0, arms: sp.arms || [[-1.05, 0, .12], [-1.05, 0, -.12]], face: o.sface || { eye: 'open', mouth: 'smile' }, watch: sp.watch, t }); } else santa.visible = false;
    // reins from the driver's hands to the harnesses
    const a = reinG.attributes.position, hy = (o.handY ?? 4.6) + bob, hz = o.handZ ?? 1.4; let k = 0; const P = (x, y, z) => { a.setXYZ(k++, x, y, z); };
    for (let i = 0; i < 3; i++) { const d = [D1, D2, BIS][i], s = d.scale.x; const hx = i === 2 ? 0 : (i ? .6 : -.6); P(hx, hy, hz); P(d.position.x, d.position.y + (2.6) * s, d.position.z + .7 * s); }
    P(D1.position.x, D1.position.y + 2.6, D1.position.z + 1.6); P(BIS.position.x - .3, BIS.position.y + 2.6 * .72, BIS.position.z - .6); a.needsUpdate = true; REINS.visible = o.reins !== false;
    TEAM.updateMatrixWorld(true); }
  const TL = (x, y, z) => TEAM.localToWorld(V(x, y, z));
  const tcam = (p, l, fov) => cam(TL(...p), TL(...l), fov);
  const deerFace = (d) => d.userData.head.localToWorld(V(0, .1, .6));
  const deerDir = (d) => { d.userData.head.getWorldQuaternion(_q); return V(0, 0, 1).applyQuaternion(_q).normalize(); };
  // circling path around the clock tower
  const CC = V(0, 60, -50), CR = 34;
  const circ = (th, h = 0) => { const p = V(CC.x + CR * Math.sin(th), CC.y + h + Math.sin(th * 2) * 1.2, CC.z + CR * Math.cos(th)); return [p, Math.atan2(Math.cos(th), -Math.sin(th))]; };
  // falling gifts
  const GIFTS = []; { const gc = ['#3f8fe0', '#2fa05a', '#e8343a', '#a050d0', '#ffc634', '#e06a9a']; for (let i = 0; i < 8; i++) { const g = reg(new THREE.Group()); g.add(RB(1.0, .9, 1.0, mat(gc[i % 6]), 0, 0, 0, .08)); g.add(box(1.04, .94, .22, mat(i % 2 ? '#ffffff' : '#ffc634'), 0, 0, 0)); g.add(box(.22, .94, 1.04, mat(i % 2 ? '#ffffff' : '#ffc634'), 0, 0, 0)); GIFTS.push(g); } }

  // ================= sky: moon, Zzz, snow =================
  const moonTex = (() => { const c = canvas(256, 256), g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 90, 128, 128, 128); gr.addColorStop(0, 'rgba(255,248,228,1)'); gr.addColorStop(.85, 'rgba(255,244,215,1)'); gr.addColorStop(1, 'rgba(255,244,215,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(214,196,160,.45)'; for (const [x, y, r] of [[96, 92, 22], [160, 150, 30], [120, 170, 14], [176, 88, 12], [80, 150, 10]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return T(c); })();
  const MOON = reg(new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, color: new THREE.Color(.98, .95, .84), toneMapped: false, fog: false, depthWrite: false, transparent: true })));
  const MHALO = reg(glowSprite(new THREE.Color(.42, .42, .5), 1));
  function setMoon(p, s, op = 1) { MOON.visible = MHALO.visible = true; MOON.position.copy(p); MOON.scale.setScalar(s); MHALO.position.copy(p); MHALO.scale.setScalar(s * 2.8); MHALO.material.opacity = .3 * op; MOON.material.opacity = op; }
  // moon behind a point as seen from the camera (offset in screen-ish units: ox right, oy up)
  function moonBehind(c, p, dist = 700, size = 200, ox = 0, oy = 0) { const d = p.clone().sub(c).normalize(); const r = V(0, 1, 0).cross(d).normalize().multiplyScalar(-1), u = d.clone().cross(r).multiplyScalar(-1); setMoon(c.clone().addScaledVector(d, dist).addScaledVector(r, ox * dist).addScaledVector(u, oy * dist), size); }
  const zTex = (() => { const c = canvas(128, 128), g = c.getContext('2d'); g.font = 'bold 104px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#1c2f6a'; g.strokeText('Z', 64, 66); g.fillStyle = '#e8f4ff'; g.fillText('Z', 64, 66); return T(c); })();
  const ZS = []; for (let i = 0; i < 40; i++) { const s = reg(new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false, fog: false }))); ZS.push(s); }
  let zi = 0; function zzz(t, o, n = 3, s = 1, sp = 1) { for (let i = 0; i < n && zi < ZS.length; i++) { const z = ZS[zi++], k = (t * .5 + i / n) % 1; z.visible = true; z.position.set(o.x + (k * 1.4 + Math.sin(k * 6 + i) * .25) * sp * s, o.y + k * 3.2 * s, o.z); z.scale.setScalar((.5 + k * .8) * s); z.material.opacity = Math.sin(k * PI) * .95; z.material.rotation = -.2 + Math.sin(k * 4) * .15; } }
  const CHIMS = [[60, 18], [75, 17], [92, 19], [110, 16], [128, 18], [150, 17], [30, 16], [10, 18], [-20, 17], [170, 18], [-40, 16], [200, 17]].map(([a, y]) => V(Math.sin(a * PI / 180) * 49, y, -Math.cos(a * PI / 180) * 49));
  const flakes = particles(650, new THREE.Color(1.1, 1.2, 1.4), .26, true, .85); mine.push(flakes);
  function snowfall(t, c, R = 26, sp = 1) { flakes.visible = true; updParticles(flakes, s => { const fall = (t * (1.3 + s[2]) * sp + s[3] * 30) % 30; return [c.x + (s[0] - .5) * R * 2 + Math.sin(t * .7 + s[1] * 20), c.y + 18 - fall, c.z + (s[1] - .5) * R * 2]; }); }
  const puff = particles(160, new THREE.Color(1, 1.05, 1.15), .9, false, .9); mine.push(puff);
  function spray(lt, c) { puff.visible = lt > 0 && lt < 1.6; updParticles(puff, s => { const a = s[0] * 6.28, v = 4 + s[1] * 8, k = clamp(lt) * (1 - lt * .25); return [c.x + Math.cos(a) * v * k * 1.5, c.y + s[2] * 6 * k - 5 * k * k, c.z + Math.sin(a) * v * k * .6]; }); }

  // ================= HUD =================
  function tag(str, a, y = .13, col = '#ffffff', size = 120, x = .5, rot = -.05) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W * x, H * y); hg.scale(z * s, z * s); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  const notes = (lt, n = 7) => () => { const z = W / 1080; for (let i = 0; i < n; i++) { const k = (lt * .6 + i / n) % 1; hg.save(); hg.globalAlpha = Math.sin(k * PI); hg.translate(W * (.15 + (i * .37) % .75 + Math.sin(k * 6 + i) * .03), H * (.5 - k * .32)); hg.scale(z * (.8 + (i % 3) * .2), z * (.8 + (i % 3) * .2)); hg.rotate(Math.sin(k * 5 + i) * .25);
    hg.fillStyle = ['#ffe14a', '#ffffff', '#9fe0ff'][i % 3]; hg.strokeStyle = '#000'; hg.lineWidth = 7; hg.beginPath(); hg.ellipse(0, 30, 24, 17, -.4, 0, 7); hg.fill(); hg.stroke(); hg.fillRect(16, -40, 9, 72); hg.strokeRect(16, -40, 9, 72); if (i % 2) { hg.beginPath(); hg.moveTo(25, -40); hg.quadraticCurveTo(60, -20, 48, 10); hg.lineWidth = 9; hg.stroke(); } hg.restore(); } };
  const speed = (lt, k = 1) => () => { const z = W / 1080, r = rng(7); hg.save(); hg.strokeStyle = 'rgba(255,255,255,.45)'; hg.lineCap = 'round'; for (let i = 0; i < 22; i++) { const y = r() * H, L = (160 + r() * 300) * z * k, x = ((r() * W * 1.4 - lt * 2400 * z * (1 + r())) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2; hg.lineWidth = (3 + r() * 5) * z; hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x + L, y); hg.stroke(); } hg.restore(); };
  const memory = (label, a = 1) => () => { hg.save(); hg.fillStyle = 'rgba(255,196,120,.16)'; hg.fillRect(0, 0, W, H); const z = W / 1080; hg.globalAlpha = a; hg.strokeStyle = 'rgba(255,235,200,.8)'; hg.lineWidth = 14 * z; hg.strokeRect(30 * z, 30 * z, W - 60 * z, H - 60 * z); hg.restore(); if (label) tag(label, a, .12, '#ffe8b0', 84, .5, -.03)(); };

  // ================= env =================
  let WIN = 2.2, LAN = 60, EXP = 1.08;
  function post() { scene.userData.winMat.emissiveIntensity = WIN; winH.emissiveIntensity = WIN * .75; for (const l of lanterns) l.intensity = LAN; hemi.intensity = .95; renderer.toneMappingExposure = EXP; scene.fog.color.set('#1c2644'); skyM.uniforms.stars.value = 1; moon.material.opacity = moonCore.material.opacity = 0; }

  // ================= captions =================
  const CAPS = [
    [0, 2.3, 'IN THIS TOWN, *SANTA* WON\'T LAND...'], [2.4, 4.1, 'IF *ONE KID* IS AWAKE.'], [4.2, 6.0, 'SO BY TEN, EVERYBODY *SLEEPS*.'], [6.1, 7.7, 'EVERYBODY... *EXCEPT ME*.'],
    [7.8, 9.7, 'I\'VE *NEVER* SLEPT ON CHRISTMAS EVE.'], [9.8, 11.9, 'SO EVERY YEAR, THE SLEIGH *CIRCLES*...'], [12.0, 13.3, 'AND *LEAVES*.'], [13.4, 15.4, 'EVERY KID KNOWS IT\'S *ME*.'],
    [15.5, 17.2, 'THIS YEAR, MOM TRIED *WARM MILK*.'], [17.3, 19.0, 'GRANDPA TRIED A *BORING STORY*.'], [19.1, 20.5, 'GRANDPA FELL *ASLEEP*.'], [20.6, 22.4, 'THEN THE *WHOLE TOWN* CAME...'],
    [22.5, 24.3, 'TO SING ME A *LULLABY*.'], [24.4, 26.2, 'NOW *EVERYBODY* WAS AWAKE.'], [26.3, 27.8, 'THEN I LOOKED *UP*.'], [27.9, 29.5, 'SANTA... WAS *ASLEEP*.'],
    [29.6, 31.4, 'AND THE SLEIGH WAS *FALLING*.'], [31.5, 33.2, 'BUT I KNOW THOSE *REINDEER*.'], [33.3, 35.1, 'EVERY YEAR, I *WAVED* AT THEM.'], [35.2, 37.2, 'AND THE LITTLE ONE *WAVED BACK*.'],
    [37.3, 38.9, '"*BISCUIT!* PULL UP!"'], [39.0, 40.5, 'SHE *HEARD* ME.'], [40.6, 42.4, 'WE LANDED ON MY *ROOF*.'], [42.5, 44.5, '"YOU NEVER *SLEEP* EITHER, HUH?"'],
    [44.6, 45.7, '"*NEVER*."'], [45.8, 47.4, '"WANT A *JOB*?"'], [47.5, 49.6, 'NOW EVERY CHRISTMAS EVE, *I DRIVE*.'], [49.7, 52.3, 'AND SANTA FINALLY GETS SOME *SLEEP*.'],
  ];
  const DURATION = 54.0;
  const SEGMENTS = [0, 2.4, 4.2, 6.1, 7.8, 9.8, 12.0, 13.4, 15.5, 17.3, 19.1, 20.6, 22.5, 24.4, 26.3, 27.9, 29.6, 31.5, 33.3, 35.2, 37.3, 39.0, 40.6, 42.5, 44.6, 45.8, 47.5, 49.7, 52.4, 54.0];

  const KC = (i = 1.4, c = '#ffe2c8', up = 3, side = -2.5) => { const p = E.camera.position, l = E._look; const b = p.clone().sub(l).normalize(); const sd = V(0, 1, 0).cross(b).normalize(); const o = b.multiplyScalar(6).add(V(0, up, 0)).addScaledVector(sd, side); keyFrom(o.x, o.y, o.z, i, c); };
  const KEYIN = (i = 1.4, c = '#ffd9b0') => KC(i, c);
  const RIMN = (i = 2.0) => rim(V(0, 40, -60), V(0, 8, 30), i, '#9fb4ff');
  // staging spots
  const WP = V(1.0, F2, 33.5); // at the window, facing the square (-z)
  const RID = RIDGE + .55 + .25; // top of the ridge snow
  const LAND = V(1.6, RID - 1.0, RZ); // sleigh resting on the roof (heading +x)
  const BR = V(-.6, 15.5, 32.5); // the boy on the front slope beside the sleigh
  const KIDS = [[-1.4, 23.6], [1.2, 22.4], [3.8, 23.4], [-3.6, 21.6], [6.0, 21.8]];
  const counterAt = (n) => setMap(cntM, cntTex(n));
  const boyWin = (t, f, o = {}) => stand(boy, WP.x, WP.y, WP.z, PI, { pitch: o.hp ?? -.3, yaw: o.hy || 0, ...(o.p || {}) }, { pitch: o.lean ?? .16, face: f, t, arms: o.arms || [[-.5, 0, -.15], [-.5, 0, .15]], sign: o.sign, s: o.s });
  const boyBed = (t, f, o = {}) => stand(boy, BP.x, BP.y, BP.z, PI, { sit: true, pitch: o.hp || 0, yaw: o.hy || 0 }, { face: f, t, arms: o.arms || [[-.3, 0, .1], [-.3, 0, -.1]], mug: o.mug });
  const room = (on) => { ROOM.visible = true; roomLight.intensity = on ? 6 : 0; };

  function frame(t) {
    initLazy(); zi = 0;
    for (const o of mine) o.visible = false; for (const z of ZS) z.visible = false; for (const g of GIFTS) g.visible = false;
    TR.visible = true; HOUSE.visible = true; ROOM.visible = true; roomLight.intensity = 0; treeLights(t); counterAt(t < 24.4 ? 1 : t < 47.5 ? Math.round(1 + 213 * eOut(lin(24.55, 25.7, t))) : 0);
    clockSet(t < 6.1 ? 10 : 11, t < 6.1 ? 0 : t < 26.3 ? 55 : 59); E.gold.intensity = 0; E.fx.intensity = 0; WIN = 2.2; LAN = 60; EXP = 1.08;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .65;
    if (t < 2.4) { // A1 the clock tower (AWAKE 1) and the sleigh crossing a giant moon
      const lt = t; const tp = V(10 + t * 3.6, 74, -70); team(t, tp, PI / 2 - .3, { roll: -.05, sp: { hp: .3, hy: .5 }, sface: { eye: 'half', skin: DSKIN, mouth: 'flat', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, brow: .3, look: [.4, .8], my: 188 }, dp: [{}, {}, { face: { eye: 'happy' } }] });
      const c = V(10 - lt * .4, 3.2, -3 + lt * .6), l = V(7, 50, -52); cam(c, l, 56); moonBehind(c, V(14.5, 75, -70), 700, 220, 0, 0);
      KC(1.2, '#ffe2c0'); rim(V(0, 60, -20), V(0, 30, -45), 1.6, '#a8bcff'); snowfall(t, V(2, 10, -22), 20); bloomS = .7;
    } else if (t < 4.2) { // A2 if one kid is awake: two huge eyes peeking over a windowsill
      const lt = t - 2.4; room(true); WIN = .55; const lk = Math.sin(lt * 3.2) > 0 ? .8 : -.8;
      stand(boy, WP.x, WP.y - 1.9, WP.z - .5, PI, { pitch: -.15 }, { face: { eye: 'wide', bags: 1, mouth: 'flat', look: [lk, -.3] }, t, arms: [[-2.0, 0, -.3], [-2.0, 0, .3]] });
      cam(V(1.0, 10.0, 28.6 - lt * .3), V(1.0, 9.4, 33), 36); KC(1.4, '#ffe2c8'); rim(V(-10, 30, 40), V(1, 10, 33), 1.6, '#9fb4ff'); snowfall(t, V(1, 4, 26), 8);
      extra = tag('AWAKE: 1', lin(.35, .5, lt), .13, '#ffe14a', 96, .5, -.04);
    } else if (t < 6.1) { // A3 by ten the whole town sleeps (Zzz from every chimney)
      const lt = t - 4.2; WIN = .55; LAN = 30; cam(V(30 - lt * 1.5, 31, 27), V(-4, 7, -16), 54); setMoon(V(-260, 380, -820), 160);
      CHIMS.forEach((c, i) => zzz(t + i * .3, c, 2, 1.6, 1)); zzz(t, V(13.4, RIDGE + 3.6, 37.6), 2, 1.6);
      KEYIN(1.1); RIMN(1.8); snowfall(t, V(0, 14, 0), 40, .6);
    } else if (t < 7.8) { // A4 everybody... except me (in bed, eyes wide open)
      const lt = t - 6.1; room(true); WIN = .55; boyBed(t, { eye: 'wide', bags: 1, mouth: 'flat', look: [.15, -.1] }, { arms: [[-.25, 0, .15], [-.25, 0, -.15]] });
      fshot(boy, { yaw: .28, dist: 3.4 - lt * .15, dy: -.25, look: -.5, fov: 40 }); KC(1.0, '#ffd8b0'); rim(V(-1, 16, 34), V(BP.x, 10, BP.z), 1.4, '#9fb4ff'); bloomS = .6;
      extra = tag('11:00 PM', lin(.3, .45, lt), .14, '#ffffff', 80, .5, -.03);
    } else if (t < 9.8) { // A5 never slept on Christmas Eve: leaning out of the window
      const lt = t - 7.8; room(true); WIN = .55; boyWin(t, { eye: 'wide', bags: 1, mouth: 'smile', look: [0, -1] }, { hp: -.45 });
      cam(V(2.4, 9.0 + lt * .2, 27.9), V(1.0, 11.6, 32.4), 44); KC(1.3, '#ffe2c8'); rim(V(-10, 30, 40), V(1, 11, 33), 1.6, '#9fb4ff'); snowfall(t, V(1, 4, 26), 9);
      extra = tag('NOT ONCE.', lin(.9, 1.05, lt), .14, '#ffe14a', 100, .5, -.04);
    } else if (t < 12.0) { // A6 every year the sleigh circles: Santa checks his watch
      const lt = t - 9.8; const [p, y] = circ(1.0 + t * .12); team(t, p, y, { roll: -.15, sp: { arms: [[-1.05, 0, .12], [-1.15 + Math.sin(t * 9) * .06, 0, .35]], watch: true, hp: .35, hy: .35 }, sface: { eye: 'half', mouth: 'frown', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, brow: .4, skin: DSKIN, look: [.3, 1], my: 188 } });
      const [c, l] = fshot(santa, { yaw: -.45, dist: 6.2, dy: -.2, look: -.9, fov: 48 }); moonBehind(c, l, 700, 200, .12, .1);
      KC(1.5, '#fff0dc'); rim(TL(0, 20, -40), TL(0, 4, 0), 2.2, '#cfe0ff'); snowfall(t, l, 12); extra = tag('TAP TAP', lin(.6, .75, lt), .16, '#ffffff', 90, .68, .06);
    } else if (t < 13.4) { // A7 ...and leaves (toward the moon), counter still 1
      const lt = t - 12.0; const k = eIn(lin(0, 1.4, lt)); team(t, V(-20 - k * 120, 64 + k * 50, -90 - k * 260), -2.0, { pitch: -.2, roll: .1 }); WIN = .55;
      cam(V(8, 27, 30), V(-6, 42, -60), 52); setMoon(V(-160, 330, -780), 210); KEYIN(1.1); RIMN(1.8); snowfall(t, V(0, 16, 14), 30);
    } else if (t < 15.5) { // A8 every kid knows it's me: kids glare up holding empty stockings
      const lt = t - 13.4; WIN = .55; KIDS.forEach(([x, z], i) => { const c = crowd[i]; stand(c, x, 0, z, Math.atan2(1 - x, 32 - z), { pitch: -.45 }, { s: .82, pitch: -.12, face: { eye: 'open', brow: .9, mouth: i % 2 ? 'frown' : 'flat', look: [0, -1], skin: c.userData.skin }, stock: true, arms: [[-.2, 0, -.1], [-2.5 + Math.sin(t * 7 + i) * .12, 0, -.1]], t }); });
      cam(V(1.8, 11.4, 31.0), V(1.4, 4.2, 22.0), 54); KEYIN(1.4); rim(V(0, 30, -30), V(1, 3, 24), 2.4, '#ffcf8a'); snowfall(t, V(1, 0, 22), 12);
      extra = tag('HMPH!', lin(.4, .55, lt), .16, '#ffffff', 100, .3, -.08);
    } else if (t < 17.3) { // A9 warm milk: gulp, still wide awake
      const lt = t - 15.5; room(true); WIN = .55; const drink = lt > .45;
      boyBed(t, { eye: 'wide', bags: 1, mouth: drink ? 'sip' : 'smile', look: [.5, 0] }, { mug: true, arms: [[-.25, 0, .15], drink ? [-2.35, 0, -.55] : [-1.2, 0, -.2]] });
      stand(mom, -.1, F2, 37.9, -2.5, { pitch: .1 }, { face: { eye: 'happy', mouth: 'smile', blush: .6, skin: '#7a4a2e' }, arms: [[-.2, 0, -.1], [-.9, 0, -.25]], mug: lt < .3 });
      cam(V(-1.0, 11.0, 32.8), V(-1.35, 10.8, 37.6), 56); KC(1.1, '#ffd8b0'); rim(V(-1, 16, 34), V(BP.x, 10, BP.z), 1.2, '#9fb4ff');
      extra = tag('GULP', lin(.7, .85, lt), .17, '#ffffff', 100, .32, -.08);
    } else if (t < 19.1) { // A10 Grandpa's boring story
      const lt = t - 17.3; room(true); WIN = .55; boyBed(t, { eye: 'wide', bags: 1, mouth: 'flat', look: [.6, 0] });
      stand(gpa, 2.45, F2 + .12, 37.6, -2.1, { sit: true, pitch: .25 }, { face: { eye: 'half', glasses: 1, stache: '#ececec', browC: '#dddddd', mouth: talk(t, true, 'open', 'flat', 5), skin: '#6e4329', look: [0, 1] }, arms: [[-1.15, 0, .25], [-1.15, 0, -.25]], book: true });
      BOOK.position.set(0, 3.0, 1.7); BOOK.rotation.set(-1.15, 0, 0);
      fshot(gpa, { yaw: .45, dist: 4.4, dy: -.1, look: -.75, fov: 46 }); KC(1.1, '#ffd8b0'); rim(V(-1, 16, 34), V(1, 10, 37), 1.2, '#9fb4ff');
      extra = tag('VOL. 9', lin(.5, .65, lt), .14, '#ffe14a', 84, .66, .05);
    } else if (t < 20.6) { // A11 Grandpa fell asleep (snoring), the boy did not
      const lt = t - 19.1; room(true); WIN = .55; boyBed(t, { eye: 'wide', bags: 1, mouth: 'flat', look: [.9, 0] });
      stand(gpa, 2.45, F2 + .12, 37.6, -2.1, { sit: true, pitch: -.45, roll: .12 }, { face: { eye: 'closed', glasses: 1, stache: '#ececec', browC: '#dddddd', mouth: Math.sin(t * 3) > 0 ? 'snore' : 'o', skin: '#6e4329' }, arms: [[-.6, 0, .2], [-.6, 0, -.2]], book: true, pitch: -.12 });
      BOOK.position.set(0, 2.9, 1.25); BOOK.rotation.set(-1.45, 0, .2);
      const [c] = fshot(gpa, { yaw: .4, dist: 4.2, dy: -.1, look: -.5, fov: 44 }); zzz(t, facePos(gpa).add(V(.4, .6, 0)), 3, .6, 1);
      KC(1.1, '#ffd8b0'); rim(V(-1, 16, 34), V(2, 10, 37), 1.2, '#9fb4ff');
    } else if (t < 22.5) { // A12 then the whole town came (pajamas, candles)
      const lt = t - 20.6; WIN = 1.6; crowd.forEach((c, i) => { const row = i % 4, col = Math.floor(i / 4); const x = -14 + row * 4.4 + col * 1.6 + lt * 2.4, z = 2 + col * 4.2 + lt * 3.2 + row * .6;
        stand(c, x, Math.abs(Math.sin(t * 8 + i)) * .15, z, .62, { walk: t * 8 + i, walkAmp: .6 }, { face: { eye: i % 3 ? 'open' : 'happy', mouth: 'smile', skin: c.userData.skin }, candle: true, t, arms: [[Math.sin(t * 8 + i) * .4, 0, 0], [-1.1, 0, -.15]] }); });
      cam(V(12, 6.2, 24), V(-6, 5, 8), 50); KEYIN(1.2); RIMN(2.2); snowfall(t, V(-2, 0, 14), 20);
    } else if (t < 24.4) { // A13 to sing me a lullaby (the boy at the window, awkward)
      const lt = t - 22.5; WIN = 1.6; room(true); boyWin(t, { eye: 'wide', bags: 1, mouth: 'wavy', look: [0, .8], blush: .5 }, { hp: .25, lean: .05 });
      crowd.forEach((c, i) => { const row = i % 3, col = Math.floor(i / 3); const x = -4 + col * 3.3 + row * 1.2, z = 23.5 - row * 3.0 + (col % 2) * .8; const ph = t * 2.5 + i;
        stand(c, x, 0, z, Math.atan2(1 - x, 32 - z) + Math.sin(ph) * .08, { pitch: -.35, roll: Math.sin(ph) * .12 }, { face: { eye: i % 2 ? 'closed' : 'happy', mouth: Math.sin(t * 3 + i) > -.3 ? 'sing' : 'o', skin: c.userData.skin }, candle: true, t, arms: [[-.2, 0, .05], [-1.1, 0, -.15]], pitch: -.05 }); });
      cam(V(-13, 4.6, 12.5), V(2, 8.6, 29), 50); KEYIN(1.3); rim(V(10, 30, 40), V(0, 5, 22), 2.2, '#ffcf8a'); snowfall(t, V(-2, 2, 22), 14); extra = notes(lt);
    } else if (t < 26.3) { // A14 now everybody was awake: the counter rolls up
      const lt = t - 24.4; WIN = 2.4; const [p, y] = circ(.6 + t * .28, -2); team(t, p, y, { roll: -.25, sface: { eye: 'half', mouth: 'frown', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 } });
      cam(V(4, 6.5, -14), V(0, 33, -44), 50); setMoon(V(-120, 420, -820), 150); KC(1.2, '#ffe2c0'); rim(V(0, 60, -20), V(0, 30, -45), 1.6, '#a8bcff'); snowfall(t, V(2, 10, -24), 20);
      shk = lt > .15 && lt < 1.3 ? .05 : 0; extra = tag('WAH WAH', lin(1.3, 1.45, lt), .14, '#9fd0ff', 96, .5, -.04);
    } else if (t < 27.9) { // A15 then I looked up
      const lt = t - 26.3; room(true); WIN = 2.0; const up = lt > .45; boyWin(t, { eye: up ? 'shock' : 'wide', bags: 1, mouth: up ? 'o' : 'flat', look: [0, -1] }, { hp: up ? -.65 : -.1, lean: .2 });
      cam(V(1.6, 9.4, 28.4 + lt * .3), V(1.0, 11.8, 32.4), 40); KC(1.3, '#ffe2c8'); rim(V(-10, 30, 40), V(1, 11, 33), 1.6, '#9fb4ff'); snowfall(t, V(1, 4, 26), 9); shk = up ? .02 : 0;
    } else if (t < 29.6) { // A16 Santa was asleep (head down, snoring at the reins)
      const lt = t - 27.9; const [p, y] = circ(1.8 + t * .1); team(t, p, y, { roll: -.2 + Math.sin(t * 2) * .08, pitch: .08, sp: { hp: .5, hr: .25, arms: [[-.5, 0, .1], [-.5, 0, -.1]] }, sface: { eye: 'closed', mouth: Math.sin(t * 3) > 0 ? 'snore' : 'o', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 }, handY: 3.6, dp: [{}, {}, { hy: 2.6, neck: -.2, face: { eye: 'shock' }, mouth: 'o' }] });
      const [c, l] = fshot(santa, { yaw: .35, dist: 6.2, dy: -.3, look: -.35, fov: 46 }); moonBehind(c, l, 700, 200, .16, .12); zzz(t, facePos(santa).add(V(.6, .8, 0)), 3, 1.1, 1);
      KC(1.5, '#fff0dc'); rim(TL(0, 20, -40), TL(0, 4, 0), 2.2, '#cfe0ff'); snowfall(t, l, 12);
    } else if (t < 31.5) { // A17 the sleigh was falling (nose down, reindeer panic, presents spill)
      const lt = t - 29.6; const k = eIn(lin(0, 2.2, lt)); const p = V(-6 + lt * 6, 62 - k * 26 - lt * 4, -10 + lt * 9);
      team(t, p, .55, { pitch: .62, roll: .35 + Math.sin(t * 5) * .08, deer: 'panic', sp: { hp: .5, hr: .3, arms: [[-.4, 0, .4], [-.4, 0, -.4]] }, sface: { eye: 'closed', mouth: 'snore', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 }, dp: [{ face: { eye: 'shock' }, mouth: 'o' }, { face: { eye: 'shock' }, mouth: 'open' }, { face: { eye: 'shock' }, mouth: 'open', hy: .4 }], handY: 3.6 });
      GIFTS.slice(0, 6).forEach((g, i) => { const gl = Math.max(0, lt - i * .18); g.visible = gl > 0; g.position.copy(TL(-1.5 + i * .6, 5, -2.5)).add(V(i - 2.5, -gl * gl * 9 - gl * 3, gl * 2)); g.rotation.set(gl * 3 + i, gl * 2, i); g.scale.setScalar(1.2); });
      const c = p.clone().add(V(-10, -6, 13)); cam(c, p.clone().add(V(1, 3, 3)), 52); moonBehind(c, p, 700, 170, -.2, .14); KC(1.4, '#fff0dc'); rim(V(0, 100, -60), p, 2.4, '#cfe0ff'); snowfall(t, p.clone().add(V(0, -14, 0)), 20);
      shk = .1; extra = speed(lt, 1.2);
    } else if (t < 33.3) { // A18 but I know those reindeer: on the ridge, determined, looking up
      const lt = t - 31.5; WIN = 2.0; stand(boy, 1.0, RID, RZ, PI - .3, { pitch: -.3, yaw: .2 }, { face: { eye: 'open', brow: .9, mouth: 'flat', look: [.3, -1], bags: 1 }, t, capR: .25 + Math.sin(t * 7) * .1, arms: [[-.2, 0, -.35], [-.2, 0, .35]] });
      fshot(boy, { yaw: .55, dist: 4.6 - lt * .3, dy: -.6, look: -.4, fov: 44 }); KC(1.5, '#ffe2c8'); rim(V(0, 60, 80), V(1, 20, 36), 2.2, '#cfe0ff'); snowfall(t, V(1, RID - 4, 33), 12);
    } else if (t < 35.2) { // A19 memory: every year I waved (age 5, 6, 7)
      const lt = t - 33.3, k = Math.min(2, Math.floor(lt / .64)); room(true); WIN = .55; const sc = [.78, .86, .94][k];
      stand(boy, WP.x, WP.y, WP.z - .2, PI, { pitch: -.2, wave: t * 10 }, { s: sc, face: { eye: 'happy', mouth: 'grin', blush: .5 }, t, sign: true, arms: [[-1.9, 0, -.25], null] });
      cam(V(1.2, F2 + 5.2 * sc + .2, 25.6), V(1.0, F2 + 4.4 * sc + .1, 33), 36); KC(1.5, '#ffe2c8'); rim(V(-10, 30, 40), V(1, 11, 33), 1.6, '#ffcf8a'); snowfall(t, V(1, 4, 26), 9);
      extra = memory(['AGE 5', 'AGE 6', 'AGE 7'][k], 1);
    } else if (t < 37.3) { // A20 and the little one waved back
      const lt = t - 35.2; const [p, y] = circ(.9 + t * .1); team(t, p, y, { roll: -.1, sface: { eye: 'open', mouth: 'smile', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 }, dp: [{}, {}, { hy: -.9, neck: -.15, wave: lt > .35, face: { eye: lt > .35 ? 'happy' : 'open', blush: 1 }, mouth: lt > .35 ? 'open' : 'w' }] });
      const F = deerFace(BIS), d = deerDir(BIS); const c = F.clone().addScaledVector(d, 4.2).add(V(0, -.6, 0)); cam(c, F.clone().add(V(0, -.75, 0)), 42); moonBehind(c, F, 700, 200, .2, .12);
      KC(1.5, '#fff0dc'); rim(TL(0, 20, -40), TL(0, 4, 0), 2.2, '#cfe0ff'); snowfall(t, F, 10); extra = memory(null, 1);
    } else if (t < 39.0) { // A21 BISCUIT! PULL UP! (on the ridge, the sleigh diving behind him)
      const lt = t - 37.3; WIN = 2.0; stand(boy, 1.0, RID, RZ, PI, { pitch: -.2 }, { face: { eye: 'open', brow: 1, mouth: 'shout', bags: 1 }, t, capR: .3, arms: [[-2.7 + Math.sin(t * 11) * .2, 0, -.55], [-2.7 - Math.sin(t * 11) * .2, 0, .55]], legs: [[.2, 0, -.1], [-.2, 0, .1]] });
      const tp = V(8 - lt * 4, RID + 26 - lt * 5, RZ + 34 - lt * 4); team(t, tp, -2.4, { pitch: .5, roll: -.3, deer: 'panic', sp: { hp: .5, hr: .3 }, sface: { eye: 'closed', mouth: 'snore', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 }, dp: [{ face: { eye: 'shock' }, mouth: 'o' }, { face: { eye: 'shock' }, mouth: 'open' }, { face: { eye: 'shock' }, mouth: 'open' }] });
      const [c] = fshot(boy, { yaw: -.2, dist: 4.4, dy: -1.3, look: .1, fov: 56 }); moonBehind(c, tp, 700, 170, .22, .05); KC(1.5, '#ffe2c8'); rim(V(0, 60, 80), V(1, 20, 36), 2.2, '#cfe0ff'); snowfall(t, V(1, RID - 4, 33), 12); shk = .03;
    } else if (t < 40.6) { // A22 she heard me: Biscuit's ears pop up, she pulls
      const lt = t - 39.0; const k = eOut(lin(.2, 1.4, lt)); const tp = V(-10 + lt * 8, 40 - lt * 4 + k * 3, 24 + lt * 2);
      team(t, tp, 1.2, { pitch: mix(.5, -.1, k), roll: mix(.3, 0, k), dmode: ['panic', 'panic', 'pull'], sp: { hp: .5, hr: .3 }, sface: { eye: 'closed', mouth: 'snore', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 },
        dp: [{ face: { eye: 'shock' }, mouth: 'o' }, { face: { eye: 'shock' }, mouth: 'o' }, { ear: lt > .25 ? .9 : -.4, face: { eye: lt > .25 ? 'angry' : 'shock' }, mouth: lt > .25 ? 'grit' : 'o' }] });
      const F = deerFace(BIS), d = deerDir(BIS); const c = F.clone().addScaledVector(d, 4.4).add(V(1.4, -.5, 0)); cam(c, F.clone().add(V(0, -.7, 0)), 44); moonBehind(c, F, 700, 170, -.22, .14);
      KC(1.6, '#fff0dc'); rim(V(0, 100, -60), F, 2.2, '#cfe0ff'); snowfall(t, F, 10); extra = both(speed(lt, .9), tag('!!', lin(.25, .35, lt), .18, '#ffe14a', 120, .72, .08)); shk = .04;
    } else if (t < 42.5) { // A23 we landed on my roof (snow spray)
      const lt = t - 40.6; WIN = 2.2; const k = eOut(lin(0, .85, lt)); const p = V(mix(-34, LAND.x, k), mix(RID + 12, LAND.y, eOut(lin(0, .7, lt))), RZ);
      team(t, p, PI / 2, { fly: lt < .7, pitch: lt < .7 ? -.08 : 0, deer: lt < .7 ? 'fly' : 'stand', dy: [-.7, -.7, .0], sp: { hp: .3 + (lt > .8 ? -.2 : .2), hr: lt > .8 ? 0 : .25 }, sface: { eye: lt > 1.0 ? 'shock' : 'closed', mouth: lt > 1.0 ? 'o' : 'snore', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 }, dp: [{}, {}, { face: { eye: lt > .8 ? 'happy' : 'angry' } }] });
      stand(boy, BR.x, BR.y, BR.z, .15, { pitch: .1 }, { face: { eye: lt > .9 ? 'open' : 'squeeze', mouth: lt > .9 ? 'grin' : 'flat', bags: 1 }, t, arms: lt > .9 ? [[-2.6, 0, -.3], [-2.6, 0, .3]] : [[-2.9, 0, .5], [-2.9, 0, -.5]], s: 1 });
      cam(V(-12, 10, 6), V(1, 16, 36), 54); spray(lt - .65, V(LAND.x - 2, RID, RZ)); KEYIN(1.4); RIMN(2.4); snowfall(t, V(0, 10, 26), 24);
      if (lt > .65 && lt < 1.0) { shk = .25 * (1 - (lt - .65) / .35); } extra = tag('THUMP!', lin(.68, .8, lt), .18, '#ffffff', 110, .5, -.06);
    } else if (t < 44.6) { // A24 "You never sleep either, huh?"
      const lt = t - 42.5; team(t, LAND, PI / 2, { fly: false, dy: [-.7, -.7, 0], sp: { ry: 1.0, hy: .45, hp: .2 }, sface: { eye: 'open', mouth: talk(t, lt > .05 && lt < 1.8, 'open', 'smile', 7) || 'smile', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, brow: -.3, skin: DSKIN, look: [-.5, 0], my: 188 }, dp: [{}, {}, { hy: -1.2, face: { eye: 'happy' } }] });
      stand(boy, BR.x, BR.y, BR.z, .15, { pitch: -.25 }, { face: { eye: 'wide', mouth: 'o', bags: 1 }, t });
      fshot(santa, { yaw: -.55, dist: 5.6, dy: -.5, look: -.8, fov: 44 }); KEYIN(1.5); RIMN(2.2); snowfall(t, facePos(santa), 10); setMoon(V(-200, 300, -800), 160);
    } else if (t < 45.8) { // A25 "Never." (proud grin)
      const lt = t - 44.6; team(t, LAND, PI / 2, { fly: false, dy: [-.7, -.7, 0], sp: { ry: 1.0, hy: .45, hp: .2 }, sface: { eye: 'open', mouth: 'smile', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 } });
      stand(boy, BR.x, BR.y, BR.z, PI - .6, { pitch: -.1 }, { face: { eye: lt > .5 ? 'wink' : 'wide', mouth: lt < .5 ? 'o' : 'grin', bags: 1, blush: .4 }, t, arms: [[-.2, 0, -.6], [-.2, 0, .6]] });
      fshot(boy, { yaw: .1, dist: 4.2, dy: -.35, look: -.45, fov: 42 }); KEYIN(1.5); RIMN(2.2); snowfall(t, facePos(boy), 10);
    } else if (t < 47.5) { // A26 "Want a job?" (holding out the reins)
      const lt = t - 45.8; team(t, LAND, PI / 2, { fly: false, dy: [-.7, -.7, 0], handY: 4.4, handZ: 1.0, sp: { ry: 1.0, hy: .45, hp: .2, arms: [[-1.05, 0, .12], [-1.2, 0, .3]] }, sface: { eye: lt > .9 ? 'wink' : 'open', mouth: talk(t, lt > .05 && lt < 1.0, 'open', 'smile', 7) || 'grin', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, look: [-.6, 0], my: 188 }, dp: [{}, {}, { hy: -1.2, face: { eye: 'happy' } }] });
      stand(boy, BR.x, BR.y, BR.z, lt < 1.0 ? .15 : PI - .6, { pitch: -.25 }, { face: { eye: lt > .6 ? 'shock' : 'wide', mouth: lt > .6 ? 'grin' : 'o', bags: 1, blush: lt > .6 ? .8 : 0 }, t });
      if (lt < 1.0) fshot(santa, { yaw: .05, dist: 6.4, dy: -.6, look: -1.0, fov: 46 }); else fshot(boy, { yaw: .1, dist: 4.0, dy: -.35, look: -.45, fov: 42 }); KEYIN(1.5); RIMN(2.2); snowfall(t, V(-1, RID - 4, 32), 12); setMoon(V(-120, 300, -800), 170);
    } else if (t < 49.7) { // A27 now every Christmas Eve, I drive (close, then wide past the tower: AWAKE 0)
      const lt = t - 47.5; WIN = .55; LAN = 30;
      if (lt < 1.15) { const [p, y] = circ(2.0 + t * .12); team(t, p, y, { roll: -.12, sp: { x: 0, z: -2.0, y: 2.1, pitch: -.5, hp: .2, arms: [[-.2, 0, .3], [-.2, 0, -.3]] }, sface: { eye: 'closed', mouth: 'snore', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 }, handY: 4.0, handZ: 1.6 });
        stand(boy, 0, 1.4 + SL.position.y, .3, 0, { sit: true, pitch: -.1 }, { parent: TEAM, face: { eye: 'happy', mouth: 'grin', blush: .5 }, t, capR: -.6, arms: [[-1.2, 0, .15], [-1.2, 0, -.15]] });
        const [c, l] = fshot(boy, { yaw: -.25, dist: 4.6, dy: -.3, look: -.5, fov: 44 }); moonBehind(c, l, 700, 200, .2, .12); extra = speed(lt, .7);
        KC(1.6, '#fff0dc'); rim(TL(0, 20, -40), TL(0, 4, 0), 2.2, '#cfe0ff'); snowfall(t, l, 12);
      } else { const l2 = lt - 1.15; const p = V(30 - l2 * 22, 50, -30 - l2 * 4); team(t, p, -PI / 2 - .15, { roll: .12, sp: { x: 0, z: -2.0, y: 2.1, pitch: -.5, hp: .2 }, sface: { eye: 'closed', mouth: 'snore', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 }, handY: 4.0, handZ: 1.6 });
        stand(boy, 0, 1.4, .3, 0, { sit: true, pitch: -.1 }, { parent: TEAM, face: { eye: 'happy', mouth: 'grin' }, t, arms: [[-1.2, 0, .15], [-1.2, 0, -.15]] });
        GIFTS.slice(0, 5).forEach((g, i) => { const gl = Math.max(0, l2 - i * .14); g.visible = gl > 0; g.position.copy(p).add(V(10 - i * 5 + gl * 4, -2 - gl * gl * 14, 0)); g.rotation.set(gl * 3, gl * 2 + i, 0); g.scale.setScalar(1.3); });
        cam(V(6, 34, -6), V(4, 36, -44), 54); setMoon(V(-200, 380, -820), 200); KEYIN(1.2); RIMN(2.0); snowfall(t, V(4, 30, -26), 24); }
    } else { // A28-A29 Santa finally sleeps (on the sack, hugging a present), the boy drives; Biscuit winks
      const lt = t - 49.7; WIN = .55; const [p, y] = circ(2.4 + t * .1); const sF = { eye: 'closed', mouth: Math.sin(t * 2.6) > 0 ? 'snore' : 'smile', beard: 1, cheeks: 1, stache: '#fbfbf6', browC: '#f4f2ee', browW: 11, skin: DSKIN, my: 188 };
      team(t, p, y, { roll: -.12, sp: { x: 0, z: -2.0, y: 2.1, pitch: -.55, hp: .25, hr: .2, arms: [[-1.1, 0, -.45], [-1.1, 0, .45]] }, sface: sF, handY: 4.0, handZ: 1.6, dp: [{}, {}, t > 52.4 ? { hy: 2.7, neck: -.2, face: { eye: 'wink' }, mouth: 'w' } : {}] });
      stand(boy, 0, 1.4 + SL.position.y, .3, 0, { sit: true, pitch: -.1, yaw: t < 52.4 ? .6 : 0 }, { parent: TEAM, face: { eye: 'happy', mouth: 'smile', blush: .4 }, t, capR: -.6, arms: [[-1.2, 0, .15], [-1.2, 0, -.15]] });
      if (t < 52.4) { const [c, l] = fshot(santa, { yaw: -.75, dist: 7.5, dy: 2.0, look: -.6, fov: 46, side: .8 }); moonBehind(c, l, 700, 200, -.2, .12); zzz(t, facePos(santa).add(V(.5, .9, 0)), 3, 1.2, 1); }
      else { const F = deerFace(BIS), d = deerDir(BIS); const c = F.clone().addScaledVector(d, 4.0).add(V(0, -.5, 0)); cam(c, F.clone().add(V(0, -.75, 0)), 42); moonBehind(c, F, 700, 200, .2, .12); zzz(t, TL(0, 8, -2), 3, 2, 1); }
      KC(1.6, '#fff0dc'); rim(TL(0, 20, -40), TL(0, 4, 0), 2.2, '#cfe0ff'); snowfall(t, TL(0, 4, 0), 14);
      fade = sm(53.55, 54.0, t); if (t > 52.4) extra = tag('ZZZ...', lin(52.6, 52.75, t), .14, '#e8f4ff', 96, .5, -.04);
    }
    return { env: 0, post, flash, fade, extra, shk, bloomS };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
