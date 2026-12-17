// Story: In This Town, You Get a Superpower on Your Worst Day (Part 1 of 2) — original Blocktown script.
// Your power matches your worst day: Ruby lost her kite -> she flies. Ben got lost in a dark cave -> he glows.
// Our teacher sat in traffic for six hours -> he teleports. The narrator (Lucky: dark skin, black spiky hair, purple hoodie)
// never had a really bad day: no power, and powers don't work on him (a fireball just fizzles). Then the Gloom came:
// a giant dark cloud with purple eyes; everyone it touched relived their worst day. Ruby fell, Ben's glow went out,
// every hero cried... except Lucky. The Gloom stopped, turned to him: "Why aren't YOU crying?" PART 2 SOON.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV,
    scene, skyM, hemi, renderer, lanterns, moon, moonCore, sunGlow, crowd, makeAvatar, poseAvatar, blob, glowSprite, dust, motes, sparks,
    particles, updParticles, tower, canvas, camera, crate, stormClouds, embers } = E;
  const PI = Math.PI;
  const mine = [];
  const reg = o => { scene.add(o); mine.push(o); return o; };
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m); o.position.set(x, y, z); return o; };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const rngL = seed => { let a = seed; return () => (a = (a * 16807) % 2147483647) / 2147483647; };

  // =================== CHARACTERS ===================
  const tearM = new THREE.MeshStandardMaterial({ color: '#8fd8ff', emissive: '#4fb8ff', emissiveIntensity: .6, roughness: .2 });
  function addTears(av) { const hd = av.userData.head, g = new THREE.Group(); hd.add(g);
    for (const s of [-1, 1]) { g.add(box(.13, .5, .03, tearM, s * .28, .42, .745)); g.add(box(.2, .14, .03, tearM, s * .28, .16, .745)); }
    av.userData.tears = g; g.visible = false; }
  function person(o, seed) { const av = makeAvatar(o); av.rotation.order = 'YXZ'; const b = blob(av, 3.2); av.userData.blob = b; addTears(av); reg(av); return av; }
  const hero = person({ seed: 81, skin: '#7d4e33', hair: 'spiky', hairColor: '#15100c', iris: '#5a3210', shirt: { style: 'hoodie', base: '#6c4ad8', trim: '#3e2a8a' }, pants: '#2f4f7a', shoes: '#ffffff' });
  const ruby = person({ seed: 82, skin: '#f5d6b8', hair: 'pigtails', hairColor: '#ff6fa8', iris: '#7a3a8a', shirt: { style: 'jacket', base: '#39b6e8', inner: '#ffffff', trim: '#1d6f99', emblem: '#ffd83a' }, sleeve: '#39b6e8', pants: '#3a3f66', shoes: '#ff6fa8' });
  { const sc = new THREE.Group(); sc.add(box(1.2, .3, 1.1, mat('#ff4d6d'), 0, 0, 0)); const tail = box(.5, 1.6, .15, mat('#ff4d6d'), .3, -.7, -.6); tail.rotation.x = .5; sc.add(tail); sc.position.set(0, 4.0, 0); ruby.add(sc); ruby.userData.scarfTail = tail; }
  const ben = person({ seed: 83, skin: '#e2a878', hair: 'cap', capColor: '#2fb86a', hairColor: '#3a2414', iris: '#2a5f9e', shirt: { style: 'tee', base: '#2fb86a', trim: '#1d7a45' }, pants: '#5a4630', shoes: '#222222' });
  const benMats = []; ben.traverse(m => { if (m.isMesh && m.material && !m.material.transparent && m.material !== tearM) { m.material = m.material.clone(); benMats.push(m.material); } });
  const benGlow = reg(glowSprite(new THREE.Color(.5, 1.4, 1.6), 9)); const benLight = new THREE.PointLight('#7fe8ff', 0, 30, 1.6); reg(benLight);
  function setBenGlow(k) { for (const m of benMats) { m.emissive = m.emissive || new THREE.Color(); m.emissive.setRGB(.45, 1.0, 1.1); m.emissiveIntensity = .28 * k; }
    benGlow.visible = k > .01; benGlow.material.opacity = .28 * k; benGlow.position.copy(ben.position).add(V(0, 3.4 * ben.scale.y, 0)); benLight.visible = true; benLight.intensity = 16 * k; benLight.position.copy(ben.position).add(V(0, 3.5, 2)); }
  const teacher = person({ seed: 84, skin: '#f0c4a0', hair: 'swoop', hairColor: '#a8a8a8', iris: '#4a2a14', shirt: { style: 'jacket', base: '#8a6a44', inner: '#f2efe6', trim: '#5a4024', emblem: '#8a6a44' }, sleeve: '#8a6a44', pants: '#3a3a3a', shoes: '#3a2414' });
  { const hd = teacher.userData.head, fm = mat('#2a2018', { roughness: .4 }); hd.add(RB(1.1, .26, .2, mat('#9a9a9a'), 0, .5, .78, .08));
    for (const s of [-1, 1]) { const x = s * .29, y = .82, z = .76; hd.add(box(.48, .06, .05, fm, x, y + .2, z)); hd.add(box(.48, .06, .05, fm, x, y - .2, z)); hd.add(box(.06, .44, .05, fm, x - .24, y, z)); hd.add(box(.06, .44, .05, fm, x + .24, y, z)); } }
  const fireKid = person({ seed: 85, skin: '#c68b5e', hair: 'swoop', hairColor: '#c2401f', iris: '#5a3210', shirt: { style: 'tee', base: '#e8552b', trim: '#a8321a' }, pants: '#222222', shoes: '#ffffff' });
  function at(av, x, z, ry, pose, o = {}) { place(av, x, o.y || 0, z, ry); av.scale.setScalar(o.s || 1); poseAvatar(av, pose); av.userData.blob.visible = !o.noBlob && !(o.y > .3); av.userData.tears.visible = !!o.tears; if (o.pitchBody) av.rotation.x = o.pitchBody; }
  function fly(av, p, dirRy, o = {}) { at(av, p.x, p.z, dirRy, { armsUp: 1, expr: o.expr || 'happy', pitch: -.9, bob: 0 }, { y: p.y, tears: o.tears }); av.rotation.x = o.tilt ?? 1.25;
    av.userData.legL.rotation.x = .15 + Math.sin((o.t || 0) * 8) * .12; av.userData.legR.rotation.x = .15 - Math.sin((o.t || 0) * 8) * .12; }

  // =================== PROPS ===================
  // kite
  const kite = reg(new THREE.Group());
  { const d = box(1.6, 1.6, .06, mat('#ff4d6d', { side: THREE.DoubleSide }), 0, 0, 0); d.rotation.z = PI / 4; kite.add(d);
    kite.add(box(.08, 2.2, .1, mat('#ffd83a'), 0, 0, .05)); kite.add(box(2.2, .08, .1, mat('#ffd83a'), 0, 0, .05));
    for (let i = 0; i < 4; i++) { const b = box(.4, .22, .05, mat(i % 2 ? '#39b6e8' : '#ffd83a'), Math.sin(i) * .2, -1.6 - i * .7, 0); b.rotation.z = .6; kite.add(b); } }
  const stringM = new THREE.LineBasicMaterial({ color: '#ffffff' }); const strG = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 1, 0)]); const kString = reg(new THREE.Line(strG, stringM));
  function setString(a, b) { kString.visible = true; const p = strG.attributes.position; p.setXYZ(0, a.x, a.y, a.z); p.setXYZ(1, b.x, b.y, b.z); p.needsUpdate = true; }
  // fireball
  const fireball = reg(new THREE.Group());
  { fireball.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.55, 1), new THREE.MeshStandardMaterial({ color: '#ffb02e', emissive: '#ff6a1a', emissiveIntensity: 2.6, flatShading: true })));
    const g = glowSprite(new THREE.Color(2.4, 1.0, .3), 3.2); fireball.add(g); fireball.userData.g = g; }
  const fireL = new THREE.PointLight('#ff8a2a', 0, 20, 1.6); reg(fireL);
  function setFire(p, k = 1, s = 1) { fireball.visible = k > .01; fireball.position.copy(p); fireball.scale.setScalar(s); fireball.rotation.set(p.x * 3, p.y * 2, 0); fireball.userData.g.material.opacity = .7 * k; fireL.visible = true; fireL.intensity = 25 * k; fireL.position.copy(p).add(V(0, 0, 1)); }
  const smoke = particles(120, '#5a5a62', 1.2, false, .7); mine.push(smoke);
  // cars (traffic jam)
  const cars = [];
  { const cols = ['#d23b3b', '#3b6fd2', '#e0a62a', '#3fa34d', '#8a4fd1', '#e07b39'], wm = mat('#1a2230', { roughness: .2 }), tm = mat('#151515');
    for (let i = 0; i < 6; i++) { const c = reg(new THREE.Group()); const bm = mat(cols[i], { roughness: .45, metalness: .1 });
      c.add(RB(4.0, 1.3, 2.2, bm, 0, 1.15, 0, .3)); if (i) { c.add(RB(2.4, 1.1, 2.0, bm, -.3, 2.3, 0, .25)); c.add(box(2.42, .7, 2.02, wm, -.3, 2.35, 0)); }
      else { c.add(box(.12, .8, 2.0, wm, .7, 2.1, 0)); }
      for (const [x, z] of [[-1.3, 1.1], [1.3, 1.1], [-1.3, -1.1], [1.3, -1.1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .4, 12), tm); w.rotation.x = PI / 2; w.position.set(x, .5, z); c.add(w); }
      c.add(box(.1, .3, .5, mat('#fff8d0', { emissive: '#fff2b0', emissiveIntensity: 1.2 }), 2.0, 1.25, .6)); c.add(box(.1, .3, .5, mat('#fff8d0', { emissive: '#fff2b0', emissiveIntensity: 1.2 }), 2.0, 1.25, -.6));
      c.add(box(.1, .25, .45, mat('#ff3030', { emissive: '#ff2020', emissiveIntensity: 1.5 }), -2.0, 1.3, .65)); c.add(box(.1, .25, .45, mat('#ff3030', { emissive: '#ff2020', emissiveIntensity: 1.5 }), -2.0, 1.3, -.65));
      cars.push(c); } }
  // cave
  const cave = reg(new THREE.Group());
  { const rm = new THREE.MeshStandardMaterial({ color: '#2b2a30', roughness: 1, flatShading: true }), r = rngL(31);
    for (let i = 0; i < 26; i++) { const a = -PI * .15 + i / 25 * PI * 1.3, R = 7 + r() * 2; const b = box(4 + r() * 3, 3 + r() * 9, 3 + r() * 2, rm, Math.cos(a) * R, r() * 4, -Math.sin(a) * R * .9); b.rotation.set(r() * .5, r() * 3, r() * .5); cave.add(b); }
    for (let i = 0; i < 9; i++) { const b = box(8, 2.5, 8, rm, (r() - .5) * 14, 11 + r() * 2, -3 + (r() - .5) * 10); b.rotation.set(r() * .3, r() * 3, r() * .3); cave.add(b); }
    for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(.5 + r() * .5, 2 + r() * 2, 5), rm); s.rotation.x = PI; s.position.set((r() - .5) * 12, 9.5, -2 + (r() - .5) * 8); cave.add(s); } }
  // flowerpot
  const pot = reg(new THREE.Group()); pot.add(new THREE.Mesh(new THREE.CylinderGeometry(.6, .45, .9, 10), mat('#c0603a'))); pot.add(box(.9, .5, .9, mat('#3fa34d'), 0, .65, 0)); pot.add(box(.35, .35, .35, mat('#ff4d6d'), .2, 1.0, .1));
  const juice = new THREE.Group(); juice.add(box(.5, .8, .35, mat('#ffd23a'), 0, 0, 0)); juice.add(box(.06, .5, .06, mat('#ffffff'), .12, .55, 0)); juice.position.set(0, -2.0, .4); hero.userData.armR.add(juice);
  // pops/bursts
  const burst = reg(glowSprite(new THREE.Color(1.6, 1.0, 2.2), 4));
  function doBurst(p, k, size = 5, col) { if (k <= 0) return; burst.visible = true; burst.position.copy(p); burst.scale.setScalar(size * (1 + (1 - k) * .8)); burst.material.opacity = k * .6; if (col) burst.material.color.copy(col); }
  function sparkAt(t, c, t0, R = 2.5, col) { const sp = sparks; sp.visible = true; const e = eOut(lin(t0, t0 + .7, t)); sp.material.opacity = .8 * (1 - lin(t0 + .3, t0 + 1.1, t)); if (col) sp.material.color.copy(col);
    updParticles(sp, (s, i) => { if (i % 3) return [0, -500, 0]; const a = s[0] * 6.28, b = s[1] * 3.14, r = .2 + e * R * (.5 + s[2]); return [c.x + Math.cos(a) * Math.sin(b) * r, c.y + Math.cos(b) * r - e * e * .6, c.z + Math.sin(a) * Math.sin(b) * r * .6]; }); }
  function trail(t, p, dir, col) { motes.visible = true; motes.material.opacity = .7; if (col) motes.material.color.copy(col);
    updParticles(motes, (s, i) => { const life = (t * 1.5 + s[3]) % 1; return [p.x - dir.x * life * 9 + (s[0] - .5) * 1.2 * (1 + life), p.y - dir.y * life * 9 + 1.6 + (s[1] - .5) * 1.2, p.z - dir.z * life * 9 + (s[2] - .5) * 1.2]; }); }

  // =================== THE GLOOM ===================
  const GC = V(0, 48, -70);
  const gloomEyes = reg(new THREE.Group());
  const gEyeM = new THREE.MeshStandardMaterial({ color: '#f0d8ff', emissive: '#c88bff', emissiveIntensity: 3.0 });
  const gEyes = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 11, 0, 0); gloomEyes.add(g);
    const e = box(13, 6, 2, gEyeM, 0, 0, 0); e.rotation.z = s * .2; g.add(e); const p = box(4.5, 4.5, 2.2, mat('#1a0a26'), -s * 1.2, -.3, .3); g.add(p);
    const gl = glowSprite(new THREE.Color(1.2, .6, 1.8), 30); gl.position.z = 3; g.add(gl);
    const brow = box(16, 2.6, 3, new THREE.MeshStandardMaterial({ color: '#1c1028', roughness: 1 }), 0, 5, .6); brow.rotation.z = -s * .28; g.add(brow); return { g, e, p, gl, brow }; });
  function setGloom(t, o = {}) { stormClouds(t * .7, o.c || GC, o.R || 40, o.spread ?? 30, o.k ?? 1.25); E.cloudMat.color.set('#4e3468'); E.cloudMat.emissive.set('#140824');
    gloomEyes.visible = (o.eyes ?? 1) > .01; const c = o.c || GC; gloomEyes.position.copy(c).add(V(0, 0, 50)); gloomEyes.scale.setScalar(o.es ?? 1);
    gloomEyes.rotation.set(o.look ?? 0, o.yaw ?? 0, 0);
    gEyes.forEach(({ g, e, p, gl, brow }, i) => { g.scale.y = mix(.05, 1, o.eyes ?? 1) * (o.squint ?? 1); gl.material.opacity = .35 * (o.eyes ?? 1); p.position.y = -.3 - (o.pupilY || 0); p.position.x = (i ? -1 : 1) * 1.2 + (o.pupilX || 0); });
    gEyeM.emissiveIntensity = 3.0 * (o.glow ?? 1); }
  const fog = particles(360, '#3b2752', 7, false, .55); mine.push(fog);
  function setFog(t, o = {}) { fog.visible = true; fog.material.opacity = o.a ?? .55; fog.material.size = o.size || 7; const cx = o.cx || 0, cz = o.cz || 0, clear = o.clear || 0, R = o.R || 30;
    updParticles(fog, (s, i) => { const a = s[0] * PI * 2 + t * (.15 + s[1] * .2) * (i % 2 ? 1 : -1); let r = clear + (R - clear) * Math.sqrt(s[2]); const fr = o.front ?? 99; let x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (z > fr) z = fr - (z - fr) * .2 - 40; return [x, .5 + s[3] * (o.h || 5), z]; }); }

  // =================== SKY ===================
  let dayK = 0, grey = 0, dark = 0, dim = 0;
  const C = x => new THREE.Color(x);
  const DAY = { top: C('#3d7ad0'), mid: C('#8dbcec'), bot: C('#e4eefa'), fog: C('#cfdcec'), hs: C('#dfeaff'), hg: C('#8a8f9a') };
  const GRY = { top: C('#5a6270'), mid: C('#8a919c'), bot: C('#a7adb5'), fog: C('#8d939c') };
  function post() {
    const u = skyM.uniforms;
    if (dayK > 0) { const k = dayK; u.top.value.lerp(DAY.top, k); u.mid.value.lerp(DAY.mid, k); u.bot.value.lerp(DAY.bot, k); u.stars.value *= 1 - k;
      scene.fog.color.lerp(DAY.fog, k); scene.fog.density = mix(scene.fog.density, .0018, k); hemi.color.lerp(DAY.hs, k); hemi.groundColor.lerp(DAY.hg, k); hemi.intensity = mix(hemi.intensity, 1.25, k);
      renderer.toneMappingExposure = mix(renderer.toneMappingExposure, .95, k); scene.userData.winMat.emissiveIntensity = mix(scene.userData.winMat.emissiveIntensity, .2, k);
      for (const l of lanterns) l.intensity = mix(l.intensity, 0, k); moon.material.opacity = moonCore.material.opacity = 0; }
    sunGlow.material.opacity *= .35;
    if (grey > 0) { const k = grey; u.top.value.lerp(GRY.top, k); u.mid.value.lerp(GRY.mid, k); u.bot.value.lerp(GRY.bot, k); scene.fog.color.lerp(GRY.fog, k); scene.fog.density = mix(scene.fog.density, .006, k);
      hemi.color.lerp(C('#b8c0cc'), k); hemi.intensity = mix(hemi.intensity, .9, k); sunGlow.material.opacity *= 1 - k; renderer.toneMappingExposure = mix(renderer.toneMappingExposure, .9, k); }
    if (dark > 0) { const k = dark; scene.fog.color.lerp(C('#05040a'), k); scene.fog.density = mix(scene.fog.density, .05, k); hemi.intensity = mix(hemi.intensity, .12, k); renderer.toneMappingExposure = mix(renderer.toneMappingExposure, .8, k);
      for (const l of lanterns) l.intensity *= 1 - k; sunGlow.material.opacity *= 1 - k; }
    if (dim > 0) { for (const l of lanterns) l.intensity *= 1 - dim * .85; scene.userData.winMat.emissiveIntensity *= 1 - dim * .7; moon.material.opacity *= 1 - dim; moonCore.material.opacity *= 1 - dim; }
  }
  function badge(a) {
    return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4));
      hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .83); hg.scale(z * s, z * s); hg.rotate(-.04);
      hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-250, -62, 500, 124, 30); hg.fill(); hg.stroke();
      hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('PART 2 SOON', 0, 6);
      hg.restore(); hg.textAlign = 'left'; };
  }

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 1.9, 'IN THIS TOWN, YOU GET A *SUPERPOWER*...'], [1.95, 3.9, 'ON THE *WORST DAY* OF YOUR LIFE.'], [3.95, 5.5, 'YOUR POWER *MATCHES* YOUR DAY.'],
    [5.55, 7.2, 'RUBY LOST HER *KITE*...'], [7.25, 8.8, 'NOW SHE CAN *FLY*.'], [8.85, 10.5, 'BEN GOT LOST IN A *DARK CAVE*...'], [10.55, 12.0, 'NOW HE *GLOWS*.'],
    [12.05, 13.6, 'OUR TEACHER SAT IN *TRAFFIC*...'], [13.65, 15.0, 'FOR *SIX HOURS*.'], [15.05, 16.5, 'NOW HE *TELEPORTS*.'],
    [16.55, 18.0, 'AND ME?'], [18.05, 19.5, '*NOTHING*.'], [19.55, 21.3, 'I\'VE NEVER HAD A REALLY *BAD* DAY.'], [21.35, 23.0, 'AND POWERS DON\'T *WORK* ON ME.'],
    [23.05, 24.8, 'A *FIREBALL* HIT ME ONCE...'], [24.85, 26.2, 'IT JUST... *FIZZLED*.'], [26.25, 27.9, 'THEY CALL ME *LUCKY*.'], [27.95, 29.6, 'I DON\'T *FEEL* LUCKY.'],
    [29.65, 31.3, 'THEN THE *GLOOM* CAME.'], [31.35, 33.2, 'WHEREVER IT WENT...'], [33.25, 35.2, 'PEOPLE RELIVED THEIR *WORST DAY*.'],
    [35.25, 36.9, 'RUBY *FELL*.'], [36.95, 38.5, 'BEN\'S GLOW WENT *OUT*.'], [38.55, 40.2, 'EVERY HERO IN TOWN *CRIED*.'],
    [40.25, 41.9, 'EVERYONE... EXCEPT *ME*.'], [41.95, 43.6, 'THE GLOOM *STOPPED*.'], [43.65, 45.2, 'IT TURNED... TO *ME*.'],
    [45.25, 48.0, '"WHY AREN\'T *YOU* CRYING?"'],
  ];
  const DURATION = 50.0;
  const SEGMENTS = [0, 3.95, 7.25, 10.55, 15.05, 18.05, 21.35, 24.85, 27.95, 31.35, 35.25, 38.55, 41.95, 45.25, 50.0];

  const KP = [[-6.5, 3], [-3.5, 5.5], [3.6, 5.2], [6.8, 2.6], [-8.5, -1.5], [8.7, -1.8], [-1.5, 7.5], [1.8, -3.5], [-5, -4], [5.2, -4.5]];
  function kids(t, mode, o = {}) { const n = o.n ?? 8; for (let i = 0; i < n; i++) { const [x, z] = KP[i], c = crowd[i]; const ph = t * 9 + i * 1.7;
      const px = x + (o.dx || 0), pz = z + (o.dz || 0); place(c, px, 0, pz, faceTo(px, pz, o.lx ?? 0, o.lz ?? 0)); c.userData.armR.rotation.set(0, 0, 0);
      if (mode === 'cheer') poseAvatar(c, { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .25, pitch: o.pitch ?? -.15 });
      else if (mode === 'laugh') poseAvatar(c, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(ph)) * .1 });
      else if (mode === 'point') { poseAvatar(c, { expr: i % 2 ? 'laugh' : 'happy', bob: Math.abs(Math.sin(ph)) * .08 }); if (i % 2 === 0) c.userData.armR.rotation.set(-1.6, 0, 0); }
      else if (mode === 'scared') poseAvatar(c, { expr: 'shock', armsOut: .35, pitch: -.35 });
      else if (mode === 'cry') { poseAvatar(c, { expr: 'worried', pitch: .25, bob: Math.sin(t * 14 + i) * .04 }); c.userData.armL.rotation.set(-2.2, 0, .5); c.userData.armR.rotation.set(-2.2, 0, -.5); }
      else poseAvatar(c, { expr: 'smile', pitch: -.1 }); } }

  function frame(t) {
    for (const o of mine) o.visible = false; juice.visible = false;
    let flash = 0, fade = 0, extra = null, env = 2, shk = 0, bloomS = .6;
    dayK = .55; grey = 0; dark = 0; dim = 0; sparks.material.color.setRGB(3, 2.1, .6); motes.material.color.setRGB(2, 1.6, 1); burst.material.color.setRGB(1.6, 1.0, 2.2); E.cloudMat.color.set('#2a2238'); E.cloudMat.emissive.set('#000000');
    if (t < 1.95) { // A: frame 0 — Ruby flies right over the camera, sparkle trail, golden afternoon
      const k = t / 1.95, p = V(mix(-2.6, 2.6, k), 8.6 + Math.sin(t * 2) * .3, -.5);
      fly(ruby, p, PI / 2 - .75, { t, tilt: .85 }); ruby.userData.head.rotation.x = -.7; trail(t, p, V(.7, 0, .7), new THREE.Color(2.2, 1.7, 2.2));
      at(ben, -4.5, 3, .3, { expr: 'happy', armsUp: .6, pitch: -.4 }); setBenGlow(.8);
      cam(V(.6, 3.0, 13.5), V(.3, 8.2, -1), 54);
      keyFrom(4, 2, 6, 1.5, '#ffe2b8'); rim(V(60, 40, -120), V(0, 8, 0), 3.0, '#ffb070');
    } else if (t < 3.95) { // A2: wide — the whole square full of powers
      const lt = t - 1.95; const a = lt * .9, p = V(Math.cos(a) * 8, 10 + Math.sin(lt * 3) * .5, -2 + Math.sin(a) * 5);
      fly(ruby, p, a + PI, { t, tilt: 1.15 }); trail(t, p, V(-Math.sin(a), 0, Math.cos(a)), new THREE.Color(2.2, 1.7, 2.2));
      at(ben, -6, 1, .4, { expr: 'happy', armsOut: .6 }); setBenGlow(1);
      at(fireKid, 6, 1, -.4, { expr: 'determined', pitch: -.2 }); fireKid.userData.armR.rotation.set(-2.6, 0, .2); setFire(V(6.6, 7.4 + Math.abs(Math.sin(t * 5)) * .8, 1.2), 1, 1.1);
      const tp = lt > .8; at(teacher, tp ? 0 : -1.5, tp ? -4 : -6, 0, { expr: 'smile' }, { s: 1.2 }); doBurst(V(0, 4, -4), 1 - lin(.8, 1.3, lt), 6); if (lt > .8 && lt < 1.8) sparkAt(lt, V(0, 4, -4), .8, 2.6, new THREE.Color(1.6, 1.0, 2.6));
      kids(t, 'cheer', { n: 8, dz: 1, lz: -6 });
      cam(V(0, 6.5, 26 - lt * .8), V(0, 5.5, -2), 54);
      keyFrom(4, 6, 6, 1.5, '#ffe2b8'); rim(V(60, 40, -120), V(0, 8, 0), 2.6, '#ffb070');
    } else if (t < 5.55) { // B: your power matches your day — fire kid juggles fireballs
      const lt = t - 3.95;
      at(fireKid, 0, 0, 0, { expr: 'happy', pitch: -.3 }); const u = fireKid.userData; u.armR.rotation.set(-2.4 + Math.sin(t * 9) * .3, 0, .3); u.armL.rotation.set(-2.4 - Math.sin(t * 9) * .3, 0, -.3);
      setFire(V(Math.sin(t * 4.5) * 1.3, 7.2 + Math.abs(Math.cos(t * 4.5)) * 1.6, .4), 1, .9);
      
      cam(V(-1.2, 5.5, 9.5 - lt * .5), V(0, 5.8, 0), 50);
      keyFrom(-3, 3, 6, 1.4, '#ffe2b8'); rim(V(0, 12, -20), V(0, 6, 0), 2.2, '#ffb070');
    } else if (t < 7.25) { // C (flashback, grey): Ruby lost her kite
      const lt = t - 5.55; grey = 1; dayK = .6;
      at(ruby, 0, 0, PI + .3, { expr: 'worried', pitch: -.55 }, { tears: lt > .6 }); ruby.userData.armR.rotation.set(-2.4, 0, .2);
      const kp = V(4 + lt * 2.5, 9 + lt * 3.5, -6 - lt * 2); kite.visible = true; kite.position.copy(kp); kite.rotation.set(0, 0, Math.sin(t * 4) * .3 - .4);
      setString(kp.clone().add(V(0, -.8, 0)), kp.clone().add(V(-2.5, -5, 1.5)));
      cam(V(-2.2, 2.4, 8.5), V(1.2, 7, -2), 52);
      keyFrom(-3, 5, 6, 1.0, '#e8eef8'); rim(V(10, 30, -40), V(0, 5, 0), 1.2, '#cfd8e8');
    } else if (t < 8.85) { // D: now she can fly — rockets up
      const lt = t - 7.25; const up = eIn(lin(.2, 1.4, lt));
      const p = V(0, up * 14, 0);
      if (lt < .2) at(ruby, 0, 0, PI, { expr: 'determined', pitch: -.3, armsUp: .4 }); else { at(ruby, 0, 0, PI, { expr: 'happy', armsUp: 1, pitch: -.3 }, { y: p.y }); ruby.userData.legL.rotation.x = .1; ruby.userData.legR.rotation.x = -.1; }
      if (lt > .2) { trail(t, p, V(0, 1, 0), new THREE.Color(2.2, 1.7, 2.2)); sparkAt(lt, V(0, .5, 0), .2, 3, new THREE.Color(2.4, 1.8, 2.4)); }
      cam(V(0, 1.2, 10), V(0, 4 + up * 10, 0), 60);
      keyFrom(-3, 3, 6, 1.6, '#ffe2b8'); rim(V(0, 30, -30), V(0, 6, 0), 2.6, '#ffb070');
      flash = lt > .2 ? .15 * Math.exp(-(lt - .2) * 8) : 0; shk = lt > .2 ? .1 * Math.exp(-(lt - .2) * 5) : 0;
    } else if (t < 12.05) { // E/F: Ben lost in a dark cave... now he glows
      const lt = t - 8.85, lit = t > 10.55; cave.visible = true; cave.position.set(0, 0, -2); dark = lit ? .6 : .92; dayK = 0;
      if (!lit) { at(ben, 0, 0, 0, { sit: true, expr: 'worried', pitch: .2 }, { y: -1.05, tears: 1 }); ben.userData.armL.rotation.set(-1.0, 0, .5); ben.userData.armR.rotation.set(-1.0, 0, -.5); setBenGlow(0);
        benLight.intensity = 0; E.gold.color.set('#6a7aa0'); E.gold.position.set(1, 4, 4); E.gold.intensity = 3; cam(V(.8, 3.6, 7.5 - lt * .3), V(0, 2.6, 0), 50); }
      else { const l2 = t - 10.55, g = eOut(lin(0, .4, l2)); at(ben, 0, 0, 0, { expr: 'happy', armsOut: .5 * g, pitch: -.2 }); setBenGlow(g);
        cam(V(0, 4.2, 9.5 - l2 * .3), V(0, 4.2, 0), 52); flash = .15 * Math.exp(-l2 * 8); doBurst(V(0, 4, .5), 1 - lin(0, .6, l2), 5, new THREE.Color(.4, 1.0, 1.3)); }
      keyFrom(-3, 3, 6, lit ? .6 : .25, '#aac0ff'); rim(V(0, 10, -10), V(0, 4, 0), lit ? .8 : .3, '#7fd8ff');
    } else if (t < 15.05) { // G: teacher in traffic for six hours
      const lt = t - 12.05; dayK = .9;
      cars.forEach((c, i) => { c.visible = true; c.position.set(-i * 5.2 + 3, 0, 0); c.rotation.set(0, 0, 0); });
      at(teacher, 2.3, 0, PI / 2, { sit: true, expr: t > 13.65 ? 'worried' : 'neutral', pitch: t > 13.65 ? .35 : 0, bob: 0 }, { y: .25, s: 1.05 });
      teacher.userData.armL.rotation.set(-1.3, 0, 0); teacher.userData.armR.rotation.set(-1.3, 0, 0);
      if (t < 13.65) cam(V(10, 3.2, 9.5), V(-2, 2.6, 0), 50); else { const l2 = t - 13.65; cam(V(9.0, 4.4, 2.0 - l2 * .2), V(2.3, 4.5, 0), 40); }
      keyFrom(3, 5, 6, 1.5, '#fff0dd'); rim(V(-30, 30, -40), V(0, 3, 0), 2.0, '#ffc890');
      shk = t > 13.65 ? 0 : 0;
    } else if (t < 16.55) { // H: now he teleports — poof!
      const lt = t - 15.05, pop = lt > .35;
      if (!pop) { at(teacher, -6, -3, .4, { expr: 'determined' }, { s: 1.2 }); }
      else { at(teacher, 1.5, 0, -.2, { expr: 'happy', armsOut: .4 * eOut(lin(.35, .6, lt)) }, { s: 1.2 }); }
      doBurst(V(-6, 4, -3), 1 - lin(.3, .7, lt), 6); doBurst(V(1.5, 4.5, 0), pop ? 1 - lin(.35, .9, lt) : 0, 7);
      if (pop) sparkAt(lt, V(1.5, 4.5, 0), .35, 3, new THREE.Color(1.6, 1.0, 2.6));
      kids(t, pop ? 'cheer' : 'idle', { n: 6, dz: 2, lx: 1.5, lz: 0 });
      cam(V(-1, 7.0, 23), V(-1, 4.0, 0), 50);
      keyFrom(3, 5, 6, 1.5, '#fff0dd'); rim(V(-30, 30, -40), V(0, 3, 0), 2.0, '#ffc890');
      flash = pop ? .15 * Math.exp(-(lt - .35) * 9) : 0;
    } else if (t < 18.05) { // I: and me?
      const lt = t - 16.55;
      at(hero, 0, 0, 0, { expr: 'smile', armsOut: .35 * sm(.2, .6, lt), pitch: -.05 });
      cam(V(.4, 5.3, 8.6 - lt * .3), V(0, 5.0, 0), 48);
      keyFrom(-3, 3, 6, 1.5, '#ffe2b8'); rim(V(0, 14, -20), V(0, 5, 0), 2.4, '#ffb070');
    } else if (t < 19.55) { // J: nothing (tries a power pose — tiny pop, nothing)
      const lt = t - 18.05; const push = sm(0, .25, lt);
      at(hero, 0, 0, 0, { expr: lt > .7 ? 'worried' : 'determined', pitch: -.05 }); hero.userData.armL.rotation.set(-1.5 * push, 0, 0); hero.userData.armR.rotation.set(-1.5 * push, 0, 0);
      if (lt > .3 && lt < .9) { smoke.visible = true; smoke.material.opacity = .5 * (1 - lin(.3, .9, lt)); const e = eOut(lin(.3, .9, lt)); updParticles(smoke, (s, i) => i % 6 ? [0, -500, 0] : [(s[0] - .5) * .6 * e, 3.3 + (s[1] - .5) * .6 * e + e * .5, 2.6 + s[2] * .5]); }
      cam(V(-2.5, 4.6, 8.5), V(0, 3.8, 1), 50);
      keyFrom(-3, 3, 6, 1.5, '#ffe2b8'); rim(V(0, 14, -20), V(0, 5, 0), 2.4, '#ffb070');
    } else if (t < 21.35) { // K: never had a bad day — flowerpot misses me by an inch, I sip juice
      const lt = t - 19.55; const fall = eIn(lin(.1, .65, lt)), landed = lt > .65;
      at(hero, 0, 0, .2, { expr: 'happy', pitch: -.05 }); juice.visible = true; hero.userData.armR.rotation.set(-1.6 + .3 * Math.sin(lt * 2), 0, -.35);
      pot.visible = true; pot.position.set(1.7, mix(16, .45, fall), .6); pot.rotation.set(0, 0, landed ? .25 : lt * 3);
      if (landed) { dust.visible = true; dust.material.opacity = .5 * (1 - lin(.65, 1.4, lt)); const e = eOut(lin(.65, 1.2, lt)); dust.material.size = .9; updParticles(dust, s => [1.7 + (s[0] - .5) * 3 * e, .2 + s[1] * 1.2 * e, .6 + (s[2] - .5) * 2 * e]); shk = .08 * Math.exp(-(lt - .65) * 8); }
      cam(V(.8, 4.4, 9.5), V(.6, 3.8, 0), 50);
      keyFrom(-3, 3, 6, 1.5, '#ffe2b8'); rim(V(0, 14, -20), V(0, 5, 0), 2.4, '#ffb070');
    } else if (t < 23.05) { // L: powers don't work on me — Ruby can't lift me
      const lt = t - 21.35; const strain = Math.sin(t * 16) * .06;
      at(hero, 0, 0, 0, { expr: 'smile', armsUp: .95, pitch: -.15 });
      at(ruby, 0, 0, 0, { expr: 'determined', armsUp: 1, pitch: .5, bob: strain }, { y: 6.1 + strain, noBlob: 1 }); ruby.rotation.x = .15;
      ruby.userData.legL.rotation.x = Math.sin(t * 18) * .5; ruby.userData.legR.rotation.x = -Math.sin(t * 18) * .5;
      cam(V(-1.8, 6.0, 12.5 - lt * .4), V(0, 7.4, 0), 52);
      keyFrom(-3, 3, 6, 1.5, '#ffe2b8'); rim(V(0, 14, -20), V(0, 6, 0), 2.4, '#ffb070');
    } else if (t < 24.85) { // M: a fireball hit me once...
      const lt = t - 23.05, k = eIn(lin(.4, 1.8, lt));
      at(fireKid, -6.5, -1, faceTo(-6.5, -1, 0, 0), { expr: 'determined' }); fireKid.userData.armR.rotation.set(-1.6 - (1 - sm(.2, .45, lt)) * 1.0, 0, 0);
      at(hero, 0, 0, -.5, { expr: lt > 1.0 ? 'shock' : 'neutral', pitch: -.05 });
      const fp = lerpV(V(-5.6, 4.8, -.6), V(0, 3.3, .6), k); setFire(fp, lt > .35 ? 1 : 0, 1.1);
      embers.visible = true; updParticles(embers, s => { const life = (t * 2 + s[3]) % 1; return [fp.x - life * 3, fp.y + (s[1] - .5) * .8, fp.z + (s[2] - .5) * .8]; });
      cam(V(-3.2, 4.4, 17), V(-3.2, 3.8, 0), 52);
      keyFrom(-3, 3, 6, 1.4, '#ffe2b8'); rim(V(0, 14, -20), V(0, 5, 0), 2.2, '#ffb070');
    } else if (t < 26.25) { // N: it just... fizzled (puff of smoke, I blink)
      const lt = t - 24.85;
      at(hero, 0, 0, -.2, { expr: lt > .9 ? 'smile' : 'neutral', pitch: -.05 });
      setFire(V(0, 3.3, .9), clamp(1 - lt * 5), mix(1.1, .1, clamp(lt * 5)));
      smoke.visible = true; smoke.material.opacity = .7 * (1 - lin(.3, 1.4, lt)); const e = eOut(lin(0, 1.0, lt)); smoke.material.size = 1.4;
      updParticles(smoke, s => [(s[0] - .5) * 2.5 * e, 3.3 + s[1] * 3.2 * e, .9 + (s[2] - .5) * 1.5 * e]);
      cam(V(.4, 5.1, 7.8), V(0, 4.6, 0), 48);
      keyFrom(-3, 3, 6, 1.5, '#ffe2b8'); rim(V(0, 14, -20), V(0, 5, 0), 2.4, '#ffb070');
    } else if (t < 27.95) { // O: they call me Lucky
      const lt = t - 26.25;
      at(hero, 0, 0, 0, { expr: 'smile', pitch: .05 }); hero.userData.armR.rotation.set(-.4, 0, 0);
      kids(t, 'point', { n: 6, dz: -5, lx: 0, lz: 0 });
      at(ruby, -3, -3, faceTo(-3, -3, 0, 0), { expr: 'laugh', belly: 1 }); at(ben, 3.2, -3, faceTo(3.2, -3, 0, 0), { expr: 'happy', wave: t * 8 });
      cam(V(0, 9.5, 17 - lt * .6), V(0, 3, 0), 50);
      keyFrom(-3, 6, 6, 1.5, '#ffe2b8'); rim(V(0, 14, -20), V(0, 5, 0), 2.4, '#ffb070');
    } else if (t < 29.65) { // P: I don't feel lucky — alone on a crate at dusk
      const lt = t - 27.95; env = 2.4; dayK = .3;
      at(hero, 0, 0, .7, { sit: true, expr: 'worried', pitch: .35, yaw: -.4 }, { y: -1.05 }); hero.userData.armL.rotation.set(-1.0, 0, .3); hero.userData.armR.rotation.set(-1.0, 0, -.3);
      cam(V(-1.0, 3.4, 8.6 - lt * .5), V(0, 2.6, 0), 48);
      keyFrom(4, 3, 6, 1.1, '#ffc890'); rim(V(0, 14, -20), V(0, 5, 0), 2.0, '#ff9a60');
    } else if (t < 31.35) { // Q: then the Gloom came — giant dark cloud rolls over the roofs, eyes open
      const lt = t - 29.65; env = mix(2.4, 3, sm(0, 1.2, lt)); dayK = 0; dim = .5;
      const c = V(0, 48, -110 + lt * 12); setGloom(t, { c, eyes: eOut(lin(.7, 1.3, lt)) });
      cam(V(0, 4.0, 26), V(0, 34, -40), 58);
      keyFrom(4, 6, 6, 1.0, '#cdb8ff'); rim(V(0, 60, -80), V(0, 10, 0), 2.0, '#b070ff');
      shk = .05 + .1 * lin(.7, 1.0, lt) * Math.exp(-(lt - .7) * 3);
    } else if (t < 33.25) { // R: wherever it went... fog floods the square, kids look up scared
      const lt = t - 31.35; env = 3; dim = .8;
      setGloom(t, { c: V(0, 48, -90), eyes: 1 }); kids(t, 'scared', { n: 8, lx: 0, lz: -30 });
      setFog(t, { front: mix(-30, 20, eIO(lin(0, 1.8, lt))), R: 34, h: 4 });
      cam(V(0, 5.5, 22), V(0, 6, 0), 54);
      keyFrom(4, 6, 6, 1.0, '#cdb8ff'); rim(V(0, 60, -80), V(0, 10, 0), 2.0, '#b070ff');
    } else if (t < 35.25) { // S: people relived their worst day — kids crying in the fog
      const lt = t - 33.25; env = 3; dim = .85;
      kids(t, 'cry', { n: 4, lx: 0, lz: 12 }); at(fireKid, -1.6, 2.5, .2, { expr: 'worried', pitch: .3 }, { tears: 1 }); fireKid.userData.armL.rotation.set(-2.2, 0, .5); fireKid.userData.armR.rotation.set(-2.2, 0, -.5);
      setFog(t, { R: 26, h: 4, a: .6 });
      cam(V(-.5, 4.8, 9.5 - lt * .4), V(-1.2, 4.4, 2), 50);
      keyFrom(4, 4, 6, 1.0, '#cdb8ff'); rim(V(0, 30, -40), V(0, 5, 0), 1.8, '#b070ff');
    } else if (t < 36.95) { // T: Ruby fell
      const lt = t - 35.25; env = 3; dim = .85; const f = eIn(lin(0, .6, lt)), down = lt > .6;
      if (!down) { fly(ruby, V(0, mix(11, 1.2, f), 0), PI / 2, { t, tilt: mix(1.2, .3, f), expr: 'shock' }); }
      else { at(ruby, 0, 0, .1, { sit: true, expr: 'worried', pitch: .25 }, { y: -1.05, tears: 1 }); ruby.userData.armL.rotation.set(-2.2, 0, .5); ruby.userData.armR.rotation.set(-2.2, 0, -.5); }
      if (down) { dust.visible = true; dust.material.size = 1.4; dust.material.opacity = .45 * (1 - lin(.6, 1.5, lt)); const e = eOut(lin(.6, 1.3, lt)); updParticles(dust, s => [(s[0] - .5) * 5 * e, .2 + s[1] * 1.4 * e, (s[2] - .5) * 3 * e]); shk = .15 * Math.exp(-(lt - .6) * 7); }
      setFog(t, { R: 22, h: 3, a: .5 });
      cam(V(0, 3.8, 9.5), V(0, mix(6, 2.6, f), 0), 52);
      keyFrom(4, 4, 6, 1.1, '#cdb8ff'); rim(V(0, 30, -40), V(0, 5, 0), 1.8, '#b070ff');
    } else if (t < 38.55) { // U: Ben's glow went out
      const lt = t - 36.95; env = 3; dim = .9; const g = 1 - eIO(lin(.1, 1.0, lt));
      at(ben, 0, 0, 0, { expr: g > .5 ? 'shock' : 'worried', pitch: .2 }, { tears: g < .5 }); setBenGlow(g);
      setFog(t, { R: 20, h: 3, a: .5 });
      cam(V(.5, 5.2, 8.2), V(0, 4.8, 0), 48);
      keyFrom(4, 4, 6, .9, '#cdb8ff'); rim(V(0, 30, -40), V(0, 5, 0), 1.6, '#b070ff');
    } else if (t < 40.25) { // V: every hero in town cried (wide, teacher too)
      const lt = t - 38.55; env = 3; dim = .9;
      kids(t, 'cry', { n: 10, lx: 0, lz: 30 });
      at(teacher, 0, -2, 0, { expr: 'worried', pitch: .3 }, { s: 1.2, tears: 1 }); teacher.userData.armL.rotation.set(-2.2, 0, .5); teacher.userData.armR.rotation.set(-2.2, 0, -.5);
      setGloom(t, { c: V(0, 48, -85), eyes: 1 }); setFog(t, { R: 30, h: 4, a: .55 });
      cam(V(0, 13 - lt * .8, 24), V(0, 4, -2), 52);
      keyFrom(4, 8, 6, 1.0, '#cdb8ff'); rim(V(0, 60, -80), V(0, 10, 0), 2.0, '#b070ff');
    } else if (t < 41.95) { // W: everyone... except me (a clear circle around me)
      const lt = t - 40.25; env = 3; dim = .9;
      at(hero, 0, 0, 0, { expr: 'worried', yaw: Math.sin(lt * 2.2) * .5, pitch: -.1 });
      kids(t, 'cry', { n: 6, dx: 0, dz: -9, lx: 0, lz: 20 });
      setFog(t, { R: 18, h: 3.5, a: .6, clear: 4.2 });
      const a = lt * .35; cam(V(Math.sin(a) * 11, 3.0, Math.cos(a) * 11), V(0, 4.6, 0), 52);
      keyFrom(3, 4, 6, 1.3, '#e0d0ff'); rim(V(0, 30, -40), V(0, 5, 0), 2.2, '#b070ff');
      E.gold.color.set('#ffe0a0'); E.gold.position.set(0, 6, 3); E.gold.intensity = 6;
    } else if (t < 43.65) { // X: the Gloom stopped (looming over the tower)
      const lt = t - 41.95; env = 3; dim = .95;
      setGloom(t, { c: V(0, 48, -75), eyes: 1, es: 1 + .04 * Math.sin(t * 3), squint: lt > .4 ? .7 : 1 });
      cam(V(0, 6, 22), V(0, 38, -30), 58);
      keyFrom(4, 6, 6, 1.0, '#cdb8ff'); rim(V(0, 60, -80), V(0, 10, 0), 2.0, '#b070ff');
      shk = lt > .4 ? .12 * Math.exp(-(lt - .4) * 4) : 0;
    } else if (t < 45.25) { // Y: it turned... to me (over my shoulder, eyes look down)
      const lt = t - 43.65; env = 3; dim = .95; const k = eIO(lin(.1, 1.0, lt));
      at(hero, 0, 0, PI, { expr: 'shock', pitch: -.45 });
      setGloom(t, { c: V(0, 48, -72), eyes: 1, look: .25 * k, pupilY: 1.2 * k, squint: .8 });
      setFog(t, { R: 18, h: 3, a: .5, clear: 4 });
      cam(V(1.4, 3.4, 6.5), V(0, 30, -30), 62);
      keyFrom(3, 4, 4, 1.2, '#e0d0ff'); rim(V(0, 60, -80), V(0, 10, 0), 2.4, '#b070ff');
    } else if (t < 48.05) { // Z: "Why aren't YOU crying?" — huge eyes, close
      const lt = t - 45.25; env = 3; dim = .95;
      const talk = .85 + .15 * Math.sin(t * 11) * (lt < 2.3 ? 1 : 0);
      setGloom(t, { c: V(0, 44, -70), eyes: 1, look: .25, pupilY: 1.2, squint: mix(.8, .55, sm(0, 1.5, lt)), glow: talk, es: 1.05 });
      cam(V(0, 30, 40 - lt * 3), V(0, 43, -20), 56);
      keyFrom(3, 4, 4, 1.0, '#e0d0ff'); rim(V(0, 60, -80), V(0, 10, 0), 2.4, '#b070ff');
      shk = .06 * Math.sin(t * 11) * (lt < 2.3 ? 1 : 0);
    } else { // AA: me — not crying. PART 2 SOON
      const lt = t - 48.05; env = 3; dim = .95;
      at(hero, 0, 0, 0, { expr: lt > .5 ? 'determined' : 'worried', pitch: -.35 });
      setFog(t, { R: 18, h: 3, a: .55, clear: 4 });
      cam(V(.3, 5.0, 7.6 - lt * .3), V(0, 5.4, 0), 48);
      keyFrom(-3, 3, 6, 1.3, '#e0d0ff'); rim(V(0, 30, -40), V(0, 6, 0), 2.6, '#b070ff');
      E.gold.color.set('#c88bff'); E.gold.position.set(0, 12, -4); E.gold.intensity = 6;
      extra = badge(lin(.35, .75, lt)); fade = lin(49.7, 50.0, t) * .6;
    }
    return { flash, fade, extra, env, shk, bloomS, post };
  }
  // =================== THUMBNAIL (cover) ===================
  function coverText(lines, tag) { const z = W / 1080; hg.clearRect(0, 0, W, H); hg.drawImage(E.vig, 0, 0);
    const txt = (s, x, y, size, fill, rot = 0) => { hg.save(); hg.translate(x, y); hg.rotate(rot); hg.font = `bold ${size}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle';
      hg.lineJoin = 'round'; hg.lineWidth = size * .22; hg.strokeStyle = '#000'; hg.shadowColor = 'rgba(0,0,0,.75)'; hg.shadowBlur = size * .3; hg.shadowOffsetY = size * .08; hg.strokeText(s, 0, 0);
      hg.shadowColor = 'transparent'; hg.fillStyle = fill; hg.fillText(s, 0, 0); hg.restore(); };
    lines.forEach(([s, y, size, fill]) => txt(s, W / 2, H * y, size * z, fill, -.03));
    if (tag) { hg.save(); hg.translate(W / 2, H * .055); hg.rotate(-.03); hg.fillStyle = '#ff3b3b'; hg.strokeStyle = '#000'; hg.lineWidth = 8 * z; hg.beginPath(); hg.roundRect(-150 * z, -44 * z, 300 * z, 88 * z, 22 * z); hg.fill(); hg.stroke();
      hg.font = `bold ${58 * z}px Pop`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#fff'; hg.fillText(tag, 0, 4 * z); hg.restore(); }
    hg.textAlign = 'left'; }
  function applyEnv(r) { E.setEnv(r.env ?? 0); (r.post || (() => {}))(); E.bloom.strength = r.bloomS ?? .6; camera.updateMatrixWorld(); }

  function thumb(o = {}) { E.hideAll(); const r = frame(41.0);
    for (let i = 0; i < 10; i++) crowd[i].visible = false;
    kids(3, 'cry', { n: 6, dz: -9, lx: 0, lz: 20 });
    at(hero, 0, 0, 0, { expr: 'determined', pitch: -.3, armsOut: .25 });
    setGloom(3, { c: V(0, o.gy ?? 30, o.gz ?? -78), eyes: 1, squint: .75, look: .15, pupilY: 1, es: o.es ?? 1 });
    setFog(3, { R: 18, h: 3.5, a: .6, clear: 4.2 });
    cam(V(0, o.cy ?? 3.0, o.cz ?? 11), V(0, o.ly ?? 11, -6), o.fov ?? 62);
    keyFrom(0, 3, 6, 1.5, '#e0d0ff'); rim(V(0, 30, -40), V(0, 5, 0), 2.6, '#b070ff'); E.gold.color.set('#ffe0a0'); E.gold.position.set(0, 6, 3); E.gold.intensity = 7;
    applyEnv(r);
    coverText([['EVERYONE CRIED...', .125, 100, '#ffffff'], ['EXCEPT ME?!', .2, 150, '#ffd83a']], 'PART 1'); }
  return { CAPS, DURATION, SEGMENTS, frame, thumb };
}
