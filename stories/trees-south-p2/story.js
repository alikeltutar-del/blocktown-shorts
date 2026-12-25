// Story: In This Town, the Trees Walk South for the Winter (Part 2/2, final)
// The forest is stuck in a giant hole: on the way home the ground gave way, and trees can't climb (roots have no knees: TIMBER).
// The boy runs home all night; the whole town comes with ropes (the pine trees say "NO."); Grandpa's birds fly the ropes down;
// tug-of-war, trees are HEAVY, everybody faceplants. The Old Oak's idea: trees can't climb, but they can LIFT: a tower of trees
// (4-3-2), one tree too short. Every tree is in it except Sprout. "Just follow the big ones": he climbs the big ones, grabs the
// boy's hand, the town pulls, the forest stands on its tippy-toes, one tree grabs the edge, pulls the next, and the next.
// Parade home with Sprout on the Old Oak's head; now every fall the town walks them halfway; the pines still stay; BONK x51.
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
  const HC = V(0, 0, 300), PR = 24;
  // ---- chain geometry (part 2): the boy lies at the rim -> Sprout -> two top trees -> 3 rows of trees -> the pit floor ----
  const SC = .95, STEP = 19.6 * SC, BZ = 272.6;
  const SPUP = { aL: [0, 0, -3.4], aR: [0, 0, 3.4] };
  function boyProne(p = {}, o = {}) { stand(boy, o.x || 0, .75 + (o.dy || 0), o.z ?? BZ, o.ry || 0, { expr: 'determined', pitch: -.5, ...p }, { pitch: PI / 2 - (o.dip || 0), arms: [[-1.25, 0, .7], [-1.57 + (o.pull || 0), 0, 0]], ...o }); }
  boyProne(); const HND = bu.armR.localToWorld(V(0, -1.9, 0));
  sprout(0, 0, 0, 0, 0, { ...SPUP }); const spTip = su.arms[1].localToWorld(V(.12, -1.05, 0));
  const SPF = V(HND.x, HND.y - .3 - spTip.y, HND.z - spTip.z); // Sprout's feet in the chain (standing on the top tree's crown)
  const Y3 = SPF.y - STEP, Y2 = Y3 - STEP, Y1 = Y3 - 2 * STEP, PD = -Y1;
  const Z3 = SPF.z + .5, Z2 = Z3 + 2.6, Z1 = Z3 + 5.2, X9 = SPF.x;
  const ROW1 = [[T4, -13], [T6, -6.5], [OAK, 0], [T7, 6.5], [T5, 13]], ROW2 = [[MAP, -6.5], [BIR, 0], [T8, 6.5]];
  const STRAIN = { eye: 'squeeze', mouth: 'wavy', brow: 'angry', sweat: 1 };
  function pyramid(t, o = {}) { const d = o.toes || 0, f = o.face || STRAIN;
    ROW1.forEach(([TR, x], i) => tree(TR, t, x, Y1 + d, Z1, 0, { s: SC / TR.userData.s0, armsUp: .3 + (i % 2) * .1, face: (o.faces1 && o.faces1[i]) || f, hop: 0, noBlob: !!o.noBlob }));
    ROW2.forEach(([TR, x], i) => tree(TR, t, x, Y2 + 2 * d, Z2, 0, { s: SC / TR.userData.s0, armsUp: .3, face: (o.faces2 && o.faces2[i]) || f, noBlob: true }));
    if (!o.noTop) tree(T9, t, X9, Y3 + 3 * d, Z3, 0, { s: SC / T9.userData.s0, armsUp: .85, face: o.faceTop || f, noBlob: true }); }
  const RING = reg(new THREE.Mesh(new THREE.RingGeometry(PR, 900, 72, 1), new THREE.MeshStandardMaterial({ color: '#3a4a32', roughness: 1 }))); RING.rotation.x = -PI / 2; RING.position.set(HC.x, .01, HC.z);
  const PIT = reg(new THREE.Group()); PIT.position.copy(HC);
  { const wm = new THREE.MeshStandardMaterial({ map: strata, roughness: 1, side: THREE.BackSide }); const w = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR * .92, PD, 56, 4, true), wm); w.position.y = -PD / 2; PIT.add(w);
    const b = new THREE.Mesh(new THREE.CircleGeometry(PR, 48), mat('#1e1610', { roughness: 1 })); b.rotation.x = -PI / 2; b.position.y = -PD + .02; PIT.add(b);
    const r = rng(17), dm = [mat('#5a4028', { roughness: 1 }), mat('#4a3420', { roughness: 1 }), mat('#3c4a2c', { roughness: 1 })];
    for (let i = 0; i < 70; i++) { const a = i / 70 * PI * 2 + r() * .05, s = .8 + r() * 1.8; if (Math.sin(a) < -.88) continue; const c = RB(s * 1.6, s * .7, s, dm[i % 3], Math.cos(a) * (PR + .4 + r() * .8), s * .15, Math.sin(a) * (PR + .4 + r() * .8), .25); c.rotation.set(r() * .4, -a, r() * .4); PIT.add(c); }
    for (let i = 0; i < 40; i++) { const a = r() * PI * 2, y = -r() * PD * .9; if (Math.sin(a) < -.8) continue; const c = RB(1 + r() * 2, .6 + r(), 1 + r(), dm[i % 2], Math.cos(a) * (PR - .5), y, Math.sin(a) * (PR - .5), .2); c.rotation.y = -a; PIT.add(c); } }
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
    tree(TR, t, P.x, P.y, P.z, ry, { lean: -.32, armsUp: o.reach ? .55 + Math.sin(t * 2 + i) * .08 : .12, face: o.face || { eye: o.glow ? 'glow' : 'closed', mouth: o.glow ? (i % 3 ? 'none' : 'o') : 'none', look: [0, -1] }, glow: o.glow ? 1.1 : 0, noBlob: true }); }); }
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

  // ================= part 2 props =================
  // the ground that gave way: 7 wedges over the hole
  const LID = reg(new THREE.Group()); LID.position.copy(HC); const WEDGE = [];
  { const lm = mat('#6a7a3a', { roughness: 1 }), sm2 = mat('#4a3422', { roughness: 1 }); for (let i = 0; i < 7; i++) { const g = new THREE.Group(); const a0 = i / 7 * PI * 2;
      const m = new THREE.Mesh(new THREE.CircleGeometry(PR - .15, 10, a0, PI * 2 / 7), lm); m.rotation.x = -PI / 2; m.position.y = .03; g.add(m);
      const s = new THREE.Mesh(new THREE.CylinderGeometry(PR - .15, PR - .15, 2.2, 10, 1, true, a0 + PI / 2, PI * 2 / 7), sm2); s.position.y = -1.1; g.add(s);
      g.userData.a = a0 + PI / 7; LID.add(g); WEDGE.push(g); } }
  function lid(k, t0, t) { WEDGE.forEach((g, i) => { const d = Math.max(0, t - t0 - i * .04 - (i % 3) * .05); const y = -14 * d * d; const a = g.userData.a;
    g.position.set(Math.cos(a) * d * 1.5, y, -Math.sin(a) * d * 1.5); g.rotation.set(Math.sin(a) * d * .5, 0, Math.cos(a) * d * .5); }); }
  // ropes
  const ropeM = mat('#c9a066', { roughness: .95 }), ropeG = new THREE.CylinderGeometry(.13, .13, 1, 6); const RPOOL = []; let rpN = 0;
  function ropeSeg(p0, p1, th = 1) { let m = RPOOL[rpN]; if (!m) { m = reg(new THREE.Mesh(ropeG, ropeM)); RPOOL.push(m); } rpN++; m.visible = true; const d = p1.clone().sub(p0); const L = d.length();
    m.position.copy(p0).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(th, L, th); }
  function rope(a, b, sag = 0, n = 8, th = 1) { let prev = a; for (let i = 1; i <= n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k); ropeSeg(prev, p, th); prev = p; } }
  // rope coils worn like sashes
  const COILS = [0, 1, 2, 3, 4, 5].map(i => { const c = own(new THREE.Mesh(new THREE.TorusGeometry(1.25, .2, 6, 18), ropeM)); c.quaternion.setFromUnitVectors(V(0, 0, 1), V(-.72, .7, 0).normalize()); c.scale.set(1, 1, .55); crowd[i].userData.torso.add(c); return c; });
  const gCoil = own(new THREE.Mesh(new THREE.TorusGeometry(1.25, .2, 6, 18), ropeM)); gCoil.quaternion.copy(COILS[0].quaternion); gCoil.scale.set(1, 1, .55); gpa.userData.torso.add(gCoil);
  const handW = (av, i = 1) => (i ? av.userData.armR : av.userData.armL).localToWorld(V(0, -1.9, 0));
  // HALFWAY sign
  const SIGN = reg(new THREE.Group()); { const c = canvas(512, 160), g = c.getContext('2d'); g.fillStyle = '#d9a35a'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#7a4a22'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 146);
    g.fillStyle = '#3a2414'; g.font = 'bold 84px Pop, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HALFWAY', 236, 84); g.beginPath(); g.moveTo(420, 50); g.lineTo(480, 80); g.lineTo(420, 110); g.fill();
    SIGN.add(RB(.45, 6, .45, mat('#6a4424'), 0, 3, 0, .1)); const b = RB(5.4, 1.7, .35, mat('#c8904a'), .6, 5.2, 0, .1); SIGN.add(b);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.6), new THREE.MeshStandardMaterial({ map: T(c), roughness: .8 })); f.position.set(.6, 5.2, .19); SIGN.add(f); }
  MODES.morning = { top: '#3f86dc', mid: '#9cd0f4', bot: '#fff0d6', fog: '#e8e4d8', fd: .0011, hs: '#fff6e4', hg: '#7a8a58', hi: 1.4, exp: 1.0, sun: 1.75, sc: '#fff0d0', gr: '#6f9a48', win: .2, glow: 0 };

  // ================= HUD =================
  function tag(str, a, y = .13, col = '#ffffff', size = 120, x = .5, rot = -.05) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W * x, H * y); hg.scale(z * s, z * s); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  const proj = (v) => { const p = v.clone().project(E.camera); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; };
  const tagAt = (str, v, a, col = '#ffe14a', size = 80, rot = 0) => () => { if (a <= 0) return; const [x, y] = proj(v); tag(str, a, y / H, col, size, x / W, rot)(); };
  function badge(a, txt = 'THE END') { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4)); hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .82); hg.scale(z * s, z * s); hg.rotate(-.04); hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-250, -66, 500, 132, 30); hg.fill(); hg.stroke(); hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText(txt, 0, 6); hg.restore(); hg.textAlign = 'left'; }; }
  function gap(a, p0, p1, txt) { return () => { if (a <= 0) return; const [x0, y0] = proj(p0), [x1, y1] = proj(p1); const z = W / 1080; hg.save(); hg.globalAlpha = clamp(a * 2); hg.strokeStyle = '#ffe14a'; hg.fillStyle = '#ffe14a'; hg.lineWidth = 10 * z; hg.lineCap = 'round';
    hg.setLineDash([22 * z, 18 * z]); hg.beginPath(); hg.moveTo(x0, y0 + 30 * z); hg.lineTo(x1, y1 - 30 * z); hg.stroke(); hg.setLineDash([]);
    for (const [x, y, d] of [[x0, y0, 1], [x1, y1, -1]]) { hg.beginPath(); hg.moveTo(x - 30 * z, y + d * 40 * z); hg.lineTo(x, y); hg.lineTo(x + 30 * z, y + d * 40 * z); hg.stroke(); }
    hg.restore(); tag(txt, a, (y0 + y1) / 2 / H, '#ffe14a', 74, Math.min(.8, (x0 + x1) / 2 / W + .25), -.04)(); }; }

  // ================= captions =================
  const CAPS = [
    [0, 2.3, 'IN THIS TOWN, THE *TREES* WALK *SOUTH*...'], [2.4, 4.2, '...BUT THIS YEAR, THEY GOT *STUCK*.'], [4.3, 6.3, 'ON THE WAY HOME, THE GROUND *GAVE WAY*.'], [6.4, 7.9, "AND TREES CAN'T *CLIMB*."],
    [8.0, 9.6, 'ROOTS HAVE NO *KNEES*.'], [9.7, 11.5, 'SO I RAN HOME. *ALL NIGHT*.'], [11.6, 13.6, 'THE WHOLE TOWN CAME WITH *ROPES*.'], [13.7, 15.3, 'THE PINE TREES SAID, *"NO."*'],
    [15.4, 17.4, "GRANDPA'S BIRDS FLEW THE ROPES *DOWN*."], [17.5, 19.1, 'WE PULLED... AND *PULLED*...'], [19.2, 20.6, 'TREES ARE *HEAVY*.'], [20.7, 22.5, 'THEN THE OLD OAK HAD AN *IDEA*.'],
    [22.6, 24.7, "TREES CAN'T CLIMB... BUT THEY CAN *LIFT*!"], [24.8, 26.6, 'THEY BUILT A *TOWER*. OF *TREES*.'], [26.7, 28.5, 'BUT IT WAS ONE TREE *TOO SHORT*.'], [28.6, 30.1, 'EVERY TREE WAS IN IT...'],
    [30.2, 31.6, 'EXCEPT *ONE*.'], [31.7, 33.2, 'HE WAS *SCARED*. AGAIN.'], [33.3, 35.5, 'I SAID, "JUST FOLLOW THE *BIG ONES*."'], [35.6, 37.5, 'SO HE CLIMBED THE *BIG ONES*.'],
    [37.6, 39.2, 'HE GRABBED MY *HAND*...'], [39.3, 40.8, '...AND I *PULLED*.'], [40.9, 42.9, 'THE FOREST STOOD ON ITS *TIPPY-TOES*...'], [43.0, 44.8, 'ONE TREE GRABBED THE *EDGE*!'],
    [44.9, 46.8, 'IT PULLED THE *NEXT*. AND THE *NEXT*.'], [46.9, 48.8, 'THEY WALKED HOME IN A *PARADE*.'], [48.9, 50.9, 'NOW EVERY FALL, WE WALK THEM *HALFWAY*.'], [51.0, 52.7, 'PINES STILL STAY. *SHOW-OFFS*.'],
    [52.8, 55.0, 'AND THE APPLE STILL *BONKS* GRANDPA.'],
  ];
  const DURATION = 55.4;
  const B = CAPS.map(c => c[0]);
  const SEGMENTS = [0, 1.2, ...B.slice(1), DURATION];
  const TOP = { eye: 'open', mouth: 'o', brow: 'up', look: [0, -1] };
  const chainSprout = (t, o = {}) => sprout(t, SPF.x, SPF.y + (o.dy || 0), SPF.z, 0, { ...SPUP, nLeaves: 2, shake: o.shake ?? .4, face: o.face || { eye: 'squeeze', mouth: 'wavy', brow: 'angry', sweat: 1 }, noBlob: true });
  const rimCrowd = (t, mood = 'cheer', z0 = 266) => { [[-9, 0], [-5.5, 1.2], [5.5, 1.2], [9, 0], [-12.5, -2], [12.5, -2]].forEach(([x, dz], i) => { const c = crowd[i + 6]; const ph = t * 8 + i;
    if (mood === 'cheer') stand(c, x, 0, z0 + dz, -x * .02, { expr: i % 2 ? 'laugh' : 'happy', armsUp: .8 + Math.sin(ph) * .1, bob: Math.abs(Math.sin(ph)) * .15 });
    else stand(c, x, 0, z0 + dz, -x * .02, { expr: 'worried', pitch: .35 }); }); };

  function frame(t) {
    for (const o of mine) o.visible = false; lfN = 0; clN = 0; rpN = 0; LF.visible = CL.visible = true; MODE = 'autumn'; PITMODE = false; spot.intensity = 0;
    E.gold.intensity = 0; E.fx.intensity = 0;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .55, env = 0;
    const seg = B.findLastIndex(b => t >= b); const lt = t - B[seg];
    const pitScene = () => { MODE = 'night'; PITMODE = true; RING.visible = PIT.visible = true; };
    const dayPit = (m = 'morning') => { MODE = m; PITMODE = true; RING.visible = PIT.visible = true; };
    if (seg === 0 && t < 1.2) { // A1a FRAME 0: the Old Oak lunges at us from the bottom of the hole, glowing eyes, branch hands reaching
      pitScene(); pitTrees(t, { glow: 1, reach: 1 }); eyes(t, 1); const k = eOut(lin(0, 1.1, lt));
      tree(OAK, t, 0, -PD, HC.z + 3, 0, { lean: .16 + .16 * k, reach: 1.05 + .35 * k, reachBoth: 1, face: { eye: 'glow', mouth: 'shout', brow: 'angry' }, glow: 1.15, noBlob: true });
      const F = OAK.userData.trunk.localToWorld(V(0, 5.4, 1.6));
      cam(F.clone().add(V(2.2, -4.2, 10.5 - 2.4 * k)), F.clone().add(V(0, .8, 0)), 62); KC(.9, '#ffd9a0', 2, 2); RIMN(1.6, F);
      E.gold.intensity = 60; E.gold.position.copy(F).add(V(0, -2, 5));
      clods(t, -1.2, V(F.x, F.y + 22, F.z + 4), 6, 0, .45, 50); shk = .1 + .14 * (1 - k); bloomS = .7;
      extra = tag('STUCK!', lin(.05, .2, lt), .1, '#ffffff', 150, .5, -.07);
    } else if (seg === 0) { // A1b flash-forward: tiny Sprout is the last link between the boy and the whole forest
      const q = t - 1.2; dayPit(); pyramid(t); chainSprout(t); boyProne({ expr: 'brace', pitch: -.6 }); rimCrowd(t, 'worried', 264);
      cam(V(HND.x + 4.5, -3.8 + q * .5, 287), V(HND.x, -2.2, 276.6), 50); KC(1.4, '#fff0d8', 3, -2); rim(V(0, 80, 200), V(0, -3, 278), 2.0, '#fff2c8');
      flash = .55 * Math.exp(-q * 9); shk = .03; bloomS = .5;
      extra = tag('PART 2', lin(.1, .24, q), .1, '#ffe14a', 120, .5, -.05);
    } else if (seg === 1) { // A2 ...but this year they got stuck (wide down the hole at night, the boy tiny at the rim)
      pitScene(); pitTrees(t, { glow: 1, reach: 1 }); eyes(t, 1);
      sprout(t, SPB.x, SPB.y, SPB.z, PI, { nLeaves: 2, face: { eye: 'open', mouth: 'o', look: [0, -1] }, armsUp: .7, glow: .3, noBlob: true });
      stand(boy, BR.x, 0, BR.z, 0, { expr: 'worried', pitch: .55 }); torch.visible = true; pack.visible = true; flashlight(torchPos(), SPB.clone(), 300, .05);
      cam(V(-7 + lt * 1.2, 12 - lt * 1.5, BR.z + 4), V(.5, -PD + 6, HC.z + 3), 54); KC(.6, '#cfdcff', 3, 2); RIMN(1.4, V(0, -20, HC.z)); bloomS = .7;
      E.gold.intensity = 90; E.gold.position.set(0, -PD + 14, HC.z - 6);
      extra = tag('STUCK', lin(.9, 1.05, lt), .12, '#ffe14a', 110, .5, -.05);
    } else if (seg === 2) { // A3 flashback: on the way home the ground gave way (dusk, the ground drops into the hole under the trees)
      MODE = 'dusk'; PITMODE = true; RING.visible = PIT.visible = LID.visible = true; const T0 = .55; const fallen = lt > T0;
      lid(1, T0, lt); const dy = fallen ? -14 * (lt - T0) ** 2 : 0;
      [[OAK, -3, 302, 0], [MAP, 7, 296, 1.3], [BIR, -11, 310, 2.4]].forEach(([TR, x, z, ph], i) => tree(TR, t, x, dy * (1 + i * .15), z - Math.min(lt, T0) * 3, PI, fallen ? { armsUp: .9, legL: .5, legR: -.4, face: { eye: 'shock', mouth: 'shout', brow: 'up' }, noBlob: true } : { walk: t * 3 + ph, face: { eye: 'happy', mouth: 'smile' } }));
      if (fallen) clods(t, T0, V(0, .3, 300), 14, 8, .7, 70);
      leafFall(t, V(0, 0, 300), 16, 20, 60);
      cam(V(-26, 9, 276), V(-2, 1, 302), 52); KC(1.3, '#ffd0a0', 3, 2); rim(V(0, 20, 600), V(0, 5, 300), 2.4, '#ffa070'); shk = fallen ? .25 * Math.exp(-(lt - T0) * 4) : 0; bloomS = .65;
      extra = tagAt('CRACK!', V(-2, 7, 300), lin(T0, T0 + .12, lt), '#ffffff', 120, -.08);
    } else if (seg === 3) { // A4 and trees can't climb (the oak jumps and reaches for the sky, nowhere near)
      pitScene(); pitTrees(t, { glow: 1 }); T5.visible = T4.visible = false; const k = Math.abs(Math.sin(lt * 4.2));
      tree(OAK, t, 0, -PD, HC.z - 8, 0, { hop: 1.6 * k, armsUp: .95, legL: .15 * k, legR: -.15 * k, face: { eye: 'glow', mouth: 'shout', sweat: 1 }, glow: .9, noBlob: false });
      const F = OAK.userData.trunk.localToWorld(V(0, 5.4, 1.6));
      cam(V(3, F.y - 2, HC.z + 15), F.clone().add(V(0, -3.5, 0)), 60); KC(1.0, '#ffe0b8', 3, -2); RIMN(1.2, F); E.gold.intensity = 60; E.gold.position.copy(F).add(V(2, 2, 8));
      extra = tagAt('HNNNG', F.clone().add(V(-3, 7, 0)), lin(.3, .42, lt), '#ffffff', 80, -.08);
    } else if (seg === 4) { // A5 roots have no knees (goose-step... TIMBER!)
      pitScene(); const up = eIO(lin(0, .6, lt)), tip = eIn(lin(.75, 1.35, lt)), hit = lt > 1.35;
      tree(OAK, t, 0, -PD, HC.z + 2, 0, { legR: -1.3 * up, hop: .1 * up, armsOut: 0, armsUp: .3 + .6 * tip, face: { eye: lt < .7 ? 'shock' : (hit ? 'dizzy' : 'shock'), mouth: lt < .7 ? 'o' : 'shout', brow: 'up', look: [0, 1] }, glow: .9, noBlob: true });
      OAK.rotation.x = -1.45 * tip; OAK.updateMatrixWorld(true);
      if (hit) clods(t, 1.35, V(0, -PD + .3, HC.z - 14), 10, 6, .6, 50);
      cam(V(5, -PD + 6, HC.z + 21), V(0, -PD + 7.5, HC.z), 58); KC(1.0, '#ffe0b8', 3, -2); RIMN(1.3, V(0, -PD + 6, HC.z)); E.gold.intensity = 50; E.gold.position.set(3, -PD + 9, HC.z + 10);
      shk = hit ? .3 * Math.exp(-(lt - 1.35) * 6) : 0;
      extra = both(tagAt('NO KNEES', V(-3, -PD + 2.5, HC.z + 4), lin(.25, .37, lt) * (1 - lin(1.0, 1.1, lt)), '#ffe14a', 70, .06), tag('TIMBER!', lin(1.3, 1.42, lt), .12, '#ffffff', 130, .5, -.08));
    } else if (seg === 5) { // B1 so I ran home. all night. (running down the footprints under the moon)
      MODE = 'night'; PITMODE = true; RING.visible = true; FP.visible = true; pack.visible = true; const bz = 240 - lt * 9;
      stand(boy, .4, 0, bz, PI, { expr: 'determined', walk: t * 13, walkAmp: 1.0, pitch: .1 }, { pitch: .12 });
      cam(V(-2.4, 2.4, bz - 8.5 + lt * .4), V(.2, 3.2, bz), 50); KC(1.2, '#cfdcff', 3, 2); RIMN(2.6, V(0, 3, bz));
      extra = tag('ALL NIGHT', lin(.9, 1.05, lt), .12, '#bfd4ff', 100, .5, -.05);
    } else if (seg === 6) { // B2 the whole town came with ropes (morning, walking to the hole)
      dayPit(); const z0 = 252 + lt * 3.2;
      stand(boy, 0, 0, z0 + 3, 0, { expr: 'determined', walk: t * 7, walkAmp: .6 });
      stand(gpa, -3.4, 0, z0, .05, { expr: 'determined', walk: t * 6 + 1, walkAmp: .5 }); gCoil.visible = true;
      [[-7, -3], [3.6, -1.5], [7.5, -4.5], [-10.5, -7], [1, -8], [10, -9]].forEach(([x, dz], i) => { stand(crowd[i], x, 0, z0 + dz, 0, { expr: i % 2 ? 'determined' : 'smile', walk: t * 6.5 + i, walkAmp: .55 }); COILS[i].visible = true; });
      cam(V(3, 3.3, z0 + 13), V(-.5, 3.6, z0 - 3), 50); DAYK(1.4); rim(V(-40, 60, 80), V(0, 4, z0), 2.2, '#fff2c8');
    } else if (seg === 7) { // B3 the pine trees said "NO."
      MODE = 'spring'; PIN.forEach((P, i) => pine(P, [-8.5, -.5, 7.5][i], [-12, -16.5, -12.5][i], [.35 - lin(.2, .6, lt) * .6, -lin(.3, .7, lt) * .25, -.35 + lin(.2, .6, lt) * .6][i], { eye: i === 1 ? 'shades' : 'smug', mouth: i === 1 ? 'flat' : 'smirk', brow: i === 1 ? null : 'smug', look: [i === 0 ? -1 : 1, 0] }, t));
      stand(gpa, 6, 0, 0, PI - .3, {}); gCoil.visible = true;
      cam(V(-.5 + lt * .2, 6.2, 14), V(-.5, 7.4, -13), 50); DAYK(1.4); RIMW(2.2, V(0, 7, -14));
      extra = tagAt('NO.', V(-.5, 15, -16.5), lin(.25, .37, lt), '#ffffff', 120, -.05);
    } else if (seg === 8) { // B4 Grandpa's birds flew the ropes down
      dayPit(); stand(gpa, 3.5, 0, 271.5, 2.1, { expr: 'happy', pitch: -.1, wave: t * 7 }); nests.visible = true;
      const RA = [[-3, 276.4], [-1, 276.2], [1, 276.2], [3, 276.4]];
      BIRDS.slice(0, 4).forEach((Bd, i) => { const k = clamp((lt - i * .14) / 1.6); const p = V(RA[i][0] * (1 + k * 1.5), -k * 22 + .5, RA[i][1] + 2 + k * 10);
        bird(Bd, t, p.x, p.y, p.z, PI, { fly: 1, s: 1.4, pitch: .6 }); rope(V(RA[i][0], .2, RA[i][1] - 1.5), p, 0, 3); });
      cam(V(11, 7.5, 262), V(0, -3, 281), 56); DAYK(1.4); rim(V(-40, 60, 80), V(0, -4, 282), 2.0, '#fff2c8');
      bloomS = .35; extra = tagAt('TWEET!', V(-6, 4, 280), lin(.3, .42, lt), '#ffffff', 70, -.1);
    } else if (seg === 9 || seg === 10) { // B5/B6 we pulled and pulled... trees are HEAVY (tug-of-war line slides, everybody faceplants)
      dayPit(); const slide = seg === 10 ? eIn(lin(0, .65, lt)) * 2.4 : 0; const fell = seg === 10 && lt > .65; const fk = fell ? eOut(lin(.65, .85, lt)) : 0;
      const L = [boy, gpa, crowd[0], crowd[1], crowd[2], crowd[3]]; let prev = null;
      L.forEach((av, i) => { const z = 272.2 - i * 2.5 + slide + (seg === 9 ? Math.sin(t * 6 + i) * .15 : 0);
        stand(av, (i % 2 ? .45 : -.45), 0, z, 0, { expr: fell ? 'shock' : 'brace', pitch: -.2 }, { pitch: fell ? 1.45 * fk - .35 * (1 - fk) : -.38 + Math.sin(t * 9 + i) * .03, arms: [[-1.35, 0, .25], [-1.35, 0, -.25]] });
        const h = handW(av, i % 2 ? 0 : 1); if (prev) rope(prev, h, .15, 2); prev = h; });
      if (seg === 9) gCoil.visible = false; const lip = V(0, .25, 276.1); rope(prev, V(0, .9, 260), .1, 3); rope(handW(boy), lip, 0, 2); rope(lip, V(0, -30, 283), 0, 4);
      cam(V(18, 5 + (fell ? -1 : 0), 266), V(-1, 2.2, 268), 54); DAYK(1.4); rim(V(-40, 60, 80), V(0, 2, 268), 2.0, '#fff2c8'); shk = seg === 10 ? (fell ? .2 * Math.exp(-(lt - .65) * 6) : .03) : .02;
      extra = seg === 9 ? tag('HEAVE!', lin(.2, .32, lt), .12, '#ffffff', 110, .5, -.05) : both(tagAt('SKRRT', V(0, 1, 266), lin(.05, .15, lt) * (1 - lin(.6, .65, lt)), '#ffffff', 70, -.05), tag('NOPE.', lin(.8, .92, lt), .12, '#ffe14a', 120, .5, -.05));
    } else if (seg === 11) { // B7 then the old oak had an IDEA
      dayPit(); const idea = lt > .7; pitTrees(t, { face: { eye: 'sad', mouth: 'frown', brow: 'sad', look: [0, -1] } });
      tree(OAK, t, 0, -PD, HC.z - 6, 0, { armsUp: idea ? .9 : .2, wave: idea ? t * 6 : undefined, face: idea ? { eye: 'open', mouth: 'grin', brow: 'up', look: [0, -1] } : { eye: 'sad', mouth: 'flat', brow: 'sad' }, noBlob: false });
      const F = OAK.userData.trunk.localToWorld(V(0, 5.4, 1.6)); cam(F.clone().add(V(1.5, -2.8, 13 - lt)), F.clone().add(V(0, 1.2, 0)), 46); KC(1.3, '#fff0d8', 3, -2); rim(V(0, 80, 200), F, 1.8, '#fff2c8');
      E.gold.intensity = idea ? 40 : 0; E.gold.position.copy(F).add(V(0, 8, 4));
      extra = tagAt('!', F.clone().add(V(0, 6, 0)), lin(.7, .8, lt), '#ffe14a', 170, .05);
    } else if (seg === 12) { // B8 trees can't climb... but they can LIFT! (the oak heaves the birch up onto the crowns)
      dayPit(); const k = eIO(lin(.1, 1.6, lt));
      ROW1.forEach(([TR, x], i) => tree(TR, t, x, Y1, Z1, 0, { s: SC / TR.userData.s0, armsUp: (TR === OAK || TR === T6) ? .3 + .7 * k * (1 - lin(1.6, 2, lt) * .7) : .3, face: (TR === OAK || TR === T6) ? STRAIN : { eye: 'open', mouth: 'grin', look: [0, -1] } }));
      tree(BIR, t, 0, mix(Y1, Y2, k), mix(Z1 + 6, Z2, k), 0, { s: SC / BIR.userData.s0, armsUp: .5 + .4 * k, face: { eye: k < 1 ? 'shock' : 'happy', mouth: 'grin', brow: 'up' }, noBlob: true });
      cam(V(6, Y1 + 12, Z1 + 30), V(0, Y1 + 17, Z1), 62); KC(1.3, '#fff0d8', 3, -2); rim(V(0, 80, 200), V(0, Y1 + 15, Z1), 2.0, '#fff2c8');
      extra = tagAt('HUP!', V(-4, Y1 + 26, Z1), lin(.3, .42, lt), '#ffffff', 100, -.08);
    } else if (seg === 13) { // B9 they built a tower. of trees. (the whole tower, the boy tiny at the top)
      dayPit(); pyramid(t, { face: { eye: 'open', mouth: 'grin', brow: 'up', look: [0, -1] } }); boyProne({ expr: 'shock' }); rimCrowd(t, 'worried', 264);
      cam(V(-3 + lt * 1.5, Y1 + 24, HC.z + 19), V(0, Y1 + 27 + lt * 1.2, Z1), 74); KC(1.3, '#fff0d8', 3, -2); rim(V(0, 80, 200), V(0, -20, Z1), 2.0, '#fff2c8');
      extra = tag('TREE TOWER', lin(.4, .55, lt), .1, '#a8ff7a', 96, .5, -.05);
    } else if (seg === 14) { // C1 but it was one tree too short (the gap between the top hands and my hand)
      dayPit(); pyramid(t, { faceTop: { eye: 'open', mouth: 'o', brow: 'sad', look: [0, -1] } }); boyProne({ expr: 'worried' }); rimCrowd(t, 'worried', 264);
      cam(V(6.5, -3, 292), V(0, -4, 277.5), 54); KC(1.3, '#fff0d8', 3, -2); rim(V(0, 80, 200), V(0, -3, 278), 2.0, '#fff2c8');
      extra = gap(lin(.4, .6, lt), HND.clone(), V(SPF.x, SPF.y - .2, SPF.z), 'TOO SHORT!');
    } else if (seg === 15) { // C2 every tree was in it... (tilt down the tower, all faces looking up)
      dayPit(); const up = { eye: 'open', mouth: 'flat', brow: 'sad', look: [0, -1] }; pyramid(t, { face: up });
      const k = eIO(lin(0, 1.5, lt)); cam(V(0, mix(-6, Y1 + 12, k), HC.z + 4), V(0, mix(-12, Y1 + 9, k), Z1), 62); KC(1.2, '#fff0d8', 3, -2); rim(V(0, 80, 200), V(0, -30, Z1), 1.8, '#fff2c8');
    } else if (seg === 16) { // C3 except one (Sprout alone at the bottom, the tower above him)
      dayPit(); pyramid(t, { face: { eye: 'open', mouth: 'smile', look: [0, -1] } });
      sprout(t, .5, Y1, Z1 + 9, 0, { nLeaves: 2, face: { eye: 'open', mouth: 'o', look: [0, 1], brow: 'up' } });
      cam(V(1.5, Y1 + 1.2, Z1 + 17), V(.5, Y1 + 8, Z1 + 6), 64); KC(1.3, '#fff0d8', 3, -2); rim(V(0, 80, 200), V(0, Y1 + 2, Z1 + 9), 2.0, '#fff2c8');
      extra = tagAt('1', V(.5, Y1 + 6.6, Z1 + 9), lin(.4, .52, lt), '#ffe14a', 120, .06);
    } else if (seg === 17) { // C4 he was scared. again.
      dayPit(); pyramid(t, { face: { eye: 'open', mouth: 'smile', look: [0, -1] } });
      sprout(t, .5, Y1, Z1 + 9, 0, { nLeaves: 2, shake: 1, face: { eye: 'open', mouth: 'wavy', brow: 'sad', sweat: 1, tear: 1, look: [0, -1] } });
      SP.updateMatrixWorld(true); const F = spFace(); cam(F.clone().add(V(.3, -.2, 3.6)), F.clone().add(V(0, .2, 0)), 46); KC(1.4, '#fff0d8', 3, -2); rim(V(0, 80, 200), F, 1.8, '#fff2c8');
      extra = tagAt('*shiver*', F.clone().add(V(-1.0, 1.6, 0)), lin(.1, .2, lt), '#ffffff', 56, -.08);
    } else if (seg === 18) { // C5 I said "just follow the big ones" (shouting down from the rim)
      dayPit(); pyramid(t, { face: { eye: 'open', mouth: 'smile', look: [0, -1] } }); rimCrowd(t, 'worried', 264);
      boyProne({ expr: lt < 1.2 ? 'shout' : 'smile', pitch: -.85 }, { arms: [[-1.2, 0, .6], [-1.4 + Math.sin(t * 7) * .15, 0, -.2]] });
      const F = facePos(boy); cam(V(F.x + 2.2, F.y - 2.9, F.z + 5.4), F.clone().add(V(0, .2, 0)), 48); KC(1.4, '#fff0d8', -2, 1.5); rim(V(0, 80, 200), F, 1.8, '#fff2c8');
    } else if (seg === 19) { // C6 so he climbed the big ones (hopping up the tower, the trees help him)
      dayPit(); const W0 = [V(.5, Y1, Z1 + 9), V(1.2, Y2 - .3, Z1 + 3.6), V(-1.2, Y3 - .3, Z2 + 3.6), SPF.clone()]; const n = W0.length - 1;
      const u = clamp(lt / 1.75) * n, j = Math.min(n - 1, Math.floor(u)), f = u - j; const hopK = eIO(clamp(f * 1.6)); const P = W0[j].clone().lerp(W0[j + 1], hopK); P.y += Math.sin(clamp(f * 1.6) * PI) * 3.5;
      pyramid(t, { face: { eye: 'happy', mouth: 'grin', look: [0, -1] }, faceTop: { eye: 'open', mouth: 'grin', brow: 'up', look: [0, 1] } }); boyProne({ expr: 'happy' });
      sprout(t, P.x, P.y, P.z, 0, { nLeaves: 2, armsUp: f < .62 ? .8 : .2, face: { eye: 'open', mouth: f < .62 ? 'o' : 'grin', brow: 'up', look: [0, -1] }, noBlob: true });
      cam(V(2.5, P.y + 3.5, P.z + 15), V(0, P.y + 4.5, P.z), 58); KC(1.3, '#fff0d8', 3, -2); rim(V(0, 80, 200), P, 2.0, '#fff2c8');
      extra = tagAt(['HOP!', 'HOP!', 'HOP!'][j], P.clone().add(V(2.4, 3.5, 0)), clamp((f - .05) * 6) * (f < .7 ? 1 : 0), '#ffffff', 64, -.08);
    } else if (seg === 20) { // C7 he grabbed my hand...
      dayPit(); pyramid(t, { faceTop: { eye: 'happy', mouth: 'grin', look: [0, -1] } }); chainSprout(t, { shake: 0, face: { eye: 'open', mouth: 'grin', brow: 'up', look: [0, -1] } }); boyProne({ expr: 'happy' }); rimCrowd(t, 'worried', 264);
      cam(V(HND.x + 4.5, -1.6, 284.5), V(HND.x, -2.4, 276.8), 46); KC(1.5, '#fff0d8', 3, -2); rim(V(0, 80, 200), V(0, -2, 277), 2.0, '#fff2c8');
      extra = tagAt('GOT YOU!', HND.clone().add(V(-1.8, 1.6, 0)), lin(.5, .62, lt), '#ffe14a', 70, -.06);
    } else if (seg === 21) { // C8 ...and I pulled (the whole town holds my legs)
      dayPit(); const pull = Math.sin(t * 7) * .04; boyProne({ expr: 'brace', pitch: -.4 }, { z: BZ - .5 + pull });
      const L = [gpa, crowd[0], crowd[1], crowd[2], crowd[3]]; L.forEach((av, i) => { stand(av, (i % 2 ? .5 : -.5), 0, BZ - 2.6 - i * 2.5 + pull, 0, { expr: 'brace', pitch: -.2 }, { pitch: -.42 + Math.sin(t * 9 + i) * .03, arms: [[-1.35, 0, .25], [-1.35, 0, -.25]] }); });
      rimCrowd(t, 'cheer', 252); chainSprout(t, { shake: 1 });
      cam(V(-5.5, 4.5, 283), V(0, 1.2, 267.5), 54); DAYK(1.4); rim(V(-40, 60, 80), V(0, 2, 268), 2.0, '#fff2c8'); shk = .03;
      extra = tag('PULL!', lin(.2, .32, lt), .12, '#ffffff', 120, .5, -.05);
    } else if (seg === 22) { // C9 the forest stood on its tippy-toes (the bottom row rises up on its root toes)
      dayPit(); const d = eOut(lin(.3, 1.2, lt)) * 1.6; pyramid(t, { toes: d, faces1: ROW1.map(() => ({ eye: 'squeeze', mouth: 'grin', brow: 'angry', sweat: 1 })) });
      cam(V(-2, Y1 + 2.2, Z1 + 17), V(0, Y1 + 6.5, Z1), 62); KC(1.3, '#fff0d8', 3, -2); rim(V(0, 80, 200), V(0, Y1 + 4, Z1), 2.0, '#fff2c8'); shk = .02 + .03 * d;
      extra = tag('TIPPY-TOES!', lin(.5, .62, lt), .12, '#ffe14a', 104, .5, -.05);
    } else if (seg === 23) { // D1 one tree grabbed the edge! (a crown pops over the rim, a branch hand slaps the grass, it pulls itself out)
      dayPit(); const up = eOut(lin(0, .5, lt)), out = eIO(lin(.95, 1.75, lt));
      const y = mix(-24, -3.5, up) + out * 3.5, z = mix(Z3 + .5, 270.5, out);
      tree(T9, t, -1.5, y, z, PI, { s: SC / T9.userData.s0, lean: .12 * (1 - out), reach: 1.5 * (1 - out) + .2, reachBoth: 1, face: { eye: lt > .5 ? 'happy' : 'squeeze', mouth: 'grin', brow: lt > .5 ? 'up' : 'angry' }, noBlob: out < .5 });
      stand(boy, -8.5, 0, 268, .7, { expr: 'laugh', armsUp: .8 }); sprout(t, -6.5, 0, 269.5, .6, { nLeaves: 2, armsUp: .9, hop: Math.abs(Math.sin(t * 9)) * .5, face: { eye: 'happy', mouth: 'grin' } });
      rimCrowd(t, 'cheer', 246);
      cam(V(10, 2.2, 259), V(-1.5, 5.5, 273), 58); DAYK(1.4); rim(V(-40, 60, 80), V(-3, 4, 274), 2.0, '#fff2c8'); shk = lt > .45 && lt < .7 ? .15 : 0;
      extra = tagAt('SLAP!', V(-1.5, 13, 272), lin(.45, .55, lt) * (1 - lin(.9, 1, lt)), '#ffffff', 80, -.08);
    } else if (seg === 24) { // D2 it pulled the next. and the next.
      dayPit(); const sub = lt > .95; const q = sub ? lt - .95 : lt;
      if (!sub) { const k = eIO(lin(.05, .85, q));
        tree(T9, t, -2.5, 0, 268.5, 0, { s: SC / T9.userData.s0, lean: .45 - .25 * k, reach: 1.9 - .6 * k, reachBoth: 1, face: { eye: 'squeeze', mouth: 'grin', brow: 'angry' } });
        tree(T8, t, -2.3, mix(-17, -4, k), mix(Z3 - .5, 276, k), PI, { s: SC / T8.userData.s0, armsUp: .95, face: { eye: k > .8 ? 'happy' : 'shock', mouth: 'grin', brow: 'up' }, noBlob: true });
        rimCrowd(t, 'cheer', 260);
        cam(V(17, 8, 255), V(-2, 4.5, 272), 54); DAYK(1.4); rim(V(-40, 60, 80), V(-2, 5, 272), 2.0, '#fff2c8');
        extra = tag('HEAVE!', lin(.1, .22, q), .12, '#ffffff', 110, .5, -.05);
      } else { const k = eIO(lin(0, .8, q)); // wide: trees climbing out one after another, the town cheering
        pyramid(t, { noTop: true, face: { eye: 'happy', mouth: 'grin', look: [0, -1] } });
        [[T9, -10, 262], [T8, -2, 258], [T5, 8, 262]].forEach(([TR, x, z], i) => tree(TR, t, x, 0, z, PI * .9, { s: SC / TR.userData.s0, walk: t * 3 + i, face: { eye: 'happy', mouth: 'grin' } }));
        tree(MAP, t, 3, 0, 270.5, 0, { s: SC / MAP.userData.s0, lean: .4, reach: 1.7, reachBoth: 1, face: { eye: 'squeeze', mouth: 'grin', brow: 'angry' } });
        tree(BIR, t, 3.2, mix(-16, -5, k), mix(Z3, 277, k), PI, { s: SC / BIR.userData.s0, armsUp: .95, face: { eye: 'happy', mouth: 'grin', brow: 'up' }, noBlob: true });
        stand(boy, -6, 0, 268, .4, { expr: 'laugh', armsUp: .8, bob: Math.abs(Math.sin(t * 9)) * .2 }); sprout(t, -4.5, 0, 269, .3, { nLeaves: 2, armsUp: .9, hop: Math.abs(Math.sin(t * 9 + 1)) * .6, face: { eye: 'happy', mouth: 'grin' } });
        rimCrowd(t, 'cheer', 256);
        cam(V(-16, 34, 238 + q * 2), V(0, -4, 276), 56); DAYK(1.3); rim(V(-40, 60, 80), V(0, 0, 270), 2.0, '#fff2c8');
        extra = tag('AND THE NEXT!', lin(.05, .18, q), .12, '#ffe14a', 96, .5, -.05);
      }
    } else if (seg === 25) { // E1 they walked home in a parade (Sprout rides on the Old Oak's head)
      MODE = 'spring'; const z = -14 + lt * 3.2;
      tree(OAK, t, 0, 0, z, 0, { walk: t * 3, face: { eye: 'happy', mouth: 'grin' } });
      const C = OAK.userData.crown.localToWorld(V(0, 8.0, 0)); sprout(t, C.x, C.y, C.z, 0, { nLeaves: 2, wave: t * 10, hop: Math.abs(Math.sin(t * 6)) * .3, face: { eye: 'happy', mouth: 'grin' }, noBlob: true });
      tree(MAP, t, -12, 0, z - 10, .1, { walk: t * 3 + 1, face: { eye: 'happy', mouth: 'smile' } }); tree(BIR, t, 12, 0, z - 9, -.1, { walk: t * 3 + 2, face: { eye: 'open', mouth: 'grin' } });
      tree(T4, t, -5, 0, z - 22, 0, { walk: t * 3 + .5, face: { eye: 'happy', mouth: 'grin' } }); tree(T7, t, 7, 0, z - 24, 0, { walk: t * 3 + 1.5, face: { eye: 'happy', mouth: 'smile' } });
      stand(boy, 5.6, 0, z + 4.5, 0, { expr: 'laugh', walk: t * 7, walkAmp: .5, wave: t * 9 }); crowdWave(t, 'cheer');
      leafFall(t, V(0, 0, z), 18, 22, 160);
      cam(V(-3.5, 7.5, z + 30), V(0, 11, z - 2), 54); DAYK(1.4); rim(V(40, 50, -60), V(0, 8, z), 2.2, '#fff2c8'); bloomS = .55;
      extra = tagAt('HOORAY!', V(-12, 22, z - 6), lin(.5, .62, lt), '#ffffff', 80, -.08);
    } else if (seg === 26) { // E2 now every fall, we walk them halfway (sunset hills, hand in hand)
      MODE = 'hills'; const bz = 130 + lt * 2.2;
      stand(boy, 1.4, 0, bz, PI * .02, { expr: 'happy', walk: t * 6, walkAmp: .5 }, { arms: [[Math.sin(t * 6) * .2, 0, -.45], null] });
      sprout(t, -.7, 0, bz + .3, 0, { walk: t * 8, nLeaves: 2, aR: [0, 0, 1.0], face: { eye: 'happy', mouth: 'grin' } });
      SIGN.visible = true; SIGN.position.set(-6.5, 0, 131); SIGN.rotation.y = .5;
      [OAK, MAP, BIR, T4, T5, T6].forEach((TR, i) => { const z = bz - 8 - i * 7, x = (i % 2 ? 7 : -8) + Math.sin(i) * 3; tree(TR, t, x, 0, z, PI * .02, { walk: t * 3 + i * 1.3, face: { eye: 'happy', mouth: 'smile' } }); });
      [[-4.5, -4], [5, -5], [-2, -11]].forEach(([x, dz], i) => stand(crowd[i], x, 0, bz + dz, 0, { expr: 'smile', walk: t * 6 + i, walkAmp: .5 }));
      leafFall(t, V(0, 0, bz - 6), 16, 18, 90);
      cam(V(1.2, 3.3, bz + 10.5), V(.2, 5.6, bz - 6), 54); KC(1.3, '#ffd0a0', 3, 2); rim(V(0, 30, 400), V(0, 6, bz), 2.6, '#ffb070'); bloomS = .7;
      extra = tag('HALFWAY', lin(.8, .95, lt), .11, '#ffe14a', 100, .5, -.04);
    } else if (seg === 27) { // E3 the pines still stay. show-offs.
      pine(PIN[1], -.5, -16.5, 0, { eye: 'shades', mouth: lt > .6 ? 'grin' : 'smirk' }, t); pine(PIN[0], -9, -12, .35, { eye: 'smug', mouth: 'smirk', brow: 'smug', look: [1, 0] }, t); pine(PIN[2], 8, -12.5, -.35, { eye: 'smug', mouth: 'smirk', brow: 'smug', look: [-1, 0] }, t);
      leafFall(t, V(-.5, 4, -10), 9, 14, 40);
      cam(V(-.3 + lt * .15, 7.6, 9 - lt * .8), V(-.5, 8.2, -15), 50); DAYK(1.4); RIMW(2.2, V(0, 8, -16));
      extra = tag('SHOW-OFFS', lin(.9, 1.05, lt), .12, '#7cff9a', 96, .5, -.05);
    } else { // E4 and the apple still bonks Grandpa + THE END
      const bend = eIO(lin(.05, .5, lt)) * (1 - eIO(lin(1.1, 1.5, lt))); const fall = eIn(lin(.45, .8, lt)); const hit = lt > .8; const hk = hit ? Math.exp(-(lt - .8) * 6) : 0;
      tree(APL, t, 9.5, 0, 1.5, -.75, { lean: .3 * bend, face: { eye: 'happy', mouth: 'smile', blush: 1 } });
      stand(gpa, 4.2, 0, 7.5, .35, { expr: hit ? 'brace' : 'smile', pitch: hit ? .25 * hk : -.15 });
      stand(boy, -.8, 0, 8.5, .6, { expr: hit ? 'laugh' : 'smile', bob: hit ? Math.abs(Math.sin(t * 12)) * .12 : 0 }); sprout(t, 1.0, 0, 10.5, .3, { nLeaves: 2, face: { eye: hit ? 'happy' : 'open', mouth: hit ? 'grin' : 'smile' }, hop: hit ? Math.abs(Math.sin(t * 11)) * .4 : 0 });
      const hp = gpa.userData.head.localToWorld(V(0, 1.9, .1)); const ap = hit ? hp.clone().add(V(-.9 * eOut(lin(.8, 1.4, lt)), Math.sin(lin(.8, 1.4, lt) * PI) * 1.6 - lin(1.4, 1.7, lt) * 6, .8 * lin(.8, 1.4, lt))) : hp.clone().add(V(0, (1 - fall) * 8, 0));
      apple.visible = true; apple.position.copy(ap); apple.rotation.set(t * 3, t * 2, 0);
      leafFall(t, V(4, 2, 3), 10, 14, 40);
      cam(V(4.0, 4.6, 24), V(4.6, 3.4, 4), 56); DAYK(1.1); RIMW(1.6, V(3, 5, 5)); shk = .12 * hk; bloomS = .3;
      extra = both(tagAt('BONK!', hp.clone().add(V(-1, 1.2, 0)), lin(.8, .92, lt), '#ffffff', 110, -.12), tagAt('x51', hp.clone().add(V(1.6, -.2, 0)), lin(1.1, 1.2, lt), '#ffe14a', 70, .1), badge(lin(53.6, 53.9, t)));
      fade = sm(55.0, 55.4, t) * .7;
    }
    LF.count = lfN; LF.instanceMatrix.needsUpdate = true; LF.visible = LF.visible && lfN > 0;
    CL.count = clN; CL.instanceMatrix.needsUpdate = true; CL.visible = clN > 0;
    return { env, flash, fade, extra, shk, bloomS, post };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
