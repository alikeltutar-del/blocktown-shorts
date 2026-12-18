// Story: In This Town, the Statues Take One Step Every Night (Part 2 of 2, final)
// The three statues walked 100 years to find her: she was the only one who ever asked WHERE they were going. "And now... HE is coming."
// The FOURTH statue, a 150-unit giant, also takes one step a night; tonight's step lands on the town. "Stop him!" Nobody moves: "We already
// took our step." Who made that rule? "The queen." "I'M the queen! TWO STEPS!" They catch his foot, but he's too heavy. Dad: "Coincidence."
// So she asks him, too: "Where are you going?" He stops. "To you. Sorry I'm late." He was carrying her castle. THE END.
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
    staff.position.set(0, -1.62, .15); u.armL.add(staff); u.staff = staff;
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
  // =================== CLOCK HANDS ===================
  tower.children.forEach(o => { if (o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01 && o.position.y > 35) o.visible = false; });
  const handM = mat('#1e1a18'); const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(0, 35, 5.2); minH.position.set(0, 35, 5.25);
  hourH.add(box(.42, 1.9, .1, handM, 0, .85, 0)); minH.add(box(.3, 2.8, .1, handM, 0, 1.25, 0)); tower.add(hourH); tower.add(minH);
  function setClock(h, m) { minH.rotation.z = -m / 60 * PI * 2; hourH.rotation.z = -((h % 12) + m / 60) / 12 * PI * 2; }
  // crown (final hook)
  const crown = reg(new THREE.Group());
  { const cm = new THREE.MeshStandardMaterial({ color: '#ffd86a', emissive: '#ffb21a', emissiveIntensity: 1.6, roughness: .3, metalness: .4, transparent: true });
    crown.userData.m = cm; const band = new THREE.CylinderGeometry(.74, .68, .34, 16, 1, true); cm.side = THREE.DoubleSide; crown.add(new THREE.Mesh(band, cm)); const ball = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, c = new THREE.ConeGeometry(.23, .62, 4); c.translate(0, .42, 0); const m = new THREE.Mesh(c, cm); m.position.set(Math.sin(a) * .7, 0, Math.cos(a) * .7); m.rotation.y = a; crown.add(m);
      const b = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), cm); b.position.set(Math.sin(a) * .7, .78, Math.cos(a) * .7); crown.add(b); const g = box(.17, .17, .08, mat(i % 2 ? '#ff3d6a' : '#2fc0d8', { roughness: .3 }), Math.sin(a + PI / 6) * .72, 0, Math.cos(a + PI / 6) * .72); g.rotation.set(0, a + PI / 6, PI / 4); crown.add(g); } }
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
  const KIDS = [0, 3, 6, 8];
  function setStatuesDay() { place(knight, K0.x, 0, K0.z, 0); poseAvatar(knight, {}); knight.userData.sword.rotation.x = 0; setEyes(knight, 0, 0);
    place(lion, L0.x, 0, L0.z, .35); poseLion({}); setEyes(lion, 0, 0); place(wizard, W0.x, 0, W0.z, -.45); poseAvatar(wizard, {}); setEyes(wizard, 0, 0);
    knight.userData.armR.rotation.x = -.15; wizard.userData.armL.rotation.x = -.25; }
  function bowPose(b, up = 0) { // b: 0..1, up: heads lift to look at me
    const kb = eIO(clamp(b * 1.3)), lb = eIO(clamp(b * 1.3 - .15)), wb = eIO(clamp(b * 1.3 - .3));
    place(knight, KB.x, -1.55 * kb, KB.z, .3); poseAvatar(knight, { pitch: .35 * kb - .75 * up }); const u = knight.userData;
    u.legL.rotation.x = -1.25 * kb; u.legR.rotation.x = .95 * kb; knight.rotation.x = .18 * kb * (1 - .7 * up); u.armR.rotation.set(-1.25 * kb, 0, 0); u.sword.rotation.x = 1.25 * kb; u.armL.rotation.set(-.3 * kb, 0, -.2 * kb);
    place(lion, L1.x, 0, L1.z, .45); poseLion({ front: -.9 * lb, crouch: 1.0 * lb, lean: .28 * lb, neck: .35 * lb - .5 * up, hp: .3 * lb - .35 * up });
    place(wizard, W1.x, 0, W1.z, -.5); poseAvatar(wizard, { pitch: .4 * wb - .7 * up }); wizard.rotation.x = .3 * wb * (1 - .6 * up); wizard.userData.armR.rotation.set(-1.3 * wb, 0, -.5 * wb); wizard.userData.armL.rotation.x = -.25;
  }
  function post2() { post(); if (fogK > 0) scene.fog.density = mix(scene.fog.density, .0012, fogK); }
  let fogK = 0;

  // =================== THE FOURTH STATUE (royal giant, ~150 units, carries the castle on his back) ===================
  const gTex = stoneTex.clone(); gTex.wrapS = gTex.wrapT = THREE.RepeatWrapping; gTex.needsUpdate = true;
  const gStone = new THREE.MeshStandardMaterial({ color: '#a39d92', map: gTex, roughness: .95, flatShading: true });
  const gDark = new THREE.MeshStandardMaterial({ color: '#7d776e', map: gTex, roughness: .95, flatShading: true });
  const gPad = new THREE.MeshStandardMaterial({ color: '#d8d3c8', map: gTex, roughness: .95, flatShading: true });
  const mossG = new THREE.MeshStandardMaterial({ color: '#6b8a3a', roughness: 1, flatShading: true });
  function uvBox(w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, S = 15) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const f = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const [a, b] = f[i >> 2]; uv.setXY(i, uv.getX(i) * a / S + x * .03, uv.getY(i) * b / S + y * .03); }
    g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; }
  const M = (gs, m) => new THREE.Mesh(E.mergeGeometries(gs), m);
  const giant = reg(new THREE.Group()); const GL1 = 44, GL2 = 42;
  const gHips = new THREE.Group(), gTorso = new THREE.Group(), gHead = new THREE.Group(); giant.add(gHips); gHips.add(gTorso);
  gHips.add(M([uvBox(42, 14, 24, 0, 0, 0)], gDark));
  { const r = rngL(31);
    gTorso.add(M([uvBox(36, 16, 22, 0, 12, 0), uvBox(52, 32, 28, 0, 33, 0), uvBox(22, 14, 26, -32, 45, 0, 0, 0, .12), uvBox(22, 14, 26, 32, 45, 0, 0, 0, -.12), uvBox(24, 8, 18, 0, 50, 0)], gStone));
    gTorso.add(M([uvBox(6, 40, 2, -15, 31, 14.6, 0, 0, .25), uvBox(6, 40, 2, 15, 31, 14.6, 0, 0, -.25), uvBox(54, 5, 30, 0, 18, 0)], gDark)); // harness straps that hold the castle
    // moss + a little tree on the shoulder
    const ms = []; for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; ms.push(uvBox(6 + r() * 8, 2 + r() * 2, 6 + r() * 10, s * (25 + r() * 14), 52.5 + r() * 1, (r() - .5) * 16)); } for (let i = 0; i < 9; i++) ms.push(uvBox(3 + r() * 4, 5 + r() * 9, 1.5, (r() - .5) * 46, 46 - r() * 5, 14.4)); gTorso.add(M(ms, mossG));
    const tr = new THREE.Group(); tr.position.set(34, 53, 4); tr.add(box(2.4, 10, 2.4, mat('#5a3a24'), 0, 5, 0)); tr.add(M([uvBox(13, 8, 13, 0, 13, 0), uvBox(9, 6, 9, 1, 19, 0)], mossG)); gTorso.add(tr);
    // royal emblem (crown) carved on the chest
    gTorso.add(M([uvBox(16, 4, 2, 0, 28, 14.6), uvBox(3.6, 9, 2, -6.2, 33, 14.6), uvBox(3.6, 11, 2, 0, 34, 14.6), uvBox(3.6, 9, 2, 6.2, 33, 14.6)], new THREE.MeshStandardMaterial({ color: '#c9a24a', map: gTex, roughness: .7, flatShading: true })));
    // head
    gTorso.add(gHead); gHead.position.set(0, 52, 5);
    gHead.add(M([uvBox(27, 25, 23, 0, 13, 0), uvBox(29.5, 6, 25.5, 0, 25.5, 0), uvBox(4, 15, 24, -14.5, 17, -1), uvBox(4, 15, 24, 14.5, 17, -1)], gStone));
    const cr = []; for (const x of [-11.5, -3.9, 3.9, 11.5]) { cr.push(uvBox(4.6, 5, 4.6, x, 30.5, 10)); cr.push(uvBox(4.6, 5, 4.6, x, 30.5, -10)); } for (const z of [-3.3, 3.3]) for (const s of [-1, 1]) cr.push(uvBox(4.6, 5, 4.6, s * 11.5, 30.5, z)); gHead.add(M(cr, gStone));
    gHead.add(M([uvBox(5.2, 7, 4.5, 0, 10.5, 13)], gStone)); // nose
    const bd = []; for (let i = 0; i < 26; i++) { const x = -12 + (i % 9) * 3, row = Math.floor(i / 9); bd.push(uvBox(3.4, 7 + r() * 5 - row, 2.6, x + (r() - .5), -1.5 - row * 4 + r() * 1.5 - Math.abs(x) * -.12, 11.2 - row * 1.2)); } gHead.add(M(bd, mossG)); }
  const gFaces = {}; for (const k of ['stern', 'oh', 'smile', 'talk']) { const c = canvas(512, 512), g = c.getContext('2d'); g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round'; const ink = 'rgba(40,34,30,.9)'; g.strokeStyle = ink; g.fillStyle = ink;
    if (k === 'smile') { g.lineWidth = 12; for (const x of [72, 184]) { g.beginPath(); g.moveTo(x - 28, 118); g.quadraticCurveTo(x, 78, x + 28, 118); g.stroke(); } g.lineWidth = 9; for (const x of [72, 184]) { g.beginPath(); g.moveTo(x - 28, 62); g.quadraticCurveTo(x, 46, x + 28, 62); g.stroke(); } g.lineWidth = 11; g.beginPath(); g.moveTo(74, 192); g.quadraticCurveTo(128, 246, 182, 192); g.stroke(); g.fillStyle = 'rgba(235,130,110,.45)'; for (const x of [40, 216]) { g.beginPath(); g.ellipse(x, 160, 20, 11, 0, 0, 7); g.fill(); } }
    else { g.lineWidth = 9; for (const x of [72, 184]) { g.beginPath(); g.moveTo(x - 26, 104); g.quadraticCurveTo(x, 118, x + 26, 104); g.stroke(); }
      g.lineWidth = 15; if (k === 'stern') { g.beginPath(); g.moveTo(36, 50); g.lineTo(106, 70); g.moveTo(220, 50); g.lineTo(150, 70); g.stroke(); } else { g.beginPath(); g.moveTo(40, 56); g.lineTo(104, 42); g.moveTo(216, 56); g.lineTo(152, 42); g.stroke(); }
      if (k === 'stern') { g.lineWidth = 10; g.beginPath(); g.moveTo(90, 208); g.lineTo(166, 208); g.stroke(); } else if (k === 'oh') { g.beginPath(); g.ellipse(128, 206, 17, 14, 0, 0, 7); g.fill(); } else { g.beginPath(); g.ellipse(128, 206, 34, 20, 0, 0, 7); g.fill(); } }
    gFaces[k] = mkTex(c); }
  const gFaceM = new THREE.MeshStandardMaterial({ map: gFaces.stern, transparent: true, depthWrite: false, roughness: 1 }); { const f = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), gFaceM); f.position.set(0, 12, 11.65); gHead.add(f); }
  const gGlow = eyeGlow(gHead, 'knight', 27, 13.5, 0, 14.6, 11.9); gGlow.material.fog = false; gGlow.material.toneMapped = false;
  const mkGArm = s => { const a = new THREE.Group(), f = new THREE.Group(); a.position.set(s * 34, 44, 0); gTorso.add(a); a.add(M([uvBox(15, 28, 16, s * 2, -14, 0)], gStone)); f.position.set(s * 2, -27, 0); a.add(f); f.add(M([uvBox(17, 24, 17, 0, -12, 0), uvBox(19, 14, 19, 0, -29, 1)], gDark)); f.add(M([uvBox(9, 3, 17.6, -2, -2, 0)], mossG)); a.userData.f = f; return a; };
  const gAL = mkGArm(-1), gAR = mkGArm(1);
  const mkGLeg = s => { const up = new THREE.Group(), lo = new THREE.Group(), ft = new THREE.Group(); giant.add(up, lo, ft);
    up.add(M([uvBox(18, GL1 + 6, 19, 0, -GL1 / 2, 0)], gStone)); lo.add(M([uvBox(16, GL2 + 4, 17, 0, -GL2 / 2, 0)], gDark)); lo.add(M([uvBox(19, 12, 21, 0, 0, 1)], gStone)); lo.add(M([uvBox(10, 12, 1.5, -2, -14, 8.8), uvBox(5, 18, 1.5, 4, -16, 8.8)], mossG));
    // foot: origin = sole centre
    const sole = [uvBox(21, 9, 33, 0, 6, 0), uvBox(20, 5, 20, 0, 12, -5)]; for (let i = 0; i < 3; i++) sole.push(uvBox(6.4, 7, 7, -7 + i * 7, 5, 18)); ft.add(M(sole, gStone));
    const pad = [uvBox(17, 2, 10, 0, .4, 6.5), uvBox(13, 2, 10, 0, .4, -8.5)]; for (let i = 0; i < 3; i++) pad.push(uvBox(5.6, 2, 5.6, -7 + i * 7, .4, 18)); ft.add(M(pad, gPad));
    ft.add(M([uvBox(5, 1.2, 4, 5, -.9, 4, 0, .5, 0), uvBox(4, 1.2, 3, -3, -.9, -9, 0, .2, 0)], mossG));
    { const w = mat('#f0e8d6'); const fn = new THREE.Group(); for (let i = 0; i < 5; i++) fn.add(box(.8, .5, 5, w, -3.4 + i * 1.7, 0, 0)); fn.add(box(9, .6, .8, w, 0, -.1, -1.2), box(9, .6, .8, w, 0, -.1, 1.4)); fn.position.set(-4, -.9, 6); fn.rotation.y = .5; ft.add(fn); } // a garden fence stuck under his foot
    return { up, lo, ft, s }; };
  const gLegL = mkGLeg(-1), gLegR = mkGLeg(1);
  const _dn = V(0, -1, 0);
  function ik(leg, hip, foot, bend) { const a = hip, b = foot.clone().add(V(0, 14, -5)); const d = b.clone().sub(a); let L = d.length(); const n = d.clone().normalize(); L = Math.min(L, GL1 + GL2 - .5);
    const x = (GL1 * GL1 - GL2 * GL2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, GL1 * GL1 - x * x)); const bd = bend.clone().addScaledVector(n, -bend.dot(n)).normalize(); const kn = a.clone().addScaledVector(n, x).addScaledVector(bd, h);
    leg.up.position.copy(a); leg.up.quaternion.setFromUnitVectors(_dn, kn.clone().sub(a).normalize()); leg.lo.position.copy(kn); leg.lo.quaternion.setFromUnitVectors(_dn, b.clone().sub(kn).normalize()); leg.ft.position.copy(foot); }
  // castle on his back (stays upright when he bends)
  const castle = new THREE.Group(); castle.position.set(0, 26, -32); gTorso.add(castle);
  const cWin = new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb450', emissiveIntensity: 0 });
  const cWall = new THREE.MeshStandardMaterial({ color: '#e6dcc8', map: gTex, roughness: .95, flatShading: true }), cRoof = mat('#c23b4a', { flatShading: true, roughness: .8 }), cGold = new THREE.MeshStandardMaterial({ color: '#ffd24a', emissive: '#ffb21a', emissiveIntensity: .35, metalness: .4, roughness: .4 });
  const cFlags = [];
  { const w = [uvBox(44, 30, 24, 0, 18, 0), uvBox(24, 30, 18, 0, 46, 0)]; for (let i = 0; i < 7; i++) for (const z of [-11, 11]) w.push(uvBox(4, 4, 3, -19.5 + i * 6.5, 35, z)); for (let i = 0; i < 4; i++) for (const z of [-8, 8]) w.push(uvBox(4, 4, 3, -9.6 + i * 6.4, 63, z));
    castle.add(M(w, cWall)); castle.add(M([uvBox(62, 5, 38, 0, 1, 0)], mat('#6b4428'))); const win = [];
    const tower1 = (x, z, r0, h, rh) => { const g = new THREE.CylinderGeometry(r0, r0 * 1.06, h, 8); g.translate(x, h / 2, z); castle.add(new THREE.Mesh(g, cWall)); const c = new THREE.ConeGeometry(r0 * 1.45, rh, 8); c.translate(x, h + rh / 2, z); castle.add(new THREE.Mesh(c, cRoof)); castle.add(box(.7, 10, .7, cGold, x, h + rh + 4, z));
      const fl = new THREE.Group(); fl.position.set(x, h + rh + 6.5, z); fl.add(box(8, 4.4, .4, cRoof, 4, 0, 0)); fl.add(box(2, 2, .6, cGold, 3.6, 0, 0)); castle.add(fl); cFlags.push(fl);
      for (let k = 0; k < 3; k++) for (const a of [0, PI / 2, -PI / 2, PI]) win.push(uvBox(2.6, 5, 1, x + Math.sin(a) * r0 * 1.0, h - 8 - k * 14, z + Math.cos(a) * r0 * 1.0, 0, a, 0)); };
    tower1(-24, 10, 7, 52, 17); tower1(24, 10, 7, 58, 17); tower1(-24, -10, 7, 60, 17); tower1(24, -10, 7, 50, 17); tower1(0, 0, 9, 78, 24);
    for (let i = 0; i < 5; i++) for (const z of [12.2, -12.2]) win.push(uvBox(3, 6, .8, -14 + i * 7, 22, z)); for (const s of [-1, 1]) for (const z of [-5, 5]) { win.push(uvBox(.8, 6, 3, s * 22.2, 20, z)); } for (const x of [-6, 6]) for (const z of [9.2, -9.2]) win.push(uvBox(3.4, 7, .8, x, 50, z));
    castle.add(M(win, cWin)); }
  // o: hips [x,y,z], fL/fR sole positions, lean, head pitch/yaw, arms, face, eyes 0..1.3, win 0..1
  const gCols = [gStone, gDark, mossG, cWall, cRoof].map(m => [m, m.color.clone()]);
  function setGiant(t, o = {}) { for (const [m, c] of gCols) m.color.copy(c).multiplyScalar(o.dark ?? 1); giant.visible = true; giant.position.set(0, 0, 0); giant.rotation.set(0, 0, 0); const h = o.hips || [0, 82, -70]; gHips.position.set(...h); gHips.rotation.set(0, o.twist || 0, 0); gTorso.rotation.set(o.lean || 0, 0, o.tilt || 0); gHead.rotation.set(o.pitch || 0, o.yaw || 0, o.roll || 0);
    castle.rotation.set(-(o.lean || 0), 0, -(o.tilt || 0)); const hp = V(...h);
    ik(gLegL, hp.clone().add(V(-13, -3, 0)), o.fL || V(-19, 0, -72), o.bL || V(0, .4, 1)); ik(gLegR, hp.clone().add(V(13, -3, 0)), o.fR || V(19, 0, -72), o.bR || V(0, .4, 1)); gLegR.ft.rotation.x = o.toe || 0; gLegL.ft.rotation.x = 0;
    gAL.rotation.set(o.aLx ?? -.1, 0, o.aLz ?? -.1); gAR.rotation.set(o.aRx ?? -.1, 0, o.aRz ?? .1); gAL.userData.f.rotation.x = o.eL ?? -.25; gAR.userData.f.rotation.x = o.eR ?? -.25;
    const fk = gFaces[o.face || 'stern']; if (gFaceM.map !== fk) { gFaceM.map = fk; gFaceM.needsUpdate = true; } const e = o.eyes ?? 1; gGlow.visible = e > .01; gGlow.scale.set(Math.min(1.15, Math.max(.9, e)), mix(.12, 1, Math.min(1.35, e)), 1); gGlow.material.opacity = clamp(.5 + e);
    cWin.emissiveIntensity = (o.win || 0) * 2.0; cGold.emissiveIntensity = .05 + .3 * (o.win || 0); cFlags.forEach((f, i) => { f.rotation.y = Math.sin(t * 5 + i) * .25; }); }
  const footShadow = reg(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: E.blobTex, transparent: true, depthWrite: false }))); footShadow.rotation.x = -PI / 2;
  function shadowAt(x, z, k) { footShadow.visible = true; footShadow.position.set(x, .06, z); footShadow.scale.set(34 * k, 52 * k, 1); footShadow.material.opacity = k; }
  // giant hand (palm) that carries her
  const palm = reg(new THREE.Group()); { const gs = [uvBox(15, 3.4, 13, 0, -1.7, 0)]; for (let i = 0; i < 4; i++) { gs.push(uvBox(3.3, 3.2, 7, -5.6 + i * 3.75, -1.5, 9.4, -.25)); gs.push(uvBox(3.2, 3, 4.5, -5.6 + i * 3.75, .6, 14, -.75)); } gs.push(uvBox(3.6, 3.4, 8, 9.2, -1, 1, -.1, .6)); palm.add(M(gs, gStone)); palm.add(M([uvBox(5, .6, 4, -4, .05, -3), uvBox(3, .6, 3, 5, .05, 4)], mossG)); }

  // day props: school sign, balcony
  const sign = reg(new THREE.Group()); { const c = canvas(512, 192), g = c.getContext('2d'); g.fillStyle = '#ffd24a'; g.fillRect(0, 0, 512, 192); g.strokeStyle = '#5a3a24'; g.lineWidth = 16; g.strokeRect(8, 8, 496, 176); g.fillStyle = '#2a1a14'; g.font = 'bold 104px Pop'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SCHOOL', 256, 104);
    sign.add(box(.5, 5.2, .5, mat('#5a3a24'), 0, 2.6, -.3)); sign.add(box(5.6, 2.2, .3, mat('#5a3a24'), 0, 4.9, 0)); const p = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.0), new THREE.MeshStandardMaterial({ map: mkTex(c), roughness: .8 })); p.position.set(0, 4.9, .17); sign.add(p); }
  const pack = new THREE.Group(); pack.add(RB(1.5, 1.6, .7, mat('#ff5a7a'), 0, -.05, -.85, .2)); pack.add(RB(1.1, .7, .4, mat('#d63d5e'), 0, -.35, -1.25, .12)); hero.userData.torso.add(pack);
  const BAL = V(0, 120, 0); const balcony = reg(new THREE.Group()); balcony.position.copy(BAL);
  { const gs = [uvBox(17, 1.2, 8, 0, -.6, 0, 0, 0, 0, 6), uvBox(17, .5, 1.0, 0, 2.5, 3.6, 0, 0, 0, 6)]; for (let i = 0; i < 8; i++) gs.push(uvBox(.8, 2.4, .8, -7.6 + i * 2.17, 1.2, 3.6, 0, 0, 0, 6)); balcony.add(M(gs, cWall));
    const tg = new THREE.CylinderGeometry(4, 4.2, 26, 8); tg.translate(-10.5, 3, -3); balcony.add(new THREE.Mesh(tg, cWall)); const cg = new THREE.ConeGeometry(5.8, 10, 8); cg.translate(-10.5, 21, -3); balcony.add(new THREE.Mesh(cg, cRoof));
    for (let i = 0; i < 3; i++) { const b = box(1.6, 2.6, .12, cRoof, -4.4 + i * 4.6, 1.1, 4.2); balcony.add(b); balcony.add(box(.6, .6, .1, cGold, -4.4 + i * 4.6, 1.3, 4.3)); } }

  // =================== HUD ===================
  function badge(txt, a) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4));
      hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .83); hg.scale(z * s, z * s); hg.rotate(-.04);
      hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-220, -62, 440, 124, 30); hg.fill(); hg.stroke();
      hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText(txt, 0, 6); hg.restore(); hg.textAlign = 'left'; }; }
  function doBurst(p, k, size = 6) { if (k <= 0) return; burst.visible = true; burst.position.copy(p); burst.scale.setScalar(size * (1 + (1 - k) * .8)); burst.material.opacity = k * .5; }
  function dustAt(t, p, t0, R = 6, hgt = 1.6) { if (t < t0) return; dust.visible = true; const e = eOut(lin(t0, t0 + .9, t)); dust.material.opacity = .55 * (1 - lin(t0 + .3, t0 + 1.6, t));
    updParticles(dust, (s, i) => { const a = s[0] * PI * 2, rr = (.3 + s[1]) * R * e; return [p.x + Math.cos(a) * rr, .2 + s[2] * hgt * e, p.z + Math.sin(a) * rr]; }); }
  const boomShk = (lt, t0, a, d = 4.5) => lt > t0 ? a * Math.exp(-(lt - t0) * d) : 0;
  function crownOn(t, a = 1, power = 0) { if (a <= .01) return; hero.updateMatrixWorld(true); const p = V(0, 2.12, -.05); hero.userData.head.localToWorld(p); crown.visible = true; crown.position.copy(p).add(V(0, .06 * Math.sin(t * 3), 0)); crown.rotation.set(0, t * .8, 0); crown.scale.setScalar(.95 + .12 * power); crown.userData.m.opacity = a; crown.userData.m.emissiveIntensity = .28 + .55 * power;
    crownGlow.visible = true; crownGlow.position.copy(crown.position); crownGlow.scale.setScalar(3 + 4 * power); crownGlow.material.opacity = .05 + .14 * power; }
  const head = (av, y = .78) => { av.updateMatrixWorld(true); const v = V(0, y, .3); av.userData.head.localToWorld(v); return v; };
  const gHeadW = () => { giant.updateMatrixWorld(true); const v = V(0, 13, 11); gHead.localToWorld(v); return v; };

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 1.5, 'IN THIS TOWN, THREE *STATUES*'], [1.55, 2.95, 'WALKED *100 YEARS*...'], [3.0, 4.2, 'JUST TO FIND *ME*.'], [4.25, 5.6, 'I ASKED: *"WHY ME?"*'],
    [5.65, 7.8, '"BECAUSE IN *100 YEARS*...'], [7.85, 10.3, 'ONLY *YOU* ASKED WHERE WE WERE GOING."'],
    [10.35, 12.1, '"AND NOW... *HE* IS COMING."'], [12.15, 12.95, '*"WHO?!"*'], [13.0, 14.75, '"THE *FOURTH* STATUE."'], [14.8, 15.95, 'THERE\'S A *FOURTH?!*'],
    [16.0, 17.3, '*THUMP.*'], [17.35, 19.05, 'HE TAKES *ONE STEP* A NIGHT, TOO.'], [19.1, 20.3, 'A *BIG* ONE.'], [20.35, 22.35, 'AND HE WAS STEPPING *ON US*.'],
    [22.4, 23.85, '"STATUES! *STOP HIM!*"'], [23.9, 25.05, 'NOBODY *MOVED*.'], [25.1, 27.15, '"WE ALREADY TOOK *OUR STEP.*"'], [27.2, 28.35, '"WHO MADE THAT *RULE?!*"'],
    [28.4, 29.75, '"...THE *QUEEN.*"'], [29.8, 30.9, '*"I\'M* THE QUEEN!"'], [30.95, 33.0, 'ROYAL ORDER: *TWO STEPS!*'],
    [33.05, 34.5, 'THEY *CAUGHT* HIS FOOT!'], [34.55, 35.8, 'BUT HE WAS TOO *HEAVY*.'], [35.85, 37.4, 'DAD: *"COINCIDENCE."*'], [37.45, 38.75, 'SO I ASKED *HIM*, TOO.'],
    [38.8, 40.2, '"*WHERE* ARE YOU GOING?"'], [40.25, 41.4, 'HE *STOPPED*.'], [41.45, 44.0, '"TO YOU. SORRY... I\'M *LATE.*"'], [44.05, 46.0, 'HE WAS CARRYING MY *CASTLE*.'],
    [46.05, 48.2, 'NOW THEY WALK ME TO *SCHOOL*.'], [48.25, 49.2, 'AND MY *DAD?*'], [49.25, 51.2, '"STILL A *COINCIDENCE.*"'],
  ];
  const DURATION = 52.4;
  const SEGMENTS = [0, 3.0, 5.65, 7.85, 10.35, 13.0, 16.0, 19.1, 22.4, 25.1, 28.4, 30.95, 33.05, 35.85, 38.8, 41.45, 44.05, 46.05, 49.25, 52.4];

  const FOOT = V(2, 0, -11); // where the giant's foot comes down
  const ROW = { k: V(0, 0, 5), l: V(-6.2, 0, 8), w: V(6.0, 0, 7.5) }, CATCH = { k: V(-4.2, 0, -1), l: V(2.2, 0, 1.5), w: V(8.4, 0, -1.5) };
  function row(eyes = 1) { place(knight, ROW.k.x, 0, ROW.k.z, 0); poseAvatar(knight, {}); knight.userData.sword.rotation.x = 0; knight.userData.armR.rotation.x = -.15; place(lion, ROW.l.x, 0, ROW.l.z, .2); poseLion({}); place(wizard, ROW.w.x, 0, ROW.w.z, -.2); poseAvatar(wizard, {}); wizard.userData.armL.rotation.x = -.25; for (const s of statues) setEyes(s, eyes, 1); }
  function catchPose(t, sink = 0, strain = 0) { // statues hold the foot over their heads
    const j = strain * Math.sin(t * 47) * .04;
    place(knight, CATCH.k.x + j, -1.1 * sink, CATCH.k.z, .25); poseAvatar(knight, { armsUp: 1, pitch: -.25 }); knight.userData.armL.rotation.z = -.12; knight.userData.armR.rotation.z = .12; knight.userData.legL.rotation.x = -.5 * sink; knight.userData.legR.rotation.x = .45 * sink;
    place(wizard, CATCH.w.x - j, -.5 - .9 * sink, CATCH.w.z, -.3); wizard.position.y = .7 - 1.2 * sink; poseAvatar(wizard, { armsUp: 1, pitch: -.1 }); wizard.userData.armL.rotation.z = -.12; wizard.userData.armR.rotation.z = .12;
    place(lion, CATCH.l.x, 2.6 - 1.0 * sink, CATCH.l.z, PI * .96); lion.rotation.x = -1.15; poseLion({ front: -1.1, back: 1.0, neck: .55, hp: .2, t }); for (const s of statues) setEyes(s, 1, 1); knight.userData.sword.visible = false; wizard.userData.staff.visible = false; }
  const holdG = (t, o = {}) => setGiant(t, { hips: [-3, 80, -62], fL: V(-20, 0, -84), fR: V(FOOT.x, o.y ?? 11.4, FOOT.z), lean: .12, pitch: .3, aLx: .4, aRx: -.5, eL: -.5, eR: -.6, aLz: -.35, aRz: .35, ...o });
  const kneelG = (t, o = {}) => setGiant(t, { hips: [0, 38, -62], fR: V(20, 0, -32), fL: V(-20, 0, -100), bL: V(0, -.6, 1), bR: V(.25, 1, .6), lean: .9, pitch: -.3, aLx: -1.2, aRx: -.9, eL: -.4, eR: -.6, aLz: -.3, aRz: .25, ...o });
  const gSil = (k = 1) => { halo.visible = true; halo.position.set(-10, 110, -330); halo.scale.setScalar(420); halo.material.opacity = .4 * k; halo.material.color.setRGB(.35, .45, 1.1); };

  const SH = [];
  const S_ = (t0, f) => SH.push([t0, f]);
  let R = {}; // per-frame result

  S_(0, (lt, t) => { // A: three giants of stone with burning eyes looking down at one small crowned girl
    place(knight, 0, 0, 4.5, 0); poseAvatar(knight, { pitch: .42 }); knight.userData.armR.rotation.x = -.15; knight.userData.sword.rotation.x = 0; place(lion, -5.6, 0, 8.5, .42); poseLion({ neck: .1, hp: .3 + .05 * Math.sin(t * 2), t }); place(wizard, 5.4, 0, 6.6, -.42); poseAvatar(wizard, { pitch: .45 }); wizard.userData.armL.rotation.x = -.25;
    const p = .9 + .1 * Math.sin(t * 8); for (const s of statues) setEyes(s, 1, p); chalkI.visible = true;
    heroAt(.1, 15.6, .05, { expr: lt > .75 ? 'shock' : 'worried', pitch: -.08, armsOut: .12, bob: .03 * Math.sin(t * 9) }); crownOn(t, 1, .25);
    cam(V(.9 - lt * .25, 7.2, 27.6 - lt * 1.0), V(.1, 6.3, 8), 58); keyFrom(-3, 5, 2, 1.5, '#ffe0c0'); rim(V(-30, 46, -60), V(0, 8, 4), 3.4, '#9fc0ff'); E.gold.color.set('#7fd8ff'); E.gold.position.set(0, 9, 10); E.gold.intensity = 14; });
  S_(1.5, (lt, t) => { // B: time-lapse, 100 years of single steps
    const steps = 6, k = clamp(lt / 1.35) * steps, n = Math.floor(k), f = eOut((k - n) * 1.6); const kk = .18 + .8 * Math.min(1, (n + f) / steps); const ph = (k - n) * 1.6; R.env = 0;
    const P = i => { const q = START[i].clone().lerp(ENDS[i], kk); if (i) q.x = (i === 1 ? -1 : 1) * 6.2; return q; }; let p = P(0); place(knight, p.x, 0, p.z - 2, 0); stepPose(knight, ph < 1 ? ph : 0, 'k'); p = P(1); place(lion, p.x, 0, p.z - 2, .15); stepPose(lion, ph < 1 ? ph : 0, 'lion'); p = P(2); place(wizard, p.x, 0, p.z - 2, -.1); stepPose(wizard, ph < 1 ? ph : 0, 'w');
    for (const s of statues) setEyes(s, .15, 1); chalkI.visible = true; dayK = .5 - .5 * Math.cos(lt * PI * 2 * 1.8); moon.position.set(-60 + lt * 100, 300 + Math.sin(lt * 9) * 60, -700); moonCore.position.copy(moon.position);
    cam(V(3, 12.5 - lt * 1.5, 37), V(1, 5.5, -2), 56); keyFrom(-6, 10, 4, 1.4, '#fff0dc'); rim(V(-30, 50, -80), V(0, 6, 0), 2.6, '#9fc0ff'); R.shk = .12 * Math.exp(-((k - n)) * 4); });
  S_(3.0, (lt, t) => { // C: just to find ME (she looks up and sees the crown)
    setHouse({ night: 1, door: 1, spill: .6, lamp: 3 }); chalkI.visible = true;
    heroAt(4.4, 32.0, PI - .4, { expr: lt > .7 ? 'smile' : 'shock', pitch: lt > .35 ? -.35 : -.05, armsOut: .35 * eOut(lin(.1, .3, lt)) }); crownOn(t, 1, .2);
    cam(V(6.6, 5.4, 25.4 + lt * .25), V(4.4, 5.0, 32), 46); keyFrom(-2, 3, -6, 1.3, '#dfe8ff'); rim(V(HX, 6, HZ + 6), V(HX, 5, HZ), 1.6, '#ffc080'); });
  S_(4.25, (lt, t) => { // D: "why me?"
    setHouse({ night: 1, door: 1, spill: .8, lamp: 4 }); chalkI.visible = true;
    heroAt(4.2, 31.2, PI + .05, { expr: 'worried', pitch: -.28, yaw: .25 * Math.sin(lt * 3), bob: .04 * Math.abs(Math.sin(t * 8)) }); hero.userData.armR.rotation.set(-1.5, 0, -.75); hero.userData.armL.rotation.set(-.5, 0, -.5); crownOn(t, 1, .1);
    cam(V(2.6, 4.2, 22.6 + lt * .3), V(4.2, 4.6, 31.2), 50); keyFrom(-1, 4, -3, 1.1, '#ffe8d4'); rim(V(HX, 6, HZ + 6), V(HX, 5, HZ), 1.6, '#ffc080'); });
  const knightTalk = (lt, t, o = {}) => { bowPose(1, 1); setHouse({ night: 1, door: 1, spill: .6, lamp: 3 }); chalkI.visible = true; const nod = Math.sin(t * 7) * .04; knight.userData.head.rotation.x += nod + (o.pitch || 0); knight.userData.head.rotation.y += o.yaw || 0;
    const pulse = .85 + .15 * Math.sin(t * 11); setEyes(knight, 1, pulse); setEyes(lion, 1, 1); setEyes(wizard, 1, 1); const hd = head(knight); cam(hd.clone().add(V(1.9 + (o.dx || 0), -1.0, 5.0 - lt * .12)), hd.clone().add(V(0, -.5, 0)), 54);
    keyFrom(3, 2, 1, 1.15, '#ffd0a0'); rim(V(-30, 40, -60), V(0, 6, 26), 3.0, '#9fc0ff'); E.gold.color.set('#7fd8ff'); E.gold.position.copy(hd).add(V(1, 0, 2.5)); E.gold.intensity = 5 * pulse; };
  S_(5.65, (lt, t) => knightTalk(lt, t)); // E
  S_(7.85, (lt, t) => { // F: flashback (day): the girl with the chalk asks the stone knight
    dayK = 1; R.env = 2; setStatuesDay(); wizard.visible = false; setHouse({}); chalkI.visible = true; const hx = 4.4, hz = 17.6; heroAt(hx, hz, faceTo(hx, hz, K0.x, K0.z), { expr: 'neutral', pitch: -.45 }, { chalk: 1 }); hero.userData.armR.rotation.set(-1.9 + .1 * Math.sin(t * 6), 0, .1);
    setEyes(knight, .18 * sm(.5, .9, lt), 1); cam(V(17.5 - lt * .5, 3.6, 19.6), V(2.6, 5.6, 20.9), 66); keyFrom(-3, 5, -3, 2.0, '#fff0cc'); rim(V(-20, 30, -40), V(hx, 5, hz), 2.0, '#ffe0b0'); R.flash = .5 * Math.exp(-lt * 6); R.sepia = 1; });
  S_(9.05, (lt, t) => { // F2: her face, night: crown brightens
    setHouse({ night: 1, door: 1, spill: .6, lamp: 3 }); chalkI.visible = true; const k = eIO(lin(.1, .8, lt));
    heroAt(4.4, 32.0, PI - .35, { expr: 'smile', pitch: -.18, roll: .06 }); crownOn(t, 1, .2 + .4 * k); cam(V(6.1, 5.6, 25.8 + lt * .2), V(4.4, 5.0, 32), 46); keyFrom(-2, 3, -6, 1.35, '#ffe8c8'); rim(V(HX, 6, HZ + 6), V(HX, 5, HZ), 1.6, '#ffc080'); });
  S_(10.35, (lt, t) => { const y = eIO(lin(.35, 1.0, lt)); knightTalk(lt, t, { yaw: -1.0 * y, dx: .5, pitch: .1 }); gSil(.3); }); // G: he looks over his shoulder
  S_(12.15, (lt, t) => { // H: WHO?!
    bowPose(1, 1); setHouse({ night: 1, door: 1, spill: .6, lamp: 3 }); heroAt(4.4, 32.0, PI - .2, { expr: 'shout', armsOut: .7, pitch: -.05 }); crownOn(t, 1, .1); const z = eOut(lin(0, .2, lt)); cam(V(7.0, 5.4, mix(24.4, 26.4, z)), V(4.4, 4.9, 32), 46); keyFrom(-2, 3, -6, 1.3, '#dfe8ff'); rim(V(HX, 6, HZ + 6), V(HX, 5, HZ), 1.6, '#ffc080'); R.shk = .12 * Math.exp(-lt * 6); });
  S_(13.0, (lt, t) => { // I: the sword points over the town; in the dark, two eyes open
    fogK = .6; gSil(.55 * lin(.5, 1.2, lt)); place(knight, -3.4, 0, 13, PI - .1); poseAvatar(knight, { pitch: -.2 }); const ar = knight.userData.armR; ar.rotation.set(-1.75 - .1 * eOut(lin(0, .4, lt)), 0, 0); knight.userData.sword.rotation.x = 0; setEyes(knight, 1, 1); chalkI.visible = true;
    heroAt(3.9, 20.5, PI + .1, { expr: 'worried', pitch: -.4 }); crownOn(t, 1, .1); const e = eOut(lin(.75, 1.05, lt)); setGiant(t, { hips: [0, 70, -150], fL: V(-19, -12, -152), fR: V(19, -12, -152), eyes: e, pitch: .35, dark: mix(.16, .5, e) });
    cam(V(2.5, 3.2, 31.5 - lt * .3), V(0, 30, -40), 60); keyFrom(2, 3, 0, 1.0, '#cfdcff'); keyDim = .5; rim(V(-120, 160, -300), V(0, 90, -150), 2.2, '#8fb0ff'); });
  S_(14.8, (lt, t) => { // J: there's a FOURTH?! (the lion nods)
    place(lion, -3.6, 0, 8.5, .25); poseLion({ hp: .28 + .28 * Math.sin(t * 8), t }); setEyes(lion, 1, 1); place(wizard, 5.4, 0, 7.5, -.35); poseAvatar(wizard, { pitch: .25 + .22 * Math.sin(t * 8 + .5) }); wizard.userData.armL.rotation.x = -.25; setEyes(wizard, 1, 1); chalkI.visible = true;
    heroAt(.9, 17.5, .08, { expr: 'shock', armsOut: .6, pitch: -.05 }); crownOn(t, 1, .1); const z = eOut(lin(0, .22, lt)); cam(V(1.2, 4.6, mix(28.5, 26.2, z)), V(.9, 5.6, 14), 48); keyFrom(-3, 4, 3, 1.5, '#ffe4c8'); rim(V(-30, 46, -60), V(0, 6, 10), 3.0, '#9fc0ff'); });
  S_(16.0, (lt, t) => { // K: THUMP — he steps up behind the clock tower
    fogK = 1; gSil(1); const k = lin(-.25, .22, lt); const hop = lt > .22 ? Math.max(0, Math.sin(lin(.22, .62, lt) * PI)) * 1.3 : 0;
    setGiant(t, { hips: [0, 82 - 3 * Math.exp(-Math.max(0, lt - .22) * 3) * (lt > .22 ? 1 : 0), -78 + 8 * eIO(k)], fR: V(22, 26 * (1 - eIn(k)), mix(-110, -72, k)), fL: V(-22, 0, -82), pitch: .5, lean: .06, aLz: -.25, aRz: .25, eyes: 1 });
    heroAt(2.4, 20.5, PI, { expr: 'shock', armsOut: .5 + hop * .3, pitch: -.5 }, { y: hop, noBlob: hop > .1 }); crownOn(t, 1, .1); chalkI.visible = true;
    cam(V(3.2, 2.2, 31), V(.5, 62, -50), 74); keyFrom(-30, 20, 0, 1.3, '#c8d6ff'); rim(V(-160, 190, -260), V(0, 90, -70), 3.6, '#8fb0ff'); R.shk = boomShk(lt, .22, 1.1); R.flash = boomShk(lt, .22, .12, 9); dustAt(lt, V(22, 0, -52), .22, 26, 12); dust.material.size = 4; });
  S_(17.35, (lt, t) => { // L: his face: moss beard, a tree on his shoulder, tiny birds' view
    fogK = 1; gSil(.9); setGiant(t, { hips: [0, 82, -70], fR: V(22, 30 * eIO(lin(.2, 1.6, lt)), -66), pitch: .32 + .05 * Math.sin(t * 2), eyes: 1, aLz: -.2, aRz: .2 }); const h = gHeadW();
    cam(h.clone().add(V(-26 + lt * 4, -22, 92 - lt * 5)), h.clone().add(V(4, -10, -8)), 46); keyFrom(-40, 30, 20, 1.5, '#cfdcff'); rim(V(160, 190, -260), V(0, 130, -70), 3.2, '#8fb0ff'); });
  S_(19.1, (lt, t) => { // M: A BIG one — the foot sails over the clock tower
    fogK = 1; gSil(.8); const k = eIO(lin(-.15, 1.3, lt)); setGiant(t, { hips: [-2, 84, -72 + 8 * k], fR: V(mix(20, 3, k), mix(46, 62, Math.sin(k * PI * .6)), mix(-66, -16, k)), fL: V(-21, 0, -80), pitch: .4, lean: .05 }); chalkI.visible = true;
    cam(V(-19, 3.0, 12), V(4, 47, -40), 72); keyFrom(10, 10, 20, 1.2, '#ffe0c0'); rim(V(-160, 190, -260), V(0, 70, -60), 3.4, '#8fb0ff'); });
  S_(20.35, (lt, t) => { // N: the sole comes down, the shadow swallows the square
    fogK = 1; gSil(.8); const k = eIO(lin(-.1, 2.6, lt)); const y = mix(52, 21, k); holdG(t, { y, toe: -.1 * (1 - k) }); shadowAt(FOOT.x, FOOT.z + 6, .4 + .6 * k); chalkI.visible = true;
    heroAt(2.6, 15.5, PI + .35, { expr: 'shock', armsOut: .4, pitch: -.6 }); crownOn(t, 1, .1); cam(V(4.6, 1.3, 23.5 - lt * .4), V(1.8, 13, -6), 72); keyFrom(6, 2, 6, 1.4, '#ffdcb8'); rim(V(-100, 120, -200), V(0, 40, -40), 3.2, '#8fb0ff'); E.gold.color.set('#dfe4ff'); E.gold.position.set(3, 5, 0); E.gold.intensity = 90; R.shk = .05; });
  S_(22.4, (lt, t) => { // O: "Statues! Stop him!"
    fogK = 1; row(); holdG(t, { y: 21 }); heroAt(1.6, 18.5, .25, { expr: 'shout', pitch: -.05, bob: .05 * Math.abs(Math.sin(t * 10)) }); const a = eBack(lin(.05, .35, lt)); hero.userData.armR.rotation.set(-2.5 * a, 0, .25); hero.userData.armL.rotation.set(.3, 0, -.6); crownOn(t, 1, .2); chalkI.visible = true;
    cam(V(3.2, 3.6, 27.2 - lt * .3), V(1.0, 6.2, 12), 50); keyFrom(-3, 4, 3, 1.6, '#ffe4c8'); rim(V(-30, 46, -60), V(0, 8, 8), 3.0, '#9fc0ff'); });
  S_(23.9, (lt, t) => { // P: nobody moved
    fogK = 1; row(.55); holdG(t, { y: 20 }); heroAt(1.6, 16.5, .1, { expr: 'neutral', yaw: lt < .45 ? -.7 : .7, pitch: -.1 }); hero.userData.armR.rotation.set(-2.5, 0, .25); crownOn(t, 1, .05); chalkI.visible = true;
    cam(V(.6, 5.0, 32), V(.2, 8.0, 5), 60); keyFrom(-3, 5, 3, 1.5, '#ffe4c8'); rim(V(-30, 46, -60), V(0, 8, 8), 3.0, '#9fc0ff'); });
  S_(25.1, (lt, t) => { // Q: "We already took our step." (embarrassed)
    fogK = 1; row(); holdG(t, { y: 19.5 }); const u = knight.userData; poseAvatar(knight, { pitch: .2 + .04 * Math.sin(t * 7), yaw: .28 * Math.sin(lt * 2.2), roll: .08 }); u.armL.rotation.set(-.5, 0, -.65 * eOut(lin(.1, .5, lt))); u.armR.rotation.set(-.5, 0, .65 * eOut(lin(.1, .5, lt))); poseLion({ hy: -.8 * eIO(lin(.7, 1.1, lt)), hp: .15, t }); wizard.userData.head.rotation.y = .7 * eIO(lin(.9, 1.3, lt));
    setEyes(knight, .8, .9 + .1 * Math.sin(t * 11)); chalkI.visible = true; cam(V(2.6, 6.4, 22.5 - lt * .3), V(.1, 9.0, 5.5), 50); keyFrom(-2, 1, 3, 1.5, '#ffe4c8'); rim(V(-30, 46, -60), V(0, 8, 8), 3.0, '#9fc0ff'); });
  S_(27.2, (lt, t) => { // R: who made that RULE?!
    fogK = 1; row(); holdG(t, { y: 18.5 }); heroAt(1.2, 18, .2, { expr: 'shout', armsOut: 1.0, pitch: -.15, bob: .1 * Math.abs(Math.sin(t * 11)) }); crownOn(t, 1, .1); chalkI.visible = true; const z = eOut(lin(0, .2, lt)); cam(V(2.2, 4.7, mix(27.5, 25.4, z)), V(1.2, 5.3, 18), 46); keyFrom(-3, 4, 3, 1.6, '#ffe4c8'); rim(V(-30, 46, -60), V(0, 8, 8), 3.0, '#9fc0ff'); R.shk = .1 * Math.exp(-lt * 5); });
  S_(28.4, (lt, t) => { // S: "...the queen." — all three stare at her
    fogK = 1; row(); holdG(t, { y: 18 }); const k = eIO(lin(.15, .7, lt)); poseAvatar(knight, { pitch: .5 * k, yaw: .1 * k }); knight.rotation.x = .14 * k; knight.userData.armR.rotation.x = -.15; poseLion({ hp: .25 * k, hy: .45 * k, t }); poseAvatar(wizard, { pitch: .45 * k, yaw: -.3 * k }); wizard.userData.armL.rotation.x = -.25; for (const s of statues) setEyes(s, 1, 1);
    heroAt(4.3, 19.2, PI - .5, { expr: 'worried', pitch: -.35 }); crownOn(t, 1, .1); chalkI.visible = true; cam(V(3.6, 4.6, 29.5 - lt * .5), V(.3, 7.0, 6), 54); keyFrom(-2, 3, 2, 1.5, '#ffe4c8'); rim(V(-30, 46, -60), V(0, 8, 8), 3.0, '#9fc0ff'); });
  S_(29.8, (lt, t) => { // T: I'M the queen!
    fogK = 1; row(); holdG(t, { y: 17.5 }); const k = eOut(lin(.25, .5, lt)); heroAt(1.2, 18, .12, { expr: lt < .25 ? 'shock' : 'shout', pitch: -.1 }); hero.userData.armR.rotation.set(-1.5 * k, 0, -.8 * k); hero.userData.armL.rotation.set(-.2, 0, -.6 * k); crownOn(t, 1, .9 * k);
    cam(V(1.7, 4.9, mix(25.8, 24.4, k)), V(1.2, 5.6, 18), 46); keyFrom(-3, 4, 3, 1.6, '#ffe4c8'); rim(V(-30, 46, -60), V(0, 8, 8), 3.0, '#ffd080'); E.gold.color.set('#ffc040'); E.gold.position.set(1.2, 8.5, 19.5); E.gold.intensity = 6 * k; R.flash = boomShk(lt, .25, .18, 8); });
  S_(30.95, (lt, t) => { // U: ROYAL ORDER
    fogK = 1; row(); holdG(t, { y: 17 }); const k = eBack(lin(0, .3, lt)); heroAt(0, 17, 0, { expr: 'shout', pitch: -.12 }); hero.userData.armR.rotation.set(-2.9 * k, 0, .15); hero.userData.armL.rotation.set(.2, 0, -.7); crownOn(t, 1, 1); chalkI.visible = true;
    for (const s of statues) setEyes(s, 1, 1); cam(V(1.6, 2.2, 26.5), V(.1, 7.0, 10), 56); keyFrom(-3, 2, 3, 1.6, '#ffe4c8'); rim(V(-30, 46, -60), V(0, 8, 8), 3.2, '#ffd080'); E.gold.color.set('#ffc040'); E.gold.position.set(0, 9, 18); E.gold.intensity = 9;
    sparks.visible = true; sparks.material.size = .28; sparks.material.opacity = .7; updParticles(sparks, s => { const a = s[0] * PI * 2, rr = (1 + s[1] * 12) * eOut(lin(0, 1, lt)); return [Math.cos(a) * rr, 6 + s[2] * 5 - lt * 2, 16 + Math.sin(a) * rr]; }); });
  S_(32.0, (lt, t) => { // U2: TWO STEPS! (low dolly beside pounding stone feet)
    fogK = 1; holdG(t, { y: mix(16.5, 13.5, lt) }); shadowAt(FOOT.x, FOOT.z + 4, 1); const k = lin(-.05, 1.0, lt), st = Math.min(1.999, k * 2), n = Math.floor(st), f = eIO(st - n), q = (n + f) / 2; const go = (a, b) => a.clone().lerp(b, q);
    let p = go(V(0, 0, 14), V(-4.2, 0, -1)); place(knight, p.x, Math.sin((st - n) * PI) * 1.2, p.z, PI + .2); poseAvatar(knight, { walk: st * PI, walkAmp: .9, pitch: -.3 }); knight.userData.armL.rotation.x = -1.2; p = go(V(-7, 0, 15), V(1, 0, 3)); place(lion, p.x, Math.sin((st - n) * PI) * 1.6, p.z, PI - .5); poseLion({ walk: st * PI, walkAmp: .8, t }); p = go(V(7, 0, 14), V(8.4, 0, -1)); place(wizard, p.x, Math.sin((st - n) * PI) * 1.0, p.z, PI - .1); poseAvatar(wizard, { walk: st * PI + 1, walkAmp: .8 });
    for (const s of statues) setEyes(s, 1, 1); wizard.userData.staff.visible = knight.userData.sword.visible = false; cam(V(1.5, 1.4, 31), V(.6, 7.6, 2), 64); keyFrom(-3, 5, 3, 2.3, '#e8ecff'); rim(V(-30, 46, -60), V(0, 8, 8), 3.2, '#9fc0ff'); E.gold.color.set('#ffc48a'); E.gold.position.set(3, 4, 2); E.gold.intensity = 50;
    const im = st - n; R.shk = (n > 0 ? .5 : 0) * Math.exp(-im * 5); if (n > 0) dustAt(lt, V(0, 0, 6), .45, 9, 3); });
  S_(33.05, (lt, t) => { // V: they CAUGHT it
    fogK = 1; gSil(.7); holdG(t, { y: 11.4 + .9 * Math.exp(-lt * 9) }); catchPose(t, .25 * Math.exp(-lt * 3), .6); shadowAt(FOOT.x, FOOT.z, .9); heroAt(10.5, 15, PI + .55, { expr: 'happy', armsUp: .7, pitch: -.3 }); crownOn(t, 1, .4);
    cam(V(3.5 - lt * .6, 3.0, 31), V(2, 14.5, -6), 60); keyFrom(-4, 3, 4, 1.5, '#ffe4c8'); rim(V(-100, 120, -200), V(0, 30, -20), 3.4, '#8fb0ff'); E.gold.color.set('#ffc48a'); E.gold.position.set(2, 5, 8); E.gold.intensity = 60; R.shk = .9 * Math.exp(-lt * 4); R.flash = .3 * Math.exp(-lt * 8); dustAt(lt, V(2, 0, -2), 0, 13, 5); dust.material.size = 2.6; });
  S_(34.55, (lt, t) => { // W: too heavy
    fogK = 1; const s = eIO(lin(.1, 1.2, lt)); holdG(t, { y: 11.4 - 1.3 * s }); catchPose(t, s, 1.6); shadowAt(FOOT.x, FOOT.z, 1); E.crackGroup.visible = true; E.crackGroup.position.set(CATCH.k.x, 0, CATCH.k.z + .5); E.crackSegs.forEach(c => { c.m.visible = c.d < s * 9; }); E.beam.visible = E.beamGlow.visible = false;
    const h = head(knight); cam(V(-.6, 3.4, 12.5), V(-2.6, 8.0, -1), 56); keyFrom(2, 1, 4, 1.4, '#ffe4c8'); rim(V(-60, 40, 10), V(-4, 8, -1), 2.6, '#9fc0ff'); E.gold.color.set('#ffb060'); E.gold.position.set(-1, 3, 5); E.gold.intensity = 26; R.shk = .1 + .12 * s;
    dust.visible = true; dust.material.size = .9; dust.material.opacity = .7; updParticles(dust, q => { const l = (t * 1.3 + q[3]) % 1; return [-12 + q[0] * 26, 11 - l * 11, -8 + q[1] * 14]; }); });
  S_(35.85, (lt, t) => { // X: Dad. Mug. Nightcap. "Coincidence."
    fogK = 1; setHouse({ night: 1, door: 1, spill: .4, lamp: 2.5 }); const sip = sm(.95, 1.2, lt); dadAt(HX + .1, 0, HZ - 1.0, PI - .12, { expr: lt < .35 ? 'neutral' : sip > .4 ? 'laugh' : 'smile', pitch: lt < .4 ? -.45 * sm(0, .2, lt) : -.15 * sip - .05 }, { mug: 1, cap: 1 }); dad.userData.armR.rotation.set(-1.2 - .55 * sip, 0, .2 + .35 * sip);
    cam(V(6.6, 6.2, 21.6 + lt * .25), V(4.6, 5.2, 32), 46); keyFrom(-2, 4, -6, 1.4, '#ffe8d0'); rim(V(-20, 30, 40), V(5, 6, 32), 1.6, '#ffc080'); shadowAt(HX, HZ - 4, .5);
    dust.visible = true; dust.material.size = .7; dust.material.opacity = .6; updParticles(dust, q => { const l = (t * 1.1 + q[3]) % 1; return [-2 + q[0] * 14, 13 - l * 13, 26 + q[1] * 5]; }); R.shk = .04; });
  S_(37.45, (lt, t) => { // Y: so I asked him, too — she walks out under the giant
    fogK = 1; gSil(1); holdG(t, { y: 10.1, pitch: .4 }); catchPose(t, 1, 1.4); shadowAt(FOOT.x, FOOT.z, 1); heroAt(5.5 - lt * .4, 20.5 - lt * 1.7, PI + .12, { expr: 'determined', walk: lt * 9, walkAmp: .5, pitch: -.45 }); crownOn(t, 1, .4);
    cam(V(8.5, 1.6, 32 - lt * .8), V(0, 62, -52), 78); keyFrom(-20, 14, 6, 1.4, '#d6e0ff'); rim(V(-160, 190, -260), V(0, 90, -70), 3.4, '#8fb0ff'); R.shk = .05; });
  S_(38.8, (lt, t) => { // Z: "Where are you going?" — shouted straight up
    fogK = 1; heroAt(5, 18, .15, { expr: 'shout', pitch: -.5 }); hero.userData.armL.rotation.set(-2.3, 0, .55); hero.userData.armR.rotation.set(-2.3, 0, -.55); crownOn(t, 1, .5); const k = eIO(lin(0, 1.3, lt)); cam(V(6.4, 10.4 + k * 1.6, 25.6 + k * .6), V(5, 4.0, 18.4), 46); shadowAt(5, 10, .8); chalkI.visible = true;
    keyFrom(-2, 5, 2, 1.6, '#ffe4c8'); rim(V(-30, 46, -60), V(5, 6, 18), 2.8, '#9fc0ff'); });
  S_(40.25, (lt, t) => { // AA: he stopped
    fogK = 1; gSil(1); const k = eOut(lin(.1, .4, lt)); setGiant(t, { hips: [-3, 80, -62], fL: V(-20, 0, -84), fR: V(FOOT.x, 11, FOOT.z), lean: .12 + .1 * k, pitch: .3 + .25 * k, face: k > .2 ? 'oh' : 'stern', eyes: 1 - .25 * k, aLz: -.3, aRz: .3, roll: .1 * k }); const h = gHeadW();
    cam(h.clone().add(V(8, -46, 74 - lt * 4)), h.clone().add(V(0, -5, 0)), 40); keyFrom(-30, 4, 10, 1.15, '#e6ecff'); rim(V(160, 190, -260), V(0, 130, -70), 3.2, '#8fb0ff'); });
  S_(41.45, (lt, t) => { // BB: he kneels, his huge face comes down to her
    fogK = 1; const k = eOut(lin(0, .6, lt)); const talk = lt > .35 && lt < .95 || lt > 1.2 && lt < 2.2; tower.visible = false; kneelG(t, { hips: [0, mix(46, 30, k), -86], fR: V(20, 0, -56), fL: V(-20, 0, -124), face: lt > 2.2 ? 'smile' : talk && Math.sin(t * 20) > -.2 ? 'talk' : 'oh', eyes: lt > 2.2 ? 0 : 1.1, roll: .07 * Math.sin(lt * 2.4) }); gSil(.7);
    heroAt(5.6, 21.5, PI + .1, { expr: 'happy', pitch: -.5 }); crownOn(t, 1, .4); chalkI.visible = true; giant.updateMatrixWorld(true); const h = gHeadW(); cam(V(7.6, 2.0, 31.5), V(1.5, 33, -14), 72); keyFrom(-14, 12, 6, 1.9, '#ffe9d0'); rim(V(120, 150, -220), V(0, 70, -30), 2.8, '#8fb0ff'); R.shk = .4 * Math.exp(-lt * 4); });
  S_(44.05, (lt, t) => { // CC: the castle on his back lights up
    fogK = 1; const w = eIO(lin(.15, .9, lt)); kneelG(t, { hips: [0, 40, -50], lean: .2, pitch: .1, yaw: -.5, face: 'smile', eyes: 0, win: w, aLx: -.3, aRx: -.3 }); gSil(1.2); const P = V(-47, 84 + lt * 3, 14); palm.visible = true; palm.position.copy(P); palm.rotation.set(0, -.5, 0); palm.scale.setScalar(.55);
    heroAt(P.x + .3, P.z, 2.4, { expr: 'laugh', armsUp: .75 + .15 * Math.sin(t * 10), pitch: -.25, yaw: .0 }, { y: P.y, noBlob: 1 }); crownOn(t, 1, .4); cam(V(-60, 87 + lt * 3.4, 33), V(-18, 92, -38), 60); keyFrom(-10, 20, 10, 1.6, '#ffe0c0'); rim(V(160, 190, -260), V(0, 100, -70), 3.2, '#9fb8ff');
    R.flash = boomShk(lt, .2, .15, 6); sparks.visible = true; sparks.material.size = 1.4; sparks.material.opacity = .9 * w; updParticles(sparks, s => { const l = (t * .35 + s[3]) % 1, a = s[0] * PI * 2; return [Math.cos(a) * (14 + s[1] * 40), 70 + l * 90, -70 + Math.sin(a) * (14 + s[1] * 30)]; }); });
  S_(46.05, (lt, t) => { // DD: morning: the school run
    dayK = 1; R.env = 2; fogK = .5; const z = 7 + lt * 1.6, w = t * 4.2; kneelG(t, { hips: [-2, 30, -108], fR: V(24, 0, -80), fL: V(-30, 0, -146), lean: .12, pitch: .25, face: 'smile', eyes: 0, win: .3, aRx: -2.5, aRz: .35 + .18 * Math.sin(t * 7), eR: -.3, aLx: -.2 });
    place(lion, 0, 0, z, 0); poseLion({ walk: w, walkAmp: .5, bob: .12 * Math.abs(Math.sin(w)), t }); setEyes(lion, 1, .6); place(knight, -5.8, 0, z - 3.5, .05); poseAvatar(knight, { walk: w + 1, walkAmp: .5 }); setEyes(knight, 1, .6); place(wizard, 6.0, 0, z - 4, -.05); poseAvatar(wizard, { walk: w + 2, walkAmp: .5 }); wizard.userData.armL.rotation.x = -.25; setEyes(wizard, 1, .6);
    const hy = 4.0 + .12 * Math.abs(Math.sin(w)); heroAt(0, z - .6, 0, { expr: 'laugh', pitch: -.05, wave: t * 9 }, { y: hy, noBlob: 1 }); hero.userData.legL.rotation.set(-.8, 0, -.75); hero.userData.legR.rotation.set(-.8, 0, .75); pack.visible = true; crownOn(t, 1, .1);
    sign.userData.baseScale = .5; place(sign, 2.1, -1.45, 21.5, -.15); [[-4.6, 17.0, 3], [5.2, 15.0, 6]].forEach(([x, zz, ci], j) => { const c = crowd[ci]; place(c, x, 0, zz, faceTo(x, zz, 0, z)); poseAvatar(c, { expr: j % 2 ? 'happy' : 'shock', armsUp: j % 2 ? .8 + .2 * Math.sin(t * 9 + j) : 0, armsOut: j % 2 ? 0 : .4, pitch: -.2, bob: .12 * Math.abs(Math.sin(t * 7 + j)) }); });
    cam(V(.5, 4.0, 32), V(0, 8.8, 0), 66); keyFrom(-4, 8, 4, 1.5, '#fff0dc'); rim(V(30, 60, -80), V(0, 10, 0), 2.0, '#ffe8c0'); });
  const dadBalcony = (lt, t, o) => { dayK = 1; R.env = 2; fogK = .5; balcony.visible = true; const B = BAL; setGiant(t, { hips: [13, 82, -84], fL: V(-4, 2, -84), fR: V(30, 2, -84), yaw: -.12, pitch: .1, aRx: -2.6, aRz: .3 + .16 * Math.sin(t * 6), eR: -.2, roll: .07 * Math.sin(t * 2), face: 'smile', eyes: 0, win: .2 }); castle.visible = false;
    const sip = o.sip; dadAt(B.x - 1.2, B.y, B.z + .8, .12, { expr: sip > .4 ? 'laugh' : 'smile', pitch: -.15 * sip }, { mug: 1, cap: 1 }); dad.userData.armR.rotation.set(-1.2 - .55 * sip, 0, .2 + .35 * sip); keyFrom(-4, 5, 4, 1.5, '#fff0dc'); rim(V(60, 180, -90), V(0, 124, 0), 2.0, '#ffe8c0'); };
  S_(48.25, (lt, t) => { // EE: up to the castle
    dayK = 1; R.env = 2; fogK = .5; kneelG(t, { hips: [0, 42, -60], fR: V(22, 0, -32), fL: V(-22, 0, -98), lean: .1, pitch: .1, yaw: -.6, face: 'smile', eyes: 0, win: .3, aLx: -.3, aRx: -.3 }); const k = eIO(lt / 1.0); cam(lerpV(V(-74, 74, 40), V(-58, 108, 2), k), lerpV(V(-6, 92, -70), V(-14, 112, -82), k), 52); keyFrom(-20, 30, 10, 1.6, '#fff0dc'); rim(V(160, 190, -60), V(0, 100, -70), 2.0, '#ffe8c0'); });
  S_(49.25, (lt, t) => { // FF: "Still a coincidence."
    const sip = sm(1.25, 1.5, lt) * (1 - sm(2.4, 2.7, lt)); dadBalcony(lt, t, { sip }); cam(V(1.6, BAL.y + 5.6, 17.5 - lt * .35), V(.6, BAL.y + 6.0, 0), 54); R.extra = badge('THE END', lin(1.85, 2.2, lt)); R.fade = lin(52.1, 52.4, t) * .7; });

  let keyDim = 1;
  function frame(t) {
    for (const o of mine) o.visible = false;
    R = { flash: 0, fade: 0, extra: null, env: 0, shk: 0, bloomS: .55, post: post2 }; dayK = 0; fogK = 0; keyDim = 1; setClock(12, 4); tower.visible = true; castle.visible = true; pack.visible = false;
    dust.material.size = 1.8; sparks.material.size = .45; E.gold.intensity = 0; knight.userData.sword.visible = wizard.userData.staff.visible = true; halo.scale.setScalar(380); lion.rotation.x = 0; E.crackSegs.forEach(c => { c.m.visible = true; }); E.crackGroup.position.set(0, 0, 0); for (const s of statues) setEyes(s, 1, 1);
    let i = 0; while (i < SH.length - 1 && t >= SH[i + 1][0] - 1e-6) i++; SH[i][1](t - SH[i][0], t);
    return R;
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
