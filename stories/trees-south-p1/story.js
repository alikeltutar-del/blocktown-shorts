// Story: In This Town, the Trees Walk South for the Winter (Part 1/2)
// Every autumn the whole forest pulls up its roots and walks south. Pine trees never go (show-offs, scarves, sunglasses).
// Grandpa's apple tree always says goodbye: BONK, every single year. The narrator boy's best friend is Sprout, a tiny sapling
// on his first trip south; scared; "just follow the big ones"; he waves, trips, and the big oak scoops him up.
// Winter. Spring. The birds came back; the trees didn't (birds nest on Grandpa). The boy follows the giant root footprints
// for three days; they stop at the edge of a giant hole. Dark, quiet. A tiny voice: "...Help?" It's Sprout! Then the dark opens
// its eyes: the whole forest is down there, and they can't get out. PART 2 SOON.
// (Truth for part 2: the ground gave way under the forest on the way home; trees can't climb, roots have no knees.)
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, rng,
    scene, crowd, makeAvatar, poseAvatar, blob, updParticles, canvas, sparks, motes, dust, snow, skyM, hemi, moonL, lanterns, renderer, sunGlow, moon, moonCore } = E;
  const PI = Math.PI;
  const mine = [];
  const reg = (o, par = scene) => { par.add(o); mine.push(o); return o; };
  const own = o => { mine.push(o); return o; };
  const RG = (w, h, d, r = .2) => new RoundedBoxGeometry(w, h, d, 2, Math.max(.01, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)));
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(RG(w, h, d, r), m); o.position.set(x, y, z); return o; };
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const setMap = (m, tx) => { if (m.map !== tx) { m.map = tx; m.emissiveMap = tx; m.needsUpdate = true; } };

  // ================= cartoon faces (trees, Sprout) =================
  const cache = {};
  function eye(g, x, y, s, k, o = {}) {
    const ink = '#1c120c', side = o.side || 1, look = o.look || [0, 0];
    if (k === 'happy') { g.strokeStyle = ink; g.lineWidth = 16 * s; g.beginPath(); g.moveTo(x - 42 * s, y + 14 * s); g.quadraticCurveTo(x, y - 44 * s, x + 42 * s, y + 14 * s); g.stroke(); return; }
    if (k === 'closed') { g.strokeStyle = ink; g.lineWidth = 14 * s; g.beginPath(); g.moveTo(x - 40 * s, y); g.quadraticCurveTo(x, y + 28 * s, x + 40 * s, y); g.stroke(); return; }
    if (k === 'squeeze') { g.strokeStyle = ink; g.lineWidth = 14 * s; g.beginPath(); g.moveTo(x + side * 40 * s, y - 26 * s); g.lineTo(x - side * 30 * s, y); g.lineTo(x + side * 40 * s, y + 26 * s); g.stroke(); return; }
    if (k === 'dizzy') { g.strokeStyle = ink; g.lineWidth = 11 * s; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 5, r = i / 40 * 40 * s; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x, y); } g.stroke(); return; }
    const glow = k === 'glow', big = k === 'shock' ? 1.1 : 1;
    const rx = 50 * s * big, ry = 58 * s * big;
    g.save();
    if (glow) { g.shadowColor = '#ffe66a'; g.shadowBlur = 50 * s; }
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = glow ? '#fff3a8' : '#ffffff'; g.fill(); g.shadowBlur = 0; g.clip();
    const px = x + look[0] * 16 * s, py = y + look[1] * 18 * s + 6 * s, pr = (k === 'shock' ? 20 : glow ? 24 : 38) * s;
    const gr = g.createLinearGradient(0, py - pr, 0, py + pr); gr.addColorStop(0, '#120a06'); gr.addColorStop(.6, glow ? '#3a2a08' : (o.iris || '#5a3418')); gr.addColorStop(1, glow ? '#6a5010' : '#d8a070');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#0a0604'; g.beginPath(); g.arc(px, py, pr * .5, 0, 7); g.fill();
    if (!glow) { g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .38, py - pr * .42, pr * .4, 0, 7); g.fill(); g.beginPath(); g.arc(px + pr * .35, py + pr * .38, pr * .16, 0, 7); g.fill(); }
    if (k === 'smug' || k === 'sleepy') { g.fillStyle = o.lidC || '#7a5232'; g.fillRect(x - rx - 5, y - ry - 5, rx * 2 + 10, ry * (k === 'smug' ? 1.0 : 1.15) + 5); }
    if (k === 'sad') { g.fillStyle = o.lidC || '#7a5232'; g.beginPath(); g.moveTo(x - rx - 5, y - ry - 5); g.lineTo(x + rx + 5, y - ry - 5); g.lineTo(x + side * (rx + 5), y - ry * .1); g.lineTo(x - side * (rx + 5), y - ry * .75); g.fill(); }
    g.restore();
    if (!glow) { g.strokeStyle = ink; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); }
    if (k === 'smug' || k === 'sleepy') { g.strokeStyle = ink; g.lineWidth = 11 * s; g.beginPath(); g.moveTo(x - rx, y + (k === 'smug' ? 0 : ry * .15)); g.lineTo(x + rx, y + (k === 'smug' ? 0 : ry * .15)); g.stroke(); }
  }
  function mouth(g, x, y, s, k) {
    const ink = '#2a160c'; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = 10 * s;
    if (k === 'flat') { g.beginPath(); g.moveTo(x - 32 * s, y); g.lineTo(x + 32 * s, y); g.stroke(); }
    else if (k === 'smile') { g.beginPath(); g.moveTo(x - 40 * s, y - 8 * s); g.quadraticCurveTo(x, y + 30 * s, x + 40 * s, y - 8 * s); g.stroke(); }
    else if (k === 'smirk') { g.beginPath(); g.moveTo(x - 36 * s, y + 6 * s); g.quadraticCurveTo(x + 10 * s, y + 14 * s, x + 42 * s, y - 14 * s); g.stroke(); }
    else if (k === 'frown') { g.beginPath(); g.moveTo(x - 36 * s, y + 18 * s); g.quadraticCurveTo(x, y - 12 * s, x + 36 * s, y + 18 * s); g.stroke(); }
    else if (k === 'wavy') { g.beginPath(); g.moveTo(x - 36 * s, y + 4 * s); for (let i = 1; i <= 6; i++) g.lineTo(x - 36 * s + i * 72 / 6 * s, y + (i % 2 ? -8 : 10) * s); g.stroke(); }
    else if (k === 'grin') { g.fillStyle = '#4a1418'; g.beginPath(); g.moveTo(x - 46 * s, y - 10 * s); g.lineTo(x + 46 * s, y - 10 * s); g.quadraticCurveTo(x + 44 * s, y + 42 * s, x, y + 44 * s); g.quadraticCurveTo(x - 44 * s, y + 42 * s, x - 46 * s, y - 10 * s); g.fill(); g.stroke();
      g.save(); g.clip(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(x, y + 42 * s, 26 * s, 16 * s, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 44 * s, y - 10 * s, 88 * s, 12 * s); g.restore(); }
    else { const big = k === 'shout' ? 1.35 : k === 'open' ? 1 : .55; const rx = 30 * s * big, ry = 30 * s * big;
      g.fillStyle = '#4a1418'; g.beginPath(); g.ellipse(x, y + ry * .5, rx, ry, 0, 0, 7); g.fill();
      g.save(); g.clip(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(x, y + ry * 1.4, rx * .8, ry * .7, 0, 0, 7); g.fill(); g.restore(); g.stroke(); }
  }
  function faceTex(o = {}) {
    const k = 'f' + JSON.stringify(o); if (cache[k]) return cache[k];
    const c = canvas(512, 384), g = c.getContext('2d'); const ek = o.eye || 'open';
    const lidC = o.lidC || '#7a5232', bc = o.browC || '#3a2414';
    if (ek === 'shades') { g.fillStyle = '#111'; g.strokeStyle = '#000'; g.lineWidth = 8; g.beginPath(); g.roundRect(60, 100, 170, 110, 40); g.fill(); g.beginPath(); g.roundRect(282, 100, 170, 110, 40); g.fill(); g.fillRect(222, 118, 68, 22);
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(90, 120); g.lineTo(130, 120); g.lineTo(100, 180); g.lineTo(80, 180); g.fill(); g.beginPath(); g.moveTo(312, 120); g.lineTo(352, 120); g.lineTo(322, 180); g.lineTo(302, 180); g.fill(); }
    else if (ek !== 'none') { eye(g, 150, 150, o.s || 1.05, ek, { side: -1, look: o.look, lidC }); eye(g, 362, 150, o.s || 1.05, ek, { side: 1, look: o.look, lidC }); }
    if (o.brow) { g.strokeStyle = bc; g.lineCap = 'round'; g.lineWidth = 22; const b = o.brow;
      for (const [x, sd] of [[150, -1], [362, 1]]) { g.beginPath(); if (b === 'sad') { g.moveTo(x + sd * 60, 72); g.lineTo(x - sd * 44, 50); } else if (b === 'angry') { g.moveTo(x + sd * 60, 52); g.lineTo(x - sd * 44, 78); } else if (b === 'up') { g.moveTo(x - 52, 52); g.quadraticCurveTo(x, 24, x + 52, 52); } else if (b === 'smug') { g.moveTo(x - 52, sd > 0 ? 46 : 72); g.lineTo(x + 52, sd > 0 ? 34 : 72); } g.stroke(); } }
    if (o.blush) { g.fillStyle = 'rgba(255,110,110,.45)'; g.beginPath(); g.ellipse(84, 248, 34, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(428, 248, 34, 16, 0, 0, 7); g.fill(); }
    if (o.sweat) { g.fillStyle = '#8fe0ff'; g.strokeStyle = '#2a7ab0'; g.lineWidth = 6; g.beginPath(); g.moveTo(470, 40); g.quadraticCurveTo(500, 100, 470, 118); g.quadraticCurveTo(440, 100, 470, 40); g.fill(); g.stroke(); }
    if (o.tear) { g.fillStyle = '#9fe6ff'; g.strokeStyle = '#2a7ab0'; g.lineWidth = 5; for (const x of [150, 362]) { g.beginPath(); g.moveTo(x - 8, 210); g.quadraticCurveTo(x + 14, 250, x - 8, 268); g.quadraticCurveTo(x - 30, 250, x - 8, 210); g.fill(); g.stroke(); } }
    if (o.mouth && o.mouth !== 'none') mouth(g, 256, 300, 1.25, o.mouth);
    return cache[k] = T(c);
  }
  const faceM = () => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .8, emissive: '#ffffff', emissiveIntensity: 0 });
  const talkM = (t, on, a = 'open', b = 'smile', hz = 6) => on ? ((Math.sin(t * hz * 2) > -.1) ? a : b) : null;

  // ================= textures =================
  function barkTex(c1, c2, birch) { const c = canvas(128, 256), g = c.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, 128, 256); const r = rng(birch ? 3 : 8);
    if (birch) { g.fillStyle = c2; for (let i = 0; i < 26; i++) g.fillRect(r() * 128, r() * 256, 10 + r() * 34, 4 + r() * 6); }
    else { g.strokeStyle = c2; for (let i = 0; i < 16; i++) { g.lineWidth = 3 + r() * 5; g.beginPath(); let x = r() * 128; g.moveTo(x, 0); for (let y = 0; y <= 256; y += 32) { x += (r() - .5) * 14; g.lineTo(x, y); } g.stroke(); } }
    const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.2, 2); return t; }
  const leafW = (() => { const c = canvas(128, 96), g = c.getContext('2d'); g.translate(64, 48);
    g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(-58, 0); g.quadraticCurveTo(-20, -44, 46, -14); g.lineTo(60, 0); g.lineTo(46, 14); g.quadraticCurveTo(-20, 44, -58, 0); g.fill();
    g.strokeStyle = '#b8b0a8'; g.lineWidth = 4; g.beginPath(); g.moveTo(-60, 0); g.lineTo(52, 0); for (const x of [-30, -6, 18]) { g.moveTo(x, 0); g.lineTo(x + 18, -18); g.moveTo(x, 0); g.lineTo(x + 18, 18); } g.stroke();
    const t = T(c); return t; })();
  const strata = (() => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#4a3422'; g.fillRect(0, 0, 256, 256); const r = rng(12);
    for (let i = 0; i < 18; i++) { g.fillStyle = ['#3a2818', '#5a4028', '#2e2014', '#634a30'][i % 4]; const y = r() * 256; g.fillRect(0, y, 256, 4 + r() * 18); }
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(20,12,6,.5)'; g.fillRect(r() * 256, r() * 256, 8 + r() * 14, 5 + r() * 8); }
    const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 2); return t; })();

  // ================= big walking trees =================
  const LEAFC = { oak: ['#e8892b', '#d9662a', '#f2a338'], maple: ['#d8402a', '#e85a2e', '#b83224'], birch: ['#f4c23a', '#e8a82a', '#f8d860'], fire: ['#e05a28', '#f2a030', '#c8402a'], apple: ['#7aa83a', '#d8a83a', '#8ab846'] };
  function makeTree(o) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const r = rng(o.seed || 1);
    const bark = new THREE.MeshStandardMaterial({ map: barkTex(o.bark || '#7a5232', o.bark2 || '#5a3a22', o.birch), roughness: .92 });
    const barkD = mat(o.birch ? '#c9c2b4' : (o.bark2 || '#5a3a22'), { roughness: .9 });
    const lm = (o.leaves || LEAFC.oak).map(c => mat(c, { roughness: .82 }));
    const legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 1.05, 3.0, 0); body.add(p);
      p.add(RB(1.35, 3.2, 1.35, bark, 0, -1.5, 0, .3));
      for (const [a, l] of [[-.75, 1.5], [0, 1.8], [.75, 1.5]]) { const q = RB(.6, .5, l, barkD, Math.sin(a) * l * .42, -2.85, Math.cos(a) * l * .42 + .15, .18); q.rotation.y = a; p.add(q); }
      return p; });
    const trunk = new THREE.Group(); trunk.position.y = 3; body.add(trunk);
    trunk.add(RB(3.4, 9.6, 3.0, bark, 0, 4.6, 0, .6));
    const fm = faceM(); const face = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.475), fm); face.position.set(0, 5.4, 1.52); trunk.add(face);
    const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 1.65, 7.7, 0); trunk.add(p);
      p.add(RB(.78, 4.3, .78, bark, s * .1, -1.95, 0, .25));
      const t1 = RB(.36, 1.5, .36, barkD, s * .55, -4.1, .1, .1); t1.rotation.z = s * .6; p.add(t1);
      const t2 = RB(.34, 1.3, .34, barkD, -s * .25, -4.3, .25, .1); t2.rotation.z = -s * .45; p.add(t2);
      p.add(RB(1.9, 1.5, 1.8, lm[0], s * .1, -4.75, 0, .5));
      p.userData.hand = V(s * .1, -4.9, 0); return p; });
    const crown = new THREE.Group(); crown.position.y = 9.4; trunk.add(crown);
    const spec = [[0, 2.6, 0, 9.4, 5.2, 8.4], [-3.6, 1.3, .4, 5.6, 4.6, 5.8], [3.7, 1.5, -.2, 5.8, 4.6, 5.6], [0, 5.6, -.4, 6.8, 4.4, 6.4], [-2.0, 4.2, 2.4, 4.2, 3.6, 3.8], [2.3, 4.4, 2.0, 4.2, 3.6, 3.6], [0, 1.2, -2.8, 7.4, 4.2, 4.2], [-1.2, 7.4, .2, 3.6, 2.6, 3.4]];
    spec.forEach(([x, y, z, w, h, d], i) => { const m = RB(w, h, d, lm[i % lm.length], x, y, z, 1.1); m.rotation.set((r() - .5) * .3, (r() - .5) * .5, (r() - .5) * .3); crown.add(m); });
    if (o.apples) { const am = mat('#e0302a', { roughness: .5 }); for (let i = 0; i < 16; i++) { const a = r() * PI * 2, b = r() * .9; const ap = RB(.75, .75, .75, am, Math.cos(a) * 4.6 * Math.cos(b), 2.8 + Math.sin(b) * 3.6, Math.sin(a) * 4.0 * Math.cos(b) + 1.2, .3); crown.add(ap); } }
    const s0 = (o.h || 20.5) / 20.5; root.scale.setScalar(s0);
    root.userData = { body, legs, trunk, arms, crown, fm, s0, seed: (o.seed || 1) * 1.7, lidC: o.birch ? '#d8d2c4' : (o.bark || '#7a5232'), bl: blob(root, 9) };
    return reg(root);
  }
  function tree(TR, t, x, y, z, ry, p = {}) {
    TR.visible = true; TR.position.set(x, y, z); TR.rotation.set(0, ry, 0); const u = TR.userData;
    const wk = p.walk !== undefined, w = p.walk || 0, a = p.amp ?? (wk ? .42 : 0);
    u.legs[0].rotation.set(Math.sin(w) * a + (p.legL || 0), 0, 0); u.legs[1].rotation.set(-Math.sin(w) * a + (p.legR || 0), 0, 0);
    u.body.position.set(0, (wk ? Math.abs(Math.cos(w)) * .5 * a : 0) + (p.hop || 0), 0); u.body.rotation.set(0, 0, (wk ? Math.sin(w) * .035 : 0) + (p.roll || 0));
    u.trunk.rotation.set(p.lean || 0, p.twist || 0, p.tilt || 0);
    u.arms.forEach((ar, i) => { const s = i ? 1 : -1; const up = p.armsUp || 0; ar.rotation.set((wk ? -Math.sin(w) * .25 * s : 0) - (p.reach || 0) * (i ? 1 : (p.reachBoth ? 1 : 0)), 0, s * (.2 + up * 2.2)); });
    if (p.wave !== undefined) u.arms[1].rotation.set(-.2, 0, 2.3 + Math.sin(p.wave) * .4);
    if (p.aL) u.arms[0].rotation.set(...p.aL); if (p.aR) u.arms[1].rotation.set(...p.aR);
    u.crown.rotation.set(0, 0, Math.sin(t * 1.3 + u.seed) * .03 + (p.sway || 0));
    setMap(u.fm, faceTex({ eye: 'open', mouth: 'smile', lidC: u.lidC, ...(p.face || {}) })); u.fm.emissiveIntensity = p.glow || 0;
    u.bl.visible = !p.noBlob; TR.scale.setScalar(u.s0 * (p.s || 1)); TR.updateMatrixWorld(true);
  }
  const handPos = (TR, i = 1) => TR.userData.arms[i].localToWorld(TR.userData.arms[i].userData.hand.clone());
  const OAK = makeTree({ seed: 1, h: 22, leaves: LEAFC.oak });
  const MAP = makeTree({ seed: 2, h: 19, leaves: LEAFC.maple, bark: '#6a4630', bark2: '#4a2e1c' });
  const BIR = makeTree({ seed: 3, h: 20, leaves: LEAFC.birch, bark: '#eeeae0', bark2: '#2a2622', birch: true });
  const T4 = makeTree({ seed: 4, h: 18, leaves: LEAFC.fire });
  const T5 = makeTree({ seed: 5, h: 21, leaves: LEAFC.birch, bark: '#8a6040' });
  const T6 = makeTree({ seed: 6, h: 17, leaves: LEAFC.maple, bark: '#6a4630', bark2: '#4a2e1c' });
  const T7 = makeTree({ seed: 7, h: 20, leaves: LEAFC.oak, bark: '#7a5a3a' });
  const T8 = makeTree({ seed: 8, h: 19, leaves: LEAFC.fire, bark: '#eeeae0', bark2: '#2a2622', birch: true });
  const T9 = makeTree({ seed: 9, h: 18, leaves: LEAFC.oak });
  const APL = makeTree({ seed: 10, h: 15, leaves: LEAFC.apple, apples: true, bark: '#6a4a30' });
  const POOL = [OAK, MAP, BIR, T4, T5, T6, T7, T8, T9];

  // ================= pine trees (never leave) =================
  const pineM = mat('#2f6b45', { roughness: .85 }), pineM2 = mat('#285c3c', { roughness: .85 });
  function makePine(o) { const g = new THREE.Group(); g.add(RB(1.5, 3.2, 1.5, mat('#5a3a22'), 0, 1.6, 0, .2));
    [[10, 3.2, 0], [8.2, 3.0, 3.0], [6.2, 2.8, 5.8], [4.2, 2.6, 8.4], [2.2, 2.2, 10.8]].forEach(([w, h, y], i) => { const m = RB(w, h, w, i % 2 ? pineM2 : pineM, 0, 3 + y + h / 2, 0, .45); m.rotation.y = i === 1 ? 0 : i % 2 ? .2 : -.1; g.add(m); });
    const fm = faceM(); const f = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.45), fm); f.position.set(0, 7.6, 4.14); g.add(f);
    if (o.scarf) { const sm2 = mat(o.scarf, { roughness: .9 }); g.add(RB(8.6, .9, 8.6, sm2, 0, 6.15, 0, .35)); const e = RB(1.1, 2.6, .45, sm2, 2.4, 4.9, 4.45, .2); e.rotation.z = .15; g.add(e);
      const st = mat('#ffffff', { roughness: .9 }); for (const y of [4.2, 5.2]) g.add(RB(1.15, .3, .5, st, 2.25 + (5.2 - y) * .15, y, 4.47, .1)); }
    if (o.hat) { const hm = mat(o.hat, { roughness: .9 }); g.add(RB(2.6, 1.6, 2.6, hm, 0, 15.6, 0, .6)); g.add(RB(1, 1, 1, mat('#ffffff'), 0, 16.8, 0, .45)); }
    g.userData = { fm }; blob(g, 10); return reg(g); }
  const PIN = [makePine({ scarf: '#d8342a' }), makePine({ scarf: '#2a6ad8', hat: '#f2c23a' }), makePine({ scarf: '#e88a2a' })];
  function pine(P, x, z, ry, face, t = 0) { P.visible = true; P.position.set(x, 0, z); P.rotation.set(0, ry, Math.sin(t * 1.1 + x) * .01); setMap(P.userData.fm, faceTex({ lidC: '#2f6b45', browC: '#1a3a24', ...face })); P.userData.fm.emissiveIntensity = 0; }

  // ================= Sprout =================
  const SP = reg(new THREE.Group()); const su = {};
  { const body = new THREE.Group(); SP.add(body); su.body = body;
    const bark = new THREE.MeshStandardMaterial({ map: barkTex('#a8723f', '#7a5028'), roughness: .9 }), barkD = mat('#6a4424', { roughness: .9 });
    su.legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .34, .8, 0); body.add(p); p.add(RB(.4, .8, .4, bark, 0, -.38, 0, .12));
      for (const a of [-.6, .6]) { const q = RB(.2, .18, .55, barkD, Math.sin(a) * .2, -.74, Math.cos(a) * .2 + .08, .06); q.rotation.y = a; p.add(q); } return p; });
    body.add(RB(1.45, 1.95, 1.15, bark, 0, 1.72, 0, .46));
    su.fm = faceM(); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.02), su.fm); f.position.set(0, 1.86, .59); body.add(f);
    const lmS = c => new THREE.MeshStandardMaterial({ map: leafW, color: c, alphaTest: .45, side: THREE.DoubleSide, roughness: .8 });
    su.arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .74, 2.2, 0); body.add(p); p.add(RB(.2, .9, .2, barkD, 0, -.4, 0, .06));
      const l = new THREE.Mesh(new THREE.PlaneGeometry(.6, .45), lmS('#f2a030')); l.position.set(s * .12, -.92, .05); l.rotation.set(0, 0, -s * 1.2); p.add(l); return p; });
    body.add(RB(.22, .95, .22, barkD, 0, 3.1, 0, .06));
    su.leaves = [['#f08a24', -.95, 0], ['#e0442a', .05, .15], ['#f6c23a', 1.05, -.1]].map(([c, a, tw]) => { const p = new THREE.Group(); p.position.set(0, 3.5, 0); body.add(p);
      const l = new THREE.Mesh(new THREE.PlaneGeometry(1.35, .95), lmS(c)); l.position.set(.62, 0, 0); p.add(l); p.userData.a = a; p.userData.tw = tw; return p; });
    su.bindle = new THREE.Group(); body.add(su.bindle); { const st = RB(.12, .12, 2.0, mat('#7a5028'), 0, 0, 0, .04); su.bindle.add(st); const bd = RB(.8, .7, .8, mat('#d8342a', { roughness: .9 }), 0, -.25, -.95, .3); su.bindle.add(bd);
      for (let i = 0; i < 5; i++) su.bindle.add(box(.12, .12, .05, mat('#ffffff'), -.2 + (i % 3) * .2, -.1 - Math.floor(i / 3) * .3, -.54)); su.bindle.position.set(.55, 2.75, -.2); su.bindle.rotation.set(.9, 0, -.3); }
    su.bl = blob(SP, 2.2); }
  function sprout(t, x, y, z, ry, p = {}) {
    SP.visible = true; SP.position.set(x, y, z); SP.rotation.set(p.pitch || 0, ry, p.roll || 0); SP.rotation.order = 'YXZ'; SP.scale.setScalar(p.s || 1);
    const wk = p.walk !== undefined, w = p.walk || 0, a = wk ? .7 : 0, sh = p.shake || 0;
    su.legs[0].rotation.set(Math.sin(w) * a, 0, 0); su.legs[1].rotation.set(-Math.sin(w) * a, 0, 0);
    su.body.position.set(Math.sin(t * 55) * .035 * sh, (wk ? Math.abs(Math.cos(w)) * .18 : 0) + (p.hop || 0), 0); su.body.rotation.set(p.lean || 0, 0, (wk ? Math.sin(w) * .06 : 0) + Math.sin(t * 47) * .04 * sh);
    su.arms.forEach((ar, i) => { const s = i ? 1 : -1; ar.rotation.set(wk ? -Math.sin(w) * .4 * s : 0, 0, s * (.35 + (p.armsUp || 0) * 2.3)); });
    if (p.wave !== undefined) su.arms[1].rotation.set(0, 0, 2.5 + Math.sin(p.wave) * .45);
    if (p.aL) su.arms[0].rotation.set(...p.aL); if (p.aR) su.arms[1].rotation.set(...p.aR);
    su.leaves.forEach((l, i) => { l.visible = i < (p.nLeaves ?? 3); l.rotation.set(l.userData.tw, -.3, PI / 2 - l.userData.a - .5 + Math.sin(t * 2 + i) * .06 + Math.sin(t * 38 + i * 2) * .14 * sh); });
    su.bindle.visible = !!p.bindle;
    setMap(su.fm, faceTex({ eye: 'open', mouth: 'smile', lidC: '#a8723f', s: 1.12, ...(p.face || {}) })); su.fm.emissiveIntensity = p.glow || 0;
    su.bl.visible = !p.noBlob; SP.updateMatrixWorld(true);
  }
  const spFace = () => { SP.updateMatrixWorld(true); return su.body.localToWorld(V(0, 1.86, .6)); };
  const SPL = new THREE.Mesh(new THREE.PlaneGeometry(1.35, .95), new THREE.MeshStandardMaterial({ map: leafW, color: '#f6c23a', alphaTest: .45, side: THREE.DoubleSide, roughness: .8 })); reg(SPL); // the leaf that falls off

  // ================= people =================
  const boy = reg(makeAvatar({ seed: 51, skin: '#d9a27a', hair: 'cap', hairColor: '#3a2416', capColor: '#2f7d46', iris: '#3a6b2a', shirt: { style: 'jacket', base: '#d9542b', inner: '#f2e6cf', trim: '#8a2e14', emblem: '#f2c23a' }, sleeve: '#d9542b', pants: '#3a3f5a', shoes: '#7a4a26' }));
  const bu = boy.userData;
  const scarf = own(RB(2.2, .45, 1.2, mat('#e8c23a', { roughness: .9 }), 0, 1.0, 0, .18)); bu.torso.add(scarf); const scarfE = own(RB(.5, 1.1, .2, mat('#e8c23a', { roughness: .9 }), .5, .25, .62, .1)); bu.torso.add(scarfE);
  const pack = own(new THREE.Group()); bu.torso.add(pack); { pack.add(RB(1.6, 1.7, .8, mat('#3f7fd0', { roughness: .8 }), 0, -.05, -.9, .25)); pack.add(RB(1.2, .7, .3, mat('#2f62a8', { roughness: .8 }), 0, -.4, -1.35, .12)); pack.add(RB(1.7, .45, .5, mat('#d8342a'), 0, .95, -.9, .2)); }
  const torch = own(new THREE.Group()); bu.armR.add(torch); { torch.add(RB(.42, .42, 1.3, mat('#2a2a30', { roughness: .6 }), 0, -1.95, .55, .1)); const lens = box(.32, .32, .05, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.7) }), 0, -1.95, 1.22); torch.add(lens); }
  const gpa = reg(makeAvatar({ seed: 52, skin: '#e8b48c', hair: 'swoop', hairColor: '#e9e9ee', iris: '#4a6fb0', shirt: { style: 'jacket', base: '#6f7f4f', inner: '#f2efe6', trim: '#4a5634' }, sleeve: '#6f7f4f', pants: '#5a4a3a', shoes: '#3a2a20' }));
  gpa.userData.head.add(box(.9, .22, .14, mat('#f2f2f4'), 0, .46, .78));
  for (const s of [-1, 1]) gpa.userData.head.add(box(.42, .1, .1, mat('#f2f2f4'), s * .36, 1.18, .76));
  const nests = own(new THREE.Group()); gpa.userData.head.add(nests); nests.position.set(0, 1.62, -.05);
  { const nm = mat('#8a6236', { roughness: 1 }), nm2 = mat('#6a4624', { roughness: 1 }); for (let lv = 0; lv < 3; lv++) { const g = new THREE.Group(); g.position.set(lv === 1 ? .15 : 0, lv * .62, 0); g.rotation.y = lv * .7; nests.add(g); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const b = RB(.42, .3, .26, i % 2 ? nm : nm2, Math.cos(a) * .66, 0, Math.sin(a) * .66, .08); b.rotation.y = -a; g.add(b); } g.add(RB(1.2, .14, 1.2, nm2, 0, -.12, 0, .05)); } }
  for (const a of [boy, gpa]) { a.userData.bl = blob(a, 3.2); }
  function stand(av, x, y, z, ry, p = {}, o = {}) { av.visible = true; av.rotation.order = 'YXZ'; av.position.set(x, y, z); av.rotation.set(o.pitch || 0, ry, o.roll || 0); av.scale.setScalar(o.s || 1);
    poseAvatar(av, { expr: 'neutral', ...p }); const u = av.userData;
    if (o.arms) { if (o.arms[0]) u.armL.rotation.set(...o.arms[0]); if (o.arms[1]) u.armR.rotation.set(...o.arms[1]); }
    if (o.legs) { u.legL.rotation.set(...o.legs[0]); u.legR.rotation.set(...o.legs[1]); }
    if (u.bl) u.bl.visible = y > -1; av.updateMatrixWorld(true); }
  const kneel = (av, x, z, ry, p = {}, o = {}) => stand(av, x, -1.45, z, ry, p, { legs: [[PI / 2, 0, 0], [PI / 2, 0, 0]], ...o });
  const facePos = (av) => { av.updateMatrixWorld(true); return av.userData.head.localToWorld(V(0, .75, .73)); };
  const faceDir = (av) => { av.userData.head.getWorldQuaternion(_q); return V(0, 0, 1).applyQuaternion(_q).setY(0).normalize(); };
  function fshot(av, o = {}) { const F0 = facePos(av), d = faceDir(av), a = o.yaw || 0, s = av.getWorldScale(V(0, 0, 0)).x;
    const dd2 = V(d.x * Math.cos(a) + d.z * Math.sin(a), 0, -d.x * Math.sin(a) + d.z * Math.cos(a)); const p = F0.clone().addScaledVector(dd2, (o.dist || 4) * s).add(V(0, (o.dy ?? -.35) * s, 0));
    const l = F0.clone().add(V(0, (o.look ?? -.55) * s, 0)); cam(p, l, o.fov || 40); return [p, l]; }
  const KC = (i = 1.4, c = '#ffe2c8', up = 3, side = -2.5) => { const p = E.camera.position, l = E._look; const b = p.clone().sub(l).normalize(); const sd = V(0, 1, 0).cross(b).normalize(); const o = b.multiplyScalar(6).add(V(0, up, 0)).addScaledVector(sd, side); keyFrom(o.x, o.y, o.z, i, c); };
  const CROWD = [[-17, 10, .7], [-19, 5, .9], [-16, 15, .5], [18, 9, -.8], [19.5, 4, -.95], [17, 14, -.6]];
  function crowdWave(t, mood = 'wave') { CROWD.forEach(([x, z, ry], i) => { const c = crowd[i]; const ph = t * 8 + i;
    if (mood === 'wave') stand(c, x, 0, z, ry, { expr: i % 2 ? 'happy' : 'smile', wave: ph, bob: Math.sin(ph * .5) * .03 });
    else stand(c, x, 0, z, ry, { expr: 'smile', armsUp: .7 + Math.sin(ph) * .1, bob: Math.abs(Math.sin(ph)) * .15 }); }); }

  // ================= birds =================
  function makeBird(col) { const g = new THREE.Group(); const m = mat(col, { roughness: .7 }), wm = mat(new THREE.Color(col).multiplyScalar(.75).getStyle(), { roughness: .7 });
    g.add(RB(.8, .66, 1.1, m, 0, 0, 0, .26)); g.add(RB(.62, .56, .6, m, 0, .42, .46, .2)); g.add(box(.24, .16, .38, mat('#f2a020'), 0, .38, .9));
    for (const s of [-1, 1]) g.add(box(.1, .14, .05, mat('#111'), s * .2, .52, .77)); g.add(box(.5, .12, .5, wm, 0, .12, -.7));
    g.userData.w = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .4, .12, 0); p.add(box(.8, .1, .62, wm, s * .4, 0, 0)); g.add(p); return p; });
    return reg(g); }
  const BIRDS = ['#3f8fe0', '#e04a3a', '#f2c23a', '#3fa36a', '#8a5ad6', '#3f8fe0', '#e86aa0', '#f2c23a'].map(makeBird);
  function bird(B, t, x, y, z, ry, p = {}) { B.visible = true; B.position.set(x, y, z); B.rotation.set(p.pitch || 0, ry, 0); B.scale.setScalar(p.s || 1);
    const f = p.fly ? Math.sin(t * 22 + x) * .9 : .1; B.userData.w.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * f); }

  // ================= props =================
  const apple = reg(RB(.8, .8, .8, mat('#e0302a', { roughness: .5 }), 0, 0, 0, .32)); apple.add(box(.1, .35, .1, mat('#5a3a1a'), 0, .5, 0));
  // instanced leaves
  const NL = 420; const LF = reg(new THREE.InstancedMesh(new THREE.PlaneGeometry(.9, .65), new THREE.MeshStandardMaterial({ map: leafW, alphaTest: .45, side: THREE.DoubleSide, roughness: .8 }), NL));
  const lS = []; { const r = rng(71); const cols = ['#f08a24', '#e0442a', '#f6c23a', '#d0662a', '#c8352a', '#f2a030']; for (let i = 0; i < NL; i++) { lS.push([r(), r(), r(), r(), r(), r()]); LF.setColorAt(i, new THREE.Color(cols[i % cols.length])); } }
  let lfN = 0;
  const putLeaf = (x, y, z, s, i, t) => { if (lfN >= NL) return; const k = lS[i % NL]; _e.set(k[0] * 6 + t * (1 + k[1] * 2), k[2] * 6 + t * (.5 + k[3]), k[4] * 6); _q.setFromEuler(_e); _m.compose(V(x, y, z), _q, V(s, s, s)); LF.setMatrixAt(lfN++, _m); };
  function leafFall(t, c, R, h, n, s = 1, i0 = 0) { for (let i = 0; i < n; i++) { const k = lS[(i + i0) % NL]; const v = 1.0 + k[1] * 1.2;
    const y = c.y + h - ((t * v + k[2] * h) % h); putLeaf(c.x + (k[0] - .5) * 2 * R + Math.sin(t * 1.3 + k[3] * 9) * 1.2, y, c.z + (k[4] - .5) * 1.4 * R + Math.cos(t * 1.1 + k[5] * 9), s * (.7 + k[3] * .6), i + i0, t); } }
  function leafBurst(t, t0, c, R, up, n, s = 1, i0 = 0) { const dt = t - t0; if (dt < 0) return; for (let i = 0; i < n; i++) { const k = lS[(i + i0) % NL]; const a = k[0] * PI * 2, sp = R * (.4 + k[1]), vy = up * (.4 + k[2]);
    const Tq = (vy + 2) / 12; const y = dt < Tq ? c.y + vy * dt - 6 * dt * dt : c.y + vy * Tq - 6 * Tq * Tq - 2 * (dt - Tq); const d = sp * (1 - Math.exp(-dt * 2.5)) / 2.5;
    putLeaf(c.x + Math.cos(a) * d + Math.sin(t * 2 + i) * .4 * Math.min(1, dt), Math.max(.05, y), c.z + Math.sin(a) * d * .8, s * (.7 + k[3] * .6), i + i0, t); } }
  // clods of dirt
  const NC2 = 90; const CL = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#5a3e26', { roughness: 1 }), NC2)); let clN = 0;
  function clods(t, t0, c, R, up, sz, n) { const dt = t - t0; if (dt < 0) return; for (let i = 0; i < n && clN < NC2; i++) { const k = lS[(i * 7) % NL]; const a = k[0] * PI * 2, sp = R * (.3 + k[1]), vy = up * (.5 + k[2]);
    const tl = (vy + Math.sqrt(vy * vy + 4 * 12 * c.y)) / 24, d2 = Math.min(dt, tl); const y = Math.max(sz * .3, c.y + vy * d2 - 12 * d2 * d2);
    _e.set(k[3] * 6 + d2 * 5, k[4] * 6, k[5] * 6); _q.setFromEuler(_e); const q = sz * (.5 + k[3]); _m.compose(V(c.x + Math.cos(a) * sp * d2, y, c.z + Math.sin(a) * sp * d2 * .8), _q, V(q, q * .8, q)); CL.setMatrixAt(clN++, _m); } }
  // holes left behind by the trees
  const holeG = new THREE.CircleGeometry(2.0, 20), holeM = mat('#2a1c12', { roughness: 1 }), rimG = new THREE.RingGeometry(1.9, 2.6, 20), rimM = mat('#6a4a2a', { roughness: 1 });
  const HOLES = [[-9, -6], [-2, -10], [6, -7], [12, -1], [-13, 2], [3, -16], [-7, -17], [10, -13], [-15, -10], [15, -8], [0, -3], [-4, 4]].map(([x, z]) => { const g = reg(new THREE.Group()); const a = new THREE.Mesh(holeG, holeM); a.rotation.x = -PI / 2; a.position.y = .06; g.add(a); const b = new THREE.Mesh(rimG, rimM); b.rotation.x = -PI / 2; b.position.y = .07; g.add(b); g.position.set(x, 0, z); return g; });
  const holes = (k = 1) => HOLES.forEach((h, i) => { h.visible = i < HOLES.length * k; });
  // spring flowers
  const NF = 160; const FL = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(.4, .4, .4), new THREE.MeshStandardMaterial({ roughness: .7 }), NF));
  { const r = rng(31); const cols = ['#ff7ab0', '#fff2a0', '#ffffff', '#ffb03a', '#c890ff']; for (let i = 0; i < NF; i++) { const a = r() * PI * 2, R = 9 + r() * 26; _m.compose(V(Math.cos(a) * R, .25, Math.sin(a) * R), _q.identity(), V(1, 1, 1)); FL.setMatrixAt(i, _m); FL.setColorAt(i, new THREE.Color(cols[i % 5])); } }

  // ================= the giant hole + the road south =================
  const HC = V(0, 0, 300), PR = 24, PD = 30;
  const RING = reg(new THREE.Mesh(new THREE.RingGeometry(PR, 900, 72, 1), new THREE.MeshStandardMaterial({ color: '#3a4a32', roughness: 1 }))); RING.rotation.x = -PI / 2; RING.position.set(HC.x, .01, HC.z);
  const PIT = reg(new THREE.Group()); PIT.position.copy(HC);
  { const wm = new THREE.MeshStandardMaterial({ map: strata, roughness: 1, side: THREE.BackSide }); const w = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR * .92, PD, 56, 4, true), wm); w.position.y = -PD / 2; PIT.add(w);
    const b = new THREE.Mesh(new THREE.CircleGeometry(PR, 48), mat('#1e1610', { roughness: 1 })); b.rotation.x = -PI / 2; b.position.y = -PD + .02; PIT.add(b);
    const r = rng(17), dm = [mat('#5a4028', { roughness: 1 }), mat('#4a3420', { roughness: 1 }), mat('#3c4a2c', { roughness: 1 })];
    for (let i = 0; i < 70; i++) { const a = i / 70 * PI * 2 + r() * .05, s = .8 + r() * 1.8; const c = RB(s * 1.6, s * .7, s, dm[i % 3], Math.cos(a) * (PR + .4 + r() * .8), s * .15, Math.sin(a) * (PR + .4 + r() * .8), .25); c.rotation.set(r() * .4, -a, r() * .4); PIT.add(c); }
    for (let i = 0; i < 40; i++) { const a = r() * PI * 2, y = -r() * PD * .9; const c = RB(1 + r() * 2, .6 + r(), 1 + r(), dm[i % 2], Math.cos(a) * (PR - .5), y, Math.sin(a) * (PR - .5), .2); c.rotation.y = -a; PIT.add(c); } }
  // glowing eyes in the dark (the rest of the forest)
  const EYE = []; { const c = canvas(256, 128), g = c.getContext('2d'); g.shadowColor = '#ffe066'; g.shadowBlur = 26; for (const x of [70, 186]) { g.fillStyle = '#fff3a0'; g.beginPath(); g.ellipse(x, 64, 38, 44, 0, 0, 7); g.fill(); } g.shadowBlur = 0; g.fillStyle = '#2a1a06'; for (const x of [74, 190]) { g.beginPath(); g.arc(x, 56, 17, 0, 7); g.fill(); }
    const em = new THREE.MeshBasicMaterial({ map: T(c), transparent: true, depthWrite: false, color: new THREE.Color(1.5, 1.4, 1.0), toneMapped: true });
    const r = rng(23); for (let i = 0; i < 26; i++) { const a = r() * PI * 2, R = 3 + r() * 18; const m = reg(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), em)); m.userData.p = V(HC.x + Math.cos(a) * R, -PD + 3 + r() * 14, HC.z + Math.sin(a) * R); m.userData.t0 = r(); m.userData.s = .7 + r() * .7; EYE.push(m); } }
  function eyes(t, k) { const cp = E.camera.position; EYE.forEach((m, i) => { const o = clamp((k * 1.25 - m.userData.t0 * .9) * 3.5); if (o <= 0) return; m.visible = true; m.position.copy(m.userData.p); m.lookAt(cp);
    const blink = (Math.sin(t * 1.3 + i * 7) > .985) ? .15 : 1; m.scale.set(m.userData.s, m.userData.s * eOut(o) * blink, 1); }); }
  // footprints of the forest (from town to the hole)
  const NP = 30; const FP = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#3b2a1a', { roughness: 1 }), NP * 4)); const FPZ = [];
  { let n = 0; for (let i = 0; i < NP; i++) { const z = 130 + i * 4.8, x = (i % 2 ? 1.5 : -1.5) + Math.sin(i * .4) * 1.2; FPZ.push(z); const add = (dx, dz, w, l, ry) => { _e.set(0, ry, 0); _q.setFromEuler(_e); _m.compose(V(x + dx, .04, z + dz), _q, V(w, .07, l)); FP.setMatrixAt(n++, _m); };
      add(0, 0, 1.6, 1.8, 0); add(-.75, 1.4, .5, 1.6, .5); add(0, 1.7, .5, 1.8, 0); add(.75, 1.4, .5, 1.6, -.5); } }
  // flashlight
  const spot = new THREE.SpotLight('#fff0d0', 0, 90, .32, .55, 1.1); scene.add(spot); scene.add(spot.target);
  const beamM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .95, .75), transparent: true, opacity: .08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = reg(new THREE.Mesh(new THREE.ConeGeometry(1, 1, 24, 1, true), beamM));
  function flashlight(from, to, inten = 260, bop = .07) { spot.intensity = inten; spot.position.copy(from); spot.target.position.copy(to); spot.target.updateMatrixWorld();
    const d = to.clone().sub(from), L = d.length() * .85; beam.visible = bop > 0; beamM.opacity = bop; beam.scale.set(L * .3, L, L * .3); beam.position.copy(from).addScaledVector(d.normalize(), L / 2); beam.quaternion.setFromUnitVectors(V(0, -1, 0), d); }
  const torchPos = () => { boy.updateMatrixWorld(true); return torch.localToWorld(V(0, -1.95, 1.3)); };
  // pit staging: trees at the bottom
  const PITT = [[OAK, -2, 11, 0], [MAP, -12, 4, 0], [BIR, 11, 6, 0], [T4, -8, 15, 0], [T5, 7, 16, 0], [T6, -15, -6, 0], [T7, 14, -5, 0], [T8, -6, -12, 0], [T9, 7, -13, 0]];
  const SPB = V(HC.x + .5, -PD, HC.z - 1.5); // Sprout at the bottom
  function pitTrees(t, o = {}) { PITT.forEach(([TR, x, z], i) => { const P = V(HC.x + x, -PD, HC.z + z); const ry = Math.atan2(HC.x - P.x, (HC.z - 30) - P.z);
    tree(TR, t, P.x, P.y, P.z, ry, { lean: -.32, armsUp: o.reach ? .55 + Math.sin(t * 2 + i) * .08 : .12, face: { eye: o.glow ? 'glow' : 'closed', mouth: o.glow ? (i % 3 ? 'none' : 'o') : 'none', look: [0, -1] }, glow: o.glow ? 1.1 : 0, noBlob: true }); }); }
  const BR = V(HC.x, 0, HC.z - PR - .9); // the boy at the rim

  // ================= env modes =================
  const MODES = {
    autumn: { top: '#4a86d0', mid: '#f0b878', bot: '#ffe2b0', fog: '#ecc890', fd: .0016, hs: '#fff0d8', hg: '#8a6a3a', hi: 1.3, exp: 1.0, sun: 1.7, sc: '#ffd9a0', gr: '#9a8236', win: .3, glow: 0 },
    hills: { top: '#3a5a9a', mid: '#f09a60', bot: '#ffd090', fog: '#e8a878', fd: .0008, hs: '#ffe0c0', hg: '#7a5a3a', hi: 1.2, exp: .95, sun: 1.6, sc: '#ffb070', gr: '#8a7232', win: .8, glow: .3 },
    winter: { top: '#7f98bc', mid: '#c4d2e4', bot: '#eef2f8', fog: '#d6e0ec', fd: .0045, hs: '#eef4ff', hg: '#c8d0dc', hi: 1.35, exp: .98, sun: .9, sc: '#e8f0ff', gr: '#eef3f8', win: 1.0, glow: 0, plaza: '#e6edf6' },
    spring: { top: '#2a86e6', mid: '#7cc4f8', bot: '#e0f4ff', fog: '#cbe8fb', fd: .0012, hs: '#f2fbff', hg: '#7a9a58', hi: 1.35, exp: .97, sun: 1.7, sc: '#fff4d8', gr: '#5f9e40', win: .2, glow: 0 },
    dusk: { top: '#2a3a7a', mid: '#e8805a', bot: '#ffc080', fog: '#c88a70', fd: .0012, hs: '#ffd0b0', hg: '#5a4a40', hi: 1.05, exp: .98, sun: 1.3, sc: '#ffa070', gr: '#6a7a3a', win: 1.5, glow: .35 },
    night: { gr: '#2c3a2a', night: 1 },
  };
  let MODE = 'autumn', PITMODE = false;
  function post() { const P = MODES[MODE]; const u = skyM.uniforms;
    E.ground.visible = !PITMODE; RING.material.color.set(P.gr); E.ground.material.color.set(P.gr); E.plaza.material.color.set(P.plaza || '#ffffff');
    if (P.night) { if (PITMODE) hemi.intensity = .4; moonL.intensity = PITMODE ? .4 : 1.2; moonL.color.set('#9fb4ff'); moonL.position.set(-60, 120, -100); scene.fog.density = PITMODE ? .0026 : scene.fog.density; for (const l of lanterns) l.intensity = PITMODE ? 0 : l.intensity; return; }
    u.top.value.set(P.top); u.mid.value.set(P.mid); u.bot.value.set(P.bot); u.stars.value = 0; scene.fog.color.set(P.fog); scene.fog.density = P.fd;
    hemi.color.set(P.hs); hemi.groundColor.set(P.hg); hemi.intensity = P.hi; renderer.toneMappingExposure = P.exp; for (const l of lanterns) l.intensity = 0;
    moonL.intensity = P.sun; moonL.color.set(P.sc); moonL.position.set(60, 90, 120); moon.material.opacity = moonCore.material.opacity = 0;
    scene.userData.winMat.emissiveIntensity = P.win; sunGlow.material.opacity = P.glow; sunGlow.position.set(40, 60, 1100); }
  const DAYK = (i = 1.3, c = '#fff0d8') => KC(i, c);
  const RIMW = (i = 2.0, to = V(0, 5, 0)) => rim(V(30, 40, 90), to, i, '#ffd8a0');
  const RIMN = (i = 2.2, to = V(0, 0, 290)) => rim(V(-40, 60, 200), to, i, '#9fb8ff');

  // ================= HUD =================
  function tag(str, a, y = .13, col = '#ffffff', size = 120, x = .5, rot = -.05) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W * x, H * y); hg.scale(z * s, z * s); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  const proj = (v) => { const p = v.clone().project(E.camera); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; };
  const tagAt = (str, v, a, col = '#ffe14a', size = 80, rot = 0) => () => { if (a <= 0) return; const [x, y] = proj(v); tag(str, a, y / H, col, size, x / W, rot)(); };
  function badge(a) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4)); hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .82); hg.scale(z * s, z * s); hg.rotate(-.04); hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-290, -66, 580, 132, 30); hg.fill(); hg.stroke(); hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('PART 2 SOON', 0, 6); hg.restore(); hg.textAlign = 'left'; }; }

  // ================= captions =================
  const CAPS = [
    [0, 2.3, 'IN THIS TOWN, THE *TREES* WALK *SOUTH*...'], [2.4, 4.2, '...FOR THE *WINTER*.'], [4.3, 6.2, 'EVERY FALL, THEY PULL UP THEIR *ROOTS*...'], [6.3, 7.9, '...AND *LEAVE*. ALL OF THEM.'],
    [8.0, 9.2, 'WELL... *ALMOST* ALL.'], [9.25, 11.45, 'PINE TREES NEVER GO. *SHOW-OFFS*.'], [11.5, 13.85, "GRANDPA'S APPLE TREE ALWAYS SAYS *BYE*."], [13.9, 15.25, '*EVERY*. *SINGLE*. *YEAR*.'],
    [15.3, 17.0, 'THIS IS MY BEST FRIEND, *SPROUT*.'], [17.1, 18.7, 'IT WAS HIS *FIRST* TRIP SOUTH.'], [18.8, 20.2, 'HE WAS *SCARED*.'], [20.3, 22.4, 'I SAID, "JUST FOLLOW THE *BIG ONES*."'],
    [22.5, 24.4, 'HE WAVED GOODBYE... AND *TRIPPED*.'], [24.5, 26.0, 'THEN *WINTER* CAME.'], [26.1, 27.5, 'THEN *SPRING*.'], [27.6, 29.1, 'THE *BIRDS* CAME BACK.'],
    [29.2, 30.8, "THE TREES *DIDN'T*."], [30.9, 32.8, 'THE BIRDS HAD TO NEST ON *GRANDPA*.'], [32.9, 34.6, 'SO I FOLLOWED THE *FOOTPRINTS*.'], [34.7, 36.2, 'FOR *THREE DAYS*.'],
    [36.3, 38.2, 'THEN THE FOOTPRINTS JUST... *STOPPED*.'], [38.3, 40.2, 'AT THE EDGE OF A *GIANT HOLE*.'], [40.3, 42.0, 'IT WAS *DARK*. AND *QUIET*.'], [42.1, 43.6, 'THEN A *TINY* VOICE SAID...'],
    [43.7, 45.2, '*"HELP?"*'], [45.3, 47.2, '*SPROUT!* I FOUND HIM!'], [47.3, 49.0, 'THEN THE DARK *OPENED ITS EYES*.'], [49.1, 51.2, 'THE WHOLE *FOREST* WAS DOWN THERE.'],
    [51.3, 53.8, "AND THEY COULDN'T *GET OUT*."],
  ];
  const DURATION = 54.6;
  const B = CAPS.map(c => c[0]);
  const SEGMENTS = [0, 1.2, ...B.slice(1), DURATION];

  function frame(t) {
    for (const o of mine) o.visible = false; lfN = 0; clN = 0; LF.visible = CL.visible = true; MODE = 'autumn'; PITMODE = false; spot.intensity = 0;
    E.gold.intensity = 0; E.fx.intensity = 0;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .55, env = 0;
    const seg = B.findLastIndex(b => t >= b); const lt = t - B[seg];
    const pitScene = () => { MODE = 'night'; PITMODE = true; RING.visible = PIT.visible = true; };
    if (seg === 0 && t < 1.2) { // A1a FRAME 0: a giant oak STOMPS right next to us, leaves exploding
      const k = eIn(lin(0, .42, lt)); const hit = lt > .42; const ik = hit ? Math.exp(-(lt - .42) * 5) : 0;
      tree(OAK, t, -.5, 0, -1.5, .12, { legR: -1.15 * (1 - k), legL: .25 * (1 - k), lean: .12 - .1 * k, armsUp: .55 - .3 * k, hop: (1 - k) * .4, face: { eye: hit ? 'squeeze' : 'shock', mouth: 'shout', brow: 'up' } });
      tree(MAP, t, -13, 0, -16, .4, { walk: t * 2.6, face: { eye: 'happy', mouth: 'grin' } });
      leafFall(t, V(-1, 4, -2), 10, 18, 120); if (hit) { leafBurst(t, .42, V(1.2, 1, 3.2), 10, 9, 110, 1.2, 150); clods(t, .42, V(1.2, .2, 3.4), 7, 6, .5, 40); dust.visible = true; dust.material.opacity = .5 * ik; updParticles(dust, s => { const a = s[0] * 6.283, r = 7 * (.2 + s[1]) * eOut(lt - .42); return [1.2 + Math.cos(a) * r, .5 + s[2] * 2.4, 3.2 + Math.sin(a) * r * .6]; }); }
      cam(V(3.2, 1.5, 15.5), V(-.4, 10.2, -1), mix(64, 56, eOut(lin(0, 1.1, lt)))); shk = .1 + .5 * ik; flash = .12 * ik; DAYK(1.5); RIMW(2.4, V(0, 8, 0)); bloomS = .5;
      extra = tag('STOMP!', lin(.4, .52, lt), .1, '#ffffff', 150, .5, -.07);
    } else if (seg === 0) { // A1b flash-forward: the boy at the edge of the giant hole; hundreds of eyes open in the dark below
      const q = t - 1.2; pitScene(); pitTrees(t, { glow: 1 }); eyes(t, .55 + q * .8);
      stand(boy, BR.x, 0, BR.z, 0, { expr: 'shock', pitch: .55 }, { arms: [null, [-1.25, 0, -.1]] }); torch.visible = true; pack.visible = true;
      sprout(t, SPB.x, SPB.y, SPB.z, PI, { face: { eye: 'shock', mouth: 'o', look: [0, -1] }, armsUp: .8, glow: .5, noBlob: true });
      flashlight(torchPos(), SPB.clone().add(V(0, 1, 0)), 320, .06);
      cam(V(6.5, 4.5 - q * .5, BR.z + 1.5), V(-.5, -30, HC.z + 3), 54); KC(.5, '#cfdcff', 4, 2); RIMN(2.0, V(0, -10, 300)); flash = .55 * Math.exp(-q * 9); shk = .03; bloomS = .7;
      extra = tag('THIS YEAR...', lin(.12, .27, q), .1, '#ffe14a', 84, .5, -.03);
    } else if (seg === 1) { // A2 wide: the forest walks through town, people wave goodbye
      const sp = 2.3; const W0 = [[OAK, -11, -30, 0], [BIR, -3, -40, .5], [T4, 6, -32, 1.1], [T7, 14, -44, 1.9], [MAP, -1, -16, 2.6]];
      W0.forEach(([TR, x, z, ph], i) => tree(TR, t, x, 0, z + (t * sp) % 60 - 6 + i * 2, 0, { walk: t * 3.2 + ph * 2, face: { eye: i % 2 ? 'happy' : 'open', mouth: 'grin', look: [.4, 0] } }));
      crowdWave(t); pine(PIN[0], -24, -20, .5, { eye: 'smug', mouth: 'smirk' });
      leafFall(t, V(0, 0, -8), 22, 20, 220);
      cam(V(-2 + (t - 2.4) * .8, 7.5, 33), V(0, 7.6, -8), 56); DAYK(1.3); RIMW(2.2, V(0, 8, -10)); bloomS = .55;
    } else if (seg === 2) { // A3 every fall they pull up their roots... POP
      const pull = eIn(lin(.15, .85, lt)); const popd = lt > .85; const k2 = popd ? eOut(lin(.85, 1.3, lt)) : 0;
      tree(MAP, t, 4.5, 0, -4, -.35, { legR: popd ? -.9 * k2 + .2 : -.08 * pull, hop: popd ? Math.sin(k2 * PI) * .9 : -.15 * pull + Math.sin(t * 40) * .05 * pull, lean: -.12 * pull + (popd ? .1 : 0), armsUp: .25 + .5 * pull, roll: Math.sin(t * 30) * .02 * pull, face: { eye: popd ? 'happy' : 'squeeze', mouth: popd ? 'grin' : 'wavy', brow: popd ? null : 'angry', sweat: !popd } });
      tree(BIR, t, -9, 0, -14, .3, { walk: t * 2.8, face: { eye: 'open', mouth: 'smile', look: [.6, 0] } });
      if (popd) { clods(t, .85, V(5.3, .3, -2.8), 8, 9, .55, 60); leafBurst(t, .85, V(4, 12, -3), 8, 4, 60, 1, 200); }
      leafFall(t, V(4, 2, -4), 9, 16, 60, 1, 300);
      cam(V(9.8 - lt * .2, 3.2, 10.5), V(4.2, 6.6, -4), 56); DAYK(1.4); RIMW(2.2, V(4, 6, -4)); shk = popd ? .25 * Math.exp(-(lt - .85) * 6) : .015 * pull;
      extra = tagAt('POP!', V(6.5, 2.2, -2.5), lin(.85, .97, lt) * (1 - lin(1.6, 1.85, lt)), '#ffffff', 110, -.1);
    } else if (seg === 3) { // A4 ...and leave. All of them. (a long line over the hills, at sunset)
      MODE = 'hills'; const LN = [OAK, MAP, BIR, T4, T5, T6, T7, T8, T9];
      LN.forEach((TR, i) => { const z = 122 + i * 10 + (t - 6.3) * 3, x = -34 + i * 8.5 + Math.sin(i * 1.7) * 3; tree(TR, t, x, 0, z, PI * .02, { walk: t * 3 + i * 1.3, s: 1.25 }); });
      leafFall(t, V(0, 0, 80), 30, 24, 120);
      cam(V(-4, 29 - (t - 6.3) * .4, 40), V(2, 4, 150), 44); keyFrom(0, 10, -20, 1.4, '#ffb070'); rim(V(0, 40, 400), V(0, 8, 170), 3.2, '#ffb070'); bloomS = .7;
    } else if (seg === 4) { // A5 well... almost all: the pine trees stay
      PIN.forEach((P, i) => pine(P, [-9, -.5, 8][i], [-12, -16.5, -12.5][i], [.35, 0, -.35][i], { eye: i === 1 ? 'shades' : 'smug', mouth: 'smirk', brow: i === 1 ? null : 'smug', look: [i === 0 ? 1 : -1, 0] }, t));
      tree(T5, t, 16 - (t - 8) * 2.5, 0, -2, -PI / 2, { walk: t * 3, face: { eye: 'sad', mouth: 'frown', brow: 'sad' } });
      leafFall(t, V(0, 0, -8), 16, 18, 80);
      cam(V(-.5 + lt * .3, 6.0, 15), V(-.5, 6.6, -13), 50); DAYK(1.3); RIMW(2.2, V(0, 7, -14));
    } else if (seg === 5) { // A6 pine trees never go. show-offs. (close on the cool pine)
      pine(PIN[1], -.5, -16.5, 0, { eye: 'shades', mouth: lt > .7 ? 'grin' : 'smirk' }, t); pine(PIN[0], -9, -12, .35, { eye: 'smug', mouth: 'smirk', brow: 'smug', look: [1, 0] }, t);
      leafFall(t, V(-.5, 4, -10), 5, 12, 26);
      cam(V(-.3 + lt * .15, 7.9, -2.5 - lt * .5), V(-.5, 7.6, -16.5), 50); DAYK(1.4); RIMW(2.2, V(0, 8, -16));
      extra = both(tag('EVERGREEN', lin(.2, .35, lt), .12, '#7cff9a', 96, .5, -.05));
    } else if (seg === 6) { // A7 Grandpa's apple tree always says bye
      const bend = eIO(lin(.1, .9, lt)) * (1 - eIO(lin(1.5, 1.9, lt)));
      tree(APL, t, 13.5, 0, 3, -.75, { lean: .38 * bend, aR: [-1.2 * bend, 0, .4], face: { eye: 'happy', mouth: 'smile', blush: 1 } });
      stand(gpa, 8.2, 0, 8.5, 2.2, { expr: 'happy', wave: t * 8, pitch: -.3 });
      tree(T6, t, -14, 0, -18, .3, { walk: t * 3, face: { eye: 'open', mouth: 'smile' } });
      leafFall(t, V(10, 2, 3), 10, 14, 50);
      cam(V(-1, 4.8, 21), V(10.5, 6.2, 4), 52); DAYK(1.4); RIMW(2.2, V(10, 6, 4));
    } else if (seg === 7) { // A8 BONK. every. single. year.
      const fall = eIn(lin(.15, .55, lt)); const hit = lt > .55; const hk = hit ? Math.exp(-(lt - .55) * 6) : 0;
      stand(gpa, 8.2, 0, 8.5, 2.2, { expr: hit ? 'brace' : 'smile', pitch: hit ? .25 * hk : -.1 });
      const hp = gpa.userData.head.localToWorld(V(0, 1.9, .1)); const ap = hit ? hp.clone().add(V(-.9 * eOut(lin(.55, 1.2, lt)), Math.sin(lin(.55, 1.2, lt) * PI) * 1.6 - lin(1.2, 1.5, lt) * 6, .8 * lin(.55, 1.2, lt))) : hp.clone().add(V(0, (1 - fall) * 7, 0));
      apple.visible = true; apple.position.copy(ap); apple.rotation.set(t * 3, t * 2, 0);
      fshot(gpa, { yaw: .45, dist: 7.0, dy: -.8, look: -.3, fov: 46 }); DAYK(1.5); RIMW(2.2, V(8, 5, 8)); shk = .12 * hk;
      extra = both(tagAt('BONK!', hp.clone().add(V(-1, 1.2, 0)), lin(.55, .67, lt), '#ffffff', 110, -.12), tagAt('x50', hp.clone().add(V(1.6, -.2, 0)), lin(.9, 1.0, lt), '#ffe14a', 70, .1));
    } else if (seg === 8) { // B1 my best friend, Sprout
      stand(boy, -1.7, 0, 8, .2, { expr: 'happy' }, { arms: [null, [-.4, 0, -.55]] });
      sprout(t, 1.4, 0, 8.6, -.25, { wave: t * 9, face: { eye: lt > 1.2 ? 'happy' : 'open', mouth: 'grin' } });
      tree(T7, t, -9, 0, -10, .2, { walk: t * 3, face: { eye: 'open', mouth: 'smile' } }); tree(T8, t, 8, 0, -16, 0, { walk: t * 3 + 2, face: { eye: 'happy', mouth: 'smile' } });
      leafFall(t, V(0, 0, 4), 10, 12, 60);
      cam(V(.4, 3.0, 20 - lt * .4), V(-.1, 2.7, 8), 40); DAYK(1.5); RIMW(2.2, V(0, 3, 8));
      extra = tagAt('♥', V(2.6, 4.6, 8.6), lin(.9, 1.05, lt), '#ff5a7a', 90, .1);
    } else if (seg === 9) { // B2 his first trip south (with a tiny bindle)
      sprout(t, 1.4, 0, 8.6, .45, { bindle: 1, face: { eye: 'open', mouth: 'o', look: [-.8, -.8], brow: 'up' } });
      tree(OAK, t, -3 + (t - 17) * 2.2, 0, -4, PI / 2, { walk: t * 3, face: { eye: 'happy', mouth: 'smile' } }); tree(T4, t, -15 + (t - 17) * 2.2, 0, -12, PI / 2, { walk: t * 3 + 1, face: { eye: 'open', mouth: 'smile' } });
      leafFall(t, V(0, 0, 0), 12, 16, 60);
      cam(V(4.0, 1.8, 17.5), V(.6, 5.6, 4), 54); DAYK(1.5); RIMW(2.2, V(1, 3, 8));
    } else if (seg === 10) { // B3 he was scared (shaking; a leaf falls off)
      const off = lt > .55; sprout(t, 1.4, 0, 8.6, -.1, { shake: 1, bindle: 1, nLeaves: off ? 2 : 3, face: { eye: off ? 'shock' : 'open', mouth: 'wavy', sweat: 1, brow: 'sad', look: off ? [.4, .9] : [0, 0] } });
      if (off) { const k = lin(.55, 1.4, lt); SPL.visible = true; SPL.position.set(1.4 + .5 + Math.sin(k * 6) * .4, 3.9 - k * 3.4, 8.8 + k * .5); SPL.rotation.set(k * 2, k * 4, Math.sin(k * 8)); }
      const F = spFace(); cam(F.clone().add(V(.3, .1, 3.4)), F.clone().add(V(0, -.05, 0)), 46); DAYK(1.5); RIMW(2.0, F);
      extra = tagAt('*shiver*', F.clone().add(V(-1.0, 1.6, 0)), lin(.1, .2, lt), '#ffffff', 56, -.08);
    } else if (seg === 11) { // B4 "just follow the big ones" (the boy kneels, points)
      kneel(boy, -.6, 9.2, .55, { expr: lt > .9 ? 'smile' : 'determined', pitch: -.05 }, { arms: [null, [-1.9, 0, -.35]] });
      sprout(t, 1.6, 0, 9.6, -1.0, { bindle: 1, face: { eye: 'open', mouth: 'o', look: [.5, -.7] } });
      tree(T9, t, 6 - (t - 20.3) * .8, 0, -14, PI * .8, { walk: t * 3, face: { eye: 'happy', mouth: 'smile' } });
      fshot(boy, { yaw: -.55, dist: 6.2, dy: -.4, look: -.5, fov: 46 }); DAYK(1.5); RIMW(2.2, V(0, 3, 9));
      leafFall(t, V(-1, 0, 6), 8, 10, 30);
    } else if (seg === 12) { // B5 he waved goodbye... and tripped (the big oak scoops him up)
      const OP = V(4.5 - Math.max(0, lt - 1.6) * 1.5, 0, -3.5); const bend = eIO(lin(.95, 1.35, lt)) * (1 - eIO(lin(1.45, 1.85, lt)));
      tree(OAK, t, OP.x, 0, OP.z, .55, { lean: .55 * bend, aR: [-.5 - 1.15 * bend, 0, .35], face: { eye: 'happy', mouth: 'smile' } });
      const hand = handPos(OAK, 1);
      const trip = lin(.62, .9, lt); const held = lt > 1.4;
      if (!held) sprout(t, 2.0 + Math.min(lt, .62) * 1.5, 0, 6.5 - Math.min(lt, .62) * 1.4, lt < .62 ? PI * .1 : -.6, { walk: lt < .62 ? t * 9 : undefined, wave: lt < .62 ? t * 12 : undefined, bindle: 1, pitch: trip * 1.35, face: { eye: lt < .62 ? 'happy' : (lt < .9 ? 'shock' : 'dizzy'), mouth: lt < .62 ? 'grin' : 'o' } });
      else { const k = eOut(lin(1.4, 1.7, lt)), g0 = V(2.93, 0, 5.63); sprout(t, mix(g0.x, hand.x, k), mix(g0.y, hand.y + .6, k), mix(g0.z, hand.z, k), .2, { bindle: 1, pitch: 1.35 * (1 - k), face: { eye: k < 1 ? 'shock' : 'happy', mouth: 'grin' }, wave: k >= 1 ? t * 10 : undefined, noBlob: true }); }
      stand(boy, -7.5, 0, 5.5, .9, { expr: lt > .9 && lt < 1.4 ? 'worried' : 'happy', wave: t * 8 });
      leafFall(t, V(2, 0, 2), 12, 18, 60); if (lt > .9) leafBurst(t, .9, V(3, 1, 5.6), 3, 3, 14, .7, 340);
      cam(V(-1.5, 4.6, 21), V(2.4, 5.2, 3), 48); DAYK(1.4); RIMW(2.2, V(2, 4, 3));
      extra = tagAt('BONK', V(3.5, 1.6, 5.8), lin(.9, 1.0, lt) * (1 - lin(1.3, 1.4, lt)), '#ffffff', 80, -.1);
    } else if (seg === 13) { // C1 then winter came (empty holes in the snow)
      MODE = 'winter'; holes(1); stand(boy, 1.4, 0, 9.5, -.35, { expr: 'worried', pitch: .3 }); scarf.visible = scarfE.visible = true;
      pine(PIN[1], -14, -20, .4, { eye: 'shades', mouth: 'wavy', brow: null }, t); pine(PIN[0], 12, -22, -.3, { eye: 'closed', mouth: 'wavy', brow: 'sad' }, t);
      snow.visible = true; snow.material.opacity = .9; updParticles(snow, s => [(s[0] - .5) * 40, 18 - ((t * (1.6 + s[1]) + s[2] * 18) % 18), (s[3] - .5) * 30 - 6]);
      LF.visible = false;
      cam(V(4.5 - lt * .3, 5.0, 19), V(.5, 3.6, 2), 50); DAYK(1.2, '#eef4ff'); rim(V(-30, 40, -60), V(0, 3, 6), 1.8, '#cfe0ff');
      extra = tag('WINTER', lin(.1, .25, lt), .11, '#bfe6ff', 100, .5, -.04);
    } else if (seg === 14) { // C2 then spring!
      MODE = 'spring'; holes(1); FL.visible = true; const run = eOut(lin(0, 1.4, lt));
      stand(boy, .6, 0, 2 + run * 8, -.05, { expr: 'laugh', walk: t * 11, walkAmp: .9, armsUp: .6, pitch: -.2 });
      pine(PIN[1], -14, -20, .4, { eye: 'shades', mouth: 'smirk' }, t);
      cam(V(-1.2, 2.2, 19 - lt * .3), V(.4, 5.4, 4), 52); DAYK(1.5); rim(V(40, 50, -60), V(0, 4, 6), 2.2, '#fff2c8');
      extra = tag('SPRING!', lin(.15, .3, lt), .11, '#a8ff7a', 110, .5, -.05);
    } else if (seg === 15) { // C3 the birds came back
      MODE = 'spring'; holes(1); FL.visible = true;
      BIRDS.forEach((Bd, i) => { const k = eOut(clamp((lt + i * .08) / 1.3)); const a = i / 8 * PI * 2; const from = V(-30 + i * 7, 32 + i * 2, -40), to = V(Math.cos(a) * 6, 9 + Math.sin(i * 2) * 3, -2 + Math.sin(a) * 4);
        bird(Bd, t, mix(from.x, to.x, k), mix(from.y, to.y, k), mix(from.z, to.z, k), .6 + i * .2, { fly: 1, s: 1.3 }); });
      stand(boy, 1, 0, 9, 0, { expr: 'laugh', armsUp: .85, pitch: -.45 });
      cam(V(3.4, 1.9, 17), V(.5, 9.5, -1), 60); DAYK(1.4); rim(V(40, 50, -60), V(0, 6, 0), 2.2, '#fff2c8');
      extra = tagAt('TWEET!', V(-3, 13, -2), lin(.7, .82, lt), '#ffffff', 70, -.1);
    } else if (seg === 16) { // C4 the trees didn't (the boy alone among the empty holes)
      MODE = 'spring'; holes(1); FL.visible = true; stand(boy, 0, 0, 3, PI + .2, { expr: 'worried', pitch: -.15 });
      BIRDS.slice(0, 3).forEach((Bd, i) => bird(Bd, t, [-6, 6, 10][i], 0, [-2, -8, 1][i], i * 2, {}));
      cam(V(2 + lt * .3, 11 - lt * .8, 26 - lt * 1.2), V(0, 1.5, -2), 54); DAYK(1.2); rim(V(40, 50, -60), V(0, 3, 0), 1.8, '#fff2c8');
    } else if (seg === 17) { // C5 the birds had to nest on Grandpa
      MODE = 'spring'; stand(gpa, 4, 0, 6, -.35, { expr: 'neutral', pitch: -.05 }); nests.visible = true;
      gpa.updateMatrixWorld(true); [[0, .55, 0], [.15, 1.17, 0], [0, 1.79, 0]].forEach(([x, y, z], i) => { const p = gpa.userData.head.localToWorld(V(x, 1.62 + y - .25, z)); bird(BIRDS[i], t, p.x, p.y + Math.abs(Math.sin(t * 7 + i)) * .1, p.z, -.35 + Math.sin(t * 2 + i) * .4, { s: .8 }); });
      const cp = gpa.userData.head.localToWorld(V(0, 1.4, 0)); fshot(gpa, { yaw: .2, dist: 10.0, dy: -.5, look: -1.0, fov: 50 }); DAYK(1.5); rim(V(40, 50, -60), cp, 2.0, '#fff2c8');
      extra = both(tagAt('TWEET', cp.clone().add(V(-2.4, 2.4, 0)), lin(.4, .5, lt), '#ffffff', 64, -.1), tagAt('...', cp.clone().add(V(2.2, -1.5, 0)), lin(1.1, 1.2, lt), '#ffffff', 80, 0));
    } else if (seg === 18) { // D1 so I followed the footprints (golden hour)
      MODE = 'dusk'; PITMODE = true; RING.visible = true; FP.visible = true; const bz = 150 + lt * 2.2;
      stand(boy, .3, 0, bz, .1, { expr: 'determined', walk: t * 7, walkAmp: .6 }); pack.visible = true;
      cam(V(1.2, 4.8, bz - 8.5), V(.2, 1.6, bz + 10), 52); KC(1.2, '#ffd0a0', 3, 2); rim(V(0, 20, 600), V(0, 3, bz), 2.6, '#ffa070'); bloomS = .7;
    } else if (seg === 19) { // D2 for three days (day 1 / day 2 / day 3)
      PITMODE = true; RING.visible = true; FP.visible = true; pack.visible = true; const sub = Math.min(2, Math.floor(lt / .5)); const q = lt - sub * .5;
      const bz = [185, 225, 258][sub] + q * 2; MODE = ['spring', 'dusk', 'night'][sub];
      stand(boy, -.6, 0, bz, -1.2 + sub * .2, { expr: ['determined', 'worried', 'worried'][sub], walk: t * (7 - sub * 1.5), walkAmp: .6 - sub * .1, pitch: sub * .12 }); torch.visible = sub === 2;
      if (sub === 2) flashlight(torchPos(), V(-.6 + 8, 0, bz + 6), 120, 0);
      cam(V(12 - sub, 3.2 + sub * .3, bz + 5), V(-.6, 3.0, bz), 48); if (sub === 2) { KC(.9, '#cfdcff', 3, 2); RIMN(2.0, V(0, 3, bz)); } else { KC(1.3, sub ? '#ffd0a0' : '#fff0d8', 3, 2); rim(V(0, 30, 600), V(0, 3, bz), 2.4, sub ? '#ffa070' : '#fff2c8'); }
      extra = tag(['DAY 1', 'DAY 2', 'DAY 3'][sub], lin(0, .08, q), .12, sub === 2 ? '#bfd4ff' : '#ffe14a', 120, .5, -.05);
    } else if (seg === 20) { // D3 then the footprints just... stopped (night; last print at the edge)
      pitScene(); FP.visible = true; pack.visible = true; torch.visible = true; const walk = lt < 1.0; const bz = 264 + eOut(lin(0, 1.1, lt)) * 9.5;
      stand(boy, .6, 0, bz, 0, { expr: lt > 1.1 ? 'shock' : 'worried', walk: walk ? t * 6 : 0, walkAmp: walk ? .5 : 0, pitch: lt > 1.1 ? .45 : .2 }, { arms: [null, [-.9, 0, -.1]] });
      flashlight(torchPos(), V(0, 0, bz + 7), 160, .04);
      cam(V(10, 2.6, 263), V(0, 2.2, 272), 50); KC(1.0, '#cfdcff', 3, -2); RIMN(2.4, V(0, 3, bz));
    } else if (seg === 21) { // D4 at the edge of a GIANT HOLE (crane up reveal)
      pitScene(); FP.visible = true; pack.visible = true; torch.visible = true; const k = eIO(lin(0, 1.8, lt));
      stand(boy, BR.x, 0, BR.z, 0, { expr: 'shock', pitch: .55 }, { arms: [null, [-1.0, 0, -.1]] }); flashlight(torchPos(), V(0, -PD, HC.z), 260, .05);
      cam(V(1.5 + k * 2, mix(3.4, 40, k), mix(BR.z - 7, BR.z - 22, k)), V(0, mix(-2, -20, k), mix(BR.z + 10, HC.z + 2, k)), mix(50, 56, k)); KC(1.0, '#cfdcff', 3, -2); RIMN(2.2, V(0, 0, HC.z)); bloomS = .6;
      extra = tag('?!', lin(1.2, 1.35, lt), .14, '#ffffff', 140, .5, -.06);
    } else if (seg === 22) { // D5 it was dark. and quiet. (flashlight sweeps the pit)
      pitScene(); pack.visible = true; torch.visible = true; const sw = Math.sin(lt * 1.6) * 9;
      stand(boy, BR.x, 0, BR.z, sw * .03, { expr: 'worried', pitch: .5 }, { arms: [null, [-1.05, 0, -.1]] });
      flashlight(torchPos(), V(sw, -PD, HC.z + 4), 300, .06);
      cam(V(5, 11, BR.z - 9), V(0, -20, HC.z - 2), 54); KC(1.1, '#cfdcff', 3, 2); RIMN(2.4, V(0, 2, BR.z));
    } else if (seg === 23) { // D6 then a tiny voice said...
      pitScene(); pack.visible = true; torch.visible = true;
      stand(boy, BR.x, 0, BR.z, 0, { expr: 'shock', pitch: .3, roll: -.18 }, { arms: [null, [-1.05, 0, -.1]] }); flashlight(torchPos(), V(0, -PD, HC.z), 300, 0);
      fshot(boy, { yaw: .25, dist: 4.4 - lt * .3, dy: -.6, look: -.5, fov: 44 }); KC(1.3, '#dfe6ff', -1, 1.5); RIMN(2.6, facePos(boy));
      extra = tag('?', lin(.6, .75, lt), .2, '#ffffff', 120, .72, .1);
    } else if (seg === 24) { // D7 "...help?" Sprout at the bottom in the flashlight circle
      pitScene(); const sn = Math.sin(t * 3) > .9;
      sprout(t, SPB.x, SPB.y, SPB.z, PI, { pitch: -.15, nLeaves: 2, face: { eye: sn ? 'closed' : 'open', mouth: lt > .1 && lt < .9 ? 'o' : 'wavy', look: [0, -1], tear: 1, brow: 'sad' }, armsUp: .15, wave: lt > .9 ? t * 6 : undefined, noBlob: true });
      stand(boy, BR.x, 0, BR.z, 0, { expr: 'shock', pitch: .55 }); torch.visible = true; pack.visible = true; flashlight(torchPos(), SPB.clone(), 420, .05);
      cam(V(.5, -19 + lt * .6, HC.z - 6.5), V(.5, -28.2, SPB.z), 46); KC(.6, '#cfdcff', 3, 2); rim(V(0, 40, 240), SPB, 1.6, '#fff0d0');
    } else if (seg === 25) { // D8 SPROUT! I found him! (from the pit, looking up at the boy and the moon)
      pitScene(); pack.visible = true; torch.visible = true;
      stand(boy, BR.x, 0, BR.z, 0, { expr: lt < .9 ? 'shout' : 'laugh', pitch: .7, armsUp: 0 }, { arms: [[-2.6 + Math.sin(t * 14) * .2, 0, .3], [-1.3, 0, -.1]] });
      flashlight(torchPos(), V(0, -PD, HC.z), 260, 0);
      cam(V(.3, -5, BR.z + 6.5), V(0, 3.6, BR.z - 1), 54); KC(1.5, '#fff0d0', -3, 1); rim(V(0, 60, -200), V(0, 4, BR.z), 2.6, '#9fb8ff');
    } else if (seg === 26) { // D9 then the dark OPENED ITS EYES
      pitScene(); pitTrees(t, { glow: lt > .35 }); eyes(t, lin(.2, 1.4, lt));
      sprout(t, SPB.x, SPB.y, SPB.z, PI, { pitch: -.15, nLeaves: 2, face: { eye: 'shock', mouth: 'o', look: [0, -1] }, noBlob: true });
      stand(boy, BR.x, 0, BR.z, 0, { expr: 'shock', pitch: .55 }); torch.visible = true; pack.visible = true; flashlight(torchPos(), SPB.clone(), 300, .04);
      cam(V(-6, 13 - lt * .8, BR.z - 5), V(.2, -26, HC.z + 2), 56); KC(.45, '#cfdcff', 3, 2); RIMN(1.0); shk = lt > .35 ? .03 + .1 * Math.exp(-(lt - .35) * 4) : 0; bloomS = .7;
    } else if (seg === 27) { // D10 the whole forest was down there
      pitScene(); pitTrees(t, { glow: 1, reach: 1 }); eyes(t, 1);
      sprout(t, SPB.x, SPB.y, SPB.z, PI, { pitch: -.1, nLeaves: 2, face: { eye: 'open', mouth: 'smile', look: [0, -1] }, armsUp: .7, glow: .3, noBlob: true });
      cam(V(-6 + lt * 1.2, -5 + lt * .4, HC.z - 19), V(0, -18, HC.z + 6), 60); KC(.6, '#cfdcff', 3, 2); RIMN(1.4, V(0, -15, HC.z)); bloomS = .7;
      E.gold.intensity = 20; E.gold.position.set(0, -12, HC.z - 6);
    } else { // D11 and they couldn't get out (from the bottom: branches reaching for the rim, the boy tiny against the moon) + PART 2 SOON
      pitScene(); pitTrees(t, { glow: 1, reach: 1 }); eyes(t, 1);
      sprout(t, SPB.x, SPB.y, SPB.z, PI, { pitch: -.2, nLeaves: 2, face: { eye: 'open', mouth: 'o', look: [0, -1] }, armsUp: .9, glow: .3, noBlob: true });
      stand(boy, BR.x, 0, BR.z, 0, { expr: 'shock', pitch: .55 }); torch.visible = true; pack.visible = true; flashlight(torchPos(), SPB.clone(), 300, .05);
      cam(V(2.5, -27 + lt * .3, HC.z + 9), V(.5, 4, BR.z - 4), 66); KC(.6, '#cfdcff', 3, 2); RIMN(1.6, V(0, -10, HC.z)); bloomS = .7;
      E.gold.intensity = 16; E.gold.position.set(0, -20, HC.z + 2);
      extra = badge(lin(52.3, 52.6, t)); fade = sm(54.25, 54.6, t) * .6;
    }
    LF.count = lfN; LF.instanceMatrix.needsUpdate = true; LF.visible = LF.visible && lfN > 0;
    CL.count = clN; CL.instanceMatrix.needsUpdate = true; CL.visible = clN > 0;
    return { env, flash, fade, extra, shk, bloomS, post };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
