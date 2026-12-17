// Story: In This Town, the Statues Take One Step Every Night (Part 1 of 2)
// Three stone statues (a Knight, a Lion, a Wizard) take one step every night. Nobody has ever seen them move; for 100 years
// the town just draws chalk marks behind their heels. Nobody ever asked WHERE they were going. The narrator (girl, ginger swoop
// hair, teal jacket, chalk) draws the lines on a map: they all meet at one house. Hers. Dad: "Coincidence." One step left.
// Midnight: THUMP. THUMP. KNOCK KNOCK. Dad snores. She opens the door: three statues bowing, their eyes open:
// "We found you... Your Majesty."  "My... WHAT?!"  PART 2 SOON.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV,
    scene, skyM, hemi, renderer, lanterns, moon, moonCore, sunGlow, crowd, makeAvatar, poseAvatar, blob, glowSprite, dust, motes, sparks,
    particles, updParticles, tower, canvas, halo, camera } = E;
  const PI = Math.PI;
  const mine = [];
  const reg = o => { scene.add(o); mine.push(o); return o; };
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m); o.position.set(x, y, z); return o; };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const rngL = seed => { let a = seed; return () => (a = (a * 16807) % 2147483647) / 2147483647; };
  const mkTex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

  // =================== STONE ===================
  const stoneTex = (() => { const c = canvas(256, 256), g = c.getContext('2d'), r = rngL(77);
    g.fillStyle = '#cfcac0'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2200; i++) { const v = 150 + r() * 90 | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 10},.35)`; g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 5); }
    g.strokeStyle = 'rgba(70,64,56,.45)'; g.lineWidth = 2;
    for (let i = 0; i < 6; i++) { let x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - .5) * 40; y += r() * 30; g.lineTo(x, y); } g.stroke(); }
    return mkTex(c); })();
  const stoneM = col => new THREE.MeshStandardMaterial({ color: col, map: stoneTex, roughness: .95, flatShading: true });
  const mossM = mat('#5d7a36', { roughness: 1 });

  // statue faces (carved) + glowing eyes
  function carvedFace(kind) {
    const c = canvas(256, 256), g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = 'rgba(48,42,36,.85)', sh = 'rgba(48,42,36,.35)';
    if (kind === 'lion') {
      g.strokeStyle = ink; g.lineWidth = 9;
      for (const x of [74, 182]) { g.beginPath(); g.moveTo(x - 30, 104); g.quadraticCurveTo(x, 122, x + 30, 104); g.stroke(); }
      g.lineWidth = 10; g.beginPath(); g.moveTo(40, 70); g.lineTo(104, 84); g.moveTo(216, 70); g.lineTo(152, 84); g.stroke();
      g.fillStyle = 'rgba(48,42,36,.8)'; g.beginPath(); g.moveTo(104, 150); g.lineTo(152, 150); g.lineTo(128, 178); g.closePath(); g.fill();
      g.lineWidth = 7; g.beginPath(); g.moveTo(128, 178); g.lineTo(128, 200); g.moveTo(128, 200); g.quadraticCurveTo(104, 222, 86, 204); g.moveTo(128, 200); g.quadraticCurveTo(152, 222, 170, 204); g.stroke();
      g.fillStyle = sh; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(128 + s * (48 + k * 10), 186 + k * 9, 4, 0, 7); g.fill(); }
    } else {
      g.strokeStyle = ink; g.lineWidth = 8;
      for (const x of [78, 178]) { g.beginPath(); g.moveTo(x - 24, 118); g.quadraticCurveTo(x, 134, x + 24, 118); g.stroke(); }
      g.lineWidth = 11; g.beginPath(); g.moveTo(50, 84); g.lineTo(106, 90); g.moveTo(206, 84); g.lineTo(150, 90); g.stroke();
      g.strokeStyle = sh; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 110); g.lineTo(122, 160); g.lineTo(136, 164); g.stroke();
      if (kind !== 'wizard') { g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.moveTo(104, 196); g.lineTo(152, 196); g.stroke(); }
    }
    return mkTex(c);
  }
  const glowEyeTex = (kind) => { const c = canvas(256, 128), g = c.getContext('2d');
    const ex = kind === 'lion' ? [74, 182] : [78, 178];
    for (const x of ex) {
      const gr = g.createRadialGradient(x, 64, 2, x, 64, 50); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(170,240,255,.95)'); gr.addColorStop(.65, 'rgba(60,190,255,.35)'); gr.addColorStop(1, 'rgba(0,120,255,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, 64, 50, 34, 0, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, 64, 24, 13, 0, 0, 7); g.fill();
    }
    return mkTex(c); };
  function eyeGlow(parent, kind, w, h, x, y, z) {
    const m = new THREE.MeshBasicMaterial({ map: glowEyeTex(kind), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(1.6, 1.8, 2.0) });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); parent.add(p); return p;
  }
  function setEyes(st, open, pulse = 1) { const p = st.userData.glow; p.visible = open > .01; p.scale.y = mix(.16, 1, open); p.material.opacity = clamp(mix(.75, 1, open) * pulse); }

  // humanoid statue from the avatar rig (so poseAvatar works)
  function statueAvatar(o, col, kind) {
    const av = makeAvatar(o); const sm_ = stoneM(col); av.rotation.order = 'YXZ';
    const hd = av.userData.head; const hs = o.headSize || 1.45;
    av.traverse(m => { if (!m.isMesh) return; if (m.parent === hd && m.material.transparent) { m.material = new THREE.MeshStandardMaterial({ map: carvedFace(kind), transparent: true, depthWrite: false, roughness: 1 }); } else m.material = sm_; });
    av.userData.glow = eyeGlow(hd, kind, hs * .98, hs * .49, 0, hs / 2 + .02, hs / 2 + .03);
    av.userData.stone = sm_; return av;
  }
  // ---- Knight ----
  const KS = 2.0;
  const knight = statueAvatar({ seed: 71, skin: '#fff', hair: 'cap', capColor: '#fff', hairColor: '#fff', shirt: { style: 'tee', base: '#fff', trim: '#fff' }, pants: '#fff', shoes: '#fff' }, '#b0aa9e', 'knight');
  { const u = knight.userData, sM = u.stone, hd = u.head;
    for (const s of [-1, 1]) hd.add(box(.22, 1.0, 1.1, sM, s * .86, 1.0, .05));
    for (let i = 0; i < 6; i++) hd.add(box(.32, .5 + Math.sin(i / 5 * PI) * .45, .34, sM, 0, 1.95 + Math.sin(i / 5 * PI) * .2, -.75 + i * .3));
    u.torso.add(RB(2.3, 1.0, 1.25, sM, 0, .55, 0, .15)); // chest plate
    for (const s of [-1, 1]) { const p = RB(1.25, .6, 1.25, sM, 0, .05, 0, .2); p.position.set(0, .05, 0); (s < 0 ? u.armL : u.armR).add(p); }
    const cape = box(2.2, 3.4, .25, sM, 0, -.6, -.62); cape.rotation.x = .08; u.torso.add(cape);
    const shield = new THREE.Group(); shield.add(RB(.3, 2.2, 1.8, sM, 0, 0, 0, .12)); shield.add(box(.2, 1.4, .35, sM, -.2, .1, 0)); shield.add(box(.2, .35, 1.1, sM, -.2, .35, 0));
    shield.position.set(-.62, -1.1, .2); u.armL.add(shield);
    const sword = new THREE.Group(); sword.add(box(.26, 3.6, .1, sM, 0, -2.0, 0)); sword.add(box(1.1, .22, .26, sM, 0, -.12, 0)); sword.add(box(.2, .6, .2, sM, 0, .25, 0));
    sword.position.set(0, -1.7, .1); u.armR.add(sword); u.sword = sword;
    hd.add(box(.5, .3, .4, mossM, .5, 1.62, -.3)); u.torso.add(box(.6, .25, .5, mossM, -.7, 1.05, .2)); }
  knight.scale.setScalar(KS); knight.userData.baseScale = KS; reg(knight); blob(knight, 3.6);
  // ---- Wizard ----
  const WS = 1.85;
  const wizard = statueAvatar({ seed: 72, skin: '#fff', hair: 'swoop', hairColor: '#fff', shirt: { style: 'tee', base: '#fff', trim: '#fff' }, pants: '#fff', shoes: '#fff' }, '#a3a9ad', 'wizard');
  { const u = wizard.userData, sM = u.stone, hd = u.head;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(1.35, 3.0, 7), sM); hat.position.set(0, 2.95, -.12); hat.rotation.x = -.18; hd.add(hat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.0, 6), sM); tip.position.set(0, 4.25, -.5); tip.rotation.x = -.7; hd.add(tip);
    { const br = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, .2, 10), sM); br.position.set(0, 1.55, 0); hd.add(br); }
    const beard = RB(1.25, 1.5, .5, sM, 0, -.25, .62, .2); hd.add(beard); const b2 = RB(.8, .8, .4, sM, 0, -1.25, .66, .15); hd.add(b2);
    hd.add(box(1.0, .2, .25, sM, 0, .38, .76)); // mustache
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.75, 2.3, 8), sM); robe.position.set(0, 1.05, 0); wizard.add(robe);
    const staff = new THREE.Group(); staff.add(box(.24, 7.2, .24, sM, 0, -1.0, 0)); { const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 0), sM); orb.position.set(0, 2.7, 0); staff.add(orb); }
    staff.position.set(0, -1.62, .15); u.armL.add(staff);
    hat.add(box(.7, .2, .5, mossM, .4, -.8, .8)); }
  wizard.scale.setScalar(WS); wizard.userData.baseScale = WS; reg(wizard); blob(wizard, 3.6);
  // ---- Lion ----
  const lion = new THREE.Group(); lion.rotation.order = 'YXZ'; reg(lion); blob(lion, 9);
  { const sM = stoneM('#b9ab92'); lion.userData.stone = sM;
    const body = new THREE.Group(); lion.add(body); body.position.y = 2.6;
    body.add(RB(2.8, 2.4, 5.4, sM, 0, .3, 0, .4));
    const legs = []; for (const [x, z] of [[-.95, 1.9], [.95, 1.9], [-.95, -1.9], [.95, -1.9]]) { const g = new THREE.Group(); g.position.set(x, -.2, z); body.add(g); g.add(box(.95, 2.4, 1.0, sM, 0, -1.2, 0)); g.add(RB(1.15, .5, 1.35, sM, 0, -2.25, .15, .15)); legs.push(g); }
    const neck = new THREE.Group(); neck.position.set(0, 1.1, 2.4); body.add(neck);
    const head = new THREE.Group(); head.position.set(0, 1.1, .5); neck.add(head);
    const r = rngL(5); const mg = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; const g = new THREE.BoxGeometry(1.0, 1.0, .9); g.rotateZ(a); g.translate(Math.cos(a) * 1.65, Math.sin(a) * 1.65 + .1, -.45 - r() * .2); mg.push(g); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; const g = new THREE.BoxGeometry(.9, .9, 1.1); g.rotateZ(a + .3); g.translate(Math.cos(a) * 1.15, Math.sin(a) * 1.15 + .1, -.9); mg.push(g); }
    head.add(new THREE.Mesh(E.mergeGeometries(mg), sM));
    head.add(RB(2.1, 2.0, 1.8, sM, 0, .1, 0, .35));
    head.add(RB(1.2, .8, .8, sM, 0, -.5, .95, .25)); // muzzle
    for (const s of [-1, 1]) head.add(RB(.5, .5, .3, sM, s * .85, 1.25, -.1, .1));
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshStandardMaterial({ map: carvedFace('lion'), transparent: true, depthWrite: false, roughness: 1 })); fm.position.set(0, .15, .92); head.add(fm);
    lion.userData.glow = eyeGlow(head, 'lion', 1.9, .95, 0, .26, 1.0);
    const tail = new THREE.Group(); tail.position.set(0, .9, -2.7); body.add(tail); tail.add(box(.35, .35, 2.2, sM, 0, .5, -1.0)); tail.children[0].rotation.x = -.6; tail.add(RB(.7, .7, .7, sM, 0, 1.25, -1.9, .2));
    body.add(box(.9, .3, .9, mossM, .5, 1.55, -1.2)); head.add(box(.6, .3, .4, mossM, -.9, 1.7, -.4));
    Object.assign(lion.userData, { body, legs, neck, head, tail }); }
  function poseLion(o = {}) { const u = lion.userData, w = o.walk || 0, a = o.walkAmp || 0;
    u.legs.forEach((g, i) => { g.rotation.x = Math.sin(w + (i === 0 || i === 3 ? 0 : PI)) * a + (i < 2 ? (o.front || 0) : (o.back || 0)); });
    u.body.position.y = 2.6 + (o.bob || 0) - (o.crouch || 0); u.body.rotation.x = o.lean || 0;
    u.neck.rotation.x = o.neck || 0; u.head.rotation.set(o.hp || 0, o.hy || 0, o.hr || 0); u.tail.rotation.set(o.tail || 0, Math.sin((o.t || 0) * 2) * .2, 0); }
  const statues = [knight, lion, wizard];

  // stomp: a statue mid-step (k: 0..1 progress of one step), returns foot height for dust
  function stepPose(st, k, kind) {
    const lift = Math.sin(clamp(k) * PI), sw = mix(-.55, .4, eIO(k));
    if (kind === 'lion') poseLion({ walk: k * PI, walkAmp: .45 * lift, bob: lift * .2 });
    else { poseAvatar(st, {}); const u = st.userData; u.legR.rotation.x = -.75 * lift + .0; u.legL.rotation.x = .25 * lift; u.armL.rotation.x = .35 * lift; u.armR.rotation.x = -.35 * lift;
      u.torso.position.y = 3 + .12 * lift; u.head.position.y = 4.02 + .12 * lift; void sw; }
  }

  // =================== HERO + DAD ===================
  const hero = makeAvatar({ seed: 61, skin: '#f2c9a5', hair: 'swoop', hairColor: '#d9792b', iris: '#3d7a4a',
    shirt: { style: 'jacket', base: '#1f9e94', inner: '#f4f0e6', trim: '#0f5f59', emblem: '#ffd83a' }, sleeve: '#1f9e94', pants: '#3a3355', shoes: '#ff5a5a' });
  hero.rotation.order = 'YXZ'; const heroBlob = blob(hero, 3.2); reg(hero);
  { const hd = hero.userData.head; hd.add(box(.35, .22, .2, mat('#ff5a7a'), .55, 1.42, .55)); hd.add(box(.22, .35, .2, mat('#ff5a7a'), .55, 1.42, .55)); }
  const chalk = box(.18, .5, .18, mat('#f7f4ea', { emissive: '#ffffff', emissiveIntensity: .15 }), 0, -2.05, .15); hero.userData.armR.add(chalk);
  function heroAt(x, z, ry, pose, o = {}) { place(hero, x, o.y || 0, z, ry); poseAvatar(hero, pose); heroBlob.visible = !o.noBlob; chalk.visible = !!o.chalk; if (o.pitchBody) hero.rotation.x = o.pitchBody; }
  const dad = makeAvatar({ seed: 62, skin: '#f0c4a0', hair: 'swoop', hairColor: '#b5651d', iris: '#3d7a4a',
    shirt: { style: 'tee', base: '#8e3b46', trim: '#5e2430' }, sleeve: '#8e3b46', pants: '#3a3a52', shoes: '#6b4a2a' });
  dad.rotation.order = 'YXZ'; const dadBlob = blob(dad, 3.4); reg(dad);
  const mug = new THREE.Group(); { const mm = mat('#f4f1ea', { roughness: .5 }); mug.add(new THREE.Mesh(new THREE.CylinderGeometry(.42, .38, .8, 12), mm)); const hdl = new THREE.Mesh(new THREE.TorusGeometry(.22, .07, 6, 10), mm); hdl.position.x = .45; mug.add(hdl); }
  mug.position.set(0, -2.05, .45); dad.userData.armR.add(mug);
  { const hd = dad.userData.head; hd.add(RB(1.1, .28, .2, mat('#9a4e14'), 0, .52, .78, .08)); }
  const nightcap = new THREE.Group(); { const cm = mat('#3b5bb5'); const c = new THREE.Mesh(new THREE.ConeGeometry(.85, 2.0, 8), cm); c.position.set(0, .9, -.2); c.rotation.x = -.9; nightcap.add(c); const pp = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), mat('#ffffff')); pp.position.set(0, .55, -1.2); nightcap.add(pp); }
  nightcap.position.set(0, 1.4, 0); dad.userData.head.add(nightcap);
  function dadAt(x, y, z, ry, pose, o = {}) { place(dad, x, y, z, ry); dad.scale.setScalar(1.2); poseAvatar(dad, pose); mug.visible = !!o.mug; nightcap.visible = !!o.cap; dadBlob.visible = y < .1; }

  // =================== HER HOUSE ===================
  const HX = 4.5, HZ = 33;
  const house = reg(new THREE.Group());
  const WIN = { hero: [2.5, 4.9, 3.3, 5.9], left: [-4.6, -2.4, 3.3, 5.5], dad: [-3.8, -1.4, 7.8, 10.0], up2: [1.4, 3.8, 7.8, 10.0] };
  { const wallM = mat('#e2cfac', { roughness: .95 }), trimM = mat('#5a3a24', { roughness: .9 }), roofM = mat('#8a3a2a', { roughness: .85, flatShading: true }), baseM = stoneM('#8f8a84');
    const sh = new THREE.Shape(); sh.moveTo(-6, 0); sh.lineTo(-1.2, 0); sh.lineTo(-1.2, 4.4); sh.lineTo(1.2, 4.4); sh.lineTo(1.2, 0); sh.lineTo(6, 0); sh.lineTo(6, 11.5); sh.lineTo(-6, 11.5); sh.closePath();
    for (const k in WIN) { const [a, b, c, d] = WIN[k]; const ho = new THREE.Path(); ho.moveTo(a, c); ho.lineTo(b, c); ho.lineTo(b, d); ho.lineTo(a, d); ho.closePath(); sh.holes.push(ho); }
    const fg = new THREE.ExtrudeGeometry(sh, { depth: .6, bevelEnabled: false }); const facade = new THREE.Mesh(fg, wallM); facade.position.set(HX, 0, HZ); house.add(facade);
    // sides/back (closed box behind the facade)
    house.add(box(.6, 11.5, 8, wallM, HX - 5.7, 5.75, HZ + 4.5)); house.add(box(.6, 11.5, 8, wallM, HX + 5.7, 5.75, HZ + 4.5)); house.add(box(12, 11.5, .6, wallM, HX, 5.75, HZ + 8.3));
    // interior room (warm)
    const room = new THREE.Mesh(new THREE.BoxGeometry(11.2, 11.2, 7.4), new THREE.MeshStandardMaterial({ color: '#b98256', roughness: .9, side: THREE.BackSide })); room.position.set(HX, 5.6, HZ + 4.3); house.add(room);
    house.add(box(11.2, .35, 7.4, trimM, HX, 6.8, HZ + 4.3)); // upper floor slab
    // interior props: picture frame, shelf
    house.add(box(1.6, 1.2, .1, mat('#3a6b8a'), HX + 3.6, 4.8, HZ + 7.9)); house.add(box(2.6, .25, .8, trimM, HX - 3.2, 3.8, HZ + 7.6));
    // timber + base band
    house.add(box(12.3, .45, .3, trimM, HX, 6.8, HZ - .1)); house.add(box(12.3, .45, .3, trimM, HX, 11.4, HZ - .1));
    for (const x of [-5.95, 5.95]) house.add(box(.45, 11.5, .3, trimM, HX + x, 5.75, HZ - .1));
    house.add(box(4.8, 1.0, .5, baseM, HX - 3.6, .5, HZ - .1)); house.add(box(4.8, 1.0, .5, baseM, HX + 3.6, .5, HZ - .1));
    // window frames + shutters + sills
    const shM = [mat('#2f8f84'), mat('#2f8f84')];
    for (const k in WIN) { const [a, b, c, d] = WIN[k], cx = HX + (a + b) / 2, cy = (c + d) / 2, w = b - a, h = d - c;
      house.add(box(w + .5, .25, .35, trimM, cx, d + .1, HZ - .12)); house.add(box(w + .7, .3, .55, trimM, cx, c - .12, HZ - .2));
      house.add(box(.25, h, .35, trimM, HX + a - .1, cy, HZ - .12)); house.add(box(.25, h, .35, trimM, HX + b + .1, cy, HZ - .12));
      for (const s of [-1, 1]) { const sx = s < 0 ? HX + a - .75 : HX + b + .75; house.add(box(1.0, h + .3, .18, shM[0], sx, cy, HZ - .2)); for (let i = 0; i < 4; i++) house.add(box(.8, .08, .1, mat('#1f6d64'), sx, c + .4 + i * h / 4.3, HZ - .3)); } }
    // flower box under her window
    { const [a, b, c] = WIN.hero; const cx = HX + (a + b) / 2; house.add(box(b - a + .4, .55, .7, trimM, cx, c - .5, HZ - .45));
      const fl = [mat('#ff4d6d', { emissive: '#ff2050', emissiveIntensity: .1 }), mat('#ffd23a'), mat('#ffffff')]; for (let i = 0; i < 7; i++) { house.add(box(.32, .32, .32, fl[i % 3], cx - 1.2 + i * .4, c - .05 + (i % 2) * .12, HZ - .45)); } }
    // door frame
    house.add(box(.45, 4.9, .5, baseM, HX - 1.42, 2.45, HZ - .15)); house.add(box(.45, 4.9, .5, baseM, HX + 1.42, 2.45, HZ - .15)); house.add(box(3.3, .5, .5, baseM, HX, 4.65, HZ - .15));
    house.add(box(3.6, .3, 1.6, baseM, HX, .15, HZ - .7)); // doorstep
    // roof (prism)
    const tri = new THREE.Shape(); tri.moveTo(-6.8, 0); tri.lineTo(6.8, 0); tri.lineTo(0, 5.2); tri.closePath();
    const rg = new THREE.ExtrudeGeometry(tri, { depth: 9.4, bevelEnabled: false }); const roof = new THREE.Mesh(rg, roofM); roof.position.set(HX, 11.5, HZ - .8); house.add(roof);
    house.add(box(1.3, 3.4, 1.3, baseM, HX + 3.2, 15, HZ + 5));
    // little house number
    const nc = canvas(128, 128), ng = nc.getContext('2d'); ng.fillStyle = '#f4ecd8'; ng.beginPath(); ng.roundRect(8, 8, 112, 112, 18); ng.fill(); ng.fillStyle = '#2a4a6a'; ng.font = 'bold 76px Pop'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText('7', 64, 70);
    const np = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), new THREE.MeshStandardMaterial({ map: mkTex(nc), roughness: .8 })); np.position.set(HX + 2.0, 4.0, HZ - .04); np.rotation.y = PI; house.add(np); }
  // door
  const doorPivot = new THREE.Group(); doorPivot.position.set(HX - 1.2, 0, HZ + .3); house.add(doorPivot);
  { const dM = mat('#6b3f22', { roughness: .85 }), dk = mat('#4a2a16'); doorPivot.add(box(2.4, 4.4, .22, dM, 1.2, 2.2, 0));
    for (let i = 0; i < 3; i++) doorPivot.add(box(.06, 4.2, .05, dk, .6 + i * .6, 2.2, -.13));
    const kn = new THREE.Mesh(new THREE.TorusGeometry(.22, .06, 6, 14), mat('#d9a93a', { metalness: .6, roughness: .35 })); kn.position.set(1.2, 2.9, -.16); doorPivot.add(kn);
    const hnd = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), mat('#d9a93a', { metalness: .6, roughness: .35 })); hnd.position.set(2.0, 2.1, -.18); doorPivot.add(hnd); }
  const doorLight = new THREE.PointLight('#ffb36b', 0, 26, 1.6); doorLight.position.set(HX, 4.5, HZ - 4.5); reg(doorLight);
  const roomLight = new THREE.PointLight('#ffb36b', 0, 18, 1.6); roomLight.position.set(HX + 2, 5.0, HZ + 3.5); reg(roomLight);
  const lampM = new THREE.MeshStandardMaterial({ color: '#ffd59a', emissive: '#ffb050', emissiveIntensity: 2.4 });
  const doorLamp = reg(box(.6, .8, .6, lampM, HX + 1.95, 5.3, HZ - .45)); const lampL = new THREE.PointLight('#ffb36b', 0, 16, 1.8); lampL.position.set(HX + 1.95, 5.6, HZ - 1.2); reg(lampL);
  function setHouse(o = {}) { house.visible = true; doorLamp.visible = true; doorPivot.rotation.y = -1.75 * eIO(o.door || 0);
    const night = o.night ?? 0; roomLight.intensity = (o.room ?? night) * 22; lampL.intensity = night * (o.lamp ?? 9); lampM.emissiveIntensity = mix(.4, 2.4, night);
    doorLight.intensity = (o.spill || 0) * 12; doorLight.visible = roomLight.visible = lampL.visible = true; }

  // =================== CHALK TRAILS ===================
  const K0 = V(.5, 0, 25.2), L0 = V(-7, 0, 23.5), W0 = V(12.2, 0, 22.8);
  const K1 = V(1.6, 0, 30.0), L1 = V(-5.5, 0, 27.0), W1 = V(12.6, 0, 25.4), KB = V(.2, 0, 25.6);
  const START = [V(.5, 0, -30), V(-31, 0, -6), V(31, 0, -4)];
  const ENDS = [K0, L0, W0];
  const marks = []; ENDS.forEach((e, i) => { const s = START[i], d = e.clone().sub(s), n = Math.floor(d.length() / 1.5); for (let k = 1; k < n; k++) { const p = s.clone().addScaledVector(d, k / n); p.y = .045; marks.push({ p, a: Math.atan2(d.x, d.z), i, k: k / n }); } });
  const chalkM = new THREE.MeshStandardMaterial({ color: '#f4f1e8', emissive: '#ffffff', emissiveIntensity: .18, roughness: 1 });
  const chalkI = new THREE.InstancedMesh(new THREE.BoxGeometry(.7, .02, .11), chalkM, marks.length * 2); reg(chalkI);
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), r = rngL(9); let j = 0;
    for (const mk of marks) for (const s of [-1, 1]) { q.setFromEuler(new THREE.Euler(0, mk.a + s * .78 + (r() - .5) * .3, 0)); m.compose(mk.p, q, V(1 + (r() - .5) * .3, 1, 1)); chalkI.setMatrixAt(j++, m); } }
  // chalk "1" and the X being drawn
  const oneTex = (() => { const c = canvas(256, 256), g = c.getContext('2d'); g.font = 'bold 200px Pop'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(250,248,240,.95)'; g.fillText('1', 128, 140);
    g.globalCompositeOperation = 'destination-out'; const r = rngL(3); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${r() * .6})`; g.fillRect(r() * 256, r() * 256, 3, 2); } return mkTex(c); })();
  const chalkOne = reg(new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), new THREE.MeshStandardMaterial({ map: oneTex, transparent: true, depthWrite: false, roughness: 1, emissive: '#ffffff', emissiveIntensity: .1 })));
  chalkOne.rotation.set(-PI / 2, 0, PI); chalkOne.scale.setScalar(1.4); chalkOne.position.set(3.2, .05, 29.8);
  const drawX = [0, 1].map(s => reg(box(.95, .03, .14, chalkM, 0, .05, 0)));

  // =================== CLOCK HANDS ===================
  tower.children.forEach(o => { if (o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01 && o.position.y > 35) o.visible = false; });
  const handM = mat('#1e1a18'); const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(0, 35, 5.2); minH.position.set(0, 35, 5.25);
  hourH.add(box(.42, 1.9, .1, handM, 0, .85, 0)); minH.add(box(.3, 2.8, .1, handM, 0, 1.25, 0)); tower.add(hourH); tower.add(minH);
  function setClock(h, m) { minH.rotation.z = -m / 60 * PI * 2; hourH.rotation.z = -((h % 12) + m / 60) / 12 * PI * 2; }

  // crown (final hook)
  const crown = reg(new THREE.Group());
  { const cm = new THREE.MeshStandardMaterial({ color: '#ffd86a', emissive: '#ffb21a', emissiveIntensity: 1.6, roughness: .3, metalness: .4, transparent: true });
    crown.userData.m = cm; for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; const b = box(.42, .38, .12, cm, Math.sin(a) * .78, 0, Math.cos(a) * .78); b.rotation.y = a; crown.add(b);
      if (i % 2 === 0) { const p = box(.2, .5, .1, cm, Math.sin(a) * .78, .4, Math.cos(a) * .78); p.rotation.set(0, a, PI / 4); crown.add(p); } } }
  const crownGlow = reg(glowSprite(new THREE.Color(1.6, 1.15, .4), 3.5));
  const burst = reg(glowSprite(new THREE.Color(1.3, 1.8, 2.2), 4));

  // =================== SKY (day) ===================
  let dayK = 0;
  const C = x => new THREE.Color(x);
  const DAY = { top: C('#3d7ad0'), mid: C('#8dbcec'), bot: C('#e4eefa'), fog: C('#cfdcec'), hs: C('#dfeaff'), hg: C('#8a8f9a') };
  function post() {
    if (dayK > 0) { const k = dayK, u = skyM.uniforms; u.top.value.lerp(DAY.top, k); u.mid.value.lerp(DAY.mid, k); u.bot.value.lerp(DAY.bot, k); u.stars.value *= 1 - k;
      scene.fog.color.lerp(DAY.fog, k); scene.fog.density = mix(scene.fog.density, .0018, k); hemi.color.lerp(DAY.hs, k); hemi.groundColor.lerp(DAY.hg, k); hemi.intensity = mix(hemi.intensity, 1.25, k);
      renderer.toneMappingExposure = mix(renderer.toneMappingExposure, .95, k); scene.userData.winMat.emissiveIntensity = mix(scene.userData.winMat.emissiveIntensity, .2, k);
      for (const l of lanterns) l.intensity = mix(l.intensity, 0, k); moon.material.opacity = moonCore.material.opacity = 0; sunGlow.material.opacity = mix(sunGlow.material.opacity, .5, k); }
  }
  // =================== HUD helpers ===================
  function toScreen(v) { const p = v.clone().project(camera); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; }
  function badge(a) {
    return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4));
      hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .83); hg.scale(z * s, z * s); hg.rotate(-.04);
      hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-250, -62, 500, 124, 30); hg.fill(); hg.stroke();
      hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('PART 2 SOON', 0, 6);
      hg.restore(); hg.textAlign = 'left'; };
  }
  function zzz(t, head) { return () => { const [x, y] = toScreen(head); const z = W / 1080; hg.save(); hg.textAlign = 'center'; hg.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) { const ph = (t * .7 + i / 3) % 1; const s = (50 + ph * 70) * z; hg.font = `bold ${s}px Pop`; hg.globalAlpha = Math.sin(ph * PI);
      const px = x + (60 + ph * 150 + Math.sin(ph * 9) * 20) * z, py = y - (40 + ph * 260) * z; hg.lineWidth = s * .18; hg.strokeStyle = '#1a1030'; hg.strokeText('Z', px, py); hg.fillStyle = '#bfe6ff'; hg.fillText('Z', px, py); }
    hg.restore(); hg.textAlign = 'left'; }; }
  // map (upper part of the screen)
  function mapHUD(lt) { // lt: 0 at 14.15
    return () => { const z = W / 1080; const show = eOut(clamp(lt / .35)); hg.save();
      hg.fillStyle = `rgba(8,6,16,${.45 * show})`; hg.fillRect(0, 0, W, H);
      hg.translate(W / 2, H * .3); hg.rotate(-.025); hg.scale(z * mix(.85, 1, show), z * mix(.85, 1, show)); hg.globalAlpha = show;
      const MW = 930, MH = 900;
      hg.shadowColor = 'rgba(0,0,0,.6)'; hg.shadowBlur = 40; hg.shadowOffsetY = 14; hg.fillStyle = '#ead7a8'; hg.beginPath(); hg.roundRect(-MW / 2, -MH / 2, MW, MH, 18); hg.fill(); hg.shadowColor = 'transparent';
      hg.strokeStyle = '#b39463'; hg.lineWidth = 8; hg.stroke();
      const r = rngL(12); hg.fillStyle = 'rgba(150,110,60,.12)'; for (let i = 0; i < 60; i++) { hg.beginPath(); hg.arc((r() - .5) * MW, (r() - .5) * MH, 10 + r() * 50, 0, 7); hg.fill(); }
      // map coords: world x,z -> map px (z up = toward top? house (z=33) at the top)
      const S = 11.5; const P = (x, zz) => [x * S, -zz * S + 60];
      hg.strokeStyle = '#8a6a3a'; hg.lineWidth = 5; hg.setLineDash([]); hg.beginPath(); hg.arc(...P(0, 0), 34 * S, 0, 7); hg.stroke();
      // houses ring
      hg.fillStyle = '#b08a55'; for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2 + .2; const [x, y] = P(Math.cos(a) * 37.5, Math.sin(a) * 37.5); if (Math.abs(a - PI / 2) < .12) continue; hg.save(); hg.translate(x, y); hg.rotate(a); hg.fillRect(-14, -18, 28, 36); hg.restore(); }
      // tower
      { const [x, y] = P(0, -36); hg.fillStyle = '#7a5a34'; hg.fillRect(x - 22, y - 22, 44, 44); }
      // her house
      const [hx, hy] = P(HX, 36.5); hg.fillStyle = '#c0503a'; hg.beginPath(); hg.moveTo(hx - 34, hy + 8); hg.lineTo(hx, hy - 28); hg.lineTo(hx + 34, hy + 8); hg.fill(); hg.fillStyle = '#e8c27a'; hg.fillRect(hx - 26, hy + 8, 52, 34);
      // trails (pencil dashes) + statues
      const ic = ['#5b6b8a', '#9a7a4a', '#5a7a6a'];
      ENDS.forEach((e, i) => { const s = START[i]; hg.strokeStyle = 'rgba(80,60,40,.7)'; hg.lineWidth = 5; hg.setLineDash([14, 12]); hg.beginPath(); hg.moveTo(...P(s.x, s.z)); hg.lineTo(...P(e.x, e.z)); hg.stroke(); });
      hg.setLineDash([]);
      // red extensions
      const ext = eIO(lin(.25, 1.9, lt));
      ENDS.forEach((e, i) => { const tgt = V(HX, 0, 35.5); const p = e.clone().lerp(tgt, ext); hg.strokeStyle = '#e0262b'; hg.lineWidth = 9; hg.lineCap = 'round'; hg.beginPath(); hg.moveTo(...P(e.x, e.z)); hg.lineTo(...P(p.x, p.z)); hg.stroke(); });
      ENDS.forEach((e, i) => { const [x, y] = P(e.x, e.z); hg.fillStyle = ic[i]; hg.strokeStyle = '#2a2018'; hg.lineWidth = 5; hg.beginPath();
        if (i === 0) { hg.moveTo(x - 22, y - 24); hg.lineTo(x + 22, y - 24); hg.lineTo(x + 22, y + 2); hg.quadraticCurveTo(x, y + 30, x, y + 30); hg.quadraticCurveTo(x - 22, y + 14, x - 22, y + 2); hg.closePath(); }
        else if (i === 1) { for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2, rr = k % 2 ? 18 : 28; hg.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } hg.closePath(); }
        else { hg.moveTo(x - 26, y + 22); hg.lineTo(x, y - 30); hg.lineTo(x + 26, y + 22); hg.closePath(); }
        hg.fill(); hg.stroke(); });
      // circle + label
      const circ = eOut(lin(3.3, 4.0, lt)); if (circ > 0) { hg.strokeStyle = '#e0262b'; hg.lineWidth = 12; hg.beginPath(); hg.ellipse(hx, hy + 6, 80, 66, -.1, -PI / 2, -PI / 2 + circ * PI * 2.1); hg.stroke(); }
      const lab = eBack(lin(4.1, 4.45, lt)); if (lab > 0) { hg.save(); hg.translate(hx + 150, hy - 90); hg.rotate(.12); hg.scale(lab, lab); hg.font = 'bold 82px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#e0262b'; hg.fillText('ME?!', 0, 0); hg.restore(); }
      // compass
      hg.fillStyle = '#7a5a34'; hg.font = 'bold 44px Pop'; hg.textAlign = 'center'; hg.fillText('N', MW / 2 - 70, -MH / 2 + 80); hg.beginPath(); hg.moveTo(MW / 2 - 70, -MH / 2 + 100); hg.lineTo(MW / 2 - 84, -MH / 2 + 150); hg.lineTo(MW / 2 - 56, -MH / 2 + 150); hg.fill();
      hg.restore(); hg.textAlign = 'left'; hg.setLineDash([]); };
  }
  function doBurst(p, k, size = 6) { if (k <= 0) return; burst.visible = true; burst.position.copy(p); burst.scale.setScalar(size * (1 + (1 - k) * .8)); burst.material.opacity = k * .5; }
  function dustAt(t, p, t0, R = 6) { if (t < t0) return; dust.visible = true; const e = eOut(lin(t0, t0 + .9, t)); dust.material.opacity = .55 * (1 - lin(t0 + .3, t0 + 1.5, t));
    updParticles(dust, (s, i) => { const a = s[0] * PI * 2, rr = (.3 + s[1]) * R * e; return [p.x + Math.cos(a) * rr, .2 + s[2] * 1.6 * e, p.z + Math.sin(a) * rr]; }); }

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 2.0, 'IN THIS TOWN, THE *STATUES*...'], [2.05, 3.9, 'TAKE *ONE STEP* EVERY NIGHT.'],
    [3.95, 5.6, 'NOBODY HAS *EVER* SEEN THEM MOVE.'], [5.65, 7.3, 'WE JUST DRAW *CHALK* LINES.'], [7.35, 9.0, '*100 YEARS* OF CHALK.'],
    [9.05, 10.8, 'BUT NOBODY ASKED *WHERE*...'], [10.85, 12.4, 'THEY WERE *GOING*.'], [12.45, 14.1, 'SO I GOT A *MAP*.'],
    [14.15, 15.8, 'I DREW *THREE* LINES...'], [15.85, 17.4, 'THEY ALL *MEET*...'], [17.45, 19.0, 'AT *ONE* HOUSE.'], [19.05, 20.5, '*MINE.*'],
    [20.55, 22.1, 'I TOLD MY *DAD*.'], [22.15, 24.0, 'HE SAID: *"COINCIDENCE."*'], [24.05, 25.6, 'I COUNTED THE *STEPS* LEFT.'], [25.65, 27.0, '*ONE.*'],
    [27.05, 28.7, 'THAT NIGHT, I *DIDN\'T* SLEEP.'], [28.75, 30.2, '*MIDNIGHT.*'], [30.25, 31.6, '*THUMP.*'], [31.65, 33.0, '*THUMP!*'],
    [33.05, 34.8, '*KNOCK. KNOCK.*'], [34.85, 36.5, 'DAD WAS *SNORING*.'], [36.55, 38.2, 'SO I OPENED THE *DOOR*.'],
    [38.25, 39.9, 'THREE STATUES... *BOWING*.'], [39.95, 41.5, 'THEIR EYES *OPENED*.'], [41.55, 44.6, '"WE FOUND YOU... *YOUR MAJESTY.*"'],
    [44.65, 46.6, 'MY... *WHAT?!*'],
  ];
  const DURATION = 48.3;
  const SEGMENTS = [0, 3.95, 7.35, 10.85, 14.15, 19.05, 22.15, 25.65, 28.75, 31.65, 34.85, 38.25, 41.55, 44.65, 48.3];

  const KIDS = [0, 3, 6, 8];
  function setStatuesDay() { place(knight, K0.x, 0, K0.z, 0); poseAvatar(knight, {}); knight.userData.sword.rotation.x = 0; setEyes(knight, 0, 0);
    place(lion, L0.x, 0, L0.z, .35); poseLion({}); setEyes(lion, 0, 0); place(wizard, W0.x, 0, W0.z, -.45); poseAvatar(wizard, {}); setEyes(wizard, 0, 0);
    knight.userData.armR.rotation.x = -.15; wizard.userData.armL.rotation.x = -.25; }
  function setStatuesNight(k1, k2) { // k1: knight's last step (0..1), k2: lion+wizard last step
    const kk = eIO(k1), k2e = eIO(k2);
    place(knight, mix(K0.x, K1.x, kk), 0, mix(K0.z, K1.z, kk), mix(0, .02, kk)); stepPose(knight, k1 > 0 && k1 < 1 ? k1 : 0, 'k'); knight.userData.armR.rotation.x -= .15;
    place(lion, mix(L0.x, L1.x, k2e), 0, mix(L0.z, L1.z, k2e), mix(.35, .45, k2e)); stepPose(lion, k2 > 0 && k2 < 1 ? k2 : 0, 'lion');
    place(wizard, mix(W0.x, W1.x, k2e), 0, mix(W0.z, W1.z, k2e), mix(-.45, -.5, k2e)); stepPose(wizard, k2 > 0 && k2 < 1 ? k2 : 0, 'w'); wizard.userData.armL.rotation.x -= .25;
    for (const s of statues) setEyes(s, 0, 0);
  }
  function bowPose(b, up = 0) { // b: 0..1, up: heads lift to look at me
    const kb = eIO(clamp(b * 1.3)), lb = eIO(clamp(b * 1.3 - .15)), wb = eIO(clamp(b * 1.3 - .3));
    place(knight, KB.x, -1.55 * kb, KB.z, .3); poseAvatar(knight, { pitch: .35 * kb - .75 * up }); const u = knight.userData;
    u.legL.rotation.x = -1.25 * kb; u.legR.rotation.x = .95 * kb; knight.rotation.x = .18 * kb * (1 - .7 * up); u.armR.rotation.set(-1.25 * kb, 0, 0); u.sword.rotation.x = 1.25 * kb; u.armL.rotation.set(-.3 * kb, 0, -.2 * kb);
    place(lion, L1.x, 0, L1.z, .45); poseLion({ front: -.9 * lb, crouch: 1.0 * lb, lean: .28 * lb, neck: .35 * lb - .5 * up, hp: .3 * lb - .35 * up });
    place(wizard, W1.x, 0, W1.z, -.5); poseAvatar(wizard, { pitch: .4 * wb - .7 * up }); wizard.rotation.x = .3 * wb * (1 - .6 * up); wizard.userData.armR.rotation.set(-1.3 * wb, 0, -.5 * wb); wizard.userData.armL.rotation.x = -.25;
  }

  function frame(t) {
    for (const o of mine) o.visible = false;
    let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .6;
    dayK = 0; setClock(9, 12); dust.material.size = 1.8; E.gold.intensity = 0;
    if (t < 2.05) { // A: low angle on the Knight mid-step at night, eye slits glowing, STOMP
      const k = lin(-.2, .95, t), land = t > .95;
      place(knight, 0, 0, mix(-1.5, 0, eIO(clamp(k))), 0); stepPose(knight, clamp(k), 'k'); knight.userData.armR.rotation.x -= .15;
      setEyes(knight, .12 + .05 * Math.sin(t * 6), 1);
      chalkI.visible = true;
      const pb = t * .5; cam(V(2.6 - pb * .3, .9, 10.5 - pb), V(-.6, 8.4, -1), 56);
      keyFrom(4, 2, -3, 1.3, '#cfdcff'); rim(V(-30, 40, -60), V(0, 8, 0), 3.4, '#9fc0ff');
      if (land) { dustAt(t, V(.5, 0, 1.3), .95, 7); shk = .35 * Math.exp(-(t - .95) * 5); flash = .12 * Math.exp(-(t - .95) * 10); }
    } else if (t < 3.95) { // B: wide night: all three take a step in sequence
      const lt = t - 2.05;
      const kL = lin(.0, .45, lt), kW = lin(.45, .9, lt), kK = lin(.85, 1.3, lt);
      place(lion, -10, 0, mix(-4, -2, eIO(kL)), .2); stepPose(lion, kL < 1 ? kL : 0, 'lion'); setEyes(lion, .12, 1);
      place(wizard, 10, 0, mix(-6, -4, eIO(kW)), -.2); stepPose(wizard, kW < 1 ? kW : 0, 'w'); wizard.userData.armL.rotation.x -= .25; setEyes(wizard, .12, 1);
      place(knight, 0, 0, mix(0, 2.2, eIO(kK)), 0); stepPose(knight, kK < 1 ? kK : 0, 'k'); knight.userData.armR.rotation.x -= .15; setEyes(knight, .12, 1);
      chalkI.visible = true;
      cam(V(-2 + lt * .6, 8.5, 30), V(0, 6.5, -4), 52);
      keyFrom(-6, 8, 6, 1.4, '#cfdcff'); rim(V(-30, 50, -80), V(0, 6, 0), 3.2, '#9fc0ff');
      for (const [t0, p] of [[.45, V(-10, 0, -2)], [.9, V(10, 0, -4)], [1.3, V(0, 0, 2.2)]]) if (lt > t0 && lt < t0 + 1.2) { dustAt(lt, p, t0, 5); shk = Math.max(shk, .18 * Math.exp(-(lt - t0) * 6)); }
    } else if (t < 5.65) { // C (day): nobody has ever seen them move — kids stare, one pokes the lion with a stick
      const lt = t - 3.95; dayK = 1; env = 2; setStatuesDay(); setHouse({}); chalkI.visible = true;
      const ks = [[-10.5, 17.5], [-5.5, 17], [-2.4, 19.5], [-11.5, 21.5]];
      KIDS.forEach((ci, j) => { const c = crowd[ci], [x, z] = ks[j]; place(c, x, 0, z, faceTo(x, z, L0.x, L0.z + 1)); poseAvatar(c, { expr: j === 2 ? 'determined' : j === 1 ? 'worried' : 'neutral', pitch: -.25, bob: Math.sin(t * 2 + j) * .02 }); });
      const poker = crowd[KIDS[2]]; const pk = Math.max(0, Math.sin(lt * 7)) * sm(.3, .6, lt); poker.userData.armR.rotation.set(-1.4 - pk * .2, 0, 0);
      cam(V(-16 + lt * .4, 6.2, 3.5), V(-6, 4.0, 21), 50);
      keyFrom(-4, 8, -6, 1.6, '#fff4e0'); rim(V(20, 30, 60), V(-6, 4, 22), 1.6, '#ffe0b0');
    } else if (t < 7.35) { // D (day): I draw a chalk X behind the knight's heel
      const lt = t - 5.65; dayK = 1; env = 2; setStatuesDay(); setHouse({}); chalkI.visible = true;
      const hx = 3.4, hz = 23.0; heroAt(hx, hz, -PI / 2, { sit: true, expr: 'determined', pitch: .45 }, { y: -1.05, chalk: 1 });
      const dr = Math.sin(lt * 9) * .25; hero.userData.armR.rotation.set(-1.0 + dr * .3, 0, dr); hero.userData.armL.rotation.set(-.4, 0, -.3);
      const xp = V(1.9, .05, 23.4); drawX.forEach((m, i) => { m.visible = true; m.position.copy(xp); m.rotation.set(0, i ? .78 : -.78, 0); m.scale.x = clamp(lin(i ? .9 : .1, i ? 1.5 : .7, lt)); });
      cam(V(-5.0, 3.8, 17.6 + lt * .2), V(2.6, 2.4, 23.2), 50);
      keyFrom(-4, 6, -3, 1.7, '#fff4e0'); rim(V(20, 30, 60), V(0, 3, 24), 1.8, '#ffe0b0');
    } else if (t < 9.05) { // E (day): aerial — 100 years of chalk trails
      const lt = t - 7.35; dayK = 1; env = 2; setStatuesDay(); setHouse({}); chalkI.visible = true;
      const a = -.25 + lt * .08; cam(V(Math.sin(a) * 28 + 2, 62 - lt * 2, -Math.cos(a) * 28 - 6), V(1, 0, 6), 54);
      keyFrom(-10, 30, -6, 1.4, '#fff4e0'); rim(V(20, 60, 60), V(0, 0, 0), 1.4, '#ffe0b0');
    } else if (t < 10.85) { // F (day): close on me, looking up at the knight
      const lt = t - 9.05; dayK = 1; env = 2; setStatuesDay(); setHouse({}); chalkI.visible = true;
      const hx = 7.5, hz = 16.0; heroAt(hx, hz, faceTo(hx, hz, K0.x, K0.z), { expr: lt > .8 ? 'determined' : 'neutral', pitch: -.38, yaw: lt > .8 ? 0 : .15 });
      cam(V(hx - 3.3, 4.5, hz + 4.6 - lt * .3), V(hx, 5.4, hz), 46);
      keyFrom(-3, 3, 4, 1.7, '#fff4e0'); rim(V(-20, 30, -40), V(hx, 5, hz), 1.8, '#ffe0b0');
    } else if (t < 12.45) { // G (day): ground-level dolly along the chalk trail to the knight's heel
      const lt = t - 10.85; dayK = 1; env = 2; setStatuesDay(); setHouse({}); chalkI.visible = true;
      cam(V(1.6, .9, 11 + lt * 3.2), V(.4, 4.5 + lt * 1.5, 26), 54);
      keyFrom(-4, 6, -3, 1.6, '#fff4e0'); rim(V(20, 30, 60), V(0, 3, 24), 1.8, '#ffe0b0');
    } else if (t < 19.05) { // H + map: I got a map (hero with the map; HUD map appears at 14.15)
      const lt = t - 12.45; dayK = 1; env = 2; setStatuesDay(); setHouse({}); chalkI.visible = true;
      const hx = 6.6, hz = 14.0; heroAt(hx, hz, PI + .25, { expr: lt > .5 ? 'determined' : 'smile', pitch: .25 });
      hero.userData.armL.rotation.set(-1.25, 0, .15); hero.userData.armR.rotation.set(-1.25, 0, -.15);
      mapProp.visible = true; mapProp.position.copy(V(hx, 0, hz)).add(V(Math.sin(PI + .25) * 1.5, 2.9, Math.cos(PI + .25) * 1.5)); mapProp.rotation.set(-.9, PI + .25, 0); mapProp.scale.set(mix(.2, 1, eOut(lin(.1, .6, lt))), 1, 1);
      cam(V(hx - 2.6, 7.6, hz - 6.2 + lt * .15), V(hx, 3.8, hz), 50);
      keyFrom(-3, 6, -4, 1.7, '#fff4e0'); rim(V(-20, 30, 40), V(hx, 5, hz), 1.8, '#ffe0b0');
      if (t >= 14.15) extra = mapHUD(t - 14.15);
    } else if (t < 20.55) { // J (day): MINE — shock zoom with my house behind me
      const lt = t - 19.05; dayK = 1; env = 2; setStatuesDay(); setHouse({}); chalkI.visible = true;
      const hx = 7.6, hz = 30.0; heroAt(hx, hz, PI + .05, { expr: 'shock', armsOut: .35 * eOut(lin(0, .2, lt)), pitch: -.08 });
      const z = eOut(lin(0, .25, lt)); cam(V(hx + .3, 5.6, hz - mix(12, 6.5, z)), V(hx, 5.6, hz), 50);
      keyFrom(-3, 4, -6, 1.7, '#fff4e0'); rim(V(-20, 30, 50), V(hx, 5, hz), 2.0, '#ffe0b0');
      flash = .3 * Math.exp(-lt * 9); shk = .12 * Math.exp(-lt * 6);
    } else if (t < 22.15) { // K (day): I told my dad
      const lt = t - 20.55; dayK = 1; env = 2; setStatuesDay(); setHouse({ door: .9 }); chalkI.visible = true;
      dadAt(HX + .2, 0, HZ - 1.0, PI, { expr: 'smile', pitch: .12 }, { mug: 1 }); dad.userData.armR.rotation.set(-1.2, 0, .2);
      const hx = 7.8, hz = 30.0; heroAt(hx, hz, faceTo(hx, hz, HX, HZ - 1), { expr: 'worried', pitch: -.2, bob: Math.abs(Math.sin(t * 8)) * .08 });
      hero.userData.armL.rotation.set(-1.6 - .2 * Math.sin(t * 10), 0, -.9);
      cam(V(6.6, 5.4, 17.5 + lt * .3), V(6.2, 5.4, 31), 50);
      keyFrom(-3, 5, -6, 1.6, '#fff4e0'); rim(V(-20, 30, 50), V(6, 5, 30), 1.8, '#ffe0b0');
    } else if (t < 24.05) { // L (day): "Coincidence." — Dad sips, calm; the knight looms right behind me
      const lt = t - 22.15; dayK = 1; env = 2; setStatuesDay(); setHouse({ door: .9 }); chalkI.visible = true;
      const sip = sm(.35, .7, lt) * (1 - sm(1.3, 1.6, lt));
      dadAt(HX + .2, 0, HZ - 1.0, PI, { expr: sip > .5 ? 'laugh' : 'smile', pitch: -.15 * sip }, { mug: 1 }); dad.userData.armR.rotation.set(-1.2 - .55 * sip, 0, .2 + .35 * sip);
      cam(V(7.0, 6.0, 24.6 + lt * .2), V(4.2, 6.1, 32), 44);
      keyFrom(-2, 4, -6, 1.6, '#fff4e0'); rim(V(-20, 30, 50), V(5, 6, 32), 1.8, '#ffe0b0');
    } else if (t < 25.65) { // M (day): counting steps — heel to toe from the knight to our door
      const lt = t - 24.05; dayK = 1; env = 2; setStatuesDay(); setHouse({}); chalkI.visible = true;
      const k = lt / 1.6, hx = mix(1.6, 3.6, k), hz = mix(27.4, 31.0, k);
      heroAt(hx, hz, faceTo(1.6, 27.4, 3.6, 31.0), { expr: 'determined', walk: lt * 9, walkAmp: .35, pitch: .3, armsOut: .45 });
      cam(V(13, 4.2, 29.6 - lt * .3), V(2.6, 3.0, 29.2), 50);
      keyFrom(-4, 5, -2, 1.6, '#fff4e0'); rim(V(20, 30, 60), V(2, 3, 29), 1.8, '#ffe0b0');
    } else if (t < 27.05) { // N (day): ONE. (chalk 1 between the heel and the doorstep, overhead)
      const lt = t - 25.65; dayK = 1; env = 2; setStatuesDay(); setHouse({}); chalkI.visible = true; chalkOne.visible = true;
      chalkOne.material.opacity = eOut(lin(0, .25, lt));
            const z = eOut(lin(0, .3, lt)); cam(V(3.25, mix(11, 6.5, z), 27.4), V(3.2, 0, 29.9), 50);
      keyFrom(-4, 10, -2, 1.6, '#fff4e0'); rim(V(20, 30, 60), V(2, 0, 29), 1.4, '#ffe0b0');
      flash = .2 * Math.exp(-lt * 9);
    } else if (t < 28.75) { // O (night): I didn't sleep — me in the window, statues dark in the foreground
      const lt = t - 27.05; env = 0; setStatuesNight(0, 0); setHouse({ night: 1 }); chalkI.visible = true;
      const [a, b, c] = WIN.hero; heroAt(HX + (a + b) / 2, HZ + 1.3, PI, { expr: 'worried', pitch: .05, yaw: Math.sin(t * 1.5) * .15 }, { y: c - 3.95 + .35, noBlob: 1 });
      hero.userData.armL.rotation.set(-1.3, 0, .35); hero.userData.armR.rotation.set(-1.3, 0, -.35);
      cam(V(8.2, 6.0, 20.5 + lt * .35), V(7.9, 4.9, 33), 44);
      keyFrom(0, 2, -6, .9, '#cfdcff'); rim(V(-30, 40, -60), V(0, 6, 24), 2.6, '#9fc0ff');
    } else if (t < 30.25) { // P: midnight
      const lt = t - 28.75, strike = lt > .5; setClock(strike ? 12 : 11, strike ? 0 : 59);
      cam(V(4.5, 31.5, -21 - lt * 1.0), V(0, 35.2, -45), 34);
      keyFrom(2, -4, 6, 1.0, '#ffe7b0'); rim(V(0, 10, -10), V(0, 35, -45), 1.5, '#ffe7b0');
      flash = strike ? .2 * Math.exp(-(lt - .5) * 8) : 0; shk = strike ? .25 * Math.exp(-(lt - .5) * 5) : 0;
    } else if (t < 31.65) { // Q: THUMP — the knight's last step lands at our doorstep
      const lt = t - 30.25; const k1 = lin(-.4, .35, lt); setStatuesNight(k1, 0); setHouse({ night: 1 }); chalkI.visible = true;
      cam(V(8.4, 1.1, 24.6), V(2.2, 2.6, 30.0), 56);
      keyFrom(2, 3, 2, 1.2, '#ffd0a0'); rim(V(-30, 40, -60), V(3, 4, 28), 3.0, '#9fc0ff');
      if (lt > .35) { dustAt(lt, V(K1.x + 1.0, 0, K1.z + .6), .35, 5); shk = .45 * Math.exp(-(lt - .35) * 5); flash = .1 * Math.exp(-(lt - .35) * 10); }
    } else if (t < 33.05) { // R: THUMP! — me in the window, everything shakes; the other two land
      const lt = t - 31.65; const k2 = lin(-.3, .3, lt); setStatuesNight(1, k2); setHouse({ night: 1 }); chalkI.visible = true;
      const [a, b, c] = WIN.hero; heroAt(HX + (a + b) / 2, HZ + 1.3, PI, { expr: lt > .3 ? 'shock' : 'worried', pitch: -.05 }, { y: c - 3.95 + .35, noBlob: 1 });
      hero.userData.armL.rotation.set(-.6, 0, .1); hero.userData.armR.rotation.set(-.6, 0, -.1);
      cam(V(8.4, 5.2, 27.3), V(8.2, 5.0, 33), 42);
      keyFrom(0, 2, -6, 1.0, '#cfdcff'); rim(V(-30, 40, -60), V(0, 6, 24), 2.6, '#9fc0ff');
      if (lt > .3) { shk = .5 * Math.exp(-(lt - .3) * 4.5); flash = .1 * Math.exp(-(lt - .3) * 10); dustAt(lt, V(9.5, 0, 28.5), .3, 4); }
    } else if (t < 34.85) { // S: KNOCK KNOCK — the knight's stone fist on our door
      const lt = t - 33.05; setStatuesNight(1, 1); setHouse({ night: 1 }); chalkI.visible = true;
      const kn = [.25, .85].reduce((s, t0) => s + Math.exp(-Math.max(0, lt - t0) * 14) * (lt > t0 ? 1 : 0), 0);
      const u = knight.userData; poseAvatar(knight, { pitch: .1 }); u.armR.rotation.set(-.9 + .3 * Math.max(0, Math.sin((lt - .05) * PI / .3)) * (lt < 1.2 ? 1 : 0), 0, .12); knight.rotation.x = .12;
      cam(V(10.2, 4.0, 27.8), V(4.0, 5.2, 32.4), 48);
      keyFrom(3, 3, 2, 1.2, '#ffd0a0'); rim(V(-30, 40, -60), V(3, 4, 28), 3.0, '#9fc0ff');
      shk = .22 * kn; doorPivot.rotation.y = -.02 * kn;
    } else if (t < 36.55) { // T: Dad was snoring (upper window)
      const lt = t - 34.85; setStatuesNight(1, 1); setHouse({ night: 1 }); chalkI.visible = true;
      const [a, b, c, d] = WIN.up2; const dx = HX + (a + b) / 2, dz = HZ + 1.5;
      const snore = Math.sin(t * 3.2);
      dadAt(dx, (c + d) / 2 - 1.2 * 4.75 + .3, dz, PI, { expr: 'laugh', pitch: -.45 - .05 * snore, roll: .2 }, { cap: 1 });
      dad.userData.armL.rotation.set(-.3, 0, -.2); dad.userData.armR.rotation.set(-.3, 0, .2);
      const head = V(dx, (c + d) / 2 + .6, dz - .8);
      cam(V(dx - .4, 9.2, 24.0 + lt * .3), V(dx, 8.9, HZ), 40);
      keyFrom(0, 2, -6, .9, '#cfdcff'); rim(V(-30, 40, -60), V(0, 6, 24), 2.4, '#9fc0ff');
      extra = zzz(t, head);
    } else if (t < 38.25) { // U: so I opened the door — from inside, looking out past me
      const lt = t - 36.55; setStatuesNight(1, 1); for (const s of statues) setEyes(s, 0, 0); setHouse({ night: 1, door: lin(.25, 1.35, lt), spill: lin(.25, 1.2, lt) }); chalkI.visible = true;
      heroAt(HX, HZ + 1.2 - 1.0 * eIO(lin(.7, 1.6, lt)), PI, { expr: 'worried', pitch: -.35, walk: lt * 6 * (lt > .7 && lt < 1.6 ? 1 : 0), walkAmp: .3 }); hero.userData.armR.rotation.set(-1.3 * (1 - lin(.8, 1.3, lt)), 0, 0);
      cam(V(10.0, 3.9, 27.4 + lt * .2), V(4.4, 3.7, 33), 48);
      keyFrom(2, 3, 2, 1.0, '#ffd0a0'); rim(V(-30, 40, -60), V(3, 6, 28), 3.0, '#9fc0ff');
    } else if (t < 39.95) { // V: three statues... bowing
      const lt = t - 38.25; bowPose(lin(.0, 1.3, lt)); for (const s of statues) setEyes(s, 0, 0); setHouse({ night: 1, door: 1, spill: 1 }); chalkI.visible = true;
      heroAt(HX, HZ - .4, PI, { expr: 'shock', pitch: -.2, armsOut: .15 });
      cam(V(3.0, 12.5 - lt * .4, 12.5 + lt * .5), V(3.4, 4.6, 29), 50);
      keyFrom(-6, 8, -6, 1.5, '#cfdcff'); rim(V(4.5, 6, 40), V(3, 4, 26), 2.6, '#ffc080');
    } else if (t < 41.55) { // W: their eyes OPENED
      const lt = t - 39.95; bowPose(1, eIO(lin(.1, .5, lt))); setHouse({ night: 1, door: 1, spill: 1 }); chalkI.visible = true;
      const op = eOut(lin(.15, .4, lt)); setEyes(knight, op, 1); setEyes(lion, eOut(lin(.55, .8, lt)), 1); setEyes(wizard, eOut(lin(.65, .9, lt)), 1);
      knight.updateMatrixWorld(true); const hd = V(0, .78, .3); knight.userData.head.localToWorld(hd);
      if (lt < .75) cam(hd.clone().add(V(Math.sin(.3) * 6.2 + .6, -.9, Math.cos(.3) * 6.2)), hd, 40);
      else { wizard.updateMatrixWorld(true); const wh = V(0, .7, .3); wizard.userData.head.localToWorld(wh); const k = eOut(lin(.75, 1.6, lt)); cam(wh.clone().add(V(-.48 * mix(6.0, 7.0, k) - .8, -.5, .88 * mix(6.0, 7.0, k))), wh.clone().add(V(0, -.3, 0)), 46); }
      keyFrom(1, 1, 2, 1.0, '#ffc080'); rim(V(-30, 40, -60), V(3, 6, 28), 2.6, '#9fc0ff');
      flash = lt > .15 ? .25 * Math.exp(-(lt - .15) * 8) : 0; doBurst(hd, 1 - lin(.15, .7, lt), 5); E.gold.color.set('#7fd8ff'); E.gold.position.copy(hd).add(V(0, 0, 2)); E.gold.intensity = 4 * op;
    } else if (t < 44.65) { // X: "We found you... Your Majesty." — over my shoulder to the kneeling knight
      const lt = t - 41.55; bowPose(1, 1); setHouse({ night: 1, door: 1, spill: 1, lamp: 3 }); chalkI.visible = true;
      const pulse = .85 + .15 * Math.sin(t * 9) * (lt < 2.8 ? 1 : 0); for (const s of statues) setEyes(s, 1, pulse);
      heroAt(4.4, 32.0, faceTo(4.4, 32.0, KB.x, KB.z), { expr: 'shock', pitch: -.4 });
      cam(V(8.6, 6.2, 32.6 - lt * .12), V(1.0, 7.3, 27.0), 50);
      keyFrom(1, 2, 2, 1.0, '#ffc080'); rim(V(-30, 40, -60), V(3, 6, 28), 2.6, '#9fc0ff');
      E.gold.color.set('#7fd8ff'); E.gold.position.set(KB.x + 1, 7.5, KB.z + 2.5); E.gold.intensity = 10 * pulse;
      shk = .04 * Math.sin(t * 9) * (lt < 2.8 ? 1 : 0);
    } else { // Y: My... WHAT?! — close on me; a faint gold crown shimmers above my head; PART 2 SOON
      const lt = t - 44.65; bowPose(1, 1); for (const s of statues) setEyes(s, 1, 1); setHouse({ night: 1, door: 1, spill: 1, lamp: 3 }); chalkI.visible = true;
      heroAt(4.4, 32.0, faceTo(4.4, 32.0, 6.4, 27.0), { expr: lt > .45 ? 'shock' : 'worried', pitch: lt > 1.3 ? -.45 : -.1, armsOut: lt > .45 ? .5 : .1 });
      const ca = eOut(lin(1.0, 1.8, lt)); crown.visible = ca > .01; crown.position.set(4.4, 6.55 + .08 * Math.sin(t * 3), 32.0); crown.rotation.y = t * .8; crown.scale.setScalar(.85 * mix(.6, 1, ca)); crown.userData.m.opacity = ca;
      crownGlow.visible = ca > .01; crownGlow.position.copy(crown.position); crownGlow.material.opacity = .35 * ca;
      const z = eOut(lin(.45, .7, lt)); cam(lerpV(V(7.4, 5.3, 25.5), V(6.3, 5.5, 27.4), z), V(4.4, 5.5 + .5 * ca, 32.0), 50);
      keyFrom(-2, 3, -6, 1.2, '#cfe8ff'); rim(V(HX, 6, HZ + 6), V(HX, 5, HZ), 2.4, '#ffc080');
      E.gold.color.set('#7fd8ff'); E.gold.position.set(HX, 6, HZ - 4); E.gold.intensity = 5;
      flash = lt > .45 ? .18 * Math.exp(-(lt - .45) * 9) : 0; shk = lt > .45 ? .1 * Math.exp(-(lt - .45) * 6) : 0;
      extra = badge(lin(2.05, 2.45, lt)); fade = lin(48.0, 48.3, t) * .6;
    }
    if (E.Q.get('top')) { cam(V(3, 60, 20), V(3, 0, 20.01), 45); extra = null; }
    return { flash, fade, extra, env, shk, bloomS, post };
  }
  // map prop (held paper)
  var mapProp; { const c = canvas(256, 192), g = c.getContext('2d'); g.fillStyle = '#ead7a8'; g.fillRect(0, 0, 256, 192); g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; g.beginPath(); g.arc(128, 100, 70, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(80,60,40,.7)'; g.setLineDash([8, 7]); g.lineWidth = 4; g.beginPath(); g.moveTo(128, 180); g.lineTo(128, 60); g.moveTo(30, 120); g.lineTo(100, 70); g.moveTo(226, 120); g.lineTo(160, 70); g.stroke();
    mapProp = reg(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.2), new THREE.MeshStandardMaterial({ map: mkTex(c), side: THREE.DoubleSide, roughness: .9 }))); }
  return { CAPS, DURATION, SEGMENTS, frame };
}
