import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lin = (a, b, x) => clamp((x - a) / (b - a));
export const eOut = x => 1 - Math.pow(1 - clamp(x), 3);
export const eIn = x => Math.pow(clamp(x), 3);
export const eIO = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const eBack = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const mix = (a, b, t) => a + (b - a) * t;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// ---------------- faces ----------------
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function drawFace(kind, expr, opts = {}) {
  const c = canvas(512, 512), g = c.getContext('2d');
  g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round';
  const ink = '#2a1a14';
  if (kind === 'human') {
    const iris = opts.iris || '#7a4a22';
    const E = { neutral: {}, worried: { brow: -0.35 }, shock: { big: 1.18, brow: -0.25 }, happy: { blush: 1 },
      laugh: { closed: 1, blush: 1 }, determined: { brow: 0.35 }, shout: { brow: 0.35 }, brace: { squeeze: 1, brow: 0.3 }, smile: { blush: .6 } }[expr] || {};
    const ex = [78, 178], ey = 122;
    for (let i = 0; i < 2; i++) {
      const x = ex[i], s = i ? 1 : -1;
      if (E.closed) {
        g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 22, ey + 8); g.quadraticCurveTo(x, ey - 18, x + 22, ey + 8); g.stroke();
      } else if (E.squeeze) { // eyes squeezed shut: > <
        g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x + s * 22, ey - 12); g.lineTo(x - s * 18, ey + 4); g.lineTo(x + s * 22, ey + 20); g.stroke();
      } else {
        const k = E.big || 1;
        g.save(); g.translate(x, ey); g.scale(k, k);
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 2, 22, 28, 0, 0, Math.PI * 2); g.fill();
        g.save(); g.beginPath(); g.ellipse(0, 2, 22, 28, 0, 0, Math.PI * 2); g.clip();
        const ir = E.big ? 13 : 18;
        const gr = g.createLinearGradient(0, -20, 0, 24); gr.addColorStop(0, '#1d0f08'); gr.addColorStop(.55, iris); gr.addColorStop(1, '#e9b47a');
        g.fillStyle = gr; g.beginPath(); g.arc(0, 6, ir, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#120804'; g.beginPath(); g.arc(0, 6, ir * .45, 0, Math.PI * 2); g.fill();
        g.restore();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(-6, -4, 6.5, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(7, 13, 3.2, 0, Math.PI * 2); g.fill();
        // lash
        g.strokeStyle = ink; g.lineWidth = 6.5; g.beginPath(); g.ellipse(0, 2, 23, 29, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
        g.lineWidth = 4; g.beginPath(); g.moveTo(s * 21, -10); g.lineTo(s * 29, -17); g.stroke();
        g.lineWidth = 2.5; g.globalAlpha = .5; g.beginPath(); g.ellipse(0, 2, 22, 28, 0, Math.PI * .25, Math.PI * .75); g.stroke(); g.globalAlpha = 1;
        g.restore();
      }
      // brows
      const b = E.brow || 0;
      g.strokeStyle = ink; g.lineWidth = 8; g.beginPath();
      const by = 74 - (E.big ? 8 : 0);
      g.moveTo(x - s * 22, by + s * 0 + (b > 0 ? 0 : 0) + (-b * 14) * (s > 0 ? 0 : 0));
      // inner end x - s*22 (towards center), outer x + s*22
      const inner = [x - s * 20, by + b * 12], outer = [x + s * 22, by - b * 6 - 3];
      g.beginPath(); g.moveTo(inner[0], inner[1]); g.quadraticCurveTo(x, by - 6, outer[0], outer[1]); g.stroke();
    }
    if (E.blush) { g.fillStyle = 'rgba(240,110,110,' + (.35 * E.blush) + ')'; g.beginPath(); g.ellipse(52, 168, 16, 8, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(204, 168, 16, 8, 0, 0, 7); g.fill(); }
    g.strokeStyle = ink; g.fillStyle = '#5a1e1e'; g.lineWidth = 6;
    const my = 196;
    if (expr === 'happy' || expr === 'smile') { g.beginPath(); g.moveTo(108, my - 4); g.quadraticCurveTo(128, my + 16, 148, my - 4); g.stroke(); }
    else if (expr === 'laugh') { g.beginPath(); g.moveTo(100, my - 10); g.lineTo(156, my - 10); g.quadraticCurveTo(156, my + 26, 128, my + 26); g.quadraticCurveTo(100, my + 26, 100, my - 10); g.fill(); g.stroke();
      g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 15, 14, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(104, my - 8, 48, 7); }
    else if (expr === 'shock') { g.beginPath(); g.ellipse(128, my + 4, 11, 15, 0, 0, 7); g.fill(); g.stroke(); }
    else if (expr === 'shout') { g.beginPath(); g.ellipse(128, my + 6, 24, 21, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 18, 14, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(112, my - 12, 32, 7); }
    else if (expr === 'brace') { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(98, my - 10, 60, 24, 10); g.fill(); g.stroke(); g.lineWidth = 3.5; for (const q of [113, 128, 143]) { g.beginPath(); g.moveTo(q, my - 9); g.lineTo(q, my + 13); g.stroke(); } g.beginPath(); g.moveTo(99, my + 2); g.lineTo(157, my + 2); g.stroke(); }
    else if (expr === 'worried') { g.beginPath(); g.moveTo(112, my + 4); g.quadraticCurveTo(120, my - 4, 128, my + 2); g.quadraticCurveTo(136, my + 8, 144, my); g.stroke(); }
    else if (expr === 'determined') { g.beginPath(); g.moveTo(110, my); g.lineTo(146, my - 2); g.stroke(); }
    else { g.beginPath(); g.moveTo(114, my); g.quadraticCurveTo(128, my + 5, 142, my); g.stroke(); }
  } else if (kind === 'pebble' || kind === 'pebbleGlow') {
    const glow = kind === 'pebbleGlow';
    const ex = [76, 180], ey = 112, look = opts.look || [0, 0];
    for (let i = 0; i < 2; i++) {
      const x = ex[i];
      if (expr === 'happy' || (expr === 'wink' && i === 1)) {
        g.strokeStyle = glow ? '#fff3b0' : '#1a1410'; g.lineWidth = 13; g.beginPath(); g.moveTo(x - 30, ey + 10); g.quadraticCurveTo(x, ey - 30, x + 30, ey + 10); g.stroke();
        continue;
      }
      if (glow) {
        const gr = g.createRadialGradient(x, ey, 4, x, ey, 46); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.5, '#ffd34d'); gr.addColorStop(1, 'rgba(255,170,0,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, ey, 46, 0, 7); g.fill(); continue;
      }
      g.fillStyle = '#fff'; g.strokeStyle = '#1a1410'; g.lineWidth = 5; g.beginPath(); g.arc(x, ey, 36, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#16110d'; g.beginPath(); g.arc(x + look[0] * 10, ey + 4 + look[1] * 10, 23, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8 + look[0] * 10, ey - 6 + look[1] * 10, 9, 0, 7); g.fill();
      g.beginPath(); g.arc(x + 9 + look[0] * 10, ey + 13 + look[1] * 10, 4, 0, 7); g.fill();
    }
    if (!glow) {
      g.strokeStyle = '#1a1410'; g.lineWidth = 6;
      if (expr === 'happy' || expr === 'wink') { g.fillStyle = '#3b1a14'; g.beginPath(); g.moveTo(108, 178); g.quadraticCurveTo(128, 214, 148, 178); g.closePath(); g.fill(); g.stroke(); }
      else if (expr === 'sad') { g.beginPath(); g.moveTo(112, 196); g.quadraticCurveTo(128, 182, 144, 196); g.stroke(); }
      else if (expr === 'shock') { g.fillStyle = '#3b1a14'; g.beginPath(); g.ellipse(128, 190, 9, 12, 0, 0, 7); g.fill(); }
      else { g.beginPath(); g.moveTo(116, 186); g.quadraticCurveTo(128, 196, 140, 186); g.stroke(); }
      g.fillStyle = 'rgba(255,140,120,.35)'; g.beginPath(); g.ellipse(46, 162, 16, 8, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(210, 162, 16, 8, 0, 0, 7); g.fill();
    }
  }
  return tex(c);
}

function shirtTex(o) {
  const c = canvas(256, 256), g = c.getContext('2d');
  g.fillStyle = o.base; g.fillRect(0, 0, 256, 256);
  if (o.style === 'jacket') {
    g.fillStyle = o.inner; g.fillRect(96, 0, 64, 256);
    g.fillStyle = o.trim; g.fillRect(88, 0, 10, 256); g.fillRect(158, 0, 10, 256);
    g.fillStyle = o.trim; g.beginPath(); g.moveTo(70, 0); g.lineTo(128, 60); g.lineTo(186, 0); g.lineTo(160, 0); g.lineTo(128, 34); g.lineTo(96, 0); g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(26, 150, 50, 36); g.fillRect(180, 150, 50, 36);
    g.fillStyle = o.trim; g.fillRect(0, 232, 256, 24);
    if (o.emblem) { g.fillStyle = o.emblem; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 9 : 20; g.lineTo(128 + Math.cos(a) * r, 120 + Math.sin(a) * r); } g.fill(); }
    // fabric noise
    const r = rng(7); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},.05)`; g.fillRect(r() * 256, r() * 256, 3, 3); }
  } else if (o.style === 'hoodie') {
    g.fillStyle = o.trim; g.beginPath(); g.moveTo(60, 0); g.quadraticCurveTo(128, 70, 196, 0); g.fill();
    g.fillStyle = '#fff'; g.fillRect(110, 40, 5, 50); g.fillRect(141, 40, 5, 50);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(70, 160, 116, 50);
    g.fillStyle = o.trim; g.fillRect(0, 236, 256, 20);
  } else if (o.style === 'varsity') {
    g.fillStyle = o.trim; g.fillRect(0, 0, 256, 26); g.fillRect(0, 230, 256, 26);
    g.fillStyle = '#fff'; g.fillRect(122, 26, 12, 204);
    g.fillStyle = o.inner; g.font = 'bold 70px Pop'; g.fillText('L', 40, 130);
  } else {
    g.fillStyle = o.trim; g.fillRect(0, 0, 256, 18);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(90, 90, 76, 50);
  }
  return tex(c);
}

// ---------------- avatar ----------------
const matCache = {};
function mat(color, o = {}) { const k = color + JSON.stringify(o); if (!matCache[k]) matCache[k] = new THREE.MeshStandardMaterial({ color, roughness: .75, metalness: 0, ...o }); return matCache[k]; }
function box(w, h, d, m, x = 0, y = 0, z = 0) { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); return me; }

export function makeAvatar(o) {
  const root = new THREE.Group();
  const skin = mat(o.skin);
  const pants = mat(o.pants), shoes = mat(o.shoes || '#222'), sleeve = mat(o.sleeve || o.shirt.base);
  const mkLeg = (x) => { const p = new THREE.Group(); p.position.set(x, 2, 0);
    p.add(box(.96, 1.6, .96, pants, 0, -.8, 0)); p.add(box(1, .42, 1.12, shoes, 0, -1.79, .06)); root.add(p); return p; };
  const legL = mkLeg(-.5), legR = mkLeg(.5);
  const tmats = [mat(o.shirt.base), mat(o.shirt.base), mat(o.shirt.base), mat(o.shirt.base), new THREE.MeshStandardMaterial({ map: shirtTex(o.shirt), roughness: .8 }), mat(o.shirt.base)];
  const torso = new THREE.Mesh(new RoundedBoxGeometry(2, 2, 1, 2, .08), mat(o.shirt.base)); torso.position.y = 3;
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.94), tmats[4]); front.position.z = .505; torso.add(front);
  root.add(torso);
  const mkArm = (s) => { const p = new THREE.Group(); p.position.set(s * 1.5, 3.85, 0);
    p.add(box(.94, 1.45, .94, sleeve, 0, -.62, 0)); p.add(box(.9, .6, .9, skin, 0, -1.62, 0)); root.add(p); return p; };
  const armL = mkArm(-1), armR = mkArm(1);
  const head = new THREE.Group(); head.position.y = 4.02; root.add(head);
  const hs = o.headSize || 1.45;
  const hm = new THREE.Mesh(new RoundedBoxGeometry(hs * 1.06, hs, hs, 3, .22), skin); hm.position.y = hs / 2 + .02; head.add(hm);
  const faces = {};
  const faceMat = new THREE.MeshStandardMaterial({ transparent: true, roughness: .7, depthWrite: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(hs * .98, hs * .98), faceMat); face.position.set(0, hs / 2 + .02, hs / 2 + .006); head.add(face);
  const setExpr = (e) => { if (!faces[e]) faces[e] = drawFace('human', e, { iris: o.iris }); if (faceMat.map !== faces[e]) { faceMat.map = faces[e]; faceMat.needsUpdate = true; } };
  setExpr('neutral');
  // hair
  const hair = mat(o.hairColor, { roughness: .6 });
  const r = rng(o.seed || 1), hy = hs + .02, hw = hs * 1.06;
  const H = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = box(w, h, d, hair, x, y, z); m.rotation.set(rx, ry, rz); head.add(m); return m; };
  if (o.hair === 'spiky') {
    H(hw + .16, .42, hs + .18, 0, hy + .05, -.03);
    H(hw + .16, .9, .35, 0, hy - .35, -hs / 2 - .05);
    H(.3, .95, hs + .1, -hw / 2 - .05, hy - .35, -.08); H(.3, .95, hs + .1, hw / 2 + .05, hy - .35, -.08);
    for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2; H(.42 + r() * .2, .4 + r() * .3, .42 + r() * .2, Math.cos(a) * (.2 + r() * .4), hy + .28 + r() * .15, Math.sin(a) * .4 - .1, (r() - .5) * .6, r() * 3, (r() - .5) * .6); }
    for (let i = 0; i < 4; i++) H(.38, .4, .22, -.5 + i * .33, hy - .02, hs / 2 + .06, .35, 0, (r() - .5) * .6);
  } else if (o.hair === 'pigtails') {
    H(hw + .16, .38, hs + .18, 0, hy + .03, -.03);
    H(hw + .16, 1.1, .3, 0, hy - .45, -hs / 2 - .05);
    for (let i = 0; i < 5; i++) H(.36, .4, .25, -.62 + i * .31, hy - .1, hs / 2 + .07, .25, 0, (r() - .5) * .4);
    for (const s of [-1, 1]) { H(.55, .55, .55, s * (hw / 2 + .3), hy - .2, -.1); const t = H(.5, 1.2, .5, s * (hw / 2 + .45), hy - 1.0, -.15, 0, 0, s * .25); }
    H(.3, .7, hs + .05, -hw / 2 - .05, hy - .3, -.08); H(.3, .7, hs + .05, hw / 2 + .05, hy - .3, -.08);
  } else if (o.hair === 'swoop') {
    H(hw + .14, .5, hs + .16, 0, hy + .12, -.03);
    const s = H(hw * .9, .45, .7, .15, hy + .35, .25, -.4, 0, -.15);
    H(.6, .5, .4, -.45, hy - .1, hs / 2 + .1, .4, 0, .3);
    H(hw + .14, .7, .3, 0, hy - .3, -hs / 2 - .05);
    H(.28, .6, hs, -hw / 2 - .04, hy - .25, -.1); H(.28, .6, hs, hw / 2 + .04, hy - .25, -.1);
  } else if (o.hair === 'cap') {
    const cm = mat(o.capColor || '#c33');
    const c1 = box(hw + .14, .5, hs + .14, cm, 0, hy + .12, 0); head.add(c1);
    const c2 = box(hw * .9, .1, .7, cm, 0, hy - .08, hs / 2 + .3); head.add(c2);
    H(hw + .12, .5, .3, 0, hy - .3, -hs / 2 - .04);
  } else if (o.hair === 'bun') {
    H(hw + .14, .4, hs + .16, 0, hy + .05, -.03); H(.8, .7, .8, 0, hy + .55, -.2);
    H(hw + .14, .8, .3, 0, hy - .3, -hs / 2 - .05);
    for (let i = 0; i < 4; i++) H(.4, .4, .25, -.5 + i * .33, hy - .08, hs / 2 + .07, .25, 0, 0);
  }
  root.userData = { legL, legR, armL, armR, head, torso, setExpr };
  return root;
}

export function poseAvatar(av, p = {}) {
  const u = av.userData, w = p.walk || 0, wa = p.walkAmp ?? 0.7;
  u.legL.rotation.set(Math.sin(w) * wa, 0, 0); u.legR.rotation.set(-Math.sin(w) * wa, 0, 0);
  u.armL.rotation.set(-Math.sin(w) * wa * .9, 0, 0); u.armR.rotation.set(Math.sin(w) * wa * .9, 0, 0);
  if (p.sit) { u.legL.rotation.x = u.legR.rotation.x = -Math.PI / 2; }
  if (p.armsUp) { const a = p.armsUp; u.armL.rotation.x = -a * 2.8; u.armR.rotation.x = -a * 2.8; u.armL.rotation.z = -a * .35; u.armR.rotation.z = a * .35; }
  if (p.armsOut) { const a = p.armsOut; u.armL.rotation.z = -a * 1.1; u.armR.rotation.z = a * 1.1; u.armL.rotation.x = -a * .5; u.armR.rotation.x = -a * .5; }
  if (p.wave) { u.armR.rotation.set(-2.6, 0, .3 + Math.sin(p.wave) * .35); }
  if (p.belly) { u.armL.rotation.set(-.9, 0, .5); u.armR.rotation.set(-.9, 0, -.5); }
  u.head.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0);
  u.torso.position.y = 3 + (p.bob || 0); u.head.position.y = 4.02 + (p.bob || 0) * 1.2;
  u.armL.position.y = u.armR.position.y = 3.85 + (p.bob || 0);
  if (p.expr) u.setExpr(p.expr);
}

// ---------------- rock-built golems ----------------
function rockPart(spec, rockMat, crackMat, r) {
  // spec: list of [w,h,d,x,y,z] rock boxes; cracks added on +z faces
  const g = new THREE.Group(); const geos = [], cgeos = []; const rocks = [];
  for (const [w, h, d, x, y, z] of spec) {
    const n = 1 + (w * h > 6 ? 2 : 1);
    for (let k = 0; k < n; k++) {
      const jw = w * (k ? .55 + r() * .3 : 1), jh = h * (k ? .5 + r() * .3 : 1), jd = d * (k ? .6 + r() * .3 : 1);
      const bg = new THREE.BoxGeometry(jw, jh, jd);
      const m = new THREE.Matrix4().compose(V(x + (k ? (r() - .5) * w * .6 : 0), y + (k ? (r() - .5) * h * .5 : 0), z + (k ? (r() - .3) * d * .4 : 0)),
        new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - .5) * .18, (r() - .5) * .22, (r() - .5) * .18)), V(1, 1, 1));
      bg.applyMatrix4(m); geos.push(bg);
      if (!k) rocks.push({ w: jw, h: jh, d: jd, m });
    }
    // cracks: zigzag on front
    const segs = 2 + Math.floor(r() * 3); let cx = x + (r() - .5) * w * .5, cy = y + h * .4;
    for (let s = 0; s < segs; s++) {
      const len = h * (.25 + r() * .25), ang = (r() - .5) * 1.2;
      const cg = new THREE.BoxGeometry(.13 * Math.max(1, w / 3), len, .08);
      const nx = cx + Math.sin(ang) * len / 2, ny = cy - Math.cos(ang) * len / 2;
      cg.applyMatrix4(new THREE.Matrix4().compose(V(nx, ny, z + d / 2 + .02), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, ang)), V(1, 1, 1)));
      cgeos.push(cg); cx = nx + Math.sin(ang) * len / 2; cy = ny - Math.cos(ang) * len / 2;
    }
  }
  const mesh = new THREE.Mesh(mergeGeometries(geos), rockMat); g.add(mesh);
  if (crackMat) g.add(new THREE.Mesh(mergeGeometries(cgeos), crackMat));
  g.userData.rocks = rocks;
  return g;
}

export function makeGolem(o) {
  const r = rng(o.seed || 3);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const rockMat = new THREE.MeshStandardMaterial({ color: o.rock, roughness: .95, flatShading: true });
  const crackMat = new THREE.MeshStandardMaterial({ color: o.crack, emissive: o.crack, emissiveIntensity: 2.2, roughness: 1 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: o.eye, emissive: o.eye, emissiveIntensity: 4 });
  const parts = {};
  const mkLeg = s => { const p = new THREE.Group(); p.position.set(s * 1.4, 4, 0);
    p.add(rockPart([[2.0, 2.2, 2.0, 0, -1.0, 0], [1.8, 1.9, 1.9, 0, -2.9, .05], [2.2, .8, 2.6, 0, -3.8, .3]], rockMat, crackMat, r)); body.add(p); return p; };
  parts.legL = mkLeg(-1); parts.legR = mkLeg(1);
  const torso = new THREE.Group(); torso.position.y = 4; body.add(torso); parts.torso = torso;
  torso.add(rockPart([[3.4, 1.8, 2.4, 0, 1.0, 0], [5.0, 2.6, 3.0, 0, 3.0, 0], [2.0, 1.4, 2.4, -2.4, 4.2, -.1], [2.0, 1.4, 2.4, 2.4, 4.2, -.1]], rockMat, crackMat, r));
  const head = new THREE.Group(); head.position.set(0, 4.6, .3); torso.add(head); parts.head = head;
  head.add(rockPart([[1.9, 1.7, 1.8, 0, .9, 0]], rockMat, null, r));
  const brow = box(2.1, .45, .5, rockMat, 0, 1.4, .85); brow.rotation.x = .15; head.add(brow);
  const eyes = new THREE.Group(); head.add(eyes); parts.eyes = eyes;
  if (o.cuteEyes) {
    const fm = new THREE.MeshBasicMaterial({ map: drawFace('pebbleGlow', 'neutral'), transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(3, 2.6, 1.8) });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), fm); f.position.set(0, .8, .93); eyes.add(f); parts.faceMat = fm;
    brow.visible = false;
  } else {
    for (const s of [-1, 1]) { const e = box(.55, .22, .1, eyeMat, s * .45, 1.0, .93); e.rotation.z = -s * .15; eyes.add(e); }
  }
  if (o.horns) for (const s of [-1, 1]) { const h1 = box(.4, 1.6, .4, rockMat, s * .8, 2.2, 0); h1.rotation.z = -s * .5; head.add(h1); const h2 = box(.3, 1.0, .3, crackMat, s * 1.25, 3.0, 0); h2.rotation.z = -s * .9; head.add(h2); }
  const mkArm = s => { const p = new THREE.Group(); p.position.set(s * 3.0, 3.9, 0); torso.add(p);
    p.add(rockPart([[1.7, 2.2, 1.7, s * .3, -1.0, 0]], rockMat, crackMat, r));
    const fore = new THREE.Group(); fore.position.set(s * .3, -2.2, 0); p.add(fore);
    fore.add(rockPart([[1.6, 2.0, 1.6, 0, -1.0, .1], [2.2, 1.9, 2.1, 0, -2.6, .2]], rockMat, crackMat, r));
    p.userData.fore = fore; return p; };
  parts.armL = mkArm(-1); parts.armR = mkArm(1);
  if (o.spikes) for (let i = 0; i < 7; i++) { const sp = box(.5, 1.4 + r(), .5, crackMat, (r() - .5) * 4.5, 5.2 + r() * .6, -1 - r()); sp.rotation.set((r() - .5) * .6, 0, (r() - .5) * .8); torso.add(sp); }
  const sc = (o.h || 10) / 10; root.scale.setScalar(sc);
  root.userData = { ...parts, body, crackMat, eyeMat, rockMat, glow: v => { crackMat.emissiveIntensity = v * 2.2; }, eye: v => { eyeMat.emissiveIntensity = v * 4; if (parts.faceMat) parts.faceMat.opacity = Math.min(1, v); eyes.visible = v > 0.01; } };
  return root;
}
export function poseGolem(g, p = {}) {
  const u = g.userData, w = p.walk || 0;
  u.legL.rotation.x = Math.sin(w) * (p.walkAmp ?? 0); u.legR.rotation.x = -Math.sin(w) * (p.walkAmp ?? 0);
  u.armL.rotation.set(p.aLx ?? (-Math.sin(w) * .3 * (p.walkAmp ? 1 : 0)), 0, p.aLz ?? -.12); u.armR.rotation.set(p.aRx ?? 0, 0, p.aRz ?? .12);
  u.armL.userData.fore.rotation.x = p.fLx ?? -.25; u.armR.userData.fore.rotation.x = p.fRx ?? -.25;
  u.torso.rotation.set(p.lean || 0, p.twist || 0, p.tilt || 0);
  u.head.rotation.set(p.pitch || 0, p.yaw || 0, 0);
  u.body.position.y = p.bob || 0;
}

export function makePebble() {
  const root = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: '#8d8a86', roughness: .9, flatShading: true });
  const crack = new THREE.MeshStandardMaterial({ color: '#ffc23a', emissive: '#ffb21a', emissiveIntensity: .0 });
  const body = new THREE.Group(); root.add(body);
  const b = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.05, 1.0, 3, .28), stone); b.position.y = .95; body.add(b);
  const chips = [[.42, .3, .4, -.25, 1.55, -.1, .3], [.32, .26, .3, .2, 1.58, .05, -.4], [.26, .22, .26, .42, 1.45, -.2, .6]];
  for (const [w, h, d, x, y, z, a] of chips) { const c = box(w, h, d, stone, x, y, z); c.rotation.set(a, a * 2, a * .5); body.add(c); }
  const fm = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .6 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.95, .95), fm); face.position.set(0, .95, .505); body.add(face);
  const cr1 = box(.05, .32, .03, crack, -.45, .7, .51); cr1.rotation.z = .5; body.add(cr1);
  const cr2 = box(.05, .26, .03, crack, .48, 1.2, .51); cr2.rotation.z = -.4; body.add(cr2);
  const cr3 = box(.04, .3, .03, crack, .2, .45, .51); cr3.rotation.z = .2; body.add(cr3);
  const mkArm = s => { const p = new THREE.Group(); p.position.set(s * .66, 1.05, 0); body.add(p); p.add(box(.3, .5, .3, stone, s * .05, -.22, 0)); return p; };
  const armL = mkArm(-1), armR = mkArm(1);
  const mkLeg = s => { const p = new THREE.Group(); p.position.set(s * .3, .45, 0); root.add(p); p.add(box(.34, .45, .38, stone, 0, -.22, .02)); return p; };
  const legL = mkLeg(-1), legR = mkLeg(1);
  const faces = {};
  const setExpr = (e, look) => { const k = e + (look || ''); if (!faces[k]) faces[k] = drawFace('pebble', e, { look }); if (fm.map !== faces[k]) { fm.map = faces[k]; fm.needsUpdate = true; } };
  setExpr('neutral');
  root.userData = { body, armL, armR, legL, legR, setExpr, crack, stone };
  return root;
}
export function posePebble(p, o = {}) {
  const u = p.userData, w = o.walk || 0, a = o.walkAmp || 0;
  u.legL.rotation.x = Math.sin(w) * a; u.legR.rotation.x = -Math.sin(w) * a;
  u.armL.rotation.set(o.aLx ?? Math.sin(w) * a, 0, o.aLz ?? -.15); u.armR.rotation.set(o.aRx ?? -Math.sin(w) * a, 0, o.aRz ?? .15);
  u.body.position.y = o.bob || 0; u.body.rotation.set(o.lean || 0, 0, o.tilt || 0);
  if (o.expr) u.setExpr(o.expr, o.look);
  u.crack.emissiveIntensity = o.glow || 0;
}

// ---------------- environment ----------------
export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, stars: { value: 1 } },
    vertexShader: `varying vec3 vd; void main(){ vd = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top,mid,bot; uniform float stars; varying vec3 vd;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
      void main(){ float h = vd.y; vec3 c = mix(bot, mid, smoothstep(-.05,.18,h)); c = mix(c, top, smoothstep(.18,.85,h));
        vec3 q = floor(vd*260.); float s = step(.9965, h3(q)) * h3(q+1.7); c += vec3(s)*stars*smoothstep(.08,.4,h)*1.3;
        gl_FragColor = vec4(c,1.); }`
  });
}
export function glowSprite(color, size) {
  const c = canvas(128, 128), g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const m = new THREE.SpriteMaterial({ map: tex(c), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); return s;
}
export function dotTexture() {
  const c = canvas(64, 64), g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return tex(c);
}
export function cobbleTex() {
  const c = canvas(1024, 1024), g = c.getContext('2d'), r = rng(11);
  g.fillStyle = '#3d3a3e'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 64) for (let x = 0; x < 1024; x += 64) {
    const o = (y / 64) % 2 ? 32 : 0, v = 70 + r() * 40;
    g.fillStyle = `rgb(${v},${v - 4},${v + 2})`; rr(g, x + o + 3, y + 3, 58, 58, 10); g.fill();
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export { box, mat, canvas, tex };
