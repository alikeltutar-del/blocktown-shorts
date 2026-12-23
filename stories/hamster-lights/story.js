// Story: In This Town, Animals Can Talk for One Minute a Year (standalone, Christmas Eve)
// At midnight on Christmas Eve every animal can talk for one minute. The dog says "I love you", the cow says "Moo".
// Peanut the hamster (never stops running) says: "We need to talk. Three years I've been running. Where are we going?! I quit."
// Every light in town goes out: his little wheel was powering the whole town, and nobody ever said thank you.
// The whole town says it, then runs in a ring around the tree; the tree has never been brighter. Next year, one word: "Faster."
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, rng, mergeGeometries,
    scene, skyM, hemi, renderer, lanterns, ground, plaza, tower, crowd, makeAvatar, poseAvatar, blob, particles, updParticles,
    canvas, glowSprite, sparks } = E;
  const PI = Math.PI;
  const mine = [];
  const reg = (o, par = scene) => { par.add(o); mine.push(o); return o; };
  const RG = (w, h, d, r = .2) => new RoundedBoxGeometry(w, h, d, 2, Math.max(.01, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)));
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(RG(w, h, d, r), m); o.position.set(x, y, z); return o; };
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const norm = g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; };
  const addG = (map, m, g) => { if (!map.has(m)) map.set(m, []); map.get(m).push(norm(g)); };
  const merged = (map, par) => { for (const k of map.keys()) par.add(new THREE.Mesh(mergeGeometries(map.get(k)), k)); };
  const bg = (w, h, d, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateY(ry); g.translate(x, y, z); return g; };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();

  // ================= snowy night town (persistent, this story only) =================
  ground.material.color.set('#dfe7f3'); plaza.visible = false;
  const powered = []; // engine emissive materials that follow the power
  for (const o of [...scene.children, ...tower.children]) {
    if (!o.isMesh || !o.material || !o.material.color) continue; const m = o.material, hex = m.color.getHexString();
    if (m.flatShading && ['5a2d2a', '3a3f55', '4d3326', '2f4040'].includes(hex)) m.color.set('#eef3fb');
    if (m.flatShading && hex === '2c3d4e') m.color.set('#9fb0c8');
    if (m.emissive && m !== scene.userData.winMat && m.emissiveIntensity > .5 && !powered.find(p => p[0] === m)) powered.push([m, m.emissiveIntensity]);
  }
  const hands = tower.children.filter(o => o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01);
  { const c = canvas(512, 512), g = c.getContext('2d'); g.fillStyle = '#2a1e18'; g.font = 'bold 64px Pop'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; g.fillText(String(i), 256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); } g.lineWidth = 14; g.strokeStyle = '#2a1e18'; g.beginPath(); g.arc(256, 256, 248, 0, 7); g.stroke(); g.fillStyle = '#2a1e18'; g.beginPath(); g.arc(256, 256, 18, 0, 7); g.fill();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 6.6), new THREE.MeshBasicMaterial({ map: T(c), transparent: true, depthWrite: false })); p.position.set(0, 35, 5.08); tower.add(p); }
  const hand = (o, a, len) => { o.position.set(Math.sin(a) * len / 2, 35 + Math.cos(a) * len / 2, o.position.z); o.rotation.set(0, 0, -a); };
  const clock = (min) => { const [h1, h2] = hands[0].geometry.parameters.height > 2.3 ? hands : [hands[1], hands[0]]; hand(h1, min / 60 * PI * 2, 2.6); hand(h2, (11 + min / 60) / 12 * PI * 2, 2.0); };

  // ================= the town tree =================
  const TR = reg(new THREE.Group()); const TH = 36.5;
  const bulbsT = []; // [x,y,z,colorIndex]
  const PAL = [[2.6, .5, .4], [2.6, 1.9, .55], [.6, 1.2, 2.8], [.6, 2.4, .9], [2.6, 2.3, 1.9], [2.4, .9, 2.2]].map(a => new THREE.Color(...a));
  { const M = new Map(), r = rng(12); const g1 = mat('#1d6b3d', { roughness: .9, flatShading: true }), g2 = mat('#2a8048', { roughness: .9, flatShading: true }), sn = mat('#f2f6ff', { roughness: .9 }), bark = mat('#6b4426', { roughness: 1 });
    addG(M, bark, bg(3.2, 4, 3.2, 0, 2, 0)); const N = 9;
    for (let i = 0; i < N; i++) { const s = mix(21, 3.6, i / (N - 1)), y = 3.2 + i * 3.75, ry = (i % 2) * PI / 4;
      addG(M, i % 2 ? g2 : g1, bg(s, 4.0, s, 0, y + 2.0, 0, ry)); addG(M, sn, bg(s * .62, .35, s * .62, 0, y + 4.05, 0, ry));
      for (let k = 0; k < 6; k++) { const a = r() * PI * 2, q = s * .5 * (.6 + r() * .35); addG(M, sn, bg(1 + r(), .25, .8 + r() * .6, Math.sin(a) * q, y + 4.05, Math.cos(a) * q, a)); }
      // bulbs along the bottom edges of the tier square
      const per = Math.max(6, Math.round(s * 1.25)); for (let k = 0; k < per * 4; k++) { const side = Math.floor(k / per), u = (k % per + .5) / per - .5; let x = u * s, z = s / 2 + .15; for (let q = 0; q < side; q++) { const nx = -z, nz = x; x = nx; z = nz; } const c = Math.cos(ry), sn2 = Math.sin(ry); bulbsT.push([x * c + z * sn2, y + .55 + (k % 2) * .25, -x * sn2 + z * c, (k + i) % PAL.length]); }
    }
    merged(M, TR);
    const orn = ['#e8343a', '#ffc634', '#3f8fe0', '#e8e8f0'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .25, metalness: .4, emissive: c, emissiveIntensity: .12 }));
    const OM = new Map(); for (let i = 0; i < N - 1; i++) { const s = mix(21, 3.6, i / (N - 1)), y = 3.2 + i * 3.75, ry = (i % 2) * PI / 4; for (let k = 0; k < 4; k++) { const a = ry + PI / 4 + k * PI / 2, q = s * .7; addG(OM, orn[(i + k) % 4], RG(1.1, 1.1, 1.1, .45).translate(Math.sin(a) * q, y + .4, Math.cos(a) * q)); } for (let k = 0; k < 3; k++) { const a = r() * PI * 2, q = s * .48; addG(OM, orn[(i * 3 + k) % 4], RG(.9, .9, .9, .38).translate(Math.sin(a) * q, y + 2.2, Math.cos(a) * q)); } }
    merged(OM, TR);
  }
  const bulbMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const tBulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .5, .5), bulbMat, bulbsT.length); TR.add(tBulbs);
  bulbsT.forEach((b, i) => { _m.makeTranslation(b[0], b[1], b[2]); tBulbs.setMatrixAt(i, _m); tBulbs.setColorAt(i, PAL[b[3]]); });
  // star
  const starM = new THREE.MeshStandardMaterial({ color: '#ffd04a', emissive: '#ffb21a', emissiveIntensity: 2, roughness: .4, metalness: .3 });
  const star = new THREE.Group(); star.position.set(0, TH + 3.2, 0); TR.add(star);
  { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, r = i % 2 ? 1.25 : 3; const p = [Math.sin(a) * r, Math.cos(a) * r]; i ? s.lineTo(...p) : s.moveTo(...p); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelSize: .2, bevelThickness: .2, bevelSegments: 1 }); g.translate(0, 0, -.5); star.add(new THREE.Mesh(g, starM)); }
  const starGlow = glowSprite(new THREE.Color(2.2, 1.6, .6), 16); starGlow.position.set(0, TH + 3.2, 1); TR.add(starGlow);
  const treeL = new THREE.PointLight('#ffc27a', 0, 80, 1.5); treeL.position.set(0, 12, 12); TR.add(treeL);
  // garlands: from the tree to the roofs behind and beside it
  const garl = []; { const ends = []; for (let i = 0; i < 9; i++) { const a = PI * (.42 + i * .145); ends.push(V(Math.sin(a) * 47, 13 + (i % 3) * 2, Math.cos(a) * 47)); }
    for (const [k, e] of ends.entries()) { const s = V(0, 26 - (k % 3) * 4, 0); const n = 30; for (let j = 2; j <= n; j++) { const u = j / n; const p = s.clone().lerp(e, u); p.y -= Math.sin(u * PI) * 5.5; garl.push([p.x, p.y, p.z, (j + k) % PAL.length, u]); } } }
  const gBulbs = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(.42, .42, .42), bulbMat, garl.length));
  garl.forEach((b, i) => { _m.makeTranslation(b[0], b[1], b[2]); gBulbs.setMatrixAt(i, _m); gBulbs.setColorAt(i, PAL[b[3]]); });
  const wireM = new THREE.LineBasicMaterial({ color: '#1a2016' }); { const pts = []; for (let i = 1; i < garl.length; i++) if (garl[i][4] > garl[i - 1][4]) pts.push(V(...garl[i - 1].slice(0, 3)), V(...garl[i].slice(0, 3))); reg(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), wireM)); }
  const twinkle = (i, t) => .82 + .18 * Math.sin(t * 3.1 + i * 1.7);
  // light levels: tree bulbs (fill = how high they are lit), garlands, windows/lanterns
  function setTreeLights(t, pw, fill = 1) { for (let i = 0; i < bulbsT.length; i++) { const b = bulbsT[i]; const on = b[1] < fill * (TH + 2) ? 1 : 0; _c.copy(PAL[b[3]]).multiplyScalar(Math.max(.05, pw * on * twinkle(i, t))); if (pw * on < .05) _c.copy(PAL[b[3]]).multiplyScalar(.06); tBulbs.setColorAt(i, _c); } tBulbs.instanceColor.needsUpdate = true; }
  function setGarl(t, pw) { gBulbs.visible = true; for (let i = 0; i < garl.length; i++) { _c.copy(PAL[garl[i][3]]).multiplyScalar(pw > .05 ? pw * twinkle(i, t) : .06); gBulbs.setColorAt(i, _c); } gBulbs.instanceColor.needsUpdate = true; }

  // ================= faces =================
  const cache = {};
  function eye(g, x, y, s, k, o = {}) { // draws one eye centered at x,y; k: open|tired|angry|happy|shock|closed|sad
    const ink = '#1c120c', side = o.side || 1, look = o.look || [0, 0];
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
    if (k === 'tired') { g.lineWidth = 11 * s; g.beginPath(); g.moveTo(x - rx, y + 3 * s); g.lineTo(x + rx, y + 3 * s); g.stroke(); }
    if (k === 'angry') { g.lineWidth = 16 * s; g.beginPath(); g.moveTo(x - side * 54 * s, y - 52 * s); g.lineTo(x + side * 46 * s, y - 84 * s); g.stroke(); }
    if (k === 'sad') { g.lineWidth = 12 * s; g.beginPath(); g.moveTo(x - side * 44 * s, y - 84 * s); g.lineTo(x + side * 40 * s, y - 70 * s); g.stroke(); }
  }
  function mouth(g, x, y, s, k, o = {}) {
    const ink = '#2a160c'; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = 9 * s;
    if (k === 'w') { g.beginPath(); g.moveTo(x - 34 * s, y - 4 * s); g.quadraticCurveTo(x - 17 * s, y + 20 * s, x, y); g.quadraticCurveTo(x + 17 * s, y + 20 * s, x + 34 * s, y - 4 * s); g.stroke(); }
    else if (k === 'flat') { g.beginPath(); g.moveTo(x - 26 * s, y + 6 * s); g.lineTo(x + 26 * s, y + 6 * s); g.stroke(); }
    else if (k === 'frown') { g.beginPath(); g.moveTo(x - 28 * s, y + 18 * s); g.quadraticCurveTo(x, y - 6 * s, x + 28 * s, y + 18 * s); g.stroke(); }
    else if (k === 'smile') { g.beginPath(); g.moveTo(x - 44 * s, y - 6 * s); g.quadraticCurveTo(x, y + 40 * s, x + 44 * s, y - 6 * s); g.stroke(); }
    else { const big = k === 'open' ? 1 : k === 'grin' ? 1.25 : k === 'shout' ? 1.35 : .55; const rx = (k === 'grin' ? 48 : 30) * s * big, ry = 30 * s * big;
      g.fillStyle = '#4a1418'; g.beginPath(); if (k === 'grin') { g.moveTo(x - rx, y - 6 * s); g.quadraticCurveTo(x, y + ry * 2.2, x + rx, y - 6 * s); g.closePath(); } else g.ellipse(x, y + ry * .7, rx, ry, 0, 0, 7); g.fill();
      g.save(); g.clip(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(x, y + ry * 1.6, rx * .8, ry * .7, 0, 0, 7); g.fill(); g.restore(); g.stroke(); }
    if (o.teeth) { g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 4 * s; for (const sx of [-1, 1]) { g.beginPath(); g.rect(x + (sx < 0 ? -15 : 1) * s, y - 4 * s, 14 * s, 20 * s); g.fill(); g.stroke(); } }
  }
  const hamFace = (o) => { const k = 'h' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 512), g = c.getContext('2d');
    g.fillStyle = '#fff2dc'; g.beginPath(); g.ellipse(256, 350, 190, 140, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(256, 175, 60, 80, 0, 0, 7); g.fill();
    if (o.blush) { g.fillStyle = `rgba(255,110,130,${.55 * o.blush})`; for (const x of [120, 392]) { g.beginPath(); g.ellipse(x, 320, 52, 30, 0, 0, 7); g.fill(); } }
    eye(g, 160, 222, 1.12, o.eye || 'open', { side: -1, look: o.look, iris: '#5a2e14' }); eye(g, 352, 222, 1.12, o.eye || 'open', { side: 1, look: o.look, iris: '#5a2e14' });
    g.strokeStyle = 'rgba(70,40,20,.75)'; g.lineWidth = 5; g.lineCap = 'round'; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(256 + sx * 70, 318 + i * 14); g.lineTo(256 + sx * 170, 300 + i * 26); g.stroke(); }
    g.fillStyle = '#ff8fa0'; g.strokeStyle = '#7a3a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(232, 296); g.quadraticCurveTo(256, 288, 280, 296); g.quadraticCurveTo(268, 322, 256, 324); g.quadraticCurveTo(244, 322, 232, 296); g.fill(); g.stroke();
    mouth(g, 256, 338, 1.1, o.mouth || 'w', { teeth: ['open', 'grin', 'shout', 'o'].includes(o.mouth) });
    if (o.sweat) { g.fillStyle = '#8fe0ff'; g.strokeStyle = '#2a7ab0'; g.lineWidth = 5; g.beginPath(); g.moveTo(440, 96); g.quadraticCurveTo(470, 150, 440, 166); g.quadraticCurveTo(410, 150, 440, 96); g.fill(); g.stroke(); }
    return cache[k] = T(c); };
  const eyeTex = (o) => { const k = 'e' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 256), g = c.getContext('2d');
    if (o.blush) { g.fillStyle = 'rgba(255,110,130,.5)'; for (const x of [70, 442]) { g.beginPath(); g.ellipse(x, 200, 44, 24, 0, 0, 7); g.fill(); } }
    eye(g, 150, 128, 1.05, o.eye || 'open', { side: -1, look: o.look, iris: o.iris, lidC: o.lidC }); eye(g, 362, 128, 1.05, o.eye || 'open', { side: 1, look: o.look, iris: o.iris, lidC: o.lidC });
    if (o.tear) { g.fillStyle = '#8fe0ff'; for (const x of [150, 362]) { g.beginPath(); g.ellipse(x + 30, 196, 12, 22, 0, 0, 7); g.fill(); } }
    return cache[k] = T(c); };
  const mouthTex = (kind) => { const k = 'm' + kind; if (cache[k]) return cache[k]; const c = canvas(256, 128), g = c.getContext('2d'); mouth(g, 128, 40, 1.15, kind, {}); if (kind === 'tongue') { g.fillStyle = '#ff7a8a'; g.strokeStyle = '#2a160c'; g.lineWidth = 7; g.beginPath(); g.roundRect(104, 40, 48, 70, 22); g.fill(); g.stroke(); mouth(g, 128, 36, 1.15, 'w', {}); } return cache[k] = T(c); };
  const planeM = () => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .8 });
  const setMap = (m, tx) => { if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } };
  const talkM = (t, on, a = 'open', b = 'o', hz = 9) => on ? ((Math.sin(t * hz * 2) > -.1) ? a : b) : null;

  // ================= Peanut the hamster =================
  const fur = mat('#e9a04e', { roughness: .95 }), furL = mat('#f4b866', { roughness: .95 }), cream = mat('#fff2dc', { roughness: .95 }), pink = mat('#f7a8a4', { roughness: .8 }), redM = mat('#d8262e', { roughness: .8 }), whiteM = mat('#ffffff', { roughness: .9 });
  const HM = reg(new THREE.Group()); const HB = new THREE.Group(); HM.add(HB); const hu = {};
  { HB.add(RB(1.3, 1.05, 1.25, fur, 0, .62, 0, .4));
    hu.fm = planeM(); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 1.22), hu.fm); f.position.set(0, .64, .632); HB.add(f);
    for (const s of [-1, 1]) { HB.add(RB(.42, .4, .5, furL, s * .6, .48, .25, .18)); const ear = new THREE.Group(); ear.position.set(s * .42, 1.12, .02); ear.rotation.z = -s * .25; ear.add(RB(.36, .36, .16, fur, 0, 0, 0, .08)); ear.add(RB(.22, .22, .05, pink, 0, 0, .08, .04)); HB.add(ear); }
    hu.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .38, .5, .5); a.add(RB(.2, .34, .2, pink, 0, -.12, 0, .08)); HB.add(a); return a; });
    hu.legs = [[-1, .35], [1, .35], [-1, -.35], [1, -.35]].map(([s, z]) => { const l = new THREE.Group(); l.position.set(s * .36, .14, z); l.add(RB(.26, .16, .34, pink, 0, -.06, .05, .06)); HM.add(l); return l; });
    HB.add(RB(.14, .14, .2, pink, 0, .35, -.66, .06));
    hu.hat = new THREE.Group(); hu.hat.position.set(.12, 1.12, .02); hu.hat.rotation.z = -.25; HB.add(hu.hat);
    hu.hat.add(RB(.86, .2, .78, whiteM, 0, 0, 0, .09)); const cn = new THREE.Mesh(new THREE.ConeGeometry(.44, .9, 4), redM); cn.rotation.y = PI / 4; cn.position.y = .5; hu.hat.add(cn); hu.tip = new THREE.Group(); hu.tip.position.set(0, .9, 0); hu.hat.add(hu.tip); hu.tip.add(RB(.24, .24, .24, whiteM, .08, .06, 0, .1));
    hu.shades = new THREE.Group(); { const k = mat('#14131a', { roughness: .15 }); for (const s of [-1, 1]) hu.shades.add(RB(.42, .3, .06, k, s * .25, 0, 0, .06)); hu.shades.add(box(.2, .06, .05, k, 0, .06, 0)); } hu.shades.position.set(0, .83, .67); HB.add(hu.shades);
    hu.mug = new THREE.Group(); hu.mug.add(RB(.3, .34, .3, mat('#3f8fe0'), 0, 0, 0, .06)); hu.mug.add(box(.24, .05, .24, mat('#6a3a1e'), 0, .16, 0)); hu.mug.add(RB(.08, .2, .14, mat('#3f8fe0'), .18, 0, 0, .03)); HB.add(hu.mug);
  }
  const PS = .62;
  // p: { run (phase), up (0..1 stand on hind legs), arms: 'down'|'cross'|'out'|'wave'|'cheeks'|'point'|'mug', face {...}, yaw, roll, hat, shades }
  function ham(t, x, y, z, ry, p = {}) { HM.visible = true; HM.position.set(x, y, z); HM.rotation.set(0, ry, 0); HM.scale.setScalar(PS * (p.s || 1));
    const run = p.run; const up = p.up || 0; HB.position.set(0, 0, 0); HB.rotation.set(-up * .55 + (p.pitch || 0), p.yaw || 0, p.roll || 0);
    if (run != null) { HB.position.y = Math.abs(Math.sin(run)) * .08; HB.rotation.x += Math.sin(run * 2) * .04; hu.legs.forEach((l, i) => { l.rotation.x = Math.sin(run + (i % 2) * PI + (i > 1 ? PI / 2 : 0)) * .9; l.position.y = .14 + Math.max(0, Math.sin(run + (i % 2) * PI)) * .08; }); }
    else hu.legs.forEach((l, i) => { l.rotation.x = 0; l.position.y = .14; });
    const A = p.arms || 'down'; const [aL, aR] = hu.arms;
    const set = (a, rx, ry2, rz) => a.rotation.set(rx, ry2, rz);
    if (A === 'cross') { set(aL, -1.5, 0, -1.25); set(aR, -1.5, 0, 1.25); aL.position.z = aR.position.z = .62; }
    else if (A === 'out') { set(aL, -.4, 0, -1.4 - Math.sin(t * 14) * .15); set(aR, -.4, 0, 1.4 + Math.sin(t * 14) * .15); aL.position.z = aR.position.z = .5; }
    else if (A === 'wave') { set(aL, 0, 0, -.2); set(aR, -.3, 0, 2.4 + Math.sin(t * 12) * .4); aL.position.z = aR.position.z = .5; }
    else if (A === 'cheeks') { set(aL, -2.3, 0, -.6); set(aR, -2.3, 0, .6); aL.position.z = aR.position.z = .55; }
    else if (A === 'point') { set(aL, 0, 0, -.2); set(aR, -1.7 + Math.sin(t * 8) * .1, 0, .2); aL.position.z = aR.position.z = .5; }
    else if (A === 'mug') { set(aL, -.3, 0, -.3); set(aR, -1.3, 0, .2); aL.position.z = aR.position.z = .6; }
    else if (run != null) { set(aL, Math.sin(run + PI) * .8 - .4, 0, 0); set(aR, Math.sin(run) * .8 - .4, 0, 0); aL.position.z = aR.position.z = .5; }
    else { set(aL, -.25, 0, -.12); set(aR, -.25, 0, .12); aL.position.z = aR.position.z = .5; }
    hu.hat.rotation.set(0, 0, -.25 + (p.hatR || 0)); hu.tip.rotation.z = Math.sin(t * 6) * .15 + (run != null ? Math.sin(run * 2) * .25 : 0) - (p.hatR || 0) * .8;
    hu.shades.visible = !!p.shades; hu.mug.visible = A === 'mug'; hu.mug.position.set(.55, .38, .8); hu.hat.visible = p.hat !== false;
    setMap(hu.fm, hamFace({ eye: 'open', mouth: 'w', ...(p.face || {}) })); HM.updateMatrixWorld(true); }
  // wheel + present
  const WR = 1.25;
  const WH = reg(new THREE.Group()); const wheel = new THREE.Group(); const wm = mat('#b9c4d0', { roughness: .7 }), wm2 = mat('#59a8e8', { roughness: .7 });
  { WH.add(RB(1.9, .16, 1.4, wm2, 0, .08, 0, .06)); for (const s of [-1, 1]) { const p = box(.12, WR + .35, .12, wm, s * .66, (WR + .35) / 2, 0); WH.add(p); }
    wheel.position.y = WR + .3; WH.add(wheel); wheel.add(box(1.5, .1, .1, wm, 0, 0, 0));
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; wheel.add(box(1.05, .07, .07, wm, 0, Math.cos(a) * WR, Math.sin(a) * WR)); for (const s of [-1, 1]) { const rimSeg = box(.08, .12, WR * 2 * Math.sin(PI / 18) + .04, wm2, s * .53, Math.cos(a + PI / 18) * WR, Math.sin(a + PI / 18) * WR); rimSeg.rotation.x = -(a + PI / 18); wheel.add(rimSeg); } }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const sp = box(.05, WR * 2, .05, wm, s * .53, 0, 0); sp.rotation.x = i * PI / 4; wheel.add(sp); } }
  const GIFT = reg(new THREE.Group()); { GIFT.add(RB(2.9, 1.5, 1.9, mat('#d8262e', { roughness: .7 }), 0, .75, 0, .08)); const gd = mat('#ffc634', { roughness: .45, metalness: .1 }); GIFT.add(box(.3, 1.54, 1.94, gd, -1.1, .75, 0)); GIFT.add(box(2.94, 1.54, .3, gd, 0, .75, -.55)); for (const s of [-1, 1]) { const b = RB(.6, .36, .26, gd, -.75 + s * .3, 1.6, -.62, .1); b.rotation.z = s * .5; GIFT.add(b); } }
  const GP = V(5, 0, 19.2), WX = -.55, PX = .65, GTOP = 1.5; // gift spot, wheel x offset, Peanut x offset (on the gift top)
  function gift(t, spin, wheelOn = true) { GIFT.visible = true; GIFT.position.copy(GP); GIFT.rotation.set(0, 0, 0); WH.visible = wheelOn; WH.position.set(GP.x + WX, GTOP, GP.z); WH.scale.setScalar(PS); wheel.rotation.x = spin; }
  const inWheel = V(GP.x + WX, GTOP + (.3 + .06) * PS + .02, GP.z);

  // ================= dog, cow =================
  const DG = reg(new THREE.Group()); const du = {}; { const g1 = mat('#d99a52', { roughness: .9 }), g2 = mat('#f2c88e', { roughness: .9 }), k = mat('#1c1410', { roughness: .3 }), col = mat('#d8262e');
    DG.add(RB(1.35, 1.25, 2.5, g1, 0, 1.75, 0, .3)); du.legs = [[-1, .8], [1, .8], [-1, -.8], [1, -.8]].map(([s, z]) => { const l = new THREE.Group(); l.position.set(s * .42, 1.25, z); l.add(RB(.42, 1.2, .42, g1, 0, -.6, 0, .1)); l.add(RB(.48, .22, .55, g2, 0, -1.15, .06, .08)); DG.add(l); return l; });
    du.head = new THREE.Group(); du.head.position.set(0, 2.75, 1.25); DG.add(du.head); du.head.add(RB(1.4, 1.3, 1.3, g1, 0, .35, .1, .3)); du.head.add(RB(.9, .62, .66, g2, 0, -.02, .88, .2)); du.head.add(RB(.34, .24, .2, k, 0, .22, 1.22, .08));
    du.em = planeM(); const e = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .65), du.em); e.position.set(0, .62, .76); du.head.add(e); du.mm = planeM(); const mo = new THREE.Mesh(new THREE.PlaneGeometry(.8, .4), du.mm); mo.position.set(0, -.12, 1.215); du.head.add(mo);
    du.ears = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .72, .78, .1); a.add(RB(.26, 1.0, .7, mat('#b87a3a', { roughness: .9 }), 0, -.45, 0, .1)); du.head.add(a); return a; });
    DG.add(RB(1.5, .3, .9, col, 0, 2.45, 1.0, .1)); DG.add(RB(.3, .3, .1, mat('#ffc634'), 0, 2.2, 1.46, .05));
    du.tail = new THREE.Group(); du.tail.position.set(0, 2.2, -1.2); du.tail.add(RB(.26, .26, 1.0, g1, 0, .2, -.45, .1)); DG.add(du.tail); }
  function dog(t, x, z, ry, p = {}) { DG.visible = true; DG.position.set(x, 0, z); DG.rotation.set(0, ry, 0); DG.scale.setScalar(p.s || .8); du.tail.rotation.set(.5, Math.sin(t * (p.wag || 14)) * .7, 0); du.head.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0); du.ears.forEach((e, i) => e.rotation.z = (i ? -1 : 1) * (.1 + Math.abs(Math.sin(t * 7)) * (p.flap || .05)));
    du.legs.forEach((l, i) => l.rotation.x = p.hop ? Math.sin(t * 16 + i) * .4 : 0); DG.position.y = p.hop ? Math.abs(Math.sin(t * 8)) * .5 : 0;
    setMap(du.em, eyeTex({ eye: 'open', iris: '#5a2e14', lidC: '#d99a52', ...(p.face || {}) })); setMap(du.mm, mouthTex(p.mouth || 'tongue')); }
  const CW = reg(new THREE.Group()); const cu = {}; { const pc = canvas(256, 256), g = pc.getContext('2d'), r = rng(5); g.fillStyle = '#f6f4f0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1e1c22'; for (let i = 0; i < 6; i++) { g.beginPath(); const x = r() * 256, y = r() * 256; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, R = 26 + r() * 22; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.fill(); }
    const pm = new THREE.MeshStandardMaterial({ map: T(pc), roughness: .9 }), wM = mat('#f6f4f0', { roughness: .9 }), pk = mat('#f2a0a8', { roughness: .8 }), hv = mat('#3a2a22'), hn = mat('#f2e6c8');
    { const b = new THREE.Mesh(RG(2.4, 2.2, 4.0, .35), pm); b.position.set(0, 2.9, 0); CW.add(b); } for (const [s, z] of [[-1, 1.4], [1, 1.4], [-1, -1.4], [1, -1.4]]) { CW.add(RB(.6, 1.9, .6, wM, s * .8, .95, z, .1)); CW.add(RB(.66, .35, .66, hv, s * .8, .17, z, .06)); }
    cu.head = new THREE.Group(); cu.head.position.set(0, 3.7, 2.15); CW.add(cu.head); { const b = new THREE.Mesh(RG(1.8, 1.7, 1.6, .3), pm); b.position.set(0, .2, .2); cu.head.add(b); } cu.head.add(RB(1.6, .9, .55, pk, 0, -.42, 1.1, .2));
    for (const s of [-1, 1]) { cu.head.add(RB(.2, .14, .1, mat('#8a3a44'), s * .32, -.3, 1.39, .04)); const h = RB(.24, .62, .24, hn, s * .62, 1.25, .1, .08); h.rotation.z = -s * .4; cu.head.add(h); const e = RB(.62, .3, .36, wM, s * 1.05, .6, .1, .1); e.rotation.z = s * .3; cu.head.add(e); }
    cu.em = planeM(); const e = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .75), cu.em); e.position.set(0, .48, 1.01); cu.head.add(e); cu.mm = planeM(); const mo = new THREE.Mesh(new THREE.PlaneGeometry(.9, .45), cu.mm); mo.position.set(0, -.72, 1.385); cu.head.add(mo);
    CW.add(RB(1.9, .3, .5, mat('#d8262e'), 0, 3.1, 1.9, .1)); cu.bell = RB(.5, .55, .5, mat('#ffc634', { roughness: .3, metalness: .5 }), 0, 2.65, 2.15, .12); CW.add(cu.bell); cu.tail = new THREE.Group(); cu.tail.position.set(0, 3.6, -2); cu.tail.add(box(.16, 1.8, .16, wM, 0, -.9, -.1)); CW.add(cu.tail); }
  function cow(t, x, z, ry, p = {}) { CW.visible = true; CW.position.set(x, 0, z); CW.rotation.set(0, ry, 0); CW.scale.setScalar(p.s || .9); cu.tail.rotation.z = Math.sin(t * 2) * .2; cu.head.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0); cu.bell.rotation.z = Math.sin(t * 3) * .1;
    setMap(cu.em, eyeTex({ eye: 'tired', iris: '#3a2416', lidC: '#f6f4f0', ...(p.face || {}) })); setMap(cu.mm, mouthTex(p.mouth || (Math.sin(t * 5) > 0 ? 'w' : 'flat'))); }
  // a couple of cats on shoulders / in arms
  const CT = []; for (const col of ['#f0a04a', '#7a7480']) { const g = reg(new THREE.Group()); const m = mat(col, { roughness: .9 }); g.add(RB(.9, .7, 1.3, m, 0, .4, 0, .2)); g.add(RB(.9, .8, .75, m, 0, .95, .55, .2)); for (const s of [-1, 1]) g.add(box(.22, .3, .12, m, s * .28, 1.42, .55)); const fm = planeM(); fm.map = eyeTex({ eye: col === '#7a7480' ? 'tired' : 'happy', iris: '#3a8a3a', lidC: col }); const f = new THREE.Mesh(new THREE.PlaneGeometry(.8, .4), fm); f.position.set(0, 1.0, .935); g.add(f); const tl = box(.16, .16, 1.0, m, 0, .5, -.9); tl.rotation.x = .6; g.add(tl); CT.push(g); }

  // ================= people =================
  const girl = reg(makeAvatar({ seed: 81, skin: '#b07850', hair: 'pigtails', hairColor: '#1c1412', iris: '#3f7a3a', shirt: { style: 'jacket', base: '#d63a3a', inner: '#fff4e2', trim: '#8e1f24', emblem: '#ffd23e' }, sleeve: '#d63a3a', pants: '#2d3b6e', shoes: '#7a4526' })); girl.userData.bl = blob(girl, 3.2);
  const beanie = (av, col, pom = '#ffffff') => { const h = av.userData.head; h.add(RB(1.72, .7, 1.62, mat(col, { roughness: .95 }), 0, 1.5, -.02, .2)); h.add(RB(1.8, .3, 1.7, mat(pom, { roughness: .95 }), 0, 1.16, -.02, .1)); h.add(RB(.48, .48, .48, mat(pom, { roughness: .95 }), 0, 2.0, -.05, .2)); };
  const scarf = (av, col) => { const u = av.userData; u.torso.add(RB(2.12, .42, 1.16, mat(col, { roughness: .95 }), 0, .84, 0, .14)); u.torso.add(RB(.5, 1.0, .16, mat(col, { roughness: .95 }), .5, .25, .58, .06)); };
  beanie(girl, '#2f9e5a'); scarf(girl, '#2f9e5a');
  const hc = ['#3f7fd0', '#e8a52e', '#8a4fc0', '#d8262e', '#2fa08a', '#e06a9a', '#5a6a7a', '#c9542e', '#3f9e4a', '#4a5fb0', '#b0303a', '#e0b030'];
  crowd.forEach((c, i) => { if (i % 3 !== 2) beanie(c, hc[i], i % 2 ? '#ffffff' : '#f2e0c0'); scarf(c, hc[(i + 5) % 12]); });
  function stand(av, x, y, z, ry, p = {}, o = {}) { av.visible = true; av.rotation.order = 'YXZ'; av.position.set(x, y, z); av.rotation.set(o.pitch || 0, ry, o.roll || 0); av.scale.setScalar(o.s || 1); poseAvatar(av, { expr: 'neutral', ...p }); const u = av.userData; if (o.arms) { if (o.arms[0]) u.armL.rotation.set(...o.arms[0]); if (o.arms[1]) u.armR.rotation.set(...o.arms[1]); } if (o.legs) { u.legL.rotation.set(...o.legs[0]); u.legR.rotation.set(...o.legs[1]); } av.updateMatrixWorld(true); }
  const G0 = V(5, 0, 17.2);
  // crowd spots: around the front of the tree, facing out (towards the cameras)
  const SPOTS = [[-40, 20], [-24, 21.5], [-62, 18], [36, 21], [52, 18.5], [-82, 19.5], [70, 21], [88, 19], [-100, 21], [104, 21], [-8, 23.5], [26, 25]].map(([a, R]) => [Math.sin(a * PI / 180) * R, Math.cos(a * PI / 180) * R, a * PI / 180]);
  function crowdAt(t, mood = 'neutral', skip = [], look = null) { crowd.forEach((c, i) => { if (skip.includes(i)) return; const [x, z, a] = SPOTS[i]; const ry = look ? Math.atan2(look.x - x, look.z - z) : a * .6;
    const ph = t * 8 + i; let p = { expr: 'happy', bob: Math.sin(t * 2 + i) * .03 };
    if (mood === 'shock') p = { expr: 'shock', armsOut: .25 }; else if (mood === 'cheer') p = { expr: 'laugh', armsUp: .8 + Math.sin(ph) * .15, bob: Math.abs(Math.sin(ph)) * .2 }; else if (mood === 'up') p = { expr: 'happy', pitch: -.35 }; else if (mood === 'cry') p = { expr: i % 2 ? 'laugh' : 'happy', belly: i % 3 === 0 ? 1 : 0 }; else if (mood === 'dark') p = { expr: 'worried', pitch: -.1 };
    stand(c, x, 0, z, ry, p); }); }
  function ring(t, k = 1) { const n = crowd.length + 1; crowd.forEach((c, i) => { const a = i / n * PI * 2 + t * .42 * k; const R = 15.5 + (i % 2) * 1.4; const ph = t * 10 + i; stand(c, Math.sin(a) * R, Math.abs(Math.sin(ph)) * .25, Math.cos(a) * R, a + PI / 2, { walk: ph, walkAmp: .9, expr: i % 3 ? 'laugh' : 'happy', bob: Math.abs(Math.sin(ph)) * .1 }); }); const a = crowd.length / n * PI * 2 + t * .42 * k, ph = t * 10; stand(girl, Math.sin(a) * 16, Math.abs(Math.sin(ph)) * .25, Math.cos(a) * 16, a + PI / 2, { walk: ph, walkAmp: .9, expr: 'laugh' }); return a; }

  // ================= particles + HUD helpers =================
  const flakes = particles(650, new THREE.Color(1.1, 1.2, 1.4), .26, true, .85); mine.push(flakes);
  function snowfall(t, c, R = 26) { flakes.visible = true; updParticles(flakes, s => { const fall = (t * (1.3 + s[2]) + s[3] * 30) % 30; return [c.x + (s[0] - .5) * R * 2 + Math.sin(t * .7 + s[1] * 20), c.y + 18 - fall, c.z + (s[1] - .5) * R * 2]; }); }
  const sparkle = (c, t, Rr, h, op = 1) => { sparks.visible = true; sparks.material.opacity = op; updParticles(sparks, s => { const a = s[0] * 6.283 + t * .4, r = Rr * Math.sqrt(s[1]); return [c.x + Math.cos(a) * r, c.y + ((s[2] + t * (.06 + s[3] * .1)) % 1) * h, c.z + Math.sin(a) * r]; }); };
  function tag(str, a, y = .13, col = '#ffffff', size = 120, x = .5, rot = -.05) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W * x, H * y); hg.scale(z * s, z * s); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  const hearts = (lt, n = 6, cx = .5, cy = .36) => () => { const z = W / 1080; for (let i = 0; i < n; i++) { const k = (lt * .7 + i / n) % 1; hg.save(); hg.globalAlpha = Math.sin(k * PI); hg.translate(W * (cx + Math.sin(i * 2.3) * .28), H * (cy - k * .16) ); hg.scale(z * (.6 + (i % 3) * .25), z * (.6 + (i % 3) * .25)); hg.fillStyle = '#ff4f6f'; hg.strokeStyle = '#000'; hg.lineWidth = 7; hg.beginPath(); hg.moveTo(0, 30); hg.bezierCurveTo(-60, -10, -30, -60, 0, -28); hg.bezierCurveTo(30, -60, 60, -10, 0, 30); hg.fill(); hg.stroke(); hg.restore(); } };
  const tears = (lt, pts) => () => { const z = W / 1080; pts.forEach(([x, y], i) => { const k = (lt * 1.5 + i * .37) % 1; hg.save(); hg.globalAlpha = 1 - k; hg.translate(W * x, H * (y + k * .07)); hg.scale(z, z); hg.fillStyle = '#6fd0ff'; hg.strokeStyle = '#1a6fa8'; hg.lineWidth = 5; hg.beginPath(); hg.moveTo(0, -34); hg.quadraticCurveTo(26, 6, 0, 22); hg.quadraticCurveTo(-26, 6, 0, -34); hg.fill(); hg.stroke(); hg.restore(); }); };
  const zap = (lt) => () => { if (lt < 0 || lt > .35) return; hg.save(); hg.fillStyle = `rgba(255,240,200,${.35 * (1 - lt / .35)})`; hg.fillRect(0, 0, W, H); hg.restore(); };

  // ================= power + env =================
  let GK = 1; let PW = { tree: 1, garl: 1, win: 1, lan: 1, star: 1, fill: 1, dark: 0 };
  function post() { const P = PW; scene.userData.winMat.emissiveIntensity = mix(.05, 2.2, P.win); for (const l of lanterns) l.intensity = 60 * P.lan; for (const [m, b] of powered) m.emissiveIntensity = b * mix(.03, 1, P.lan);
    starM.emissiveIntensity = mix(.02, 2.2, P.star) * (GK > 0 ? 1 : .3); starGlow.material.opacity = P.star * .9 * GK; treeL.intensity = 70 * Math.max(P.tree * P.fill, P.star * .6);
    hemi.intensity = mix(.95, .78, P.dark); renderer.toneMappingExposure = mix(1.08, 1.12, P.dark); scene.fog.color.set('#1c2644'); skyM.uniforms.stars.value = 1; }
  const flick = (t, t0, d = .35) => t < t0 ? 1 : t > t0 + d ? 0 : ((Math.sin((t - t0) * 90) > .2) ? .9 : .1) * (1 - (t - t0) / d);
  function power(t) { const P = { tree: 1, garl: 1, win: 1, lan: 1, star: 1, fill: 1, dark: 0 };
    if (t >= 27.95 && t < 43.0) { const T0 = 27.95; P.tree = flick(t, T0); P.star = flick(t, T0 + .05); P.garl = flick(t, T0 + .2); P.win = flick(t, T0 + .4); P.lan = flick(t, T0 + .55); P.dark = 1 - Math.min(P.tree, P.lan);
      if (t >= 30.75 && t < 32.45) { const k = t < 31.4 ? ((Math.sin(t * 70) > .3) ? .25 + (t - 30.75) : .05) : 1; P.tree = P.star = P.garl = P.win = P.lan = k; P.dark = 1 - k; }
      if (t >= 32.45) { const k = flick(t, 32.45, .12); P.tree = P.star = P.garl = P.win = P.lan = k; P.dark = 1 - k; } }
    if (t >= 43.0 && t < 44.95) { P.fill = eIO(lin(43.2, 44.9, t)); P.tree = 1; P.star = 0; P.garl = P.win = P.lan = 0; P.dark = 1 - P.fill * .6; }
    if (t >= 44.95 && t < 46.2) { const k = lin(44.95, 45.6, t); P.garl = sm(0, .5, k); P.win = sm(.3, .8, k); P.lan = sm(.5, 1, k); P.dark = 1 - P.lan; }
    PW = P; return P; }

  // ================= captions =================
  const CAPS = [
    [0, 2.3, 'IN THIS TOWN, *ANIMALS* CAN *TALK*.'], [2.4, 4.05, 'BUT ONLY FOR *ONE MINUTE*.'], [4.15, 5.95, 'AT MIDNIGHT, ON *CHRISTMAS EVE*.'], [6.05, 7.7, 'EVERYBODY BRINGS THEIR *PETS*.'],
    [7.8, 9.5, 'THIS IS MY HAMSTER, *PEANUT*.'], [9.6, 11.2, 'HE NEVER STOPS *RUNNING*.'], [11.3, 12.6, '*BONG!*'], [12.7, 14.3, '"I *LOVE* YOU!"'], [14.4, 15.8, 'EVERYBODY *CRIED*.'],
    [15.9, 17.3, '"...*MOO*."'], [17.4, 18.8, 'SHE *WASTED* IT.'], [18.9, 20.3, 'THEN PEANUT *STOPPED*.'], [20.4, 22.1, '"WE NEED TO *TALK*."'], [22.2, 24.3, '"THREE YEARS I\'VE BEEN *RUNNING*."'],
    [24.4, 26.2, '"WHERE ARE WE *GOING*?!"'], [26.3, 27.8, '"I *QUIT*."'], [27.9, 29.7, 'AND EVERY LIGHT IN TOWN WENT *OUT*.'], [29.8, 31.3, 'I SPUN HIS *WHEEL*...'], [31.4, 32.35, '*ON.*'], [32.45, 33.35, '*OFF.*'],
    [33.45, 35.5, 'HIS WHEEL WAS POWERING THE *WHOLE TOWN*.'], [35.6, 37.1, 'FOR *THREE YEARS*.'], [37.2, 39.3, 'AND NOBODY EVER SAID *THANK YOU*.'], [39.4, 41.1, '"*THANK YOU*, PEANUT."'],
    [41.2, 42.9, 'THEN THE *WHOLE TOWN* SAID IT.'], [43.0, 44.85, 'AND THEN WE ALL STARTED *RUNNING*.'], [44.95, 46.9, 'THE TREE HAS NEVER BEEN *BRIGHTER*.'], [47.0, 48.9, 'PEANUT GOT THE *BEST SEAT*.'],
    [49.0, 51.1, 'NEXT YEAR, HE ONLY SAID *ONE WORD*.'], [51.2, 53.3, '"*FASTER.*"'],
  ];
  const DURATION = 54.0;
  const SEGMENTS = [0, 2.4, 4.15, 6.05, 7.8, 9.6, 11.3, 12.7, 14.4, 15.9, 17.4, 18.9, 20.4, 22.2, 24.4, 26.3, 27.9, 29.8, 33.45, 35.6, 37.2, 39.4, 41.2, 43.0, 44.95, 47.0, 49.0, 51.2, 54.0];

  const KEY = (i = 1.4, c = '#ffe2c0') => keyFrom(-5, 6, 7, i, c);
  const RIM = (i = 2.2) => rim(V(0, 30, -30), V(0, 4, 18), i, '#ffcf8a');
  const runPh = t => t * 17;
  const bulbsOn = (t) => { setTreeLights(t, PW.tree, PW.fill); setGarl(t, PW.garl); };

  function frame(t) {
    for (const o of mine) o.visible = false; for (const c of CT) c.visible = false;
    TR.visible = true; gBulbs.visible = true; mine.forEach(o => { if (o.isLineSegments) o.visible = true; });
    const P = power(t); bulbsOn(t); clock(59 + (t > 11.35 ? 1 : 0)); E.gold.intensity = 0; E.fx.intensity = 0;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .65; GK = 1;
    const peanutRun = (lt, face = {}) => { ham(t, inWheel.x, inWheel.y, inWheel.z, 0, { run: runPh(t), face: { eye: 'tired', mouth: 'w', ...face } }); };
    if (t < 2.4) { // A1 Peanut close-up in his wheel, tree lights behind
      gift(t, -t * 9); ham(t, GP.x + PX, GTOP, GP.z, -.15, { up: .55, arms: t > 1.1 ? 'wave' : 'down', face: { eye: t < 1.1 ? 'shock' : 'happy', mouth: talkM(t, t > .15 && t < 2.1, 'open', 'o', 6) || 'w' } });
      stand(girl, G0.x, 0, G0.z, 0, { expr: 'happy', pitch: .35 }); snowfall(t, V(4, 0, 13), 9);
      cam(V(GP.x + PX + .5 - t * .1, GTOP + .7, GP.z + 2.6 - t * .12), V(GP.x + PX, GTOP + .28, GP.z), 42); keyFrom(-2, 2.5, 4, 1.7, '#fff0d8'); rim(V(-4, 18, -20), V(GP.x, 2, GP.z), 3, '#ffbf6a'); bloomS = .75;
    } else if (t < 4.15) { // A2 wide: the snowy square, the giant tree, the crowd
      const lt = t - 2.4; crowdAt(t, 'neutral'); gift(t, -t * 9); peanutRun(lt); stand(girl, G0.x, 0, G0.z, .1, { expr: 'happy' }); dog(t, -7.2, 19, .2); cow(t, -15, 9.5, .5); snowfall(t, V(0, 10, 20), 34);
      cam(V(-6 + lt * 3, 15 + lt * 1.5, 40 - lt * 2), V(0, 15, 0), 56); KEY(1.2); RIM(2.5); sparkle(V(0, 0, 0), t, 14, 40, .35);
    } else if (t < 6.05) { // A3 the clock: 11:59
      const lt = t - 4.15; snowfall(t, V(0, 26, -40), 12); cam(V(13 - lt * .8, 27 + lt * .5, -19), V(0, 37, -45), 44); keyFrom(4, 2, 8, 1.1, '#ffe2c0'); rim(V(0, 50, -20), V(0, 35, -45), 1.5, '#a8bcff');
    } else if (t < 7.8) { // A4 everybody brings their pets
      const lt = t - 6.05; crowdAt(t, 'neutral', [0, 3]); stand(crowd[0], -9.6, 0, 17.4, .35, { expr: 'happy' }); dog(t, -7.2, 19, .2, { face: { eye: 'happy' }, hop: 0 }); stand(crowd[3], -18.6, 0, 11.2, .55, { expr: 'smile' }); cow(t, -15, 9.5, .5);
      CT[0].visible = true; CT[0].position.set(-3.2, 4.2, 22.6); CT[0].rotation.set(0, .2, 0); CT[0].scale.setScalar(.85); stand(crowd[10], -3.3, 0, 21.5, .1, { expr: 'happy' }, { arms: [[-1.2, 0, .3], [-1.2, 0, -.3]] });
      CT[1].visible = true; CT[1].position.set(-23.2, 5.0, 8.5); CT[1].rotation.set(0, .9, 0); CT[1].scale.setScalar(.75);
      snowfall(t, V(-10, 0, 18), 18); cam(V(-5.5 - lt * .8, 6.5, 33.5 - lt * .6), V(-11, 3.6, 14), 50); KEY(1.4); RIM(2.4);
    } else if (t < 9.6) { // A5 this is my hamster, Peanut
      const lt = t - 7.8; gift(t, -t * 9); peanutRun(lt, { eye: 'tired' }); stand(girl, G0.x, 0, G0.z, 0, { expr: 'happy', wave: t * 9 }, { arms: [[-.6, 0, -.25], null] }); crowdAt(t, 'neutral', [10, 11]);
      snowfall(t, V(5, 0, 20), 12); cam(V(G0.x + .8 - lt * .3, 4.4, G0.z + 8.6 - lt * .5), V(G0.x, 3.0, G0.z + 1), 46); KEY(1.5); RIM(2.6);
    } else if (t < 11.3) { // A6 he never stops running
      const lt = t - 9.6; gift(t, -t * 13); ham(t, inWheel.x, inWheel.y, inWheel.z, 0, { run: t * 24, face: { eye: 'tired', mouth: 'flat', sweat: 1 } }); stand(girl, G0.x, 0, G0.z, 0, { expr: 'smile', pitch: .3 });
      snowfall(t, V(4, 0, 13), 8); cam(V(GP.x + WX + .8 - lt * .3, GTOP + 1.6, GP.z + 2.0), V(GP.x + WX, GTOP + .55, GP.z), 44); keyFrom(-2, 2.5, 4, 1.7, '#fff0d8'); rim(V(-4, 18, -20), V(GP.x, 2, GP.z), 3, '#ffbf6a');
      extra = tag('DAY 1,095', lin(.3, .45, lt), .14, '#ffe14a', 90, .5, -.04);
    } else if (t < 12.7) { // A7 BONG
      const lt = t - 11.3; snowfall(t, V(0, 30, -38), 16); const k = lt > .05 ? Math.exp(-(lt - .05) * 3) : 0; cam(V(8, 29, -24), V(0, 36, -45), 40 - k * 5); shk = .35 * k; flash = .25 * k;
      keyFrom(4, 2, 8, 1.2, '#ffe2c0'); rim(V(0, 50, -20), V(0, 35, -45), 1.5, '#a8bcff'); extra = tag('BONG!', lin(.05, .18, lt), .2, '#ffe14a', 170, .5, -.08);
    } else if (t < 14.4) { // B1 dog: I love you!
      const lt = t - 12.7; dog(t, -7.2, 19, .2, { face: { eye: lt > .2 ? 'happy' : 'open' }, mouth: talkM(t, lt > .05 && lt < .75, 'open', 'o', 8) || 'tongue', pitch: -.15, wag: 22 });
      stand(crowd[0], -9.6, 0, 17.4, .35, { expr: 'shock' }); snowfall(t, V(-7, 0, 21), 9);
      cam(V(-6.1, 3.0, 24.6), V(-7.0, 2.55, 19.5), 40); KEY(1.5); RIM(2.6); extra = hearts(lt, 5, .5, .3);
    } else if (t < 15.9) { // B2 everybody cried
      const lt = t - 14.4; dog(t, -7.2, 19, .2, { face: { eye: 'happy' }, mouth: 'tongue', wag: 22 }); stand(crowd[0], -8.3, 0, 18.0, .35, { expr: 'laugh', pitch: .2 }, { arms: [[-1.3, 0, .1], [-1.3, 0, -.6]] }); crowdAt(t, 'cry', [0, 3]);
      snowfall(t, V(-8, 0, 21), 14); cam(V(-5.2 + lt * .4, 5.2, 29.5 - lt * .8), V(-8.0, 3.4, 18), 46); KEY(1.4); RIM(2.4); extra = tears(lt, [[.37, .4], [.47, .41], [.7, .36], [.2, .36]]);
    } else if (t < 17.4) { // B3 cow: ...moo
      const lt = t - 15.9; cow(t, -15, 9.5, .5, { mouth: lt > .55 && lt < 1.05 ? 'o' : 'flat', face: { eye: 'tired' } }); stand(crowd[3], -18.6, 0, 11.2, .55, { expr: 'happy', pitch: -.1 }); snowfall(t, V(-14, 0, 14), 9);
      cam(V(-11.4, 4.3, 17.6), V(-14.0, 3.6, 11.4), 40); KEY(1.4); RIM(2.4);
    } else if (t < 18.9) { // B4 she wasted it
      const lt = t - 17.4; cow(t, -15, 9.5, .5, { mouth: 'w', face: { eye: 'happy' } }); stand(crowd[3], -18.6, 0, 11.2, .55, { expr: 'worried', pitch: .15 }, { arms: [null, [-2.55, 0, -.75]] }); snowfall(t, V(-14, 0, 14), 9);
      cam(V(-11.0, 5.0, 21.0), V(-16.0, 3.6, 10.8), 48); KEY(1.4); RIM(2.4); extra = tag('WAH WAH', lin(.4, .55, lt), .16, '#9fd0ff', 90, .62, .06);
    } else if (t < 20.4) { // C1 then Peanut stopped
      const lt = t - 18.9; const v = Math.max(0, 1 - lt / .6); gift(t, -(18.9 * 13 + (lt < .6 ? lt * 13 * (1 - lt / 1.2) : .6 * 13 * .5 + Math.sin((lt - .6) * 8) * .05 * Math.exp(-(lt - .6) * 3))));
      if (lt < .75) ham(t, inWheel.x, inWheel.y, inWheel.z, 0, { run: v > 0 ? t * 24 * v : null, face: { eye: lt < .35 ? 'tired' : 'open', mouth: 'flat' } });
      else { const k = eOut(lin(.75, 1.15, lt)); ham(t, mix(inWheel.x, GP.x + PX, k), GTOP + Math.sin(k * PI) * .45, GP.z, 0, { face: { eye: 'tired', mouth: 'flat' } }); }
      stand(girl, G0.x, 0, G0.z, 0, { expr: lt > .5 ? 'shock' : 'smile', pitch: .3 }); snowfall(t, V(4, 0, 13), 8);
      cam(V(GP.x + .05, GTOP + 1.1, GP.z + 3.2), V(GP.x - .1, GTOP + .75, GP.z), 44); keyFrom(-2, 2.5, 4, 1.7, '#fff0d8'); rim(V(-4, 18, -20), V(GP.x, 2, GP.z), 3, '#ffbf6a');
    } else if (t < 27.9) { // C2-C5 Peanut talks
      gift(t, -(18.9 * 13 + .6 * 13 * .5)); stand(girl, G0.x, 0, G0.z, 0, { expr: t < 26.3 ? 'shock' : 'worried', pitch: .3 }); snowfall(t, V(5, 0, 13), 8);
      const cx = GP.x + PX, cy = GTOP, cz = GP.z; let p, c;
      if (t < 22.2) { const lt = t - 20.4; p = { up: .6, face: { eye: 'tired', mouth: talkM(t, lt > .1 && lt < 1.5, 'open', 'flat', 6) || 'flat' } }; c = [V(cx + .25, cy + .55, cz + 2.1), V(cx, cy + .28, cz), 40]; }
      else if (t < 24.4) { const lt = t - 22.2; p = { up: .6, arms: 'point', face: { eye: 'tired', mouth: talkM(t, lt > .1 && lt < 1.9, 'open', 'flat', 6) || 'flat', sweat: 1 } }; c = [V(cx - .6 + lt * .15, cy + .85, cz + 2.4), V(cx, cy + .26, cz), 42]; }
      else if (t < 26.3) { const lt = t - 24.4; p = { up: .7, arms: 'out', face: { eye: 'angry', mouth: talkM(t, lt > .05 && lt < 1.3, 'shout', 'open', 7) || 'shout' }, hatR: Math.sin(t * 14) * .2 }; c = [V(cx + .1, cy + .65, cz + 2.2 - lt * .3), V(cx, cy + .28, cz), 40]; shk = .04; }
      else { const lt = t - 26.3; p = { up: .5, arms: 'cross', yaw: lt > .5 ? .5 : 0, face: { eye: lt < .5 ? 'angry' : 'closed', mouth: lt < .9 ? talkM(t, true, 'open', 'flat', 6) : 'frown' }, hatR: lt > .5 ? .5 * eOut(lin(.5, .8, lt)) : 0 }; c = [V(cx + .15, cy + .6, cz + 2.4), V(cx, cy + .28, cz), 40]; extra = tag('HMPH', lin(.6, .75, lt), .2, '#ffffff', 100, .72, .08); }
      ham(t, cx, cy, cz, 0, p); cam(...c); keyFrom(-2, 2.5, 4, 1.7, '#fff0d8'); rim(V(-4, 18, -20), V(GP.x, 2, GP.z), 3, '#ffbf6a');
    } else if (t < 29.8) { // D1 every light in town went out
      const lt = t - 27.9; crowdAt(t, lt > .6 ? 'dark' : 'up'); gift(t, 0); ham(t, GP.x + PX, GTOP, GP.z, 0, { up: .5, arms: 'cross', face: { eye: 'closed', mouth: 'frown' } }); stand(girl, G0.x, 0, G0.z, .1, { expr: 'shock' }); dog(t, -7.2, 19, .2, { face: { eye: 'shock' }, mouth: 'o' }); cow(t, -15, 9.5, .5);
      snowfall(t, V(0, 10, 20), 34); cam(V(-3 + lt * .8, 14 + lt * .5, 38.5 - lt * .8), V(0, 15, 0), 56); KEY(mix(1.2, .9, P.dark)); RIM(2.5 * (1 - P.dark) + .6);
      extra = tag('CLUNK', lin(.02, .14, lt), .18, '#ffffff', 120, .5, -.06);
    } else if (t < 33.45) { // D2 I spun his wheel... ON. OFF.
      const lt = t - 29.8; const spin = t < 30.75 ? 0 : t < 32.45 ? -eIn(lin(30.75, 31.2, t)) * (t - 30.75) * 12 : -(1.7 * 12 * .6); gift(t, spin);
      ham(t, GP.x + PX, GTOP, GP.z, 0, { up: .5, arms: 'cross', yaw: t > 31.4 ? -.4 : .4, face: { eye: t > 31.4 && t < 32.45 ? 'shock' : 'tired', mouth: t > 31.4 ? 'o' : 'frown', look: [-.8, 0] } });
      stand(girl, G0.x, 0, G0.z + .5, 0, { expr: t > 31.4 ? 'shock' : 'determined', pitch: t > 31.4 && t < 32.45 ? -.35 : .35 }, { arms: [null, t < 30.5 ? [-.4 - lt * .9, 0, .1] : [-1.25 + Math.sin(t * 14) * (t < 31.4 ? .15 : 0), 0, .15]] });
      snowfall(t, V(4, 6, 14), 18); cam(V(GP.x + 2.6, 2.2, GP.z + 6.8), V(GP.x - 1.2, 8.5, GP.z - 4), 54); keyFrom(-2, 3, 5, mix(1.6, 1.0, P.dark), '#fff0d8'); rim(V(-4, 18, -20), V(GP.x, 2, GP.z), 1 + 2 * (1 - P.dark), '#ffbf6a');
      if (t >= 31.4 && t < 32.45) { flash = .3 * Math.exp(-(t - 31.4) * 6); bloomS = .8; } if (t >= 32.45) extra = tag('CLICK', lin(32.45, 32.6, t), .22, '#ffffff', 100, .3, -.06);
    } else if (t < 35.6) { // D3 his wheel was powering the whole town: everybody stares at the tiny hamster
      const lt = t - 33.45; gift(t, 0); ham(t, GP.x + PX, GTOP, GP.z, 0, { up: .5, arms: 'cross', face: { eye: 'tired', mouth: 'flat' } });
      crowd.forEach((c, i) => { const a = (i / 12 - .5) * 2.4, R = 6 + (i % 3) * 1.8; stand(c, GP.x + Math.sin(a) * R, 0, GP.z - 3 + Math.cos(a) * -R * .6 - 1, 0, { expr: i % 2 ? 'shock' : 'worried', pitch: .35 }); c.lookAt(GP.x, 0, GP.z); c.rotation.x = 0; });
      stand(girl, G0.x, 0, G0.z, 0, { expr: 'shock', pitch: .45 }); dog(t, GP.x - 4.2, GP.z - 1.2, .7, { face: { eye: 'shock' }, mouth: 'o', pitch: .3 });
      snowfall(t, V(5, 0, 18), 12); cam(V(GP.x + .6, GTOP + .35, GP.z + 2.6), V(GP.x + .2, GTOP + 3.4, GP.z - 3), 58); keyFrom(-2, 3, 5, 1.0, '#c8d8ff'); rim(V(0, 30, -30), V(GP.x, 2, GP.z), .9, '#a8bcff');
    } else if (t < 37.2) { // D4 for three years
      const lt = t - 35.6; gift(t, 0); ham(t, GP.x + PX, GTOP, GP.z, 0, { up: .5, arms: 'cross', pitch: Math.sin(lt * 6) * .04, face: { eye: 'tired', mouth: 'flat', sweat: 1 } }); stand(girl, G0.x, 0, G0.z, 0, { expr: 'worried', pitch: .3 });
      snowfall(t, V(5, 0, 13), 8); cam(V(GP.x + PX + .1, GTOP + .75, GP.z + 2.5 - lt * .15), V(GP.x + PX, GTOP + .28, GP.z), 40); keyFrom(-2, 2.5, 4, 1.2, '#dfe8ff'); rim(V(-4, 18, -20), V(GP.x, 2, GP.z), 1.2, '#a8bcff');
      extra = tag('1,095 DAYS', lin(.2, .35, lt), .14, '#ffe14a', 90, .5, -.04);
    } else if (t < 39.4) { // D5 nobody ever said thank you: the girl, close
      const lt = t - 37.2; gift(t, 0); ham(t, GP.x + PX, GTOP, GP.z, 0, { up: .5, arms: 'cross', face: { eye: 'tired', mouth: 'flat' } }); stand(girl, G0.x, 0, G0.z, 0, { expr: 'worried', pitch: .35 }); snowfall(t, V(5, 4, 18), 8);
      cam(V(G0.x + .6, 3.7, G0.z + 4.6 - lt * .3), V(G0.x + .1, 4.6, G0.z), 40); keyFrom(-2, 3, 5, 1.2, '#dfe8ff'); rim(V(0, 30, -30), V(G0.x, 4, G0.z), 1.2, '#a8bcff');
    } else if (t < 41.2) { // E1 "Thank you, Peanut." (she leans in, he blushes)
      const lt = t - 39.4; gift(t, 0); const bl = sm(.5, 1.0, lt); ham(t, GP.x + PX, GTOP, GP.z, 0, { up: .5, arms: lt > 1 ? 'cheeks' : 'cross', yaw: lt > .5 ? 0 : .4, face: { eye: lt > 1.0 ? 'happy' : 'shock', mouth: lt > 1.0 ? 'w' : 'o', blush: bl } });
      stand(girl, G0.x, 0, G0.z + .3, 0, { expr: 'smile', pitch: .5 }, { pitch: .18 }); snowfall(t, V(5, 0, 13), 8);
      cam(V(GP.x + 3.4, 3.0, GP.z + 3.6), V(GP.x + .2, 2.9, GP.z - .9), 46); keyFrom(-2, 3, 5, 1.4, '#ffe8d0'); rim(V(-4, 18, -20), V(GP.x, 2, GP.z), 1.5, '#ffbf6a'); if (lt > .9) extra = hearts(lt - .9, 5, .5, .32);
    } else if (t < 43.0) { // E2 then the whole town said it
      const lt = t - 41.2; gift(t, 0); ham(t, GP.x + PX, GTOP, GP.z, 0, { up: .5, arms: 'cheeks', face: { eye: 'happy', mouth: 'grin', blush: 1 }, roll: Math.sin(t * 6) * .08 });
      crowd.forEach((c, i) => { const a = (i / 12 - .5) * 2.6, R = 5.5 + (i % 3) * 1.8; stand(c, GP.x + Math.sin(a) * R, 0, GP.z - 2.5 - Math.cos(a) * R * .6, 0, { expr: 'happy', pitch: .3 }, { pitch: .12 }); c.lookAt(GP.x, 0, GP.z); c.rotation.x = .1; });
      stand(girl, G0.x - 2.6, 0, G0.z + .4, .3, { expr: 'happy', pitch: .4 }); dog(t, GP.x - 3.6, GP.z - .8, .8, { face: { eye: 'happy' }, mouth: 'tongue', pitch: .3 }); cow(t, GP.x + 6.5, GP.z - 6.5, -.6, { face: { eye: 'happy' }, mouth: 'w', pitch: .25 });
      snowfall(t, V(5, 0, 18), 12); cam(V(GP.x + PX + .2, GTOP + .55, GP.z + 2.5), V(GP.x + PX, GTOP + 2.0, GP.z - 2), 56); keyFrom(-2, 3, 5, 1.3, '#ffe8d0'); rim(V(0, 30, -30), V(GP.x, 2, GP.z), 1.2, '#ffbf6a'); extra = hearts(lt, 8, .5, .3);
    } else if (t < 44.95) { // F1 we all started running: a ring around the tree, the lights climb
      const lt = t - 43.0; ring(t - 43.0); dog(t, Math.sin(.2 + (t - 43) * .42) * 19, Math.cos(.2 + (t - 43) * .42) * 19, .2 + (t - 43) * .42 + PI / 2, { hop: 1, mouth: 'tongue', face: { eye: 'happy' } });
      ham(t, 0, TH + 4.8, .3, 0, { up: .3, arms: 'cross', face: { eye: 'tired', mouth: 'w' }, s: 2.2 }); HM.visible = false;
      snowfall(t, V(0, -2, 0), 20); cam(V(4 - lt * 2, 30 - lt * 2, 33 - lt), V(0, 8 + lt * 3, 0), 56); GK = .5; KEY(1.1); RIM(.8 + 2 * P.fill); bloomS = .7;
    } else if (t < 47.0) { // F2 brighter than ever: low angle from the running crowd
      const lt = t - 44.95; ring(t - 43.0); sparkle(V(0, 0, 0), t, 16, 44, .4); snowfall(t, V(0, 4, 4), 14); GK = .6;
      cam(V(7.5, 1.6, 24.5), V(0, 22, 0), 62); KEY(1.3); RIM(2.8); flash = .4 * Math.exp(-lt * 5); GK = .4; bloomS = .8; extra = zap(lt);
    } else if (t < 49.0) { // F3 Peanut got the best seat: on top of the star
      const lt = t - 47.0; ham(t, .25, TH + 6.35, .55, 0, { up: .15, arms: 'mug', face: { eye: 'happy', mouth: 'w', blush: .4 }, roll: .08 }); snowfall(t, V(0, TH - 12, -4), 8); GK = 0;
      cam(V(2.6 - lt * .3, TH + 7.2, 6.4 - lt * .2), V(0, TH + 5.6, 0), 44); keyFrom(-2, 3, 5, 1.3, '#ffe8d0'); rim(V(-6, TH, -10), V(0, TH + 6, 0), 2, '#ffcf8a');
    } else { // F4 next year: one word. "Faster."
      const lt = t - 49.0, l2 = t - 51.2; ring(t - 43.0, t > 51.2 ? 1.0 + sm(51.4, 52.2, t) * 1.2 : 1);
      ham(t, .25, TH + 6.35, .55, 0, { up: .1, arms: 'mug', shades: true, face: { eye: 'tired', mouth: t > 51.25 && t < 52.2 ? talkM(t, true, 'open', 'flat', 5) : 'w' }, roll: .08 }); snowfall(t, V(0, TH - 14, -4), 10); GK = 0;
      if (t < 51.2) { cam(V(-6 + lt * 2, 15 + lt, 40 - lt * 1.5), V(0, 15, 0), 56); GK = .5; snowfall(t, V(0, 10, 18), 30); } else cam(V(.9, TH + 6.75, 3.3 - l2 * .2), V(.25, TH + 6.6, .5), 42);
      keyFrom(-2, 3, 5, 1.3, '#ffe8d0'); rim(V(-6, TH, -10), V(0, TH + 6, 0), 2, '#ffcf8a'); fade = sm(53.55, 54.0, t);
      if (t > 51.2) extra = tag('NEXT YEAR', 1, .1, '#ffe14a', 70, .5, -.03);
    }
    return { env: 0, post, flash, fade, extra, shk, bloomS };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
