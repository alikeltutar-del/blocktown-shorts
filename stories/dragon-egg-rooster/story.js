// Story: In This Town, a Dragon Egg Chooses You at 10 (standalone, funny + heart)
// Every kid turning 10 gets a dragon egg. Mia: fire dragon. Leo: ice dragon. The narrator's egg hatches... a rooster (Nugget).
// Everyone laughs, even the dragons. Then one morning the sun doesn't come up; the dragons' fire does nothing, the town freezes.
// Nugget climbs the clock tower and crows. The sleepy Sun wakes up. Nobody in this town ever had a rooster.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV,
    scene, moon: skyMoon, moonCore, sunGlow, crowd, mia, leo, makeAvatar, poseAvatar, blob, glowSprite, dust, motes, snow, sparks,
    particles, updParticles, tower, canvas, fx, gold, setEnv } = E;
  const mine = [];
  const add = o => { scene.add(o); mine.push(o); return o; };
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m); o.position.set(x, y, z); return o; };
  const _v = V(0, 0, 0), _q = new THREE.Quaternion();
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

  // =================== DRAGONS ===================
  function makeDragon(o) {
    const C = mat(o.col, { roughness: .75, flatShading: true }), B = mat(o.belly, { roughness: .8 }), Hm = mat(o.horn, { roughness: .6 });
    const Wm = new THREE.MeshStandardMaterial({ color: o.wing, roughness: .85, side: THREE.DoubleSide, flatShading: true });
    const eyeM = new THREE.MeshStandardMaterial({ color: o.eye, emissive: o.eye, emissiveIntensity: 1.8 });
    const wh = mat('#f4efe2'), dk = mat('#160e10'), mouthM = mat('#5a1418');
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    body.add(RB(5.2, 4.6, 9.5, C, 0, 0, 0, .6)); body.add(box(4.0, .35, 8.2, B, 0, -2.25, .3));
    body.add(RB(4.6, 4.4, 3.6, C, 0, .5, 4.3, .6)); body.add(box(3.4, 3.2, .3, B, 0, -.1, 6.05));
    for (let i = 0; i < 6; i++) { const s = box(.5, 1.2 - i * .08, 1.0, Hm, 0, 2.6, 3.4 - i * 1.6); s.rotation.x = .5; body.add(s); }
    // neck
    const n1 = new THREE.Group(); n1.position.set(0, 1.7, 5.4); body.add(n1);
    const neck = [n1]; let par = n1;
    for (let i = 0; i < 3; i++) { const g = i ? new THREE.Group() : n1; if (i) { g.position.set(0, 0, 2.5); par.add(g); neck.push(g); }
      const w = 2.9 - i * .25; g.add(box(w, w, 3.0, C, 0, 0, 1.3)); g.add(box(w * .7, .22, 2.6, B, 0, -w / 2, 1.3)); const sp = box(.4, .8, .7, Hm, 0, w / 2 + .2, 1.2); sp.rotation.x = .5; g.add(sp); par = g; }
    const head = new THREE.Group(); head.position.set(0, 0, 2.5); par.add(head);
    head.add(RB(3.4, 2.7, 3.6, C, 0, .3, 1.3, .4)); head.add(RB(2.6, 1.4, 3.0, C, 0, -.2, 4.1, .3));
    head.add(box(2.2, .5, 2.8, mouthM, 0, -.75, 3.6));
    for (const s of [-1, 1]) {
      head.add(box(.95, .6, .3, eyeM, s * 1.05, .85, 3.12)); head.add(box(.2, .52, .12, dk, s * 1.05, .85, 3.3));
      const br = box(1.25, .32, .7, C, s * 1.05, 1.32, 2.9); br.rotation.z = -s * .28; head.add(br);
      const hg1 = new THREE.Group(); hg1.position.set(s * 1.0, 1.55, .5); hg1.rotation.set(-.75, s * .25, 0); head.add(hg1);
      hg1.add(box(.62, .62, 2.2, Hm, 0, 0, -1.1)); const tip = box(.38, .38, 1.5, Hm, 0, .25, -2.7); tip.rotation.x = -.35; hg1.add(tip);
      const fr = box(.2, 1.3, 1.6, Wm, s * 1.8, .5, .2); fr.rotation.set(0, s * .5, s * .35); head.add(fr);
      head.add(box(.3, .22, .2, dk, s * .62, .42, 5.62));
      for (let k = 0; k < 3; k++) head.add(box(.22, .4, .22, wh, s * (.55 + k * .3 * 0) * (k === 0 ? 1 : .6 + k * .2), -1.05, 5.1 - k * .8));
    }
    const jaw = new THREE.Group(); jaw.position.set(0, -.85, 2.0); head.add(jaw);
    jaw.add(box(2.4, .65, 3.9, C, 0, -.3, 2.0)); jaw.add(box(1.8, .2, 3.0, mat('#c4404a'), 0, .08, 1.9));
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) jaw.add(box(.2, .36, .2, wh, s * .85, .12, 3.4 - k * .9));
    const mouth = new THREE.Object3D(); mouth.position.set(0, -.75, 5.6); head.add(mouth);
    // tail
    const tail = []; par = body; let tw = 3.2;
    for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(0, i ? 0 : .3, i ? -2.2 : -4.6); par.add(g);
      g.add(box(tw, tw * .85, 2.5, C, 0, 0, -1.1)); if (i % 2 === 0) { const sp = box(.35, .7, .7, Hm, 0, tw * .45 + .2, -1); sp.rotation.x = .5; g.add(sp); }
      tail.push(g); par = g; tw *= .8; }
    const spade = box(2.0, .3, 2.0, Hm, 0, 0, -2.4); spade.rotation.y = Math.PI / 4; par.add(spade);
    // legs
    const legs = [];
    for (const [x, y, z] of [[-2.1, -1.5, 3.4], [2.1, -1.5, 3.4], [-2.2, -1.3, -2.8], [2.2, -1.3, -2.8]]) {
      const g = new THREE.Group(); g.position.set(x, y, z); body.add(g);
      g.add(box(1.4, 2.6, 1.6, C, 0, -1.3, 0)); g.add(box(1.6, .6, 2.1, C, 0, -2.75, .35));
      for (let k = -1; k <= 1; k++) g.add(box(.25, .3, .45, wh, k * .5, -2.9, 1.55)); legs.push(g); }
    // wings
    const wings = [];
    const pts = [[0, 1.0], [5, 2.1], [11, 1.6], [12.6, -.2], [9.6, -1.6], [8.2, -4.8], [5.8, -3.4], [3.8, -6.2], [1.8, -4.4], [0, -3.4]];
    for (const s of [-1, 1]) {
      const wg = new THREE.Group(); wg.position.set(s * 2.3, 2.0, 1.2); body.add(wg);
      const sh = new THREE.Shape(); pts.forEach(([x, z], i) => i ? sh.lineTo(x, z) : sh.moveTo(x, z));
      const geo = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }); geo.rotateX(Math.PI / 2); if (s < 0) geo.scale(-1, 1, 1);
      wg.add(new THREE.Mesh(geo, Wm));
      const bone = (a, b, th) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); const m = box(L, th, th, Hm, s * (a[0] + b[0]) / 2, .05, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(dz, s * dx); wg.add(m); };
      bone([0, 1.0], [5, 2.1], .55); bone([5, 2.1], [11, 1.6], .42); bone([11, 1.6], [12.6, -.2], .3);
      bone([5, 2.1], [8.2, -4.8], .22); bone([5, 2.1], [3.8, -6.2], .22); bone([11, 1.6], [9.6, -1.6], .2);
      wings.push(wg);
    }
    root.traverse(m => { if (m.isMesh) m.castShadow = false; });
    root.userData = { body, neck, head, jaw, tail, legs, wings, mouth, eyeM };
    return root;
  }
  function poseDragon(d, p = {}) {
    const u = d.userData, s = p.s ?? 1;
    d.visible = true; d.position.copy(p.pos); d.rotation.set(0, p.ry || 0, 0); d.scale.setScalar(s);
    u.body.rotation.set(p.pitch || 0, 0, p.roll || 0);
    const nk = p.neck || [-.55, -.25, .05]; u.neck.forEach((g, i) => { g.rotation.x = nk[i]; g.rotation.y = (p.neckY || 0) / 3; });
    u.head.rotation.set(p.head ?? .55, p.headY || 0, p.headR || 0);
    u.jaw.rotation.x = p.jaw || 0;
    u.tail.forEach((g, i) => { g.rotation.y = Math.sin((p.t || 0) * 2 - i * .6) * (p.tailAmp ?? .12); g.rotation.x = (p.tailLift ?? .12) * (i < 2 ? 1 : -.3); });
    const fl = p.flap ?? .35, fold = p.fold ?? 0;
    u.wings.forEach((w, i) => { const sg = i ? 1 : -1; w.rotation.set(0, -sg * fold * 1.1, sg * fl); });
    const lt = p.legTuck || 0; u.legs.forEach((l, i) => { l.rotation.x = lt * (i < 2 ? -.9 : 1.1) + (p.legX ? p.legX[i] : 0); });
    u.eyeM.emissiveIntensity = p.eye ?? 1.8;
    d.updateMatrixWorld(true);
  }
  const standY = s => 4.55 * s;
  function mouthOf(d) { const u = d.userData; const o = u.mouth.getWorldPosition(V(0, 0, 0)); u.head.getWorldQuaternion(_q); const dir = V(0, -.18, 1).applyQuaternion(_q).normalize(); return [o, dir]; }

  const fireD = makeDragon({ col: '#c3361f', belly: '#f0b23c', wing: '#7e1c14', horn: '#f1e2c2', eye: '#ffd23a' }); add(fireD);
  const iceD = makeDragon({ col: '#8fcdec', belly: '#eef9ff', wing: '#4a86b8', horn: '#ffffff', eye: '#55e6ff' }); add(iceD);
  const greenD = makeDragon({ col: '#3f9a4a', belly: '#d9e48c', wing: '#22603a', horn: '#eadcae', eye: '#ffe14a' }); add(greenD);
  const dragons = [fireD, iceD, greenD];

  // breath particles
  const fireP = add(particles(420, new THREE.Color(1.5, .55, .12), 1.7, true, .8));
  const frostP = add(particles(380, new THREE.Color(.7, 1.15, 1.6), 1.4, true, .8));
  const smokeP = add(particles(140, '#9a958e', 2.4, false, .55));
  const featherP = add(particles(40, '#fffaf0', .55, false, 1));
  const fireCore = add(glowSprite(new THREE.Color(1.6, .7, .2), 7));
  const frostCore = add(glowSprite(new THREE.Color(.7, 1.2, 1.7), 6));
  function basis(dir) { const up = Math.abs(dir.y) > .9 ? V(1, 0, 0) : V(0, 1, 0); const u = V(0, 0, 0).crossVectors(dir, up).normalize(); const w = V(0, 0, 0).crossVectors(dir, u).normalize(); return [u, w]; }
  function breath(P, core, o, dir, t, len, spread, k, rate = 1.5) {
    P.visible = k > 0.01; P.material.opacity = .8 * k; const [u, w] = basis(dir);
    updParticles(P, s => { const life = (t * rate * (.75 + s[2] * .5) + s[3]) % 1, r = spread * Math.pow(life, .8) * Math.sqrt(s[1]), a = s[0] * 6.283;
      const L = life * len * k; return [o.x + dir.x * L + (u.x * Math.cos(a) + w.x * Math.sin(a)) * r, o.y + dir.y * L + (u.y * Math.cos(a) + w.y * Math.sin(a)) * r + life * life * len * .06, o.z + dir.z * L + (u.z * Math.cos(a) + w.z * Math.sin(a)) * r]; });
    if (core) { core.visible = k > .01; core.position.copy(o).addScaledVector(dir, 1.2); core.material.opacity = .9 * k; }
  }
  function puffs(P, origins, t, k, rise = 4) {
    P.visible = k > .01; P.material.opacity = .55 * k;
    updParticles(P, (s, i) => { const o = origins[i % origins.length]; const life = (t * .9 + s[3]) % 1; return [o.x + (s[0] - .5) * 2 * life, o.y + life * rise, o.z + (s[1] - .5) * 2 * life]; });
  }

  // =================== NUGGET (rooster) ===================
  const nugFaces = {};
  function nugFace(expr, look = [0, 0]) {
    const key = expr + look.join(); if (nugFaces[key]) return nugFaces[key];
    const c = canvas(256, 256), g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = '#1a1210', ex = [70, 186], ey = 110;
    for (let i = 0; i < 2; i++) { const x = ex[i], sgn = i ? 1 : -1;
      if (expr === 'happy' || expr === 'laugh') { g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(x - 26, ey + 10); g.quadraticCurveTo(x, ey - 24, x + 26, ey + 10); g.stroke(); continue; }
      if (expr === 'crow') { g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(x - sgn * 26, ey - 18); g.lineTo(x + sgn * 16, ey); g.lineTo(x - sgn * 26, ey + 18); g.stroke(); continue; }
      const k = expr === 'shock' ? 1.15 : 1, pr = expr === 'shock' ? 11 : 20;
      g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.ellipse(x, ey, 31 * k, 36 * k, 0, 0, 7); g.fill(); g.stroke();
      g.save(); g.beginPath(); g.ellipse(x, ey, 31 * k, 36 * k, 0, 0, 7); g.clip();
      const px = x + look[0] * 10, py = ey + 4 + look[1] * 12; g.fillStyle = '#1b120c'; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px - 7, py - 8, 7, 0, 7); g.fill(); g.beginPath(); g.arc(px + 7, py + 8, 3.5, 0, 7); g.fill();
      if (expr === 'proud' || expr === 'determined') { g.fillStyle = '#f7f3ea'; g.fillRect(x - 40, ey - 50, 80, expr === 'proud' ? 42 : 30); g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 32, ey - (expr === 'proud' ? 8 : 18) - (expr === 'determined' ? sgn * -6 : 0)); g.lineTo(x + 32, ey - (expr === 'proud' ? 8 : 18) + (expr === 'determined' ? sgn * -6 : 0)); g.stroke(); }
      g.restore(); }
    g.fillStyle = 'rgba(255,120,120,.45)'; g.beginPath(); g.ellipse(40, 168, 18, 9, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(216, 168, 18, 9, 0, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (nugFaces[key] = t);
  }
  const nug = new THREE.Group(); add(nug); blob(nug, 2.0);
  const NW = mat('#f7f3ea', { roughness: .85 }), NR = mat('#e0262e', { roughness: .6 }), NY = mat('#f2a51e', { roughness: .6 });
  const nb = new THREE.Group(); nug.add(nb);
  nb.add(RB(1.5, 1.35, 1.8, NW, 0, 1.35, 0, .35));
  const chest = RB(1.3, 1.05, .8, NW, 0, 1.3, .78, .3); nb.add(chest);
  const nh = new THREE.Group(); nh.position.set(0, 2.05, .7); nb.add(nh);
  nh.add(RB(1.05, 1.05, 1.0, NW, 0, .4, 0, .25));
  const nfM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); const nf = new THREE.Mesh(new THREE.PlaneGeometry(.98, .98), nfM); nf.position.set(0, .45, .505); nh.add(nf);
  nh.add(box(.4, .2, .42, NY, 0, .26, .7));
  const lowB = new THREE.Group(); lowB.position.set(0, .16, .5); nh.add(lowB); lowB.add(box(.34, .12, .36, NY, 0, -.04, .2));
  nh.add(box(.2, .3, .14, NR, 0, -.06, .56));
  [[.26, .34, .26, 0, 1.0, .25], [.3, .44, .28, 0, 1.08, -.02], [.26, .34, .26, 0, .98, -.28]].forEach(([a, b, c2, x, y, z]) => nh.add(box(a, b, c2, NR, x, y, z)));
  const nWings = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .78, 1.75, -.05); nb.add(g); g.add(RB(.24, .95, 1.35, NW, 0, -.38, 0, .1)); return g; });
  const tailG = new THREE.Group(); tailG.position.set(0, 1.75, -.85); nb.add(tailG);
  [['#1f6b45', 0, -.55], ['#e39a2c', -.32, -.35], ['#e39a2c', .32, -.35], ['#24406e', 0, -.15]].forEach(([c2, z, rx], i) => { const f = RB(.28, 1.5, .5, mat(c2, { roughness: .5 }), z, .55, -.2, .1); f.rotation.set(rx - .4, 0, z * 1.1); tailG.add(f); });
  const nLegs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .32, .72, .05); nug.add(g); g.add(box(.15, .72, .15, NY, 0, -.36, 0)); g.add(box(.42, .08, .55, NY, 0, -.7, .1)); return g; });
  function setNug(p) {
    nug.visible = true; nug.position.copy(p.pos); nug.rotation.set(p.pitch || 0, p.ry || 0, p.roll || 0); nug.scale.setScalar(p.s ?? .75);
    const tx = nugFace(p.expr || 'neutral', p.look || [0, 0]); if (nfM.map !== tx) { nfM.map = tx; nfM.needsUpdate = true; }
    nb.position.y = p.bob || 0; nb.rotation.set(p.lean || 0, 0, 0);
    nh.rotation.set(p.hp || 0, p.hy || 0, p.hr || 0); lowB.rotation.x = p.beak || 0;
    const ch = p.chest ?? 1; chest.scale.set(ch, ch, ch); chest.position.z = .78 + (ch - 1) * .35;
    nWings.forEach((g, i) => { g.rotation.set(0, 0, (i ? -1 : 1) * (p.flap || 0)); });
    nLegs.forEach((g, i) => { g.rotation.x = p.walk ? Math.sin(p.walk + i * Math.PI) * .6 : (p.sit ? -1.3 : 0); });
    tailG.rotation.x = p.tail || 0;
    nug.children.forEach(c => { if (c.isMesh && c.material.map && c.geometry.type === 'PlaneGeometry') c.visible = !p.noShadow; });
    nug.updateMatrixWorld(true);
  }
  const NUG_H = 3.25; // top of comb at s=1

  // =================== EGGS ===================
  function spotTex(base, spot, seed, crack) {
    const c = canvas(512, 256), g = c.getContext('2d'); g.fillStyle = crack ? '#000' : base; g.fillRect(0, 0, 512, 256);
    let a = seed; const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
    if (!crack) { g.fillStyle = spot; for (let i = 0; i < 46; i++) { const x = r() * 512, y = 20 + r() * 216, s = 6 + r() * 16; g.beginPath(); g.ellipse(x, y, s * 1.3, s, 0, 0, 7); g.fill(); if (x < 40) { g.beginPath(); g.ellipse(x + 512, y, s * 1.3, s, 0, 0, 7); g.fill(); } } }
    else { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 24; i++) { const x = i / 24 * 512, y = 256 * .45 + (i % 2 ? -10 : 10); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.lineWidth = 3; for (let i = 0; i < 10; i++) { let x = r() * 512, y = 115; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - .5) * 30; y += (i % 2 ? -1 : 1) * (12 + r() * 14); g.lineTo(x, y); } g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const fixUV = geo => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, 1 - Math.acos(clamp(p.getY(i), -1, 1)) / Math.PI); uv.needsUpdate = true; return geo; };
  const capGeo = fixUV(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI * .45));
  const botGeo = fixUV(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, Math.PI * .45, Math.PI * .55));
  function makeEgg(base, spot, glow, seed) {
    const m = new THREE.MeshStandardMaterial({ map: spotTex(base, spot, seed), roughness: .55, emissive: glow, emissiveIntensity: .25, side: THREE.DoubleSide });
    const g = new THREE.Group(); const top = new THREE.Mesh(capGeo, m), bot = new THREE.Mesh(botGeo, m); g.add(top); g.add(bot); g.scale.set(1, 1.3, 1);
    g.userData = { top, bot, m }; return g; }
  const eggs = [makeEgg('#f2e3c8', '#c3361f', '#ff6a2a', 3), makeEgg('#e8f4fb', '#4a86b8', '#5ec8ff', 7), makeEgg('#e9efd0', '#3f9a4a', '#9be36a', 11), makeEgg('#fbf3e2', '#e2b23a', '#ffd06a', 17)];
  eggs.forEach(add); const myEgg = eggs[3];
  const crackTex = spotTex('#000', '#fff', 5, true);
  const pedM = mat('#7d7680', { roughness: .95 });
  const peds = [0, 1, 2, 3].map(() => { const g = new THREE.Group(); g.add(box(1.9, 1.2, 1.9, pedM, 0, .6, 0)); g.add(box(2.2, .25, 2.2, pedM, 0, 1.15, 0)); add(g); return g; });
  function setEgg(e, p) { e.visible = true; e.position.copy(p.pos); e.rotation.set(0, p.ry || 0, p.roll || 0); const s = p.s ?? 1; e.scale.set(s, 1.3 * s, s);
    const u = e.userData; u.m.emissiveIntensity = p.glow ?? .25;
    u.top.visible = p.top !== false; u.top.position.set(0, 0, 0); u.top.rotation.set(0, 0, 0);
    if (p.pop) { u.top.position.set(p.pop * .6, p.pop * 3.2 - p.pop * p.pop * 1.2, p.pop * .4); u.top.rotation.set(p.pop * 2.4, 0, p.pop * 3.5); } }
  const crackMat = new THREE.MeshBasicMaterial({ map: crackTex, color: new THREE.Color(2.2, 1.6, .5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 });
  const crackShell = new THREE.Group(); const cs1 = new THREE.Mesh(capGeo, crackMat), cs2 = new THREE.Mesh(botGeo, crackMat); crackShell.add(cs1); crackShell.add(cs2); add(crackShell);
  const EGG_C = V(0, 2.55, 0); // hero egg centre on its pedestal

  // =================== HERO ===================
  const hero = makeAvatar({ seed: 23, skin: '#e2a878', hair: 'swoop', hairColor: '#5a3420', iris: '#3d7a32',
    shirt: { style: 'hoodie', base: '#2f9e6a', trim: '#1b5e3f' }, pants: '#2b2f3a', shoes: '#ffffff' });
  blob(hero, 3.2); add(hero);
  const HEAD_TOP = 5.55;

  // =================== SUN ===================
  const sunFaces = {};
  function sunFace(expr) {
    if (sunFaces[expr]) return sunFaces[expr];
    const c = canvas(512, 512), g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
    const cx = 256, cy = 256;
    g.fillStyle = '#ffcf4a'; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(-26, -150); g.lineTo(0, -236); g.lineTo(26, -150); g.fill(); g.restore(); }
    const gr = g.createRadialGradient(cx - 40, cy - 50, 20, cx, cy, 160); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(1, '#ffc23a');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 158, 0, 7); g.fill(); g.strokeStyle = '#e8902a'; g.lineWidth = 8; g.stroke();
    const ink = '#7a3a12'; g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 12;
    const ex = [196, 316], ey = 232;
    const closed = (x, up) => { g.beginPath(); if (up) { g.moveTo(x - 30, ey + 8); g.quadraticCurveTo(x, ey - 26, x + 30, ey + 8); } else { g.moveTo(x - 30, ey - 4); g.quadraticCurveTo(x, ey + 20, x + 30, ey - 4); } g.stroke(); };
    const open = (x, k = 1) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, 30 * k, 36 * k, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = '#3a1a08'; g.beginPath(); g.arc(x, ey + 6, 18, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 7, ey - 2, 7, 0, 7); g.fill(); g.lineWidth = 12; };
    if (expr === 'sleep') { closed(ex[0], false); closed(ex[1], false); g.beginPath(); g.ellipse(256, 318, 12, 9, 0, 0, 7); g.fill(); g.font = 'bold 70px Pop'; g.fillStyle = '#5a7ad8'; g.fillText('z', 360, 150); g.font = 'bold 46px Pop'; g.fillText('z', 400, 100); }
    else if (expr === 'yawn') { closed(ex[0], false); closed(ex[1], false); g.fillStyle = '#8a2a10'; g.beginPath(); g.ellipse(256, 320, 44, 56, 0, 0, 7); g.fill(); g.fillStyle = '#ff7a6a'; g.beginPath(); g.ellipse(256, 350, 26, 16, 0, 0, 7); g.fill(); }
    else if (expr === 'wake') { open(ex[0], 1.1); open(ex[1], 1.1); g.fillStyle = ink; g.beginPath(); g.ellipse(256, 316, 18, 22, 0, 0, 7); g.fill(); }
    else if (expr === 'happy') { open(ex[0]); open(ex[1]); g.beginPath(); g.moveTo(206, 300); g.quadraticCurveTo(256, 356, 306, 300); g.stroke(); }
    else if (expr === 'wink') { open(ex[0]); closed(ex[1], true); g.fillStyle = '#8a2a10'; g.beginPath(); g.moveTo(200, 296); g.quadraticCurveTo(256, 370, 312, 296); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(255,110,90,.45)'; g.beginPath(); g.ellipse(150, 296, 28, 14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(362, 296, 28, 14, 0, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (sunFaces[expr] = t);
  }
  const sunM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, color: new THREE.Color(1.15, 1.08, 1.0) });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sunM); sun.renderOrder = -1; add(sun);
  const sunHalo = add(glowSprite(new THREE.Color(1.1, .62, .25), 1));
  let sunState = null;
  function setSun(p) { sunState = p; }
  function applySun(camera) {
    if (!sunState) { sun.visible = sunHalo.visible = false; return; }
    const p = sunState; sun.visible = sunHalo.visible = true; sun.position.copy(p.pos); sun.scale.setScalar(p.size); sun.quaternion.copy(E.camera.quaternion); sun.rotateZ(p.roll || 0);
    const tx = sunFace(p.expr || 'happy'); if (sunM.map !== tx) { sunM.map = tx; sunM.needsUpdate = true; }
    sunM.opacity = p.a ?? 1; sunHalo.position.copy(p.pos).add(V(0, 0, -5)); sunHalo.scale.setScalar(p.size * 2.6); sunHalo.material.opacity = (p.halo ?? .3) * (p.a ?? 1);
  }

  // =================== SET / PROPS ===================
  // clock hands
  tower.children.forEach(o => { if (o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01 && o.position.y > 35) o.visible = false; });
  const handM = mat('#1e1a18'); const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(0, 35, 5.2); minH.position.set(0, 35, 5.25);
  hourH.add(box(.42, 1.9, .1, handM, 0, .85, 0)); minH.add(box(.3, 2.8, .1, handM, 0, 1.25, 0)); tower.add(hourH); tower.add(minH);
  function setClock(h, m) { minH.rotation.z = -m / 60 * Math.PI * 2; hourH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; }
  // weathervane perch on the tower roof
  const perch = new THREE.Group(); perch.add(box(.35, 1.4, .35, mat('#2a2a30'), 0, .5, 0)); perch.add(box(1.6, .18, 1.6, mat('#2a2a30'), 0, 1.2, 0)); perch.position.set(0, 51.2, -50); tower.parent.add(perch);
  const PEAK = V(0, 52.5, -50);
  const myCrate = box(2.2, 2.2, 2.2, mat('#8a5a2b', { roughness: .9 }), 0, 1.1, 0); add(myCrate);
  // shockwave ring
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, .7), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 64), ringM); add(ring);
  function setRing(c, r, a, faceCam = true) { ring.visible = a > .01; ring.position.copy(c); ring.scale.setScalar(r); ringM.opacity = a; if (faceCam) ring.quaternion.copy(E.camera.quaternion); else ring.rotation.set(-Math.PI / 2, 0, 0); }
  const burst = add(glowSprite(new THREE.Color(1.7, 1.3, .6), 10));

  // =================== HELPERS ===================
  function kid(av, x, z, ry, pose) { place(av, x, 0, z, ry); poseAvatar(av, pose); }
  function kidLook(av, x, z, tx, tz, pose) { kid(av, x, z, faceTo(x, z, tx, tz), pose); }
  function crowdArc(t, mode, cx, cz, R, a0, a1, lx, lz, n = 8, skip = 0) {
    for (let i = 0; i < n; i++) { const c = crowd[i + skip]; const a = mix(a0, a1, n > 1 ? i / (n - 1) : .5); const rr = R + (i % 2) * 2.2;
      const x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr; const ph = t * 9 + i * 1.7;
      const pose = mode === 'laugh' ? { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(ph)) * .12, pitch: -.1 } : mode === 'cheer' ? { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .22 }
        : mode === 'shock' ? { expr: 'shock', armsOut: .3 } : mode === 'worried' ? { expr: 'worried', pitch: -.2 } : mode === 'cold' ? { expr: 'worried', belly: 1, bob: Math.sin(t * 60 + i) * .03, pitch: .1 }
        : mode === 'up' ? { expr: 'worried', pitch: -.55 } : mode === 'squint' ? { expr: 'happy', pitch: -.35 } : { expr: 'neutral', pitch: -.1 };
      kidLook(c, x, z, lx, lz, pose); }
  }
  function hudBig(str, a, col = '#ffd83a', scale = 1, y = .17) {
    return () => { hg.save(); hg.globalAlpha = a; hg.textAlign = 'center'; hg.lineJoin = 'round'; const z = W / 1080 * scale; hg.translate(W / 2, H * y); hg.scale(z, z);
      hg.font = 'bold 150px Pop'; hg.lineWidth = 20; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; };
  }
  const nightDim = { a: 0 };
  function post() { skyMoon.material.opacity *= (1 - nightDim.a); moonCore.material.opacity *= (1 - nightDim.a); applySun(); if (sunState) { sunGlow.position.copy(sunState.pos); sunGlow.material.opacity = (sunState.glow ?? 0); } }

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 1.15, 'IN THIS TOWN,'], [1.15, 2.45, 'WHEN YOU TURN *10*...'], [2.45, 4.05, 'A *DRAGON EGG* CHOOSES YOU.'],
    [4.1, 6.05, 'MIA\'S EGG HATCHED A *FIRE* DRAGON.'], [6.1, 7.65, 'LEO GOT AN *ICE* DRAGON.'], [7.7, 9.15, 'THEN IT WAS *MY* TURN.'],
    [9.2, 10.85, 'MY EGG STARTED TO *CRACK*...'], [10.9, 12.35, 'EVERYONE *LEANED IN*...'], [12.4, 13.75, 'AND OUT CAME...'],
    [13.8, 15.25, 'A... *CHICKEN*.'], [15.3, 17.05, 'NOT A DRAGON. A *CHICKEN*.'], [17.1, 18.5, 'EVERYONE *LAUGHED*.'],
    [18.55, 20.15, 'EVEN THE *DRAGONS* LAUGHED.'], [20.2, 21.75, 'I NAMED HIM *NUGGET*.'], [21.8, 23.2, 'HE COULDN\'T *FLY*.'],
    [23.25, 24.85, 'HE COULDN\'T BREATHE *FIRE*.'], [24.9, 26.55, 'HE JUST... *PECKED* THINGS.'],
    [26.6, 28.05, 'BUT ONE MORNING...'], [28.1, 29.75, 'THE SUN *DIDN\'T* COME UP.'], [29.8, 31.45, '*7 AM*. STILL DARK.'], [31.5, 33.15, '*9 AM*. STILL DARK.'],
    [33.2, 35.3, 'THE DRAGONS BREATHED *FIRE* AT THE SKY...'], [35.35, 36.6, '*NOTHING*.'], [36.65, 38.55, 'THE WHOLE TOWN STARTED TO *FREEZE*.'],
    [38.6, 40.5, 'THEN NUGGET CLIMBED THE *CLOCK TOWER*.'], [40.55, 42.15, 'ALL THE WAY TO THE *TOP*.'], [42.2, 43.85, 'HE PUFFED UP HIS *CHEST*...'],
    [43.9, 46.0, '*COCK-A-DOODLE-DOO!*'], [46.05, 48.0, 'AND THE SUN... *WOKE UP*.'], [48.05, 49.7, 'IT WAS JUST *SLEEPING IN*!'],
    [49.75, 51.6, 'TURNS OUT, NOBODY IN THIS TOWN...'], [51.65, 53.25, 'EVER HAD A *ROOSTER*.'], [53.3, 55.1, 'THE DRAGONS *BOWED* TO NUGGET.'],
    [55.15, 57.15, 'NOW THE WHOLE TOWN WAKES UP TO *HIM*.'], [57.2, 58.75, 'EVEN THE *SUN*.'], [58.8, 61.0, 'BEST EGG *EVER*.'],
  ];
  const DURATION = 61.0;
  const SEGMENTS = [0, 4.1, 7.7, 10.9, 13.8, 17.1, 20.2, 23.25, 26.6, 29.8, 33.2, 36.65, 40.55, 43.9, 46.05, 49.75, 53.3, 57.2, 61.0];

  // stage positions
  const FD_HOME = V(-11, 0, -9), ID_HOME = V(11, 0, -9), GD_HOME = V(0, 0, -16);

  function frame(t) {
    for (const o of mine) o.visible = false;
    sunState = null; nightDim.a = 0; setClock(6, 30);
    let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .6;

    if (t < 2.45) { // A1 HOOK: fire dragon swoops over the plaza, breathing fire
      const k = t / 2.45;
      const pos = V(mix(-9, 6, k), mix(23, 25, k), mix(-26, 4, k));
      const ry = Math.atan2(15, 30) ;
      poseDragon(fireD, { pos, ry, s: 1.9, pitch: -.12, roll: .12 - k * .2, flap: Math.sin(t * 7.5) * .75, neck: [-.15, .05, .15], head: .05, headY: -.35 + k * .2, jaw: .6, legTuck: 1, t, tailAmp: .3, eye: 2.6 });
      const [o, d] = mouthOf(fireD);
      breath(fireP, fireCore, o, d, t, 26, 6, 1, 1.4);
      fx.position.copy(o).addScaledVector(d, 5); fx.color.set('#ff8a3a'); fx.intensity = 200;
      for (let i = 0; i < 9; i++) { const c = crowd[i]; const x = -12 + i * 3, z = 8 + (i % 2) * 3; kidLook(c, x, z, 0, -10, { expr: i % 3 ? 'shock' : 'happy', armsUp: i % 3 ? 0 : .8, armsOut: i % 3 ? .3 : 0, pitch: -.6 }); }
      cam(V(7, 7, 42), V(-1, 19 + k * 3, -6), 54);
      keyFrom(-4, 4, 6, .5, '#cfdcff'); rim(V(0, 40, -60), V(0, 22, -10), 2.2, '#ffb070');
      shk = .18; flash = t < .12 ? .25 * (1 - t / .12) : 0;
    } else if (t < 4.1) { // A2: the egg ceremony — four glowing eggs on pedestals
      const lt = t - 2.45; const xs = [-6.6, -2.2, 2.2, 6.6];
      eggs.forEach((e, i) => { place(peds[i], xs[i], 0, 0); setEgg(e, { pos: V(xs[i], 2.55, 0), glow: .35 + .25 * Math.sin(t * 4 + i), roll: Math.sin(t * 3 + i * 2) * .05 }); });
      const ks = [mia, leo, hero, crowd[3]]; [2, 3, 1, 0].forEach((ei, j) => { kidLook(ks[j], xs[ei], -3, xs[ei], 6, { expr: ks[j] === hero ? 'determined' : 'happy', pitch: .15 }); });
      crowdArc(t, 'look', 0, -2, 12, -2.2, -4.0, 0, 0, 6, 4);
      gold.position.set(0, 4.5, 3); gold.intensity = 30;
      cam(V(-1.5 + lt * .6, 3.4, 11 - lt * .8), V(0, 2.9, -.5), 50);
      keyFrom(-4, 5, 6, 1.0, '#ffe2c0'); rim(V(0, 20, -30), V(0, 3, 0), 2.2, '#9fb8ff');
      motes.visible = true; motes.material.opacity = .7; updParticles(motes, s => { const life = (t * .3 + s[3]) % 1; return [(s[0] - .5) * 16, .5 + life * 6, (s[1] - .5) * 4]; });
    } else if (t < 6.1) { // B1: Mia's fire dragon roars fire into the sky
      const lt = t - 4.1, roar = sm(.3, .7, lt);
      poseDragon(fireD, { pos: V(1.5, standY(.85), -6), ry: -.45, s: .85, neck: [-.9 * roar - .3, -.4 * roar, -.1], head: .1 + .3 * (1 - roar), jaw: .75 * roar, flap: .6 + .3 * Math.sin(t * 6), fold: .2, t, tailAmp: .25 });
      if (roar > .05) { const [o, d] = mouthOf(fireD); breath(fireP, fireCore, o, d, t, 18 * roar, 4.5, roar); fx.position.copy(o).addScaledVector(d, 4); fx.color.set('#ff8a3a'); fx.intensity = 130 * roar; }
      kidLook(mia, -3.2, 3, 2, 12, { expr: 'happy', armsUp: .9, bob: Math.abs(Math.sin(t * 8)) * .15 });
      setEgg(eggs[0], { pos: V(-5, .9, 2.4), top: false, roll: .5 });
      cam(V(-7, 4, 27 - lt * .6), V(-.5, 10, -3), 58);
      keyFrom(-4, 5, 6, .9, '#ffe2c0'); rim(V(10, 20, -20), V(0, 6, -4), 2.5, '#ff9a5a');
      shk = roar > .2 ? .12 : 0;
    } else if (t < 7.7) { // B2: Leo's ice dragon breathes frost
      const lt = t - 6.1, roar = sm(.2, .55, lt);
      poseDragon(iceD, { pos: V(-1.5, standY(.85), -6), ry: .45, s: .85, neck: [-.8 * roar - .3, -.35 * roar, -.05], head: .15 + .3 * (1 - roar), jaw: .7 * roar, flap: .5, fold: .3, t, tailAmp: .2 });
      if (roar > .05) { const [o, d] = mouthOf(iceD); breath(frostP, frostCore, o, d, t, 17 * roar, 4, roar); fx.position.copy(o).addScaledVector(d, 4); fx.color.set('#7fd8ff'); fx.intensity = 110 * roar; }
      kidLook(leo, 3.4, 3, -2, 12, { expr: 'smile', belly: 1, pitch: .05 });
      snow.visible = true; snow.material.opacity = .7 * roar; updParticles(snow, s => { const life = (t * .25 + s[3]) % 1; return [(s[0] - .5) * 22, 14 - life * 14, -6 + (s[1] - .5) * 14]; });
      cam(V(7, 4, 27 - lt * .6), V(.5, 10, -3), 58);
      keyFrom(4, 5, 6, .9, '#e2ecff'); rim(V(-10, 20, -20), V(0, 6, -4), 2.5, '#7fd0ff');
    } else if (t < 9.2) { // B3: then it was my turn — hero holds his egg
      const lt = t - 7.7;
      kid(hero, 0, 0, 0, { expr: lt < .7 ? 'worried' : 'determined', pitch: .12 });
      hero.userData.armL.rotation.set(-1.15, 0, .35); hero.userData.armR.rotation.set(-1.15, 0, -.35);
      setEgg(myEgg, { pos: V(0, 2.75, 1.35), s: .78, glow: .15 + .08 * Math.sin(t * 5) });
      poseDragon(fireD, { pos: V(-9, standY(.8), -12), ry: .5, s: .8, neck: [-.6, -.2, .1], head: .7, flap: .2, fold: .6, t });
      poseDragon(iceD, { pos: V(9, standY(.8), -12), ry: -.5, s: .8, neck: [-.6, -.2, .1], head: .7, flap: .2, fold: .6, t });
      kidLook(mia, -5.5, -5, 0, 4, { expr: 'smile' }); kidLook(leo, 5.5, -5, 0, 4, { expr: 'smile' });
      gold.position.set(0, 3, 3.5); gold.intensity = 4;
      cam(V(.4, 4.7, 7.6 - lt * .5), V(0, 4.1, 0), 42);
      keyFrom(-3, 3, 5, 1.6, '#ffe6c8'); rim(V(0, 15, -15), V(0, 4, 0), 2.6, '#9fb8ff');
    } else if (t < 13.8) { // C: the egg cracks, everyone leans in, the top pops
      place(peds[3], 0, 0, 0);
      if (t < 10.9) { // C1 crack
        const lt = t - 9.2, cr = lin(0, 1.5, lt), sh = .04 + .1 * cr;
        setEgg(myEgg, { pos: EGG_C.clone().add(V(Math.sin(t * 40) * sh * .3, 0, 0)), roll: Math.sin(t * 33) * sh, glow: .15 + .25 * cr });
        crackShell.visible = true; crackShell.position.copy(myEgg.position); crackShell.rotation.copy(myEgg.rotation); crackShell.scale.copy(myEgg.scale).multiplyScalar(1.004); crackMat.opacity = cr;
        kidLook(hero, 0, -3.2, 0, 4, { expr: 'worried', pitch: .35 });
        gold.position.copy(EGG_C).add(V(0, 0, 2)); gold.intensity = 3 + 7 * cr;
        cam(V(.5, 3.1, 6.8 - lt * .4), V(0, 3.4, -.5), 42);
        keyFrom(-3, 4, 5, 1.2, '#ffe6c8'); rim(V(0, 15, -15), V(0, 3, 0), 2.0, '#9fb8ff');
      } else if (t < 12.4) { // C2 everyone leaned in (egg's-eye view)
        const lt = t - 10.9, lean = eOut(lin(0, .8, lt));
        const ring8 = [[hero, -0.05], [mia, -.6], [leo, .55], [crowd[0], -1.1], [crowd[2], 1.05], [crowd[4], -.32], [crowd[6], .3]];
        ring8.forEach(([av, a], i) => { const R = (i > 4 ? 6.2 : 4.4) - lean * .5; const x = Math.sin(a) * R, z = -Math.cos(a) * R; kidLook(av, x, z, 0, 0, { expr: av === hero ? 'worried' : (i % 2 ? 'shock' : 'neutral'), pitch: .25 + .25 * lean }); av.rotation.x = .12 * lean; });
        poseDragon(fireD, { pos: V(-11, standY(.8), -14), ry: faceTo(-11, -14, 0, 0), s: .8, neck: [-.1, .25 * lean, .35 * lean], head: .9, t, fold: .6, flap: .2 });
        poseDragon(iceD, { pos: V(11, standY(.8), -14), ry: faceTo(11, -14, 0, 0), s: .8, neck: [-.1, .25 * lean, .35 * lean], head: .9, t, fold: .6, flap: .2 });
        gold.position.set(0, 3.5, 0); gold.intensity = 5;
        setEgg(myEgg, { pos: EGG_C.clone().add(V(Math.sin(t * 40) * .03, 0, 0)), roll: Math.sin(t * 33) * .12, glow: .4 }); place(peds[3], 0, 0, 0);
        cam(V(0, 3.6, 8 - lt * .5), V(0, 5.0, -4), 58);
        keyFrom(0, -3, 0, .9, '#ffd08a'); rim(V(0, 30, -10), V(0, 6, -4), 1.2, '#9fb8ff');
      } else { // C3 out came... the top pops
        const lt = t - 12.4, pop = lt > .55 ? eOut(lin(.55, 1.3, lt)) : 0;
        setEgg(myEgg, { pos: EGG_C.clone().add(V(lt < .55 ? Math.sin(t * 60) * .08 : 0, 0, 0)), roll: lt < .55 ? Math.sin(t * 45) * .12 : 0, glow: .3 + (pop > 0 ? .5 * (1 - pop) : 0), pop });
        crackShell.visible = lt < .55; crackShell.position.copy(myEgg.position); crackShell.rotation.copy(myEgg.rotation); crackShell.scale.copy(myEgg.scale).multiplyScalar(1.004); crackMat.opacity = 1;
        kidLook(hero, 0, -3.4, 0, 4, { expr: pop > 0 ? 'shock' : 'worried', pitch: .25, armsOut: pop > 0 ? .4 : 0 });
        if (pop > 0) { burst.visible = true; burst.position.copy(EGG_C).add(V(0, 1.4, .5)); burst.material.opacity = .45 * (1 - pop * .7); burst.scale.setScalar(4 + 6 * pop); }
        gold.position.copy(EGG_C).add(V(0, 2, 2)); gold.intensity = 5 + (pop > 0 ? 20 * (1 - pop) : 0);
        flash = pop > 0 && pop < .3 ? .2 * (1 - pop / .3) : 0; shk = pop > 0 && pop < .4 ? .15 : 0;
        cam(V(0, 3.6, 8.5), V(0, 3.6, -.5), 44);
        keyFrom(-3, 4, 5, 1.0, '#ffe6c8'); rim(V(0, 15, -15), V(0, 3, 0), 2.0, '#9fb8ff');
      }
    } else if (t < 15.3) { // D1: a... chicken (sitting in the shell)
      const lt = t - 13.8; place(peds[3], 0, 0, 0);
      setEgg(myEgg, { pos: EGG_C, top: false, glow: .1 });
      const blink = lt > .5 && lt < .62, bawk = lt > 1.0;
      setNug({ pos: EGG_C.clone().add(V(0, -.9, 0)), s: .72, expr: blink ? 'happy' : 'neutral', look: [0, .1], hr: lt > .7 ? .25 : 0, beak: bawk ? .5 * Math.abs(Math.sin((lt - 1) * 18)) : 0, sit: 1, noShadow: true });
      if (myEgg.userData.top) { myEgg.userData.top.visible = true; myEgg.userData.top.position.set(1.0, -1.7, 1.4); myEgg.userData.top.rotation.set(2.6, 0, .4); }
      motes.visible = true; motes.material.opacity = .6; updParticles(motes, s => { const life = (t * .4 + s[3]) % 1; return [(s[0] - .5) * 5, 3 + life * 3, (s[1] - .5) * 3]; });
      gold.position.copy(EGG_C).add(V(0, 2, 3)); gold.intensity = 4;
      cam(V(0, 4.0, 7.4 - lt * .3), V(0, 3.2, 0), 40);
      keyFrom(-2, 3, 4, 1.4, '#fff0d8'); rim(V(0, 10, -10), V(0, 3, 0), 2.4, '#ffd08a');
    } else if (t < 17.1) { // D2: not a dragon. a chicken. (he hops onto my head)
      const lt = t - 15.3, J0 = .55, J1 = 1.05, jk = lin(J0, J1, lt);
      kid(hero, 0, 0, 0, { expr: lt < 1.1 ? 'neutral' : 'worried', pitch: lt > 1.1 ? -.05 : .05 });
      hero.userData.head.position.y += 0;
      let np, ex = 'happy';
      if (lt < J0) np = V(1.8, 0, 2.2); else if (jk < 1) np = V(mix(1.8, 0, jk), mix(0, HEAD_TOP, eOut(jk)) + Math.sin(jk * Math.PI) * 2.2, mix(2.2, -.05, jk)); else np = V(0, HEAD_TOP, -.05);
      setNug({ pos: np, s: .62, ry: jk < 1 ? -.6 : 0, expr: lt > J1 ? 'proud' : ex, flap: jk > 0 && jk < 1 ? Math.sin(lt * 40) * .9 : 0, bob: lt > J1 ? Math.abs(Math.sin(lt * 6)) * .04 : 0 });
      cam(V(.3, 5.4, 8.6), V(0, 5.3, 0), 40);
      keyFrom(-3, 3, 5, 1.5, '#ffe6c8'); rim(V(0, 15, -15), V(0, 5, 0), 2.4, '#9fb8ff');
      shk = lt > J1 && lt < J1 + .15 ? .06 : 0;
    } else if (t < 18.55) { // D3: everyone laughed
      kid(hero, 0, 0, 0, { expr: 'worried', pitch: .05 }); setNug({ pos: V(0, HEAD_TOP, -.05), s: .62, expr: 'proud' });
      crowdArc(t, 'laugh', 0, 0, 7.5, -1.25, 1.25, 0, 0, 8);
      kidLook(mia, -4.2, -6.5, 0, 0, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(t * 9)) * .12 });
      kidLook(leo, 4.2, -6.5, 0, 0, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(t * 9 + 1)) * .12 });
      crowd.slice(0, 8).forEach(c => { c.position.z = -Math.abs(c.position.z); });
      cam(V(0, 4.2, 13.5), V(0, 3.8, -3), 54);
      keyFrom(-3, 5, 6, 1.1, '#ffe6c8'); rim(V(0, 20, -25), V(0, 4, 0), 2.0, '#9fb8ff');
    } else if (t < 20.2) { // D4: even the dragons laughed
      const lt = t - 18.55; const pts = [];
      [[fireD, -6.5, -7], [iceD, 6.5, -7], [greenD, 0, -11]].forEach(([d, x, z], i) => {
        const b = Math.sin(t * 13 + i * 2); poseDragon(d, { pos: V(x, standY(.85) + b * .15, z), ry: faceTo(x, z, 0, 8), s: .85, neck: [-.45, -.15 + b * .1, .1], head: .35 + b * .15, jaw: .45 + .3 * Math.abs(b), fold: .6, flap: .2, t, tailAmp: .4 });
        const [o] = mouthOf(d); pts.push(o.clone().add(V(0, 1.2, 0))); });
      puffs(smokeP, pts, t, 1, 4);
      cam(V(0, 5, 19), V(0, 8, -7), 58);
      keyFrom(-3, 2, 6, 1.0, '#ffe6c8'); rim(V(0, 25, -40), V(0, 8, -8), 2.2, '#ffb070');
    } else if (t < 21.8) { // E1: I named him Nugget (hug)
      const lt = t - 20.2;
      kid(hero, 0, 0, 0, { expr: 'happy', pitch: .15, bob: Math.sin(t * 4) * .03 });
      hero.userData.armL.rotation.set(-1.25, 0, .5); hero.userData.armR.rotation.set(-1.25, 0, -.5);
      setNug({ pos: V(0, 2.05, 1.15), s: .62, expr: 'happy', hr: -.15, noShadow: true });
      motes.visible = true; motes.material.opacity = .6; updParticles(motes, s => { const life = (t * .35 + s[3]) % 1; return [(s[0] - .5) * 6, 2 + life * 5, 1 + (s[1] - .5) * 2]; });
      cam(V(-.6, 4.4, 7.3 - lt * .35), V(0, 4.0, 0), 42);
      keyFrom(-3, 3, 5, 1.6, '#ffe6c8'); rim(V(0, 15, -15), V(0, 4, 0), 2.6, '#ffd08a');
    } else if (t < 23.25) { // E2: he couldn't fly — jumps off a crate, bonk
      const lt = t - 21.8, J = .4, L = 1.0;
      place(myCrate, 0, 1.1, -2); myCrate.visible = true;
      let pos, ex = 'determined', flap = 0, pitch = 0, roll = 0;
      if (lt < J) { pos = V(0, 2.2, -2); flap = Math.sin(lt * 30) * .3; }
      else if (lt < L) { const k = lin(J, L, lt); pos = V(mix(0, 2.6, k), 2.2 + Math.sin(k * Math.PI) * 1.6 - k * 2.2, mix(-2, 1, k)); flap = Math.sin(lt * 50) * 1.1; ex = k > .5 ? 'shock' : 'determined'; pitch = k * .4; }
      else { pos = V(2.6, 0, 1); ex = 'shock'; roll = 1.45; pitch = 0; }
      setNug({ pos, s: .7, ry: .9, expr: ex, flap, pitch, roll });
      if (lt > L) { featherP.visible = true; updParticles(featherP, s => { const e = lin(L, L + .5, lt); return [2.6 + (s[0] - .5) * 3 * e, .6 + s[1] * 2.2 * e - e * e * 1.2, 1 + (s[2] - .5) * 2 * e]; }); }
      kidLook(hero, -3.4, 1.6, 0, 0, { expr: lt > L ? 'worried' : 'neutral', pitch: .2 });
      cam(V(1.2, 2.8, 10), V(.8, 2.0, -.5), 46);
      keyFrom(-3, 4, 5, 1.3, '#ffe6c8'); rim(V(0, 15, -15), V(0, 2, 0), 2.0, '#9fb8ff');
      shk = lt > L && lt < L + .15 ? .1 : 0;
    } else if (t < 24.9) { // E3: he couldn't breathe fire — tiny puff next to a real dragon
      const lt = t - 23.25;
      const big = sm(.05, .3, lt) * (1 - sm(.75, .9, lt));
      poseDragon(fireD, { pos: V(-3.8, standY(.8), -5), ry: .5, s: .8, neck: [-.55, -.2, 0], head: .45, jaw: .7 * big, fold: .6, flap: .2, t });
      if (big > .05) { const [o, d] = mouthOf(fireD); breath(fireP, fireCore, o, d, t, 14 * big, 3.5, big); fx.position.copy(o).addScaledVector(d, 3); fx.color.set('#ff8a3a'); fx.intensity = 90 * big; }
      const tryk = lt > .95;
      setNug({ pos: V(1.8, 0, 2), s: .75, ry: -.25, expr: tryk ? (lt > 1.25 ? 'shock' : 'crow') : 'determined', beak: tryk ? .7 : 0, chest: tryk ? 1.2 : 1, hp: tryk ? -.2 : 0 });
      if (lt > 1.15) { smokeP.visible = true; smokeP.material.opacity = .7 * (1 - lin(1.15, 1.6, lt)); const e = lin(1.15, 1.6, lt);
        updParticles(smokeP, (s, i) => i < 6 ? [1.6 + e * 1.2 + (s[0] - .5) * .5, 2.4 + e * .7 + (s[1] - .5) * .5, 3.2 + e * .5] : [0, -50, 0]); }
      cam(V(3, 3.5, 18), V(-.5, 5, -2), 54);
      keyFrom(-3, 4, 5, 1.2, '#ffe6c8'); rim(V(0, 15, -15), V(0, 3, 0), 2.0, '#ff9a5a');
    } else if (t < 26.6) { // E4: he just pecked things (ice dragon's toe)
      const lt = t - 24.9; const peck = Math.max(0, Math.sin(lt * 14)), ouch = lt > .9;
      poseDragon(iceD, { pos: V(0, standY(.85) + (ouch ? .6 * Math.abs(Math.sin((lt - .9) * 9)) : 0), -3.5), ry: .25, s: .85, neck: [-.3, .2, .3], head: ouch ? .2 : .8, jaw: ouch ? .5 : 0, fold: ouch ? 0 : .6, flap: ouch ? .9 : .2, t, legX: ouch ? [-.9, 0, 0, 0] : null });
      setNug({ pos: V(-1.2, 0, .9), s: .7, ry: -.35, expr: 'determined', lean: ouch ? 0 : peck * .55, hp: ouch ? 0 : peck * .4 });
      cam(V(-4.5, 1.6, 7.5), V(-1, 2.4, -1), 55);
      keyFrom(-3, 4, 5, 1.2, '#ffe6c8'); rim(V(0, 15, -15), V(0, 2, 0), 2.0, '#7fd0ff');
      shk = ouch && lt < 1.05 ? .05 : 0;
    } else if (t < 29.8) { // F1/F2: but one morning... the sun didn't come up
      nightDim.a = 1;
      if (t < 28.1) { const lt = t - 26.6; setClock(7, 0 + lt * .3);
        cam(V(4.5, 31.5, -21 - lt * 1.0), V(0, 35.2, -45), 44);
        keyFrom(2, -4, 6, 1.0, '#ffe7b0'); rim(V(0, 10, -10), V(0, 35, -45), 1.5, '#ffe7b0');
        extra = hudBig('7:00 AM', clamp((t - 26.75) / .2), '#ffffff', .8, .14);
      } else { const lt = t - 28.1; setClock(7, 10);
        kidLook(hero, 2, 6, 0, -60, { expr: 'worried', pitch: -.45 }); setNug({ pos: V(2, HEAD_TOP, 5.95), s: .62, ry: Math.PI, expr: 'neutral', hp: -.4 });
        kidLook(mia, -3, 5, 0, -60, { expr: 'worried', pitch: -.45 }); kidLook(leo, 6, 4.5, 0, -60, { expr: 'worried', pitch: -.45 });
        crowdArc(t, 'up', 0, 10, 6, -1.4, 1.4, 0, -60, 7);
        cam(V(0, 7, 34 - lt * .6), V(0, 14, -40), 56);
        keyFrom(-3, 5, 6, .6, '#cfdcff'); rim(V(0, 30, -80), V(0, 4, 4), 1.4, '#6f86c9');
      }
    } else if (t < 33.2) { // F3/F4: 7 AM still dark, 9 AM still dark
      nightDim.a = 1; const nine = t > 31.5, lt = nine ? t - 31.5 : t - 29.8;
      if (!nine) {
        poseDragon(fireD, { pos: V(-8, standY(.8), 14), ry: Math.PI - .4, s: .8, neck: [-.7, -.3, 0], head: .2, fold: .6, flap: .2, t });
        poseDragon(iceD, { pos: V(8, standY(.8), 14), ry: Math.PI + .4, s: .8, neck: [-.7, -.3, 0], head: .2, fold: .6, flap: .2, t });
        kidLook(mia, -2.5, 1, 0, -60, { expr: 'worried', pitch: -.5 }); kidLook(leo, 2.5, 1, 0, -60, { expr: 'worried', pitch: -.5 });
        cam(V(0, 1.8, -12 + lt * .3), V(0, 6.5, 4), 60);
        keyFrom(-3, 5, 6, .7, '#cfdcff'); rim(V(0, 30, -60), V(0, 6, -4), 1.4, '#6f86c9');
        extra = hudBig('7:00 AM', 1, '#ffffff', .8, .14);
      } else { setClock(9, 0);
        cam(V(-4, 31.8, -22), V(0, 35.2, -45), 30 - lt * 1.5);
        keyFrom(2, -4, 6, 1.0, '#ffe7b0'); rim(V(0, 10, -10), V(0, 35, -45), 1.5, '#ffe7b0');
        extra = hudBig('9:00 AM', clamp(lt / .15), '#ff6a5a', .8 + .15 * Math.exp(-lt * 6), .14);
      }
    } else if (t < 36.65) { // G1/G2: dragons breathe fire at the sky... nothing
      nightDim.a = 1; const g2 = t > 35.35, lt = g2 ? t - 35.35 : t - 33.2;
      if (!g2) {
        const k = sm(.1, .5, lt); const pts = [[fireD, -9, 18, -14, .3], [greenD, 0, 22, -20, 0], [iceD, 9, 18, -14, -.3]];
        pts.forEach(([d, x, y, z, ry], i) => { poseDragon(d, { pos: V(x, y + Math.sin(t * 3 + i) * .6, z), ry, s: .9, pitch: -.55, neck: [-.6, -.5, -.3], head: -.1, jaw: .7 * k, flap: Math.sin(t * 7 + i) * .7, legTuck: 1, t, tailAmp: .3 }); });
        { const [o, d] = mouthOf(fireD); breath(fireP, fireCore, o, d, t, 22 * k, 4.5, k); }
        { const [o, d] = mouthOf(iceD); breath(frostP, frostCore, o, d, t, 20 * k, 4, k); }
        fx.position.set(-6, 30, -16); fx.color.set('#ff8a3a'); fx.intensity = 160 * k;
        crowdArc(t, 'up', 0, 2, 5, -1.4, 1.4, 0, -20, 7);
        cam(V(0, 1.8, 20), V(0, 22, -16), 64);
        keyFrom(-3, 5, 6, .6, '#cfdcff'); rim(V(0, 40, -60), V(0, 20, -14), 1.8, '#ff9a5a');
      } else { // nothing — fire fizzles, the dragon droops
        const droop = eOut(lin(.1, .8, lt));
        poseDragon(fireD, { pos: V(0, 18 - droop * 2, -8), ry: .2, s: .9, pitch: -.1, neck: [-.3 + droop * .5, -.1 + droop * .3, .1], head: .4 + droop * .4, jaw: .25, flap: Math.sin(t * 5) * .4, legTuck: 1, t });
        const [o] = mouthOf(fireD); puffs(smokeP, [o], t, .5 * (1 - lin(.6, 1.2, lt)), 3);
        cam(V(10, 12, 24), V(0, 17, -8), 50);
        keyFrom(-3, 5, 6, .8, '#cfdcff'); rim(V(0, 40, -60), V(0, 18, -8), 1.6, '#6f86c9');
      }
    } else if (t < 38.6) { // G3: the whole town started to freeze
      nightDim.a = 1; const lt = t - 36.65;
      kid(hero, 0, 0, 0, { expr: 'worried', belly: 1, bob: Math.sin(t * 60) * .03, pitch: .1 });
      setNug({ pos: V(0, HEAD_TOP, -.05), s: .62, expr: lt > 1.0 ? 'determined' : 'neutral', look: [lt > 1.0 ? -.6 : 0, -.4], hy: lt > 1.0 ? -.5 : 0, hp: -.2 });
      crowdArc(t, 'cold', 0, 0, 6, -2.4, -3.9, 0, 0, 4);
      kidLook(mia, -3.4, -2.5, 0, 8, { expr: 'worried', belly: 1, bob: Math.sin(t * 55) * .03 });
      snow.visible = true; snow.material.opacity = .9; updParticles(snow, s => { const life = (t * .22 + s[3]) % 1; return [(s[0] - .5) * 18, 12 - life * 12, (s[1] - .5) * 14]; });
      cam(V(.6, 5.6, 12 - lt * .5), V(0, 5.0, 0), 44);
      keyFrom(-3, 3, 5, 1.1, '#d6e4ff'); rim(V(0, 15, -15), V(0, 5, 0), 2.0, '#8fb0ff');
    } else if (t < 40.55) { // H1: Nugget climbed the clock tower (hop, hop, hop)
      nightDim.a = 1; const lt = t - 38.6;
      const hops = [[0, 0, -40], [.45, 8, -43.9], [.9, 18.5, -43.9], [1.35, 30.75, -43.9], [1.9, 30.75, -43.9]];
      let p = V(0, 0, -40); for (let i = 0; i < hops.length - 1; i++) { const [t0, y0, z0] = hops[i], [t1, y1, z1] = hops[i + 1]; if (lt >= t0 && lt < t1) { const k = lin(t0, t1, lt); p = V(0, mix(y0, y1, k) + Math.sin(k * Math.PI) * 2.4, mix(z0, z1, k)); } else if (lt >= t1) p = V(0, y1, z1); }
      setNug({ pos: p, s: 1.2, ry: 0, expr: 'determined', flap: Math.sin(t * 40) * .9 });
      crowdArc(t, 'up', 0, -24, 3, -1.2, 1.2, 0, -50, 5);
      cam(V(9, 5, -16), V(0, 17 + lt * 4, -44), 58);
      keyFrom(-3, 5, 6, 1.0, '#cfdcff'); rim(V(0, 30, -20), V(0, 25, -44), 1.4, '#ffe7b0');
    } else if (t < 42.2) { // H2: all the way to the top
      nightDim.a = 1; const lt = t - 40.55;
      setNug({ pos: PEAK, s: 1.3, ry: 0, expr: 'determined', flap: lt < .4 ? Math.sin(t * 40) * .8 : 0 });
      crowdArc(t, 'up', 0, -6, 6, -1.4, 1.4, 0, -50, 8);
      cam(V(2, 2.4, 17 - lt * .8), V(0, 40, -50), 54);
      keyFrom(0, 5, 10, .9, '#cfdcff'); rim(V(0, 30, -20), V(0, 50, -50), 1.6, '#ffe7b0');
    } else if (t < 43.9) { // H3: he puffed up his chest
      nightDim.a = 1; const lt = t - 42.2, pf = eOut(lin(.1, 1.2, lt));
      setNug({ pos: PEAK, s: 1.3, ry: 0, expr: 'determined', chest: 1 + .55 * pf, hp: -.2 * pf, flap: .5 * pf, tail: -.2 * pf, bob: .1 * pf });
      cam(V(2.2, 55.4, -42.8 + lt * .3), V(0, 54.9, -50), 40);
      keyFrom(-3, 3, 5, 1.4, '#d6e4ff'); rim(V(0, 60, -70), V(0, 54, -50), 2.0, '#8fb0ff');
    } else if (t < 46.05) { // H4: COCK-A-DOODLE-DOO
      const lt = t - 43.9;
      if (lt < 1.05) { nightDim.a = 1;
        setNug({ pos: PEAK, s: 1.3, ry: 0, expr: 'crow', chest: 1.55, hp: -.75, beak: .85, flap: .9 + Math.sin(t * 30) * .2, tail: -.3 });
        setRing(PEAK.clone().add(V(0, 4, 0)), 2 + lt * 26, .8 * (1 - lt));
        cam(V(4, 52.5, -38.5), V(0, 55.3, -50), 50);
        keyFrom(-3, 3, 5, 1.4, '#ffe0b0'); rim(V(0, 60, -70), V(0, 54, -50), 2.4, '#ffc070');
        shk = .45 * Math.exp(-lt * 2); flash = .3 * Math.exp(-lt * 7);
      } else { const k = lin(1.05, 2.15, lt); env = .6 * k; nightDim.a = 1;
        setNug({ pos: PEAK, s: 1.3, ry: 0, expr: 'crow', chest: 1.55, hp: -.75, beak: .85, flap: .9 });
        setRing(PEAK, 20 + k * 260, .7 * (1 - k), false);
        cam(V(0, 70, 60), V(0, 40, -80), 58);
        keyFrom(0, 5, 10, .8, '#ffe0b0'); rim(V(0, 30, -400), V(0, 40, -50), 1.4 + k, '#ffb070');
        shk = .25 * (1 - k);
      }
    } else if (t < 49.75) { // I1/I2: the sun woke up — it was just sleeping in
      const i2 = t > 48.05, lt = i2 ? t - 48.05 : t - 46.05;
      if (!i2) { const k = eIO(lin(0, 1.9, lt)); env = .6 + .9 * k;
        setSun({ pos: V(60, mix(-30, 70, k), -420), size: 150, expr: lt < .7 ? 'sleep' : (lt < 1.5 ? 'yawn' : 'wake'), glow: .25 * k });
        setNug({ pos: PEAK, s: 1.3, ry: 0, expr: 'proud', chest: 1.2 });
        crowdArc(t, 'up', 0, -10, 4, -1.4, 1.4, 0, -60, 8);
        cam(V(0, 2.0, 14), V(8, 36, -60), 58);
        keyFrom(0, 5, 10, .6, '#ffe0b0'); rim(V(0, 50, -500), V(0, 20, -30), 1.4 + 1.2 * k, '#ffb070');
      } else { env = 1.5 + .3 * lin(0, 1.6, lt);
        setSun({ pos: V(60, 76 + lt * 3, -420), size: 150, expr: lt < 1.0 ? 'yawn' : 'wake', roll: Math.sin(lt * 3) * .06, glow: 0, halo: .08 });
        cam(V(25, 30, 20), V(60, 76 + lt * 3, -420), 17);
        keyFrom(0, 5, 10, .6, '#ffe0b0'); rim(V(0, 50, -500), V(0, 20, -30), 2.4, '#ffb070');
      }
    } else if (t < 53.3) { // I3/I4: nobody in this town... ever had a rooster
      const i4 = t > 51.65, lt = i4 ? t - 51.65 : t - 49.75; env = 1.85 + .15 * lin(0, 1.5, lt);
      if (!i4) {
        setSun({ pos: V(60, 95, -420), size: 150, expr: 'happy', glow: .25 });
        kidLook(hero, 0, 6, 0, -60, { expr: 'happy', pitch: -.3 }); kidLook(mia, -3.2, 4.5, 0, -60, { expr: 'happy', armsUp: .8 }); kidLook(leo, 3.4, 4.5, 0, -60, { expr: 'laugh', armsUp: .7 });
        crowdArc(t, 'cheer', 0, 0, 6, -1.5, 1.5, 0, -60, 7);
        poseDragon(fireD, { pos: V(-11, standY(.8), -4), ry: .3, s: .8, neck: [-.8, -.3, 0], head: .2, flap: .9, fold: 0, t });
        poseDragon(iceD, { pos: V(11, standY(.8), -4), ry: -.3, s: .8, neck: [-.8, -.3, 0], head: .2, flap: .9, fold: 0, t });
        cam(V(2, 3.6, -17 + lt * .4), V(0, 4.8, 4), 46);
        keyFrom(0, 5, -10, 1.2, '#ffd8a0'); rim(V(0, 60, -600), V(0, 4, 4), 3.0, '#ffb070');
      } else {
        setSun({ pos: V(0, 104, -420), size: 150, expr: 'happy', glow: 0, halo: .08 });
        setNug({ pos: PEAK, s: 1.3, ry: 0, expr: 'proud', chest: 1.3, flap: .3, tail: -.2 });
        cam(V(0, 30, 110), PEAK.clone().add(V(0, 1, 0)), 12 - lt * .6);
        keyFrom(0, 3, 8, .8, '#ffd8a0'); rim(V(0, 60, -600), V(0, 52, -50), 3.0, '#ffb070');
      }
    } else if (t < 55.15) { // J1: the dragons bowed to Nugget
      env = 2; const lt = t - 53.3, bow = eIO(lin(.15, .9, lt));
      setSun({ pos: V(60, 100, -420), size: 150, expr: 'happy', glow: .25 });
      setNug({ pos: V(0, 0, 6), s: 1.1, ry: Math.PI - .5, expr: 'proud', chest: 1.3 });
      [[fireD, -7.5, -9], [greenD, 0, -13], [iceD, 7.5, -9]].forEach(([d, x, z], i) => poseDragon(d, { pos: V(x, standY(.85), z), ry: faceTo(x, z, 0, 6), s: .85, neck: [-.5 + bow * 1.1, -.2 + bow * .5, .05 + bow * .2], head: .55 + bow * .3, fold: .6, flap: .2, t }));
      crowdArc(t, 'cheer', 0, 6, 9, -2.0, -2.9, 0, 0, 3); crowdArc(t, 'cheer', 0, 6, 9, 2.0, 2.9, 0, 0, 3, 3);
      cam(V(-3, 5, 20), V(0, 5, -4), 52);
      keyFrom(0, 5, -10, 1.2, '#ffd8a0'); rim(V(0, 60, -600), V(0, 4, 0), 3.0, '#ffb070');
    } else if (t < 58.8) { // J2/J3: now the whole town wakes up to him. even the sun.
      env = 2; const j3 = t > 57.2, lt = j3 ? t - 57.2 : t - 55.15;
      if (!j3) { const cr = Math.sin(lt * 2.4) > 0;
        setSun({ pos: V(0, 80 + lt * 12, -420), size: 150, expr: lt < .9 ? 'sleep' : 'wake', glow: 0, halo: .08 });
        setNug({ pos: PEAK, s: 1.3, ry: 0, expr: lt > .4 && lt < 1.4 ? 'crow' : 'proud', chest: 1.4, hp: lt > .4 && lt < 1.4 ? -.7 : 0, beak: lt > .4 && lt < 1.4 ? .8 : 0, flap: lt > .4 && lt < 1.4 ? .9 : .2 });
        if (lt > .4 && lt < 1.6) setRing(PEAK.clone().add(V(0, 4, 0)), 2 + (lt - .4) * 20, .6 * (1 - lin(.4, 1.6, lt)));
        cam(V(0, 30, 110), PEAK.clone().add(V(0, 3, 0)), 24);
        keyFrom(0, 5, -10, 1.0, '#ffd8a0'); rim(V(0, 60, -600), V(0, 50, -50), 3.0, '#ffb070');
      } else {
        setSun({ pos: V(60, 86, -420), size: 150, expr: lt > .4 ? 'wink' : 'happy', roll: lt > .4 ? .08 : 0, glow: 0, halo: .08 });
        cam(V(25, 30, 20), V(60, 86, -420), 16);
        keyFrom(0, 5, 10, .6, '#ffe0b0'); rim(V(0, 50, -500), V(0, 20, -30), 2.4, '#ffb070');
      }
    } else { // K: best egg ever
      env = 2; const lt = t - 58.8, k = eIO(lin(0, 2.2, lt));
      setSun({ pos: V(60, 100, -420), size: 150, expr: 'happy', glow: .25 });
      kid(hero, 0, 0, 0, { expr: lt > .4 ? 'laugh' : 'happy', pitch: .05, wave: lt > .3 ? t * 10 : 0 });
      setNug({ pos: V(0, HEAD_TOP, -.05), s: .62, expr: 'happy', flap: .4 + Math.sin(t * 9) * .2, bob: Math.abs(Math.sin(t * 6)) * .05 });
      poseDragon(fireD, { pos: V(-7, standY(.8), -8), ry: .45, s: .8, neck: [-.6, -.2, .1], head: .6, jaw: .3, flap: .4, fold: .3, t });
      poseDragon(iceD, { pos: V(7, standY(.8), -8), ry: -.45, s: .8, neck: [-.6, -.2, .1], head: .6, jaw: .3, flap: .4, fold: .3, t });
      kidLook(mia, -3.6, -3, 0, 8, { expr: 'happy', wave: t * 9 }); kidLook(leo, 3.6, -3, 0, 8, { expr: 'happy', armsUp: .7 });
      cam(lerpV(V(.3, 5.5, 8.5), V(0, 7.5, 17), k), V(0, 5.2 + k * 1.5, 0), 44);
      keyFrom(0, 5, -10, 1.2, '#ffd8a0'); rim(V(0, 60, -600), V(0, 5, 0), 3.0, '#ffb070');
      keyFrom(-3, 4, 6, 1.3, '#ffe6c8');
      fade = lin(60.45, 61.0, t);
    }
    return { flash, fade, extra, env, shk, bloomS, post };
  }

  return { CAPS, DURATION, SEGMENTS, frame };
}
