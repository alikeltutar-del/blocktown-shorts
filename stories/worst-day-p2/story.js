// Story: In This Town, You Get a Superpower on Your Worst Day (Part 2 of 2, final) — original Blocktown script.
// The Gloom made everyone relive their worst day, except Lucky (powers don't work on him). Its darkness fizzled on him,
// it roared, he sneezed. He walked into the Gloom: inside it was raining on just one kid, Theo, with a birthday cake and
// no guests. "Nobody came to my party." That was his worst day, and the Gloom was his power. Lucky couldn't fight him,
// so he sat down and sang happy birthday (badly). Theo laughed. Then Ruby came, then Ben, then the whole town.
// The rain stopped, the Gloom turned into confetti, the candles lit. You can also get a power on your BEST day:
// Lucky's hands glow gold — his power is ending bad days. Theo is his best friend now; nobody misses his party anymore.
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
  let inside = 0;
  function post2() { post(); if (inside > 0) { const k = inside; scene.fog.color.lerp(C('#1c1030'), k); scene.fog.density = mix(scene.fog.density, .035, k);
      skyM.uniforms.top.value.lerp(C('#140a22'), k); skyM.uniforms.mid.value.lerp(C('#24143a'), k); skyM.uniforms.bot.value.lerp(C('#2e1a48'), k);
      hemi.color.lerp(C('#8a70c0'), k); hemi.intensity = mix(hemi.intensity, .55, k); for (const l of lanterns) l.intensity *= 1 - k; scene.userData.winMat.emissiveIntensity *= 1 - k * .8; sunGlow.material.opacity *= 1 - k; skyM.uniforms.stars.value *= 1 - k; } }
  function badgeEnd(a) {
    return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4));
      hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .83); hg.scale(z * s, z * s); hg.rotate(-.04);
      hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-190, -62, 380, 124, 30); hg.fill(); hg.stroke();
      hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('THE END', 0, 6);
      hg.restore(); hg.textAlign = 'left'; };
  }

  // =================== PART 2 PROPS ===================
  const theo = person({ seed: 86, skin: '#f0c4a0', hair: 'swoop', hairColor: '#3a5bd8', iris: '#3a4a9a', shirt: { style: 'hoodie', base: '#8a8f9a', trim: '#5a5f6a' }, pants: '#3a3550', shoes: '#ffd23a' });
  { const hat = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.3, 10), new THREE.MeshStandardMaterial({ color: '#ff6fa8', roughness: .6 })); hat.position.set(.2, 2.05, 0); hat.rotation.z = -.2; theo.userData.head.add(hat);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), mat('#ffd23a')); pom.position.set(.33, 2.72, 0); theo.userData.head.add(pom); }
  const TS = .85, TP = V(0, 0, 0);
  // cake on a little box table
  const cake = reg(new THREE.Group()); const flames = [];
  { cake.add(box(2.2, 1.2, 2.2, mat('#8a5a2b', { roughness: .9 }), 0, .6, 0));
    { const l1 = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .6, 16), mat('#ff9ac2', { roughness: .6 })); l1.position.y = 1.5; cake.add(l1); }
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .45, 16), mat('#fff4f0', { roughness: .6 })); top.position.y = 2.0; cake.add(top);
    const fm = new THREE.MeshStandardMaterial({ color: '#ffd76a', emissive: '#ffa21a', emissiveIntensity: 2.4 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const c = box(.1, .45, .1, mat(['#5ab0ff', '#ffd23a', '#7ad65a', '#ff6fa8', '#b98aff'][i]), Math.cos(a) * .38, 2.45, Math.sin(a) * .38); cake.add(c);
      const f = box(.12, .2, .12, fm, Math.cos(a) * .38, 2.78, Math.sin(a) * .38); cake.add(f); flames.push(f); } }
  const cakeGlow = reg(glowSprite(new THREE.Color(1.8, 1.2, .5), 2.6)); const cakeL = new THREE.PointLight('#ffb050', 0, 14, 1.6); reg(cakeL);
  function setCake(p, lit) { cake.visible = true; cake.position.copy(p); flames.forEach(f => f.visible = lit > .01); cakeGlow.visible = lit > .01; cakeGlow.position.copy(p).add(V(0, 2.9, 0)); cakeGlow.material.opacity = .45 * lit; cakeL.visible = true; cakeL.intensity = 10 * lit; cakeL.position.copy(p).add(V(0, 3.5, 1)); }
  // empty party stools + droopy balloons
  const party = reg(new THREE.Group());
  { const cols = ['#ff6fa8', '#5ab0ff', '#ffd23a', '#7ad65a', '#b98aff', '#ff8a3a'];
    for (let i = 0; i < 6; i++) { const a = PI * 1.02 + i / 5 * PI * .96; const x = Math.cos(a) * 4.2, z = Math.sin(a) * 3.4 - 1.0; party.add(box(1.0, 1.0, 1.0, mat(cols[i], { roughness: .7 }), x, .5, z));
      const b = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), mat(cols[i], { roughness: .4 })); b.scale.y = 1.2; b.position.set(x * 1.2, 1.9 + (i % 2) * .5, z * 1.2 - .6); party.add(b);
      party.add(box(.03, 1.4, .03, mat('#dddddd'), x * 1.2, .7 + (i % 2) * .25, z * 1.2 - .6)); } }
  // rain cloud + rain
  const rainCloud = reg(new THREE.Group()); { const cm = mat('#5a5f72', { roughness: 1, flatShading: true }); const r = rngL(8);
    for (let i = 0; i < 9; i++) rainCloud.add(RB(1.3 + r() * 1.2, .9 + r() * .7, 1.2 + r() * .8, cm, (r() - .5) * 3, (r() - .5) * .6, (r() - .5) * 1.4, .3)); }
  const rain = particles(220, '#9fc8ff', .16, false, .8); mine.push(rain);
  function setRain(t, p, k) { if (k <= 0) return; rainCloud.visible = true; rainCloud.position.copy(p).add(V(0, 7.2, 0)); rainCloud.scale.setScalar(mix(.2, 1, k));
    rain.visible = true; rain.material.opacity = .8 * k; updParticles(rain, s => { const life = (t * 2.2 + s[3]) % 1; return [p.x + (s[0] - .5) * 3.4 * k, p.y + 6.7 - life * 6.7, p.z + (s[1] - .5) * 1.6 * k]; }); }
  // music notes
  const noteTex = (() => { const c = canvas(128, 128), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.strokeStyle = '#1a1030'; g.lineWidth = 8;
    g.beginPath(); g.ellipse(46, 98, 22, 15, -.4, 0, 7); g.stroke(); g.fill(); g.fillRect(62, 18, 10, 80); g.strokeRect(62, 18, 10, 80); g.beginPath(); g.moveTo(72, 18); g.quadraticCurveTo(104, 34, 96, 64); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const notes = [0, 1, 2, 3].map(() => reg(new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent: true, depthWrite: false, color: new THREE.Color(1.3, 1.1, 1.4) }))));
  function setNotes(t, p, wobble = 0) { notes.forEach((n, i) => { const life = (t * .7 + i / 4) % 1; n.visible = true; n.position.set(p.x + Math.sin(life * 6 + i) * (.5 + wobble), p.y + life * 3, p.z + .5); n.scale.setScalar(.8); n.material.opacity = Math.sin(life * PI); n.material.rotation = Math.sin(t * 9 + i) * (.2 + wobble); }); }
  // confetti
  const confetti = ['#ff6fa8', '#ffd23a', '#5ad0ff'].map(c => { const p = particles(200, c, .4, false, 1); mine.push(p); return p; });
  function setConfetti(t, k, R = 14) { confetti.forEach((p, j) => { p.visible = k > .01; p.material.opacity = k; updParticles(p, s => { const life = (t * .25 + s[3] + j * .3) % 1; return [(s[0] - .5) * R * 2 + Math.sin(t * 2 + s[1] * 9) * .8, 16 - life * 16, (s[1] - .5) * R * 1.6 + Math.cos(t * 2 + s[2] * 9) * .8]; }); }); }
  // dark bolt
  const boltM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, .5, 1.8), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const dbolt = reg(new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.4, 1, 10, 1, true), boltM));
  function setBolt(a, b, k) { dbolt.visible = k > .01; boltM.opacity = .6 * k; const d = b.clone().sub(a); dbolt.position.copy(a).addScaledVector(d, .5); dbolt.scale.set(1, d.length(), 1); dbolt.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
  // glowing hands
  const handM = new THREE.MeshStandardMaterial({ color: '#ffe28a', emissive: '#ffb21a', emissiveIntensity: 1.6, roughness: .4 });
  const hands = ['armL', 'armR'].map(k => { const h = box(.98, .66, .98, handM, 0, -1.62, 0); hero.userData[k].add(h); h.visible = false; return h; });
  const handGlow = [0, 1].map(() => reg(glowSprite(new THREE.Color(1.8, 1.3, .5), 2.4)));
  function setHands(k) { hands.forEach((h, i) => { h.visible = k > .01; const g = handGlow[i]; g.visible = k > .01; g.material.opacity = .3 * k; hero.updateMatrixWorld(true); h.getWorldPosition(g.position); }); handM.emissiveIntensity = 1.6 * k + .2; }
  const GE = V(0, 48, -22); // gloom eye centre when c = (0,48,-72)

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 1.95, 'IN THIS TOWN, YOUR *WORST DAY*...'], [2.0, 3.9, 'GIVES YOU A *POWER*.'], [3.95, 5.6, 'THE *GLOOM* MADE EVERYONE RELIVE IT.'],
    [5.65, 7.2, 'EVERYONE EXCEPT *ME*.'], [7.25, 9.0, 'IT THREW ITS *DARKNESS* AT ME.'], [9.05, 10.4, '*NOTHING*.'], [10.45, 12.0, 'IT *ROARED*.'], [12.05, 13.4, 'I *SNEEZED*.'],
    [13.45, 15.1, 'SO I WALKED *INTO* THE GLOOM.'], [15.15, 16.8, 'INSIDE, IT WAS *RAINING*...'], [16.85, 18.4, 'ON JUST *ONE* KID.'],
    [18.45, 20.1, 'HE HAD A BIRTHDAY *CAKE*...'], [20.15, 21.7, 'AND *NO* GUESTS.'], [21.75, 24.0, '"NOBODY CAME TO MY *PARTY*."'],
    [24.05, 25.8, 'THAT WAS HIS *WORST DAY*.'], [25.85, 27.6, 'THE GLOOM WAS HIS *POWER*.'], [27.65, 29.3, 'I COULDN\'T *FIGHT* HIM.'],
    [29.35, 30.9, 'SO I *SAT DOWN*...'], [30.95, 32.6, 'AND SANG *HAPPY BIRTHDAY*.'], [32.65, 34.0, '*BADLY*.'], [34.05, 35.6, 'HE *LAUGHED*.'],
    [35.65, 37.3, 'THEN RUBY CAME. THEN *BEN*.'], [37.35, 39.0, 'THEN THE *WHOLE TOWN*.'], [39.05, 40.7, 'THE RAIN *STOPPED*.'],
    [40.75, 42.4, 'THE GLOOM TURNED INTO... *CONFETTI*!'], [42.45, 44.2, 'TURNS OUT, YOU GET A POWER...'], [44.25, 46.0, 'ON YOUR *BEST* DAY TOO.'],
    [46.05, 47.8, 'MY HANDS STARTED TO *GLOW*.'], [47.85, 50.5, 'MY POWER? I END *BAD DAYS*.'], [50.55, 52.8, 'AND NOBODY MISSES THEO\'S *PARTY* NOW.'],
  ];
  const DURATION = 54.3;
  const SEGMENTS = [0, 3.95, 7.25, 10.45, 13.45, 16.85, 20.15, 24.05, 27.65, 30.95, 34.05, 37.35, 40.75, 44.25, 47.85, 50.55, 54.3];

  const KP = [[-6.5, 3], [-3.5, 5.5], [3.6, 5.2], [6.8, 2.6], [-8.5, -1.5], [8.7, -1.8], [-1.5, 7.5], [1.8, -3.5], [-5, -4], [5.2, -4.5]];
  function kids(t, mode, o = {}) { const n = o.n ?? 8; for (let i = 0; i < n; i++) { const [x, z] = KP[i], c = crowd[i]; const ph = t * 9 + i * 1.7;
      const px = x + (o.dx || 0), pz = z + (o.dz || 0); place(c, px, 0, pz, faceTo(px, pz, o.lx ?? 0, o.lz ?? 0)); c.userData.armR.rotation.set(0, 0, 0);
      if (mode === 'cheer') poseAvatar(c, { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .25, pitch: o.pitch ?? -.15 });
      else if (mode === 'laugh') poseAvatar(c, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(ph)) * .1 });
      else if (mode === 'point') { poseAvatar(c, { expr: i % 2 ? 'laugh' : 'happy', bob: Math.abs(Math.sin(ph)) * .08 }); if (i % 2 === 0) c.userData.armR.rotation.set(-1.6, 0, 0); }
      else if (mode === 'scared') poseAvatar(c, { expr: 'shock', armsOut: .35, pitch: -.35 });
      else if (mode === 'cry') { poseAvatar(c, { expr: 'worried', pitch: .25, bob: Math.sin(t * 14 + i) * .04 }); c.userData.armL.rotation.set(-2.2, 0, .5); c.userData.armR.rotation.set(-2.2, 0, -.5); }
      else poseAvatar(c, { expr: 'smile', pitch: -.1 }); } }

  const RING = [[-5.5, 2.5], [-3, 4.6], [3, 4.6], [5.5, 2.5], [-6.6, -1.5], [6.6, -1.5], [-4.2, -4.6], [4.2, -4.6], [-1.4, -6], [1.4, -6]];
  function ringKids(t, mode, n = 10, sc = 1) { for (let i = 0; i < n; i++) { const [x0, z0] = RING[i], x = x0 * sc, z = z0 * sc, c = crowd[i]; place(c, x, 0, z, faceTo(x, z, 0, 0)); c.userData.armR.rotation.set(0, 0, 0);
      const ph = t * 9 + i * 1.7; if (mode === 'cheer') poseAvatar(c, { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .25 });
      else if (mode === 'walk') poseAvatar(c, { expr: 'smile', walk: t * 8 + i, walkAmp: .5 }); else poseAvatar(c, { expr: 'happy', wave: t * 8 + i }); } }
  function theoAt(x, z, ry, pose, o = {}) { at(theo, x, z, ry, { sit: true, ...pose }, { y: -1.05 * TS, s: TS, tears: o.tears }); }

  function frame(t) {
    for (const o of mine) o.visible = false; juice.visible = false;
    let flash = 0, fade = 0, extra = null, env = 3, shk = 0, bloomS = .6;
    dayK = 0; grey = 0; dark = 0; dim = .95; inside = 0; sparks.material.color.setRGB(3, 2.1, .6); motes.material.color.setRGB(2, 1.6, 1); burst.material.color.setRGB(1.6, 1.0, 2.2);
    E.cloudMat.color.set('#2a2238'); E.cloudMat.emissive.set('#000000'); setHands(0); E.gold.color.set('#ffb52e');
    if (t < 3.95) { // A: frame 0 — the Gloom's eyes over the town; then me alone in the clear circle
      if (t < 2.0) { setGloom(t, { c: V(0, 44, -70), eyes: 1, squint: .8, look: .2, pupilY: 1 }); cam(V(0, 22, 34 - t * 2), V(0, 42, -20), 56);
        keyFrom(3, 4, 4, 1.0, '#e0d0ff'); rim(V(0, 60, -80), V(0, 10, 0), 2.4, '#b070ff'); }
      else { const lt = t - 2.0; at(hero, 0, 0, 0, { expr: 'determined', pitch: -.35 }); ringKids(t, 'idle', 0);
        for (let i = 0; i < 8; i++) { const [x, z] = RING[i]; const c = crowd[i]; place(c, x * 2, 0, z * 2 - 2, faceTo(x * 2, z * 2 - 2, 0, 20)); poseAvatar(c, { expr: 'worried', pitch: .25 }); c.userData.armL.rotation.set(-2.2, 0, .5); c.userData.armR.rotation.set(-2.2, 0, -.5); }
        setFog(t, { R: 20, h: 3.5, a: .6, clear: 4.5 }); setGloom(t, { c: V(0, 48, -72), eyes: 1, squint: .8 });
        cam(V(0, 14 - lt * 1.5, 18), V(0, 5, -2), 54); keyFrom(3, 6, 6, 1.2, '#e0d0ff'); rim(V(0, 60, -80), V(0, 10, 0), 2.2, '#b070ff'); }
    } else if (t < 5.65) { // B: the Gloom made everyone relive it (crying faces in the fog)
      const lt = t - 3.95;
      kids(t, 'cry', { n: 4, lx: 0, lz: 12 }); at(ruby, -1.6, 2.5, .2, { sit: true, expr: 'worried', pitch: .3 }, { y: -1.05, tears: 1 }); ruby.userData.armL.rotation.set(-2.2, 0, .5); ruby.userData.armR.rotation.set(-2.2, 0, -.5);
      at(ben, 1.8, 1.5, -.2, { expr: 'worried', pitch: .3 }, { tears: 1 }); setBenGlow(0);
      setFog(t, { R: 24, h: 4, a: .6 });
      cam(V(0, 4.6, 10.5 - lt * .4), V(0, 3.6, 1.5), 50); keyFrom(4, 4, 6, 1.0, '#cdb8ff'); rim(V(0, 30, -40), V(0, 5, 0), 1.8, '#b070ff');
    } else if (t < 7.25) { // C: everyone except me
      const lt = t - 5.65;
      at(hero, 0, 0, 0, { expr: 'determined', pitch: -.15 }); setFog(t, { R: 16, h: 3.5, a: .6, clear: 4.2 });
      const a = .4 - lt * .3; cam(V(Math.sin(a) * 9, 4.4, Math.cos(a) * 9), V(0, 4.8, 0), 50);
      keyFrom(3, 4, 6, 1.3, '#e0d0ff'); rim(V(0, 30, -40), V(0, 5, 0), 2.2, '#b070ff'); E.gold.color.set('#ffe0a0'); E.gold.position.set(0, 6, 3); E.gold.intensity = 6;
    } else if (t < 10.45) { // D/E: it threw its darkness at me... nothing (fizzle)
      const lt = t - 7.25, hit = 1.45; setGloom(t, { c: V(0, 48, -72), eyes: 1, squint: .6, look: .25, pupilY: 1.2 });
      at(hero, 0, 0, 0, { expr: lt < hit ? 'worried' : (lt < 2.4 ? 'neutral' : 'smile'), pitch: lt < 2.0 ? -.4 : -.05, armsOut: lt < hit ? .3 : 0 });
      const k = eIn(lin(.4, hit, lt)); if (lt < hit + .1) setBolt(GE, lerpV(GE, V(0, 4.5, 0), k), lt > .4 ? 1 : 0);
      if (lt > hit) { smoke.visible = true; smoke.material.color.set('#7a5a9a'); smoke.material.opacity = .7 * (1 - lin(hit + .3, hit + 1.6, lt)); const e = eOut(lin(hit, hit + 1.2, lt)); smoke.material.size = 1.5;
        updParticles(smoke, s => [(s[0] - .5) * 4 * e, 4.5 + s[1] * 3.5 * e, (s[2] - .5) * 3 * e]); flash = .25 * Math.exp(-(lt - hit) * 8); shk = .25 * Math.exp(-(lt - hit) * 6); }
      setFog(t, { R: 16, h: 3.5, a: .5, clear: 4.2 });
      if (t < 9.05) cam(V(2.5, 3.0, 13), V(0, 9, -5), 56); else cam(V(.4, 5.2, 8.0), V(0, 4.8, 0), 48);
      keyFrom(3, 4, 6, 1.3, '#e0d0ff'); rim(V(0, 30, -40), V(0, 5, 0), 2.2, '#b070ff');
    } else if (t < 12.05) { // F: it roared (eyes wide, wind blows at me)
      const lt = t - 10.45; const roar = sm(.1, .3, lt);
      setGloom(t, { c: V(0, 46, -66), eyes: 1, squint: mix(.6, 1.25, roar), glow: 1 + .3 * roar, es: 1 + .08 * roar, look: .2, pupilY: 1 });
      cam(V(0, 24, 30), V(0, 42, -20), 58);
      keyFrom(3, 4, 4, 1.0, '#e0d0ff'); rim(V(0, 60, -80), V(0, 10, 0), 2.4, '#b070ff'); shk = .35 * roar * (1 - sm(1.2, 1.6, lt));
    } else if (t < 13.45) { // G: I sneezed
      const lt = t - 12.05; const pre = sm(0, .55, lt) * (1 - sm(.6, .7, lt)), sn = lt > .65;
      at(hero, 0, 0, 0, { expr: sn ? 'laugh' : 'worried', pitch: sn ? .45 * Math.exp(-(lt - .65) * 4) : -.25 * pre, bob: sn ? -.1 : 0 });
      setFog(t, { R: 16, h: 3.5, a: .5, clear: 4.2 });
      if (sn) { smoke.visible = true; smoke.material.color.set('#e8e0ff'); smoke.material.opacity = .5 * (1 - lin(.65, 1.3, lt)); const e = eOut(lin(.65, 1.2, lt)); smoke.material.size = .8;
        updParticles(smoke, (s, i) => i % 3 ? [0, -500, 0] : [(s[0] - .5) * 2 * e, 5.0 + (s[1] - .5) * 1.2 * e, 1.0 + s[2] * 2.5 * e]); shk = .12 * Math.exp(-(lt - .65) * 8); }
      cam(V(.3, 5.2, 7.2), V(0, 5.0, 0), 46);
      keyFrom(3, 4, 6, 1.3, '#e0d0ff'); rim(V(0, 30, -40), V(0, 5, 0), 2.2, '#b070ff');
    } else if (t < 15.15) { // H: so I walked into the Gloom (from behind, into a wall of fog)
      const lt = t - 13.45; const z = -lt * 2.2;
      at(hero, 0, z, PI, { expr: 'determined', walk: lt * 8, walkAmp: .5 }); setGloom(t, { c: V(0, 48, -72), eyes: 1, squint: .7 });
      setFog(t, { cz: -14, R: 10, h: 9, a: .75, size: 9 });
      cam(V(1.2, 4.5, 7 + z * .6), V(0, 5, -14), 54);
      keyFrom(3, 4, 6, 1.1, '#e0d0ff'); rim(V(0, 30, -40), V(0, 5, 0), 2.6, '#b070ff');
      fade = lin(14.8, 15.15, t) * .7;
    } else if (t < 24.05) { // I-K: inside — rain on one kid, a cake, no guests, "Nobody came to my party."
      inside = 1; env = 3; dim = 1;
      const tears = true; theoAt(TP.x, TP.z, .15, { expr: 'worried', pitch: .25 }, { tears });
      theo.userData.armL.rotation.set(-1.0, 0, .45); theo.userData.armR.rotation.set(-1.0, 0, -.45);
      setRain(t, TP, 1); setCake(V(2.6, 0, .6), 0); party.visible = true; party.position.set(0, 0, 0);
      setFog(t, { R: 22, h: 6, a: .55, clear: 9, size: 9 });
      E.gold.color.set('#9a80ff'); E.gold.position.set(0, 6, 4); E.gold.intensity = 5;
      if (t < 16.85) { const lt = t - 15.15; cam(V(0, 9 - lt * 1.5, 16 - lt * 2), V(0, 3, 0), 52); fade = .7 * (1 - lin(15.15, 15.6, t)); }
      else if (t < 18.45) { const lt = t - 16.85; cam(V(-1.5, 4.2, 7.5 - lt * .3), V(0, 3.4, 0), 50); }
      else if (t < 20.15) { const lt = t - 18.45; cam(V(4.4, 4.2, 5.4 - lt * .3), V(2.0, 2.4, .4), 50); }
      else if (t < 21.75) { const lt = t - 20.15; cam(V(0, 13 - lt * .5, 11), V(0, 1, -1), 54); }
      else { const lt = t - 21.75; const talk = Math.abs(Math.sin(t * 11)) * (lt < 1.8 ? 1 : 0); poseAvatar(theo, { sit: true, expr: talk > .5 ? 'shock' : 'worried', pitch: .05 }); theo.userData.tears.visible = true;
        theo.userData.armL.rotation.set(-1.0, 0, .45); theo.userData.armR.rotation.set(-1.0, 0, -.45); cam(V(.3, 3.2, 5.2 - lt * .2), V(0, 3.4, 0), 44); }
      keyFrom(3, 4, 6, 1.1, '#e0d0ff'); rim(V(0, 20, -20), V(0, 4, 0), 1.8, '#9a80ff');
    } else if (t < 27.65) { // L: that was his worst day — and the Gloom was his power (fog pours out of him, eyes above)
      const lt = t - 24.05; inside = .8; dim = 1;
      theoAt(TP.x, TP.z, 0, { expr: 'worried', pitch: .25 }, { tears: true }); theo.userData.armL.rotation.set(-1.0, 0, .45); theo.userData.armR.rotation.set(-1.0, 0, -.45);
      setRain(t, TP, 1); setCake(V(2.6, 0, .6), 0); party.visible = true;
      fog.visible = true; fog.material.opacity = .55; fog.material.size = 6; updParticles(fog, s => { const life = (t * .3 + s[3]) % 1; const a = s[0] * PI * 2 + life * 2; const r = 1 + life * 26; return [Math.cos(a) * r, 1 + life * 18 * s[1], Math.sin(a) * r * .8 - 2]; });
      if (t > 25.85) setGloom(t, { c: V(0, 40, -60), eyes: eOut(lin(25.85, 26.4, t)), squint: .7, es: .8 });
      cam(V(0, 3.0, 15 + lt * .8), V(0, t > 25.85 ? 14 : 4, -4), 58);
      keyFrom(3, 4, 6, 1.0, '#e0d0ff'); rim(V(0, 20, -20), V(0, 4, 0), 1.8, '#9a80ff'); E.gold.color.set('#9a80ff'); E.gold.position.set(0, 6, 4); E.gold.intensity = 5;
    } else if (t < 34.05) { // M-O: I couldn't fight him... so I sat down and sang happy birthday. Badly.
      inside = 1; dim = 1;
      theoAt(TP.x, TP.z, .2, { expr: t > 32.65 ? 'worried' : 'neutral', pitch: .15, yaw: t > 30 ? .5 : 0 }, { tears: t < 32.65 }); theo.userData.armL.rotation.set(-1.0, 0, .45); theo.userData.armR.rotation.set(-1.0, 0, -.45);
      setRain(t, TP, 1); setCake(V(2.6, 0, .6), 0); party.visible = true; setFog(t, { R: 22, h: 6, a: .5, clear: 9, size: 9 });
      if (t < 29.35) { const lt = t - 27.65; at(hero, -2.6, 4.2, PI - .5, { expr: 'determined', pitch: .1 }); const f = sm(.2, .5, lt) * (1 - sm(1.0, 1.4, lt)); hero.userData.armR.rotation.set(-1.5 * f, 0, 0);
        cam(V(-6.5, 4.6, 7.5), V(-1.6, 3.6, 2.6), 50); }
      else { const sit = eIO(lin(29.35, 29.9, t)); at(hero, -2.2, .5, .7, { sit: sit > .5, expr: t > 30.95 ? 'laugh' : 'smile', pitch: -.1 }, { y: -1.05 * sit });
        if (t > 30.95) { setNotes(t, V(-2.0, 5.0, .9), t > 32.65 ? .6 : .1); hero.userData.armL.rotation.set(-.6, 0, -.6); hero.userData.armR.rotation.set(-.6 - .3 * Math.sin(t * 8), 0, .6); }
        if (t < 30.95) cam(V(-1.0, 4.4, 9 - (t - 29.35) * .4), V(-1.0, 2.6, 0), 50); else if (t < 32.65) cam(V(-.6, 3.4, 6.6), V(-1.0, 3.0, .2), 46); else cam(V(1.8, 3.2, 5.5), V(.2, 2.8, 0), 44); }
      keyFrom(3, 4, 6, 1.1, '#e0d0ff'); rim(V(0, 20, -20), V(0, 4, 0), 1.8, '#9a80ff'); E.gold.color.set('#9a80ff'); E.gold.position.set(0, 6, 4); E.gold.intensity = 5;
    } else if (t < 35.65) { // P: he laughed (rain cloud shrinks)
      const lt = t - 34.05; inside = mix(1, .7, lt / 1.6); dim = 1;
      theoAt(TP.x, TP.z, .2, { expr: 'laugh', pitch: -.15, bob: Math.abs(Math.sin(t * 10)) * .05 }); theo.userData.armL.rotation.set(-.6, 0, .3); theo.userData.armR.rotation.set(-.6, 0, -.3);
      at(hero, -2.2, .5, .7, { sit: true, expr: 'laugh', pitch: -.1 }, { y: -1.05 });
      setRain(t, TP, 1 - lin(.3, 1.5, lt)); setCake(V(2.6, 0, .6), 0); party.visible = true; setFog(t, { R: 22, h: 6, a: .45, clear: 10, size: 9 });
      cam(V(.6, 3.3, 6.0 - lt * .2), V(-.6, 2.9, 0), 46);
      keyFrom(3, 4, 6, 1.3, '#fff0e0'); rim(V(0, 20, -20), V(0, 4, 0), 1.8, '#ffb070');
    } else if (t < 39.05) { // Q/R: then Ruby came, then Ben... then the whole town
      inside = mix(.7, .3, lin(35.65, 39.05, t)); dim = mix(1, .6, lin(35.65, 39.05, t)); env = mix(3, 2.5, lin(35.65, 39.05, t));
      theoAt(TP.x, TP.z, .2, { expr: 'happy', pitch: -.2 }); at(hero, -2.2, .5, .7, { sit: true, expr: 'happy', pitch: -.1 }, { y: -1.05 });
      setCake(V(2.6, 0, .6), 0); party.visible = true; setFog(t, { R: 26, h: 5, a: .35, clear: 12, size: 9 });
      if (t < 37.35) { const lt = t - 35.65, land = eOut(lin(0, .7, lt));
        at(ruby, -4.8, -2.5, faceTo(-4.8, -2.5, 0, 0), { expr: 'happy', armsUp: .5 * (1 - land) }, { y: mix(8, 0, land) });
        at(ben, 4.6, mix(-9, -3.4, eOut(lin(.5, 1.5, lt))), faceTo(4.6, -3.4, 0, 0), { expr: 'happy', walk: lt * 8, walkAmp: lt < 1.5 ? .5 : 0 }); setBenGlow(.6);
        cam(V(0, 4.6, 12), V(0, 3.4, -2), 52); }
      else { const lt = t - 37.35; at(ruby, -4.8, -2.5, faceTo(-4.8, -2.5, 0, 0), { expr: 'happy', wave: t * 8 }); at(ben, 4.6, -3.4, faceTo(4.6, -3.4, 0, 0), { expr: 'happy', armsUp: .7 }); setBenGlow(.6);
        for (let i = 0; i < 10; i++) { const [x0, z0] = RING[i], k = eOut(lin(i * .08, .9 + i * .08, lt)); const x = x0 * mix(4, 1.7, k), z = z0 * mix(4, 1.7, k) - 1; const c = crowd[i]; place(c, x, 0, z, faceTo(x, z, 0, 0)); c.userData.armR.rotation.set(0, 0, 0);
          poseAvatar(c, k < .95 ? { expr: 'smile', walk: t * 8 + i, walkAmp: .5 } : { expr: 'happy', wave: t * 8 + i }); }
        at(teacher, 0, mix(-16, -6.5, eOut(lin(.1, 1.2, lt))), 0, { expr: 'happy', walk: t * 7, walkAmp: lt < 1.2 ? .5 : 0 }, { s: 1.2 });
        cam(V(0, 13 - lt * 1.2, 17), V(0, 2.5, -1.5), 52); }
      keyFrom(3, 6, 6, 1.4, '#fff0e0'); rim(V(0, 20, -20), V(0, 4, 0), 2.0, '#ffb070');
    } else if (t < 42.45) { // S/T: the rain stopped... the Gloom turned into confetti! candles light up
      const lt = t - 39.05; env = mix(2.5, 2, lin(0, 1.5, lt)); dim = mix(.6, 0, lin(0, 1.5, lt)); dayK = .5 * lin(0, 1.5, lt);
      theoAt(TP.x, TP.z, .2, { expr: lt > 1.7 ? 'laugh' : 'happy', pitch: -.3 }); at(hero, -2.2, .5, .7, { sit: true, expr: 'happy', pitch: -.2 }, { y: -1.05 });
      ringKids(t, lt > 1.7 ? 'cheer' : 'idle', 10, 1.7); for (let i = 0; i < 10; i++) crowd[i].position.z -= 1;
      at(ruby, -4.8, -2.5, faceTo(-4.8, -2.5, 0, 0), { expr: 'happy', armsUp: lt > 1.7 ? .9 : 0 }); at(ben, 4.6, -3.4, faceTo(4.6, -3.4, 0, 0), { expr: 'happy', armsUp: lt > 1.7 ? .9 : 0 }); setBenGlow(.6);
      setCake(V(2.6, 0, .6), eOut(lin(1.7, 2.1, lt))); party.visible = true;
      if (lt < 1.7) { setFog(t, { R: 26, h: 5, a: .35 * (1 - lin(0, 1.5, lt)), clear: 12, size: 9 }); setRain(t, TP, 0); cam(V(0, 6, 14), V(0, 7, -4), 54); }
      else { const l2 = lt - 1.7; setConfetti(t, eOut(lin(0, .4, l2))); cam(V(.5, 6.5, 13 - l2 * .5), V(0, 4, 0), 54); flash = .2 * Math.exp(-l2 * 8); }
      keyFrom(3, 6, 6, 1.5, '#fff0e0'); rim(V(0, 20, -20), V(0, 4, 0), 2.2, '#ffb070');
    } else if (t < 47.85) { // U/V: a power on your best day too — my hands start to glow gold
      const lt = t - 42.45; env = 2; dayK = .5;
      const g = eOut(lin(3.6, 4.4, lt));
      at(hero, 0, 0, 0, { expr: lt > 3.7 ? 'shock' : 'happy', pitch: lt > 2.5 ? .35 : -.05 }); hero.userData.armL.rotation.set(-1.2 * sm(2.3, 2.8, lt), 0, -.2); hero.userData.armR.rotation.set(-1.2 * sm(2.3, 2.8, lt), 0, .2);
      setHands(g); setConfetti(t, 1); if (g > 0) { sparkAt(lt, V(0, 3.4, 2.0), 3.6, 2.4, new THREE.Color(2.6, 1.9, .6)); sparks.material.opacity *= .35; E.gold.position.set(0, 2.6, 3.4); E.gold.intensity = 7 * g; }
      ringKids(t, 'cheer', 6, 1.9);
      if (lt < 2.3) cam(V(0, 5.6, 9.5 - lt * .3), V(0, 5.0, 0), 48); else cam(V(.5, 6.2, 6.2), V(0, 3.6, 1.4), 50);
      keyFrom(-3, 4, 6, 1.5, '#fff0e0'); rim(V(0, 20, -20), V(0, 4, 0), 2.2, '#ffb070');
      flash = g > 0 && lt < 4.2 ? .2 * Math.exp(-(lt - 3.6) * 7) * (lt > 3.6 ? 1 : 0) : 0;
    } else if (t < 50.55) { // W: my power? I end bad days — high five with Theo, gold burst
      const lt = t - 47.85; env = 2; dayK = .6;
      at(hero, -1.3, 0, .9, { expr: 'happy' }); setHands(1); at(theo, 1.3, 0, -.9, { expr: 'laugh' }, { s: TS });
      const hf = sm(.5, .8, lt); hero.userData.armR.rotation.set(-2.6 * hf, 0, 0); theo.userData.armL.rotation.set(-2.6 * hf, 0, 0);
      if (lt > .8) { doBurst(V(0, 6.2, 0), 1 - lin(.8, 1.5, lt), 6, new THREE.Color(2.0, 1.5, .5)); sparkAt(lt, V(0, 6.2, 0), .8, 3.0, new THREE.Color(2.6, 1.9, .6)); flash = .2 * Math.exp(-(lt - .8) * 8); }
      setConfetti(t, 1); E.gold.position.set(0, 5, 2); E.gold.intensity = 5;
      cam(V(0, 5.2, 9.5 - lt * .3), V(0, 4.8, 0), 48);
      keyFrom(-3, 4, 6, 1.5, '#fff0e0'); rim(V(0, 20, -20), V(0, 4, 0), 2.2, '#ffb070');
    } else { // X: the party — everyone around the cake, Theo blows the candles. THE END
      const lt = t - 50.55; env = 2; dayK = .6;
      setCake(V(0, 0, 0), 1 - sm(1.6, 1.8, lt)); party.visible = true;
      at(theo, 0, -2.2, 0, { expr: lt > 1.5 && lt < 1.9 ? 'shock' : 'laugh', pitch: lt > 1.3 && lt < 1.9 ? .4 : -.1 }, { s: TS }); at(hero, -2.6, -1.6, .5, { expr: 'laugh' });
      at(ruby, 2.6, -1.6, -.5, { expr: 'happy', armsUp: .9 }); at(ben, -4.6, .5, .9, { expr: 'happy', armsUp: .8 }); setBenGlow(.5); at(teacher, 4.6, .2, -.9, { expr: 'happy' }, { s: 1.2 });
      ringKids(t, 'cheer', 10, 2.3); for (let i = 0; i < 10; i++) crowd[i].position.z -= 3;
      setConfetti(t, 1, 16);
      cam(V(0, 8.5 - lt * .5, 13 + lt * .3), V(0, 3.6, -1.5), 52);
      keyFrom(-3, 6, 6, 1.5, '#fff0e0'); rim(V(0, 20, -20), V(0, 4, 0), 2.2, '#ffb070');
      extra = badgeEnd(lin(2.4, 2.8, lt)); fade = lin(54.0, 54.3, t) * .6;
    }
    return { flash, fade, extra, env, shk, bloomS, post: post2 };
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

  function thumb(o = {}) { E.hideAll(); const r = frame(22.5);
    theoAt(TP.x, TP.z, .15, { expr: 'worried', pitch: .1 }, { tears: true }); theo.userData.armL.rotation.set(-1.0, 0, .45); theo.userData.armR.rotation.set(-1.0, 0, -.45);
    at(hero, -2.4, .8, .75, { sit: true, expr: 'smile', pitch: -.1 }, { y: -1.05 }); hero.userData.armL.rotation.set(-.9, 0, -.3); hero.userData.armR.rotation.set(-.9, 0, .3);
    cam(V(o.cx ?? -.6, o.cy ?? 4.2, o.cz ?? 8.2), V(o.lx ?? -.4, o.ly ?? 2.6, 0), o.fov ?? 52);
    keyFrom(3, 4, 6, 1.3, '#fff0e0'); rim(V(0, 20, -20), V(0, 4, 0), 1.8, '#9a80ff'); E.gold.color.set('#ffc060'); E.gold.position.set(-1.6, 2.6, 2.6); E.gold.intensity = 6;
    applyEnv(r);
    coverText([['NOBODY CAME', .13, 130, '#ffffff'], ['TO HIS PARTY...', .205, 124, '#ffd83a']], 'PART 2'); }
  return { CAPS, DURATION, SEGMENTS, frame, thumb };
}
