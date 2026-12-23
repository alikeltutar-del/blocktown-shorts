// Story: In This Town, Your Drawings Come Alive at Midnight (standalone)
// Every drawing jumps off the paper at midnight. Max drew a dragon, Lily a knight, Mr. Pete drew himself with abs.
// The narrator girl can't draw: her dog Scribbles has five legs and one eye; he takes one step and falls over, everybody laughs.
// The clock strikes thirteen and a giant Eraser falls from the sky: it erases mistakes (crooked wing, short sword, fake abs).
// "All... mistakes." "He's not a mistake. He's MINE!" It rubbed and rubbed until it was the size of a pea. Scribbles ate it.
// Now everybody draws badly, on purpose. Mr. Pete still draws the abs.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, rng,
    scene, tower, crowd, makeAvatar, poseAvatar, blob, updParticles, canvas, sparks, motes, dust } = E;
  const PI = Math.PI;
  const mine = [];
  const reg = (o, par = scene) => { par.add(o); mine.push(o); return o; };
  const RG = (w, h, d, r = .2) => new RoundedBoxGeometry(w, h, d, 2, Math.max(.01, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)));
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(RG(w, h, d, r), m); o.position.set(x, y, z); return o; };
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const setMap = (m, tx) => { if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } };

  // ================= clock face (numerals) + hands =================
  const hands = tower.children.filter(o => o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01);
  { const c = canvas(512, 512), g = c.getContext('2d'); g.fillStyle = '#2a1e18'; g.font = 'bold 64px Pop'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; g.fillText(String(i), 256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); } g.lineWidth = 14; g.strokeStyle = '#2a1e18'; g.beginPath(); g.arc(256, 256, 248, 0, 7); g.stroke(); g.fillStyle = '#2a1e18'; g.beginPath(); g.arc(256, 256, 18, 0, 7); g.fill();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 6.6), new THREE.MeshBasicMaterial({ map: T(c), transparent: true, depthWrite: false })); p.position.set(0, 35, 5.08); tower.add(p); }
  const hand = (o, a, len) => { o.position.set(Math.sin(a) * len / 2, 35 + Math.cos(a) * len / 2, o.position.z); o.rotation.set(0, 0, -a); };
  const clock = (min) => { const [h1, h2] = hands[0].geometry.parameters.height > 2.3 ? hands : [hands[1], hands[0]]; hand(h1, min / 60 * PI * 2, 2.6); hand(h2, (11 + min / 60) / 12 * PI * 2, 2.0); };

  // ================= cartoon faces (eraser) =================
  const cache = {};
  function eye(g, x, y, s, k, o = {}) {
    const ink = '#1c120c', side = o.side || 1, look = o.look || [0, 0];
    if (k === 'happy') { g.strokeStyle = ink; g.lineWidth = 15 * s; g.beginPath(); g.moveTo(x - 40 * s, y + 12 * s); g.quadraticCurveTo(x, y - 42 * s, x + 40 * s, y + 12 * s); g.stroke(); return; }
    if (k === 'closed') { g.strokeStyle = ink; g.lineWidth = 13 * s; g.beginPath(); g.moveTo(x - 38 * s, y); g.quadraticCurveTo(x, y + 26 * s, x + 38 * s, y); g.stroke(); return; }
    if (k === 'dizzy') { g.strokeStyle = ink; g.lineWidth = 11 * s; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 5, r = i / 40 * 40 * s; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x, y); } g.stroke(); return; }
    const rx = 48 * s * (k === 'shock' ? 1.08 : 1), ry = 56 * s * (k === 'shock' ? 1.1 : 1);
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.clip();
    const px = x + look[0] * 14 * s, py = y + look[1] * 14 * s + 6 * s, pr = (k === 'shock' ? 18 : 36) * s;
    const gr = g.createLinearGradient(0, py - pr, 0, py + pr); gr.addColorStop(0, '#120a06'); gr.addColorStop(.6, o.iris || '#4a2a14'); gr.addColorStop(1, '#c98a8a');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#0a0604'; g.beginPath(); g.arc(px, py, pr * .5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .38, py - pr * .42, pr * .38, 0, 7); g.fill();
    if (k === 'tired' || k === 'angry') { g.fillStyle = o.lidC || '#e9a04e'; g.beginPath(); const ly = y - ry * (k === 'tired' ? -.05 : .25); if (k === 'tired') g.rect(x - rx - 5, y - ry - 5, rx * 2 + 10, ry + ly - y + 5); else { g.moveTo(x - rx - 5, y - ry - 5); g.lineTo(x + rx + 5, y - ry - 5); g.lineTo(x + rx + 5, ly - side * 22 * s); g.lineTo(x - rx - 5, ly + side * 22 * s); } g.fill(); }
    g.restore();
    g.strokeStyle = ink; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke();
    if (k === 'tired') { g.lineWidth = 11 * s; g.beginPath(); g.moveTo(x - rx, y + 3 * s); g.lineTo(x + rx, y + 3 * s); g.stroke(); }
    if (k === 'angry') { g.lineWidth = 18 * s; g.beginPath(); g.moveTo(x - side * 56 * s, y - 50 * s); g.lineTo(x + side * 48 * s, y - 86 * s); g.stroke(); }
  }
  function mouth(g, x, y, s, k) {
    const ink = '#2a160c'; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = 9 * s;
    if (k === 'flat') { g.beginPath(); g.moveTo(x - 30 * s, y + 6 * s); g.lineTo(x + 30 * s, y + 6 * s); g.stroke(); }
    else if (k === 'frown') { g.beginPath(); g.moveTo(x - 34 * s, y + 20 * s); g.quadraticCurveTo(x, y - 8 * s, x + 34 * s, y + 20 * s); g.stroke(); }
    else if (k === 'wavy') { g.beginPath(); g.moveTo(x - 34 * s, y + 8 * s); for (let i = 1; i <= 6; i++) g.lineTo(x - 34 * s + i * 68 / 6 * s, y + (i % 2 ? -4 : 12) * s); g.stroke(); }
    else { const big = k === 'shout' ? 1.35 : k === 'open' ? 1 : .55; const rx = 34 * s * big, ry = 30 * s * big;
      g.fillStyle = '#4a1418'; g.beginPath(); g.ellipse(x, y + ry * .7, rx, ry, 0, 0, 7); g.fill();
      g.save(); g.clip(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(x, y + ry * 1.6, rx * .8, ry * .7, 0, 0, 7); g.fill(); g.restore(); g.stroke();
      g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 4 * s; for (const sx of [-1, 1]) { g.beginPath(); g.rect(x + (sx < 0 ? -15 : 1) * s, y - 2 * s, 14 * s, 16 * s); g.fill(); g.stroke(); } }
  }
  const eyeTex = (o) => { const k = 'e' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 256), g = c.getContext('2d');
    eye(g, 150, 136, 1.05, o.eye || 'open', { side: -1, look: o.look, iris: o.iris, lidC: o.lidC }); eye(g, 362, 136, 1.05, o.eye || 'open', { side: 1, look: o.look, iris: o.iris, lidC: o.lidC });
    if (o.sweat) { g.fillStyle = '#8fe0ff'; g.strokeStyle = '#2a7ab0'; g.lineWidth = 6; g.beginPath(); g.moveTo(470, 40); g.quadraticCurveTo(500, 100, 470, 118); g.quadraticCurveTo(440, 100, 470, 40); g.fill(); g.stroke(); }
    return cache[k] = T(c); };
  const mouthTex = (kind) => { const k = 'm' + kind; if (cache[k]) return cache[k]; const c = canvas(256, 128), g = c.getContext('2d'); mouth(g, 128, 40, 1.2, kind); return cache[k] = T(c); };
  const planeM = () => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .8 });
  const talkM = (t, on, a = 'open', b = 'flat', hz = 7) => on ? ((Math.sin(t * hz * 2) > -.1) ? a : b) : null;

  // ================= crayon doodles =================
  const INK = '#1d1630';
  const Ep = (cx, cy, rx, ry, n = 18, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const Rp = (x, y, w, h) => [[x, y], [x + w / 2, y], [x + w, y], [x + w, y + h / 2], [x + w, y + h], [x + w / 2, y + h], [x, y + h], [x, y + h / 2]];
  const Sp = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * PI * 2 - PI / 2, q = i % 2 ? r : R; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
  const F = (p, f, o = {}) => ({ p, f, ...o });
  const Lp = (p, o = {}) => ({ p, c: false, ...o });
  function drawItems(g, items, seed) {
    const r = rng(seed * 7919 + 13); g.lineCap = g.lineJoin = 'round';
    for (const it of items) {
      const j = it.j ?? 4.5; const P = it.p.map(([x, y]) => [x + (r() - .5) * 2 * j, y + (r() - .5) * 2 * j]);
      const closed = it.c !== false;
      const path = (Q) => { g.beginPath(); Q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (closed) g.closePath(); };
      if (it.f) { path(P); g.fillStyle = it.f; g.fill();
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
        g.save(); path(P); g.clip(); g.strokeStyle = it.hc || 'rgba(0,0,0,.13)'; g.lineWidth = 4; const sl = .45 + r() * .5, hh = y1 - y0;
        for (let k = x0 - hh * sl - 10; k < x1 + 10; k += 9 + r() * 4) { g.beginPath(); g.moveTo(k, y0 - 2); g.lineTo(k + hh * sl + (r() - .5) * 8, y1 + 2); g.stroke(); }
        g.restore(); }
      if (it.w !== 0) { const w = it.w || 8; g.strokeStyle = it.k || INK; g.lineWidth = w; path(P); g.stroke();
        g.globalAlpha = .5; g.lineWidth = w * .55; path(P.map(([x, y]) => [x + (r() - .5) * 7, y + (r() - .5) * 7])); g.stroke(); g.globalAlpha = 1; }
    }
  }
  const DEF = {
    dog: { cw: 512, ch: 512, f: (p) => { const c = p.col || '#4a8cf0', cd = p.cd || '#2f62c4', cl = p.cl || '#9cc6ff', n = p.legs || 5, wk = p.walk || 0, it = [];
      it.push(Lp([[130, 300], [104, 276], [126, 258], [92, 238], [114, 218], [84, 196]], { w: 10 }));
      for (let i = 0; i < n; i++) { const x = 160 + i * (200 / Math.max(1, n - 1)), d = (i % 2 ? 1 : -1) * wk * 24 + (i === 2 ? 12 : 0), L = i === 2 ? 122 : 108 + (i % 2) * 14;
        it.push(F([[x - 15, 330], [x + 15, 330], [x + 15 + d, 330 + L], [x - 15 + d, 330 + L]], c), F(Ep(x + d + 8, 334 + L, 26, 14, 12), cd)); }
      it.push(F(Ep(255, 300, 152, 80, 22), c));
      it.push(Lp([[170, 286], [190, 264], [206, 292], [226, 262], [242, 292]], { w: 4, k: 'rgba(20,30,90,.55)' }), Lp([[282, 322], [300, 300], [318, 328], [338, 302]], { w: 4, k: 'rgba(20,30,90,.55)' }));
      it.push(F([[318, 162], [290, 82], [352, 140]], cd), F([[428, 142], [480, 126], [462, 216]], cd));
      it.push(F(Ep(378, 210, 90, 80, 20), c));
      it.push(F(Ep(448, 242, 44, 32, 14), cl));
      it.push(F(Ep(482, 228, 15, 12, 10), INK, { w: 4 }));
      const ne = p.eyes || 1; const eyes = ne === 1 ? [[372, 192, 1]] : [[350, 186, .62], [404, 172, .5], [392, 222, .44]].slice(0, ne);
      for (const [ex, ey, es] of eyes) {
        if (p.eye === 'happy') it.push(Lp([[ex - 36 * es, ey + 10], [ex, ey - 26 * es], [ex + 36 * es, ey + 10]], { w: 9 }));
        else if (p.eye === 'closed') it.push(Lp([[ex - 34 * es, ey], [ex, ey + 14 * es], [ex + 34 * es, ey]], { w: 9 }));
        else if (p.eye === 'dizzy') { it.push(F(Ep(ex, ey, 42 * es, 48 * es, 16), '#ffffff', { hc: 'rgba(0,0,0,.04)' })); it.push(Lp(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * PI * 4, q = i / 24 * 30 * es; return [ex + Math.cos(a) * q, ey + Math.sin(a) * q]; }), { w: 6, j: 1 })); }
        else { const big = p.eye === 'scared' ? 1.18 : 1; it.push(F(Ep(ex, ey, 42 * es * big, 48 * es * big, 16), '#ffffff', { hc: 'rgba(0,0,0,.04)' }));
          const lk = p.look || [0, 0], pr = p.eye === 'scared' ? 9 : 19;
          it.push(F(Ep(ex + lk[0] * 14 * es, ey + 6 + lk[1] * 16 * es, pr * es, (pr + 2) * es, 10), '#141018', { w: 0, j: 2 }), F(Ep(ex - 7 * es + lk[0] * 14 * es, ey - 3 * es + lk[1] * 16 * es, 6 * es, 6 * es, 8), '#ffffff', { w: 0, j: 1 })); }
      }
      if (p.mouth === 'open') it.push(F([[396, 250], [480, 242], [472, 316], [404, 310]], '#5a1424', { hc: 'rgba(0,0,0,.2)' }), F([[408, 252], [420, 270], [432, 251]], '#fff', { w: 3 }), F([[448, 249], [460, 268], [470, 247]], '#fff', { w: 3 }));
      else if (p.mouth === 'chomp') it.push(Lp([[398, 266], [420, 258], [446, 268], [472, 258]], { w: 9 }), F(Ep(432, 300, 30, 20, 12), cl, { w: 5 }));
      else if (p.mouth === 'wavy') it.push(Lp([[398, 268], [414, 258], [430, 270], [446, 258], [462, 270]], { w: 8 }));
      else { it.push(Lp([[400, 258], [426, 278], [462, 262]], { w: 8 })); if (p.mouth !== 'smile') it.push(F(Ep(432, 294, 16, 22, 10), '#ff7f9e', { w: 5 })); }
      return it; } },
    dragon: { cw: 1024, ch: 768, f: (p) => { const G = '#41b34c', Gd = '#2c8a38', R = '#ef4b3c', Rd = '#c23a2e', f = p.flap || 0, it = [];
      it.push(F([[610, 340], [652, 226], [628, 262], [704, 200], [692, 250], [734, 234], [684, 352]], Rd));
      it.push(F([[310, 450], [200, 488], [110, 462], [40, 500], [62, 428], [150, 420], [300, 400]], G));
      it.push(F([[40, 500], [10, 468], [54, 452]], '#ff9a2a'));
      const legs = p.bad ? [372, 440, 510, 580, 640, 700] : [420, 600];
      for (const x of legs) it.push(F([[x - 28, 490], [x + 28, 490], [x + 32, 610], [x - 32, 610]], Gd), F([[x - 38, 612], [x - 26, 590], [x - 14, 612]], '#fff', { w: 3 }), F([[x - 6, 612], [x + 6, 590], [x + 18, 612]], '#fff', { w: 3 }));
      for (let i = 0; i < 6; i++) { const x = 360 + i * 52, y = 330 - Math.sin((i + .5) / 6 * PI) * 22; it.push(F([[x - 22, y + 14], [x, y - 34], [x + 22, y + 14]], '#ff9a2a')); }
      it.push(F(Ep(512, 432, 235, 118, 24), G));
      it.push(F(Ep(545, 478, 150, 58, 18), '#d6ec7a'));
      for (let i = 0; i < 4; i++) it.push(Lp([[436 + i * 52, 442], [446 + i * 52, 520]], { w: 4, k: 'rgba(40,60,20,.5)' }));
      it.push(F([[640, 400], [712, 300], [796, 326], [736, 438]], G));
      it.push(F([[740, 214], [714, 118], [774, 196]], '#f2d25a'), F([[806, 196], [818, 104], [846, 200]], '#f2d25a'));
      it.push(F(Ep(806, 268, 118, 84, 20), G));
      it.push(F(Ep(902, 302, 76, 50, 16), G));
      it.push(F(Ep(944, 282, 8, 6, 8), INK, { w: 3 }), F(Ep(966, 292, 8, 6, 8), INK, { w: 3 }));
      const eyes = p.bad ? [[776, 236, .78], [834, 220, .66], [808, 276, .5]] : [[800, 238, 1]];
      for (const [ex, ey, es] of eyes) { if (p.eye === 'happy') it.push(Lp([[ex - 30 * es, ey + 8], [ex, ey - 22 * es], [ex + 30 * es, ey + 8]], { w: 9 }));
        else { const sc = p.eye === 'scared'; it.push(F(Ep(ex, ey, 34 * es * (sc ? 1.15 : 1), 40 * es * (sc ? 1.15 : 1), 14), '#fff', { hc: 'rgba(0,0,0,.04)' }), F(Ep(ex + 8 * es, ey + 6, (sc ? 7 : 15) * es, (sc ? 8 : 17) * es, 10), '#141018', { w: 0, j: 2 }), F(Ep(ex + 2 * es, ey - 2, 5 * es, 5 * es, 8), '#fff', { w: 0, j: 1 })); } }
      if (!p.bad) it.push(Lp([[758, 194], [800, 184 + (p.eye === 'scared' ? -10 : 0)], [840, 198]], { w: 9 }));
      if (p.mouth === 'open' || p.fire) it.push(F([[860, 318], [978, 312], [956, 362], [880, 356]], '#5a1424'), F([[874, 320], [884, 338], [896, 320]], '#fff', { w: 3 }), F([[930, 316], [940, 334], [952, 316]], '#fff', { w: 3 }));
      else it.push(Lp([[862, 322], [904, 338], [962, 318]], { w: 8 }), F([[880, 330], [890, 346], [900, 334]], '#fff', { w: 3 }));
      it.push(F([[470, 352], [300, 120 + f * 150], [372, 192 + f * 100], [416, 86 + f * 160], [494, 172 + f * 100], [548, 96 + f * 140], [596, 342]], R));
      for (const [a, b] of [[[482, 340], [300, 120 + f * 150]], [[520, 340], [416, 86 + f * 160]], [[566, 340], [548, 96 + f * 140]]]) it.push(Lp([a, b], { w: 5, k: 'rgba(90,10,10,.6)' }));
      if (p.fire) it.push(F([[968, 330], [1006, 272], [998, 318], [1020, 304], [1010, 354], [1020, 398], [970, 354]], '#ffae2a', { k: '#c2410c' }), F([[978, 336], [1000, 304], [996, 338], [1010, 362], [980, 350]], '#ffe15a', { w: 0 }));
      return it; } },
    knight: { cw: 512, ch: 640, f: (p) => { const S = '#b8c2d0', Sd = '#8a94a6', it = [];
      it.push(F(Rp(198, 470, 50, 118), Sd), F(Rp(268, 470, 50, 118), Sd), F(Ep(220, 598, 38, 16, 10), '#4a4a58'), F(Ep(296, 598, 38, 16, 10), '#4a4a58'));
      if (p.long) { const sw = [[380, 372], [424, 300], [398, 232], [446, 164], [418, 96], [470, 26]]; it.push(Lp(sw, { w: 20, k: '#dfe6ef' }), Lp(sw, { w: 5 })); }
      else it.push(F(Rp(382, 318, 16, 42), '#e8eef6', { w: 6 }), F(Rp(368, 356, 44, 12), '#8a5a2b', { w: 5 }));
      it.push(F([[338, 322], [392, 362], [380, 394], [330, 362]], S));
      it.push(F(Rp(170, 296, 172, 186), S));
      it.push(F(Rp(170, 440, 172, 22), '#7a4a26'));
      it.push(F(Ep(150, 392, 72, 92, 18), '#3f7fd0'), F(Sp(150, 390, 36, 15), '#ffd23e', { w: 5 }));
      it.push(F([[255, 150], [228, 70], [262, 96], [252, 30], [296, 92], [300, 140]], '#e8343a'));
      it.push(F(Ep(256, 228, 88, 92, 20), '#c9d1dc'));
      it.push(F(Rp(190, 210, 132, 28), '#262634', { hc: 'rgba(255,255,255,.05)' }));
      if (p.eye === 'happy') it.push(Lp([[214, 232], [228, 218], [242, 232]], { w: 6, k: '#fff' }), Lp([[270, 232], [284, 218], [298, 232]], { w: 6, k: '#fff' }));
      else if (p.eye === 'scared') it.push(F(Ep(228, 224, 12, 12, 8), '#fff', { w: 0, j: 1 }), F(Ep(284, 224, 12, 12, 8), '#fff', { w: 0, j: 1 }));
      else it.push(F(Ep(228, 224, 8, 8, 8), '#fff', { w: 0, j: 1 }), F(Ep(284, 224, 8, 8, 8), '#fff', { w: 0, j: 1 }));
      if (p.laugh) it.push(F([[220, 258], [292, 258], [280, 300], [232, 300]], '#5a1424'));
      else if (p.eye === 'scared') it.push(F(Ep(256, 280, 12, 16, 10), '#5a1424'));
      else it.push(Lp([[232, 276], [256, 284], [280, 276]], { w: 7 }));
      return it; } },
    pete: { cw: 512, ch: 640, f: (p) => { const SK = '#f2c29a', it = [], fl = p.flex || 0;
      it.push(Lp([[232, 526], [228, 610]], { w: 9 }), Lp([[284, 526], [288, 610]], { w: 9 }), Lp([[228, 610], [204, 616]], { w: 9 }), Lp([[288, 610], [312, 616]], { w: 9 }));
      it.push(F(Rp(194, 470, 124, 60), '#3f6fd0'));
      if (p.abs !== false) {
        for (const s of [-1, 1]) { const X = x => s < 0 ? x : 512 - x;
          it.push(F([[X(62), 242], [X(98), 252], [X(122), 152 - fl * 10], [X(84), 140 - fl * 10]], SK), F(Ep(X(102), 134 - fl * 10, 32, 30, 12), SK), F(Ep(X(108), 236, 60 + fl * 8, 42 + fl * 6, 16), SK)); }
        it.push(F([[116, 248], [396, 248], [312, 478], [200, 478]], SK));
        it.push(Lp([[160, 286], [205, 318], [250, 294]], { w: 6 }), Lp([[262, 294], [307, 318], [352, 286]], { w: 6 }));
        for (let rr = 0; rr < 3; rr++) for (let cc = 0; cc < 2; cc++) it.push({ p: Rp(214 + cc * 44, 334 + rr * 42, 38, 36), w: 5 });
        it.push(F(Sp(52, 168, 24, 10), '#ffe35a', { w: 4 }), F(Sp(462, 150, 18, 8), '#ffe35a', { w: 4 }));
      } else {
        for (const s of [-1, 1]) { const X = x => s < 0 ? x : 512 - x; it.push(F([[X(150), 300], [X(176), 300], [X(150), 440], [X(126), 436]], SK)); }
        it.push(F(Ep(256, 396, 124, 108, 22), SK));
        it.push(F([[186, 284], [326, 284], [348, 372], [164, 372]], '#fbfbfb', { hc: 'rgba(0,0,0,.06)' }));
        it.push(Lp([[204, 284], [212, 250]], { w: 8 }), Lp([[308, 284], [300, 250]], { w: 8 }));
        it.push(F(Ep(256, 430, 8, 6, 8), INK, { w: 3 }));
      }
      it.push(F(Ep(256, 200, 42, 48, 16), SK));
      it.push(Lp([[218, 176], [246, 152], [292, 162]], { w: 9, k: '#6b4a2e' }));
      it.push(F([[226, 216], [256, 206], [286, 216], [270, 228], [256, 220], [242, 228]], '#6b4a2e', { w: 4 }));
      if (p.abs === false) { it.push(F(Ep(240, 192, 6, 9, 8), INK, { w: 0, j: 1 }), F(Ep(272, 192, 6, 9, 8), INK, { w: 0, j: 1 }), Lp([[244, 240], [256, 234], [268, 240]], { w: 5 }), Lp([[228, 178], [248, 184]], { w: 5 }), Lp([[284, 178], [264, 184]], { w: 5 })); }
      else { it.push(F(Ep(240, 192, 5, 5, 8), INK, { w: 0, j: 1 }), F(Ep(272, 192, 5, 5, 8), INK, { w: 0, j: 1 }), Lp([[244, 236], [262, 240], [276, 230]], { w: 5 })); }
      return it; } },
    uni: { cw: 640, ch: 512, f: (p) => { const it = [], wk = p.walk || 0;
      it.push(F([[150, 268], [80, 300], [40, 360], [96, 340], [150, 300]], '#ff5a5a'), F([[150, 290], [96, 340], [60, 400], [120, 370], [160, 316]], '#ffd23e'), F([[160, 312], [120, 370], [100, 430], [160, 392], [176, 330]], '#5aa8ff'));
      for (const [x, d] of [[210, 1], [260, -1], [370, 1], [420, -1]]) it.push(F(Rp(x - 18 + d * wk * 14, 340, 36, 120), '#f4f2ff'), F(Ep(x + d * wk * 14, 462, 24, 12, 10), '#c9a2ff'));
      it.push(F(Ep(320, 300, 175, 88, 22), '#f4f2ff', { hc: 'rgba(120,90,200,.12)' }));
      it.push(F([[430, 260], [470, 160], [540, 170], [500, 300]], '#f4f2ff', { hc: 'rgba(120,90,200,.12)' }));
      it.push(F(Ep(520, 170, 72, 58, 16), '#f4f2ff', { hc: 'rgba(120,90,200,.12)' }));
      it.push(F([[490, 118], [520, 20], [548, 122]], '#ffd23e'));
      it.push(F([[460, 120], [420, 160], [436, 210], [404, 250], [440, 280], [470, 200], [492, 140]], '#ff8fc8'));
      it.push(F(Ep(530, 164, 9, 12, 8), INK, { w: 0, j: 1 }), F(Ep(554, 196, 16, 10, 10), '#ffb0c8', { w: 0 }), Lp([[548, 210], [566, 218], [584, 206]], { w: 6 }));
      return it; } },
    rocket: { cw: 384, ch: 640, f: (p) => { const it = [], fl = p.fl || 0;
      it.push(F([[150, 466], [234, 466], [224, 548 + fl * 30], [192, 628], [160, 548 - fl * 20]], '#ffae2a', { k: '#c2410c' }), F([[166, 470], [218, 470], [208, 530], [192, 580], [176, 528]], '#ffe15a', { w: 0 }));
      it.push(F([[136, 380], [80, 470], [140, 450]], '#e8343a'), F([[248, 380], [304, 470], [244, 450]], '#e8343a'));
      it.push(F([[140, 170], [244, 170], [252, 470], [132, 470]], '#f4f4fa'));
      it.push(F([[140, 172], [192, 36], [244, 172]], '#e8343a'));
      it.push(F(Ep(192, 270, 40, 40, 14), '#7fd0ff'));
      it.push(F(Rp(136, 400, 112, 18), '#3f7fd0'));
      return it; } },
  };
  // alive doodle texture (glow + boil seed + erase), paper texture (doodle drawn on paper)
  function dTex(name, p, si, er = 0) {
    const k = 'd' + name + JSON.stringify(p) + si + '|' + er; if (cache[k]) return cache[k];
    const D = DEF[name]; const a = canvas(D.cw, D.ch), ga = a.getContext('2d'); drawItems(ga, D.f(p), si + 1);
    const c = canvas(D.cw, D.ch), g = c.getContext('2d'); g.shadowColor = 'rgba(255,238,170,.95)'; g.shadowBlur = 22 * D.cw / 512; g.drawImage(a, 0, 0); g.shadowColor = 'transparent'; g.drawImage(a, 0, 0);
    if (er > 0) { const r = rng(17 + si); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = D.cw * .16; const n = Math.ceil(er * 12);
      for (let i = 0; i < n; i++) { const x = (i / 11) * D.cw * 1.05 - D.cw * .05; g.beginPath(); g.moveTo(x + (r() - .5) * 30, -30); g.lineTo(x + D.cw * .1 + (r() - .5) * 30, D.ch * .5); g.lineTo(x - D.cw * .02, D.ch + 30); g.stroke(); }
      g.globalCompositeOperation = 'source-over'; }
    return cache[k] = T(c); }
  function paperTex(name, p, si = 0) {
    const k = 'p' + name + JSON.stringify(p) + si; if (cache[k]) return cache[k];
    const c = canvas(512, 512), g = c.getContext('2d'); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 512, 512);
    const r = rng(5 + si); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,100,70,${r() * .05})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
    g.strokeStyle = 'rgba(160,140,110,.35)'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 506);
    if (name) { const D = DEF[name]; const s = 440 / Math.max(D.cw, D.ch); g.save(); g.translate(256 - D.cw * s / 2, 256 - D.ch * s / 2); g.scale(s, s); drawItems(g, D.f(p), si + 1); g.restore(); }
    else { g.strokeStyle = 'rgba(120,120,160,.18)'; g.lineWidth = 10; g.beginPath(); g.moveTo(120, 380); g.quadraticCurveTo(250, 300, 390, 360); g.stroke(); }
    return cache[k] = T(c); }
  const PSZ = 2.8;
  // canvas point of a doodle drawn on a ground paper -> world point
  const paperPt = (P, name, cx, cy) => { const D = DEF[name]; const s = 440 / Math.max(D.cw, D.ch); const px = 256 - D.cw * s / 2 + cx * s, py = 256 - D.ch * s / 2 + cy * s; return V(P.x + (px / 512 - .5) * PSZ, .06, P.z + (py / 512 - .5) * PSZ); };

  // 3D doodle objects (flat cut-outs that face the camera)
  let DS = [];
  function mkD(name, wU) { const d = DEF[name]; const hU = wU * d.ch / d.cw; const g = reg(new THREE.Group()); const piv = new THREE.Group(); g.add(piv);
    const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(.93, .93, .93) });
    const geo = new THREE.PlaneGeometry(wU, hU); geo.translate(0, hU / 2, 0); const me = new THREE.Mesh(geo, m); me.renderOrder = 2; piv.add(me);
    const bl = blob(g, wU * .75); return { g, piv, me, m, name, wU, hU, bl }; }
  function dd(t, D, x, y, z, p = {}, o = {}) { D.g.visible = true; D.g.position.set(x, y, z); D.g.scale.setScalar(o.s ?? 1); D.piv.rotation.set(-(o.lay || 0) * PI / 2, 0, o.roll || 0); D.me.scale.x = o.flip ? -1 : 1;
    D.bl.visible = y < 1 && !o.lay && !o.noShadow; D.m.opacity = o.op ?? 1; setMap(D.m, dTex(D.name, p, o.si ?? Math.floor(t * 8) % 3, o.er || 0)); D.yo = o.yo || 0; D.bb = o.bb !== false; DS.push(D); }
  const boil = t => Math.floor(t * 8) % 3;

  const DRA = mkD('dragon', 11), KNI = mkD('knight', 3.6), PET = mkD('pete', 4.6), SCR = mkD('dog', 3.4), UNI = mkD('uni', 5.6), ROC = mkD('rocket', 2.4);
  const DRB = mkD('dragon', 10), KNB = mkD('knight', 3.6), PEB = mkD('pete', 4.6);
  const DOGS = [mkD('dog', 3.0), mkD('dog', 3.0), mkD('dog', 3.0), mkD('dog', 3.0)];
  const DOGP = [{ col: '#ff7a3a', cd: '#c2501e', cl: '#ffc08a', legs: 7, eyes: 1 }, { col: '#b46ae8', cd: '#7a3ab0', cl: '#e0b8ff', legs: 3, eyes: 3 }, { col: '#2fbf8f', cd: '#1e8a62', cl: '#9ff0d0', legs: 6, eyes: 2 }, { col: '#ff5f9e', cd: '#c23a72', cl: '#ffb8d4', legs: 4, eyes: 3 }];

  // ground papers
  const P_MAX = V(-7, 0, 1.8), P_LIL = V(.5, 0, .2), P_GIR = V(7, 0, 2.2), P_C1 = V(-12.5, 0, -4.5), P_C2 = V(12, 0, -5);
  function mkPaper(P) { const m = new THREE.MeshStandardMaterial({ roughness: .85 }); const me = reg(new THREE.Mesh(new THREE.PlaneGeometry(PSZ, PSZ), m)); me.rotation.x = -PI / 2; me.position.set(P.x, .045, P.z); return me; }
  const PP = { max: mkPaper(P_MAX), lil: mkPaper(P_LIL), gir: mkPaper(P_GIR), c1: mkPaper(P_C1), c2: mkPaper(P_C2) };
  const paper = (k, name, p = {}, si = 0) => { PP[k].visible = true; setMap(PP[k].material, paperTex(name, p, si)); };
  const crayons = []; { const cols = ['#e8343a', '#ffd23e', '#3f7fd0', '#3fa34d', '#ff8fc8', '#8a5ad6']; const r = rng(4);
    for (const P of [P_MAX, P_LIL, P_GIR, P_C1, P_C2]) for (let i = 0; i < 3; i++) { const c = reg(box(.18, .18, .9, mat(cols[(i + crayons.length) % 6], { roughness: .6 }))); c.position.set(P.x + 1.7 + r() * .3, .1, P.z - .6 + i * .45); c.rotation.y = r() * .8; crayons.push(c); } }

  // ================= people =================
  const girl = reg(makeAvatar({ seed: 91, skin: '#a86b45', hair: 'bun', hairColor: '#1a1210', iris: '#5a3a1e', shirt: { style: 'hoodie', base: '#8a5ad6', trim: '#5a3496' }, pants: '#2d3b6e', shoes: '#ffd23e' }));
  { const c = box(.2, .2, 1.1, mat('#ffcf2a', { roughness: .6 }), .86, 1.28, .05); c.rotation.set(.25, 0, .15); girl.userData.head.add(c); const tip = box(.12, .12, .25, mat('#e8b020'), .86, 1.42, .62); tip.rotation.set(.25, 0, .15); girl.userData.head.add(tip); }
  const max = reg(makeAvatar({ seed: 92, skin: '#f0c4a0', hair: 'spiky', hairColor: '#d0661e', iris: '#2f6a3a', shirt: { style: 'tee', base: '#3fa34d', trim: '#2a6e34' }, pants: '#2b2f3a', shoes: '#e8e8e8' }));
  const lily = reg(makeAvatar({ seed: 93, skin: '#f5d6b8', hair: 'pigtails', hairColor: '#e9c46a', iris: '#2b5f9e', shirt: { style: 'hoodie', base: '#e0457a', trim: '#a02a56' }, pants: '#3b3550', shoes: '#ffffff' }));
  const pete = reg(makeAvatar({ seed: 94, skin: '#f2c29a', hair: 'swoop', hairColor: '#6b4a2e', iris: '#4a2a14', shirt: { style: 'tee', base: '#f4f1e8', trim: '#d8d2c2' }, sleeve: '#f2c29a', pants: '#5a4632', shoes: '#3a2a20' }));
  pete.userData.torso.add(RB(1.95, 1.45, .75, mat('#f4f1e8', { roughness: .9 }), 0, -.35, .52, .35)); pete.userData.head.add(box(.86, .2, .12, mat('#6b4a2e'), 0, .5, .77));
  for (const a of [girl, max, lily, pete]) { a.userData.bl = blob(a, 3.2); const pm = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshStandardMaterial({ roughness: .85 })); pm.visible = false; a.add(pm); a.userData.paper = pm; }
  function stand(av, x, y, z, ry, p = {}, o = {}) { av.visible = true; av.rotation.order = 'YXZ'; av.position.set(x, y, z); av.rotation.set(o.pitch || 0, ry, o.roll || 0); av.scale.setScalar(o.s || 1);
    poseAvatar(av, { expr: 'neutral', ...p }); const u = av.userData;
    if (u.paper) { u.paper.visible = !!o.paper; if (o.paper) { setMap(u.paper.material, o.paper); u.paper.position.set(o.px || 0, o.py ?? 3.0, o.pz ?? 1.9); u.paper.rotation.set(o.prx || 0, o.pry || 0, o.prz || 0); if (!o.arms) { u.armL.rotation.set(-1.05, 0, .28); u.armR.rotation.set(-1.05, 0, -.28); } } }
    if (o.arms) { if (o.arms[0]) u.armL.rotation.set(...o.arms[0]); if (o.arms[1]) u.armR.rotation.set(...o.arms[1]); }
    if (o.legs) { u.legL.rotation.set(...o.legs[0]); u.legR.rotation.set(...o.legs[1]); }
    if (u.bl) u.bl.visible = y > -1;
    av.updateMatrixWorld(true); }
  const kneel = (av, x, z, ry, p = {}, o = {}) => stand(av, x, -1.45, z, ry, p, { legs: [[PI / 2, 0, 0], [PI / 2, 0, 0]], ...o });
  const drawArms = (t, ph = 0) => [[-1.15 + Math.sin(t * 3 + ph) * .05, 0, .2], [-1.2 + Math.sin(t * 13 + ph) * .12, Math.sin(t * 9 + ph) * .2, -.15]];
  const facePos = (av) => { av.updateMatrixWorld(true); return av.userData.head.localToWorld(V(0, .75, .73)); };
  const faceDir = (av) => { av.userData.head.getWorldQuaternion(_q); return V(0, 0, 1).applyQuaternion(_q).setY(0).normalize(); };
  function fshot(av, o = {}) { const F0 = facePos(av), d = faceDir(av), a = o.yaw || 0, s = av.getWorldScale(V(0, 0, 0)).x;
    const dd2 = V(d.x * Math.cos(a) + d.z * Math.sin(a), 0, -d.x * Math.sin(a) + d.z * Math.cos(a)); const p = F0.clone().addScaledVector(dd2, (o.dist || 4) * s).add(V(0, (o.dy ?? -.35) * s, 0));
    const l = F0.clone().add(V(0, (o.look ?? -.55) * s, 0)); if (o.side) l.addScaledVector(V(dd2.z, 0, -dd2.x), o.side * s); cam(p, l, o.fov || 40); return [p, l]; }
  const KC = (i = 1.4, c = '#ffe2c8', up = 3, side = -2.5) => { const p = E.camera.position, l = E._look; const b = p.clone().sub(l).normalize(); const sd = V(0, 1, 0).cross(b).normalize(); const o = b.multiplyScalar(6).add(V(0, up, 0)).addScaledVector(sd, side); keyFrom(o.x, o.y, o.z, i, c); };
  // crowd spots around the drawing area (kneeling kids in the back, standing parents at the sides)
  const SPOTS = [[-12.5, -7.2, 0, 1], [12, -7.7, 0, 1], [-15, 6, .6, 0], [15.5, 4.5, -.7, 0], [-4, -9, .1, 0], [5, -10, -.1, 0], [-10, -11, .3, 0], [10.5, -12, -.3, 0], [-17, -2, .9, 0], [17.5, -3, -.9, 0], [-1, -13, 0, 0], [16.5, 9, -2.2, 0]];
  function crowdAt(t, mood = 'neutral', skip = [], look = null) { crowd.forEach((c, i) => { if (skip.includes(i)) return; const [x, z, ry, kn] = SPOTS[i]; const r2 = look ? Math.atan2(look.x - x, look.z - z) : ry;
    const ph = t * 8 + i; let p = { expr: i % 2 ? 'happy' : 'smile', bob: Math.sin(t * 2 + i) * .03 };
    if (mood === 'shock') p = { expr: 'shock', armsOut: .3 }; else if (mood === 'cheer') p = { expr: 'laugh', armsUp: .8 + Math.sin(ph) * .15, bob: Math.abs(Math.sin(ph)) * .2 }; else if (mood === 'laugh') p = { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(ph * 1.3)) * .1, pitch: -.12 }; else if (mood === 'up') p = { expr: 'shock', pitch: -.45 }; else if (mood === 'draw') p = { expr: 'determined', pitch: .35 };
    if (kn && mood === 'draw') kneel(c, x, z, r2, p, { arms: drawArms(t, i) }); else if (kn) kneel(c, x, z, r2, p); else stand(c, x, 0, z, r2, p); }); }

  // ================= the Eraser =================
  const pink = mat('#f494b0', { roughness: .88 });
  const ERG = reg(new THREE.Group()); const EB = new THREE.Group(); ERG.add(EB); const eu = {};
  { EB.add(RB(12, 20, 6.2, pink, 0, 10, 0, 1.3)); EB.add(RB(12.05, .9, 6.25, mat('#7a6478', { roughness: .95 }), 0, .45, 0, .4));
    const sc = canvas(512, 256), g = sc.getContext('2d'); g.fillStyle = '#2f6fd8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 22, 512, 16); g.fillRect(0, 218, 512, 16);
    g.fillStyle = '#ffd23e'; g.beginPath(); Sp(256, 128, 70, 30).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.strokeStyle = '#173a80'; g.lineWidth = 6; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 6; i++) g.fillRect(40 + i * 18, 70, 8, 116); for (let i = 0; i < 6; i++) g.fillRect(380 + i * 18, 70, 8, 116);
    EB.add(new THREE.Mesh(new THREE.BoxGeometry(12.5, 7, 6.7), new THREE.MeshStandardMaterial({ map: T(sc), roughness: .7 }))).children.at(-1).position.set(0, 6.5, 0);
    eu.em = planeM(); const e = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), eu.em); e.position.set(0, 15.9, 3.12); EB.add(e);
    eu.mm = planeM(); const mo = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), eu.mm); mo.position.set(0, 11.9, 3.12); EB.add(mo);
    eu.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 6.1, 14, 0); a.add(RB(1.8, 4.2, 1.8, pink, s * .7, -2, 0, .5)); a.add(RB(2.1, 1.7, 2.1, pink, s * .7, -4.4, 0, .6)); EB.add(a); return a; });
    ERG.userData.bl = blob(ERG, 17); }
  function eraser(t, x, y, z, ry, o = {}) { ERG.visible = true; ERG.position.set(x, y, z); ERG.rotation.set(0, ry, 0); ERG.scale.setScalar(o.s ?? 1); ERG.userData.bl.visible = y < 2;
    const q = o.sq || 0; EB.position.set(o.rx || 0, o.hop || 0, o.rz || 0); EB.rotation.set(o.pitch || 0, 0, o.tilt || 0); EB.scale.set(1 + q * .22, 1 - q * .28, 1 + q * .22);
    eu.arms.forEach((a, i) => a.rotation.set(o.armX ?? 0, 0, (i ? 1 : -1) * (o.armZ ?? .12)));
    setMap(eu.em, eyeTex({ eye: 'angry', iris: '#3a1a28', lidC: '#f494b0', ...(o.face || {}) })); setMap(eu.mm, mouthTex(o.mouth || 'frown')); ERG.updateMatrixWorld(true); }

  // pink crumbs (instanced)
  const NCR = 260; const CR = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#f08aa8', { roughness: .9 }), NCR)); const crS = []; { const r = rng(55); for (let i = 0; i < NCR; i++) crS.push([r(), r(), r(), r(), r()]); }
  let crN = 0;
  const putCrumb = (x, y, z, s, i) => { if (crN >= NCR) return; const k = crS[i % NCR]; _e.set(k[0] * 6, k[1] * 6, k[2] * 6); _q.setFromEuler(_e); _m.compose(V(x, y, z), _q, V(s, s * .7, s)); CR.setMatrixAt(crN++, _m); };
  function crumbBurst(t, t0, c, R, up, sz, n, i0 = 0) { if (t < t0) return; for (let i = 0; i < n; i++) { const k = crS[(i + i0) % NCR]; const dt = t - t0 - k[4] * .15; if (dt < 0) continue; const a = k[0] * PI * 2, sp = R * (.35 + k[1]), vy = up * (.4 + k[2]);
      const tl = (vy + Math.sqrt(vy * vy + 4 * 12 * Math.max(0, c.y))) / 24, d2 = Math.min(dt, tl); const y = Math.max(sz * .3, c.y + vy * d2 - 12 * d2 * d2); putCrumb(c.x + Math.cos(a) * sp * d2, y, c.z + Math.sin(a) * sp * d2 * .8, sz * (.5 + k[3]), i + i0); } }
  function crumbSpray(t, c, R, up, sz, n, life = .7, i0 = 0) { for (let i = 0; i < n; i++) { const k = crS[(i + i0) % NCR]; const dt = ((t / life + k[4]) % 1) * life; const a = k[0] * PI * 2, sp = R * (.4 + k[1]), vy = up * (.5 + k[2]);
      const y = c.y + vy * dt - 12 * dt * dt; if (y < 0) continue; putCrumb(c.x + Math.cos(a) * sp * dt, y, c.z + Math.sin(a) * sp * dt * .7, sz * (.5 + k[3]), i + i0); } }
  function crumbPile(c, R, sz, n, i0 = 0) { for (let i = 0; i < n; i++) { const k = crS[(i + i0) % NCR]; const a = k[0] * PI * 2, q = R * Math.sqrt(k[1]); putCrumb(c.x + Math.cos(a) * q, sz * .3 + (1 - q / R) * R * .35 * k[2], c.z + Math.sin(a) * q, sz * (.5 + k[3]), i + i0); } }

  // ================= particles + HUD =================
  const sparkle = (c, t, Rr, h, op = 1) => { sparks.visible = true; sparks.material.opacity = op; updParticles(sparks, s => { const a = s[0] * 6.283 + t * .4, r = Rr * Math.sqrt(s[1]); return [c.x + Math.cos(a) * r, c.y + ((s[2] + t * (.06 + s[3] * .1)) % 1) * h, c.z + Math.sin(a) * r]; }); };
  const glitter = (c, t, R, op = .8) => { motes.visible = true; motes.material.opacity = op; updParticles(motes, s => { const a = s[0] * 6.283 + t * (.3 + s[3]), r = R * (.3 + s[1] * .7); return [c.x + Math.cos(a) * r, c.y + (s[2] - .5) * R * .8 + Math.sin(t * 2 + s[0] * 9) * .3, c.z + Math.sin(a) * r * .5]; }); };
  const dustBurst = (c, lt, R) => { dust.visible = true; dust.material.opacity = .55 * Math.max(0, 1 - lt / 1.4); updParticles(dust, s => { const a = s[0] * 6.283, r = R * (.2 + s[1]) * eOut(Math.min(1, lt * 1.6)); return [c.x + Math.cos(a) * r, .6 + s[2] * 3 * eOut(Math.min(1, lt * 2)), c.z + Math.sin(a) * r * .7]; }); };
  function tag(str, a, y = .13, col = '#ffffff', size = 120, x = .5, rot = -.05) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W * x, H * y); hg.scale(z * s, z * s); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  const proj = (v) => { const p = v.clone().project(E.camera); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; };
  const tagAt = (str, v, a, col = '#ffe14a', size = 80, rot = 0) => () => { if (a <= 0) return; const [x, y] = proj(v); tag(str, a, y / H, col, size, x / W, rot)(); };

  // ================= captions =================
  const CAPS = [
    [0, 2.45, 'IN THIS TOWN, YOUR *DRAWINGS* COME *ALIVE*...'], [2.55, 4.3, '...EVERY NIGHT AT *MIDNIGHT*.'], [4.4, 6.2, 'SO EVERYBODY PRACTICES. *A LOT.*'],
    [6.3, 8.0, 'MAX DREW A *DRAGON*.'], [8.1, 9.7, 'LILY DREW A *KNIGHT*.'], [9.8, 11.75, 'MR. PETE DREW HIMSELF... WITH *ABS*.'],
    [11.85, 13.6, "AND ME? I *CAN'T* DRAW."], [13.7, 15.3, 'MY DOG HAS *FIVE LEGS*...'], [15.4, 16.9, '...AND *ONE EYE*.'], [17.0, 18.6, 'HIS NAME IS *SCRIBBLES*.'],
    [18.7, 20.0, '*BONG!* MIDNIGHT.'], [20.1, 21.9, 'EVERY DRAWING *JUMPED* OFF THE PAPER.'], [22.0, 23.6, 'SCRIBBLES TOOK *ONE STEP*...'], [23.7, 25.1, '...AND *FELL OVER*.'],
    [25.2, 26.8, 'EVERYBODY *LAUGHED*.'], [26.9, 28.5, 'THEN THE CLOCK STRUCK *THIRTEEN*.'], [28.6, 30.4, 'AND THE *ERASER* FELL FROM THE SKY.'], [30.5, 32.1, 'IT ERASES *MISTAKES*.'],
    [32.2, 34.0, "THE DRAGON'S WING WAS *CROOKED*."], [34.1, 35.8, "THE KNIGHT'S SWORD WAS TOO *SHORT*."], [35.9, 37.6, "MR. PETE'S ABS WERE... *FAKE*."], [37.7, 39.2, 'THEN IT SAW *SCRIBBLES*.'],
    [39.3, 41.0, '"*ALL*... *MISTAKES*."'], [41.1, 43.0, '"HE\'S NOT A MISTAKE. HE\'S *MINE!*"'], [43.1, 44.9, 'IT RUBBED. AND RUBBED. AND *RUBBED*.'], [45.0, 46.6, 'UNTIL IT WAS THE SIZE OF A *PEA*.'],
    [46.7, 48.0, 'SCRIBBLES *ATE* IT.'], [48.1, 49.9, 'NOW EVERYBODY DRAWS *BADLY*.'], [50.0, 51.6, '*ON PURPOSE.*'], [51.7, 53.9, 'MR. PETE STILL DRAWS THE *ABS*.'],
  ];
  const DURATION = 54.2;
  const B = CAPS.map(c => c[0]);
  const SEGMENTS = [...B, DURATION];

  const KEY = (i = 1.4, c = '#ffe2c0') => keyFrom(-5, 6, 7, i, c);
  const RIM = (i = 2.2, c = '#9fb4ff') => rim(V(0, 30, -40), V(0, 4, 4), i, c);
  const RED = (i = 2.6) => rim(V(0, 40, -60), V(0, 8, 0), i, '#ff6a8a');
  const flapOf = (t, hz = 3) => Math.sin(t * hz * PI * 2) > 0 ? 1 : -.6;
  const E0 = V(-1, 0, -9); // where the eraser lands
  const S0 = V(7.6, 0, 4.4); // where Scribbles stands later

  function frame(t) {
    for (const o of mine) o.visible = false; DS = []; crN = 0; CR.visible = true;
    clock(t < 18.75 ? 57 + t / 18.75 * 2.9 : 60); E.gold.intensity = 0; E.fx.intensity = 0;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .6, env = 0;
    const seg = B.findLastIndex(b => t >= b); const lt = t - B[seg]; if (seg >= 1 && t < 28.6) crayons.forEach(c => c.visible = true);
    const si = boil(t);
    // default paper states: before midnight drawn, after midnight blank
    const pre = t < 20.1;
    if (seg === 0) { // A1 FRAME 0: Max rides his crayon dragon over the night town, fire breath
      const x = -3.5 + lt * 1.6, y = 9.2 + Math.sin(t * 3) * .5;
      dd(t, DRA, x, y, -7, { flap: flapOf(t, 2.2), fire: 1, eye: 'open' });
      const cp = V(1.2, 6.2, 7.2); const dir = cp.clone().sub(V(x, y, -7)).setY(0).normalize();
      const mp = V(x - .2, y + 4.15 + Math.sin(t * 3) * .05, -7).addScaledVector(dir, .3);
      stand(max, mp.x, mp.y, mp.z, Math.atan2(dir.x, dir.z) + .35, { expr: 'laugh', sit: true, armsUp: .85 + Math.sin(t * 7) * .1 }, { s: .62 });
      glitter(V(x, y + 4, -12), t, 9, .7); sparkle(V(0, 0, -16), t, 16, 18, .35);
      cam(V(1.2 - lt * .3, 6.2, 7.2 - lt * .3), V(-2.6 + lt * .8, 11.6, -7), 56); KEY(1.4); RIM(2.6); bloomS = .7;
      extra = tagAt('WHOOSH', V(x - 6, y + 2, -7), lin(1.2, 1.35, lt) * (1 - lin(2.2, 2.45, lt)), '#ffffff', 70, -.1);
    } else if (seg === 1) { // A2 wide: drawings everywhere in the plaza
      dd(t, DRA, -14 + lt * 5, 15 + Math.sin(t * 3) * .6, -18, { flap: flapOf(t, 2.2), eye: 'open' });
      dd(t, KNI, -3.5 + lt * .9, 0, 5, { eye: 'happy' }, { roll: Math.sin(t * 9) * .06 });
      dd(t, UNI, 6 - lt * 1.5, Math.abs(Math.sin(t * 7)) * .5, 2, { walk: Math.sin(t * 14) }, { flip: true });
      dd(t, ROC, 11, 1 + eIn(lin(0, 1.7, lt)) * 12, -9, { fl: Math.sin(t * 30) });
      crowdAt(t, 'cheer'); for (const k of Object.keys(PP)) paper(k, null);
      stand(max, -7, 0, 7, .3, { expr: 'laugh', armsUp: .8 }); stand(lily, 1, 0, 7.5, -.2, { expr: 'happy', wave: t * 9 });
      sparkle(V(0, 0, -2), t, 18, 14, .4); glitter(V(0, 6, -4), t, 16, .6);
      cam(V(-1 + lt * 1.5, 10 - lt * .5, 24 - lt), V(0, 4, -2), 56); KEY(1.2); RIM(2.4);
    } else if (seg === 2) { // A3 earlier that night: everybody practices
      paper('max', 'dragon', { flap: -.4 }); paper('lil', 'knight', {}); paper('gir', 'dog', {}); paper('c1', 'uni', {}); paper('c2', 'rocket', {});
      kneel(max, P_MAX.x, P_MAX.z - 2.6, 0, { expr: 'determined', pitch: .45 }, { arms: drawArms(t, 0) }); kneel(lily, P_LIL.x, P_LIL.z - 2.6, 0, { expr: 'determined', pitch: .45 }, { arms: drawArms(t, 2) });
      kneel(girl, P_GIR.x, P_GIR.z - 2.6, 0, { expr: 'worried', pitch: .45 }, { arms: drawArms(t, 4) }); crowdAt(t, 'draw', [2]);
      stand(pete, -13, 0, 5, .6, { expr: 'smile' }, { paper: paperTex('pete', {}), arms: [[-.9, 0, .2], [-1.0, 0, -.3]], py: 2.7, pz: 1.6, prx: -.5 });
      cam(V(-5.6 + lt * .3, 4.6 - lt * .2, 7.4), V(-6.8, 1.7, .2), 50); KEY(1.4); RIM(2.0);
      extra = tag('11:57 PM', lin(.15, .3, lt), .12, '#ffe14a', 84, .5, -.03);
    } else if (seg === 3) { // A4 Max drew a dragon
      paper('lil', 'knight', {}); kneel(lily, P_LIL.x, P_LIL.z - 2.6, 0, { expr: 'determined', pitch: .45 }, { arms: drawArms(t, 2) });
      kneel(max, P_MAX.x, P_MAX.z - 2.6, .1, { expr: 'happy', pitch: -.05 }, { paper: paperTex('dragon', { flap: -.4 }), py: 3.2, pz: 1.9, arms: [[-1.25, 0, .3], [-1.25, 0, -.3]] });
      fshot(max, { yaw: .3, dist: 7.2 - lt * .3, dy: -.5, look: -.85, fov: 44 }); KC(1.5); RIM(2.2);
    } else if (seg === 4) { // A5 Lily drew a knight
      paper('max', 'dragon', { flap: -.4 }); kneel(max, P_MAX.x, P_MAX.z - 2.6, 0, { expr: 'happy', pitch: .4 }, { arms: drawArms(t, 0) });
      kneel(lily, P_LIL.x, P_LIL.z - 2.6, -.1, { expr: 'smile', pitch: -.05 }, { paper: paperTex('knight', {}), py: 3.2, pz: 1.9, arms: [[-1.25, 0, .3], [-1.25, 0, -.3]] });
      fshot(lily, { yaw: -.3, dist: 7.2 - lt * .3, dy: -.5, look: -.85, fov: 44 }); KC(1.5); RIM(2.2);
    } else if (seg === 5) { // A6 Mr. Pete drew himself... with abs
      crowdAt(t, 'neutral', [2]);
      stand(pete, -13, 0, 5, .5, { expr: lt > 1.0 ? 'smile' : 'happy', pitch: -.05 }, { paper: paperTex('pete', {}), py: 3.15, pz: 2.0 });
      fshot(pete, { yaw: .2, dist: 8.2 - lt * .3, dy: -.7, look: -1.15, fov: 46 }); KC(1.5); RIM(2.2);
      extra = tag('100% REAL', lin(1.0, 1.15, lt), .16, '#ffe14a', 86, .7, .08);
    } else if (seg === 6) { // A7 And me? I can't draw.
      paper('gir', 'dog', {});
      kneel(girl, P_GIR.x, P_GIR.z - 2.6, -.15, { expr: lt > .8 ? 'worried' : 'neutral', pitch: .05 }, { arms: [[-.5, 0, .1], [-1.5, 0, -.25]] });
      fshot(girl, { yaw: -.25, dist: 3.9 - lt * .2, dy: -.25, look: -.55, fov: 42 }); KC(1.5); RIM(2.2);
    } else if (seg === 7 || seg === 8) { // A8/A9 the drawing: five legs... and one eye
      paper('gir', 'dog', { eye: seg === 8 && lt > 1.0 && lt < 1.18 ? 'closed' : 'open' });
      kneel(girl, P_GIR.x, P_GIR.z - 2.6, 0, { expr: 'worried', pitch: .5 }, { arms: [[-1.2, 0, .3], [-1.2, 0, -.3]] });
      if (seg === 7) { cam(V(P_GIR.x + .1, 5.0 - lt * .3, P_GIR.z + 3.4), V(P_GIR.x, 0, P_GIR.z + 1.25), 46);
        const ex = []; for (let i = 0; i < 5; i++) { const x = 160 + i * 50 + (i === 2 ? 12 : 0) + 8, y = 330 + (i === 2 ? 122 : 108 + (i % 2) * 14) + 34; ex.push(tagAt(String(i + 1), paperPt(P_GIR, 'dog', x, y + 22), lin(.15 + i * .2, .27 + i * .2, lt), '#ffe14a', 64)); }
        extra = both(...ex);
      } else { const ep = paperPt(P_GIR, 'dog', 372, 192); cam(V(ep.x + .25, 1.7 - lt * .25, ep.z + 1.05), ep, 44); extra = tag('?!', lin(1.05, 1.2, lt), .22, '#ffffff', 110, .72, .1); }
      KEY(1.3); RIM(1.6);
    } else if (seg === 9) { // A10 His name is Scribbles.
      kneel(girl, P_GIR.x, P_GIR.z - 2.6, -.1, { expr: 'happy', pitch: -.05 }, { paper: paperTex('dog', {}), py: 3.25, pz: 1.85, arms: [[-1.3, 0, .32], [-1.3, 0, -.32]] });
      fshot(girl, { yaw: .2, dist: 7.0 - lt * .3, dy: -.5, look: -.85, fov: 44 }); KC(1.5); RIM(2.2);
      extra = tag('♥', lin(.6, .75, lt), .2, '#ff5a7a', 110, .72, .1);
    } else if (seg === 10) { // B1 BONG midnight
      const k = lt > .05 ? Math.exp(-(lt - .05) * 3) : 0; cam(V(8, 29, -24), V(0, 36, -45), 40 - k * 5); shk = .35 * k; flash = .25 * k;
      keyFrom(4, 2, 8, 1.2, '#ffe2c0'); rim(V(0, 50, -20), V(0, 35, -45), 1.5, '#a8bcff'); extra = tag('BONG!', lin(.05, .18, lt), .2, '#ffe14a', 170, .5, -.08);
    } else if (seg === 11) { // B2 every drawing jumped off the paper
      const k1 = eOut(lin(.1, .75, lt)), k2 = eOut(lin(.35, .95, lt)), k3 = eOut(lin(.55, 1.15, lt));
      paper('max', k1 > .02 ? null : 'dragon', { flap: -.4 }); paper('lil', k2 > .02 ? null : 'knight', {}); paper('c1', k3 > .02 ? null : 'uni', {}); paper('gir', 'dog', {});
      const peel = (D, P, k, p, h = 1) => { const s0 = 2.4 / D.wU; dd(t, D, P.x, Math.sin(k * PI) * 1.6 * h + .06, P.z + (1 - k) * PSZ * .4, p, { lay: 1 - k, s: mix(s0, 1, k) }); };
      peel(DRA, P_MAX, k1, { flap: lt > .8 ? flapOf(t, 2.5) : -.4, mouth: lt > .8 ? 'open' : 'grin' }, 2); peel(KNI, P_LIL, k2, { eye: lt > 1 ? 'happy' : 'open' }); peel(UNI, P_C1, k3, {});
      kneel(max, P_MAX.x, P_MAX.z - 2.6, 0, { expr: lt > .6 ? 'laugh' : 'shock', pitch: -.2 }, { arms: lt > .6 ? [[-2.6, 0, .3], [-2.6, 0, -.3]] : null }); kneel(lily, P_LIL.x, P_LIL.z - 2.6, 0, { expr: lt > .9 ? 'happy' : 'shock', pitch: -.15 });
      kneel(girl, P_GIR.x, P_GIR.z - 2.6, 0, { expr: 'shock' }); crowdAt(t, 'shock');
      sparkle(V(-3, 0, -2), t, 9, 9, .5); flash = .2 * Math.exp(-lt * 6);
      cam(V(-1.5, 6.2, 16.5), V(-2.8, 3.4, -.5), 58); KEY(1.4); RIM(2.4); bloomS = .7;
      extra = tagAt('POP!', V(P_MAX.x, 3, P_MAX.z), lin(.15, .3, lt) * (1 - lin(1.1, 1.3, lt)), '#ffffff', 80, -.1);
    } else if (seg === 12 || seg === 13) { // B3/B4 Scribbles: one step... and fell over
      if (seg === 12) { const k = eOut(lin(.05, .6, lt)); const s0 = 2.4 / SCR.wU; const step = lin(1.0, 1.25, lt);
        paper('gir', k > .02 ? null : 'dog', {});
        dd(t, SCR, P_GIR.x, Math.sin(k * PI) * .8 + .06 + Math.sin(step * PI) * .25, P_GIR.z + (1 - k) * PSZ * .4 + step * .5, { eye: lt > .65 ? 'happy' : 'open', walk: step > 0 && step < 1 ? 1 : 0 }, { lay: 1 - k, s: mix(s0, 1, k), roll: step >= 1 ? Math.sin((lt - 1.25) * 9) * .06 * (lt - 1.25) * 3 : 0 });
        kneel(girl, P_GIR.x, P_GIR.z - 2.6, 0, { expr: lt > .7 ? 'happy' : 'shock', pitch: .3 }, { arms: lt > .7 ? [[-1.7, 0, .5], [-1.7, 0, -.5]] : null });
        cam(V(P_GIR.x + 3.6 - lt * .2, 2.3, P_GIR.z + 6.8 - lt * .3), V(P_GIR.x - .1, 2.1, P_GIR.z - .6), 46);
      } else { const f = eIn(lin(.25, .62, lt)); const bounce = lt > .62 ? Math.abs(Math.sin((lt - .62) * 14)) * .25 * Math.exp(-(lt - .62) * 6) : 0;
        paper('gir', null);
        dd(t, SCR, P_GIR.x, .06 + bounce, P_GIR.z + .5, { eye: lt < .2 ? 'happy' : lt < .62 ? 'scared' : 'dizzy', walk: 0, mouth: lt > .62 ? 'wavy' : 'tongue' }, { roll: -(lt < .25 ? Math.sin(lt * 30) * .08 : f * PI / 2) });
        kneel(girl, P_GIR.x, P_GIR.z - 2.6, 0, { expr: lt > .6 ? 'worried' : 'happy', pitch: .35 });
        cam(V(P_GIR.x + 3.2, 2.2, P_GIR.z + 6.2), V(P_GIR.x - .1, 2.0, P_GIR.z - .6), 46); shk = lt > .62 && lt < .9 ? .08 : 0;
        extra = tagAt('BONK', V(P_GIR.x - 1.2, 2.4, P_GIR.z + .5), lin(.62, .75, lt), '#ffffff', 90, -.12);
      }
      KEY(1.4); RIM(2.0);
    } else if (seg === 14) { // B5 everybody laughed (and the girl is sad)
      paper('gir', null); paper('max', null); paper('lil', null);
      dd(t, SCR, 2.0, .06, 5.0, { eye: 'dizzy', mouth: 'wavy' }, { roll: -PI / 2 });
      stand(girl, 3.9, 0, 4.4, -.45, { expr: 'worried', pitch: .4 });
      stand(max, -4.5, 0, -1, .35, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(t * 10)) * .1, pitch: -.15 }); stand(lily, 0, 0, -2.5, .2, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(t * 11)) * .1 });
      dd(t, DRA, -9, 0, -6, { eye: 'happy', mouth: 'open', flap: -.4 }); dd(t, KNI, 2.6, Math.abs(Math.sin(t * 9)) * .2, -4, { eye: 'happy', laugh: 1 }, { roll: Math.sin(t * 12) * .08 });
      crowdAt(t, 'laugh');
      cam(V(3.4 - lt * .3, 3.6, 17.5), V(1.8, 3.4, -2), 52); KEY(1.4); RIM(2.2);
      extra = tag('HA HA HA', lin(.1, .25, lt), .14, '#ffffff', 80, .4, -.06);
    } else if (seg === 15) { // C1 the clock struck thirteen
      const on = lt > .45; env = on ? 3 : 0; const k = on ? Math.exp(-(lt - .45) * 3) : 0; flash = .35 * k; shk = .3 * k;
      cam(V(7 - lt * .6, 28 + lt * .4, -23), V(0, 36, -45), 38 - k * 4); keyFrom(4, 2, 8, 1.2, on ? '#ffb0b0' : '#ffe2c0'); rim(V(0, 50, -20), V(0, 35, -45), 1.5, on ? '#ff6a8a' : '#a8bcff');
      extra = both(tag('BONG...', lin(.0, .12, lt) * (1 - lin(.4, .45, lt)), .2, '#ffe14a', 120, .5, -.06), tag('13?!', lin(.45, .6, lt), .2, '#ff5a5a', 190, .5, -.08));
    } else if (seg === 16) { // C2 the Eraser fell from the sky
      env = 3; const land = .55; const fall = eIn(lin(.05, land, lt)); const y = (1 - fall) * 90; const ik = lt > land ? Math.exp(-(lt - land) * 4) : 0;
      eraser(t, E0.x, y, E0.z, 0, { sq: ik * Math.cos((lt - land) * 18), face: { eye: lt > 1.1 ? 'angry' : 'open' }, mouth: 'frown' });
      if (lt > land) { crumbBurst(t, land, V(E0.x, .5, E0.z + 2), 14, 7, .7, 90); dustBurst(V(E0.x, 0, E0.z), lt - land, 22); }
            dd(t, KNI, 2.6, 0, -3.5, { eye: 'scared' }); dd(t, DRA, -10.5, 0, -4, { eye: 'scared', flap: -.4 }); crowdAt(t, 'up', [], V(E0.x, 0, E0.z));
      cam(V(3.5, 1.6, 17), V(-.8, 11, -9), 58); shk = lt > land ? .6 * ik : 0; flash = lt > land ? .3 * ik : 0; KEY(1.3, '#ffd0d0'); RED(2.6);
      extra = tag('BOOM', lin(land, land + .12, lt), .17, '#ffffff', 150, .5, -.06);
    } else if (seg === 17) { // C3 it erases mistakes (close on its face)
      env = 3; eraser(t, E0.x, 0, E0.z, 0, { pitch: .06 + lt * .02, face: { eye: 'angry', look: [Math.sin(t * 2) * .6, .4] }, mouth: lt > .7 ? 'wavy' : 'frown', armZ: .2 });
      crumbPile(V(E0.x, 0, E0.z + 2), 7, .7, 60);
      cam(V(.4 - lt * .2, 9.5, 5.5 - lt * .6), V(-1, 14.6, -6.5), 46); KC(1.4, '#ffd8d8', 4, -3); RED(2.4);
    } else if (seg === 18) { // C4 the dragon's crooked wing -> erased
      env = 3; const DP = V(-9, 0, -3.5); const er = lin(.35, 1.5, lt); const rub = lt > .3 && lt < 1.55;
      dd(t, DRA, DP.x, 0, DP.z, { eye: 'scared', mouth: 'open', flap: -.4 }, { er: Math.round(er * 10) / 10, op: 1 - lin(1.5, 1.7, lt) });
      eraser(t, DP.x + 6.2, 0, DP.z - 1.0, -.3, { s: .5, rx: rub ? Math.sin(t * 22) * 2.4 - 4 * er : 0, tilt: rub ? .4 + Math.sin(t * 22) * .1 : 0, face: { eye: 'angry' }, mouth: rub ? 'wavy' : 'frown' });
      if (rub) crumbSpray(t, V(DP.x + 1 - er * 3, 3, DP.z + 1.5), 6, 6, .5, 80, .6); crumbPile(V(DP.x, 0, DP.z + 1), 5, .5, 50, 100);
      cam(V(-11.5, 6, 18), V(-7, 5.2, -3), 54); KEY(1.4, '#ffd8d8'); RED(2.4);
      extra = tag('GONE.', lin(1.55, 1.7, lt), .17, '#ffffff', 120, .5, -.05);
    } else if (seg === 19) { // C5 the knight's short sword -> stamped
      env = 3; const KP = V(2.5, 0, -3); const up = eOut(lin(.1, .6, lt)), slam = eIn(lin(.6, .78, lt)); const hit = lt > .78; const ik = hit ? Math.exp(-(lt - .78) * 5) : 0;
      if (!hit) dd(t, KNI, KP.x, 0, KP.z, { eye: 'scared' }, { roll: Math.sin(t * 30) * .04 });
      eraser(t, KP.x, (up - slam) * 11, KP.z - .3, .15, { s: .45, sq: hit ? ik * 1.2 : 0, face: { eye: hit ? 'closed' : 'angry' }, mouth: hit ? 'flat' : 'open' });
      if (hit) { crumbBurst(t, .78, V(KP.x, .5, KP.z + 1), 9, 6, .45, 70, 40); dustBurst(V(KP.x, 0, KP.z), lt - .78, 10); }
      cam(V(7, 4, 15), V(2.4, 6.5, -3), 54); shk = .4 * ik; KEY(1.4, '#ffd8d8'); RED(2.4);
      extra = both(tagAt('tiny sword', V(KP.x + 1.6, 3.4, KP.z), lin(.1, .2, lt) * (1 - lin(.55, .6, lt)), '#ffffff', 50, .1), tag('GONE.', lin(1.0, 1.15, lt), .17, '#ffffff', 120, .5, -.05));
    } else if (seg === 20) { // C6 Mr. Pete's abs... fake (the eraser wipes across)
      env = 3; const PD = V(-11.6, 0, 3); const sw = lin(.35, .85, lt); const swiped = lt > .62;
      dd(t, PET, PD.x, 0, PD.z, swiped ? { abs: false } : { abs: true, flex: 1 }, {});
      stand(pete, -15.2, 0, 4.6, .55, { expr: swiped ? 'shock' : 'smile', pitch: swiped ? .25 : 0, armsOut: swiped ? .3 : 0 });
      if (lt > .3 && lt < .9) eraser(t, mix(-2, -22, sw), 0, 6.2, .1, { s: .62, tilt: .25, face: { eye: 'angry' }, mouth: 'wavy' });
      if (lt > .55) crumbBurst(t, .55, V(PD.x, 3, PD.z + 1), 5, 3, .35, 50, 120);
      cam(V(-11.6, 4.2, 15.5), V(-12.8, 3.4, 3.4), 46); KEY(1.4, '#ffd8d8'); RED(2.2);
      extra = tag('...OH.', lin(1.15, 1.3, lt), .16, '#ffffff', 100, .68, .06);
    } else if (seg === 21 || seg === 22) { // C7/C8 it saw Scribbles. "ALL... MISTAKES."
      env = 3; const EP = V(2, 0, -10);
      dd(t, SCR, S0.x, .06, S0.z, { eye: 'scared', look: [-.6, -1], mouth: 'wavy' }, { roll: Math.sin(t * 25) * .03 });
      const talk = seg === 22 && lt > .1 && lt < 1.5; eraser(t, EP.x, 0, EP.z, .4, { pitch: seg === 22 ? .22 : .1 + lt * .06, face: { eye: 'angry', look: [.5, 1] }, mouth: talkM(t, talk, 'shout', 'open', 3.2) || 'frown', armX: -.3, armZ: .3 });
      crumbPile(V(-9, 0, -2.5), 5, .5, 40, 100);
      if (seg === 21) { cam(V(S0.x + 1.4 - lt * .2, 1.0, S0.z + 4.8), V(EP.x + 1, 10, EP.z), 60); }
      else { cam(V(6.5, 7.5, 11), V(EP.x + .6, 14.4, EP.z + 1), 48); shk = talk ? .05 : 0; }
      KC(1.2, '#ffd8d8', 3, -2); RED(2.6);
    } else if (seg === 23) { // C9 "He's not a mistake. He's MINE!"
      env = 3; const EP = V(0, 0, -10); const GP = V(6.6, 0, 2.4);
      dd(t, SCR, S0.x + .3, .06, S0.z + .9, { eye: 'open', look: [-.8, -.6], mouth: 'smile' });
      stand(girl, GP.x, 0, GP.z, Math.atan2(EP.x - GP.x, EP.z - GP.z), { expr: lt > .9 ? 'shout' : 'determined', armsOut: .95, pitch: -.25 });
      fshot(girl, { yaw: .4, dist: 5.2 - lt * .3, dy: -2.0, look: -.9, fov: 50 }); KC(1.6, '#ffe2d0', 3, 2.5); RED(2.6); shk = lt > .9 && lt < 1.2 ? .05 : 0;
    } else if (seg === 24) { // C10 it rubbed. and rubbed. and RUBBED. (and got smaller every time)
      env = 3; const pulses = [.05, .62, 1.2]; const pi = pulses.findLastIndex(p => lt >= p); const pl = lt - pulses[Math.max(0, pi)];
      const SS = [.62, .46, .33, .22]; const rub = pi >= 0 && pl < .45; const s = pi < 0 ? SS[0] : rub ? mix(SS[pi], SS[pi + 1], eIO(pl / .45)) : SS[pi + 1];
      const er = rub ? Math.sin(pl / .45 * PI) * .22 : 0;
      dd(t, SCR, S0.x, .06, S0.z, { eye: rub ? 'closed' : 'open', mouth: rub ? 'wavy' : 'smile' }, { er: Math.round(er * 10) / 10 });
      eraser(t, S0.x + 1.2 + 4.2 * s / .62, 0, S0.z - 1.2, -.15, { s, rx: rub ? Math.sin(t * 26) * 2.2 : 0, tilt: rub ? .42 + Math.sin(t * 26) * .12 : .05, face: { eye: rub ? 'angry' : 'tired', sweat: pi >= 1 ? 1 : 0 }, mouth: rub ? 'wavy' : 'open' });
      if (rub) crumbSpray(t, V(S0.x + .6, 2.2, S0.z - 1.5), 6, 5, .3, 70, .55); crumbPile(V(S0.x + .6, 0, S0.z - 1), 3 + pi * .5, .28, 50 + pi * 20, 120);
      stand(girl, S0.x - 3.6, 0, S0.z - .5, .75, { expr: 'shock', pitch: .1 });
      cam(V(S0.x + 1.0, 3.4, S0.z + 11), V(S0.x + 1.6, 3.0, S0.z - 1), 54); shk = rub ? .06 : 0; KEY(1.4, '#ffd8d8'); RED(2.4);
      extra = tag(['RUB', 'RUB', 'RUB!'][Math.max(0, pi)], rub ? 1 : 0, .17, '#ffffff', 100 + pi * 20, .3 + pi * .2, -.08 + pi * .06);
    } else if (seg === 25) { // C11 until it was the size of a pea
      env = 3; const TE = V(S0.x + .5, 0, S0.z + 1.4);
      dd(t, SCR, S0.x - .4, .06, S0.z, { eye: 'open', look: [.4, 1], mouth: 'smile' });
      eraser(t, TE.x, 0, TE.z, -.3, { s: .03, sq: Math.abs(Math.sin(t * 9)) * .25, face: { eye: 'tired', sweat: 1 }, mouth: 'open' });
      crumbPile(V(S0.x + .5, 0, S0.z + .6), 3.2, .16, 140, 0);
      cam(V(TE.x + .9, 1.0, TE.z + 3.4), V(TE.x - .4, .75, TE.z - .3), 44); KC(1.3, '#ffd8d8', 1.5, -1); RED(2.0);
      extra = tagAt('pea', V(TE.x - .35, .9, TE.z), lin(.6, .75, lt), '#ffffff', 60, -.1);
    } else if (seg === 26) { // C12 Scribbles ate it. GULP. BURP.
      const TE = V(S0.x + .5, 0, S0.z + 1.4); const gulp = lt > .5; env = gulp ? 0 : 3; flash = gulp ? .25 * Math.exp(-(lt - .5) * 5) : 0;
      const m = lt < .2 ? 'smile' : lt < .5 ? 'open' : lt < .95 ? 'chomp' : lt < 1.15 ? 'open' : 'tongue';
      dd(t, SCR, S0.x - .4, .06 + (gulp && lt < .7 ? Math.sin((lt - .5) * PI / .2) * .25 : 0), S0.z, { eye: lt > .5 ? 'happy' : 'open', look: [.4, 1], mouth: m });
      if (!gulp) { const k = eIn(lin(.2, .5, lt)); eraser(t, mix(TE.x, S0.x + .75, k), mix(0, 1.5, k) + Math.sin(k * PI) * .8, mix(TE.z, S0.z + .15, k), -.3, { s: .03, face: { eye: 'shock' }, mouth: 'open' }); }
      crumbPile(V(S0.x + .5, 0, S0.z + .6), 3.2, .16, 140, 0); if (lt > 1.0) crumbBurst(t, 1.0, V(S0.x + .9, 2, S0.z + .4), 2, 2, .12, 20, 200);
      cam(V(S0.x + .9, 1.6, S0.z + 4.6), V(S0.x - .1, 1.55, S0.z), 46); KC(1.3, gulp ? '#ffe2c8' : '#ffd8d8', 1.5, -1); if (gulp) RIM(2.2); else RED(2.0);
      extra = both(tag('GULP', lin(.5, .62, lt) * (1 - lin(.95, 1.0, lt)), .17, '#ffe14a', 120, .5, -.05), tag('BURP!', lin(1.0, 1.12, lt), .17, '#ff8fc8', 130, .55, .06));
    } else if (seg === 27) { // D1 now everybody draws badly
      dd(t, DRB, -7 + lt * 3, 8.5 + Math.sin(t * 3) * .5, -8, { bad: 1, flap: flapOf(t, 3), eye: 'happy', mouth: 'open' });
      dd(t, KNB, -4, Math.abs(Math.sin(t * 8)) * .3, 3, { long: 1, eye: 'happy', laugh: 1 }, { roll: Math.sin(t * 8) * .06 });
      DOGS.forEach((D, i) => { const a = t * .9 + i * 1.6, R = 3.5 + i * 1.2; dd(t, D, Math.sin(a) * R + .5, Math.abs(Math.sin(t * 9 + i)) * .3, Math.cos(a) * R * .5 + 1, { ...DOGP[i], walk: Math.sin(t * 12 + i), eye: i % 2 ? 'happy' : 'open', mouth: 'tongue' }, { flip: Math.cos(a) < 0 }); });
      dd(t, SCR, 3.6, Math.abs(Math.sin(t * 9)) * .3, 7, { walk: Math.sin(t * 12), eye: 'happy', mouth: 'tongue' });
      crowdAt(t, 'cheer'); stand(girl, 5.6, 0, 6, -.2, { expr: 'laugh', armsUp: .85 }); stand(max, -7, 0, 5.5, .3, { expr: 'laugh', wave: t * 9 }); stand(lily, 8.5, 0, 3, -.4, { expr: 'happy', armsUp: .7 });
      sparkle(V(0, 0, -4), t, 18, 14, .45);
      cam(V(1 - lt * .6, 6.5 - lt * .3, 20 - lt * .8), V(0, 4.2, -1), 56); KEY(1.3); RIM(2.4);
    } else if (seg === 28) { // D2 on purpose
      stand(girl, 6.0, 0, 5, -.15, { expr: 'laugh' }, { paper: paperTex('dog', { legs: 8, eyes: 3, col: '#ff7a3a', cd: '#c2501e', cl: '#ffc08a' }), py: 2.9, pz: 1.9 });
      dd(t, SCR, 8.8, Math.abs(Math.sin(t * 9)) * .25, 6.2, { eye: 'happy', mouth: 'tongue' });
      stand(max, 2.6, 0, 4.6, .15, { expr: 'laugh' }, { paper: paperTex('dragon', { bad: 1, flap: .3 }), py: 2.9, pz: 1.9 });
      cam(V(4.6 - lt * .2, 4.0, 18.5 - lt * .4), V(4.5, 3.4, 4.8), 44); KEY(1.5); RIM(2.2);
      extra = tag('★', lin(.3, .45, lt), .19, '#ffe14a', 120, .75, .1);
    } else { // D3 Mr. Pete still draws the abs
      const fl = .5 + .5 * Math.sin(t * 6); dd(t, PEB, -10.0, 0, 3.0, { abs: true, flex: Math.round(fl) }, {});
      stand(pete, -14.2, 0, 4.4, .45, { expr: 'smile', pitch: -.05, armsUp: .5 + fl * .12 });
      crowdAt(t, 'laugh', [2]);
      cam(V(-12.1 - lt * .2, 4.0, 19 - lt * .4), V(-12.1, 3.4, 3.6), 46); KEY(1.4); RIM(2.2);
      extra = both(tag('STILL 100% REAL', lin(.9, 1.05, lt), .15, '#ffe14a', 74, .5, -.04)); fade = sm(53.75, 54.2, t);
    }
    // finalize: billboard doodles, crumbs
    for (const D of DS) if (D.bb) { const p = E.camera.position; D.g.rotation.y = Math.atan2(p.x - D.g.position.x, p.z - D.g.position.z) + D.yo; }
    CR.count = crN; CR.instanceMatrix.needsUpdate = true; CR.visible = crN > 0;
    return { env, flash, fade, extra, shk, bloomS };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
