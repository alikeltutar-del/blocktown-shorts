// Story: In This Town, Every House Has a Ghost (Part 2/2, final)
// The giant cat's paw comes down... and goes right through us: it's flat. The scaredest girl in town sleeps with 12 night-lights and
// makes shadow puppets every night: "Wait. I know this." It wasn't a cat, it was a shadow. She walks toward the monster, Gus follows,
// shaking. Behind a root: an old lantern and Pickle, the tiny lost kitten from the poster. "Mew." Pickle licks Gus, he turns pink.
// She moves the lantern and the monster shrinks; its eyes were two fireflies. Ghosts have no shadows, so shadows scare them most.
// One by one they wake up; she makes a bunny on the fog and everybody laughs. She shines her light through Gus: for the first time
// ever, Gus has a shadow. The scaredest two knew the dark best. New rule one: bring a lantern. Pickle sleeps on Gus now.
// And Gus is still scared of socks. THE END.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, rng, mergeGeometries,
    scene, sky, skyM, hemi, renderer, lanterns, moon, moonCore, moonL, sunGlow, crowd, people, makeAvatar, poseAvatar, blob,
    updParticles, particles, canvas, glowSprite, golems, camera } = E;
  const PI = Math.PI;
  // ---- retire the night plaza ----
  { const keep = new Set([sky, moon, moonCore, sunGlow, ...people, ...golems, E.dust, E.motes, E.sparks, E.embers, E.snow, E.pebble]);
    for (const o of scene.children) if (!o.isLight && !keep.has(o) && (o.isMesh || o.isGroup || o.isPoints)) { o.visible = false; o.traverse(q => q.layers.disableAll()); } }
  const mine = [];
  const reg = (o, par = scene) => { par.add(o); mine.push(o); return o; };
  const RG = (w, h, d, r = .2, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.max(.01, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)));
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(RG(w, h, d, r), m); o.position.set(x, y, z); return o; };
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const norm = g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; };
  const addG = (map, m, g, mx) => { if (mx) g.applyMatrix4(mx); if (!map.has(m)) map.set(m, []); map.get(m).push(norm(g)); };
  const merged = (map, par) => { for (const k of map.keys()) par.add(new THREE.Mesh(mergeGeometries(map.get(k)), k)); };
  const bg = (w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateZ(rz); g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z); return g; };
  const prism = (w, h, d, over = .6) => { const s = new THREE.Shape(); s.moveTo(-w / 2 - over, 0); s.lineTo(w / 2 + over, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d + over * 2, bevelEnabled: false }); g.translate(0, 0, -d / 2 - over); return g; };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _c = new THREE.Color(), AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1);
  const cache = {};
  const planeM = () => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .8 });
  const setMap = (m, tx) => { if (m.map !== tx) { m.map = tx; if (m.emissiveMap !== undefined && m.userData.em) m.emissiveMap = tx; m.needsUpdate = true; } };
  const soft = (() => { const c = canvas(128, 128), g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return T(c); })();

  // =================== ground, street ===================
  const WORLD = reg(new THREE.Group());
  { const gm = mat('#252d2b', { roughness: 1 }); const gp = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), gm); gp.rotation.x = -PI / 2; WORLD.add(gp);
    const ct = E.cobbleTex(); ct.repeat.set(2, 12); const st = new THREE.Mesh(new THREE.PlaneGeometry(14, 84), new THREE.MeshStandardMaterial({ map: ct, color: '#a29cc0', roughness: .9 })); st.rotation.x = -PI / 2; st.position.set(0, .03, 24); WORLD.add(st);
    const pathM = mat('#3a3330', { roughness: 1 }); for (let i = 0; i < 26; i++) { const z = -20 - i * 2.6, x = Math.sin(i * .35) * 1.2; const p = new THREE.Mesh(new THREE.CircleGeometry(2.6 + (i % 3) * .3, 8), pathM); p.rotation.x = -PI / 2; p.position.set(x, .02, z); WORLD.add(p); }
    const cl = new THREE.Mesh(new THREE.CircleGeometry(20, 24), mat('#2c3530', { roughness: 1 })); cl.rotation.x = -PI / 2; cl.position.set(0, .025, -95); WORLD.add(cl); }

  // =================== crooked houses ===================
  const wallC = ['#6b5b95', '#4f7a72', '#a0574a', '#7a6a4f', '#5a6a8a', '#8a5a7a', '#5f7f5a', '#9a7a4a'].map(c => mat(c, { roughness: .95 }));
  const roofC = ['#2a2440', '#3a2a3a', '#23343a', '#40242a'].map(c => mat(c, { roughness: .85, flatShading: true }));
  const trimM = mat('#e8dcc8', { roughness: .9 }), doorM = mat('#4a2c22', { roughness: .85 }), woodM = mat('#5a3c2a', { roughness: .95 }), chimM = mat('#5a4a4a', { roughness: 1 });
  const winM = new THREE.MeshStandardMaterial({ color: '#ffcf7a', emissive: '#ffa850', emissiveIntensity: 1.7, roughness: .5 });
  const HOUSES = reg(new THREE.Group());
  const HD = { w: 11, d: 9 };
  function house(M, x, z, ry, o, r) { const w = HD.w, d = HD.d, h = o.h || 10, wl = wallC[o.wall], rf = roofC[o.roof], mx = new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, o.tilt || 0, 'YXZ')), V(1, 1, 1));
    addG(M, wl, bg(w, h, d, 0, h / 2, 0), mx); const rh = h * .62; const pr = prism(w, rh, d, .8); pr.translate(0, h, 0); addG(M, rf, pr, mx); const gb = prism(w - .3, rh - .35, d + .3, 0); gb.translate(0, h, 0); addG(M, wl, gb, mx);
    addG(M, trimM, bg(w + .3, .4, d + .3, 0, h, 0), mx); addG(M, trimM, bg(w + .3, .6, d + .3, 0, .3, 0), mx);
    const F = d / 2; for (const [cx, cy] of [[-w * .3, h * .36], [w * .3, h * .36], [-w * .3, h * .72], [w * .3, h * .72]]) { if (cy < h * .5 && Math.abs(cx) < 1) continue;
      addG(M, winM, bg(1.6, 2.1, .2, cx, cy, F + .05), mx); addG(M, trimM, bg(2.1, .28, .4, cx, cy - 1.15, F + .12), mx); addG(M, trimM, bg(2.0, .22, .3, cx, cy + 1.12, F + .1), mx); addG(M, woodM, bg(.16, 2.1, .3, cx, cy, F + .14), mx); addG(M, woodM, bg(1.6, .16, .3, cx, cy, F + .14), mx);
      if (r() < .6) for (const s of [-1, 1]) addG(M, roofC[(o.roof + 1) % 4], bg(.8, 2.3, .16, cx + s * 1.25, cy, F + .1, 0, 0, s * (r() - .5) * .25), mx); }
    addG(M, winM, bg(1.6, 1.6, .2, 0, h + rh * .33, F + .55), mx); addG(M, trimM, bg(2.1, .25, .3, 0, h + rh * .33 - .9, F + .6), mx);
    addG(M, doorM, bg(2.2, 4.0, .3, 0, 2.3, F + .08), mx); addG(M, trimM, bg(2.8, .35, .45, 0, 4.45, F + .12), mx); for (const s of [-1, 1]) addG(M, trimM, bg(.3, 4.2, .4, s * 1.25, 2.3, F + .12), mx);
    addG(M, mat('#ffc634', { roughness: .4 }), bg(.22, .22, .2, .75, 2.2, F + .25), mx);
    addG(M, woodM, bg(5.0, .5, 2.2, 0, .25, F + 1.1), mx); for (const s of [-1, 1]) addG(M, woodM, bg(.3, 4.8, .3, s * 2.2, 2.4, F + 2.0), mx); addG(M, rf, bg(5.6, .3, 2.8, 0, 4.95, F + 1.35, .18), mx);
    addG(M, chimM, bg(1.3, 3.6, 1.3, w * .3, h + rh * .55, -d * .2, 0, 0, (r() - .5) * .3), mx);
    if (o.tower) { const tx = o.tower * (w / 2 - .4), th = h * 1.3; addG(M, wl, bg(3.4, th, 3.4, tx, th / 2, F - 1.9), mx); const c = new THREE.ConeGeometry(2.9, 5.5, 4); c.rotateY(PI / 4); c.translate(tx, th + 2.75, F - 1.9); addG(M, rf, c, mx); addG(M, winM, bg(1.1, 1.5, .2, tx, th - 2, F - .15), mx); } }
  const HL = [[-16, 44, PI / 2, { wall: 0, roof: 0, h: 11, tilt: .03, tower: 1 }], [-16, 28, PI / 2, { wall: 1, roof: 1, h: 10 }], [-16, 12, PI / 2, { wall: 7, roof: 2, h: 10.5, tilt: -.025 }], [-17, -4, PI / 2, { wall: 3, roof: 3, h: 12, tower: -1 }],
    [16, 40, -PI / 2, { wall: 2, roof: 2, h: 10, tilt: -.03 }], [16, 24, -PI / 2, { wall: 5, roof: 0, h: 12, tower: 1 }], [16, 8, -PI / 2, { wall: 4, roof: 1, h: 10.5 }], [17, -6, -PI / 2, { wall: 6, roof: 3, h: 11, tilt: .03 }],
    [-34, 30, PI / 2, { wall: 4, roof: 2, h: 13 }], [34, 18, -PI / 2, { wall: 1, roof: 0, h: 13 }], [-30, 58, PI, { wall: 2, roof: 1, h: 12 }], [10, 66, PI, { wall: 0, roof: 3, h: 12, tower: 1 }], [-10, 70, PI, { wall: 5, roof: 2, h: 11 }]];
  { const M = new Map(), r = rng(31); for (const [x, z, ry, o] of HL) house(M, x, z, ry, o, r); merged(M, HOUSES); }
  // street lamps
  const lampM = new THREE.MeshStandardMaterial({ color: '#ffd89a', emissive: '#ffb050', emissiveIntensity: 2.4 });
  const LAMPS = [[-7.6, 34], [7.6, 16], [-7.6, -2], [7.6, -2], [7.6, 46], [-7.6, 6]];
  { const M = new Map(), ir = mat('#1c1a26', { roughness: .6 }); for (const [x, z] of LAMPS) { addG(M, ir, bg(.4, 6.4, .4, x, 3.2, z)); addG(M, ir, bg(1.3, .25, 1.3, x, 6.4, z)); addG(M, lampM, bg(.9, 1.1, .9, x, 7.05, z)); addG(M, ir, bg(1.3, .25, 1.3, x, 7.7, z)); addG(M, ir, bg(.3, .6, .3, x, 8.1, z)); } merged(M, HOUSES); }
  const lampL = [[-7.6, 6.6, 34], [7.6, 6.6, 16], [-7.6, 6.6, -2], [7.6, 6.6, -2]];
  // fence + gate + sign
  const FZ = -18;
  { const M = new Map(), ir = mat('#1c1a26', { roughness: .6 }); for (let x = -64; x <= 64; x += 1.4) { if (Math.abs(x) < 3.4) continue; addG(M, ir, bg(.22, 4.6, .22, x, 2.3, FZ)); addG(M, ir, bg(.42, .42, .22, x, 4.75, FZ, 0, 0, PI / 4)); }
    for (const s of [-1, 1]) { addG(M, ir, bg(60.6, .2, .2, s * 34.1, 1.0, FZ)); addG(M, ir, bg(60.6, .2, .2, s * 34.1, 4.0, FZ)); addG(M, ir, bg(.6, 6.2, .6, s * 3.6, 3.1, FZ)); addG(M, ir, bg(.9, .9, .9, s * 3.6, 6.5, FZ, 0, PI / 4, PI / 4)); }
    // two open gate doors
    for (const s of [-1, 1]) { const mx = new THREE.Matrix4().compose(V(s * 3.3, 0, FZ), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * -1.1, 0)), V(1, 1, 1)); for (let i = 0; i < 5; i++) addG(M, ir, bg(.16, 4.4, .16, -s * (.35 + i * .62), 2.4, 0), mx); addG(M, ir, bg(3.2, .2, .2, -s * 1.6, 1.0, 0), mx); addG(M, ir, bg(3.2, .2, .2, -s * 1.6, 3.9, 0), mx); }
    addG(M, woodM, bg(.45, 6.5, .45, 5.2, 3.25, FZ + 1.3)); addG(M, woodM, bg(.45, 6.5, .45, 10.6, 3.25, FZ + 1.3)); addG(M, woodM, bg(6.4, 3.8, .3, 7.9, 4.7, FZ + 1.5, 0, 0, .04));
    merged(M, HOUSES); }
  const signM = new THREE.MeshStandardMaterial({ roughness: .9 }); { const p = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.5), signM); p.position.set(7.9, 4.7, FZ + 1.66); p.rotation.z = .04; HOUSES.add(p); }
  const posterM = new THREE.MeshStandardMaterial({ roughness: .9 }); { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), posterM); p.position.set(-7.6, 3.4, -1.75); p.rotation.z = -.05; HOUSES.add(p); }

  // =================== the Hushwood ===================
  const FOREST = reg(new THREE.Group());
  const barkM = [mat('#3b2d40', { roughness: 1 }), mat('#2e2536', { roughness: 1 }), mat('#44343c', { roughness: 1 })], leafM = [mat('#22303f', { roughness: 1, flatShading: true }), mat('#1d2a33', { roughness: 1, flatShading: true }), mat('#2c2a44', { roughness: 1, flatShading: true })];
  function limb(M, m, P, L, w, rz, ry, rx = 0) { const g = new THREE.BoxGeometry(w, L, w); g.translate(0, L / 2, 0); g.rotateZ(rz); g.rotateX(rx); g.rotateY(ry); g.translate(P.x, P.y, P.z); addG(M, m, g); return V(0, L, 0).applyAxisAngle(AZ, rz).applyAxisAngle(AX, rx).applyAxisAngle(AY, ry).add(P); }
  function tree(M, x, z, s, r) { const bm = barkM[Math.floor(r() * 3)], ry0 = r() * 6.28; let P = V(x, 0, z), rz = (r() - .5) * .25; const pts = [];
    for (let k = 0; k < 3; k++) { const L = [6.5, 5.5, 3.5][k] * s * (.8 + r() * .4), w = [1.7, 1.2, .75][k] * s; P = limb(M, bm, P, L, w, rz, ry0); pts.push(P.clone()); rz += (r() - .5) * .55; }
    for (let k = 0; k < 3; k++) limb(M, bm, V(x, .2, z), 2.6 * s, .65 * s, 1.2, ry0 + k * 2.1 + r());
    const nb = 4 + Math.floor(r() * 3); for (let i = 0; i < nb; i++) { const base = pts[i % 2 ? 1 : 0].clone().lerp(pts[2], r() * .6); const bz = (r() < .5 ? 1 : -1) * (.6 + r() * .55), by = r() * 6.28;
      const e = limb(M, bm, base, (3.2 + r() * 3.2) * s, .48 * s, bz, by); const e2 = limb(M, bm, e, (1.6 + r()) * s, .3 * s, bz * .4 + (r() - .5), by + (r() - .5)); if (r() < .4) addG(M, leafM[Math.floor(r() * 3)], bg((2 + r() * 1.6) * s, (1.4 + r()) * s, (2 + r() * 1.6) * s, e2.x, e2.y, e2.z, 0, r() * 3)); } }
  const TREES = [];
  { const M = new Map(), r = rng(57); const ok = (x, z) => { if (z > -21) return false; if (z > -80 && Math.abs(x - Math.sin((-20 - z) / 2.6 * .35) * 1.2) < 5.5) return false; if (Math.hypot(x, z + 95) < 19) return false; if (Math.hypot(x, z + 138) < 26) return false; return true; };
    let n = 0; while (n < 190) { const x = (r() - .5) * 150, z = -22 - r() * 150; if (!ok(x, z)) continue; const s = (Math.abs(x) > 40 || z < -125 ? 1.25 : 1) * (.85 + r() * .45); tree(M, x, z, s, r); TREES.push([x, z, s]); n++; }
    for (const [x, z] of [[-6.5, -24], [6.8, -27], [-7.2, -34], [7.0, -40], [-7.4, -47], [6.6, -55], [-7.0, -62], [7.4, -70]]) tree(M, x, z, 1.05, r);
    merged(M, FOREST); }
  // glowing mushrooms
  const mushM = new THREE.MeshStandardMaterial({ color: '#7ff5e8', emissive: '#3fe0d0', emissiveIntensity: 1.3, roughness: .6 }), stemM = mat('#d8d0c0', { roughness: .9 });
  { const M = new Map(), r = rng(8); for (let i = 0; i < 90; i++) { let x, z; if (i < 40) { z = -20 - r() * 60; x = (r() < .5 ? -1 : 1) * (3.2 + r() * 3); } else { const a = r() * 6.28, q = 10 + r() * 9; x = Math.sin(a) * q; z = -95 + Math.cos(a) * q; }
    const s = .5 + r() * .7; addG(M, stemM, bg(.25 * s, .7 * s, .25 * s, x, .35 * s, z)); addG(M, mushM, RG(.9 * s, .35 * s, .9 * s, .12).translate(x, .75 * s, z)); } merged(M, FOREST); }
  // fog puffs (clearing + forest edge)
  const PUFFS = []; { const r = rng(19); for (let i = 0; i < 46; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#9a92d4', transparent: true, depthWrite: false, opacity: .2 })); let p; if (i < 30) { const a = r() * 6.28, q = 6 + r() * 30; p = V(Math.sin(a) * q, 1 + r() * 4, -100 + Math.cos(a) * q * .8 - 8); } else p = V((r() - .5) * 60, 1 + r() * 3, -24 - r() * 40);
    s.position.copy(p); s.scale.setScalar(14 + r() * 10); s.userData.p = p.clone(); s.userData.ph = r() * 6; reg(s); PUFFS.push(s); } }
  const puffs = (t, op = .2, near = null) => PUFFS.forEach((s, i) => { s.visible = true; s.position.copy(s.userData.p).add(V(Math.sin(t * .2 + s.userData.ph) * 2, 0, 0)); s.material.opacity = op * (near && s.position.distanceTo(near) < 12 ? clamp((s.position.distanceTo(near) - 6) / 6) : 1); });
  const fflies = particles(160, new THREE.Color(1.8, 2.2, .5), .3, true, .9); mine.push(fflies);
  function fireflies(t, c, R = 14, h = 8, op = .9) { fflies.visible = true; fflies.material.opacity = op; updParticles(fflies, s => [c.x + (s[0] - .5) * R * 2 + Math.sin(t * .8 + s[3] * 9) * 1.2, c.y + s[1] * h + Math.sin(t * 1.3 + s[2] * 7) * .6, c.z + (s[2] - .5) * R * 2]); }

  // =================== giant cat in the fog ===================
  const CAT = reg(new THREE.Group()); const CZ = -138;
  const catTex = (() => { const c = canvas(512, 640), g = c.getContext('2d'); g.fillStyle = '#05030a'; g.shadowColor = '#05030a'; g.shadowBlur = 18;
    g.beginPath(); g.ellipse(256, 500, 190, 175, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(256, 380, 120, 130, 0, 0, 7); g.fill(); g.beginPath(); g.arc(256, 238, 118, 0, 7); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 112, 210); g.lineTo(256 + s * 120, 70); g.lineTo(256 + s * 30, 140); g.closePath(); g.fill(); }
    g.lineWidth = 50; g.lineCap = 'round'; g.strokeStyle = '#05030a'; g.beginPath(); g.moveTo(420, 600); g.quadraticCurveTo(520, 520, 470, 400); g.stroke();
    for (const s of [-1, 1]) { g.lineWidth = 5; g.strokeStyle = 'rgba(5,3,10,.9)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(256 + s * 60, 280 + k * 12); g.lineTo(256 + s * 200, 262 + k * 22); g.stroke(); } }
    return T(c); })();
  const catM = new THREE.MeshBasicMaterial({ map: catTex, transparent: true, depthWrite: false, color: '#ffffff', fog: false, opacity: .9 });
  const catP = new THREE.Mesh(new THREE.PlaneGeometry(64, 80), catM); CAT.add(catP);
  const catEyeTex = (() => { const c = canvas(256, 160), g = c.getContext('2d'); const gr = g.createRadialGradient(128, 80, 4, 128, 80, 100); gr.addColorStop(0, '#fffbd0'); gr.addColorStop(.5, '#ffe04a'); gr.addColorStop(.85, '#c8a010'); gr.addColorStop(1, 'rgba(200,160,16,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(128, 80, 118, 72, 0, 0, 7); g.fill(); g.fillStyle = '#100808'; g.beginPath(); g.ellipse(128, 80, 13, 62, 0, 0, 7); g.fill(); return T(c); })();
  const catEyes = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 5.4), new THREE.MeshBasicMaterial({ map: catEyeTex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.7, 1.55, .7), fog: false })); m.position.set(s * 6.6, 11.5, .3); m.rotation.z = -s * .12; CAT.add(m); return m; });
  const catBack = glowSprite(new THREE.Color(.42, .36, .7), 170); catBack.position.set(0, 26, -28); CAT.add(catBack);
  const lanternHint = glowSprite(new THREE.Color(1.2, .8, .35), 9); lanternHint.position.set(1.5, -31, 18); CAT.add(lanternHint);
  const pawTex = (() => { const c = canvas(512, 512), g = c.getContext('2d'); g.fillStyle = '#05030a'; g.shadowColor = '#05030a'; g.shadowBlur = 20; g.beginPath(); g.ellipse(256, 330, 170, 150, 0, 0, 7); g.fill(); for (const [x, y] of [[120, 170], [215, 120], [310, 120], [400, 170]]) { g.beginPath(); g.ellipse(x, y, 62, 74, 0, 0, 7); g.fill(); } g.fillRect(150, 360, 220, 160); return T(c); })();
  const pawTex2 = (() => { const c = canvas(512, 512), g = c.getContext('2d'); const shape = () => { g.beginPath(); g.ellipse(256, 330, 170, 150, 0, 0, 7); g.fill(); for (const [x, y] of [[120, 170], [215, 120], [310, 120], [400, 170]]) { g.beginPath(); g.ellipse(x, y, 62, 74, 0, 0, 7); g.fill(); } g.fillRect(150, 360, 220, 152); };
    g.fillStyle = '#05030a'; g.shadowColor = '#c8a8ff'; g.shadowBlur = 34; shape(); g.shadowBlur = 14; shape(); g.shadowBlur = 0; g.fillStyle = '#05030a'; shape(); return T(c); })();
  const PAW = reg(new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: pawTex2, transparent: true, depthWrite: false, opacity: .92 })));
  function cat(rise, eyes, o = {}) { CAT.visible = true; CAT.position.set(o.x || 0, mix(-44, 33, eOut(rise)), CZ); CAT.rotation.z = o.tilt || 0; catEyes.forEach(e => { e.visible = eyes > .02; e.scale.set(1, Math.max(.02, eyes), 1); }); catBack.material.opacity = .55; }

  // =================== faces ===================
  function gface(o) { const k = 'g' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 512), g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
    const ink = '#1a1430', ex = [160, 352], ey = 214, eye = o.eye || 'open', look = o.look || [0, 0], my = o.my || 345;
    if (o.blush) { g.fillStyle = `rgba(255,120,150,${.5 * o.blush})`; for (const x of [92, 420]) { g.beginPath(); g.ellipse(x, 300, 46, 26, 0, 0, 7); g.fill(); } }
    for (let i = 0; i < 2; i++) { const x = ex[i], s = i ? 1 : -1; const kind = eye === 'wink' && i === 1 ? 'happy' : eye;
      if (kind === 'happy') { g.strokeStyle = ink; g.lineWidth = 20; g.beginPath(); g.moveTo(x - 46, ey + 16); g.quadraticCurveTo(x, ey - 46, x + 46, ey + 16); g.stroke(); }
      else if (kind === 'closed') { g.strokeStyle = ink; g.lineWidth = 18; g.beginPath(); g.moveTo(x + s * 44, ey - 30); g.lineTo(x - s * 34, ey + 2); g.lineTo(x + s * 44, ey + 34); g.stroke(); }
      else if (kind === 'faint') { g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); for (let a = 0; a < 16; a += .2) { const q = a * 3.4; g.lineTo(x + Math.cos(a + s) * q, ey + Math.sin(a + s) * q); } g.stroke(); }
      else if (kind === 'shock') { g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.ellipse(x, ey, 62, 82, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x + look[0] * 20, ey + look[1] * 26, 15, 0, 7); g.fill(); }
      else if (kind === 'blank') { g.save(); g.shadowColor = '#9ff4ff'; g.shadowBlur = 30; g.fillStyle = '#c8fbff'; g.beginPath(); g.ellipse(x, ey, 56, 74, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = 'rgba(40,120,160,.8)'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, ey, 56, 74, 0, 0, 7); g.stroke(); }
      else { const kk = kind === 'wide' ? 1.18 : 1, px = x + look[0] * 14, py = ey + look[1] * 16; g.fillStyle = ink; g.beginPath(); g.ellipse(px, py, 58 * kk, 80 * kk, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(px - 18 * kk, py - 28 * kk, 21 * kk, 25 * kk, -.3, 0, 7); g.fill(); g.beginPath(); g.arc(px + 20 * kk, py + 28 * kk, 9 * kk, 0, 7); g.fill();
        if (kind === 'half') { g.fillStyle = o.lid || '#eef4ff'; g.fillRect(x - 70, ey - 95, 140, 92); g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.moveTo(x - 58, ey - 4); g.lineTo(x + 58, ey - 4); g.stroke(); } }
      if (o.glasses) { g.strokeStyle = '#6a3a5a'; g.lineWidth = 9; g.beginPath(); g.arc(x, ey, 84, 0, 7); g.stroke(); }
      const b = o.brow; if (b != null) { g.strokeStyle = ink; g.lineWidth = 14; const by = ey - 112; g.beginPath(); g.moveTo(x - s * 46, by + b * 22); g.lineTo(x + s * 44, by - b * 14); g.stroke(); } }
    if (o.glasses) { g.strokeStyle = '#6a3a5a'; g.lineWidth = 9; g.beginPath(); g.moveTo(232, 206); g.quadraticCurveTo(256, 196, 280, 206); g.stroke(); }
    g.strokeStyle = ink; g.lineWidth = 12; g.fillStyle = '#4a1430'; const mk = o.mouth || 'smile';
    if (mk === 'smile') { g.beginPath(); g.moveTo(222, my - 6); g.quadraticCurveTo(256, my + 26, 290, my - 6); g.stroke(); }
    else if (mk === 'grin') { g.beginPath(); g.moveTo(206, my - 12); g.lineTo(306, my - 12); g.quadraticCurveTo(304, my + 52, 256, my + 52); g.quadraticCurveTo(208, my + 52, 206, my - 12); g.fill(); g.stroke(); g.fillStyle = '#ff7a9a'; g.beginPath(); g.ellipse(256, my + 34, 24, 12, 0, 0, 7); g.fill(); }
    else if (mk === 'o') { g.beginPath(); g.ellipse(256, my + 6, 17, 22, 0, 0, 7); g.fill(); g.stroke(); }
    else if (mk === 'O' || mk === 'scream') { const rx = mk === 'scream' ? 42 : 34, ry = mk === 'scream' ? 54 : 42; g.beginPath(); g.ellipse(256, my + 14, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff7a9a'; g.beginPath(); g.ellipse(256, my + 14 + ry * .5, rx * .6, ry * .3, 0, 0, 7); g.fill(); }
    else if (mk === 'wavy') { g.beginPath(); g.moveTo(210, my + 4); for (let i = 1; i <= 6; i++) g.lineTo(210 + i * 15.3, my + (i % 2 ? -10 : 8)); g.stroke(); }
    else if (mk === 'chatter') { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(212, my - 14, 88, 40, 12); g.fill(); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(214, my + 6); for (let i = 1; i <= 8; i++) g.lineTo(214 + i * 10.5, my + (i % 2 ? -6 : 14)); g.stroke(); }
    else if (mk === 'flat') { g.beginPath(); g.moveTo(228, my + 4); g.lineTo(284, my + 4); g.stroke(); }
    else if (mk === 'smirk') { g.beginPath(); g.moveTo(220, my + 4); g.quadraticCurveTo(262, my + 16, 296, my - 14); g.stroke(); }
    else if (mk === 'frown') { g.beginPath(); g.moveTo(222, my + 16); g.quadraticCurveTo(256, my - 12, 290, my + 16); g.stroke(); }
    if (o.sweat) { g.fillStyle = '#9fe6ff'; g.strokeStyle = '#2a7ab0'; g.lineWidth = 6; g.beginPath(); g.moveTo(452, 96); g.quadraticCurveTo(486, 156, 452, 174); g.quadraticCurveTo(418, 156, 452, 96); g.fill(); g.stroke(); }
    if (o.tear) { g.fillStyle = '#8fe0ff'; for (const x of ex) { g.beginPath(); g.ellipse(x + 40, ey + 92, 13, 22, 0, 0, 7); g.fill(); } }
    return cache[k] = T(c); }
  // human faces (from santa-awake)
  function hface(o) { const k = 'h' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 512), g = c.getContext('2d'); g.scale(2, 2); g.lineCap = g.lineJoin = 'round';
    const ink = '#2a1a14', ex = [78, 178], ey = 122, eye = o.eye || 'open', look = o.look || [0, 0], my = o.my || 196;
    if (o.blush) { g.fillStyle = `rgba(240,100,110,${.45 * (o.blush || 1)})`; for (const x of [42, 214]) { g.beginPath(); g.ellipse(x, 166, 17, 9, 0, 0, 7); g.fill(); } }
    for (let i = 0; i < 2; i++) { const x = ex[i], s = i ? 1 : -1, kind = (eye === 'wink' && i === 1) ? 'happy' : eye;
      if (kind === 'happy') { g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 22, ey + 8); g.quadraticCurveTo(x, ey - 20, x + 22, ey + 8); g.stroke(); }
      else if (kind === 'squeeze') { g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x + s * 22, ey - 12); g.lineTo(x - s * 18, ey + 4); g.lineTo(x + s * 22, ey + 20); g.stroke(); }
      else { const big = kind === 'wide' ? 1.2 : kind === 'shock' ? 1.18 : 1, rx = 22 * big, ry = 28 * big;
        g.save(); g.translate(x, ey); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, 7); g.clip();
        const ir = kind === 'shock' ? 9 : kind === 'wide' ? 16 : 18, px = look[0] * 8, py = 6 + look[1] * 9;
        const gr = g.createLinearGradient(0, py - ir, 0, py + ir); gr.addColorStop(0, '#1d0f08'); gr.addColorStop(.55, o.iris || '#7a4a22'); gr.addColorStop(1, '#f0c27a');
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, ir, 0, 7); g.fill(); g.fillStyle = '#120804'; g.beginPath(); g.arc(px, py, ir * .45, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px - ir * .4, py - ir * .5, ir * .4, 0, 7); g.fill(); g.beginPath(); g.arc(px + ir * .45, py + ir * .4, ir * .18, 0, 7); g.fill();
        g.restore(); g.strokeStyle = ink; g.lineWidth = 6.5; g.beginPath(); g.ellipse(0, 2, rx + 1, ry + 1, 0, PI * 1.08, PI * 1.92); g.stroke();
        g.lineWidth = 4; g.beginPath(); g.moveTo(s * (rx - 1), -10 * big); g.lineTo(s * (rx + 7), -17 * big); g.stroke(); g.restore(); }
      const b = o.brow || 0, by = 74 - (eye === 'wide' || eye === 'shock' ? 9 : 0); g.strokeStyle = ink; g.lineWidth = 8;
      g.beginPath(); g.moveTo(x - s * 20, by + b * 12); g.quadraticCurveTo(x, by - 6, x + s * 22, by - b * 6 - 3); g.stroke(); }
    if (o.glasses) { g.strokeStyle = '#c0306a'; g.lineWidth = 5.5; for (const x of ex) { g.beginPath(); g.arc(x, ey + 2, 36, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(112, 116); g.quadraticCurveTo(128, 108, 144, 116); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; for (const x of ex) { g.beginPath(); g.arc(x, ey + 2, 28, PI * 1.15, PI * 1.45); g.stroke(); } }
    if (o.sweat) { g.fillStyle = '#9fe6ff'; g.strokeStyle = '#2a7ab0'; g.lineWidth = 3; g.beginPath(); g.moveTo(228, 40); g.quadraticCurveTo(244, 70, 228, 80); g.quadraticCurveTo(212, 70, 228, 40); g.fill(); g.stroke(); }
    g.strokeStyle = ink; g.fillStyle = '#5a1e1e'; g.lineWidth = 6; const mk = o.mouth || 'smile';
    if (mk === 'smile') { g.beginPath(); g.moveTo(108, my - 4); g.quadraticCurveTo(128, my + 16, 148, my - 4); g.stroke(); }
    else if (mk === 'grin') { g.beginPath(); g.moveTo(98, my - 10); g.lineTo(158, my - 10); g.quadraticCurveTo(156, my + 28, 128, my + 28); g.quadraticCurveTo(100, my + 28, 98, my - 10); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 17, 14, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(103, my - 8, 50, 7); }
    else if (mk === 'o') { g.beginPath(); g.ellipse(128, my + 4, 10, 13, 0, 0, 7); g.fill(); g.stroke(); }
    else if (mk === 'shout' || mk === 'scream') { g.beginPath(); g.ellipse(128, my + 6, 25, 24, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 19, 14, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(112, my - 12, 32, 7); }
    else if (mk === 'flat') { g.beginPath(); g.moveTo(112, my); g.lineTo(144, my); g.stroke(); }
    else if (mk === 'wavy') { g.beginPath(); g.moveTo(108, my + 2); for (let i = 1; i <= 5; i++) g.lineTo(108 + i * 8, my + (i % 2 ? -5 : 4)); g.stroke(); }
    else if (mk === 'gulp') { g.beginPath(); g.moveTo(112, my + 4); g.quadraticCurveTo(128, my - 6, 144, my + 4); g.stroke(); g.beginPath(); g.moveTo(118, my + 12); g.lineTo(138, my + 12); g.stroke(); }
    else if (mk === 'determined') { g.beginPath(); g.moveTo(110, my); g.lineTo(146, my - 3); g.stroke(); }
    return cache[k] = T(c); }
  // animal eyes (from hamster-lights / santa-awake)
  function aeye(g, x, y, s, k, o = {}) { const ink = '#1c120c', side = o.side || 1, look = o.look || [0, 0];
    if (k === 'happy') { g.strokeStyle = ink; g.lineWidth = 15 * s; g.beginPath(); g.moveTo(x - 40 * s, y + 12 * s); g.quadraticCurveTo(x, y - 42 * s, x + 40 * s, y + 12 * s); g.stroke(); return; }
    if (k === 'closed') { g.strokeStyle = ink; g.lineWidth = 13 * s; g.beginPath(); g.moveTo(x - 38 * s, y); g.quadraticCurveTo(x, y + 26 * s, x + 38 * s, y); g.stroke(); return; }
    const rx = 48 * s * (k === 'shock' ? 1.08 : 1), ry = 56 * s * (k === 'shock' ? 1.1 : 1);
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = o.white || '#ffffff'; g.fill(); g.clip();
    const px = x + look[0] * 14 * s, py = y + look[1] * 14 * s + 6 * s, pr = (k === 'shock' ? 22 : o.round ? 46 : 40) * s;
    const gr = g.createLinearGradient(0, py - pr, 0, py + pr); gr.addColorStop(0, '#120a06'); gr.addColorStop(.6, o.iris || '#4a2a14'); gr.addColorStop(1, o.iris2 || '#c98a4a');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#0a0604'; g.beginPath(); if (o.slit) g.ellipse(px, py, pr * .18, pr * .8, 0, 0, 7); else g.arc(px, py, pr * .5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .38, py - pr * .42, pr * .38, 0, 7); g.fill(); g.beginPath(); g.arc(px + pr * .4, py + pr * .42, pr * .17, 0, 7); g.fill();
    if (k === 'tired') { g.fillStyle = o.lidC || '#e9a04e'; g.fillRect(x - rx - 5, y - ry - 5, rx * 2 + 10, ry); }
    g.restore(); g.strokeStyle = ink; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke();
    if (k === 'tired') { g.lineWidth = 11 * s; g.beginPath(); g.moveTo(x - rx, y); g.lineTo(x + rx, y); g.stroke(); } }
  const eyeTex = (o) => { const k = 'e' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 256), g = c.getContext('2d');
    if (o.blush) { g.fillStyle = 'rgba(255,110,130,.55)'; for (const x of [62, 450]) { g.beginPath(); g.ellipse(x, 206, 44, 24, 0, 0, 7); g.fill(); } }
    if (o.disc) { g.fillStyle = o.disc; for (const x of [148, 364]) { g.beginPath(); g.arc(x, 132, 112, 0, 7); g.fill(); } }
    aeye(g, 148, 132, o.s || 1.0, o.eye || 'open', { side: -1, look: o.look, iris: o.iris, iris2: o.iris2, lidC: o.lidC, slit: o.slit, round: o.round }); aeye(g, 364, 132, o.s || 1.0, o.eye || 'open', { side: 1, look: o.look, iris: o.iris, iris2: o.iris2, lidC: o.lidC, slit: o.slit, round: o.round });
    return cache[k] = T(c); };
  const dmouth = (kind) => { const k = 'm' + kind; if (cache[k]) return cache[k]; const c = canvas(256, 128), g = c.getContext('2d'); g.lineCap = 'round'; g.strokeStyle = '#2a160c'; g.lineWidth = 10; g.fillStyle = '#4a1418';
    if (kind === 'w') { g.beginPath(); g.moveTo(90, 40); g.quadraticCurveTo(109, 66, 128, 46); g.quadraticCurveTo(147, 66, 166, 40); g.stroke(); }
    else if (kind === 'o') { g.beginPath(); g.ellipse(128, 56, 22, 28, 0, 0, 7); g.fill(); g.stroke(); }
    else if (kind === 'open' || kind === 'tongue') { g.beginPath(); g.moveTo(84, 36); g.quadraticCurveTo(128, 118, 172, 36); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(128, 76, 22, 12, 0, 0, 7); g.fill(); if (kind === 'tongue') { g.fillStyle = '#ff7a8a'; g.beginPath(); g.roundRect(108, 60, 40, 60, 18); g.fill(); g.stroke(); } }
    else { g.beginPath(); g.moveTo(98, 50); g.lineTo(158, 50); g.stroke(); }
    return cache[k] = T(c); };

  // =================== ghosts ===================
  const ghostM = new THREE.MeshStandardMaterial({ color: '#d8e0f0', emissive: '#9fc4ee', emissiveIntensity: .16, roughness: .7 });
  const gusM = new THREE.MeshStandardMaterial({ color: '#d4e4f4', emissive: '#90ccf4', emissiveIntensity: .2, roughness: .7 });
  function faceMat() { const m = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .7, emissive: '#ffffff', emissiveIntensity: .12 }); m.userData.em = true; return m; }
  function mkGhost(o = {}) { const g = reg(new THREE.Group()), u = { s: o.s || 1, ph: o.ph || 0, acc: {} }; const m = o.m || ghostM; const B = new THREE.Group(); g.add(B); u.B = B;
    B.add(RB(2.8, 3.4, 2.6, m, 0, 3.0, 0, .9)); u.tend = []; for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + .2, q = 1.0; const tg = new THREE.Group(); tg.position.set(Math.sin(a) * q, 1.55, Math.cos(a) * q * .9); tg.add(RB(.95, 1.7, .95, m, 0, -.7, 0, .42)); B.add(tg); u.tend.push(tg); }
    u.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 1.42, 3.2, .15); a.add(RB(.62, 1.15, .62, m, 0, -.42, 0, .28)); B.add(a); return a; });
    u.fm = faceMat(); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.25), u.fm); f.position.set(0, 3.25, 1.315); B.add(f); u.face0 = o.face || {};
    g.userData = u; g.rotation.order = 'YXZ'; return g; }
  function ghost(g, t, x, y, z, ry, p = {}) { const u = g.userData; g.visible = true; g.position.set(x, y, z); g.rotation.set(p.pitch || 0, ry, p.roll || 0); g.scale.setScalar(u.s * (p.s || 1));
    const fr = p.frozen, ph = u.ph, sh = p.shake || 0; const bob = fr ? 0 : Math.sin(t * 2.1 + ph) * .16;
    u.B.position.set(sh ? Math.sin(t * 61 + ph) * sh : 0, bob + (sh ? Math.sin(t * 47) * sh * .5 : 0), 0); u.B.rotation.set(p.lean || 0, 0, (p.tilt || 0) + (fr ? 0 : Math.sin(t * 1.7 + ph) * .04));
    u.tend.forEach((q, i) => q.rotation.set(fr ? .05 : Math.sin(t * 3.2 + i * 1.3 + ph) * .28 + (p.drag || 0), 0, fr ? 0 : Math.sin(t * 2.6 + i) * .12));
    const [aL, aR] = u.arms, A = p.arms || 'down', w = Math.sin(t * 3 + ph) * .08, j = sh ? Math.sin(t * 50) * .1 : 0;
    const S = (a, x2, y2, z2) => a.rotation.set(x2, y2, z2);
    if (A === 'wave') { S(aL, -.2, 0, -.35 + w); S(aR, 0, 0, 2.5 + Math.sin(t * 12) * .35); }
    else if (A === 'up') { S(aL, 0, 0, -2.7 + j); S(aR, 0, 0, 2.7 - j); }
    else if (A === 'boo') { S(aL, -2.1, 0, -.55); S(aR, -2.1, 0, .55); }
    else if (A === 'point') { S(aL, -.3, 0, -.35); S(aR, -2.95 + j, 0, .15); }
    else if (A === 'hold') { S(aL, -.2, 0, -.35 + w); S(aR, -1.25, 0, .25); }
    else if (A === 'hold2') { S(aL, -1.25, 0, -.25); S(aR, -.2, 0, .35 - w); }
    else if (A === 'cover') { S(aL, -2.55, 0, .95); S(aR, -2.55, 0, -.95); }
    else if (A === 'cling') { S(aL, -1.55 + j, 0, .45); S(aR, -1.55 - j, 0, -.45); }
    else if (A === 'out') { S(aL, -.25, 0, -1.35 + j); S(aR, -.25, 0, 1.35 - j); }
    else if (A === 'tip') { S(aL, -.2, 0, -.35 + w); S(aR, -2.4, 0, -.35); }
    else { S(aL, -.2, 0, -.32 + w); S(aR, -.2, 0, .32 - w); }
    if (p.aL) S(aL, ...p.aL); if (p.aR) S(aR, ...p.aR);
    for (const k in u.acc) { const a = u.acc[k]; if (a.userData.opt) a.visible = !!(p.show && p.show.includes(k)); }
    setMap(u.fm, gface({ ...u.face0, ...(p.face || {}) })); g.updateMatrixWorld(true); }
  const gFace = (g, dy = 0) => g.userData.B.localToWorld(V(0, 3.25 + dy, 1.3));
  const gDir = (g) => { g.getWorldQuaternion(_q); return V(0, 0, 1).applyQuaternion(_q).setY(0).normalize(); };
  // shot in front of a ghost face: yaw around it, dist (world units scaled), dy camera height vs face, look aim vs face (negative = face higher in frame)
  function gshot(g, o = {}) { const F = gFace(g), d = gDir(g), a = o.yaw || 0, s = g.scale.x; const dd = V(d.x * Math.cos(a) + d.z * Math.sin(a), 0, -d.x * Math.sin(a) + d.z * Math.cos(a));
    const p = F.clone().addScaledVector(dd, (o.dist || 5) * s).add(V(0, (o.dy ?? -.4) * s, 0)); const l = F.clone().add(V(0, (o.look ?? -.7) * s, 0)); if (o.side) l.addScaledVector(V(dd.z, 0, -dd.x), o.side * s); cam(p, l, o.fov || 42); return [p, l]; }
  const acc = (g, k, o, opt = false, par = 'B') => { o.userData.opt = opt; (par === 'B' ? g.userData.B : par).add(o); g.userData.acc[k] = o; return o; };
  // the town's ghosts
  const GT = mkGhost({ ph: .3 }), GP = mkGhost({ ph: 1.7, face: { glasses: 1 } }), GM = mkGhost({ ph: 2.9 }), GB = mkGhost({ ph: 4.1 }), GX = [mkGhost({ ph: 5.3 }), mkGhost({ ph: .9, s: .8 }), mkGhost({ ph: 3.3 }), mkGhost({ ph: 2.2, s: .9 })];
  const ALLG = [GT, GP, GM, GB, ...GX];
  { const pink = mat('#ff7fb0', { roughness: .7 }); const b = new THREE.Group(); b.position.set(.75, 4.6, .3); b.rotation.z = -.3; for (const s of [-1, 1]) { const q = RB(.75, .6, .3, pink, s * .42, 0, 0, .12); q.rotation.z = s * .4; b.add(q); } b.add(RB(.32, .32, .34, pink, 0, 0, 0, .1)); acc(GT, 'bow', b);
    const cup = new THREE.Group(); cup.add(RB(.6, .52, .6, mat('#ffffff', { roughness: .5 }), 0, .22, 0, .12)); cup.add(box(.5, .06, .5, mat('#9a5a2a'), 0, .46, 0)); cup.add(RB(.9, .08, .9, mat('#ffffff', { roughness: .5 }), 0, -.06, 0, .04)); cup.add(RB(.14, .3, .26, mat('#ffffff'), .36, .24, 0, .05)); cup.position.set(0, -1.15, .25); acc(GT, 'cup', cup, true, GT.userData.arms[1]); }
  { const straw = mat('#e8c878', { roughness: .9 }); const h = new THREE.Group(); h.position.set(0, 4.65, 0); h.rotation.z = .12; h.add(RB(3.4, .18, 3.0, straw, 0, 0, 0, .08)); h.add(RB(1.9, .7, 1.8, straw, 0, .4, 0, .2)); h.add(RB(1.95, .22, 1.85, mat('#8a4fc0'), 0, .2, 0, .06)); h.add(RB(.5, .5, .3, mat('#ff6f9f'), .8, .35, .9, .14)); acc(GP, 'hat', h); }
  { const blue = mat('#2f4fa0', { roughness: .7 }); const c = new THREE.Group(); c.position.set(0, 4.62, 0); c.add(RB(2.4, .7, 2.2, blue, 0, .2, 0, .22)); c.add(RB(1.9, .14, 1.0, blue, 0, -.08, 1.25, .05)); c.add(RB(.5, .4, .1, mat('#ffc634'), 0, .25, 1.12, .05)); acc(GM, 'cap', c);
    const bag = new THREE.Group(); bag.add(RB(1.1, 1.2, .55, mat('#7a4a28', { roughness: .9 }), 0, 0, 0, .12)); bag.add(box(1.14, .3, .58, mat('#5a3418'), 0, .4, 0)); bag.position.set(-1.65, 2.2, .3); acc(GM, 'bag', bag); const st = box(.24, 2.4, .2, mat('#5a3418'), -.3, 1.85, 1.32); st.rotation.z = 1.1; acc(GM, 'strap', st);
    const lt = new THREE.Group(); for (let i = 0; i < 3; i++) { const e = box(.9, .6, .05, mat(i === 1 ? '#ffe8c0' : '#ffffff'), (i - 1) * .08, i * .07, i * .03); lt.add(e); } lt.position.set(0, -1.1, .45); lt.rotation.x = -.3; acc(GM, 'letters', lt, true, GM.userData.arms[0]); }
  { const blk = mat('#1a1422', { roughness: .6 }); const h = new THREE.Group(); h.position.set(.2, 4.62, 0); h.rotation.z = -.18; h.add(RB(2.3, .16, 2.1, blk, 0, 0, 0, .06)); h.add(RB(1.45, 1.4, 1.35, blk, 0, .76, 0, .1)); h.add(RB(1.5, .3, 1.4, mat('#c8343a'), 0, .3, 0, .05)); acc(GB, 'hat', h); }
  { const bt = new THREE.Group(); const rd = mat('#d8262e'); for (const s of [-1, 1]) { const q = RB(.6, .5, .25, rd, s * .32, 0, 0, .1); q.rotation.z = s * .3; bt.add(q); } bt.add(RB(.25, .25, .3, rd, 0, 0, 0, .08)); bt.position.set(0, 1.95, 1.35); acc(GX[0], 'bowtie', bt);
    const bn = new THREE.Group(); bn.add(RB(2.5, 1.1, 2.3, mat('#3f9e5a', { roughness: .95 }), 0, .45, 0, .35)); bn.add(RB(.55, .55, .55, mat('#ffffff', { roughness: .95 }), 0, 1.15, 0, .25)); bn.position.set(0, 4.35, 0); acc(GX[1], 'beanie', bn);
    const ch = new THREE.Group(); ch.add(RB(2.0, .5, 1.9, mat('#ffffff', { roughness: .9 }), 0, 0, 0, .15)); ch.add(RB(2.4, 1.2, 2.2, mat('#ffffff', { roughness: .9 }), 0, .8, 0, .5)); ch.position.set(0, 4.75, 0); acc(GX[2], 'chef', ch);
    const sc = new THREE.Group(); sc.add(RB(3.0, .45, 2.8, mat('#e0a52e', { roughness: .95 }), 0, 0, 0, .2)); sc.add(RB(.5, 1.1, .2, mat('#e0a52e', { roughness: .95 }), .6, -.6, 1.35, .08)); sc.position.set(0, 2.15, 0); acc(GX[3], 'scarf', sc); }
  // Gus: smaller, red striped scarf, star patch, droopy tip
  const GUS = mkGhost({ s: .62, ph: 1.1, m: gusM });
  { const st = (() => { const c = canvas(64, 64), g = c.getContext('2d'); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e0303a'; g.fillRect(i * 16, 0, 16, 64); } const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; })();
    const sm2 = new THREE.MeshStandardMaterial({ map: st, roughness: .95 }); const sc = new THREE.Group(); sc.add(RB(3.0, .55, 2.8, sm2, 0, 0, 0, .22)); const tail = RB(.62, 1.5, .24, sm2, .75, -.75, 1.36, .1); tail.rotation.z = .15; sc.add(tail); sc.position.set(0, 2.1, 0); acc(GUS, 'scarf', sc);
    const tip = RB(.8, .9, .8, gusM, .55, 4.85, -.1, .35); tip.rotation.z = -.7; acc(GUS, 'tip', tip);
    const pt = (() => { const c = canvas(128, 128), g = c.getContext('2d'); g.fillStyle = '#ffd23e'; g.strokeStyle = '#b08010'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? 22 : 54; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.setLineDash([6, 6]); g.strokeStyle = '#8a5a10'; g.lineWidth = 3; g.stroke(); return T(c); })();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.85, .85), new THREE.MeshStandardMaterial({ map: pt, transparent: true, depthWrite: false })); p.position.set(-.8, 1.75, 1.316); p.rotation.z = .2; acc(GUS, 'patch', p);
    const fl = new THREE.Group(); fl.add(new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .9, 10), mat('#3a6ad0'))); fl.add(new THREE.Mesh(new THREE.CylinderGeometry(.3, .22, .3, 10), mat('#ffcc2e')).translateY(-.55)); fl.position.set(0, -.95, .2); acc(GUS, 'torch', fl, true, GUS.userData.arms[1]); }
  const gusL = reg(new THREE.PointLight('#a8dcff', 0, 12, 1.6));

  // =================== people ===================
  const mkAv = (o) => { const a = makeAvatar(o); a.userData.iris = o.iris; a.userData.fm = a.userData.head.children[1].material; return a; };
  const girl = reg(mkAv({ seed: 104, skin: '#f0c09a', hair: 'bun', hairColor: '#6a2e1a', iris: '#3f8a4a', shirt: { style: 'jacket', base: '#ffcc2e', inner: '#fff3c8', trim: '#e09a10' }, sleeve: '#ffcc2e', pants: '#3a3f7a', shoes: '#e2434f' })); blob(girl, 3.2);
  { const u = girl.userData, y = mat('#ffcc2e', { roughness: .7 }); const hood = RB(2.2, 1.1, .9, y, 0, .25, -.75, .35); u.torso.add(hood); for (const s of [-1, 1]) u.torso.add(RB(.28, .28, .1, mat('#e09a10'), s * .35, .2, .53, .08)); }
  // flashlight in her right hand
  const FL = new THREE.Group(); { FL.add(new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1.0, 12), mat('#4a5068', { roughness: .5 }))); const hd = new THREE.Mesh(new THREE.CylinderGeometry(.24, .34, .4, 12), mat('#e2434f', { roughness: .6 })); hd.position.y = -.65; FL.add(hd);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.3, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.5), toneMapped: false })); lens.rotation.x = PI / 2; lens.position.y = -.86; FL.add(lens); FL.userData.lens = lens;
    const cone = new THREE.ConeGeometry(2.4, 12, 22, 1, true); cone.translate(0, -6, 0); const beam = new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .9, .6), transparent: true, opacity: .06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = -.86; FL.add(beam); FL.userData.beam = beam;
    FL.position.set(0, -2.0, .15); girl.userData.armR.add(FL); }
  const spot = reg(new THREE.SpotLight('#fff0c8', 0, 45, .42, .6, 1.4)); reg(spot.target);
  function torch(on, beamOp = .06) { FL.visible = true; FL.userData.beam.visible = beamOp > 0; FL.userData.beam.material.opacity = beamOp; spot.visible = on > 0; spot.intensity = 140 * on; if (!on) return; girl.updateMatrixWorld(true);
    const p = FL.userData.lens.getWorldPosition(V(0, 0, 0)); FL.getWorldQuaternion(_q); const d = V(0, -1, 0).applyQuaternion(_q); spot.position.copy(p); spot.target.position.copy(p).addScaledVector(d, 10); spot.target.updateMatrixWorld(); }
  function setFace(av, f) { setMap(av.userData.fm, hface({ iris: av.userData.iris, ...f })); }
  function stand(av, x, y, z, ry, p = {}, o = {}) { av.visible = true; av.rotation.order = 'YXZ'; av.position.set(x, y, z); av.rotation.set(o.pitch || 0, ry, o.roll || 0); av.scale.setScalar(o.s || 1); poseAvatar(av, { expr: 'neutral', ...p }); const u = av.userData;
    if (o.arms) { if (o.arms[0]) u.armL.rotation.set(...o.arms[0]); if (o.arms[1]) u.armR.rotation.set(...o.arms[1]); } if (o.legs) { u.legL.rotation.set(...o.legs[0]); u.legR.rotation.set(...o.legs[1]); }
    if (o.face) setFace(av, o.face); if (av === girl) FL.visible = !!o.torch; av.updateMatrixWorld(true); }
  const facePos = (av) => { av.updateMatrixWorld(true); return av.userData.head.localToWorld(V(0, .75, .73)); };
  const faceDir = (av) => { av.userData.head.getWorldQuaternion(_q); return V(0, 0, 1).applyQuaternion(_q).setY(0).normalize(); };
  function fshot(av, o = {}) { const F = facePos(av), d = faceDir(av), a = o.yaw || 0, s = av.getWorldScale(V(0, 0, 0)).x;
    const dd = V(d.x * Math.cos(a) + d.z * Math.sin(a), 0, -d.x * Math.sin(a) + d.z * Math.cos(a)); const p = F.clone().addScaledVector(dd, (o.dist || 4) * s).add(V(0, (o.dy ?? -.35) * s, 0));
    const l = F.clone().add(V(0, (o.look ?? -.55) * s, 0)); if (o.side) l.addScaledVector(V(dd.z, 0, -dd.x), o.side * s); cam(p, l, o.fov || 40); return [p, l]; }
  const GIRLF = (f) => ({ glasses: 1, ...f });
  const gpa = crowd[5], plum = crowd[1];

  // =================== dog, kitten, owls, spider ===================
  const DG = reg(new THREE.Group()); const du = {}; { const g1 = mat('#d99a52', { roughness: .9 }), g2 = mat('#f2c88e', { roughness: .9 }), k = mat('#1c1410', { roughness: .3 }), col = mat('#3f7fd0');
    DG.add(RB(1.35, 1.25, 2.5, g1, 0, 1.75, 0, .3)); du.legs = [[-1, .8], [1, .8], [-1, -.8], [1, -.8]].map(([s, z]) => { const l = new THREE.Group(); l.position.set(s * .42, 1.25, z); l.add(RB(.42, 1.2, .42, g1, 0, -.6, 0, .1)); l.add(RB(.48, .22, .55, g2, 0, -1.15, .06, .08)); DG.add(l); return l; });
    du.head = new THREE.Group(); du.head.position.set(0, 2.75, 1.25); DG.add(du.head); du.head.add(RB(1.4, 1.3, 1.3, g1, 0, .35, .1, .3)); du.head.add(RB(.9, .62, .66, g2, 0, -.02, .88, .2)); du.head.add(RB(.34, .24, .2, k, 0, .22, 1.22, .08));
    du.em = planeM(); const e = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .65), du.em); e.position.set(0, .62, .76); du.head.add(e); du.mm = planeM(); const mo = new THREE.Mesh(new THREE.PlaneGeometry(.8, .4), du.mm); mo.position.set(0, -.12, 1.215); du.head.add(mo);
    du.ears = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .72, .78, .1); a.add(RB(.26, 1.0, .7, mat('#b87a3a', { roughness: .9 }), 0, -.45, 0, .1)); du.head.add(a); return a; });
    DG.add(RB(1.5, .3, .9, col, 0, 2.45, 1.0, .1)); du.tail = new THREE.Group(); du.tail.position.set(0, 2.2, -1.2); du.tail.add(RB(.26, .26, 1.0, g1, 0, .2, -.45, .1)); DG.add(du.tail); }
  function dog(t, x, y, z, ry, p = {}) { DG.visible = true; DG.position.set(x, y, z); DG.rotation.set(p.pitch || 0, ry, p.roll || 0); DG.scale.setScalar(p.s || .75); du.tail.rotation.set(.5, p.frozen ? 0 : Math.sin(t * (p.wag || 14)) * .7, 0); du.head.rotation.set(p.hp || 0, p.hy || 0, 0);
    du.ears.forEach((e, i) => e.rotation.z = (i ? -1 : 1) * (.1 + (p.frozen ? .6 : Math.abs(Math.sin(t * 7)) * (p.flap || .1))));
    du.legs.forEach((l, i) => l.rotation.x = p.frozen ? (i < 2 ? -.6 : .6) : p.paddle ? Math.sin(t * 13 + i * 1.6) * .7 : p.sit ? (i < 2 ? 0 : -1.4) : 0);
    setMap(du.em, eyeTex({ eye: 'open', iris: '#5a2e14', ...(p.face || {}) })); setMap(du.mm, dmouth(p.mouth || 'tongue')); DG.updateMatrixWorld(true); }
  const leash = reg(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]), new THREE.LineBasicMaterial({ color: '#d8262e' }))); leash.frustumCulled = false;
  function leashAt(a, b) { leash.visible = true; const p = leash.geometry.attributes.position; for (let i = 0; i < 4; i++) { const k = i / 3; const q = a.clone().lerp(b, k); q.y -= Math.sin(k * PI) * .6; p.setXYZ(i, q.x, q.y, q.z); } p.needsUpdate = true; }
  const KT = reg(new THREE.Group()); const ku = {}; { const f = mat('#f39a3c', { roughness: .95 }), cr = mat('#ffe2c0', { roughness: .95 }), pk = mat('#ff9aa8');
    KT.add(RB(.95, .8, 1.4, f, 0, .75, 0, .3)); for (const [s, z] of [[-1, .45], [1, .45], [-1, -.45], [1, -.45]]) KT.add(RB(.28, .5, .28, z > 0 ? cr : f, s * .3, .25, z, .1));
    ku.head = new THREE.Group(); ku.head.position.set(0, 1.45, .7); KT.add(ku.head); ku.head.add(RB(1.3, 1.05, 1.0, f, 0, 0, 0, .35)); ku.head.add(RB(.7, .4, .2, cr, 0, -.3, .45, .12));
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.32, .55, 4), f); e.rotation.set(0, PI / 4, s * -.25); e.position.set(s * .42, .68, 0); ku.head.add(e); const e2 = new THREE.Mesh(new THREE.ConeGeometry(.18, .32, 4), pk); e2.rotation.set(0, PI / 4, s * -.25); e2.position.set(s * .42, .62, .1); ku.head.add(e2); }
    ku.em = planeM(); const em = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .58), ku.em); em.position.set(0, .12, .505); ku.head.add(em); ku.mm = planeM(); const mm = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25), ku.mm); mm.position.set(0, -.25, .565); ku.head.add(mm);
    ku.tail = new THREE.Group(); ku.tail.position.set(0, 1.0, -.65); ku.tail.add(RB(.2, 1.1, .2, f, 0, .5, 0, .08)); KT.add(ku.tail); }
  function kitten(t, x, y, z, ry, p = {}) { KT.visible = true; KT.position.set(x, y, z); KT.rotation.set(0, ry, 0); KT.scale.setScalar(p.s || .8); ku.head.rotation.set(p.hp || 0, p.hy || 0, Math.sin(t * 2) * .08); ku.tail.rotation.set(-.3, 0, Math.sin(t * 3) * .4);
    setMap(ku.em, eyeTex({ eye: 'open', iris: '#4a9a3a', iris2: '#b8e07a', round: 1, ...(p.face || {}) })); setMap(ku.mm, dmouth(p.mouth || 'w')); }
  const OWLS = []; { const br = mat('#6a4a32', { roughness: .95 }), bl = mat('#c8a878', { roughness: .95 }), bk = mat('#e8a030');
    for (let i = 0; i < 5; i++) { const o = reg(new THREE.Group()); o.add(RB(1.5, 1.8, 1.2, br, 0, .9, 0, .4)); o.add(RB(1.0, 1.0, .2, bl, 0, .55, .58, .15)); for (const s of [-1, 1]) { const t2 = RB(.32, .6, .3, br, s * .55, 1.95, 0, .1); t2.rotation.z = -s * .4; o.add(t2); o.add(RB(.3, 1.1, .8, br, s * .8, .8, 0, .12)); }
      const fm = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .7, emissive: '#ffffff', emissiveIntensity: .3 }); fm.userData.em = true; const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .7), fm); f.position.set(0, 1.35, .61); o.add(f); o.add(RB(.24, .3, .2, bk, 0, 1.0, .66, .06)); o.userData.fm = fm; OWLS.push(o); } }
  const OWLP = [[-3.6, 8.6, -50.5, .6], [-2.1, 8.75, -50.7, .3], [4.2, 10.5, -46, -.5], [-5.5, 12.2, -41, .7], [5.6, 7.2, -55, -.4]];
  { const M = new Map(); limb(M, barkM[0], V(-6.5, 8.4, -50.6), 7, .55, -1.45, 0); merged(M, FOREST); }
  function owls(t, glow = 0, f = {}) { OWLS.forEach((o, i) => { const [x, y, z, ry] = OWLP[i]; o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry + Math.sin(t * .7 + i) * .1, Math.sin(t * 1.3 + i) * .05); o.scale.setScalar(i < 2 ? .9 : .8);
    const bl = ((t * .9 + i * .37) % 2.3) < .12; o.userData.fm.emissiveIntensity = glow > 0 ? mix(.3, 2.2, glow) : .3; setMap(o.userData.fm, eyeTex({ eye: bl ? 'closed' : (f.eye || 'open'), iris: '#ffb820', iris2: '#fff27a', round: 1, white: '#2a1a10', disc: glow > .5 ? '#3a2614' : null, look: f.look || [0, 0] })); }); }
  const SPIDER = reg(new THREE.Group()); { const bk = mat('#1a1420', { roughness: .5 }); SPIDER.add(RB(.5, .45, .5, bk, 0, 0, 0, .18)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = box(.5, .06, .06, bk, s * .4, -.08, (i - 1) * .16); l.rotation.z = s * -.5; SPIDER.add(l); }
    const ef = planeM(); ef.map = null; SPIDER.userData.thread = new THREE.Mesh(new THREE.BoxGeometry(.02, 4, .02), new THREE.MeshBasicMaterial({ color: '#cfd8ff' })); SPIDER.userData.thread.position.y = 2.2; SPIDER.add(SPIDER.userData.thread); }
  const SOCK = reg(new THREE.Group()); { const sm2 = mat('#ff7fb0', { roughness: .95 }), st = mat('#ffffff', { roughness: .95 }); SOCK.add(RB(.5, 1.2, .5, sm2, 0, 0, 0, .15)); SOCK.add(RB(.5, .45, .8, sm2, 0, -.5, .2, .15)); SOCK.add(box(.54, .14, .54, st, 0, .3, 0)); SOCK.add(box(.54, .14, .54, st, 0, .05, 0)); }

  // =================== bedroom (built far away) ===================
  const RM = V(300, 0, 0); const ROOM = reg(new THREE.Group()); ROOM.position.copy(RM);
  const NL = []; const roomL = new THREE.PointLight('#ffb8d8', 0, 26, 1.5); roomL.position.set(0, 6.5, 2); ROOM.add(roomL);
  { const M = new Map(); const wp = (() => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#5a4a8a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6a5a9a'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 256); g.fillStyle = '#ffe27a'; for (let i = 0; i < 18; i++) { const x = (i * 71) % 256, y = (i * 113) % 256; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * PI / 5 - PI / 2, r = k % 2 ? 3 : 7; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); return t; })();
    const wallM = new THREE.MeshStandardMaterial({ map: wp, roughness: .95 }), floorM = mat('#6a4a3a', { roughness: .9 }), wood = mat('#8a5a3a', { roughness: .85 }), sheet = mat('#f4f0ff', { roughness: .95 });
    const quilt = (() => { const c = canvas(256, 256), g = c.getContext('2d'); const cols = ['#4fc9a0', '#ffcc2e', '#ff7fb0', '#7a8aff']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = cols[(x + y) % 4]; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = '#fff6e0'; g.lineWidth = 4; g.setLineDash([8, 6]); g.strokeRect(x * 64 + 5, y * 64 + 5, 54, 54); } return new THREE.MeshStandardMaterial({ map: T(c), roughness: .95 }); })();
    ROOM.add(new THREE.Mesh(new THREE.BoxGeometry(18, .3, 16), floorM).translateY(-.15)); { const bw = new THREE.Mesh(new THREE.BoxGeometry(18, 12, .4), wallM); bw.position.set(0, 6, -5.2); ROOM.add(bw); const lw = new THREE.Mesh(new THREE.BoxGeometry(.4, 12, 16), wallM); lw.position.set(-6.2, 6, 2.8); ROOM.add(lw); const rw = new THREE.Mesh(new THREE.BoxGeometry(.4, 12, 16), wallM); rw.position.set(7.4, 6, 2.8); ROOM.add(rw); }
    const rug = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), mat('#c86a9a', { roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(1.5, .02, 3); ROOM.add(rug);
    // bed along z: head at the back wall
    for (const [x, z] of [[-1.7, -4.6], [1.7, -4.6], [-1.7, 1.6], [1.7, 1.6]]) ROOM.add(box(.4, 1.5, .4, wood, x, .75, z)); ROOM.add(RB(3.8, .45, 6.6, wood, 0, 1.6, -1.5, .1)); ROOM.add(RB(3.5, .7, 6.3, sheet, 0, 2.15, -1.5, .2)); ROOM.add(RB(3.8, 4.0, .45, wood, 0, 2.6, -4.85, .15)); ROOM.add(RB(3.8, 1.3, .4, wood, 0, 2.3, 1.85, .12));
    ROOM.add(RB(2.6, .6, 1.2, sheet, 0, 2.75, -4.0, .28)); ROOM.add(RB(3.7, .55, 3.9, quilt, 0, 2.6, -.4, .25));
    ROOM.add(RB(1.6, 2.2, 1.6, wood, 3.6, 1.1, -3.6, .1)); ROOM.add(box(5, .3, 1.0, wood, -.5, 7.8, -4.6)); ROOM.add(box(.9, 5, 3.6, wood, -5.6, 3.2, -1.0));
    // window with the woods outside
    const wtex = (() => { const c = canvas(256, 256), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0c0b2a'); gr.addColorStop(1, '#3a2f66'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(178, 70, 30, 0, 7); g.fill();
      g.fillStyle = '#0a0814'; for (let i = 0; i < 9; i++) { const x = i * 32 - 10, h = 90 + (i * 37) % 60; g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 16, 256 - h); g.lineTo(x + 34, 256); g.fill(); g.fillRect(x + 14, 256 - h - 10, 4, 40); } return T(c); })();
    const wp2 = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: wtex })); wp2.position.set(4.6, 7.4, -4.98); ROOM.add(wp2); ROOM.add(box(4.8, .3, .5, wood, 4.6, 5.2, -4.85)); ROOM.add(box(4.8, .3, .4, wood, 4.6, 9.6, -4.95)); for (const x of [2.35, 4.6, 6.85]) ROOM.add(box(.3, 4.6, .4, wood, x, 7.4, -4.95)); ROOM.add(box(4.4, .25, .3, wood, 4.6, 7.4, -4.9));
    // 12 night-lights
    const NLC = ['#ffd23e', '#7af0ff', '#ff8fd0', '#9aff8a', '#ffb070', '#b49aff'];
    const spots = [[-1.8, 8.2, -4.6, 'moon'], [0, 8.2, -4.6, 'star'], [1.6, 8.2, -4.6, 'duck'], [3.6, 2.5, -3.6, 'mush'], [-5.6, 6.0, -1.8, 'star'], [-5.6, 6.0, .2, 'ball'], [-5.6, 3.6, -2.4, 'duck'], [-5.6, 3.6, -.2, 'moon'], [-3.8, .5, 3.2, 'mush'], [2.6, .5, 5.0, 'ball'], [6.6, .5, 1.5, 'star'], [5.4, .5, -3.6, 'mush']];
    spots.forEach(([x, y, z, k], i) => { const m = new THREE.MeshStandardMaterial({ color: NLC[i % 6], emissive: NLC[i % 6], emissiveIntensity: 1.1, roughness: .5 }); const g = new THREE.Group(); g.position.set(x, y, z);
      if (k === 'star') { const s = new THREE.Shape(); for (let j = 0; j < 10; j++) { const a = j / 10 * PI * 2, r = j % 2 ? .3 : .7; const p = [Math.sin(a) * r, Math.cos(a) * r]; j ? s.lineTo(...p) : s.moveTo(...p); } const sg = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }); const me = new THREE.Mesh(sg, m); me.position.y = .7; g.add(me); }
      else if (k === 'moon') { g.add(RB(.9, .9, .4, m, 0, .6, 0, .4)); g.add(RB(.6, .7, .45, mat('#3a2a5a'), .32, .65, .02, .3)); }
      else if (k === 'duck') { g.add(RB(.9, .6, .6, m, 0, .35, 0, .25)); g.add(RB(.5, .5, .5, m, .3, .8, 0, .22)); g.add(box(.25, .12, .2, mat('#ff8a2a'), .62, .78, 0)); }
      else if (k === 'mush') { g.add(RB(.25, .5, .25, mat('#f4f0e0'), 0, .25, 0, .08)); g.add(RB(.9, .45, .9, m, 0, .65, 0, .2)); }
      else g.add(RB(.75, .75, .75, m, 0, .45, 0, .37));
      ROOM.add(g); NL.push(m); });
    merged(M, ROOM); }
  const BEDF = V(RM.x, 0, RM.z + 1.85); // foot of the bed (front face z)

  // =================== HUD ===================
  function tag(str, a, y = .13, col = '#ffffff', size = 120, x = .5, rot = -.05) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W * x, H * y); hg.scale(z * s, z * s); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  function badge(a) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4)); hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .82); hg.scale(z * s, z * s); hg.rotate(-.04); hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-290, -66, 580, 132, 30); hg.fill(); hg.stroke(); hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('PART 2 SOON', 0, 6); hg.restore(); hg.textAlign = 'left'; }; }
  const shiver = (lt, n = 5) => () => { const z = W / 1080; hg.save(); hg.strokeStyle = 'rgba(255,255,255,.75)'; hg.lineWidth = 7 * z; hg.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = (i / n - .5) * 1.9 - PI / 2, k = (lt * 3 + i * .3) % 1; const cx = W * .5, cy = H * .3, r1 = (230 + k * 50) * z; hg.globalAlpha = 1 - k; hg.beginPath(); hg.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); hg.lineTo(cx + Math.cos(a) * (r1 + 50 * z), cy + Math.sin(a) * (r1 + 50 * z)); hg.stroke(); } hg.restore(); };
  const sob = (lt) => () => { const z = W / 1080; hg.save(); hg.font = `bold ${64 * z}px Pop`; hg.textAlign = 'center'; for (let i = 0; i < 3; i++) { const k = (lt * .7 + i / 3) % 1; hg.globalAlpha = Math.sin(k * PI) * .85; hg.lineWidth = 10 * z; hg.strokeStyle = '#000'; hg.fillStyle = '#c8d8ff'; const x = W * (.28 + i * .22), y = H * (.18 + Math.sin(k * 7 + i) * .02 - k * .05); hg.strokeText('~', x, y); hg.fillText('~', x, y); } hg.restore(); };

  // =================== env ===================
  let MODE = 'town', FOGD = .008, EXP = 1.12, HEMI = .95, LAN = 60;
  function post() { const u = skyM.uniforms; u.top.value.set('#0a0a24'); u.mid.value.set('#2a2052'); u.bot.value.set('#4a3c74'); u.stars.value = 1; scene.fog.color.set(MODE === 'forest' ? '#2a2550' : '#262446'); scene.fog.density = FOGD;
    hemi.color.set('#8a90e0'); hemi.groundColor.set('#2a2030'); hemi.intensity = HEMI; renderer.toneMappingExposure = EXP; moonL.color.set('#b8c4ff'); moonL.intensity = MODE === 'room' ? 0 : 1.0; moonL.position.set(-40, 120, -160);
    moon.material.opacity = moonCore.material.opacity = 0; sunGlow.material.opacity = 0; lanterns.forEach((l, i) => { l.position.set(...lampL[i]); l.intensity = MODE === 'town' ? LAN : 0; l.color.set('#ffb060'); }); }
  // moon
  const moonTex = (() => { const c = canvas(256, 256), g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 90, 128, 128, 128); gr.addColorStop(0, 'rgba(255,248,228,1)'); gr.addColorStop(.85, 'rgba(255,244,215,1)'); gr.addColorStop(1, 'rgba(255,244,215,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(214,196,160,.45)'; for (const [x, y, r] of [[96, 92, 22], [160, 150, 30], [120, 170, 14], [176, 88, 12], [80, 150, 10]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return T(c); })();
  const MOON = reg(new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, color: new THREE.Color(1.0, .96, .86), toneMapped: false, fog: false, depthWrite: false, transparent: true })));
  const MHALO = reg(glowSprite(new THREE.Color(.42, .4, .62), 1));
  function setMoon(p, s, op = 1) { MOON.visible = MHALO.visible = true; MOON.position.copy(p); MOON.scale.setScalar(s); MHALO.position.copy(p); MHALO.scale.setScalar(s * 3); MHALO.material.opacity = .32 * op; MOON.material.opacity = op; }
  function moonBehind(c, p, dist = 700, size = 200, ox = 0, oy = 0) { const d = p.clone().sub(c).normalize(); const r = V(0, 1, 0).cross(d).normalize().multiplyScalar(-1), u = d.clone().cross(r).multiplyScalar(-1); setMoon(c.clone().addScaledVector(d, dist).addScaledVector(r, ox * dist).addScaledVector(u, oy * dist), size); }
  const MOONW = () => setMoon(V(-40, 210, -620), 190);
  let lazyOK = false;
  function initLazy() { if (lazyOK) return; lazyOK = true;
    { const c = canvas(512, 300), g = c.getContext('2d'); g.fillStyle = '#b8895a'; g.fillRect(0, 0, 512, 300); g.fillStyle = 'rgba(80,50,30,.25)'; for (let i = 0; i < 6; i++) g.fillRect(0, i * 50 + 46, 512, 4); g.strokeStyle = '#5a3a22'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 286);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b0202a'; g.font = 'bold 74px Pop'; g.fillText('RULE #1', 256, 70); g.fillStyle = '#2a1a10'; g.font = 'bold 44px Pop'; g.fillText('NEVER GO INTO', 256, 145); g.fillText('THE WOODS', 256, 195); g.fillText('AT NIGHT!', 256, 248); signM.map = T(c); signM.needsUpdate = true; }
    { const c = canvas(240, 320), g = c.getContext('2d'); g.fillStyle = '#fff8e0'; g.fillRect(0, 0, 240, 320); g.textAlign = 'center'; g.fillStyle = '#c0202a'; g.font = 'bold 44px Pop'; g.fillText('LOST', 120, 52); g.fillStyle = '#f39a3c'; g.beginPath(); g.arc(120, 150, 52, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(120 + s * 48, 120); g.lineTo(120 + s * 44, 76); g.lineTo(120 + s * 14, 102); g.fill(); }
      g.fillStyle = '#1a1a1a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(120 + s * 20, 145, 7, 0, 7); g.fill(); } g.font = 'bold 30px Pop'; g.fillText('KITTEN', 120, 240); g.font = 'bold 26px Pop'; g.fillStyle = '#3a3a8a'; g.fillText('"PICKLE"', 120, 285); posterM.map = T(c); posterM.needsUpdate = true; } }


  // =================== part 2 props ===================
  // silhouettes (white on transparent; material color makes them dark)
  function silTex(kind) { const k = 's' + kind; if (cache[k]) return cache[k]; const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.shadowColor = '#ffffff'; g.shadowBlur = 10;
    if (kind === 'ghost') { g.beginPath(); g.roundRect(62, 24, 132, 150, 62); g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(78 + i * 25, 172, 17, 0, 7); g.fill(); } for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 74, 100, 16, 28, s * .5, 0, 7); g.fill(); } g.beginPath(); g.ellipse(170, 28, 20, 24, .6, 0, 7); g.fill(); }
    else if (kind === 'girl') { g.beginPath(); g.arc(128, 40, 28, 0, 7); g.fill(); g.beginPath(); g.arc(128, 12, 14, 0, 7); g.fill(); g.fillRect(96, 66, 64, 96); g.fillRect(70, 70, 24, 80); g.fillRect(162, 70, 24, 80); g.fillRect(100, 160, 24, 92); g.fillRect(132, 160, 24, 92); }
    else if (kind === 'bunny') { g.beginPath(); g.ellipse(98, 70, 24, 72, -.28, 0, 7); g.fill(); g.beginPath(); g.ellipse(152, 62, 24, 74, .22, 0, 7); g.fill(); g.beginPath(); g.ellipse(128, 150, 66, 50, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(70, 176, 26, 18, .4, 0, 7); g.fill(); g.fillRect(96, 170, 74, 86);
      g.globalCompositeOperation = 'destination-out'; g.shadowBlur = 0; g.beginPath(); g.arc(150, 138, 9, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
    else if (kind === 'kit') { g.beginPath(); g.ellipse(128, 190, 60, 56, 0, 0, 7); g.fill(); g.beginPath(); g.arc(128, 116, 46, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 44, 104); g.lineTo(128 + s * 46, 52); g.lineTo(128 + s * 12, 78); g.closePath(); g.fill(); } g.lineWidth = 16; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.beginPath(); g.moveTo(180, 230); g.quadraticCurveTo(230, 200, 214, 150); g.stroke(); }
    return cache[k] = T(c); }
  const shadM = (op = .6) => new THREE.MeshBasicMaterial({ color: '#0a0614', transparent: true, depthWrite: false, opacity: op });
  // ground shadows
  const GUSSH = reg(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadM())); GUSSH.material.map = silTex('ghost');
  const GIRLSH = reg(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadM(.55))); GIRLSH.material.map = silTex('girl');
  const POOL = reg(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color(.95, .66, .36), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 }))); POOL.renderOrder = 1; GUSSH.renderOrder = GIRLSH.renderOrder = 2;
  function pool(x, z, r, op = .5, c = null) { POOL.visible = true; POOL.position.set(x, .04, z); POOL.rotation.set(-PI / 2, 0, 0); POOL.scale.set(r, r, 1); POOL.material.opacity = op; POOL.material.color.copy(c || new THREE.Color(.95, .66, .36)); }
  function groundSh(m, x, z, w, l, ang, op) { m.visible = true; m.position.set(x, .06, z); m.rotation.set(-PI / 2, 0, ang); m.scale.set(w, l, 1); m.material.opacity = op; }
  // big fog-wall shadow planes: bunny + the backdrop glow (kept separate from the scaled cat)
  const BUNNY = reg(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: silTex('bunny'), color: '#05030a', transparent: true, depthWrite: false, fog: false, opacity: .9 })));
  const ROOMBUN = reg(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: silTex('bunny'), color: '#0a0618', transparent: true, depthWrite: false, opacity: .92 })));
  const WALLG = reg(glowSprite(new THREE.Color(.42, .36, .7), 170)); WALLG.position.set(0, 59, -166);
  function cat2(s = 1, eyes = 1, o = {}) { CAT.visible = true; catBack.visible = false; lanternHint.visible = false; CAT.scale.setScalar(s); CAT.position.set(o.x || 0, 33 * s + (1 - s) * 1.8, CZ); CAT.rotation.z = o.tilt || 0; catEyes.forEach(e => { e.visible = eyes > .02; e.scale.set(1, Math.max(.02, eyes), 1); }); WALLG.visible = true; WALLG.material.opacity = o.wall ?? .55; CAT.updateMatrixWorld(true); }
  // lanterns
  const lantFrame = mat('#2a2230', { roughness: .7 }), lantGlass = new THREE.MeshStandardMaterial({ color: '#ffd38a', emissive: '#ffa850', emissiveIntensity: 2.2, roughness: .4 });
  function mkLantern(light = false) { const g = reg(new THREE.Group()); g.add(RB(1.2, .22, 1.2, lantFrame, 0, .11, 0, .06)); g.add(RB(.85, 1.1, .85, lantGlass, 0, .8, 0, .12)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(.14, 1.2, .14, lantFrame, x * .48, .8, z * .48));
    const top = new THREE.Mesh(new THREE.ConeGeometry(.82, .55, 4), lantFrame); top.rotation.y = PI / 4; top.position.y = 1.65; g.add(top); const ring = new THREE.Mesh(new THREE.TorusGeometry(.26, .06, 6, 12), lantFrame); ring.position.y = 2.05; g.add(ring);
    const gl = glowSprite(new THREE.Color(1.1, .72, .3), 4.5); gl.position.y = .8; g.add(gl); g.userData.gl = gl;
    if (light) { const L = new THREE.PointLight('#ffb060', 0, 26, 1.6); L.position.y = 1.0; g.add(L); g.userData.L = L; } return g; }
  const LANT = mkLantern(true); const DECO = Array.from({ length: 7 }, () => mkLantern(false));
  function lantern(p, i = 40, s = 1, gl = 1) { LANT.visible = true; LANT.position.copy(p); LANT.scale.setScalar(s); LANT.userData.L.intensity = i; LANT.userData.gl.material.opacity = gl; LANT.updateMatrixWorld(true); }
  const handPos = (av, side = 'L') => { av.updateMatrixWorld(true); return av.userData['arm' + side].localToWorld(V(0, -2.05, .1)); };
  // the root that hid the lantern
  const ROOT = reg(new THREE.Group()); { const M = new Map(); const bm = barkM[2]; addG(M, bm, bg(9, 1.3, 1.4, 1, .8, 0, 0, .15, .06)); addG(M, bm, bg(1.4, 2.6, 1.6, -3.4, 1.0, .2, 0, 0, .3)); addG(M, bm, bg(1.2, 2.0, 1.4, 5.2, .9, -.2, 0, 0, -.35)); addG(M, bm, bg(4.0, .7, .8, 2.0, 1.55, .1, 0, .4, .25)); merged(M, ROOT); ROOT.position.set(0, 0, -117.6); }
  // the two "eyes": fireflies
  const FF = [0, 1].map(() => { const g = reg(new THREE.Group()); const gl = glowSprite(new THREE.Color(1.5, 1.7, .35), 3.2); g.add(gl); g.add(RB(.35, .3, .5, mat('#2a2418', { roughness: .8 }), 0, 0, 0, .1)); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.5, .3), new THREE.MeshBasicMaterial({ color: '#d8e8ff', transparent: true, opacity: .6, side: THREE.DoubleSide })); w.position.set(s * .3, .2, 0); g.add(w); }
    g.userData.gl = gl; return g; });
  function fflyAt(i, p, t, gs = 3.2) { const g = FF[i]; g.visible = true; g.position.copy(p); g.rotation.y = Math.sin(t * 3 + i) * .6; g.children[2].rotation.z = Math.sin(t * 60) * .7; g.children[3].rotation.z = -Math.sin(t * 60) * .7; g.userData.gl.scale.setScalar(gs); }
  // new sign texture + Zzz
  let sign2 = null, sign1 = null;
  const mkSign2 = () => { const c = canvas(512, 300), g = c.getContext('2d'); g.fillStyle = '#c99a62'; g.fillRect(0, 0, 512, 300); g.fillStyle = 'rgba(80,50,30,.22)'; for (let i = 0; i < 6; i++) g.fillRect(0, i * 50 + 46, 512, 4); g.strokeStyle = '#5a3a22'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 286);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a7a3a'; g.font = 'bold 74px Pop'; g.fillText('RULE #1', 256, 66); g.fillStyle = '#2a1a10'; g.font = 'bold 64px Pop'; g.fillText('BRING A', 230, 150); g.fillStyle = '#d0601a'; g.fillText('LANTERN!', 230, 228);
    g.fillStyle = '#ffcf4a'; g.strokeStyle = '#2a1a10'; g.lineWidth = 6; g.beginPath(); g.roundRect(430, 140, 50, 66, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(424, 140); g.lineTo(455, 112); g.lineTo(486, 140); g.closePath(); g.fillStyle = '#2a1a10'; g.fill(); return T(c); };
  const zzz = (lt, x = .62, y = .2) => () => { const z = W / 1080; hg.save(); hg.textAlign = 'center'; for (let i = 0; i < 3; i++) { const k = (lt * .6 + i / 3) % 1; hg.globalAlpha = Math.sin(k * PI); hg.font = `bold ${(46 + i * 14) * z}px Pop`; hg.lineWidth = 9 * z; hg.strokeStyle = '#000'; hg.fillStyle = '#ffffff'; const px = W * (x + k * .08), py = H * (y - k * .07); hg.strokeText('z', px, py); hg.fillText('z', px, py); } hg.restore(); };
  const hearts = (lt, x = .5, y = .3) => () => { const z = W / 1080; hg.save(); hg.textAlign = 'center'; for (let i = 0; i < 4; i++) { const k = (lt * .8 + i / 4) % 1; hg.globalAlpha = Math.sin(k * PI); hg.font = `bold ${60 * z}px Pop`; hg.fillStyle = '#ff6fa0'; hg.strokeStyle = '#000'; hg.lineWidth = 8 * z; const px = W * (x + (i - 1.5) * .09 + Math.sin(k * 6 + i) * .02), py = H * (y - k * .08); hg.strokeText('♥', px, py); hg.fillText('♥', px, py); } hg.restore(); };

  // =================== captions ===================
  const CAPS = [
    [0, 2.3, 'IN THIS TOWN, EVERY *HOUSE* HAS A *GHOST*.'], [2.4, 4.1, 'AND A *GIANT CAT* CAUGHT THEM ALL.'], [4.2, 5.7, 'ITS *PAW* CAME DOWN...'], [5.8, 7.5, '...AND WENT RIGHT *THROUGH* US.'],
    [7.6, 9.0, 'IT WAS *FLAT*.'], [9.1, 10.5, 'WAIT. I *KNOW* THIS.'], [10.6, 12.3, 'I SLEEP WITH *12 NIGHT-LIGHTS*.'], [12.4, 14.1, 'I MAKE *SHADOW PUPPETS* EVERY NIGHT.'],
    [14.2, 16.1, 'THAT WASN\'T A CAT. IT WAS A *SHADOW*.'], [16.2, 17.9, 'SO THE *SCAREDEST* GIRL IN TOWN...'], [18.0, 19.5, '*WALKED TOWARD* THE MONSTER.'], [19.6, 21.3, 'GUS CAME TOO. *SHAKING*.'],
    [21.4, 23.1, 'BEHIND A ROOT, A *LANTERN*...'], [23.2, 24.7, 'AND *PICKLE*. THE LOST KITTEN.'], [24.8, 25.9, '"*MEW!*"'], [26.0, 27.7, 'SHE LICKED GUS. HE TURNED *PINK*.'],
    [27.8, 29.3, 'I MOVED THE *LANTERN*...'], [29.4, 30.9, 'AND THE MONSTER *SHRANK*.'], [31.0, 32.7, 'ITS EYES? TWO *FIREFLIES*.'], [32.8, 34.3, 'GHOSTS HAVE *NO SHADOWS*...'],
    [34.4, 35.9, 'SO SHADOWS SCARE THEM *MOST*.'], [36.0, 37.7, 'ONE BY ONE, THEY *WOKE UP*.'], [37.8, 39.5, 'I MADE A *BUNNY* ON THE FOG.'], [39.6, 41.3, 'THEN I SHINED MY LIGHT *THROUGH GUS*...'],
    [41.4, 42.9, 'AND FOR THE *FIRST TIME EVER*...'], [43.0, 44.5, 'GUS HAD A *SHADOW*!'], [44.6, 46.5, 'THE SCAREDEST TWO KNEW *THE DARK* BEST.'], [46.6, 48.5, 'NEW RULE ONE: *BRING A LANTERN*.'],
    [48.6, 50.1, '*PICKLE* SLEEPS ON GUS NOW.'], [50.2, 52.1, 'AND GUS IS STILL SCARED OF *SOCKS*.'],
  ];
  const DURATION = 54.0;
  const SEGMENTS = [0, 1.2, 2.4, 4.2, 5.8, 7.6, 9.1, 10.6, 12.4, 14.2, 16.2, 18.0, 19.6, 21.4, 23.2, 24.8, 26.0, 27.8, 29.4, 31.0, 32.8, 34.4, 36.0, 37.8, 39.6, 41.4, 43.0, 44.6, 46.6, 48.6, 50.2, 52.2, 54.0];

  const KC = (i = 1.4, c = '#ffe2c8', up = 3, side = -2.5) => { const p = camera.position, l = E._look; const b = p.clone().sub(l).normalize(); const sd = V(0, 1, 0).cross(b).normalize(); const o = b.multiplyScalar(6).add(V(0, up, 0)).addScaledVector(sd, side); keyFrom(o.x, o.y, o.z, i, c); };
  const RIMT = (i = 2.0) => rim(V(0, 30, 70), V(0, 4, 0), i, '#ffc890');
  const RIMC = (i = 2.0, c = '#c8b8ff') => rim(V(0, 30, -60), V(0, 4, -100), i, c);
  const RIMW = (i = 2.4) => rim(V(0, 40, -150), V(2, 4, -86), i, '#ffe07a');
  // staging
  const GATE = V(0, 0, FZ + 1.2);
  const LP = V(-.4, 0, -120.6), KP = V(1.3, 0, -123.6); // lantern + Pickle behind the root
  const FROZ = [[GT, -4.2, 2.6, -98, .3, 'cup'], [GP, 3.6, 1.6, -100, -.25, 'hat'], [GM, -1.2, 2.6, -101, .05, 'letters'], [GB, 7.6, 3.8, -100, -.4, 'hat'], [GX[0], -8.0, 2.0, -99, .5, ''], [GX[1], 3.0, 6.4, -97, 0, ''], [GX[2], -6.2, 6.0, -95, .2, ''], [GX[3], 6.5, 1.4, -96, -.5, '']];
  // wake: 0 frozen .. 1 awake (per ghost staggered via o.wake(i)); face: override face for awake ghosts
  function frozen(t, o = {}) { FROZ.forEach(([g, x, y, z, ry, sh], i) => { const w = o.wake ? o.wake(i) : 0;
      const fz = { frozen: 1, shake: .035, arms: i % 3 === 0 ? 'out' : i % 3 === 1 ? 'up' : 'cover', show: sh ? [sh] : [], face: { eye: 'shock', mouth: i % 2 ? 'scream' : 'O', look: [0, -.6] } };
      const aw = { arms: o.arms ? o.arms(i) : (i % 2 ? 'up' : 'wave'), show: sh && sh !== 'letters' ? [sh] : [], face: o.face ? o.face(i) : { eye: 'happy', mouth: 'grin', blush: .4 } };
      ghost(g, t, x, y + (w > .5 ? .4 * Math.sin(t * 3 + i) : 0), z, (o.ry ? o.ry(i) : PI + ry), w > .5 ? aw : fz); });
    const dw = o.wake ? o.wake(1) : 0; dog(t, 2.0, 3.0, -99.5, (o.ry ? o.ry(1) : PI - .3), dw > .5 ? { paddle: 1, face: { eye: 'happy' }, mouth: 'tongue', s: .7, wag: 18 } : { frozen: 1, face: { eye: 'shock' }, mouth: 'o', s: .7 }); }
  const gusLit = (dy = 0) => { gusL.intensity = 1.2; gusL.position.copy(gFace(GUS)).add(V(0, dy, 0)); };

  function frame(t) {
    initLazy(); if (!sign1) { sign1 = signM.map; sign2 = mkSign2(); }
    for (const o of mine) o.visible = false; MODE = 'town'; FOGD = .008; EXP = 1.12; HEMI = .95; LAN = 60; gusL.intensity = 0; spot.intensity = 0;
    gusL.visible = true; WORLD.visible = HOUSES.visible = FOREST.visible = true; E.gold.intensity = 0; E.fx.intensity = 0; leash.visible = false;
    gusM.color.set('#d4e4f4'); gusM.emissive.set('#90ccf4'); setMap(signM, sign1); ROOT.visible = true; PAW.material.opacity = .92; PAW.renderOrder = 0; BUNNY.material.opacity = .9;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .6;
    const room = () => { MODE = 'room'; WORLD.visible = HOUSES.visible = FOREST.visible = false; ROOT.visible = false; ROOM.visible = true; roomL.intensity = 26; HEMI = .55; FOGD = .002; NL.forEach((m, i) => m.emissiveIntensity = 1.1 + Math.sin(t * 2 + i) * .1); };
    const forest = (d = .022) => { MODE = 'forest'; FOGD = d; HEMI = .62; EXP = 1.15; HOUSES.visible = true; };
    const FACEG = (f) => GIRLF(f);
    if (t < 1.2) { // H1 frame 0: we RUN at the camera screaming, the giant paw slams down behind us, cat eyes glaring
      const lt = t; forest(.02); cat2(1, 1); frozen(t); const z = -80.5 + lt * 2.2;
      stand(girl, 1.4, Math.abs(Math.sin(lt * 11)) * .25, z, -.1, { walk: lt * 14, walkAmp: 1.1, pitch: .12 }, { face: FACEG({ eye: 'shock', mouth: 'scream', look: [0, 0], sweat: 1 }), torch: true, arms: [[-2.5, 0, -.5], [-2.3, 0, .5]] });
      ghost(GUS, t, 4.4, 3.6 + Math.sin(lt * 9) * .2, z - .8, -.3, { arms: 'up', shake: .08, lean: .3, face: { eye: 'shock', mouth: 'scream', sweat: 1 } }); gusLit();
      PAW.visible = true; const pk = eIn(clamp(lt / 1.25)); PAW.position.set(2.4, mix(21, 12.5, pk), -91); PAW.scale.setScalar(1.05); PAW.lookAt(V(2, 3, z + 6)); PAW.rotation.z += PI + .35;
      cam(V(2.2, 3.1, z + 6.4), V(2.4, 7.6, z - 24), mix(66, 60, lt / 1.2)); KC(1.6, '#ffe6d0'); RIMW(2.8); puffs(t, .18, camera.position);
      E.gold.intensity = 40; E.gold.position.set(0, 40, -128); shk = .12 * (1 - lt / 1.4) + .04; bloomS = .7;
      extra = tag('RUN!', lin(-.2, .05, lt), .1, '#ffffff', 160, .5, -.08);
    } else if (t < 2.4) { // H2 flash-forward: the scaredest girl walks TOWARD the monster, flashlight up
      const lt = t - 1.2; forest(.02); cat2(1, 1); const z = -88 - lt * 1.2;
      stand(girl, .2, 0, z, PI, { walk: t * 4, walkAmp: .35, pitch: -.08 }, { face: FACEG({ eye: 'open', brow: .8, mouth: 'determined' }), torch: true, arms: [[-.15, 0, -.1], [-1.5, 0, .1]] }); torch(.7, .07);
      ghost(GUS, t, 1.9, 3.2, z + 1.6, PI + .2, { arms: 'cling', shake: .05, face: { eye: 'shock', mouth: 'chatter' } }); gusLit();
      cam(V(-1.4, 1.5, z + 10.5), V(0, 22, -138), 60); KC(.8, '#c8d0ff'); RIMW(3.0); puffs(t, .2, camera.position); E.gold.intensity = 40; E.gold.position.set(0, 40, -128);
      flash = .6 * Math.exp(-lt * 9); shk = .015; bloomS = .7; extra = tag('TOWARD IT?!', lin(.15, .3, lt), .1, '#ffe14a', 96, .5, -.03);
    } else if (t < 4.2) { // A1 recap: the frozen ghosts under the giant cat
      const lt = t - 2.4; forest(.022); frozen(t); cat2(1, 1);
      stand(girl, 1.8, 0, -84, PI - .15, { pitch: -.5 }, { face: FACEG({ eye: 'shock', mouth: 'o', look: [0, -1] }), torch: true, arms: [[-.15, 0, -.1], [-.3, 0, .1]] });
      ghost(GUS, t, 3.4, 2.4, -83.6, PI - .3, { arms: 'up', shake: .06, face: { eye: 'shock', mouth: 'O', look: [0, -1] } }); gusLit();
      cam(V(6.5 - lt * .5, 1.5, -70.5 + lt * .6), V(.5, 30, -136), 58); KC(.8, '#c8d0ff'); RIMW(3.0); puffs(t, .22); shk = .02; bloomS = .7; E.gold.intensity = 40; E.gold.position.set(0, 40, -128);
    } else if (t < 5.8) { // A2 its paw came down (from above, toward our screaming faces)
      const lt = t - 4.2; forest(.022); frozen(t); cat2(1, 1, { tilt: .05 });
      stand(girl, 1.8, 0, -84, PI - .15, { pitch: -.6 }, { face: FACEG({ eye: 'shock', mouth: 'scream', look: [0, -1], sweat: 1 }), torch: true, arms: [[-2.6, 0, -.4], [-2.4, 0, .4]] });
      ghost(GUS, t, 5.2, 3.4, -84.0, PI + .2, { arms: 'up', shake: .08, face: { eye: 'shock', mouth: 'scream', look: [0, -1] } }); gusLit();
      const F = facePos(girl); cam(V(F.x + 1.7, F.y - 2.0, F.z - 9.4), V(F.x + 1.7, F.y - .2, F.z), 54); keyFrom(1, 8, -4, mix(1.6, .5, lin(.4, 1.5, lt)), '#ffd860'); RIMW(2.6); puffs(t, .18, camera.position);
      PAW.visible = true; const pk = eIn(lin(0, 1.5, lt)); PAW.position.copy(camera.position).add(V(-.6, 6.2 - pk * 6.5, 5.5)); PAW.lookAt(camera.position); PAW.rotation.z += PI + .4; PAW.scale.setScalar(1 + pk * .4);
      shk = .03 + pk * .08; extra = tag('AAAAH!', lin(.05, .2, lt), .16, '#ffffff', 140, .5, -.06);
    } else if (t < 7.6) { // A3 ...and went right THROUGH us (side view: a flat paw slides through, they peek)
      const lt = t - 5.8; forest(.022); frozen(t); const k = eIO(lin(.0, 1.2, lt)), up = eIO(lin(1.3, 1.8, lt));
      const peek = lt > 1.0; stand(girl, 1.8, 0, -84, -PI / 2 + .25, { pitch: .05 }, { face: FACEG({ eye: peek ? (lt > 1.35 ? 'wide' : 'squeeze') : 'squeeze', mouth: peek ? 'o' : 'wavy', sweat: 1, look: [0, -.6] }), torch: true, arms: [[-2.0, 0, -.9], [-2.0, 0, .9]] });
      ghost(GUS, t, 4.0, 2.4, -84.4, -PI / 2 + .3, { arms: 'cover', shake: .04, face: { eye: peek ? (lt > 1.35 ? 'shock' : 'half') : 'closed', mouth: 'wavy', look: [0, .6] } }); gusLit();
      PAW.visible = true; PAW.position.set(.9, mix(15, 3.8, k) + up * 20, -84.2); PAW.rotation.set(0, -PI / 2, PI); PAW.scale.setScalar(.8); PAW.material.opacity = .7;
      cam(V(-10.5, 4.6, -84.0), V(3.0, 4.6, -84.6), 56); KC(1.3, '#d8e0ff'); RIMC(2.2); puffs(t, .14, camera.position);
      if (lt > 1.3) extra = tag('...HUH?', lin(1.3, 1.42, lt), .16, '#ffffff', 110, .5, -.04);
    } else if (t < 9.1) { // A4 it was flat (she pokes the paw-shadow on the ground: flat like paper)
      const lt = t - 7.6; forest(.022); PAW.material.opacity = .92;
      stand(girl, 1.8, 0, -84, PI - .2, { pitch: .25 }, { face: FACEG({ eye: 'open', brow: -.6, mouth: 'flat', look: [0, .9] }), torch: true, arms: [[-.15, 0, -.1], [-.7, 0, .1]] }); torch(.6, .04);
      ghost(GUS, t, 3.8, 3.0, -84.6, PI + .3, { arms: 'cling', shake: .03, face: { eye: 'wide', mouth: 'wavy', look: [0, .8] } }); gusLit();
      PAW.visible = true; PAW.position.set(1.6, .08, -89.2); PAW.rotation.set(-PI / 2, 0, .3 + Math.sin(lt * 3) * .05); PAW.scale.setScalar(.75); PAW.renderOrder = 3;
      cam(V(1.0, 8.2, -93.8), V(1.6, 2.2, -87), 50); KC(1.3, '#d8e0ff'); RIMW(2.0); pool(1.6, -88, 12, .35, new THREE.Color(.55, .55, .8)); puffs(t, .14, camera.position); extra = tag('FLAT?!', lin(.3, .42, lt), .15, '#ffe14a', 120, .68, .06);
    } else if (t < 10.6) { // A5 wait. I know this. (push-in, eyes narrow)
      const lt = t - 9.1; forest(.022); stand(girl, 1.8, 0, -84, PI - .15, { pitch: -.05 }, { face: FACEG({ eye: lt > .6 ? 'open' : 'wide', brow: lt > .6 ? 1 : -.4, mouth: lt > .6 ? 'determined' : 'o', look: [0, 0] }), torch: true, arms: [[-.15, 0, -.1], [-.5, 0, .1]] });
      fshot(girl, { dist: 3.6 - lt * .5, dy: -.3, look: -.4, fov: 40, yaw: -.25 }); keyFrom(1, 6, -3, 1.5, '#ffd8a0'); RIMW(2.4); puffs(t, .14, camera.position);
      if (lt > .6) extra = tag('!', lin(.6, .7, lt), .15, '#ffe14a', 170, .7, .1);
    } else if (t < 12.4) { // B1 flashback: I sleep with 12 night-lights
      const lt = t - 10.6; room(); stand(girl, RM.x, .55, RM.z - 3.6, 0, { sit: true }, { face: FACEG({ eye: 'happy', mouth: 'smile', blush: .4 }), arms: [[-.4, 0, .1], [-.4, 0, -.1]] });
      ghost(GUS, t, BEDF.x + .3, -.4, BEDF.z - .5, 0, { s: .62, arms: 'cling', face: { eye: 'open', mouth: 'smile' } });
      cam(V(RM.x + 3.4, 6.2, RM.z + 10.5 - lt * .4), V(RM.x + .2, 3.4, RM.z - 2), 52); KC(.9, '#ffd8e8'); rim(V(RM.x + 4, 10, RM.z - 4), V(RM.x, 1, RM.z + 2), 1.2, '#ffe08a'); bloomS = .6;
      extra = tag('x12', lin(.3, .42, lt), .14, '#ffe14a', 110, .72, .06); flash = .45 * Math.exp(-lt * 8);
    } else if (t < 14.2) { // B2 I make shadow puppets every night (a bunny on the wall, Gus loves it)
      const lt = t - 12.4; room(); const hop = Math.abs(Math.sin(lt * 5)) * .35;
      stand(girl, RM.x + 1.2, .55, RM.z - 2.6, -.35, { sit: true }, { face: FACEG({ eye: 'happy', mouth: 'grin', blush: .4 }), arms: [[-1.7, 0, .35], [-1.7, 0, -.35]] });
      ROOMBUN.visible = true; ROOMBUN.position.set(RM.x - 2.4, 5.2 + hop, RM.z - 4.95); ROOMBUN.scale.set(5.4, 5.4, 1);
      ghost(GUS, t, RM.x + 3.6, 3.2, RM.z - .6, -.9, { s: .62, arms: 'up', face: { eye: 'happy', mouth: 'grin', blush: 1 } });
      cam(V(RM.x + 4.2, 4.3, RM.z + 7.6), V(RM.x + .2, 5.4, RM.z - 3.5), 54); KC(.9, '#ffd8e8'); rim(V(RM.x + 4, 10, RM.z - 4), V(RM.x, 1, RM.z + 2), 1.2, '#ffe08a'); bloomS = .6;
      extra = tag('HOP HOP', lin(.5, .62, lt), .14, '#ffffff', 90, .32, -.06);
    } else if (t < 16.2) { // C1 that wasn't a cat. it was a SHADOW. (her beam on the fog wall)
      const lt = t - 14.2; forest(.022); frozen(t); cat2(1, 1); flash = .4 * Math.exp(-lt * 9);
      stand(girl, 3.0, 0, -86, PI + .28, { pitch: -.2 }, { face: FACEG({ eye: 'open', brow: 1, mouth: 'determined' }), torch: true, arms: [[-.15, 0, -.1], [-2.0, 0, .05]] }); torch(.8, .09);
      ghost(GUS, t, 5.0, 3.2, -85.2, PI + .5, { arms: 'cling', shake: .04, face: { eye: 'wide', mouth: 'wavy', look: [-.6, -.6] } }); gusLit();
      cam(V(6.8, 3.2, -76.5), V(0, 24, -138), 60); KC(1.1, '#ffe2c8'); RIMW(2.6); puffs(t, .2, camera.position); E.gold.intensity = 30; E.gold.position.set(0, 40, -128);
      extra = tag('SHADOW!', lin(1.1, 1.22, lt), .1, '#ffe14a', 120, .5, -.04);
    } else if (t < 18.0) { // C2 so the scaredest girl in town... (knees shaking, gulp, one step)
      const lt = t - 16.2; forest(.022); stand(girl, 1.6, 0, -86 - eOut(lin(1.0, 1.6, lt)) * .8, PI, { pitch: -.05, roll: Math.sin(t * 40) * .02 }, { face: FACEG({ eye: 'wide', mouth: lt > .8 ? 'gulp' : 'wavy', sweat: 1, look: [0, -.3] }), torch: true, arms: [[-.15, 0, -.1], [-.9, 0, .12]] }); torch(.6, 0);
      fshot(girl, { dist: 3.4, dy: -.4, look: -.45, fov: 40, yaw: .2 }); KC(1.3, '#ffe2c8'); RIMW(2.4); puffs(t, .14, camera.position); extra = tag('GULP', lin(.8, .92, lt), .15, '#ffffff', 100, .72, .06);
    } else if (t < 19.6) { // C3 walked toward the monster (tiny girl, giant shadow)
      const lt = t - 18.0; forest(.02); cat2(1, 1); frozen(t); const z = -90 - lt * 1.6;
      stand(girl, .2, 0, z, PI, { walk: t * 4, walkAmp: .35, pitch: -.08 }, { face: FACEG({ eye: 'open', brow: .8, mouth: 'determined' }), torch: true, arms: [[-.15, 0, -.1], [-1.5, 0, .1]] }); torch(.7, .07);
      ghost(GUS, t, 1.9, 3.2, z + 1.6, PI + .2, { arms: 'cling', shake: .05, face: { eye: 'shock', mouth: 'chatter' } }); gusLit();
      cam(V(-2.0, 1.2, z + 13 + lt * .5), V(0, 21, -138), 62); KC(.8, '#c8d0ff'); RIMW(3.0); puffs(t, .2, camera.position); E.gold.intensity = 40; E.gold.position.set(0, 40, -128); bloomS = .7;
    } else if (t < 21.4) { // C4 Gus came too. shaking. (holding her raincoat)
      const lt = t - 19.6; forest(.022); const z = -94 - lt * 1.4; stand(girl, .2, 0, z, PI, { walk: t * 4, walkAmp: .3 }, { torch: true, face: FACEG({ eye: 'open', mouth: 'determined' }), arms: [[-.15, 0, -.1], [-1.3, 0, .1]] }); torch(.6, .05);
      ghost(GUS, t, 1.0, 3.6, z + 1.9, .9, { arms: 'cling', shake: .06, lean: -.15, face: { eye: 'shock', mouth: 'chatter', sweat: 1, look: [.3, 0] } }); gusLit();
      cam(V(5.4, 4.8, z + 6.0), V(.8, 4.6, z + 1.4), 46); KC(1.0, '#d8e4ff'); RIMW(2.2); puffs(t, .14, camera.position); fireflies(t, V(0, 1, z - 6), 8, 6, .6);
      extra = tag('CLACK CLACK', lin(.4, .52, lt), .16, '#ffffff', 84, .5, -.04);
    } else if (t < 23.2) { // D1 behind a root, a lantern...
      const lt = t - 21.4; forest(.018); cat2(1, 1, { wall: .45 }); lantern(LP, 34);
      kitten(t, KP.x, 0, KP.z, 0, { s: .8, face: { eye: 'open', look: [0, -.2] } });
      cam(V(-.6 + lt * .3, 3.4 - lt * .3, -110.2), V(.6, .9, -121.5), 46); KC(.7, '#c8d0ff'); rim(V(-1, 3, -122), V(0, 1, -116), 2.2, '#ffb870'); puffs(t, .12, camera.position); bloomS = .65;
    } else if (t < 24.8) { // D2 and Pickle, the lost kitten (lantern-lit, huge eyes)
      const lt = t - 23.2; forest(.018); cat2(1, 1, { wall: .45 }); lantern(LP, 12, 1, .35);
      kitten(t, KP.x, 0, KP.z, .4, { s: .8, face: { eye: 'open', look: [0, -.3] }, mouth: 'w', hp: -.15 });
      cam(V(3.8, 2.3, -117.8), V(1.1, 1.3, -123.6), 40); keyFrom(-1, 1, 3, 1.2, '#ffc890'); rim(V(4, 6, -128), V(1.3, 1, -123.6), 1.6, '#a8b4ff'); bloomS = .6;
      extra = tag('LOST: "PICKLE"', lin(.3, .42, lt), .14, '#ffe14a', 84, .5, -.04);
    } else if (t < 26.0) { // D3 mew!
      const lt = t - 24.8; forest(.018); ROOT.visible = false; lantern(LP, 10, 1, .3);
      kitten(t, KP.x, 0, KP.z, .45, { s: .8, face: { eye: lt > .2 ? 'happy' : 'open', look: [0, -.3] }, mouth: lt > .15 && lt < .8 ? 'o' : 'w', hp: -.25 });
      KT.rotation.z = Math.sin(lt * 4) * .08; cam(V(2.9, 1.7, -120.2), V(1.2, 1.45, -123.6), 38); keyFrom(-1, 1, 3, 1.2, '#ffc890'); rim(V(4, 6, -128), V(1.3, 1, -123.6), 1.6, '#a8b4ff'); bloomS = .6;
      extra = hearts(lt, .5, .26);
    } else if (t < 27.8) { // D4 she licked Gus. he turned pink.
      const lt = t - 26.0; forest(.018); ROOT.visible = false; lantern(V(-4.2, 0, -125.5), 14, 1, .4); const lick = lt > .35 && lt < .75, pk = sm(.6, 1.0, lt);
      kitten(t, KP.x, 0, KP.z + 1.2, -1.2, { s: .8, face: { eye: lick ? 'closed' : 'happy' }, mouth: lick ? 'tongue' : 'w', hp: -.35 });
      gusM.color.lerpColors(_c.set('#d4e4f4'), new THREE.Color('#ffb8d4'), pk); gusM.emissive.lerpColors(new THREE.Color('#90ccf4'), new THREE.Color('#ff7ab0'), pk);
      ghost(GUS, t, KP.x - 2.6, 1.0, KP.z + 1.0, PI / 2 - .3, { lean: .35, arms: lt < .4 ? 'cling' : 'down', shake: lt > .4 && lt < .7 ? .05 : 0, frozen: lt > .4 ? 1 : 0, face: { eye: lt < .35 ? 'wide' : lt < .8 ? 'shock' : 'happy', mouth: lt < .8 ? 'wavy' : 'smile', blush: pk * 1.2 } }); gusLit();
      cam(V(KP.x - .6, 2.4, KP.z + 7.4), V(KP.x - 1.2, 1.9, KP.z + .9), 44); keyFrom(-1, 1, 3, 1.3, '#ffc890'); rim(V(4, 6, -128), V(1.3, 1, -123.6), 1.6, '#a8b4ff');
      extra = both(tag('LICK!', lin(.35, .47, lt), .14, '#ffffff', 110, .62, .06), lt > .9 ? hearts(lt, .4, .22) : null);
    } else if (t < 29.4) { // E1 I moved the lantern... (she lifts it high)
      const lt = t - 27.8; forest(.02); cat2(1, 1, { wall: .5 }); const up = eIO(lin(.2, 1.2, lt));
      stand(girl, -1.6, 0, -119.6, PI - .2, { pitch: -.05 }, { face: FACEG({ eye: 'open', brow: .7, mouth: 'determined', look: [.2, -.4] }), arms: [[-mix(.4, 2.6, up), 0, -.25], [-.3, 0, .1]] });
      lantern(handPos(girl, 'L').add(V(0, -2.0, 0)), 30, 1, .5); kitten(t, KP.x, 0, KP.z, -.3, { s: .8, face: { eye: 'open', look: [0, -1] } });
      cam(V(1.6, 2.6, -110.4), V(-.8, 4.6, -121), 48); KC(.8, '#c8d0ff'); rim(V(-1, 3, -126), V(-1.6, 3, -119), 1.8, '#ffb870'); E.gold.intensity = 22; E.gold.position.set(0, 40, -128);
    } else if (t < 31.0) { // E2 and the monster SHRANK (wide, ghosts' view)
      const lt = t - 29.4; forest(.022); frozen(t); const s = mix(1, .055, eIO(lin(.1, 1.45, lt)));
      cat2(s, s > .3 ? 1 : 0); stand(girl, -1.6, 0, -119.6, PI - .2, {}, { arms: [[-2.6, 0, -.25], [-.3, 0, .1]], face: FACEG({ eye: 'open', mouth: 'grin' }) }); lantern(handPos(girl, 'L').add(V(0, -2.0, 0)), 34);
      kitten(t, KP.x, 0, KP.z, 0, { s: .8 });
      if (s <= .3) { [-1, 1].forEach((sx, i) => fflyAt(i, CAT.localToWorld(V(sx * 6.6, 11.5, .5)), t, 1.4)); }
      cam(V(3.5, 3.0, -71 - lt * 1.2), V(0, mix(30, 12, eIO(lin(.1, 1.45, lt))), -136), 58); KC(.7, '#c8d0ff'); RIMW(2.4); puffs(t, .22); E.gold.intensity = 30 * s; E.gold.position.set(0, 40, -128); bloomS = .7;
      extra = tag('?!', lin(.9, 1.0, lt), .12, '#ffe14a', 150, .5, -.05);
    } else if (t < 32.8) { // E3 its eyes? two fireflies (they buzz away off the kitten-sized shadow)
      const lt = t - 31.0; forest(.02); cat2(.055, 0, { wall: .5 }); lantern(V(-1.2, 0, -118.6), 26); kitten(t, KP.x, 0, KP.z, -.2, { s: .8, face: { eye: 'open', look: [.6, -1] }, hp: -.5 });
      const base = CAT.localToWorld(V(0, 11.5, .5)); [-1, 1].forEach((sx, i) => { const k = eOut(lin(.1, 1.7, lt)); fflyAt(i, base.clone().add(V(sx * .35 + sx * k * .7 + Math.sin(t * 7 + i) * .15, k * 1.4 + Math.sin(t * 9 + i * 2) * .15, k * 2.5)), t, .55); });
      cam(V(.9, 3.6, -126.5), V(.5, 3.4, -136), 40); KC(.8, '#c8d0ff'); rim(V(-1, 3, -120), V(1, 2, -130), 1.8, '#ffb870'); bloomS = .6;
      extra = tag('BZZZ', lin(.5, .62, lt), .16, '#ffffff', 100, .66, .06);
    } else if (t < 34.4) { // F1 ghosts have no shadows (her long shadow; under Gus: nothing)
      const lt = t - 32.8; forest(.02); lantern(V(-1.0, 0, -114.4), 34);
      stand(girl, -1.0, 0, -111.0, .15, {}, { face: FACEG({ eye: 'open', mouth: 'smile', look: [.7, .4] }) }); groundSh(GIRLSH, -1.4, -106.1, 2.9, 9.0, PI, .7); pool(-.6, -108.5, 16, .45);
      ghost(GUS, t, 2.6, 2.4, -110.4, -.25, { arms: 'out', face: { eye: 'wide', mouth: 'o', look: [0, 1] } }); gusLit();
      cam(V(2.0, 6.6, -99.2), V(.6, 1.6, -108.4), 52); KC(.8, '#c8d0ff'); rim(V(-1, 3, -118), V(0, 1, -108), 2.0, '#ffb870');
      extra = tag('NO SHADOW?', lin(.5, .62, lt), .14, '#bfe8ff', 96, .5, -.04);
    } else if (t < 36.0) { // F2 so shadows scare them most (tea ghost still frozen, shaking)
      const lt = t - 34.4; forest(.024); frozen(t); cat2(.055, 0, { wall: .45 });
      gshot(GT, { dist: 5.8, dy: -.5, look: -.6, fov: 44, yaw: .2 }); KC(.9, '#d8e0ff'); rim(V(0, 6, -120), V(-4, 3, -98), 2.0, '#ffb870'); puffs(t, .18, camera.position); extra = shiver(lt);
    } else if (t < 37.8) { // F3 one by one, they woke up (letters drop, dog wags)
      const lt = t - 36.0; forest(.022); cat2(.055, 0, { wall: .4 }); lantern(V(-.4, 0, -112.5), 40);
      frozen(t, { wake: i => (lt - .1 - [0, 3, 1, 5, 2, 6, 4, 7][i] * .17) > 0 ? 1 : 0, face: i => ({ eye: i % 2 ? 'happy' : 'open', mouth: i % 2 ? 'grin' : 'smile', blush: .4 }), arms: i => i % 2 ? 'up' : 'wave' });
      LET.forEach((e, i) => { e.visible = lt > .7; const f = Math.max(0, lt - .7 - i * .05); e.position.set(-1.6 + i * .35, Math.max(.06, 2.4 - f * f * 8), -100.4 + i * .2); e.rotation.set(f * 3, i, f * 2); });
      cam(V(1.0, 4.6, -113.5), V(.2, 4.4, -98), 56); KC(1.0, '#ffd8b0'); rim(V(0, 30, -60), V(0, 4, -98), 1.6, '#c8b8ff'); fireflies(t, V(0, 2, -100), 12, 7, .6);
      if (lt > .7) extra = tag('THWAP!', lin(.95, 1.05, lt), .16, '#ffffff', 110, .32, -.06);
    } else if (t < 39.6) { // F4 I made a bunny on the fog (everybody laughs)
      const lt = t - 37.8; forest(.02); cat2(.055, 0, { wall: .6 }); const hop = Math.abs(Math.sin(lt * 4.5)) * 2.2;
      BUNNY.visible = true; BUNNY.position.set(-2, 15 + hop, -137); BUNNY.scale.set(26, 26, 1);
      stand(girl, 1.6, 0, -112, PI - .25, {}, { torch: false, arms: [[-2.3, 0, .3], [-2.3, 0, -.3]], face: FACEG({ eye: 'happy', mouth: 'grin' }) }); lantern(V(1.2, 0, -109.5), 36);
      frozen(t, { wake: () => 1, ry: i => PI + (i % 2 ? .6 : -.6), face: i => ({ eye: 'happy', mouth: 'grin', blush: .5 }), arms: i => i % 3 === 0 ? 'cover' : 'up' });
      ghost(GUS, t, 4.2, 3.0, -110.5, PI - .5, { arms: 'up', face: { eye: 'happy', mouth: 'grin', blush: .8 } });
      cam(V(-3.0, 11.0, -85.0), V(-1, 13.5, -137), 58); KC(.9, '#ffd8b0'); RIMW(2.0); puffs(t, .16, camera.position); bloomS = .65;
      extra = tag('HA HA HA!', lin(.5, .62, lt), .11, '#ffe14a', 110, .5, -.04);
    } else if (t < 41.4) { // G1 then I shined my light through Gus...
      const lt = t - 39.6; forest(.02); lantern(V(-3.6, 0, -106), 20);
      stand(girl, -1.6, 0, -109.0, 2.0, { pitch: .05 }, { torch: true, face: FACEG({ eye: 'open', mouth: 'smile' }), arms: [[-.15, 0, -.1], [-1.55, 0, .05]] }); torch(1.0, .12);
      ghost(GUS, t, 2.4, 2.4, -110.6, -1.2, { arms: 'out', face: { eye: 'wide', mouth: 'o', blush: .3 } }); gusL.intensity = mix(1.2, 4, lin(.3, 1.4, lt)); gusL.position.copy(gFace(GUS));
      cam(V(.8, 2.6, -101.8), V(.6, 3.3, -110), 50); KC(.8, '#d8e0ff'); rim(V(-6, 6, -108), V(2, 3, -110), 2.2, '#fff0c8'); bloomS = .7;
    } else if (t < 43.0) { // G2 and for the first time ever... (a faint shape appears on the ground)
      const lt = t - 41.4; forest(.02); stand(girl, -1.6, 0, -109.0, 2.0, {}, { torch: true, arms: [[-.15, 0, -.1], [-1.55, 0, .05]] }); torch(1.0, .1);
      ghost(GUS, t, 2.4, 2.4, -110.6, -1.2, { arms: 'out', face: { eye: 'wide', mouth: 'o', look: [0, 1] } }); gusLit();
      groundSh(GUSSH, 6.4, -111.6, 4.2, 4.8, -PI / 2 + .25, sm(.2, 1.4, lt) * .75); pool(5.6, -111.4, 13, .55, new THREE.Color(.9, .85, .65));
      cam(V(1.4, 7.2, -104.2), V(5.4, .6, -111.4), 50); KC(.8, '#d8e0ff'); rim(V(-6, 6, -108), V(4, 1, -111), 2.0, '#fff0c8'); extra = tag('...?', lin(.9, 1.0, lt), .14, '#ffffff', 110, .5, -.04);
    } else if (t < 44.6) { // G3 Gus had a SHADOW! (he waves, it waves)
      const lt = t - 43.0; forest(.02); stand(girl, -1.6, 0, -109.0, 2.0, {}, { torch: true, arms: [[-.15, 0, -.1], [-1.55, 0, .05]] }); torch(1.0, .1);
      const jump = Math.abs(Math.sin(lt * 6)) * .5; ghost(GUS, t, 2.4, 2.4 + jump, -110.6, -.4, { arms: 'up', face: { eye: 'happy', mouth: 'grin', blush: 1 } }); gusLit();
      groundSh(GUSSH, 6.2 + jump * .6, -111.4, 4.2, 4.8, -PI / 2 + .25, .75); pool(5.6, -111.4, 13, .55, new THREE.Color(.9, .85, .65));
      cam(V(-.2, 7.6, -101.8), V(4.0, 1.4, -110.8), 52); KC(1.2, '#ffe2c8'); rim(V(-6, 6, -108), V(4, 1, -111), 2.0, '#fff0c8'); bloomS = .65;
      extra = both(tag('MY SHADOW!!', lin(.1, .22, lt), .13, '#ffe14a', 104, .5, -.04), shiver(lt, 6));
    } else if (t < 46.6) { // H1 the scaredest two knew the dark best (fist bump, ghosts cheer, Pickle)
      const lt = t - 44.6; forest(.02); lantern(V(-.3, 0, -110.6), 30, 1, .4); const k = eOut(lin(.3, .7, lt));
      stand(girl, -1.4, 0, -112.2, 1.15, { pitch: .05 }, { face: FACEG({ eye: lt > .7 ? 'happy' : 'open', mouth: 'grin', blush: .5 }), arms: [[-.3, 0, -.1], [-1.4 * k - .2, 0, .5 * k]] });
      ghost(GUS, t, 2.2, 3.4, -113.0, -1.55, { arms: 'hold2', aL: [-1.4 * k, 0, .2], face: { eye: lt > .7 ? 'happy' : 'open', mouth: 'grin', blush: 1 } }); gusLit();
      kitten(t, .4, 0, -109.4, .3, { s: .7, face: { eye: 'happy' } });
      [GT, GP, GM, GX[0], GX[1], GX[3]].forEach((g, i) => ghost(g, t, -6 + i * 2.5, 2.6 + (i % 2) * 1.6 + Math.sin(t * 4 + i) * .3, -121 - (i % 2) * 2, (i - 2.5) * .12, { arms: 'up', show: [['bow', 'hat', 'cap', 'bowtie', 'beanie', 'scarf'][i]], face: { eye: 'happy', mouth: 'grin', blush: .4 } }));
      cam(V(.4, 3.8, -103.6), V(.4, 3.8, -113), 54); KC(1.1, '#ffd8b0'); rim(V(0, 8, -125), V(0, 3, -112), 2.2, '#ffb870'); bloomS = .65;
      if (lt > .7) extra = tag('BUMP!', lin(.7, .82, lt), .14, '#ffffff', 110, .5, -.05);
    } else if (t < 48.6) { // H2 new rule one: bring a lantern (repainted sign, lanterns on the fence)
      const lt = t - 46.6; FOGD = .011; setMap(signM, sign2); LAN = 40;
      [[4.6, -16.1], [11.4, -16.1], [13.6, -17.4], [-4.2, -17.4], [16.4, -17.4], [1.6, -14.2]].forEach(([x, z], i) => { const d = DECO[i]; d.visible = true; d.position.set(x, i === 5 ? 0 : 4.9, z); d.scale.setScalar(.8); d.userData.gl.material.opacity = 1; });
      ghost(GUS, t, 4.0, 3.4, FZ + 3.2, -.3, { arms: 'hold', show: ['torch', 'scarf'], face: { eye: 'happy', mouth: 'grin', blush: .5 } }); gusLit();
      kitten(t, 3.8, 0, FZ + 3.0, .4, { s: .7, face: { eye: 'happy' } });
      cam(V(6.4, 4.6, FZ + 15.5 - lt * .6), V(7.4, 4.5, FZ + 1.4), 52); KC(1.3, '#ffe2c8'); RIMT(2.0); setMoon(V(120, 260, -640), 150); puffs(t, .12); fireflies(t, V(6, 2, FZ - 6), 10, 6, .8);
      BUNNY.visible = true; BUNNY.position.set(14, 10 + Math.abs(Math.sin(lt * 4)), -60); BUNNY.scale.set(14, 14, 1); BUNNY.material.opacity = .55;
      extra = tag('NEW!', lin(.4, .52, lt), .14, '#7dff8a', 110, .26, -.08);
    } else if (t < 50.2) { // I1 Pickle sleeps on Gus now
      const lt = t - 48.6; room(); BUNNY.material.opacity = .9;
      ghost(GUS, t, BEDF.x + .3, 0.2, BEDF.z + 1.3, 0, { arms: 'cling', face: { eye: 'happy', mouth: 'smile', blush: .5 } });
      kitten(t, BEDF.x + .3, 3.05 + Math.sin(t * 2.1 + 1.1) * .16, BEDF.z + 1.15, .3, { s: .5, face: { eye: 'closed' }, mouth: 'w', hp: .3 });
      stand(girl, RM.x, .55, RM.z - 3.6, 0, { sit: true, pitch: .3 }, { face: FACEG({ eye: 'happy', mouth: 'smile', look: [0, .8] }), arms: [[-.4, 0, .1], [-.4, 0, -.1]] });
      cam(V(RM.x + 1.2, 2.6, RM.z + 8.6 - lt * .3), V(RM.x + .4, 2.6, RM.z + 2.4), 46); KC(1.0, '#ffd8e8'); rim(V(RM.x + 4, 10, RM.z - 4), V(RM.x, 1, RM.z + 2), 1.4, '#ffe08a'); bloomS = .55;
      extra = zzz(lt, .64, .2);
    } else if (t < 52.2) { // I2 and Gus is still scared of socks (sock drops, frozen stiff)
      const lt = t - 50.2; room(); const hit = lt > .45;
      ghost(GUS, t, BEDF.x + .3, 0.2 + (hit ? .5 : 0), BEDF.z + 1.3, 0, { arms: hit ? 'up' : 'cling', frozen: hit ? 1 : 0, shake: hit ? .03 : 0, face: { eye: hit ? 'shock' : 'closed', mouth: hit ? 'flat' : 'smile', sweat: hit ? 1 : 0 } });
      kitten(t, BEDF.x + .3, 3.05 + (hit ? .5 : 0), BEDF.z + 1.15, .3, { s: .5, face: { eye: lt > 1.2 ? 'open' : 'closed', look: [-.6, .4] }, mouth: 'w', hp: .3 });
      SOCK.visible = true; SOCK.position.set(BEDF.x - .5, Math.max(3.5, 8 - eIn(lin(0, .45, lt)) * 5) + (hit ? .5 : 0), BEDF.z + 1.6); SOCK.rotation.set(.3, 0, hit ? 1.4 : lt * 4);
      cam(V(RM.x + 1.0, 2.4, RM.z + 8.0), V(RM.x + .1, 2.4, RM.z + 2.4), 46); KC(1.0, '#ffd8e8'); rim(V(RM.x + 4, 10, RM.z - 4), V(RM.x, 1, RM.z + 2), 1.4, '#ffe08a'); bloomS = .55;
      if (hit) extra = both(tag('EEK!', lin(.45, .57, lt), .16, '#ffffff', 130, .3, -.08), shiver(lt, 5)); shk = hit && lt < .7 ? .04 : 0;
    } else { // I3 THE END: the woods' edge, lanterns, a bunny on the fog
      const lt = t - 52.2; FOGD = .011; LAN = 40; setMap(signM, sign2);
      [[4.6, -16.1], [11.4, -16.1], [13.6, -17.4], [-4.2, -17.4], [16.4, -17.4], [-10, -17.4], [-16, -17.4]].forEach(([x, z], i) => { const d = DECO[i]; d.visible = true; d.position.set(x, 4.9, z); d.scale.setScalar(.8); });
      BUNNY.visible = true; BUNNY.position.set(-6, 14 + Math.abs(Math.sin(lt * 4)) * 1.5, -64); BUNNY.scale.set(20, 20, 1); BUNNY.material.opacity = .6;
      ghost(GUS, t, -1.6, 3.2 + Math.sin(t * 2) * .2, FZ + 4, PI, { arms: 'wave', show: ['scarf'], face: { eye: 'happy', mouth: 'grin' } }); stand(girl, 1.4, 0, FZ + 4.6, PI, {}, { torch: true, arms: [[-.15, 0, -.1], [-1.9, 0, .1]] }); torch(.6, .06);
      cam(V(1.5, 5.2 + lt * .6, 6.5 - lt * 1.2), V(0, 11, -60), 54); setMoon(V(30, 230, -640), 210); KC(.9); rim(V(-20, 60, -200), V(0, 4, -60), 2.0, '#a8b4ff'); puffs(t, .16); fireflies(t, V(0, 2, -30), 18, 8, .9); bloomS = .65;
      extra = tag('THE END', lin(.2, .4, lt), .22, '#ffe14a', 130, .5, -.04); fade = sm(1.3, 1.8, lt);
    }
    return { env: 0, post, flash, fade, extra, shk, bloomS };
  }
  // small props used above
  const LET = []; for (let i = 0; i < 5; i++) { const e = reg(box(.9, .6, .05, mat(i % 2 ? '#ffe8c0' : '#ffffff', { roughness: .9 }))); LET.push(e); }
  return { CAPS, DURATION, SEGMENTS, frame };
}
