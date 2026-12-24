// Story: In This Town, Your Reflection Lives One Day Ahead (Part 1 of 3)
// Rule: every mirror shows TOMORROW. Every morning the whole town checks tomorrow (Dad sees rain -> two umbrellas indoors,
// Grandma's reflection is already at the beach). Mango the parrot talks one day ahead too ("Happy birthday!" ...it's tomorrow).
// Every morning tomorrow-me gives a thumbs up. Until this morning: no reflection. Then she runs in, terrified, fogs the glass
// and writes HIDE. Mango: "Too late." At the town's giant mirror the reflection shows tomorrow's plaza EMPTY, except tomorrow-me,
// screaming at the glass. Behind her, tomorrow's sky opens its eyes. We turn around: nothing. It wasn't here... yet.
// Mirrors are real reflections (three Reflector); the mirror pass swaps actors: MIR.only objects exist only in tomorrow, MIR.hide ones are gone.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, rng, mergeGeometries,
    scene, skyM, hemi, renderer, lanterns, plaza, crowd, makeAvatar, poseAvatar, blob, canvas, glowSprite, moon, moonCore, moonL, sunGlow } = E;
  const PI = Math.PI;
  const mine = [];
  const reg = (o, par = scene) => { par.add(o); mine.push(o); return o; };
  const RG = (w, h, d, r = .2) => new RoundedBoxGeometry(w, h, d, 2, Math.max(.01, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)));
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(RG(w, h, d, r), m); o.position.set(x, y, z); return o; };
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const _q = new THREE.Quaternion(), _m = new THREE.Matrix4();
  const cache = {};
  const planeM = () => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .8 });
  const setMap = (m, tx) => { if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } };
  const talk = (t, on, a = 'open', b = 'o', hz = 8) => on ? ((Math.sin(t * hz * 2) > -.1) ? a : b) : null;

  // ================= mirrors (real reflections; the mirror pass shows tomorrow) =================
  const MIR = { only: [], hide: [] };
  const onlyM = (...os) => { for (const o of os) { o.visible = false; MIR.only.push(o); } };
  const hideM = (...os) => { for (const o of os) MIR.hide.push(o); };
  const MSH = { name: 'TomorrowMirror',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, tint: { value: new THREE.Color(1, 1, 1) }, fogC: { value: new THREE.Color(0, 0, 0) }, fogK: { value: 0 } },
    vertexShader: Reflector.ReflectorShader.vertexShader,
    fragmentShader: `uniform vec3 color;
uniform vec3 tint;
uniform vec3 fogC;
uniform float fogK;
uniform sampler2D tDiffuse;
varying vec4 vUv;
#include <logdepthbuf_pars_fragment>
void main() {
#include <logdepthbuf_fragment>
  vec4 base = texture2DProj( tDiffuse, vUv );
  gl_FragColor = vec4( mix( base.rgb * tint, fogC, fogK ), 1.0 );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` };
  function mkMirror(w, h, sc = .5) {
    const m = new Reflector(new THREE.PlaneGeometry(w, h), { textureWidth: Math.round(W * sc), textureHeight: Math.round(H * sc), clipBias: .002, multisample: 0, shader: MSH });
    const orig = m.onBeforeRender;
    m.onBeforeRender = function (r, s, c, ...rest) { const saved = [];
      for (const o of MIR.hide) { saved.push([o, o.visible]); o.visible = false; }
      for (const o of MIR.only) { saved.push([o, o.visible]); o.visible = true; }
      orig.call(m, r, s, c, ...rest); for (let i = saved.length - 1; i >= 0; i--) saved[i][0].visible = saved[i][1]; };
    return m; }
  const sheenTex = (() => { const c = canvas(256, 512), g = c.getContext('2d'); g.clearRect(0, 0, 256, 512); g.save(); g.translate(128, 256); g.rotate(-.5);
    for (const [x, w, a] of [[-90, 46, .10], [-30, 18, .08], [60, 70, .05]]) { const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(235,245,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - w / 2, -400, w, 800); }
    g.restore(); return T(c); })();
  const sheen = (w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sheenTex, transparent: true, depthWrite: false }));

  // ================= the bedroom (far from the plaza, fully enclosed) =================
  const RX = 400; const R = (x, y, z) => V(RX + x, y, z);
  const ROOM = reg(new THREE.Group()); ROOM.position.set(RX, 0, 0);
  const ROOMW = new THREE.Group(); ROOM.add(ROOMW); // everything that is not the mirror wall (hidden in tomorrow's beach)
  const wallpaper = (() => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#f3c9b8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f8ddd0'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 256); g.fillStyle = '#ffffff';
    for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.beginPath(); g.arc(x + 23 + ((y / 64) % 2) * 32, y + 30, 5, 0, 7); g.fill(); } const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); return t; })();
  const planks = (() => { const c = canvas(256, 256), g = c.getContext('2d'), r = rng(4); for (let i = 0; i < 8; i++) { const v = 150 + r() * 30; g.fillStyle = `rgb(${v},${v * .7 | 0},${v * .46 | 0})`; g.fillRect(0, i * 32, 256, 31); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, i * 32 + 30, 256, 2); g.fillRect(r() * 256, i * 32, 2, 32); } const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; })();
  const wpM = new THREE.MeshStandardMaterial({ map: wallpaper, roughness: .95 }), flM = new THREE.MeshStandardMaterial({ map: planks, roughness: .85 });
  const wood = mat('#8a5a32', { roughness: .85 }), white = mat('#f6f2ea', { roughness: .9 });
  const pl = (w, h, m, x, y, z, ry, rx = 0, par = ROOMW) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0, 'YXZ'); par.add(p); return p; };
  // mirror wall (z = 0), floor, ceiling, side walls, front wall (z = 16)
  const MWALL = new THREE.Group(); ROOM.add(MWALL);
  pl(16, 10, wpM, 0, 5, -.02, 0, 0, MWALL);
  pl(16, 16.2, flM, 0, .01, 8, 0, -PI / 2); pl(16, 16.2, mat('#fbf3ea', { roughness: 1 }), 0, 10, 8, 0, PI / 2);
  pl(16.2, 10, wpM, -8, 5, 8, PI / 2); pl(16.2, 10, wpM, 8, 5, 8, -PI / 2); pl(16, 10, wpM, 0, 5, 16, PI);
  ROOMW.add(box(16, .5, .3, white, 0, .25, 15.85)); for (const x of [-7.85, 7.85]) ROOMW.add(box(.3, .5, 16, white, x, .25, 8));
  // front wall: window with daylight, door, shelf, posters, string lights (all seen in the mirror)
  const skyWin = new THREE.MeshStandardMaterial({ color: '#bfe6ff', emissive: '#9fd8ff', emissiveIntensity: .55, roughness: .5 });
  ROOMW.add(box(4.6, 3.8, .1, skyWin, -3.6, 6.0, 15.95)); ROOMW.add(box(5.2, .35, .5, white, -3.6, 4.0, 15.75)); ROOMW.add(box(5.2, .3, .3, white, -3.6, 8.0, 15.85));
  for (const x of [-5.9, -1.3]) ROOMW.add(box(.3, 4.2, .3, white, x, 6.0, 15.85)); ROOMW.add(box(.18, 3.8, .2, white, -3.6, 6.0, 15.88)); ROOMW.add(box(4.6, .18, .2, white, -3.6, 6.0, 15.88));
  for (const s of [-1, 1]) ROOMW.add(box(1.4, 4.6, .3, mat('#ff8fa3', { roughness: .95 }), -3.6 + s * 3.1, 6.1, 15.7));
  ROOMW.add(box(3.4, 6.6, .3, mat('#7fb8e8', { roughness: .8 }), 4.2, 3.3, 15.85)); ROOMW.add(box(.35, .35, .3, mat('#ffd23e'), 3.0, 3.3, 15.6));
  const posterM = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ roughness: .9 }));
  [[1.0, 7.4, 2.0, 2.6, 15.9, PI], [-7.9, 6.6, 2.4, 1.8, 5.0, PI / 2], [7.9, 6.8, 2.0, 2.6, 6.0, -PI / 2]].forEach(([x, y, w, h, z, ry], i) => { const p = pl(w, h, posterM[i], x, y, z, ry); p.position.set(x, y, z); });
  const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, .9, .55), toneMapped: false });
  for (let i = 0; i < 22; i++) { const x = -7.2 + i * .68; ROOMW.add(box(.22, .3, .22, bulbM, x, 9.2 - Math.sin((i % 7) / 7 * PI) * .5, 15.6)); }
  // bed along the right wall, desk on the left, rug
  { const quilt = (() => { const c = canvas(256, 256), g = c.getContext('2d'); const cols = ['#ff9fb2', '#ffe08a', '#9fd6ff', '#b9f0c0']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = cols[(x + y) % 4]; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 4; g.setLineDash([8, 6]); g.strokeRect(x * 64 + 5, y * 64 + 5, 54, 54); } return new THREE.MeshStandardMaterial({ map: T(c), roughness: .95 }); })();
    ROOMW.add(RB(4, 1.0, 7, wood, 5.6, .5, 11.5, .12)); ROOMW.add(RB(3.8, .8, 6.8, white, 5.6, 1.4, 11.5, .25)); ROOMW.add(RB(4, 3.4, .5, wood, 5.6, 1.7, 15.2, .15));
    ROOMW.add(RB(3.9, 1.1, 4.6, quilt, 5.6, 1.75, 10.8, .3)); ROOMW.add(RB(2.6, .8, 1.3, white, 5.6, 2.1, 14.2, .35));
    ROOMW.add(RB(4.2, .4, 2.4, wood, -5.6, 3.2, 9, .08)); for (const [x, z] of [[-7.4, 8], [-3.8, 8], [-7.4, 10], [-3.8, 10]]) ROOMW.add(box(.3, 3.0, .3, wood, x, 1.5, z));
    ROOMW.add(RB(.9, 1.3, .9, mat('#5bb8a8'), -6.2, 4.05, 9, .15)); ROOMW.add(RB(1.6, .3, 1.2, mat('#ff6a5a'), -4.8, 3.55, 9.2, .06));
    const rug = new THREE.Mesh(new THREE.CircleGeometry(3.2, 28), mat('#8fd0c4', { roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(0, .03, 6.5); ROOMW.add(rug); }
  const roomL = new THREE.PointLight('#ffd6b0', 0, 40, 1.4); roomL.position.set(0, 8.8, 8); ROOM.add(roomL);
  const roomL2 = new THREE.PointLight('#cfe6ff', 0, 30, 1.6); roomL2.position.set(-3, 6, 14); ROOM.add(roomL2);
  // the bedroom mirror: tall, wooden frame with a little star on top
  const RMW = 5.2, RMH = 8.2, RMY = 4.9;
  const RM = mkMirror(RMW, RMH, .5); RM.position.set(0, RMY, .05); MWALL.add(RM);
  { const fr = mat('#c98a4a', { roughness: .7 }), dk = mat('#7a4a22', { roughness: .8 });
    MWALL.add(RB(RMW + 1.0, .6, .5, fr, 0, RMY + RMH / 2 + .25, .2, .15)); MWALL.add(RB(RMW + 1.0, .6, .5, fr, 0, RMY - RMH / 2 - .25, .2, .15));
    for (const s of [-1, 1]) MWALL.add(RB(.55, RMH + 1.1, .5, fr, s * (RMW / 2 + .25), RMY, .2, .15));
    MWALL.add(RB(RMW + 1.6, .35, 1.0, dk, 0, RMY - RMH / 2 - .65, .4, .1));
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, r = i % 2 ? .38 : .85; const p = [Math.sin(a) * r, Math.cos(a) * r]; i ? s.lineTo(...p) : s.moveTo(...p); } s.closePath();
    const st = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .25, bevelEnabled: false }), mat('#ffd23e', { roughness: .5 })); st.position.set(0, RMY + RMH / 2 + .95, .1); MWALL.add(st); }
  const RSH = sheen(RMW, RMH); RSH.position.set(0, RMY, .08); MWALL.add(RSH);
  // fog patch on the glass (the reflection breathes on her side and writes HIDE backwards, so we can read it)
  const fogM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 1 });
  const FOG = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.0), fogM); FOG.position.set(0, 5.3, .1); MWALL.add(FOG);
  const fogTex = (k, wr) => { const key = 'f' + Math.round(k * 12) + '_' + Math.round(wr * 24); if (cache[key]) return cache[key]; const c = canvas(384, 256), g = c.getContext('2d');
    const gr = g.createRadialGradient(192, 128, 10, 192, 128, 180 * Math.max(.05, k)); gr.addColorStop(0, 'rgba(236,244,255,.62)'); gr.addColorStop(.7, 'rgba(226,238,252,.42)'); gr.addColorStop(1, 'rgba(226,238,252,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 384, 256);
    if (wr > 0) { g.save(); g.beginPath(); g.rect(0, 0, 50 + 290 * wr, 256); g.clip(); g.globalCompositeOperation = 'destination-out'; g.font = 'bold 120px Pop'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.fillStyle = 'rgba(0,0,0,.92)'; g.fillText('HIDE', 192, 132); g.restore(); g.save(); g.beginPath(); g.rect(0, 0, 50 + 290 * wr, 256); g.clip(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.font = 'bold 120px Pop'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('HIDE', 192, 132);
      g.fillStyle = 'rgba(200,225,255,.5)'; for (const x of [112, 168, 222, 270]) if (x < 50 + 290 * wr) g.fillRect(x, 170, 5, 20 + (x % 3) * 9); g.restore(); }
    return cache[key] = T(c); };
  // Mango's perch beside the mirror
  const PERCH = new THREE.Group(); ROOMW.add(PERCH); PERCH.position.set(4.1, 0, 2.2);
  PERCH.add(box(1.6, .25, 1.6, wood, 0, .12, 0)); PERCH.add(box(.25, 5.4, .25, wood, 0, 2.8, 0)); PERCH.add(box(2.2, .25, .25, wood, 0, 5.5, 0));
  PERCH.add(RB(.7, .35, .7, mat('#ffd23e'), .95, 5.75, 0, .1));

  // ================= tomorrow's beach (only in Grandma's mirror) =================
  const BEACH = reg(new THREE.Group()); BEACH.position.set(RX, 0, 0);
  { const c = canvas(1024, 512), g = c.getContext('2d'); let gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#3aa0f0'); gr.addColorStop(1, '#bfe8ff'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 300);
    g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(760, 110, 56, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,220,.35)'; g.beginPath(); g.arc(760, 110, 90, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; for (const [x, y, s] of [[180, 90, 1], [420, 60, .8], [920, 170, .7]]) { for (const [dx, dy, r] of [[0, 0, 30], [32, -10, 36], [66, 2, 28], [34, 12, 30]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } }
    gr = g.createLinearGradient(0, 300, 0, 380); gr.addColorStop(0, '#1f8fd8'); gr.addColorStop(1, '#5fd0e8'); g.fillStyle = gr; g.fillRect(0, 300, 1024, 80);
    g.fillStyle = '#ffffff'; for (let i = 0; i < 18; i++) g.fillRect(i * 60 + (i % 3) * 13, 372 + (i % 2) * 4, 34, 5);
    g.fillStyle = '#f6dba0'; g.fillRect(0, 380, 1024, 132);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshBasicMaterial({ map: T(c), fog: false })); p.position.set(0, 14, 34); p.rotation.y = PI; BEACH.add(p);
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), mat('#f3d79a', { roughness: 1 })); sand.rotation.x = -PI / 2; sand.position.set(0, .02, 18); BEACH.add(sand);
    // striped beach umbrella + towel + bucket
    const U = new THREE.Group(); U.position.set(-3.6, 0, 7.5); BEACH.add(U); U.add(box(.2, 7, .2, white, 0, 3.5, 0));
    const um = (() => { const c2 = canvas(256, 64), g2 = c2.getContext('2d'); for (let i = 0; i < 8; i++) { g2.fillStyle = i % 2 ? '#ffffff' : '#ff4a5a'; g2.fillRect(i * 32, 0, 32, 64); } return new THREE.MeshStandardMaterial({ map: T(c2), side: THREE.DoubleSide, roughness: .8 }); })();
    const can = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.4, 8, 1, true), um); can.position.y = 7.2; U.add(can); U.rotation.z = .15;
    BEACH.add(RB(2.4, .08, 4.2, mat('#5fb8ff'), 3.2, .06, 6.2, .02)); BEACH.add(RB(.8, .8, .8, mat('#ffd23e'), 1.8, .4, 3.0, .15));
    const bl = new THREE.PointLight('#fff2d8', 30, 40, 1.2); bl.position.set(0, 9, 12); BEACH.add(bl); }

  // ================= town square: the giant Tomorrow Mirror =================
  const GZ = -26, GMW = 16, GMH = 24, GMY = 14;
  const GM = reg(new THREE.Group()); GM.position.set(0, 0, GZ);
  const BM = mkMirror(GMW, GMH, .5); BM.position.set(0, GMY, .05); GM.add(BM);
  { const gold = mat('#d9a93a', { roughness: .45 }), dg = mat('#9a6e1e', { roughness: .6 }), st = mat('#8a8490', { roughness: .95 });
    GM.add(RB(GMW + 2.4, 1.4, 1.4, gold, 0, GMY + GMH / 2 + .7, .3, .3)); GM.add(RB(GMW + 2.4, 1.4, 1.4, gold, 0, GMY - GMH / 2 - .7, .3, .3));
    for (const s of [-1, 1]) { GM.add(RB(1.4, GMH + 2.8, 1.4, gold, s * (GMW / 2 + .7), GMY, .3, .3)); GM.add(RB(2.6, 2.0, 2.6, dg, s * (GMW / 2 + .7), 1.0, .3, .3));
      for (let i = 0; i < 5; i++) GM.add(RB(.5, .5, .4, dg, s * (GMW / 2 + .7), 4 + i * 5, 1.05, .1)); }
    GM.add(RB(GMW + 4, 1.0, 4, st, 0, .5, .8, .2));
    // crest: a sun with a clock face
    const sunM = new THREE.MeshStandardMaterial({ color: '#ffd36a', emissive: '#ffb21a', emissiveIntensity: .35, roughness: .4 });
    const cr = new THREE.Group(); cr.position.set(0, GMY + GMH / 2 + 3.4, .4); GM.add(cr); cr.add(new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, .8, 24), sunM)); cr.children[0].rotation.x = PI / 2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const r = RB(.7, 1.6, .5, gold, Math.sin(a) * 3.4, Math.cos(a) * 3.4, 0, .15); r.rotation.z = -a; cr.add(r); }
    cr.add(box(.25, 1.8, .2, mat('#3a2a14'), 0, .7, .45)); const h2 = box(.25, 1.3, .2, mat('#3a2a14'), .45, .2, .47); h2.rotation.z = -1.2; cr.add(h2);
    const GSH = sheen(GMW, GMH); GSH.position.set(0, GMY, .09); GM.add(GSH); }

  // ================= tomorrow's sky: dark veil + two giant eyes (only in the mirror) =================
  const VEIL = reg(new THREE.Mesh(new THREE.PlaneGeometry(1400, 700), new THREE.MeshBasicMaterial({ color: '#1a0c2e', transparent: true, opacity: .8, fog: false, depthWrite: false })));
  VEIL.position.set(0, 120, 420); VEIL.rotation.y = PI;
  const EYES = reg(new THREE.Group()); EYES.position.set(0, 78, 150); EYES.rotation.y = PI;
  const eyeMs = [0, 1].map(() => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, color: new THREE.Color(1.05, 1.0, .98) }));
  eyeMs.forEach((m, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(44, 22), m); p.position.set((i ? 1 : -1) * 26, 0, 0); p.rotation.z = (i ? 1 : -1) * -.1; EYES.add(p); });
  const EGLOW = glowSprite(new THREE.Color(1.0, .55, .15), 110); EGLOW.position.set(0, 0, 8); EYES.add(EGLOW);
  const bigEye = (open, lx, ly, side) => { const key = 'E' + Math.round(open * 16) + '_' + Math.round(lx * 4) + '_' + Math.round(ly * 4) + side; if (cache[key]) return cache[key]; const c = canvas(512, 256), g = c.getContext('2d');
    const alm = () => { g.beginPath(); g.moveTo(12, 128 + side * 8); g.quadraticCurveTo(256, -70, 500, 128 - side * 8); g.quadraticCurveTo(256, 326, 12, 128 + side * 8); g.closePath(); };
    const h = 118 * open; g.save(); alm(); g.clip(); g.beginPath(); g.rect(0, 128 - h, 512, h * 2); g.clip();
    const sg = g.createRadialGradient(256, 128, 20, 256, 128, 260); sg.addColorStop(0, '#fff8e0'); sg.addColorStop(1, '#e8c890'); g.fillStyle = sg; g.fillRect(0, 0, 512, 256);
    const ix = 256 + lx * 90, iy = 128 + ly * 40; const ig = g.createRadialGradient(ix, iy, 10, ix, iy, 92); ig.addColorStop(0, '#fff2a0'); ig.addColorStop(.45, '#ffc21a'); ig.addColorStop(1, '#d0520a');
    g.fillStyle = ig; g.beginPath(); g.arc(ix, iy, 92, 0, 7); g.fill(); g.fillStyle = '#12060a'; g.beginPath(); g.ellipse(ix, iy, 20, 74, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(ix - 34, iy - 34, 16, 0, 7); g.fill(); g.restore();
    g.save(); alm(); g.clip(); g.fillStyle = '#2a1238'; g.fillRect(0, 0, 512, 128 - h); g.fillRect(0, 128 + h, 512, 256); g.restore();
    g.strokeStyle = '#0c0414'; g.lineWidth = 12; alm(); g.stroke(); if (open > .05) { g.lineWidth = 8; g.beginPath(); g.moveTo(40, 128 - h * .9); g.quadraticCurveTo(256, 128 - h * 1.7, 470, 128 - h * .9); g.stroke(); }
    return cache[key] = T(c); };
  function eyes(open, lx = 0, ly = 0, glow = 1) { setMap(eyeMs[0], bigEye(clamp(open), lx, ly, -1)); setMap(eyeMs[1], bigEye(clamp(open), lx, ly, 1)); EGLOW.material.opacity = .3 * glow * clamp(open * 1.5); onlyM(EYES); }

  // rain streaks (only in the mirror: tomorrow it rains)
  const NRN = 420, RAIN = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(.05, 1.2, .05), new THREE.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: .55, depthWrite: false }), NRN));
  const rainSeed = (() => { const r = rng(17); return Array.from({ length: NRN }, () => [r(), r(), r(), r()]); })();
  function rain(t, c, sx, sy, sz) { RAIN.position.set(0, 0, 0); rainSeed.forEach((s, i) => { const y = ((s[1] - t * (1.6 + s[3] * .6)) % 1 + 1) % 1; _m.makeTranslation(c.x + (s[0] - .5) * sx, c.y + y * sy, c.z + (s[2] - .5) * sz); RAIN.setMatrixAt(i, _m); }); RAIN.instanceMatrix.needsUpdate = true; onlyM(RAIN); }
  // leaves / dust blowing in tomorrow's empty square
  const NL = 60, LEAF = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .08, .35), mat('#c9883a', { roughness: .9 }), NL));
  function leaves(t) { const r = rng(5); for (let i = 0; i < NL; i++) { const a = r(), b = r(), c = r(); const k = ((t * .18 + a) % 1); _m.compose(V(-30 + k * 60, .3 + Math.abs(Math.sin(t * 2 + i)) * 2.5 * b, -20 + c * 50), _q.setFromAxisAngle(V(b, 1, c).normalize(), t * 4 + i), V(1, 1, 1)); LEAF.setMatrixAt(i, _m); } LEAF.instanceMatrix.needsUpdate = true; onlyM(LEAF); }

  // ================= faces =================
  function hface(o) { const k = 'h' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 512), g = c.getContext('2d'); g.scale(2, 2); g.lineCap = g.lineJoin = 'round';
    const ink = '#2a1a14', ex = [78, 178], ey = 122, eye = o.eye || 'open', look = o.look || [0, 0], my = o.my || 196;
    if (o.blush || o.cheeks) { g.fillStyle = `rgba(240,100,110,${.42 * (o.blush || 1)})`; for (const x of [42, 214]) { g.beginPath(); g.ellipse(x, 166, 17, 9, 0, 0, 7); g.fill(); } }
    if (o.pale) { g.fillStyle = 'rgba(140,170,230,.14)'; g.fillRect(0, 0, 256, 256); }
    for (let i = 0; i < 2; i++) { const x = ex[i], s = i ? 1 : -1, kind = (eye === 'wink' && i === 1) ? 'happy' : eye;
      if (kind === 'happy') { g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 22, ey + 8); g.quadraticCurveTo(x, ey - 20, x + 22, ey + 8); g.stroke(); }
      else if (kind === 'closed') { g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 22, ey + 2); g.quadraticCurveTo(x, ey + 17, x + 22, ey + 2); g.stroke(); }
      else if (kind === 'squeeze') { g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x + s * 22, ey - 12); g.lineTo(x - s * 18, ey + 4); g.lineTo(x + s * 22, ey + 20); g.stroke(); }
      else { const big = kind === 'wide' ? 1.2 : kind === 'shock' ? 1.22 : 1, rx = 22 * big, ry = 28 * big;
        g.save(); g.translate(x, ey); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, 7); g.clip();
        const ir = kind === 'shock' ? 9 : kind === 'wide' ? 15 : 18, px = look[0] * 8, py = 6 + look[1] * 9;
        const gr = g.createLinearGradient(0, py - ir, 0, py + ir); gr.addColorStop(0, '#1d0f08'); gr.addColorStop(.55, o.iris || '#7a4a22'); gr.addColorStop(1, '#f0c27a');
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, ir, 0, 7); g.fill(); g.fillStyle = '#120804'; g.beginPath(); g.arc(px, py, ir * .45, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px - ir * .4, py - ir * .5, ir * .4, 0, 7); g.fill(); g.beginPath(); g.arc(px + ir * .45, py + ir * .4, ir * .18, 0, 7); g.fill();
        if (kind === 'half') { g.fillStyle = o.skin || '#e9b98f'; g.fillRect(-rx - 3, -ry - 3, rx * 2 + 6, ry + 4); }
        g.restore(); g.strokeStyle = ink; g.lineWidth = 6.5; g.beginPath(); g.ellipse(0, 2, rx + 1, ry + 1, 0, PI * 1.08, PI * 1.92); g.stroke();
        if (kind === 'half') { g.lineWidth = 6; g.beginPath(); g.moveTo(-rx - 1, 1); g.lineTo(rx + 1, 1); g.stroke(); }
        g.lineWidth = 4; g.beginPath(); g.moveTo(s * (rx - 1), -10 * big); g.lineTo(s * (rx + 7), -17 * big); g.stroke(); g.restore(); }
      const b = o.brow || 0, by = 74 - (eye === 'wide' || eye === 'shock' ? 9 : 0); g.strokeStyle = o.browC || ink; g.lineWidth = o.browW || 8;
      g.beginPath(); g.moveTo(x - s * 20, by + b * 12); g.quadraticCurveTo(x, by - 6, x + s * 22, by - b * 6 - 3); g.stroke(); }
    if (o.tears) { g.fillStyle = 'rgba(120,190,255,.85)'; for (const x of [62, 194]) { g.beginPath(); g.ellipse(x, 168, 7, 12, 0, 0, 7); g.fill(); } }
    if (o.sweat) { g.fillStyle = 'rgba(140,200,255,.9)'; g.beginPath(); g.moveTo(222, 40); g.quadraticCurveTo(236, 62, 226, 72); g.quadraticCurveTo(212, 70, 222, 40); g.fill(); }
    if (o.glasses) { g.strokeStyle = '#6a3a5a'; g.lineWidth = 5; for (const x of ex) { g.beginPath(); g.arc(x, ey + 2, 34, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(112, 118); g.quadraticCurveTo(128, 110, 144, 118); g.stroke(); }
    if (o.shades) { g.fillStyle = '#141018'; for (const x of ex) { g.beginPath(); g.roundRect(x - 40, ey - 26, 80, 52, 16); g.fill(); } g.fillRect(110, ey - 14, 36, 8); g.fillStyle = 'rgba(255,255,255,.5)'; for (const x of ex) g.fillRect(x - 28, ey - 16, 18, 8); }
    g.strokeStyle = ink; g.fillStyle = '#5a1e1e'; g.lineWidth = 6; const mk = o.mouth || 'smile';
    if (mk === 'smile') { g.beginPath(); g.moveTo(108, my - 4); g.quadraticCurveTo(128, my + 16, 148, my - 4); g.stroke(); }
    else if (mk === 'grin') { g.beginPath(); g.moveTo(98, my - 10); g.lineTo(158, my - 10); g.quadraticCurveTo(156, my + 28, 128, my + 28); g.quadraticCurveTo(100, my + 28, 98, my - 10); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 17, 14, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(103, my - 8, 50, 7); }
    else if (mk === 'o') { g.beginPath(); g.ellipse(128, my + 4, 11, 14, 0, 0, 7); g.fill(); g.stroke(); }
    else if (mk === 'blow') { g.beginPath(); g.ellipse(128, my + 2, 8, 9, 0, 0, 7); g.fill(); g.stroke(); }
    else if (mk === 'open') { g.beginPath(); g.ellipse(128, my + 4, 19, 15, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 12, 10, 5, 0, 0, 7); g.fill(); }
    else if (mk === 'shout') { g.beginPath(); g.ellipse(128, my + 6, 26, 24, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, my + 18, 14, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(112, my - 13, 32, 7); }
    else if (mk === 'flat') { g.beginPath(); g.moveTo(112, my); g.lineTo(144, my); g.stroke(); }
    else if (mk === 'frown') { g.beginPath(); g.moveTo(110, my + 8); g.quadraticCurveTo(128, my - 8, 146, my + 8); g.stroke(); }
    else if (mk === 'wavy') { g.beginPath(); g.moveTo(108, my + 4); g.quadraticCurveTo(118, my - 6, 128, my + 2); g.quadraticCurveTo(138, my + 10, 148, my); g.stroke(); }
    else if (mk === 'smirk') { g.beginPath(); g.moveTo(110, my + 2); g.quadraticCurveTo(132, my + 8, 150, my - 8); g.stroke(); }
    if (o.stache) { g.fillStyle = o.stache; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 22, my - 16, 26, 11, s * .28, 0, 7); g.fill(); } }
    return cache[k] = T(c); }
  // bird eyes
  function beye(g, x, y, s, k, o = {}) { const ink = '#1c120c', side = o.side || 1, look = o.look || [0, 0];
    if (k === 'happy') { g.strokeStyle = ink; g.lineWidth = 15 * s; g.beginPath(); g.moveTo(x - 40 * s, y + 12 * s); g.quadraticCurveTo(x, y - 42 * s, x + 40 * s, y + 12 * s); g.stroke(); return; }
    if (k === 'closed') { g.strokeStyle = ink; g.lineWidth = 13 * s; g.beginPath(); g.moveTo(x - 38 * s, y); g.quadraticCurveTo(x, y + 26 * s, x + 38 * s, y); g.stroke(); return; }
    const rx = 48 * s * (k === 'shock' ? 1.1 : 1), ry = 56 * s * (k === 'shock' ? 1.1 : 1);
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.clip();
    const px = x + look[0] * 14 * s, py = y + look[1] * 14 * s + 6 * s, pr = (k === 'shock' ? 18 : 36) * s;
    g.fillStyle = '#16100a'; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .38, py - pr * .42, pr * .38, 0, 7); g.fill(); g.beginPath(); g.arc(px + pr * .4, py + pr * .42, pr * .17, 0, 7); g.fill();
    if (k === 'half' || k === 'creepy') { g.fillStyle = o.lidC || '#ff9a2e'; g.fillRect(x - rx - 5, y - ry - 5, rx * 2 + 10, ry * (k === 'creepy' ? 1.25 : 1.0) + 5); }
    g.restore(); g.strokeStyle = ink; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke();
    if (k === 'half' || k === 'creepy') { g.lineWidth = 11 * s; g.beginPath(); g.moveTo(x - rx, y + (k === 'creepy' ? ry * .25 : 0)); g.lineTo(x + rx, y + (k === 'creepy' ? ry * .25 : 0)); g.stroke(); }
    if (k === 'shock') { g.lineWidth = 9 * s; g.beginPath(); g.moveTo(x - side * 40 * s, y - 80 * s); g.lineTo(x + side * 34 * s, y - 92 * s); g.stroke(); } }
  const birdTex = (o) => { const k = 'b' + JSON.stringify(o); if (cache[k]) return cache[k]; const c = canvas(512, 256), g = c.getContext('2d');
    g.fillStyle = 'rgba(255,110,130,.6)'; for (const x of [70, 442]) { g.beginPath(); g.ellipse(x, 200, 40, 24, 0, 0, 7); g.fill(); }
    beye(g, 140, 124, 1.0, o.eye || 'open', { side: -1, look: o.look, lidC: '#ff9a2e' }); beye(g, 372, 124, 1.0, o.eye || 'open', { side: 1, look: o.look, lidC: '#ff9a2e' });
    return cache[k] = T(c); };

  // ================= people =================
  const mkAv = (o) => { const a = makeAvatar(o); a.userData.iris = o.iris; a.userData.skin = o.skin; a.userData.fm = a.userData.head.children[1].material; blob(a, 3.2); return a; };
  const GIRL = { seed: 61, skin: '#f0c39c', hair: 'pigtails', hairColor: '#1c1416', iris: '#7a3fd0', shirt: { style: 'jacket', base: '#ff7a59', inner: '#fff3e0', trim: '#c2452d', emblem: '#ffd23e' }, sleeve: '#ff7a59', pants: '#4fb8a8', shoes: '#ffffff' };
  const G = reg(mkAv(GIRL)), GR = reg(mkAv(GIRL)); // GR = tomorrow-me (only ever seen in mirrors)
  const clips = (av) => { for (const s of [-1, 1]) av.userData.head.add(RB(.34, .2, .2, mat('#ffd23e'), s * .62, 1.5, .62, .06)); };
  clips(G); clips(GR);
  const hatM = (() => { const c = canvas(128, 128), g = c.getContext('2d'); g.fillStyle = '#9b5cf0'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffd23e'; for (let i = -2; i < 6; i++) { g.save(); g.translate(i * 32, 0); g.rotate(.6); g.fillRect(0, -40, 12, 240); g.restore(); } return new THREE.MeshStandardMaterial({ map: T(c), roughness: .7 }); })();
  const HAT = new THREE.Group(); { const cn = new THREE.Mesh(new THREE.ConeGeometry(.62, 1.6, 16), hatM); cn.position.y = .8; HAT.add(cn); HAT.add(RB(.4, .4, .4, mat('#ff5a7a'), 0, 1.65, 0, .18)); } HAT.position.set(.2, 1.72, -.05); HAT.rotation.z = -.25; GR.userData.head.add(HAT);
  const thumbOf = (av) => { const th = box(.3, .3, .55, mat(av.userData.skin), 0, -1.6, .55); av.userData.armR.add(th); av.userData.thumb = th; th.visible = false; return th; };
  thumbOf(G); thumbOf(GR);
  const DAD = { seed: 62, skin: '#f0c39c', hair: 'swoop', hairColor: '#4a2e1e', iris: '#3a6a9e', shirt: { style: 'tee', base: '#3f7fd0', trim: '#2a4f8a' }, sleeve: '#3f7fd0', pants: '#3a3a48', shoes: '#5a3a22' };
  const D = reg(mkAv(DAD)), DR = reg(mkAv(DAD));
  const GRAN = { seed: 63, skin: '#f2cfae', hair: 'bun', hairColor: '#e8e6ea', iris: '#5a7a4a', shirt: { style: 'jacket', base: '#b58ad8', inner: '#fff4e6', trim: '#7a4fa8' }, sleeve: '#b58ad8', pants: '#6a5a7a', shoes: '#8a4a5a' };
  const N = reg(mkAv(GRAN)), NR = reg(mkAv(GRAN));
  // props: umbrellas, teacup, swim ring, sun hat
  const umbrella = (col, broken) => { const g = new THREE.Group(); g.add(box(.14, 3.6, .14, mat('#3a2a20'), 0, -1.8, 0)); g.add(box(.5, .14, .14, mat('#3a2a20'), .2, .0, 0));
    const c = new THREE.Mesh(new THREE.ConeGeometry(broken ? 2.2 : 1.7, broken ? 1.6 : .8, 8, 1, true), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: .7 }));
    c.position.y = broken ? -3.0 : -3.75; c.rotation.x = broken ? 0 : PI; if (broken) { c.rotation.z = .5; c.scale.set(1, 1, .7); } g.add(c); return g; };
  const U1 = umbrella('#ff4a5a'), U2 = umbrella('#ffd23e'), UB = umbrella('#3a3a4a', true);
  U1.position.set(0, -1.7, 0); D.userData.armR.add(U1); U2.position.set(0, -1.7, 0); D.userData.armL.add(U2); UB.position.set(0, -1.7, 0); DR.userData.armR.add(UB);
  const CUP = new THREE.Group(); CUP.add(RB(.5, .45, .5, mat('#ffffff'), 0, 0, 0, .1)); CUP.add(box(.4, .05, .4, mat('#b5743a'), 0, .2, 0)); CUP.add(RB(.14, .3, .2, mat('#ffffff'), .3, 0, 0, .05)); CUP.position.set(0, -2.0, .4); N.userData.armR.add(CUP);
  const RING = new THREE.Mesh(new THREE.TorusGeometry(1.45, .42, 10, 20), (() => { const c = canvas(256, 32), g = c.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff5a8a'; g.fillRect(i * 32, 0, 32, 32); } return new THREE.MeshStandardMaterial({ map: T(c), roughness: .5 }); })());
  RING.rotation.x = PI / 2; RING.position.set(0, -.55, 0); NR.userData.torso.add(RING);
  const SUNHAT = new THREE.Group(); SUNHAT.add(new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, .12, 20), mat('#f2d58a', { roughness: .9 }))); SUNHAT.add(new THREE.Mesh(new THREE.CylinderGeometry(.85, .9, .6, 16), mat('#f2d58a', { roughness: .9 }))); SUNHAT.children[1].position.y = .3;
  SUNHAT.add(new THREE.Mesh(new THREE.CylinderGeometry(.91, .91, .18, 16), mat('#ff5a8a'))); SUNHAT.children[2].position.y = .12; SUNHAT.position.set(0, 1.62, 0); NR.userData.head.add(SUNHAT);
  // bun: drop the top bun on NR (hat)
  NR.userData.head.children.forEach(m => { if (m.isMesh && m.position.y > 1.9) m.visible = false; });

  // ================= Mango the parrot =================
  function makeParrot() { const g = new THREE.Group(), u = {}; const body = mat('#ffb02e', { roughness: .75 }), bel = mat('#ffe27a', { roughness: .8 }), head = mat('#ff8a1e', { roughness: .75 }), wing = mat('#3fbf5a', { roughness: .8 }), tail = mat('#2f7ae0', { roughness: .8 }), beak = mat('#3a3640', { roughness: .5 }), dk = mat('#4a4a52', { roughness: .7 });
    const B = new THREE.Group(); B.position.y = .35; g.add(B); u.B = B;
    B.add(RB(1.05, 1.3, .95, body, 0, .65, 0, .32)); B.add(RB(.8, .9, .3, bel, 0, .55, .38, .14));
    const Hd = new THREE.Group(); Hd.position.set(0, 1.45, .05); B.add(Hd); u.head = Hd;
    Hd.add(RB(1.12, 1.0, 1.0, head, 0, .3, 0, .36)); for (let i = 0; i < 3; i++) { const f = RB(.18, .62, .3, mat('#ff4a3a'), (i - 1) * .2, .95 + (i === 1 ? .12 : 0), -.15 - i * .05, .07); f.rotation.x = -.5 - i * .12; f.rotation.z = (i - 1) * -.35; Hd.add(f); }
    u.fm = planeM(); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.08, .54), u.fm); f.position.set(0, .5, .505); Hd.add(f);
    const up = RB(.3, .28, .3, beak, 0, .1, .58, .1); Hd.add(up); const tip = RB(.16, .22, .14, beak, 0, -.04, .7, .06); Hd.add(tip);
    u.jaw = new THREE.Group(); u.jaw.position.set(0, -.02, .48); Hd.add(u.jaw); u.jaw.add(RB(.24, .14, .26, mat('#24222a'), 0, -.08, .1, .05));
    u.wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .5, 1.1, -.02); B.add(w); w.add(RB(.24, 1.1, .8, wing, s * .08, -.5, 0, .1)); w.add(RB(.2, .5, .5, tail, s * .08, -1.05, -.1, .08)); return w; });
    const Tl = new THREE.Group(); Tl.position.set(0, .2, -.45); B.add(Tl); Tl.add(RB(.42, 1.4, .18, tail, 0, -.55, 0, .06)); Tl.add(RB(.26, 1.0, .14, mat('#ff4a3a'), 0, -.7, -.06, .05)); Tl.rotation.x = .35; u.tail = Tl;
    for (const s of [-1, 1]) { g.add(box(.14, .4, .14, dk, s * .25, .2, .05)); g.add(box(.3, .1, .36, dk, s * .25, .02, .12)); }
    g.userData = u; return g; }
  const MANGO = reg(makeParrot());
  function mango(t, p, ry, o = {}) { const u = MANGO.userData; MANGO.visible = true; MANGO.position.copy(p); MANGO.rotation.set(0, ry, 0); MANGO.scale.setScalar(o.s || 1);
    const fl = o.flap || 0, ph = t * 18; u.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(0, 0, s * (fl ? (.9 + Math.sin(ph) * .8) * fl : (o.wingUp || 0))); if (o.hide && i === 1) w.rotation.set(-1.2, 0, 1.4); });
    u.B.position.y = .35 + (o.bob ?? Math.abs(Math.sin(t * 4)) * .06); u.B.rotation.set(o.lean || 0, 0, o.roll || 0); u.head.rotation.set(o.hp || 0, o.hy || 0, o.hr || 0);
    u.jaw.rotation.x = o.open ? .55 : 0; u.tail.rotation.x = .35 + Math.sin(t * 3) * .05; setMap(u.fm, birdTex({ eye: o.eye || 'open', look: o.look })); }
  const mangoPerch = (t, o = {}) => mango(t, R(4.1 + .95 * 0, 5.62, 2.2), o.ry ?? -.35, o);
  const mangoFace = () => { MANGO.updateMatrixWorld(true); return MANGO.userData.head.localToWorld(V(0, .42, .5)); };

  // ================= helpers =================
  function setFace(av, f) { setMap(av.userData.fm, hface({ iris: av.userData.iris, skin: av.userData.skin, ...f })); }
  function stand(av, p, ry, pose = {}, o = {}) { av.visible = true; av.rotation.order = 'YXZ'; av.position.copy(p); av.rotation.set(o.pitch || 0, ry, o.roll || 0); av.scale.setScalar(o.s || 1); poseAvatar(av, { expr: 'neutral', ...pose }); const u = av.userData;
    if (o.arms) { if (o.arms[0]) u.armL.rotation.set(...o.arms[0]); if (o.arms[1]) u.armR.rotation.set(...o.arms[1]); } if (o.legs) { u.legL.rotation.set(...o.legs[0]); u.legR.rotation.set(...o.legs[1]); }
    if (o.face) setFace(av, o.face); if (u.thumb) u.thumb.visible = !!o.thumb; av.updateMatrixWorld(true); }
  const facePos = (av) => { av.updateMatrixWorld(true); return av.userData.head.localToWorld(V(0, .75, .73)); };
  const faceDir = (av) => { av.userData.head.getWorldQuaternion(_q); return V(0, 0, 1).applyQuaternion(_q).setY(0).normalize(); };
  function fshot(av, o = {}) { const F = facePos(av), d = faceDir(av), a = o.yaw || 0;
    const dd = V(d.x * Math.cos(a) + d.z * Math.sin(a), 0, -d.x * Math.sin(a) + d.z * Math.cos(a)); const p = F.clone().addScaledVector(dd, o.dist || 4).add(V(0, o.dy ?? -.35, 0));
    const l = F.clone().add(V(0, o.look ?? -.55, 0)); if (o.side) l.addScaledVector(V(dd.z, 0, -dd.x), o.side); cam(p, l, o.fov || 40); return [p, l]; }
  const KC = (i = 1.4, c = '#ffe2c8', up = 3, side = -2.5) => { const p = E.camera.position, l = E._look; const b = p.clone().sub(l).normalize(); const sd = V(0, 1, 0).cross(b).normalize(); const o = b.multiplyScalar(6).add(V(0, up, 0)).addScaledVector(sd, side); keyFrom(o.x, o.y, o.z, i, c); };
  const ROOMRIM = () => rim(R(0, 9, 14), R(0, 4, 2), 1.2, '#ffe0f0');
  const roomOn = () => { ROOM.visible = true; roomL.intensity = 20; roomL2.intensity = 7; INROOM = true; };
  const plazaOn = () => { GM.visible = true; };
  const mt = (r, g2, b, fk = 0, fc = [0, 0, 0]) => { for (const m of [RM, BM]) { m.material.uniforms.tint.value.setRGB(r, g2, b); m.material.uniforms.fogK.value = fk; m.material.uniforms.fogC.value.setRGB(...fc); } };
  // the crowd in front of the giant mirror (backs to camera, facing -z) or turned around (+z)
  const CROWD = (() => { const r = rng(8), a = []; for (let i = 0; i < crowd.length; i++) { const row = i < 6 ? 0 : 1; const x = (i % 6 - 2.5) * 4.6 + (row ? 2.3 : 0) + (r() - .5) * .8; a.push([x, -12.5 + row * 4.2 + (r() - .5) * 1.2]); } return a; })();
  function crowdAt(t, mode = 'look', o = {}) { crowd.forEach((c, i) => { const [x, z] = CROWD[i]; if (o.skip && o.skip(x, z)) return; c.visible = true; c.position.set(x, 0, z); c.rotation.set(0, mode === 'turn' ? (x > 0 ? -.15 : .15) : PI + (x > 0 ? .12 : -.12), 0); c.scale.setScalar(1);
    const ph = t * 6 + i; if (mode === 'shock') poseAvatar(c, { expr: 'shock', armsOut: .35 + Math.sin(ph) * .05, pitch: -.35 }); else if (mode === 'turn') poseAvatar(c, { expr: 'worried', pitch: -.45, yaw: (i % 2 ? .2 : -.2) }); else poseAvatar(c, { expr: i % 3 ? 'neutral' : 'worried', pitch: -.3, bob: Math.sin(t * 2 + i) * .03 }); c.updateMatrixWorld(true); }); }
  const crowdM = () => hideM(...crowd);

  // ================= env =================
  const MODES = { day: { top: '#2a86e6', mid: '#6cbcf8', bot: '#d8f0ff', fog: '#c8e6fb', fd: .0016, hs: '#eef6ff', hg: '#b8ac90', hi: 1.3, exp: .98, sun: 1.6, sc: '#fff0cf', win: .3 },
    gloom: { top: '#3a3f66', mid: '#7a7ea8', bot: '#c9b9c8', fog: '#a8a2bc', fd: .0026, hs: '#d8dcf0', hg: '#7a7064', hi: 1.15, exp: 1.0, sun: .9, sc: '#ffe0c8', win: .9 } };
  let MODE = 'day', MK = 0, INROOM = false;
  function post() { const P = MODES.day, Q = MODES.gloom, f = MODE === 'gloom' ? 1 : MK, u = skyM.uniforms, C2 = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), f);
    u.top.value.copy(C2(P.top, Q.top)); u.mid.value.copy(C2(P.mid, Q.mid)); u.bot.value.copy(C2(P.bot, Q.bot)); u.stars.value = 0; scene.fog.color.copy(C2(P.fog, Q.fog)); scene.fog.density = mix(P.fd, Q.fd, f);
    hemi.color.copy(C2(P.hs, Q.hs)); hemi.groundColor.copy(C2(P.hg, Q.hg)); hemi.intensity = mix(P.hi, Q.hi, f); renderer.toneMappingExposure = mix(P.exp, Q.exp, f);
    for (const l of lanterns) l.intensity = 0; moonL.intensity = mix(P.sun, Q.sun, f); moonL.color.copy(C2(P.sc, Q.sc)); moonL.position.set(60, 110, 80);
    moon.material.opacity = moonCore.material.opacity = 0; sunGlow.material.opacity = 0; scene.userData.winMat.emissiveIntensity = mix(P.win, Q.win, f); if (INROOM) { hemi.intensity = .62; renderer.toneMappingExposure = .86; moonL.intensity = .3; } }

  // ================= HUD =================
  function tag(str, a, y = .13, col = '#ffffff', size = 120, x = .5, rot = -.05) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W * x, H * y); hg.scale(z * s, z * s); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = size * .2; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  const both = (...f) => () => f.forEach(q => q && q());
  const badge = a => () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W / 2, H * .1); hg.scale(z * s * .92, z * s * .92); hg.rotate(-.03); hg.fillStyle = '#ff4a3d'; hg.strokeStyle = '#fff'; hg.lineWidth = 9; hg.beginPath(); hg.roundRect(-262, -62, 524, 124, 34); hg.fill(); hg.stroke(); hg.font = 'bold 74px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#fff'; hg.fillText('PART 2 SOON', 0, 6); hg.restore(); hg.textAlign = 'left'; };
  // arrow label pointing at something on screen (x,y in 0..1)
  const label = (str, a, x, y, col, tx, ty) => () => { if (a <= 0) return; const z = W / 1080; hg.save(); hg.globalAlpha = clamp(a * 3); hg.strokeStyle = col; hg.lineWidth = 10 * z; hg.lineCap = 'round'; hg.beginPath(); hg.moveTo(W * x, H * y + 40 * z); hg.lineTo(W * tx, H * ty); hg.stroke(); hg.restore(); tag(str, a, y, col, 78, x, -.04)(); };
  const confetti = (lt) => () => { const z = W / 1080, r = rng(3); for (let i = 0; i < 40; i++) { const x = r() * W, sp = .6 + r(), y = (r() * -.3 + lt * sp * .9) * H; if (y < -20 || y > H) continue; hg.save(); hg.translate(x + Math.sin(lt * 5 + i) * 30 * z, y); hg.rotate(lt * 6 * (r() - .5) + i); hg.fillStyle = ['#ffd23e', '#ff5a8a', '#5fd0ff', '#7ee08a', '#b58aff'][i % 5]; hg.fillRect(-10 * z, -5 * z, 20 * z, 10 * z); hg.restore(); } };
  const glitch = (a) => () => { if (a <= 0) return; const z = W / 1080, r = rng(Math.floor(a * 40)); hg.save(); hg.globalAlpha = .18 * a; for (let i = 0; i < 6; i++) { hg.fillStyle = i % 2 ? '#9fd8ff' : '#ff7aa0'; hg.fillRect(0, r() * H, W, (6 + r() * 30) * z); } hg.restore(); };

  // ================= captions =================
  const CAPS = [
    [0, 1.9, 'IN THIS TOWN, YOUR *REFLECTION*...'], [1.95, 3.8, 'LIVES ONE DAY *AHEAD*.'], [3.9, 5.7, 'SO EVERY MORNING, WE CHECK *TOMORROW*.'], [5.8, 7.5, 'DAD SAW RAIN. *TWO UMBRELLAS*.'],
    [7.6, 9.4, 'GRANDMA\'S REFLECTION WAS AT THE *BEACH*.'], [9.5, 11.2, 'MY PARROT *MANGO* LIVES AHEAD TOO.'], [11.3, 12.9, '"*HAPPY BIRTHDAY!*"'], [13.0, 14.6, 'MY BIRTHDAY IS *TOMORROW*.'],
    [14.7, 16.6, 'EVERY MORNING, TOMORROW-ME SAYS *ALL GOOD*.'], [16.7, 18.3, 'TOMORROW WAS ALWAYS *FINE*.'], [18.4, 19.8, 'UNTIL *THIS MORNING*.'], [19.9, 21.6, 'MY REFLECTION WAS *GONE*.'],
    [21.7, 23.4, 'THEN SHE *RAN* IN.'], [23.5, 25.1, 'SHE LOOKED *TERRIFIED*.'], [25.2, 27.0, 'SHE FOGGED UP THE *GLASS*...'], [27.1, 28.9, 'AND WROTE ONE WORD: *HIDE*.'],
    [29.0, 30.6, 'MANGO SAID: "*TOO LATE*."'], [30.7, 32.4, 'I RAN TO THE *BIG MIRROR*.'], [32.5, 34.2, 'THE *WHOLE TOWN* WAS THERE.'], [34.3, 36.0, 'BUT IN THE MIRROR... *NOBODY*.'],
    [36.1, 37.8, 'TOMORROW, OUR TOWN WAS *EMPTY*.'], [37.9, 39.5, 'EXCEPT *ONE* GIRL.'], [39.6, 41.3, '*TOMORROW-ME*. SCREAMING.'], [41.4, 43.2, 'THEN, BEHIND HER...'],
    [43.3, 45.2, 'TOMORROW\'S SKY OPENED ITS *EYES*.'], [45.3, 47.2, 'WE TURNED AROUND. *NOTHING*.'], [47.3, 49.6, 'IT WASN\'T HERE... *YET*.'],
  ];
  const DURATION = 51.4;
  const SEGMENTS = [0, 1.2, 2.5, 3.9, 5.8, 7.6, 9.5, 11.3, 13.0, 14.7, 16.7, 18.4, 19.9, 21.7, 23.5, 25.2, 27.1, 29.0, 30.7, 32.5, 34.3, 36.1, 37.9, 39.6, 41.4, 43.3, 45.3, 47.3, 49.7, 51.4];

  // staging spots
  const GS = R(-1.1, 0, 4.6); // the girl at the bedroom mirror
  const OVER = (lt, push = 0) => cam(R(2.1 - push * .4, 5.7 - push * .2, 10.4 - push * 2.2), R(-.5, 4.3, 0), 44);
  const GP = V(0, 0, -9.5); // the girl in the square
  const girlBack = (t, f = { eye: 'open', mouth: 'flat' }, o = {}) => stand(G, GS, PI + (o.ry || 0), { pitch: o.hp ?? -.05, yaw: o.hy || 0 }, { face: f, arms: o.arms, thumb: o.thumb });
  const girlRefl = (t, f, o = {}) => { stand(GR, o.p || GS, PI + (o.ry || 0), { pitch: o.hp ?? -.05, yaw: o.hy || 0, walk: o.walk || 0, walkAmp: o.wa ?? .7, bob: o.bob || 0 }, { face: f, arms: o.arms, thumb: o.thumb, pitch: o.lean || 0 }); onlyM(GR); hideM(G); HAT.visible = o.hat ?? true; };

  function frame(t) {
    for (const o of mine) o.visible = false; MIR.only.length = 0; MIR.hide.length = 0;
    plaza.visible = true; roomL.intensity = roomL2.intensity = 0; HAT.visible = true; FOG.visible = false; ROOMW.visible = true; MWALL.visible = true; PERCH.visible = true; MODE = 'day'; MK = 0; INROOM = false; mt(1, 1, 1); U1.visible = U2.visible = false;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .55;
    const shout = { eye: 'shock', mouth: 'shout', brow: -.5, pale: 1 };
    const eyesShot = (lt, open, o = {}) => { // the giant mirror: tomorrow's empty square, tomorrow-me at the glass, the eyes in the sky
      plazaOn(); MODE = 'gloom'; crowdAt(t, o.crowd || 'shock'); crowdM(); stand(G, V(-1.5, 0, -15), PI, { pitch: -.4 }, { face: { eye: 'shock', mouth: 'o' } }); hideM(G);
      VEIL.material.opacity = .82 * (o.veil ?? 1); onlyM(VEIL); eyes(open, o.lx || 0, o.ly ?? .35, 1);
      stand(GR, V(.6, 0, GZ + 1.75), PI, { pitch: .1 }, { face: shout, arms: [[-1.55, 0, -.25], [-1.55 + Math.sin(t * 14) * .08, 0, .25]] }); onlyM(GR); HAT.visible = false; mt(.86, .86, 1.0); leaves(t); };

    if (t < 1.2) { // HOOK: tomorrow-me slams both hands on the glass from inside the bedroom mirror
      const lt = t; roomOn(); const hit = eOut(lin(0, .14, lt));
      girlRefl(t, { eye: 'shock', mouth: 'shout', brow: -.5, pale: 1, look: [0, -.2] }, { p: R(-.15, 0, 2.05 - hit * .1), arms: [[-2.5 + hit * .95, 0, -.3], [-2.5 + hit * .95, 0, .3]], hat: false, lean: .1 * hit, hp: .05 });
      mangoPerch(t, { eye: 'shock', hp: .2 }); cam(R(.35, 4.75, 3.6 - lt * .5), R(-.1, 4.3, 0), 50); KC(1.2, '#ffe8d8'); ROOMRIM(); mt(.95, .95, 1.05);
      shk = lt < .3 ? .5 * (1 - lt / .3) : .06; flash = lt < .05 ? .5 : 0; extra = both(tag('TOMORROW-ME?!', lin(.12, .3, lt), .12, '#ffe14a', 104, .5, -.04), glitch(1 - lin(.1, .5, lt)));
      flash = Math.max(flash, sm(1.1, 1.2, lt));
    } else if (t < 2.5) { // FLASH-FORWARD: the giant mirror, the eyes in tomorrow's sky
      const lt = t - 1.2; eyesShot(lt, 1, { lx: 0, ly: .5 }); cam(V(.4, 4.4 + lt * .2, 7 - lt * 1.6), V(0, 14, GZ), 58); KC(1.0, '#ffe0d0'); rim(V(0, 30, -40), V(0, 6, -10), 1.5, '#c0a0ff');
      flash = 1 - lin(0, .15, lt); shk = .12; bloomS = .7; extra = glitch(.5);
    } else if (t < 3.9) { // RULE: today-me vs tomorrow-me (party hat, waving)
      const lt = t - 2.5; roomOn(); girlBack(t, { eye: 'open', mouth: 'flat' });
      girlRefl(t, { eye: 'happy', mouth: 'grin', blush: .6 }, { arms: [null, [-2.6, 0, .3 + Math.sin(t * 10) * .35]] }); hideM(G);
      mangoPerch(t, {}); cam(R(2.6 - lt * .3, 5.6, 11.2 - lt * .6), R(-.6, 4.3, 0), 46); KC(1.3); ROOMRIM();
      extra = both(label('TODAY', lin(.15, .3, lt), .78, .3, '#ffffff', .76, .52), label('TOMORROW', lin(.45, .6, lt), .3, .2, '#ffe14a', .4, .34));
    } else if (t < 5.8) { // every morning the whole town checks tomorrow in the giant mirror (it rains there)
      const lt = t - 3.9; plazaOn(); crowdAt(t, 'look'); stand(D, V(-6, 0, -15), PI, { pitch: -.3 }, { face: { eye: 'open', mouth: 'o', stache: '#4a2e1e' } }); stand(N, V(5.5, 0, -15.5), PI, { pitch: -.3 }, { face: { eye: 'open', mouth: 'smile', glasses: 1 } });
      rain(t, V(0, 0, 10), 70, 40, 80); mt(.62, .7, .9, .12, [.35, .4, .5]);
      cam(V(10 - lt * 1.2, 10.5, 16 - lt), V(0, 11, GZ), 52); KC(1.2, '#fff2dc'); rim(V(-20, 40, -60), V(0, 5, -10), 1.2, '#ffffff');
      extra = tag('7:00 AM', lin(.2, .35, lt), .12, '#ffffff', 84, .5, -.03);
    } else if (t < 7.6) { // Dad saw rain: two umbrellas, indoors. His reflection: soaked, broken umbrella.
      const lt = t - 5.8; roomOn(); stand(D, R(1.7, 0, 6.0), PI + .4, { pitch: -.05 }, { face: { eye: 'half', mouth: 'flat', stache: '#4a2e1e' }, arms: [[-2.75, 0, -.35], [-2.75, 0, .35]] });
      U1.visible = U2.visible = true; UB.visible = false;
      stand(DR, R(1.7, 0, 6.0), PI + .4, { pitch: .1 }, { face: { eye: 'open', mouth: 'frown', stache: '#4a2e1e', tears: 1, brow: -.4 }, arms: [[-.2, 0, -.15], [-.5, 0, 1.25]] }); onlyM(DR); hideM(D); UB.visible = true; U1.visible = U2.visible = true;
      rain(t, R(0, 0, 6), 14, 11, 10); mt(.7, .76, .95); mangoPerch(t, { eye: 'half', hy: .4 });
      cam(R(-3.0, 6.3, 15.2), R(.6, 4.5, 0), 52); KC(1.3); ROOMRIM();
      extra = tag('TOMORROW: RAIN', lin(.2, .35, lt), .1, '#9fd8ff', 80, .5, -.03);
    } else if (t < 9.5) { // Grandma's reflection is already at the beach
      const lt = t - 7.6; roomOn(); stand(N, R(-1.9, 0, 4.6), PI - .1, { pitch: -.02 }, { face: { eye: 'shock', mouth: 'o', glasses: 1 }, arms: [[-.2, 0, -.1], [-1.2, 0, .1]] }); CUP.visible = true;
      stand(NR, R(-1.9, 0, 4.6), PI - .1, { pitch: -.05, bob: Math.abs(Math.sin(t * 5)) * .1 }, { face: { eye: 'happy', mouth: 'grin', shades: 1 }, arms: [[-.3, 0, -.2], [-2.6, 0, .3 + Math.sin(t * 9) * .35]] }); onlyM(NR, BEACH); hideM(N, ROOMW);
      mt(1.05, 1.02, .95); cam(R(3.6, 5.8, 12.6 - lt * .5), R(-.9, 4.4, 0), 48); KC(1.3); ROOMRIM();
      extra = tag('BEACH DAY!', lin(.6, .75, lt), .1, '#ffe14a', 90, .5, -.04);
    } else if (t < 11.3) { // Mango the parrot (one day ahead too)
      const lt = t - 9.5; roomOn(); stand(G, R(2.2, 0, 4.2), PI * .8, { pitch: -.15, yaw: .3 }, { face: { eye: 'happy', mouth: 'smile', blush: .4 } });
      mangoPerch(t, { ry: .5, eye: lt > .9 ? 'happy' : 'open', hy: Math.sin(t * 3) * .2, hr: Math.sin(t * 2) * .15, look: [-.3, 0] });
      const F = mangoFace(); cam(F.clone().add(V(-1.6, -.3, 6.2 - lt * .5)), F.clone().add(V(-.6, -.9, 0)), 44); KC(1.4, '#fff0dc'); ROOMRIM();
      extra = tag('MANGO', lin(.3, .45, lt), .12, '#ffb02e', 110, .5, -.04);
    } else if (t < 13.0) { // "HAPPY BIRTHDAY!"
      const lt = t - 11.3; roomOn(); mangoPerch(t, { ry: .4, flap: lt < 1.2 ? 1 : 0, open: lt < 1.0 && Math.sin(t * 22) > -.2, eye: 'happy', lean: -.15, hp: -.2 });
      const F = mangoFace(); cam(F.clone().add(V(-.7, -.4, 4.6 - lt * .4)), F.clone().add(V(-.2, -.75, 0)), 46); KC(1.5, '#fff0dc'); ROOMRIM();
      shk = lt < .3 ? .15 : 0; extra = confetti(lt);
    } else if (t < 14.7) { // ...my birthday is tomorrow (deadpan)
      const lt = t - 13.0; roomOn(); stand(G, R(2.2, 0, 4.2), PI * .8, { pitch: -.1, yaw: .45 }, { face: { eye: 'half', mouth: 'flat', look: [.7, -.1] } });
      mangoPerch(t, { ry: .4, eye: 'happy' }); fshot(G, { yaw: .45, dist: 3.6, dy: -.35, look: -.5, fov: 42 }); KC(1.3); ROOMRIM();
      extra = tag('...TOMORROW.', lin(.7, .85, lt), .14, '#ffffff', 92, .5, -.03);
    } else if (t < 16.7) { // tomorrow-me: thumbs up (party hat)
      const lt = t - 14.7; roomOn(); girlBack(t, { eye: 'open', mouth: 'smile' });
      girlRefl(t, { eye: 'wink', mouth: 'grin', blush: .7 }, { arms: [null, [-1.75 + Math.sin(lt * 3) * .05, 0, -.15]], thumb: true, bob: Math.abs(Math.sin(t * 4)) * .06 }); hideM(G);
      mangoPerch(t, {}); OVER(lt, eOut(lin(0, 1.9, lt))); KC(1.3); ROOMRIM();
      extra = tag('ALL GOOD!', lin(.5, .65, lt), .12, '#7ee08a', 100, .5, -.04);
    } else if (t < 18.4) { // today-me: thumbs up back, smiling
      const lt = t - 16.7; roomOn(); stand(G, GS, PI, { pitch: -.02 }, { face: { eye: 'happy', mouth: 'grin', blush: .5 }, arms: [null, [-1.75, 0, .15]], thumb: true });
      fshot(G, { yaw: -.3, dist: 4.4 - lt * .3, dy: -.5, look: -.8, fov: 44 }); KC(1.4); rim(R(0, 6, -1), R(-1, 5, 4), 1.5, '#cfe6ff');
    } else if (t < 19.9) { // until this morning: the mirror shows the room... without me
      const lt = t - 18.4; roomOn(); girlBack(t, { eye: 'open', mouth: 'flat' }); hideM(G); mangoPerch(t, { eye: 'open', look: [-.6, 0] });
      OVER(lt, eIO(lin(0, 1.5, lt)) * 1.2); mt(.85, .88, 1.0); KC(1.1); ROOMRIM(); extra = glitch(.3 * lin(.6, 1.4, lt));
    } else if (t < 21.7) { // my reflection was gone (close on her face)
      const lt = t - 19.9; roomOn(); stand(G, GS, PI, { pitch: -.04 }, { face: { eye: 'shock', mouth: 'o', brow: -.4, sweat: 1 }, arms: [[-.4, 0, -.1], [-.4, 0, .1]] });
      fshot(G, { yaw: .2, dist: 3.4 - lt * .4, dy: -.4, look: -.55, fov: 42 }); KC(1.3, '#ffe8e0'); rim(R(0, 6, -1), R(-1, 5, 4), 1.4, '#cfe6ff'); shk = .05;
    } else if (t < 23.5) { // then she ran in (from the side, panting)
      const lt = t - 21.7; roomOn(); girlBack(t, { eye: 'shock', mouth: 'o' }); const k = eOut(lin(0, .9, lt));
      girlRefl(t, { eye: 'wide', mouth: 'open', pale: 1, brow: -.4, sweat: 1 }, { p: R(-1.1 + 6 * (1 - k), 0, 3.0), ry: (1 - k) * -1.2, walk: lt * 16 * (1 - k), wa: .9 * (1 - k), hat: false, bob: Math.abs(Math.sin(t * 9)) * .12 * k, arms: k > .9 ? [[-.5, 0, -.3], [-.5, 0, .3]] : null }); hideM(G);
      mangoPerch(t, { eye: 'shock', look: [-.8, 0] }); OVER(lt, .4); mt(.85, .88, 1.0); KC(1.1); ROOMRIM(); shk = .04;
    } else if (t < 25.2) { // she looked terrified (close through the glass)
      const lt = t - 23.5; roomOn(); girlRefl(t, { eye: 'wide', mouth: 'wavy', pale: 1, brow: -.5, sweat: 1, look: [0, -.2] }, { p: R(-.2, 0, 2.2), hat: false, arms: [[-1.5, 0, -.3], [-1.5, 0, .3]] });
      cam(R(.3, 4.75, 3.9 - lt * .35), R(-.1, 4.35, 0), 46); mt(.85, .88, 1.0); KC(1.2); ROOMRIM(); shk = .03;
    } else if (t < 27.1) { // she fogged up the glass
      const lt = t - 25.2; roomOn(); const k = eOut(lin(.2, 1.4, lt));
      girlRefl(t, { eye: 'closed', mouth: 'blow', pale: 1 }, { p: R(-.1, 0, 1.75), hat: false, lean: .12, arms: [[-.4, 0, -.2], [-.4, 0, .2]] });
      FOG.visible = true; fogM.map = fogTex(k, 0); fogM.needsUpdate = true;
      cam(R(.25, 5.0, 7.0 - lt * .4), R(0, 4.75, 0), 40); mt(.85, .88, 1.0); KC(1.2); ROOMRIM();
    } else if (t < 29.0) { // and wrote one word: HIDE
      const lt = t - 27.1; roomOn(); const wr = lin(.1, 1.3, lt);
      girlRefl(t, { eye: 'wide', mouth: 'flat', pale: 1, look: [mix(.6, -.6, wr), -.4] }, { p: R(.9 - wr * 1.8, 0, 1.9), hat: false, arms: [[-.4, 0, -.2], [-1.35 + Math.sin(t * 18) * .05, 0, .1]] });
      FOG.visible = true; fogM.map = fogTex(1, wr); fogM.needsUpdate = true;
      cam(R(.15, 5.1, 7.6 - lt * .4), R(0, 4.85, 0), 40); mt(.85, .88, 1.0); KC(1.2); ROOMRIM(); bloomS = .5;
    } else if (t < 30.7) { // Mango: "Too late."
      const lt = t - 29.0; roomOn(); FOG.visible = true; fogM.map = fogTex(1, 1); fogM.needsUpdate = true; hideM(G);
      mangoPerch(t, { ry: .55, eye: lt > .8 && lt < 1.5 ? 'creepy' : 'half', open: lt > .9 && lt < 1.45 && Math.sin(t * 20) > -.2, hp: .15, bob: 0, look: [-.5, .2] });
      const F = mangoFace(); cam(F.clone().add(V(-1.0, -.3, 4.2 - lt * .4)), F.clone().add(V(-.35, -.75, 0)), 44); KC(.9, '#e0d8ff'); ROOMRIM(); mt(.85, .88, 1.0);
      extra = glitch(.4 * lin(.9, 1.2, lt));
    } else if (t < 32.5) { // I ran to the big mirror (Mango flapping on my shoulder)
      const lt = t - 30.7; plazaOn(); MODE = 'gloom'; const z = 18 - lt * 10, ph = t * 15;
      stand(G, V(1.0, 0, z), PI, { walk: ph, walkAmp: 1.0, pitch: .05, bob: Math.abs(Math.sin(ph)) * .2 }, { face: { eye: 'determined', mouth: 'open', brow: .3 }, pitch: .12 });
      G.updateMatrixWorld(true); mango(t, G.localToWorld(V(1.4, 4.35, .1)), PI, { flap: 1, eye: 'shock' });
      crowdAt(t, 'look'); if (lt < .95) cam(V(4.0, 3.4, z - 7.5), V(1.0, 4.4, z), 50); else cam(V(3.5, 5.5, z + 9), V(0, 10, GZ), 52);
      KC(1.2, '#ffe8d8'); rim(V(0, 30, -40), V(0, 4, 10), 1.2, '#c8c0ff'); mt(.9, .9, 1.0);
    } else if (t < 34.3) { // the whole town was there (faces, looking up at the mirror)
      const lt = t - 32.5; plazaOn(); MODE = 'gloom'; crowdAt(t, 'look'); stand(G, GP, PI, { pitch: -.35 }, { face: { eye: 'wide', mouth: 'o' } }); G.updateMatrixWorld(true); mango(t, G.localToWorld(V(1.4, 4.35, .1)), PI, { eye: 'open' });
      stand(D, V(-4, 0, -9), PI + .2, { pitch: -.35 }, { face: { eye: 'wide', mouth: 'flat', stache: '#4a2e1e' } }); stand(N, V(3.8, 0, -8.8), PI - .2, { pitch: -.35 }, { face: { eye: 'wide', mouth: 'o', glasses: 1 } }); CUP.visible = true;
      cam(V(-1.5 + lt * .6, 3.4, -22), V(0, 3.9, -8), 50); KC(1.4, '#fff0e0'); rim(V(0, 20, 30), V(0, 5, -10), 1.2, '#ffffff');
    } else if (t < 36.1) { // but in the mirror... nobody
      const lt = t - 34.3; plazaOn(); MODE = 'gloom'; crowdAt(t, 'look'); crowdM(); stand(G, GP, PI, { pitch: -.35 }, { face: { eye: 'wide', mouth: 'o' } }); G.updateMatrixWorld(true); mango(t, G.localToWorld(V(1.4, 4.35, .1)), PI, { eye: 'open' });
      stand(D, V(-4, 0, -9), PI + .2, { pitch: -.35 }, { face: { eye: 'wide', mouth: 'flat', stache: '#4a2e1e' } }); stand(N, V(3.8, 0, -8.8), PI - .2, { pitch: -.35 }, { face: { eye: 'wide', mouth: 'o', glasses: 1 } }); CUP.visible = true;
      hideM(G, MANGO, D, N); mt(.84, .86, .98); leaves(t);
      cam(V(0, 6.5 - lt * .4, 14 - lt * 2.0), V(0, 11, GZ), 50); KC(1.2); rim(V(0, 30, -40), V(0, 6, -10), 1.2, '#c8c0ff'); extra = glitch(.25);
    } else if (t < 37.9) { // tomorrow, our town was empty (close on the glass)
      const lt = t - 36.1; plazaOn(); MODE = 'gloom'; crowdAt(t, 'look'); crowdM(); stand(G, GP, PI, { pitch: -.3 }, { face: { eye: 'wide', mouth: 'flat' } }); hideM(G); mt(.8, .82, .96); leaves(t);
      cam(V(-3 + lt * 1.2, 4.2, -15.5), V(0, 6.5, GZ), 52); KC(1.0); extra = tag('TOMORROW', lin(.3, .45, lt), .12, '#9fd8ff', 96, .5, -.03);
    } else if (t < 39.6) { // except one girl: tomorrow-me, running toward the glass
      const lt = t - 37.9; plazaOn(); MODE = 'gloom'; crowdAt(t, 'look'); crowdM(); stand(G, V(-2.2, 0, -12.5), PI, { pitch: -.3 }, { face: { eye: 'wide', mouth: 'o' } }); hideM(G);
      const z = mix(34, 0, lt / 1.7); stand(GR, V(.8, 0, z), PI, { walk: t * 15, walkAmp: 1.0, bob: Math.abs(Math.sin(t * 15)) * .2, expr: 'shock' }, { face: shout, pitch: .12, arms: null }); onlyM(GR); HAT.visible = false; mt(.8, .82, .96); leaves(t);
      cam(V(1.8, 5.4, -15.5), V(0, 5.5, GZ), 46); KC(1.0); extra = tag('?!', lin(.6, .75, lt), .2, '#ffe14a', 140, .7, .1);
    } else if (t < 41.4) { // tomorrow-me, screaming at the glass
      const lt = t - 39.6; plazaOn(); MODE = 'gloom'; crowdAt(t, 'look'); crowdM(); hideM(G); const k = eOut(lin(0, .35, lt));
      stand(GR, V(.6, 0, mix(5, GZ + 1.75, k)), PI, { pitch: .1 }, { face: shout, arms: k > .9 ? [[-1.55, 0, -.25], [-1.55 + Math.sin(t * 14) * .1, 0, .25]] : null }); onlyM(GR); HAT.visible = false; mt(.8, .82, .96); leaves(t);
      cam(V(1.0, 5.5, -17.8 + lt * .4), V(.2, 5.6, GZ), 44); KC(1.1); shk = lt > .3 && lt < .6 ? .2 : .04;
    } else if (t < 43.3) { // then, behind her... tomorrow's sky darkens
      const lt = t - 41.4; eyesShot(lt, 0, { crowd: 'look', veil: sm(0, 1.6, lt) }); cam(V(0, 4.4, 8 - lt * .8), V(0, 12 + lt * 1.2, GZ), 56); KC(1.0); rim(V(0, 30, -40), V(0, 6, -10), 1.2, '#c0a0ff');
      stand(GR, V(.6, 0, GZ + 1.75), PI, { pitch: -.3, yaw: lt > .9 ? .8 : 0 }, { face: { eye: 'wide', mouth: 'o', pale: 1 }, arms: [[-1.55, 0, -.25], [-1.55, 0, .25]] }); onlyM(GR);
    } else if (t < 45.3) { // tomorrow's sky opened its eyes
      const lt = t - 43.3; eyesShot(lt, eOut(lin(.1, .9, lt)), { lx: Math.sin(lt * 2) * .3, ly: .3 }); cam(V(.3, 4.2, 6 - lt * .9), V(0, 14 + lt * .4, GZ), 58); KC(1.0, '#ffe0d0'); rim(V(0, 30, -40), V(0, 6, -10), 1.5, '#c0a0ff');
      shk = lt > .1 && lt < .9 ? .22 : .05; bloomS = .7;
    } else if (t < 47.3) { // we turned around: nothing (ordinary grey sky)
      const lt = t - 45.3; plazaOn(); MODE = 'gloom'; crowdAt(t, 'turn'); stand(G, V(-.6, 0, -16), .1, { pitch: -.5 }, { face: { eye: 'wide', mouth: 'o' } }); G.updateMatrixWorld(true); mango(t, G.localToWorld(V(1.4, 4.35, .1)), .1, { eye: 'open', hp: -.3 });
      stand(D, V(-4.4, 0, -15.5), -.1, { pitch: -.45 }, { face: { eye: 'wide', mouth: 'flat', stache: '#4a2e1e' } }); stand(N, V(3.6, 0, -15.8), .2, { pitch: -.45 }, { face: { eye: 'wide', mouth: 'o', glasses: 1 } }); CUP.visible = true;
      cam(V(.6, 5.0, -25.2), V(0, 13, 40), 54); KC(1.0); rim(V(0, 30, 60), V(0, 5, -16), 1.0, '#ffffff');
      extra = tag('...', lin(.9, 1.05, lt), .14, '#ffffff', 120, .5, -.03);
    } else if (t < 49.7) { // it wasn't here... yet (the eyes look down at me)
      const lt = t - 47.3; eyesShot(lt, 1, { crowd: 'turn', lx: 0, ly: mix(.3, 1, sm(.3, 1.2, lt)) }); stand(G, V(-1.5, 0, -15), PI, { pitch: -.45 }, { face: { eye: 'shock', mouth: 'o', sweat: 1 } }); hideM(G);
      cam(V(-.4, 5.0, 6 - lt * 1.6), V(0, 15.5 - lt * .8, GZ), 56); KC(1.0); rim(V(0, 30, -40), V(0, 6, -10), 1.5, '#c0a0ff'); bloomS = .7; shk = .04;
    } else { // PART 2 SOON: the eyes blink, push in
      const lt = t - 49.7; const bl = lt > .55 && lt < .8 ? .1 : 1; eyesShot(lt, bl, { crowd: 'turn', ly: 1 }); stand(G, V(-1.5, 0, -15), PI, { pitch: -.45 }, { face: { eye: 'shock', mouth: 'o' } }); hideM(G);
      cam(V(-.4, 5.4, 2.2 - lt * .5), V(0, 15.5, GZ), 52); KC(1.0); bloomS = .7;
      extra = badge(lin(0, .2, lt)); fade = sm(51.0, 51.4, t);
    }
    return { env: 0, post, flash, fade, extra, shk, bloomS };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
