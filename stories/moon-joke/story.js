// Story: In This Town, the Moon Comes Down Once a Year (standalone)
// Once a year the Moon lands in the town square to say hi. This year it can't get back up before midnight.
// The smallest kid in town (glasses, teal cap, orange hoodie) sees it isn't stuck: it's scared of heights.
// He climbs on top, tells it his worst joke, the Moon laughs so hard it floats, and carries him up to the clock tower.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV,
    scene, moon: skyMoonSprite, moonCore, fx, crowd, makeAvatar, poseAvatar, blob, glowSprite, dust, motes, sparks, updParticles, tower, wall, canvas } = E;

  const mine = [];
  // ---------- moon face ----------
  const faceCache = {};
  function drawMoonFace(expr, look = [0, 0]) {
    const c = canvas(512, 512), g = c.getContext('2d'); g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = '#4b3826', ex = [86, 170], ey = 110;
    const openEye = (x, k = 1, pup = 1, lk = look) => {
      g.save(); g.translate(x, ey);
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, 26 * k, 32 * k, 0, 0, 7); g.fill();
      g.strokeStyle = ink; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.ellipse(0, 0, 26 * k, 32 * k, 0, 0, 7); g.clip();
      const px = lk[0] * 11 * k, py = lk[1] * 14 * k, pr = 17 * pup;
      g.fillStyle = '#2a1c12'; g.beginPath(); g.arc(px, py + 2, pr, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px - 6 * pup, py - 5, 6.5 * pup, 0, 7); g.fill(); g.beginPath(); g.arc(px + 6 * pup, py + 8, 3 * pup, 0, 7); g.fill();
      g.restore(); };
    const arcEye = (x, up) => { g.strokeStyle = ink; g.lineWidth = 8; g.beginPath();
      if (up) { g.moveTo(x - 22, ey + 8); g.quadraticCurveTo(x, ey - 22, x + 22, ey + 8); } else { g.moveTo(x - 22, ey - 2); g.quadraticCurveTo(x, ey + 16, x + 22, ey - 2); } g.stroke(); };
    const brow = (x, d, tilt, dy = 0) => { g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.moveTo(x + d * 18, ey - 46 + dy - tilt * 10); g.lineTo(x - d * 18, ey - 46 + dy + tilt * 4); g.stroke(); };
    const blush = (a = .45) => { g.fillStyle = `rgba(255,120,110,${a})`; g.beginPath(); g.ellipse(52, 152, 18, 9, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(204, 152, 18, 9, 0, 0, 7); g.fill(); };
    const drop = (x, y, s = 1, col = '#7fd0ff') => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = '#2f6c9c'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(9, 2, 0, 9); g.quadraticCurveTo(-9, 2, 0, -12); g.fill(); g.stroke(); g.restore(); };
    g.strokeStyle = ink; g.fillStyle = '#6a2a22'; g.lineWidth = 6;
    const smile = (w = 22, d = 22) => { g.beginPath(); g.moveTo(128 - w, 170); g.quadraticCurveTo(128, 170 + d, 128 + w, 170); g.stroke(); };
    const oMouth = (x = 128, s = 1) => { g.fillStyle = '#6a2a22'; g.beginPath(); g.ellipse(x, 180, 9 * s, 12 * s, 0, 0, 7); g.fill(); g.stroke(); };
    const bigMouth = () => { g.fillStyle = '#6a2a22'; g.beginPath(); g.moveTo(96, 162); g.lineTo(160, 162); g.quadraticCurveTo(160, 214, 128, 214); g.quadraticCurveTo(96, 214, 96, 162); g.fill(); g.stroke();
      g.fillStyle = '#ff7a7a'; g.beginPath(); g.ellipse(128, 201, 17, 8, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(101, 164, 54, 8); };
    if (expr === 'sleep') { arcEye(ex[0], false); arcEye(ex[1], false); oMouth(128, .6); }
    else if (expr === 'open') { openEye(ex[0]); openEye(ex[1]); brow(ex[0], 1, 0); brow(ex[1], -1, 0); oMouth(); blush(.3); }
    else if (expr === 'happy') { openEye(ex[0]); openEye(ex[1]); smile(); blush(); }
    else if (expr === 'strain') {
      g.strokeStyle = ink; g.lineWidth = 8;
      g.beginPath(); g.moveTo(ex[0] - 18, ey - 16); g.lineTo(ex[0] + 14, ey); g.lineTo(ex[0] - 18, ey + 16); g.stroke();
      g.beginPath(); g.moveTo(ex[1] + 18, ey - 16); g.lineTo(ex[1] - 14, ey); g.lineTo(ex[1] + 18, ey + 16); g.stroke();
      g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.roundRect(100, 166, 56, 22, 6); g.fill(); g.stroke();
      for (const x of [114, 128, 142]) { g.beginPath(); g.moveTo(x, 166); g.lineTo(x, 188); g.stroke(); }
      blush(.7); drop(206, 60, 1.2); }
    else if (expr === 'sad') { openEye(ex[0], 1, 1, [look[0], .7]); openEye(ex[1], 1, 1, [look[0], .7]); brow(ex[0], 1, 1); brow(ex[1], -1, 1);
      g.beginPath(); g.moveTo(110, 188); g.quadraticCurveTo(128, 172, 146, 188); g.stroke(); blush(.3); }
    else if (expr === 'scared') { openEye(ex[0], 1.12, .6); openEye(ex[1], 1.12, .6); brow(ex[0], 1, 1.4, -6); brow(ex[1], -1, 1.4, -6);
      g.beginPath(); g.moveTo(104, 182); for (let i = 1; i <= 6; i++) g.lineTo(104 + i * 8, 182 + (i % 2 ? -6 : 6)); g.stroke();
      blush(.35); drop(ex[0] + 4, ey + 50, 1.3); }
    else if (expr === 'curious') { openEye(ex[0]); openEye(ex[1]); brow(ex[0], 1, -.5, -10); brow(ex[1], -1, 0, 0); oMouth(140, .8); blush(.35); }
    else if (expr === 'laugh') { arcEye(ex[0], true); arcEye(ex[1], true); bigMouth(); blush(.7); drop(ex[0] - 30, ey + 6, 1.1); drop(ex[1] + 30, ey + 6, 1.1); }
    else if (expr === 'wink') { openEye(ex[0]); arcEye(ex[1], true); g.strokeStyle = ink; g.lineWidth = 6; smile(26, 26); g.fillStyle = '#ff7a7a'; g.beginPath(); g.ellipse(138, 194, 10, 8, 0, 0, 7); g.fill(); g.stroke(); blush(.6); }
    else if (expr === 'oops') { openEye(ex[0], 1, 1, [.8, 0]); openEye(ex[1], 1, 1, [.8, 0]); brow(ex[0], 1, .6); brow(ex[1], -1, .6);
      g.beginPath(); g.moveTo(108, 180); g.quadraticCurveTo(118, 188, 128, 180); g.quadraticCurveTo(138, 172, 148, 180); g.stroke(); blush(.6); drop(210, 62, 1.3); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const faceTex = (e, look) => { const k = e + (look ? look.map(v => v.toFixed(2)).join() : ''); return faceCache[k] || (faceCache[k] = drawMoonFace(e, look || [0, 0])); };

  // ---------- the Moon (blocky) ----------
  const moonG = new THREE.Group(); scene.add(moonG); mine.push(moonG);
  const bodyM = new THREE.MeshStandardMaterial({ color: '#e6d9ab', emissive: '#ffdf96', emissiveIntensity: .22, roughness: .95 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(22, 22, 22, 4, 3.4), bodyM); moonG.add(body);
  const craterM = new THREE.MeshStandardMaterial({ color: '#d2bf86', emissive: '#c9ab62', emissiveIntensity: .3, roughness: 1 });
  const craterIn = new THREE.MeshStandardMaterial({ color: '#c3ad72', emissive: '#a88a48', emissiveIntensity: .25, roughness: 1 });
  const crater = (axis, s, a, b, w) => { // axis: face normal index (0 x,1 y,2 z), s: sign
    const d = [w, w, w]; d[axis] = .35; const p = [0, 0, 0]; p[axis] = s * 11.05; const o = [0, 1, 2].filter(i => i !== axis); p[o[0]] = a; p[o[1]] = b;
    moonG.add(box(d[0], d[1], d[2], craterM, p[0], p[1], p[2]));
    const d2 = [w * .6, w * .6, w * .6]; d2[axis] = .4; moonG.add(box(d2[0], d2[1], d2[2], craterIn, p[0], p[1], p[2])); };
  [[2, 1, -5.8, 5.4, 2.2], [2, 1, 6.0, -5.6, 2.6], [2, 1, 5.9, 5.9, 1.4], [2, 1, -6.2, -6.0, 1.5],
   [1, 1, -4, -3, 3.2], [1, 1, 4.5, 4, 2.2], [1, 1, 3.5, -5, 1.6], [1, 1, -5.5, 5.2, 1.8],
   [0, 1, 3, -2, 3], [0, 1, -4.5, 4, 2], [0, 1, 5, 5, 1.6], [0, -1, -3, 2, 3], [0, -1, 4, -4, 2.2], [0, -1, -5, -5, 1.5],
   [2, -1, 2, 3, 3.4], [2, -1, -4, -4, 2], [1, -1, 0, 0, 3]].forEach(c => crater(...c));
  const faceM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(15.4, 15.4), faceM); face.position.set(0, .4, 11.04); moonG.add(face);
  const halo = glowSprite(new THREE.Color(1.25, 1.05, .6), 52); halo.position.set(0, 0, -3); moonG.add(halo);
  const ml = new THREE.PointLight('#ffe6a8', 0, 170, 1.4); ml.position.set(0, -6, 34); moonG.add(ml);
  function setMoon(p) {
    moonG.visible = true; moonG.position.copy(p.pos); const s = p.s ?? 1, sq = p.sq || 0;
    moonG.scale.set(s * (1 + sq * .45), s * (1 - sq), s * (1 + sq * .45)); moonG.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0);
    const tx = faceTex(p.expr || 'open', p.look); if (faceM.map !== tx) { faceM.map = tx; faceM.needsUpdate = true; }
    const gl = p.glow ?? 1; bodyM.emissiveIntensity = .22 * gl; halo.material.opacity = .28 * (p.halo ?? 1) * Math.min(1.4, gl);
    ml.intensity = (p.light ?? 0) * .45;
  }
  const MP = V(0, 11, -14);
  const gy = sq => 11 * (1 - sq); // centre height of a moon resting on the ground
  const topY = (y, sq = 0) => y + 11 * (1 - sq);

  // ---------- hero: smallest kid, glasses ----------
  const hero = makeAvatar({ seed: 14, skin: '#8d5a3b', hair: 'cap', capColor: '#2fa6b8', hairColor: '#1a1210', iris: '#7a4a22',
    shirt: { style: 'hoodie', base: '#f08a24', trim: '#b0561a' }, pants: '#2b3a5a', shoes: '#ffffff' });
  { const hd = hero.userData.head, fm = mat('#151515', { roughness: .3 }), y = .8, z = .76;
    for (const s of [-1, 1]) { const x = s * .29;
      hd.add(box(.48, .06, .05, fm, x, y + .23, z)); hd.add(box(.48, .06, .05, fm, x, y - .23, z));
      hd.add(box(.06, .5, .05, fm, x - .24, y, z)); hd.add(box(.06, .5, .05, fm, x + .24, y, z));
      hd.add(box(.06, .06, .6, fm, s * .74, y + .2, .45)); }
    hd.add(box(.14, .06, .05, fm, 0, y + .08, z)); }
  hero.userData.baseScale = .82; blob(hero, 3.2); scene.add(hero); mine.push(hero);
  const HS = .82, SIT = 1.52 * HS;

  // ---------- clock hands (replace the tower's fixed ones) ----------
  tower.children.forEach(o => { if (o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01 && o.position.y > 35) o.visible = false; });
  const handM = mat('#1e1a18');
  const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(0, 35, 5.2); minH.position.set(0, 35, 5.25);
  hourH.add(box(.42, 1.9, .1, handM, 0, .85, 0)); minH.add(box(.3, 2.8, .1, handM, 0, 1.25, 0)); tower.add(hourH); tower.add(minH);
  function setClock(h, m) { minH.rotation.z = -m / 60 * Math.PI * 2; hourH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; }

  // ---------- crowd in front of the moon ----------
  const KP = [[-12, 7], [-8, 9.5], [-4, 7], [0, 10.5], [4, 7.5], [8, 9.5], [12, 7], [-10, 13], [-5, 13.5], [1.5, 14], [6, 13], [11, 13.5]];
  function kids(t, mode, o = {}) {
    crowd.forEach((c, i) => {
      if (o.skip && o.skip.includes(i)) return;
      const [x, z] = KP[i]; place(c, x + (o.dx || 0), 0, z + (o.dz || 0), 0); c.lookAt(o.lx ?? 0, 0, o.lz ?? -14);
      const ph = t * 9 + i * 1.7, pit = o.pitch ?? -.3;
      if (mode === 'wave') poseAvatar(c, { expr: 'happy', wave: t * 10 + i, pitch: pit, bob: Math.abs(Math.sin(ph)) * .08 });
      else if (mode === 'cheer') poseAvatar(c, { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .25, pitch: pit });
      else if (mode === 'shock') poseAvatar(c, { expr: 'shock', armsOut: .35, pitch: pit });
      else if (mode === 'laugh') poseAvatar(c, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(ph)) * .12, pitch: pit });
      else if (mode === 'worried') poseAvatar(c, { expr: 'worried', pitch: pit });
      else poseAvatar(c, { expr: 'neutral', pitch: pit });
      if (o.hop) c.position.y = o.hop * (.6 + .4 * Math.sin(i * 2.1));
    });
  }
  const BIG = [1, 5, 9];

  // particles helpers
  function dustRing(c, e, R0 = 11, R1 = 26) { dust.visible = e < 1; dust.material.opacity = .6 * (1 - e);
    updParticles(dust, s => { const a = s[0] * 6.283, r = mix(R0, R1, eOut(e)) * (.75 + s[1] * .4); return [c.x + Math.cos(a) * r, .4 + s[2] * 5 * eOut(e), c.z + Math.sin(a) * r * .8]; }); }
  function sparkle(t, c, R, Hh, k = 1, fall = 1) { motes.visible = k > 0; motes.material.opacity = k;
    updParticles(motes, s => { const life = (t * (.35 + s[2] * .3) + s[3]) % 1; const a = s[0] * 6.283, r = R * Math.sqrt(s[1]);
      return [c.x + Math.cos(a) * r, c.y + (fall > 0 ? -life * Hh : life * Hh), c.z + Math.sin(a) * r]; }); }

  // HUD time
  function hudTime(str, a, col = '#ffd83a', scale = 1) {
    return () => { hg.save(); hg.globalAlpha = a; hg.textAlign = 'center'; hg.lineJoin = 'round';
      const z = W / 1080 * scale, cx = W / 2, cy = H * .17; hg.translate(cx, cy); hg.scale(z, z);
      hg.font = 'bold 150px Pop'; hg.lineWidth = 20; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0);
      hg.restore(); hg.textAlign = 'left'; };
  }

  function post() { skyMoonSprite.material.opacity = 0; moonCore.material.opacity = 0; }

  // ---------- captions ----------
  const CAPS = [
    [0.05, 1.15, 'IN THIS TOWN,'], [1.15, 2.3, 'ONCE A YEAR...'], [2.3, 3.9, 'THE *MOON* COMES DOWN.'],
    [3.95, 5.6, 'IT LANDS IN THE *SQUARE*...'], [5.65, 7.4, 'AND EVERYONE SAYS *HI*.'],
    [7.45, 8.9, 'BUT THIS YEAR...'], [8.95, 10.6, 'IT COULDN\'T GET *BACK UP*.'], [10.65, 12.0, 'IF IT\'S NOT UP BY *MIDNIGHT*...'], [12.05, 13.4, 'NO MOON FOR A *WHOLE YEAR*.'],
    [13.45, 15.2, 'THE *STRONGEST* KIDS PUSHED.'], [15.25, 16.6, '*NOTHING*.'], [16.65, 18.3, 'I\'M THE *SMALLEST* KID IN TOWN.'], [18.35, 19.9, 'SO I JUST... *LOOKED* AT IT.'],
    [19.95, 21.4, 'IT WASN\'T *STUCK*.'], [21.45, 22.9, 'IT WAS *SCARED*...'], [22.95, 24.4, 'OF *HEIGHTS*.'], [24.45, 26.1, 'SO I CLIMBED *ON TOP*...'],
    [26.15, 27.9, 'AND TOLD IT MY *WORST JOKE*.'], [27.95, 29.9, 'WHY DID THE MOON SKIP *DINNER*?'], [29.95, 31.6, 'IT WAS ALREADY *FULL*.'],
    [31.65, 33.2, 'IT *LAUGHED* SO HARD...'], [33.25, 34.9, 'IT STARTED TO *FLOAT*!'], [34.95, 36.6, 'AND I WENT *WITH IT*!'], [36.65, 38.4, 'HIGHER THAN *ANYONE* EVER.'],
    [38.45, 40.2, '*MIDNIGHT*. JUST IN TIME.'], [40.25, 41.9, 'IT SET ME DOWN ON THE *TOWER*...'], [41.95, 43.4, 'AND *WINKED*.'],
    [43.45, 45.0, 'NOW EVERY NIGHT...'], [45.05, 47.8, 'IT WAITS FOR *ONE JOKE*.'],
  ];
  const DURATION = 47.8;
  const SEGMENTS = [0, 3.9, 7.4, 10.6, 13.4, 16.6, 19.9, 22.9, 26.1, 29.9, 33.2, 36.6, 40.2, 43.4, 47.8];

  // hero sitting on the moon's front-top edge
  function heroOnTop(top, o = {}) { place(hero, o.x ?? 0, top - SIT, o.z ?? (MP.z + 8.4), o.ry ?? 0); poseAvatar(hero, { sit: 1, ...o.pose }); }
  function heroStand(x, y, z, ry, pose) { place(hero, x, y, z, ry); poseAvatar(hero, pose); }

  const SKY = V(38, 88, -190);

  function frame(t) {
    for (const o of mine) o.visible = false;
    let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .5;
    setClock(11, 41);
    if (t < 3.95) { // A: hook — the moon descends over the town and opens its eyes
      const k = eIO(lin(0, 3.9, t)), open = .32;
      const flare = t > open ? Math.exp(-(t - open) * 4) : 0;
      const pos = V(0, mix(62, 53, eOut(lin(0, 3.9, t))), -34);
      setMoon({ pos, s: 1.7, halo: 1.6, expr: t < open ? 'sleep' : (t < 1.7 ? 'open' : 'happy'), look: [0, .55], glow: 1 + .7 * flare, light: 70 + 120 * flare, roll: Math.sin(t * .8) * .02 });
      kids(t, t > 2.6 ? 'wave' : 'look', { pitch: -.55 });
      cam(lerpV(V(0, 1.9, 25), V(0, 3.2, 21), k), lerpV(V(0, 48, -30), V(0, 41, -30), k), mix(62, 58, k));
      keyFrom(0, 3, 6, .5, '#cfdcff'); rim(V(0, 60, -40), V(0, 3, 10), 2.6, '#ffe7b0');
      flash = .12 * flare; shk = .35 * flare;
    } else if (t < 5.6) { // B1: lands in the square
      const lt = t - 3.95, LAND = .85; const fall = eIn(lin(0, LAND, lt));
      const sq = lt > LAND ? .2 * Math.sin(lin(LAND, LAND + .4, lt) * Math.PI) : 0;
      const pos = V(0, lt < LAND ? mix(44, 11, fall) : gy(sq), mix(-30, MP.z, eOut(lin(0, LAND, lt))));
      setMoon({ pos, sq, expr: lt < LAND ? 'open' : 'happy', look: [0, .5], light: 80 });
      const e = lin(LAND, LAND + 1.0, lt);
      kids(t, lt < LAND ? 'look' : 'shock', { pitch: lt < LAND ? -.5 : -.2, hop: lt > LAND ? .9 * Math.sin(lin(LAND, LAND + .35, lt) * Math.PI) : 0 });
      if (lt > LAND) dustRing(MP, e);
      cam(V(5, 4.5, 28.5 - lt * .6), V(0, 13, -12), 60);
      keyFrom(-6, 6, 8, 1.0, '#d8e2ff'); rim(V(0, 40, -60), V(0, 4, 8), 2.0, '#ffe7b0');
      shk = lt > LAND ? .8 * Math.exp(-(lt - LAND) * 5) : 0; flash = lt > LAND ? .3 * Math.exp(-(lt - LAND) * 10) : 0;
    } else if (t < 7.45) { // B2: everyone says hi
      const lt = t - 5.65;
      setMoon({ pos: V(0, 11, MP.z), sq: Math.sin(t * 3) * .015, expr: lt > .9 ? 'wink' : 'happy', look: [0, .4], light: 90, roll: Math.sin(t * 2.5) * .03 });
      kids(t, 'wave', { pitch: -.25 });
      cam(V(-13 + lt * .8, 3.4, 25), V(1, 9.5, -6), 54);
      keyFrom(-4, 6, 8, .9, '#d8e2ff'); rim(V(0, 30, -60), V(0, 4, 8), 2.0, '#ffe7b0');
      sparkle(t, V(0, 24, -12), 16, 22, .5);
    } else if (t < 8.95) { // C1: but this year...
      const lt = t - 7.45, lift = sm(.25, 1.2, lt) * 1.4;
      setMoon({ pos: V(Math.sin(t * 55) * .06 * lift, 11 + lift, MP.z), sq: -.03 * lift, expr: lt < .3 ? 'happy' : 'strain', light: 70 });
      kids(t, 'worried', { pitch: -.3 });
      cam(V(0, 8.5, 21 - lt * .8), V(0, 11.5, -3), 54);
      keyFrom(-3, 5, 7, .8, '#d8e2ff'); rim(V(0, 50, -40), V(0, 10, 0), 1.5, '#ffe7b0');
    } else if (t < 10.65) { // C2: couldn't get back up
      const lt = t - 8.95, LAND = .8;
      const up = 3.4 * eOut(lin(0, .35, lt)) * (1 - eIn(lin(.55, LAND, lt)));
      const sq = lt > LAND ? .24 * Math.sin(lin(LAND, LAND + .35, lt) * Math.PI) : -.05 * (up / 3.4);
      setMoon({ pos: V(lt < .55 ? Math.sin(t * 60) * .08 : 0, gy(sq) + up, MP.z), sq, expr: lt < .55 ? 'strain' : (lt < LAND + .1 ? 'scared' : 'oops'), look: [0, -.4], light: 70 });
      kids(t, lt > LAND ? 'shock' : 'look', { pitch: -.3, hop: lt > LAND ? .8 * Math.sin(lin(LAND, LAND + .3, lt) * Math.PI) : 0 });
      cam(V(5.5, 4, 28.5), V(0, 10.5, -8), 56);
      keyFrom(-6, 6, 8, 1.0, '#d8e2ff'); rim(V(0, 40, -60), V(0, 4, 8), 2.0, '#ffe7b0');
      if (lt > LAND) dustRing(MP, lin(LAND, LAND + .8, lt), 11, 17);
      shk = lt > LAND ? .45 * Math.exp(-(lt - LAND) * 6) : 0;
    } else if (t < 12.05) { // C3: midnight deadline — the clock
      const lt = t - 10.65;
      setClock(11, 41 + lt * 1.5);
      setMoon({ pos: V(0, 11, MP.z), expr: 'sad', light: 60 });
      cam(V(4.5, 31.5, -21 - lt * 1.2), V(0, 35.2, -45), 34);
      keyFrom(2, -4, 6, 1.0, '#ffe7b0'); rim(V(0, 10, -10), V(0, 35, -45), 1.5, '#ffe7b0');
      extra = hudTime('11:41 PM', clamp(lt / .2));
    } else if (t < 13.45) { // C4: no moon for a whole year
      const lt = t - 12.05;
      setMoon({ pos: V(0, 11, MP.z), expr: 'sad', look: [.3, .7], glow: .85, light: 55 });
      kids(t, 'worried', { pitch: -.25 });
      cam(V(0, 21 - lt * .8, 31), V(0, 7, -6), 52);
      keyFrom(-6, 8, 6, .8, '#c8d4ff'); rim(V(0, 40, -60), V(0, 4, 8), 1.5, '#ffe7b0');
    } else if (t < 16.65) { // D: the strongest kids push
      const lt = t - 13.45, fell = t > 15.25;
      setMoon({ pos: V(fell ? 0 : Math.sin(t * 50) * .04, 11, MP.z), expr: fell ? 'oops' : 'strain', light: 70 });
            BIG.forEach((i, j) => { const c = crowd[i]; const x = -5 + j * 5;
        if (!fell) { place(c, x, 0, -.4, Math.PI); c.scale.setScalar(1.25);
          poseAvatar(c, { expr: 'determined', walk: t * 22 + j, walkAmp: .25, bob: Math.sin(t * 40 + j) * .03, pitch: -.1 });
          c.userData.armL.rotation.set(-1.45, 0, .1); c.userData.armR.rotation.set(-1.45, 0, -.1); }
        else { const k = eIn(lin(15.25, 15.6, t)); place(c, x + (j - 1) * .6 * k, mix(0, -1.9, k), mix(-.4, 1.6, k), Math.PI + (j - 1) * .25); c.scale.setScalar(1.25);
          poseAvatar(c, { sit: 1, expr: k < 1 ? 'shock' : 'worried', armsOut: .5, pitch: -.15 }); if (j === 1) { c.rotation.x = -.35 * k; } } });
      if (!fell) cam(V(12, 4.6, 13 - lt * .5), V(-.5, 7.5, -3), 56);
      else cam(V(11, 4.2, 12), V(-.5, 6.5, -2), 56);
      keyFrom(-2, 6, 8, 1.3, '#e0e6ff'); rim(V(0, 30, -40), V(0, 5, 0), 2.0, '#ffe7b0');
      shk = fell && t < 15.6 ? .1 : 0;
    } else if (t < 18.35) { // D3: I'm the smallest kid in town
      const lt = t - 16.65;
      setMoon({ pos: V(0, 11, MP.z), expr: 'oops', light: 70 });
      heroStand(3, 0, 12, -.15, { expr: lt > .9 ? 'smile' : 'neutral', pitch: .05 });
      [[0, 0.2, 11.4, 1.2], [2, 5.9, 11.1, 1.25], [4, -1.4, 14.6, 1.15], [6, 6.6, 14.2, 1.2]].forEach(([i, x, z, s]) => { const c = crowd[i]; place(c, x, 0, z, 0); c.lookAt(0, 0, -14); c.scale.setScalar(s); poseAvatar(c, { expr: 'neutral', pitch: -.2 }); });
      cam(V(3.3, 4.0, 18.8 - lt * .7), V(3, 3.85, 12), 38);
      keyFrom(-3, 3, 5, 1.5, '#ffe6c8'); rim(V(0, 15, -15), V(3, 4, 12), 2.6, '#ffe7b0');
    } else if (t < 19.95) { // D4: so I just... looked at it
      const lt = t - 18.35;
      setMoon({ pos: V(0, 11, MP.z), expr: 'sad', look: [-.2, .7], light: 75 });
      heroStand(2.2, 0, 8, Math.PI + .1, { expr: 'neutral', pitch: -.45 });
      cam(V(4.2, 3.0, 13.8 - lt * .9), V(0, 10.5, -3), 50);
      keyFrom(-4, 6, 6, .8, '#d8e2ff'); rim(V(0, 30, -40), V(2, 4, 8), 1.5, '#ffe7b0');
    } else if (t < 22.95) { // E1/E2: it wasn't stuck — it was scared
      const scared = t > 21.45, lt = scared ? t - 21.45 : t - 19.95;
      const tr = scared ? .05 : .015;
      setMoon({ pos: V(Math.sin(t * 47) * tr * 4, 11, MP.z), roll: Math.sin(t * 39) * tr * .2, expr: scared ? 'scared' : 'open', look: [0, -1], light: 60 });
      if (!scared) cam(V(0, 11.2, 13.5 - lt * .8), V(0, 11.6, -3), 50);
      else cam(V(.2, 11.4, 10.8 - lt * .5), V(0, 11.3, -3), 50);
      keyFrom(-3, 4, 6, .7, '#d8e2ff'); rim(V(0, 30, -40), V(0, 10, 0), 1.2, '#ffe7b0');
    } else if (t < 24.45) { // E3: of heights — hero deadpan
      const lt = t - 22.95;
      setMoon({ pos: V(0, 11, MP.z), expr: 'scared', look: [0, -1], light: 90 });
      heroStand(2.2, 0, 8, Math.PI + .1, { expr: lt > .95 ? 'smile' : 'neutral', pitch: -.18, yaw: lt > .95 ? .12 : 0 });
      cam(V(2.05, 3.95, 1.5 + lt * .25), V(2.2, 3.85, 8), 40);
      keyFrom(2, 2, -3, .6, '#ffe7b0'); rim(V(0, 30, 40), V(2, 4, 8), 1.2, '#8fa8ff');
    } else if (t < 26.15) { // E4: so I climbed on top
      const lt = t - 24.45; const y = mix(2.5, 16.4, eIO(lin(0, 1.6, lt)));
      setMoon({ pos: V(0, 11, MP.z), expr: 'scared', look: [.8, -.6], light: 60 });
      heroStand(11.55, y, -10, -Math.PI / 2, { expr: 'determined', pitch: -.35 });
      const c = Math.sin(t * 13); const u = hero.userData;
      u.armL.rotation.set(-2.7 + c * .45, 0, 0); u.armR.rotation.set(-2.7 - c * .45, 0, 0); u.legL.rotation.x = -.6 + c * .5; u.legR.rotation.x = -.6 - c * .5;
      cam(V(26, 9 + lt * 4.5, 6), V(8.5, 12 + lt * 4.5, -12), 50);
      keyFrom(4, 6, 8, 1.2, '#d8e2ff'); rim(V(-20, 40, -40), V(11, 15, -10), 2.0, '#ffe7b0');
      kids(t, 'look', { pitch: -.6, lx: 11, lz: -10 });
    } else if (t < 31.65) { // F1-F3: the joke
      const top = topY(11);
      if (t < 27.95) { // F1 told it my worst joke
        const lt = t - 26.15;
        setMoon({ pos: V(0, 11, MP.z), expr: 'curious', look: [0, -1], light: 80 });
        heroOnTop(top, { pose: { expr: 'happy', wave: t * 9, pitch: .25 } });
        cam(V(1.5, 9.5, 17.5 - lt * .6), V(0, 15.5, -3), 56);
        keyFrom(-4, 6, 8, 1.1, '#d8e2ff'); rim(V(0, 40, -40), V(0, 20, -5), 2.0, '#ffe7b0');
      } else if (t < 29.95) { // F2 why did the moon skip dinner?
        const lt = t - 27.95;
        setMoon({ pos: V(0, 11, MP.z), expr: 'curious', look: [-.1, -1], light: 80 });
        heroOnTop(top, { pose: { expr: 'smile', pitch: .4, roll: .1 } });
        const u = hero.userData; u.armR.rotation.set(-1.2 + Math.sin(t * 7) * .25, 0, -.4); u.armL.rotation.set(-.9, 0, .6);
        cam(V(-2.6, 17.2, 11.5 - lt * .4), V(0, 19.4, -4), 52);
        keyFrom(-4, 5, 7, 1.2, '#d8e2ff'); rim(V(0, 40, -40), V(0, 20, -5), 2.0, '#ffe7b0');
      } else { // F3 it was already full
        const lt = t - 29.95;
        setMoon({ pos: V(0, 11, MP.z), expr: lt < .95 ? 'open' : 'happy', look: [0, -1], light: 80 });
        heroOnTop(top, { pose: { expr: 'laugh', armsOut: .7, pitch: .3 } });
        cam(V(.6, 13.6, 13.5 - lt * .6), V(0, 15, -3), 50);
        keyFrom(-3, 4, 6, 1.0, '#d8e2ff'); rim(V(0, 40, -40), V(0, 20, -5), 2.0, '#ffe7b0');
      }
    } else if (t < 34.95) { // F4/F5: laughs so hard it floats
      const floating = t > 33.25, lt = floating ? t - 33.25 : t - 31.65;
      const up = floating ? 7.5 * eIO(lin(0, 1.65, lt)) : 0;
      const sq = .06 * Math.abs(Math.sin(t * 14));
      const pos = V(0, gy(sq) + up, MP.z);
      setMoon({ pos, sq, roll: Math.sin(t * 16) * .045, expr: 'laugh', glow: 1.25, light: 100 });
      const top = topY(pos.y, sq);
      heroOnTop(top, { pose: { expr: floating && lt < .6 ? 'shock' : 'laugh', armsOut: .6, bob: Math.abs(Math.sin(t * 14)) * .12, pitch: .1 } });
      hero.position.y += Math.abs(Math.sin(t * 14)) * .35; hero.rotation.z = Math.sin(t * 16) * .06;
      kids(t, floating ? 'cheer' : 'laugh', { pitch: floating ? -.55 : -.25 });
      if (!floating) cam(V(7.5, 7.5, 31), V(0, 14, -8), 54);
      else { cam(V(-7, 1.6, 25), V(0, 14 + lt * 3, -10), 60); sparkle(t, V(0, pos.y - 10, MP.z + 2), 12, 10, .8); }
      keyFrom(-6, 6, 8, 1.0, '#d8e2ff'); rim(V(0, 40, -60), V(0, 4, 8), 2.0, '#ffe7b0');
    } else if (t < 38.45) { // G1/G2: and I went with it — higher than anyone
      const g2 = t > 36.65, lt = g2 ? t - 36.65 : t - 34.95;
      const y = g2 ? 78 + lt * 3 : mix(22, 40, eIn(lin(0, 1.65, lt)) * .4 + lin(0, 1.65, lt) * .6);
      const pos = V(0, y, MP.z);
      setMoon({ pos, expr: 'happy', look: [0, -.3], glow: 1.15, light: 110, roll: Math.sin(t * 1.5) * .03 });
      heroStand(0, topY(y), MP.z - 1, 0, { expr: 'laugh', armsUp: .85 + Math.sin(t * 9) * .1, bob: Math.abs(Math.sin(t * 9)) * .1, pitch: -.1 });
      if (!g2) { kids(t, 'cheer', { pitch: -.7 }); cam(V(7.5, y + 14.5, 7), V(0, y + 12.5, -16), 55); }
      else cam(V(23, 95 + lt * 1.5, 22), V(-2, 74, -22), 56);
      keyFrom(-6, 8, 8, g2 ? 1.0 : .45, '#d8e2ff'); rim(V(-30, y + 40, -60), V(0, y + 12, -14), g2 ? 2.4 : 1.2, '#cfe0ff');
      sparkle(t, V(0, y - 12, MP.z), 10, 18, .7);
    } else if (t < 40.25) { // G3: midnight, just in time
      const lt = t - 38.45; const strike = lt > .35;
      setClock(strike ? 12 : 11, strike ? 0 : 59);
      const pos = V(-6, mix(74, 66, eOut(lin(0, 1.75, lt))), -64);
      setMoon({ pos, expr: 'happy', look: [.3, .6], glow: 1.2 + (strike ? .4 * Math.exp(-(lt - .35) * 3) : 0), light: 90 });
      heroStand(-6, topY(pos.y), pos.z + 6, .4, { expr: 'laugh', wave: t * 10, pitch: -.1 });
      cam(V(6.5, 28.5, -19), V(-1, 46, -50), 54);
      keyFrom(-4, 6, 6, .9, '#d8e2ff'); rim(V(-6, 80, -90), V(0, 40, -45), 2.0, '#ffe7b0');
      extra = hudTime('12:00 AM', strike ? 1 : 0, '#ffffff', 1 + .25 * (strike ? Math.exp(-(lt - .35) * 8) : 0));
      flash = strike ? .22 * Math.exp(-(lt - .35) * 9) : 0; shk = strike ? .25 * Math.exp(-(lt - .35) * 6) : 0;
    } else if (t < 41.95) { // G4: set me down on the tower
      const lt = t - 40.25, LY = 30.75;
      const rise = eIO(lin(1.0, 1.7, lt)) * 4;
      const pos = V(-18.6, LY - 11 + rise, -44.5);
      setMoon({ pos, expr: lt < 1.0 ? 'happy' : 'wink', look: [.8, -.3], light: 70, glow: 1.1 });
      let hx, hy = LY, ry = Math.PI / 2;
      if (lt < .55) { hx = mix(-12, -8.6, lt / .55); }
      else if (lt < .85) { const k = lin(.55, .85, lt); hx = mix(-8.6, -5.6, k); hy = LY + Math.sin(k * Math.PI) * 1.1; }
      else { hx = -5.6; ry = mix(Math.PI / 2, -Math.PI / 2 + .6, sm(.9, 1.2, lt)); }
      heroStand(hx, hy, -44.15, ry, lt < .85 ? { expr: 'determined', walk: t * 14, walkAmp: .7 } : { expr: 'happy', wave: t * 10 });
      cam(V(9, 33, -21.5), V(-6.5, 32.5, -42), 50);
      keyFrom(4, 6, 8, 1.2, '#d8e2ff'); rim(V(-30, 60, -60), V(-6, 32, -44), 2.0, '#ffe7b0');
    } else if (t < 43.45) { // H1: and winked
      const lt = t - 41.95;
      const M = V(-18.6, 23.5 + lt * 3, -44.5);
      setMoon({ pos: M, expr: lt > .45 && lt < 1.25 ? 'wink' : 'happy', look: [.5, .3], glow: 1.15, light: 60, roll: lt > .45 && lt < 1.25 ? .06 : 0 });
      cam(M.clone().add(V(4, -4, 31)), M.clone().add(V(0, 1.5, 0)), 50);
      keyFrom(-4, 6, 8, .8, '#d8e2ff'); rim(V(0, 60, 0), M, 1.0, '#cfe0ff');
      sparkle(t, M.clone().add(V(0, 2, 6)), 14, 16, .5, -1);
    } else { // H2/H3: now every night... it waits for one joke
      const h3 = t > 45.05, lt = h3 ? t - 45.05 : t - 43.45;
      wall.visible = true;
      const laugh = h3 && lt > 1.25;
      setMoon({ pos: SKY.clone().add(V(0, laugh ? Math.abs(Math.sin(t * 9)) * 1.5 : Math.sin(t * 1.5) * .6, 0)), s: 1.9, expr: laugh ? 'laugh' : (h3 ? 'curious' : 'happy'), look: [.6, .8], glow: 2.0, halo: 1.1, roll: laugh ? Math.sin(t * 12) * .04 : 0 });
      const ry = Math.atan2(SKY.x - 15, SKY.z - 13.4);
      place(hero, 15, 2 - SIT, 13.4, ry);
      poseAvatar(hero, { sit: 1, expr: laugh ? 'laugh' : 'happy', pitch: -.45, bob: laugh ? Math.abs(Math.sin(t * 9)) * .05 : 0 });
      if (h3 && !laugh) { const u = hero.userData; u.armR.rotation.set(-2.2 + Math.sin(t * 8) * .3, 0, -.3); u.armL.rotation.set(-1.0, 0, .5); }
      if (!h3) cam(V(15.5, 3.4, 23 - lt * .4), V(22, 30, -120), 46);
      else { const k = eIO(lin(.2, 2.7, lt)); cam(lerpV(V(15.5, 3.5, 22.4), V(14, 8, 30), k), V(22, 32, -120), mix(46, 52, k)); }
      keyFrom(-3, 4, 6, .9, '#cfdcff'); rim(SKY, V(15, 3, 13), 2.2, '#ffe7b0');
      fade = lin(47.35, 47.8, t);
    }
    return { flash, fade, extra, env, shk, bloomS, post };
  }

  return { CAPS, DURATION, SEGMENTS, frame };
}
