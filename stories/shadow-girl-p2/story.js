// Story: In This Town, Your Shadow Wakes Up at 10 — Part 2 of 2 (final)
// Recap: the Shadow Keeper (giant top-hat shadow) took the narrator's shadow. The girl in the tower is Luna,
// trapped for 100 years; the gold-eyed shadow that found him was hers — it escaped to find help ("Me.").
// The lanterns go out one by one; the Keeper walks into the plaza; inside him glow the eyes of every shadow he stole.
// He reaches for Luna's shadow; the narrator jumps in front (no plan). Luna's lantern has no light because her shadow
// holds it — so he gives her shadow back. Her lantern wakes up, brighter than the sun; every stolen shadow runs home,
// even his. The Keeper shrinks into a tiny shadow who didn't want to be alone; now he rides on the narrator's head.
// Dawn: Luna is in his class now. She's 110. THE END.
export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV,
    scene, crowd, makeAvatar, poseAvatar, blob, glowSprite, motes, sparks, dust, updParticles, tower, lanterns, particles, halo } = E;

  const mine = [];
  const reg = o => { scene.add(o); mine.push(o); return o; };

  // ---------- shadow people (same look as part 1) ----------
  const shadeM = new THREE.MeshBasicMaterial({ color: '#0b0716' });
  function makeShade(o) {
    const av = makeAvatar({ seed: o.seed || 1, skin: '#000', hair: o.hair, hairColor: '#000', capColor: '#000', iris: '#000',
      shirt: { style: 'tee', base: '#000', trim: '#000' }, pants: '#000', shoes: '#000' });
    av.traverse(m => { if (m.isMesh) { if (m.material.transparent) m.visible = false; else m.material = shadeM; } });
    av.rotation.order = 'YXZ';
    const u = av.userData, hd = u.head;
    const eyeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(...(o.eye || [1.3, 1.8, 2.2])), toneMapped: false });
    const eyes = new THREE.Group(); eyes.position.set(0, .8, .74); hd.add(eyes);
    for (const s of [-1, 1]) { const e = box(.36, .22, .06, eyeM, s * .3, 0, 0); e.rotation.z = s * .12; eyes.add(e); }
    const eg = glowSprite(new THREE.Color(...(o.eyeGlow || [.5, .8, 1.2])), 1.2); eg.material.opacity = .35; eg.position.set(0, 0, .2); eyes.add(eg);
    const aura = glowSprite(new THREE.Color(...(o.aura || [.42, .2, .85])), 11); aura.position.set(0, 3.2, -1.2); av.add(aura);
    let lamp = null, lampL = null, lampG = null;
    if (o.skirt) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.7, 1.6, 4), shadeM); sk.rotation.y = Math.PI / 4; sk.scale.z = .7; sk.position.y = 1.55; av.add(sk); }
    if (o.lantern) {
      const a = u.armL; a.add(box(.1, .55, .1, shadeM, 0, -2.05, .15)); a.add(box(.7, .14, .7, shadeM, 0, -2.36, .15));
      lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, .55), toneMapped: false });
      a.add(box(.56, .7, .56, lamp, 0, -2.78, .15)); a.add(box(.7, .12, .7, shadeM, 0, -3.18, .15));
      lampG = glowSprite(new THREE.Color(1.6, 1.0, .35), 2.4); lampG.position.set(0, -2.78, .15); a.add(lampG);
      lampL = new THREE.PointLight('#ffb24a', 0, 16, 1.6); lampL.position.set(0, -2.78, .9); a.add(lampL);
    }
    if (o.hat) { hd.add(box(2.3, .14, 2.1, shadeM, 0, 1.55, 0)); hd.add(box(1.45, 1.7, 1.35, shadeM, 0, 2.45, 0)); }
    av.userData.shade = { eyes, eg, aura, lamp, lampL, lampG, eyeM };
    reg(av); return av;
  }
  // k: 0 lying flat behind the feet (eyes up) -> 1 standing
  function setShade(sh, x, z, ry, k = 1, o = {}) {
    sh.visible = true; const s = o.s ?? 1.05;
    sh.position.set(x, o.y ?? (.04 * (1 - k)), z); sh.rotation.set(-(Math.PI / 2) * (1 - eOut(k)), ry, o.rz ?? 0);
    sh.scale.set(s * (o.sx ?? 1), s * (o.sy ?? 1), s * mix(.05, 1, sm(0, .35, k)));
    const d = sh.userData.shade; d.aura.material.opacity = (o.aura ?? .3) * sm(.4, 1, k);
    d.eyes.scale.set(o.ew ?? 1, o.eh ?? 1, 1); d.eg.material.opacity = (o.eyeGlow ?? .35) * Math.min(1, (o.eh ?? 1));
    d.eyes.visible = (o.eyesOn ?? 1) > 0; if (o.eyesOn !== undefined) { d.eg.material.opacity *= o.eyesOn; d.eyes.scale.y *= Math.max(.02, o.eyesOn); }
    if (d.lamp) { const L = o.lamp ?? 1; d.lamp.color.setRGB(1.6 * L + .05, 1.1 * L + .03, .4 * L + .02); d.lampG.material.opacity = .45 * L; d.lampL.intensity = (o.lampI ?? 10) * L; }
    poseAvatar(sh, o.pose || {});
  }
  const SH_HAIRS = ['cap', 'bun', 'swoop', 'spiky', 'pigtails', 'cap', 'bun', 'spiky'];
  const shades = SH_HAIRS.map((h, i) => makeShade({ hair: h, seed: 30 + i }));
  const girlShade = makeShade({ hair: 'pigtails', seed: 77, skirt: 1, lantern: 1, eye: [2.6, 1.9, .7], eyeGlow: [1.2, .8, .25], aura: [.55, .3, .75] });
  const keeper = makeShade({ hair: 'swoop', seed: 91, hat: 1, eye: [2.8, 2.8, 3.0], eyeGlow: [1, 1, 1.3], aura: [.5, .2, .9] });
  const heroShade = makeShade({ hair: 'swoop', seed: 12 }); // his own shadow (pale blue eyes)

  // stolen shadows' eyes glowing inside the Keeper's body (two blinking sets)
  const stolen = [];
  {
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let set = 0; set < 2; set++) {
      const g = new THREE.Group(), geos = [];
      for (let i = 0; i < 34; i++) {
        const x = (rnd() - .5) * 1.7, y = 2.15 + rnd() * 1.7, z = .53 + rnd() * .02, s = .6 + rnd() * .6;
        for (const sx of [-1, 1]) { const b = new THREE.BoxGeometry(.075 * s, .045 * s, .02); b.translate(x + sx * .07 * s, y, z); geos.push(b); }
      }
      const m = new THREE.Mesh(E.mergeGeometries(geos), new THREE.MeshBasicMaterial({ color: new THREE.Color(.55, .9, 1.35), toneMapped: false, transparent: true }));
      g.add(m); keeper.add(g); stolen.push(m);
    }
  }
  function setStolen(on, t) { stolen.forEach((m, i) => { m.visible = on > 0; m.material.opacity = on * (.55 + .45 * (Math.sin(t * (3 + i * 1.7) + i * 2) > -.6 ? 1 : 0)); }); }

  // ---------- hero: auburn swoop, green hoodie ----------
  const hero = makeAvatar({ seed: 12, skin: '#f2c9a5', hair: 'swoop', hairColor: '#7a3a1e', iris: '#2f7a3a',
    shirt: { style: 'hoodie', base: '#3fae6a', trim: '#23704a' }, pants: '#3a3a52', shoes: '#e04a3a' });
  reg(hero);
  const bagH = new THREE.Group(); hero.add(bagH); bagH.position.set(0, 3.1, -.75);
  bagH.add(box(1.6, 1.8, .6, mat('#2a6fd1', { roughness: .8 }), 0, 0, 0)); bagH.add(box(1.2, .6, .2, mat('#f0c030'), 0, -.4, -.35));

  // ---------- Luna: lavender-silver pigtails, purple tee + skirt, lantern ----------
  const girl = makeAvatar({ seed: 78, skin: '#f3dccb', hair: 'pigtails', hairColor: '#cfc6e8', iris: '#6a4cc0',
    shirt: { style: 'tee', base: '#7a5aa8', trim: '#3e2a5e' }, pants: '#4a3a6a', shoes: '#2a2238' });
  const lunaLamp = new THREE.MeshBasicMaterial({ color: '#3a3640', toneMapped: false });
  let lunaG, lunaL;
  { const sk = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.7, 1.6, 4), mat('#6a4c9c', { roughness: .85 })); sk.rotation.y = Math.PI / 4; sk.scale.z = .7; sk.position.y = 1.55; girl.add(sk);
    const a = girl.userData.armL, dk = mat('#2a2430', { roughness: .5 });
    a.add(box(.1, .55, .1, dk, 0, -2.05, .15)); a.add(box(.7, .14, .7, dk, 0, -2.36, .15));
    a.add(box(.56, .7, .56, lunaLamp, 0, -2.78, .15)); a.add(box(.7, .12, .7, dk, 0, -3.18, .15));
    lunaG = glowSprite(new THREE.Color(1.6, 1.05, .4), 3.2); lunaG.position.set(0, -2.78, .15); a.add(lunaG);
    lunaL = new THREE.PointLight('#ffbf5a', 0, 40, 1.4); lunaL.position.set(0, -2.78, 1.2); a.add(lunaL); }
  const bagL = new THREE.Group(); girl.add(bagL); bagL.position.set(0, 3.1, -.75);
  bagL.add(box(1.6, 1.8, .6, mat('#e2557a', { roughness: .8 }), 0, 0, 0)); bagL.add(box(1.2, .6, .2, mat('#ffd6e4'), 0, -.4, -.35));
  reg(girl);
  function setLamp(L, glowSize = 3.2, lightI = 14) { // Luna's real lantern: 0 dark, 1 lit, >1 blazing
    const k = Math.min(1, L); lunaLamp.color.setRGB(mix(.23, 2.2, k), mix(.21, 1.5, k), mix(.25, .5, k));
    lunaG.visible = L > .01; lunaG.material.opacity = .55 * k; lunaG.scale.setScalar(glowSize); lunaL.intensity = lightI * L;
  }

  // ---------- tower door (open) ----------
  const DZ = -43.9;
  const doorG = reg(new THREE.Group());
  const stoneM = mat('#5a5560', { roughness: .95 });
  doorG.add(box(.8, 7.8, 1.0, stoneM, -2.5, 3.9, DZ + .2)); doorG.add(box(.8, 7.8, 1.0, stoneM, 2.5, 3.9, DZ + .2)); doorG.add(box(5.8, .9, 1.0, stoneM, 0, 7.95, DZ + .2));
  const doorway = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 7.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, .72, .36), toneMapped: false })); doorway.position.set(0, 3.7, -43.96); doorG.add(doorway);
  const pivot = new THREE.Group(); pivot.position.set(-2.1, 0, DZ + .05); doorG.add(pivot); pivot.rotation.y = -1.85;
  const wood = mat('#4a2e1a', { roughness: .9 }), iron = mat('#2a2522', { roughness: .5, metalness: .4 });
  pivot.add(box(4.2, 7.4, .3, wood, 2.1, 3.7, 0)); for (const y of [1.4, 3.7, 6.0]) pivot.add(box(4.3, .28, .36, iron, 2.1, y, 0));
  // cobwebs in the doorway corners
  const webM = new THREE.MeshBasicMaterial({ color: '#d8d4e8', transparent: true, opacity: .55 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = box(1.6 - i * .25, .03, .03, webM, s * (1.55 - i * .1), 7.0 - i * .22, DZ + .4); w.rotation.z = s * (.75 - i * .05); doorG.add(w); }

  // ---------- clock hands ----------
  tower.children.forEach(o => { if (o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01 && o.position.y > 35) o.visible = false; });
  const handM = mat('#1e1a18');
  const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(0, 35, 5.2); minH.position.set(0, 35, 5.25);
  hourH.add(box(.42, 1.9, .1, handM, 0, .85, 0)); minH.add(box(.3, 2.8, .1, handM, 0, 1.25, 0)); tower.add(hourH); tower.add(minH);
  function setClock(h, m) { minH.rotation.z = -m / 60 * Math.PI * 2; hourH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; }

  // ---------- lantern lamps: own material per post so they can go out one by one ----------
  const lamps = [];
  scene.traverse(o => { if (o.isMesh && o.material && o.material.emissiveIntensity === 3 && Math.abs(o.position.y - 6.4) < .01 && o.geometry.parameters && o.geometry.parameters.height === 1.2) {
    o.material = o.material.clone(); lamps.push({ m: o, a: Math.atan2(o.position.z, o.position.x) }); } });
  let lampOn = () => 1, flick = 1;
  function post() {
    for (const L of lamps) L.m.material.emissiveIntensity = 3 * lampOn(L.m.position) * flick;
    for (const l of lanterns) l.intensity *= lampOn(l.position) * flick;
  }

  // own particles
  const smoke = particles(160, '#120a20', 3.2, false, .65); mine.push(smoke);
  const blue = particles(260, new THREE.Color(1.0, 1.6, 2.4), .5); mine.push(blue); // stolen shadows' eyes streaming out
  const glowL = reg(new THREE.PointLight('#ffb24a', 0, 60, 1.3));
  const sunBurst = reg(glowSprite(new THREE.Color(2.0, 1.4, .5), 30));
  const beamM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.15, .45), transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const beam = reg(new THREE.Mesh(new THREE.CylinderGeometry(9, .5, 1, 24, 1, true), beamM));

  // ---------- staging ----------
  const HX = 1.6, LX = -1.6, KZ = 0;           // hero / Luna in the plaza, facing the tower (-z)
  const SX = -4.6;                              // Luna's shade beside her
  const KEEP = V(-2, 0, -24);                   // the Keeper in front of the tower
  const RING = [[-11, 9], [-14, 2], [-12, -6], [11, 9], [14, 2], [12, -6], [-6, 13], [6, 13]];
  function heroAt(x, z, ry, pose, bag = 0) { place(hero, x, 0, z, ry); poseAvatar(hero, pose); bagH.visible = bag > 0; }
  function lunaAt(x, z, ry, pose, L = 0, bag = 0) { place(girl, x, 0, z, ry); poseAvatar(girl, pose); girl.userData.armL.rotation.set(-.35, 0, 0); setLamp(L); bagL.visible = bag > 0; }
  function keeperAt(x, z, ry, o = {}) {
    setShade(keeper, x, z, ry, 1, Object.assign({ s: 5, sy: 1.08, aura: .5, eyeGlow: .3 }, o));
  }
  const badge = (txt, a, y = H * .085, fill = '#ffd83a') => () => { if (a <= 0) return; hg.save(); hg.globalAlpha = clamp(a); hg.translate(W / 2, y);
    const z = W / 1080; hg.scale(z, z);
    hg.font = 'bold 64px Pop'; const w = hg.measureText(txt).width + 80; hg.fillStyle = fill; hg.strokeStyle = '#000'; hg.lineWidth = 9;
    hg.beginPath(); hg.roundRect(-w / 2, -52, w, 104, 28); hg.fill(); hg.stroke(); hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText(txt, 0, 5); hg.restore(); hg.textAlign = 'left'; };

  // ---------- captions ----------
  const CAPS = [
    [0.05, 1.15, 'IN THIS TOWN,'], [1.2, 2.9, 'A GIANT STEALS *SHADOWS*.'], [2.95, 4.5, 'AND HE TOOK *MINE*.'],
    [4.55, 6.1, 'HER NAME WAS *LUNA*.'], [6.15, 7.8, 'TRAPPED FOR *100 YEARS*.'],
    [7.85, 9.4, 'THE SHADOW THAT *FOUND ME*...'], [9.45, 10.8, 'WAS *HERS*.'], [10.85, 12.4, 'IT ESCAPED TO FIND *HELP*.'], [12.45, 13.7, '*ME.*'],
    [13.75, 15.3, 'THEN THE LANTERNS *WENT OUT*...'], [15.35, 16.7, '*ONE* BY *ONE*.'], [16.75, 18.4, 'THE *KEEPER* WAS HERE.'],
    [18.45, 19.9, 'INSIDE HIM...'], [19.95, 21.7, 'EVERY SHADOW HE EVER *STOLE*.'], [21.75, 23.3, 'HE REACHED FOR *LUNA\'S*.'],
    [23.35, 24.8, 'I JUMPED IN *FRONT*.'], [24.85, 26.3, 'I HAD *NO PLAN*.'],
    [26.35, 28.1, 'HER LANTERN HAD *NO LIGHT*...'], [28.15, 29.9, 'BECAUSE HER *SHADOW* HELD IT.'], [29.95, 31.6, 'SO I GAVE IT *BACK*.'],
    [31.65, 33.2, 'HER LANTERN *WOKE UP*.'], [33.25, 34.9, 'BRIGHTER THAN THE *SUN*.'],
    [34.95, 36.6, 'AND EVERY STOLEN *SHADOW*...'], [36.65, 38.0, 'RAN *HOME*.'], [38.05, 39.5, 'EVEN *MINE*.'],
    [39.55, 40.9, 'AND THE *KEEPER*?'], [40.95, 42.5, 'JUST A *TINY* SHADOW...'], [42.55, 44.4, 'WHO DIDN\'T WANT TO BE *ALONE*.'],
    [44.45, 46.1, 'NOW HE RIDES ON MY *HEAD*.'], [46.15, 47.8, 'AND LUNA\'S IN MY *CLASS*.'], [47.85, 49.6, 'SHE\'S *110*.'],
  ];
  const DURATION = 52.6;
  const SEGMENTS = [0, 4.55, 9.45, 13.75, 18.45, 23.35, 26.35, 29.95, 34.95, 39.55, 44.45, 49.65, 52.6];

  function frame(t) {
    for (const o of mine) o.visible = false;
    let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .55;
    flick = 1; lampOn = () => 1; setClock(12, 3); setLamp(0);
    if (t < 1.2) { // A1: the Keeper towering behind the clock tower (as part 1 ended)
      const lt = t;
      env = .35;
      setShade(keeper, 15, -60, -.45, 1, { y: 12, s: 6, sy: 1.12, aura: .45, eyeGlow: .4, eh: lt > .55 && lt < .7 ? .15 : 1, pose: { pitch: .15 } });
      const ku = keeper.userData; ku.armR.rotation.set(-2.5, 0, -.5); ku.armL.rotation.set(-.3, 0, .2);
      halo.visible = true; halo.position.set(8, 46, -90); halo.material.opacity = .45; halo.scale.setScalar(140);
      smoke.visible = true; updParticles(smoke, s => { const a = s[0] * 6.28; return [15 + Math.cos(a) * s[1] * 11, 12 + s[2] * 16 - ((t * .4 + s[3]) % 1) * 4, -60 + Math.sin(a) * s[1] * 4]; });
      cam(V(-5.5, 2.6, 5 - lt * 1.2), V(6, 36, -50), 53);
      keyFrom(-6, 8, 6, 1.0, '#cfd8ff'); rim(V(0, 60, -100), V(0, 30, -50), 2.0, '#b07bff');
      extra = badge('PART 2', 1 - lin(2.4, 2.8, t));
    } else if (t < 2.95) { // A2: "steals shadows" — he scoops a kid's shadow off the ground into his body
      const lt = t - 1.2, up = eIO(lin(.2, 1.5, lt));
      env = .35;
      keeperAt(KEEP.x, KEEP.z, .1, { pose: { pitch: .2 } });
      const ku = keeper.userData; ku.armR.rotation.set(-mix(.9, 1.9, up), 0, -.15); ku.armL.rotation.set(-.2, 0, .15);
      setStolen(1, t);
      const c = crowd[2]; place(c, 3.5, 0, -8, Math.PI * .9); poseAvatar(c, { expr: 'shock', armsOut: .45, pitch: -.3 });
      setShade(shades[2], 3.5 + up * 2, -10 - up * 3, Math.PI, 1, { y: up * 16, s: 1.05, aura: .5, rz: up * 1.2, pose: { armsUp: .7 } });
      halo.visible = true; halo.position.set(-2, 30, -80); halo.material.opacity = .4; halo.scale.setScalar(110);
      cam(V(9, 2.2, 10 - lt * .8), V(-1, 15, -20), 58);
      keyFrom(-4, 6, 6, 1.2, '#cfd8ff'); rim(V(0, 40, -60), V(0, 20, -24), 2.2, '#b07bff');
      flick = .8;
      extra = badge('PART 2', 1 - lin(2.4, 2.8, t));
    } else if (t < 4.55) { // A3: "and he took mine" — the hero looks down: no shadow at his feet
      const lt = t - 2.95;
      env = .2;
      heroAt(0, -37.5, Math.PI, { expr: lt > .5 ? 'worried' : 'shock', pitch: .45 * sm(0, .4, lt), armsOut: .3 });
      doorG.visible = true;
      glowL.visible = true; glowL.position.set(0, 4.5, -43); glowL.intensity = 10;
      cam(V(4.5, 5.5, -42.0), V(0, 2.6, -37.3), 46);
      keyFrom(0, 2, 6, .5, '#ffc070'); rim(V(0, 8, -30), V(0, 4, -37.5), 1.6, '#b07bff');
    } else if (t < 6.15) { // B1: "her name was Luna" — she steps out of the golden doorway
      const lt = t - 4.55, w = eOut(lin(0, 1.2, lt));
      doorG.visible = true;
      lunaAt(0, mix(-43.3, -41.6, w), 0, { expr: lt > .9 ? 'smile' : 'neutral', walk: lt < 1.2 ? lt * 9 : 0, walkAmp: .4 * (1 - w), pitch: -.03 });
      glowL.visible = true; glowL.position.set(0, 4.5, -37); glowL.intensity = 6;
      motes.visible = true; motes.material.opacity = .3; updParticles(motes, s => [(s[0] - .5) * 4, .5 + s[1] * 7, -43.8 + s[2] * 2.5]);
      cam(V(.5, 4.9, -35.2 + lt * .4), V(0, 4.8, -42.0), 40);
      keyFrom(-2, 3, 6, .9, '#ffe1c0'); rim(V(0, 4, -45), V(0, 4.5, -41.6), 1.4, '#ffc070');
    } else if (t < 7.85) { // B2: "trapped for 100 years" — dusty, cobwebs, the clock above
      const lt = t - 6.15;
      doorG.visible = true;
      lunaAt(0, -42.4, 0, { expr: 'worried', pitch: -.3 });
      glowL.visible = true; glowL.position.set(0, 4, -40); glowL.intensity = 5;
      dust.visible = true; dust.material.opacity = .25; updParticles(dust, s => [(s[0] - .5) * 7, 9 - ((t * .25 + s[1]) % 1) * 9, -43.2 + s[2] * 2]);
      cam(V(-1.2 + lt * .4, 1.4, -32.5), V(0, 9.5, -44), 50);
      keyFrom(-3, 5, 6, .8, '#cfd8ff'); rim(V(0, 4, -45), V(0, 4.5, -42), 1.2, '#ffc070');
    } else if (t < 9.45) { // B3: "the shadow that found me..." — the gold-eyed shade steps up beside him
      const lt = t - 7.85, w = eOut(lin(0, 1.0, lt));
      doorG.visible = true;
      heroAt(1.5, -37.5, -.5, { expr: 'smile', pitch: .05, yaw: -.3 });
      setShade(girlShade, mix(-3.8, -1.6, w), -37.8, .35, 1, { s: 1.0, aura: .3, lampI: 8, pose: { walk: lt * 9, walkAmp: .5 * (1 - w) } });
      cam(V(0, 4.8, -26.5 - lt * .5), V(0, 4.3, -37.5), 46);
      keyFrom(-3, 5, 7, .9, '#ffe1c0'); rim(V(0, 6, -45), V(0, 4, -37), 1.6, '#ffc070');
    } else if (t < 10.85) { // B4: "was hers" — Luna and her shadow face each other
      const lt = t - 9.45;
      doorG.visible = true;
      lunaAt(0, -41.6, 0, { expr: lt > .45 ? 'happy' : 'shock', pitch: .02 });
      setShade(girlShade, 0, -37.6, Math.PI, 1, { s: 1.0, aura: .25, lampI: 8, pose: { wave: lt > .35 ? t * 12 : 0 } });
      glowL.visible = true; glowL.position.set(0, 4.5, -40); glowL.intensity = 8;
      cam(V(13 - lt * .4, 4.0, -39.4), V(0, 4.0, -39.6), 44);
      keyFrom(-3, 5, 7, .7, '#cfd8ff'); rim(V(0, 4, -45), V(0, 4, -39), 1.4, '#ffc070');
    } else if (t < 12.45) { // B5: "it escaped to find help" — the shade points at him
      const lt = t - 10.85, pt = eOut(lin(.3, .8, lt));
      doorG.visible = true;
      setShade(girlShade, -1.6, -38.2, Math.PI * .55, 1, { s: 1.0, aura: .5, lampI: 14 }); girlShade.userData.armR.rotation.set(-1.55 * pt, 0, 0);
      heroAt(2.6, -37.6, -Math.PI * .45, { expr: 'neutral', pitch: .05 });
      cam(V(4.0, 5.0, -29.5), V(-.4, 4.3, -38), 44);
      keyFrom(-3, 5, 7, .9, '#ffe1c0'); rim(V(0, 6, -45), V(0, 4, -38), 1.6, '#ffc070');
    } else if (t < 13.75) { // B6: "Me." — comedy: proud hero, doubtful Luna
      const lt = t - 12.45, cut = lt > .7;
      doorG.visible = true;
      if (!cut) {
        heroAt(0, -37.5, 0, { expr: 'determined', pitch: -.12, bob: .06 * sm(0, .2, lt) });
        const u = hero.userData; u.armR.rotation.set(-1.0, 0, 1.0); u.armL.rotation.set(0, 0, -.6);
        cam(V(.1, 5.3, -31.0), V(0, 5.1, -37.5), 34);
        keyFrom(-2, 3, 6, 1.4, '#ffe6c8'); rim(V(0, 8, -45), V(0, 4.5, -37.5), 2.2, '#b07bff');
      } else {
        lunaAt(0, -41.6, 0, { expr: 'worried', pitch: .12, roll: .18 });
        cam(V(.4, 5.1, -35.0), V(0, 5.0, -41.6), 36);
        keyFrom(-2, 3, 6, .9, '#ffe1c0'); rim(V(0, 4, -45), V(0, 4.5, -41.6), 1.4, '#ffc070');
        glowL.visible = true; glowL.position.set(0, 4.5, -37); glowL.intensity = 6;
      }
    } else if (t < 15.35) { // C1: the lanterns went out — one by one, sweeping across the plaza
      const lt = t - 13.75;
      lampOn = p => { const a = Math.atan2(p.z, p.x); const ord = ((a + Math.PI * 1.5) % (Math.PI * 2)) / (Math.PI * 2); return 1 - sm(ord * 1.3, ord * 1.3 + .08, lt); };
      env = mix(0, .3, lt / 1.6);
      heroAt(HX, KZ, Math.PI, { expr: 'worried', pitch: -.05, yaw: -.4 * Math.sin(lt * 2) });
      lunaAt(LX, KZ, Math.PI, { expr: 'worried', yaw: .3 });
      setShade(girlShade, SX, KZ + .6, Math.PI, 1, { s: 1.0, aura: .3, lampI: 12 });
      cam(V(0, 10.5, -30 + lt * .5), V(0, 2, 14), 54);
      keyFrom(-3, 6, 6, .7, '#cfd8ff'); rim(V(0, 10, 30), V(0, 4, 0), 1.2, '#b07bff');
    } else if (t < 16.75) { // C2: one by one — last lanterns die near the kids; faces lit only by the shade's lantern
      const lt = t - 15.35;
      lampOn = () => lt < .55 ? .35 + .3 * Math.sin(t * 40) : 0;
      env = .35;
      heroAt(HX, KZ, Math.PI, { expr: 'shock', pitch: .05, yaw: .2 });
      lunaAt(LX, KZ, Math.PI, { expr: 'shock', yaw: -.15 });
      setShade(girlShade, SX, KZ + .6, Math.PI, 1, { s: 1.0, aura: .3, lampI: 16 });
      cam(V(-1.5, 4.9, KZ - 14), V(-1.5, 4.3, KZ), 50);
      keyFrom(-3, 4, 6, lt < .55 ? .7 : .35, '#cfd8ff'); rim(V(-8, 6, 4), V(0, 4, 0), 1.6, '#b07bff');
    } else if (t < 18.45) { // C3: the Keeper was here — he rises out of the dark in front of the tower
      const lt = t - 16.75, up = eOut(lin(0, 1.2, lt));
      lampOn = () => 0; env = .45;
      keeperAt(KEEP.x, KEEP.z, 0, { y: mix(-22, 0, up), eyesOn: sm(.6, .9, lt), eyeGlow: .45 });
      const ku = keeper.userData; ku.armR.rotation.set(-.2, 0, .3); ku.armL.rotation.set(-.2, 0, -.3);
      heroAt(HX, KZ, Math.PI, { expr: 'shock', pitch: -.35 }); lunaAt(LX, KZ, Math.PI, { expr: 'shock', pitch: -.35 });
      setShade(girlShade, SX, KZ + .6, Math.PI, 1, { s: 1.0, aura: .3, lampI: 14, pose: { pitch: -.3 } });
      smoke.visible = true; updParticles(smoke, s => { const a = s[0] * 6.28; return [KEEP.x + Math.cos(a) * s[1] * 14, s[2] * 6 + ((t * .5 + s[3]) % 1) * 5, KEEP.z + Math.sin(a) * s[1] * 6]; });
      halo.visible = true; halo.position.set(-2, 30, -90); halo.material.opacity = .45 * up; halo.scale.setScalar(120);
      cam(V(4.5, 2.0, 11.5), V(-1.5, 19, -24), 56);
      keyFrom(-4, 4, 6, .6, '#cfd8ff'); rim(V(0, 50, -70), V(0, 20, -24), 2.6, '#b07bff');
      shk = .1 * (1 - up);
    } else if (t < 19.95) { // D1: inside him... his body lights up with hundreds of eyes
      const lt = t - 18.45, on = sm(.15, .9, lt);
      lampOn = () => 0; env = .45;
      keeperAt(KEEP.x, KEEP.z, 0, { pose: { armsOut: .45 * on } });
      setStolen(on, t);
      cam(V(3, 7, 3), V(-2, 16, -24), 50);
      keyFrom(-4, 4, 6, .5, '#cfd8ff'); rim(V(0, 50, -70), V(0, 20, -24), 2.6, '#b07bff');
    } else if (t < 21.75) { // D2: every shadow he ever stole — close on the trapped eyes
      const lt = t - 19.95;
      lampOn = () => 0; env = .45;
      keeperAt(KEEP.x, KEEP.z, 0, { pose: { armsOut: .45 } });
      setStolen(1, t);
      cam(V(-1.5 + lt * .6, 15 + lt * .5, -6), V(-2, 16 + lt * .8, -24), 46);
      keyFrom(-4, 4, 6, .4, '#cfd8ff'); rim(V(0, 50, -70), V(0, 20, -24), 2.0, '#b07bff');
    } else if (t < 23.35) { // D3: he reached for Luna's — the giant hand comes down over the shade
      const lt = t - 21.75, r = eIO(lin(.1, 1.3, lt));
      lampOn = () => 0; env = .45;
      keeperAt(KEEP.x, KEEP.z + 8 * r, 0, { pose: { pitch: .3 * r } });
      const ku = keeper.userData; ku.armR.rotation.set(-mix(.3, 1.25, r), 0, mix(.2, -.25, r)); ku.armL.rotation.set(-.2, 0, .15);
      setStolen(1, t);
      setShade(girlShade, SX, KZ + .6, Math.PI, 1, { s: 1.0, aura: .3, lampI: 14, eh: 1.25, pose: { pitch: -.4, armsOut: .3 * r } });
      lunaAt(LX, KZ, Math.PI, { expr: 'shock', pitch: -.3, armsOut: .3 });
      heroAt(HX, KZ, Math.PI, { expr: 'shock', pitch: -.3 });
      cam(V(-1, 2.0, 9), V(-3, 14, -14), 60);
      keyFrom(-4, 4, 6, .6, '#cfd8ff'); rim(V(0, 50, -70), V(0, 20, -24), 2.4, '#b07bff');
      shk = .05 * r;
    } else if (t < 24.85) { // E1: I jumped in front — arms wide, the hand stops
      const lt = t - 23.35, j = eOut(lin(0, .45, lt)), hop = Math.sin(clamp(lt / .45) * Math.PI) * 1.4;
      lampOn = () => 0; env = .45;
      keeperAt(KEEP.x, KEEP.z + 8, 0, { pose: { pitch: .3 } });
      const ku = keeper.userData; ku.armR.rotation.set(-1.25, 0, -.25);
      setStolen(1, t);
      heroAt(mix(HX, -3.2, j), KZ - 1.8 * j, Math.PI, { expr: 'determined', armsOut: .9, pitch: -.25 }); hero.position.y = hop;
      setShade(girlShade, SX, KZ + .6, Math.PI, 1, { s: 1.0, aura: .3, lampI: 14, eh: 1.25 });
      cam(V(-2.8, 5.2, KZ - 12.5), V(-2.8, 6.5, KZ), 50);
      keyFrom(-3, 4, -6, 1.0, '#cfd8ff'); rim(V(0, 20, 20), V(-3, 4, 0), 2.0, '#ffc070');
      shk = lt > .45 ? .1 * Math.exp(-(lt - .45) * 6) : 0;
    } else if (t < 26.35) { // E2: I had no plan — hero sweats, the Keeper tilts his head
      const lt = t - 24.85, cut = lt > .75;
      lampOn = () => 0; env = .45;
      if (!cut) {
        heroAt(-3.2, KZ - 1.8, Math.PI, { expr: 'worried', armsOut: .9, pitch: -.2, roll: .05 * Math.sin(t * 30) });
        cam(V(-3.2, 5.6, KZ - 7.7), V(-3.2, 5.3, KZ - 1.8), 34);
        keyFrom(-2, 3, -6, 1.2, '#cfd8ff'); rim(V(0, 20, 20), V(-3, 4, 0), 2.0, '#ffc070');
      } else {
        const tilt = eBack(lin(.75, 1.2, lt));
        keeperAt(KEEP.x, KEEP.z + 8, 0, { pose: { pitch: .25, roll: .35 * tilt } });
        const ku = keeper.userData; ku.armR.rotation.set(-1.25, 0, -.25);
        setStolen(1, t);
        cam(V(1, 17, 2), V(-2, 26, -16), 44);
        keyFrom(-4, 4, 6, .5, '#cfd8ff'); rim(V(0, 50, -70), V(0, 20, -24), 2.4, '#b07bff');
      }
    } else if (t < 28.15) { // F1: her lantern had no light — dark lantern vs. the shade's glowing one
      const lt = t - 26.35;
      lampOn = () => 0; env = .45;
      lunaAt(LX, KZ, Math.PI, { expr: 'worried', pitch: .35 }); girl.userData.armL.rotation.set(-.7, 0, 0);
      setShade(girlShade, SX + 1.0, KZ + .3, Math.PI, 1, { s: 1.0, aura: .2, lampI: 12 }); girlShade.userData.armL.rotation.set(-.7, 0, 0);
      cam(V(-2.9 + lt * .2, 4.2, KZ - 9.5), V(-2.9, 3.4, KZ), 46);
      keyFrom(-3, 3, -6, .6, '#cfd8ff'); rim(V(0, 20, 20), V(-3, 3, 0), 1.6, '#b07bff');
    } else if (t < 29.95) { // F2: because her shadow held it — the hero realises (light bulb)
      const lt = t - 28.15, idea = sm(.6, .9, lt);
      lampOn = () => 0; env = .45;
      heroAt(-3.2, KZ - 1.8, Math.PI - .7, { expr: idea > .5 ? 'happy' : 'worried', pitch: -.1 * idea, yaw: .3 });
      lunaAt(LX, KZ, Math.PI, { expr: 'worried' });
      setShade(girlShade, SX, KZ + .6, Math.PI, 1, { s: 1.0, aura: .3, lampI: 12 });
      sparks.visible = idea > 0; sparks.material.opacity = .5 * idea * (1 - sm(1.4, 1.8, lt));
      updParticles(sparks, s => { const a = s[0] * 6.28, R = .4 + s[1] * 1.8 * eOut(idea); return [-3.2 + Math.cos(a) * R, 7.3 + Math.sin(a) * R * .8, KZ - 1.8]; });
      cam(V(-6.5, 4.8, KZ - 9.5), V(-3, 4.6, KZ - .5), 46);
      keyFrom(-3, 4, -6, .9, '#ffe1c0'); rim(V(0, 20, 20), V(-3, 4, 0), 1.8, '#ffc070');
    } else if (t < 31.65) { // F3: so I gave it back — he puts the shade's hand in Luna's; the shade melts into her shadow
      const lt = t - 29.95, j = eIO(lin(0, .6, lt)), lay = eIO(lin(.75, 1.55, lt));
      lampOn = () => 0; env = .45;
      lunaAt(LX, KZ, Math.PI, { expr: lay > .3 ? 'shock' : 'worried' }); girl.userData.armR.rotation.set(-.6, 0, -.2);
      heroAt(.9, KZ - 1.2, -Math.PI / 2, { expr: 'determined', pitch: .1 }); hero.userData.armR.rotation.set(-1.0 * (1 - lay), 0, 0);
      setShade(girlShade, mix(SX, LX - .3, j), mix(KZ + .6, KZ + .5, j), Math.PI, 1 - lay, { s: 1.0, aura: .3, lampI: 12 * (1 - lay), lamp: 1 - lay });
      if (lay < .3) girlShade.userData.armR.rotation.set(-.6, 0, .3);
      cam(V(-1.5, 5.5, KZ - 12), V(-2.0, 3.2, KZ), 50);
      keyFrom(-3, 4, -6, .8, '#cfd8ff'); rim(V(0, 20, 20), V(-2, 3, 0), 1.6, '#b07bff');
    } else if (t < 33.25) { // G1: her lantern woke up — gold blaze in her face
      const lt = t - 31.65, L = eOut(lin(.15, .6, lt));
      lampOn = () => 0; env = .45; bloomS = .7;
      lunaAt(LX, KZ, Math.PI, { expr: L > .5 ? 'happy' : 'shock', pitch: .1 }, 0); girl.userData.armL.rotation.set(-1.55, 0, -.3);
      setLamp(L, 3.2 + 1.2 * L, 30);
      setShade(girlShade, LX, KZ + .2, Math.PI, 0, { s: 1.0, aura: 0, lamp: 0, eyeGlow: .5 });
      cam(V(LX - .3, 4.9, KZ - 7.5), V(LX, 4.0, KZ), 46);
      keyFrom(-2, 3, -6, .5, '#ffe1c0'); rim(V(0, 20, 20), V(LX, 4, 0), 1.6, '#ffc070');
      flash = lt > .15 ? .25 * Math.exp(-(lt - .15) * 6) : 0;
    } else if (t < 34.95) { // G2: brighter than the sun — she raises it, a beam hits the Keeper
      const lt = t - 33.25, up = eOut(lin(0, .5, lt)), b = sm(.3, .8, lt);
      lampOn = () => 0; env = mix(.45, .2, b); bloomS = .75;
      lunaAt(LX, KZ, Math.PI, { expr: 'determined', pitch: -.2 }, 0); girl.userData.armL.rotation.set(-mix(1.2, 2.8, up), 0, -.2);
      setLamp(1.2, 4 + 2 * b, 35);
      setShade(girlShade, LX, KZ + .2, Math.PI, 0, { s: 1.0, aura: 0, lamp: 0 });
      keeperAt(KEEP.x, KEEP.z + 8, 0, { eh: mix(1, .2, b), pose: { pitch: -.25 * b } });
      const ku = keeper.userData; ku.armR.rotation.set(-mix(1.25, 2.3, b), 0, -.5 * b); ku.armL.rotation.set(-2.3 * b, 0, .5 * b);
      setStolen(1, t);
      const lp = V(LX - .4, 7.2, KZ - .3), tp = V(KEEP.x, 22, KEEP.z + 8);
      beam.visible = b > 0; beamM.opacity = .22 * b; const d = lp.distanceTo(tp); beam.scale.set(1, d, 1);
      beam.position.copy(lp).lerp(tp, .5); beam.lookAt(tp); beam.rotateX(-Math.PI / 2);
      sunBurst.visible = true; sunBurst.position.copy(lp); sunBurst.material.opacity = .28 * b; sunBurst.scale.setScalar(8 + 4 * b);
      glowL.visible = true; glowL.position.set(KEEP.x, 18, KEEP.z + 14); glowL.intensity = 90 * b;
      cam(V(3.5, 1.8, 10.5), V(-2, 15, -18), 58);
      keyFrom(-4, 4, 6, .7, '#ffd7a0'); rim(V(LX, 8, 0), V(-2, 20, -16), 3.0 * b, '#ffc070');
      shk = .12 * b;
    } else if (t < 36.65) { // G3: and every stolen shadow... bursts out of the Keeper as blue lights
      const lt = t - 34.95, k = lin(0, 1.6, lt), shrink = eIn(lin(.3, 1.6, lt));
      lampOn = () => 0; env = .25; bloomS = .75;
      keeperAt(KEEP.x, KEEP.z + 8, 0, { s: mix(5, 3.2, shrink), eh: .2, pose: { pitch: -.25 } });
      const ku = keeper.userData; ku.armR.rotation.set(-2.3, 0, -.5); ku.armL.rotation.set(-2.3, 0, .5);
      setStolen(1 - k, t);
      blue.visible = true; blue.material.opacity = .9;
      updParticles(blue, s => { const e = eOut(clamp(k * 1.3 - s[3] * .3)); const a = s[0] * 6.28, R = e * (6 + s[1] * 34);
        return [KEEP.x + Math.cos(a) * R, mix(12 + s[2] * 10, 2 + s[2] * 30, e) , KEEP.z + 8 + Math.sin(a) * R * .7 + e * 10]; });
      sunBurst.visible = true; sunBurst.position.set(KEEP.x, 16, KEEP.z + 9); sunBurst.material.opacity = .22 * (1 - k); sunBurst.scale.setScalar(24);
      glowL.visible = true; glowL.position.set(KEEP.x, 18, KEEP.z + 16); glowL.intensity = 80 * (1 - k * .6);
      cam(V(6, 3, 12), V(-2, 15, -16), 60);
      keyFrom(-4, 4, 6, .7, '#ffd7a0'); rim(V(0, 8, 0), V(-2, 20, -16), 2.4, '#ffc070');
      flash = .2 * Math.exp(-lt * 5); shk = .15 * (1 - k);
    } else if (t < 38.05) { // G4: ran home — little shadows race across the plaza to their kids; lanterns relight
      const lt = t - 36.65, k = lin(0, 1.4, lt);
      lampOn = p => { const a = Math.atan2(p.z, p.x); const ord = ((a + Math.PI * 1.5) % (Math.PI * 2)) / (Math.PI * 2); return sm(ord * 1.2, ord * 1.2 + .1, lt); };
      env = mix(.25, .05, k);
      RING.forEach(([x, z], j) => { const c = crowd[j]; place(c, x, 0, z, 0); c.lookAt(0, 0, -6);
        const arrive = eOut(clamp(k * 1.25 - j * .04));
        poseAvatar(c, { expr: arrive > .9 ? 'laugh' : 'shock', armsUp: arrive > .9 ? .8 : 0, armsOut: arrive > .9 ? 0 : .35, bob: arrive > .9 ? Math.abs(Math.sin(t * 9 + j)) * .2 : 0 });
        const sx = mix(-2, x - .4, arrive), sz = mix(-14, z - 1.8, arrive);
        setShade(shades[j], sx, sz, Math.atan2(x - (-2), z - (-14)), 1, { aura: .12, pose: { walk: t * 16 + j, walkAmp: arrive > .95 ? 0 : .9, armsUp: arrive > .95 ? .8 : 0 } });
      });
      cam(V(0, 22 - lt * 1.5, 22), V(0, 0, -2), 52);
      keyFrom(-5, 9, 6, 1.1, '#ffe1c0'); rim(V(0, 20, -30), V(0, 2, 0), 2.0, '#9f7bff');
    } else if (t < 39.55) { // G5: even mine — his own shadow tackle-hugs him
      const lt = t - 38.05, run = eOut(lin(0, .6, lt)), hug = lt > .6;
      env = .05;
      heroAt(HX, KZ, 0, { expr: hug ? 'laugh' : 'shock', pitch: -.05, armsOut: hug ? 0 : .3 });
      if (hug) { const u = hero.userData; u.armL.rotation.set(-1.2, 0, .5); u.armR.rotation.set(-1.2, 0, -.5); hero.rotation.z = -.08 * Math.sin(clamp((lt - .6) * 4) * Math.PI); }
      setShade(heroShade, HX, mix(-9, -1.2, run), 0, 1, { aura: .45, eh: hug ? .3 : 1, pose: { walk: t * 16, walkAmp: hug ? 0 : .9 } });
      if (hug) { const u = heroShade.userData; u.armL.rotation.set(-1.3, 0, .55); u.armR.rotation.set(-1.3, 0, -.55); }
      cam(V(HX + 6.5, 4.6, KZ + 4.5), V(HX, 4.2, KZ - .8), 46);
      keyFrom(-3, 5, 7, 1.3, '#ffe6c8'); rim(V(0, 10, -20), V(HX, 4, KZ), 2.2, '#9f7bff');
      shk = hug ? .08 * Math.exp(-(lt - .6) * 8) : 0;
    } else if (t < 40.95) { // H1: and the Keeper? — the smoke clears where he stood
      const lt = t - 39.55;
      env = .05;
      smoke.visible = true; updParticles(smoke, s => { const a = s[0] * 6.28, R = s[1] * (6 + lt * 4); return [KEEP.x + Math.cos(a) * R, s[2] * 6 * (1 - lt * .3), KEEP.z + 8 + Math.sin(a) * R * .6]; });
      smoke.material.opacity = .55 * (1 - lt * .4);
      heroAt(HX, KZ, Math.PI, { expr: 'worried', pitch: .2 }); lunaAt(LX, KZ, Math.PI, { expr: 'worried', pitch: .2 }, 1);
      setShade(girlShade, LX, KZ + .2, Math.PI, 0, { s: 1.0, aura: 0, lamp: 0 }); setShade(heroShade, HX, KZ + .2, Math.PI, 0, { aura: 0 });
      cam(V(0, 7.5, KZ + 10), V(-1, 1.5, KZ - 14), 50);
      blue.visible = true; blue.material.opacity = .7 * (1 - lt / 1.4); updParticles(blue, s => [KEEP.x + (s[0] - .5) * 14, 1 + s[1] * 12 - lt * 3 * s[2], KEEP.z + 8 + (s[3] - .5) * 6]);
      keyFrom(-3, 5, 7, 1.0, '#ffe1c0'); rim(V(0, 10, -30), V(0, 3, -10), 1.8, '#9f7bff');
    } else if (t < 42.55) { // H2: just a tiny shadow — tiny top-hat shadow sitting on the cobbles, sniffling
      const lt = t - 40.95, blink = lt > .9 && lt < 1.02 ? .1 : 1;
      env = .05;
      setShade(keeper, KEEP.x, KEEP.z + 8, .15, 1, { s: .42, ew: 1.3, eh: 1.5 * blink, aura: .3, eyeGlow: .5, pose: { sit: 1, pitch: .2, bob: -.03 * Math.abs(Math.sin(t * 5)) } });
      keeper.position.y = -1.0 * .42;
      const ku = keeper.userData; ku.armL.rotation.set(-.6, 0, -.6); ku.armR.rotation.set(-.6, 0, .6);
      cam(V(KEEP.x + .8, 1.4, KEEP.z + 13.5), V(KEEP.x, 1.3, KEEP.z + 8), 40);
      keyFrom(-3, 4, 6, 1.0, '#ffe1c0'); rim(V(0, 6, -40), V(KEEP.x, 1, KEEP.z + 8), 1.8, '#9f7bff');
    } else if (t < 44.45) { // H3: who didn't want to be alone — the hero kneels and offers his hand
      const lt = t - 42.55, k = eIO(lin(.1, .9, lt)), touch = sm(.9, 1.3, lt);
      env = .05;
      const kx = KEEP.x, kz = KEEP.z + 8;
      setShade(keeper, kx, kz, 0, 1, { s: .42, ew: 1.3, eh: 1.5 - touch * 1.1, aura: .3, eyeGlow: .5, pose: { sit: 1, pitch: -.3 } });
      keeper.position.y = -1.0 * .42; keeper.userData.armR.rotation.set(-1.4 * touch, 0, -.3);
      heroAt(kx + .6, kz + 3.0, Math.PI, { expr: touch > .5 ? 'smile' : 'neutral', pitch: .35 }); hero.position.y = -1.2 * k;
      { const u = hero.userData; u.legL.rotation.x = u.legR.rotation.x = 1.4 * k; u.armR.rotation.set(-1.1 * k, 0, 0); }
      cam(V(kx + 11.5, 3.2, kz + 1.6), V(kx + .3, 2.2, kz + 1.6), 48);
      keyFrom(-3, 4, 6, 1.1, '#ffe1c0'); rim(V(0, 6, -40), V(kx, 2, kz), 1.8, '#9f7bff');
      motes.visible = touch > 0; motes.material.opacity = .4 * touch; updParticles(motes, s => [kx + .3 + (s[0] - .5) * 3, 1 + s[1] * 3 + ((t * .3 + s[2]) % 1), kz + 1.5 + (s[3] - .5) * 2]);
    } else if (t < 46.15) { // I1: now he rides on my head — dawn, tiny Keeper in his top hat on the hero's head
      const lt = t - 44.45;
      env = 2; setClock(6, 30);
      const x = 0, z = mix(1, 5, lt / 1.7);
      heroAt(x, z, 0, { expr: 'happy', walk: t * 8, walkAmp: .45 }, 1);
      setShade(heroShade, x, z - .1, 0, 0, { aura: 0, eyeGlow: .3 });
      setShade(keeper, x, z, .3 * Math.sin(t * 3), 1, { y: 4.65 + Math.abs(Math.sin(t * 8)) * .12, s: .42, ew: 1.25, eh: .45, aura: .1, eyeGlow: .4, pose: { sit: 1, armsUp: .6 + .2 * Math.sin(t * 8) } });
      cam(V(x + .4, 6.2, z + 11), V(x, 5.6, z), 46);
      keyFrom(-3, 5, 7, 1.3, '#ffe6c8'); rim(V(-20, 10, -20), V(x, 4, z), 2.2, '#ffb66a');
    } else if (t < 47.85) { // I2: and Luna's in my class — the two walk to school at sunrise, shadows behind
      const lt = t - 46.15;
      env = 2; setClock(7, 45);
      const z = mix(10, 4, lt / 1.7);
      heroAt(1.5, z, Math.PI, { expr: 'smile', walk: t * 8, walkAmp: .45, yaw: -.3 }, 1);
      lunaAt(-1.5, z, Math.PI, { expr: 'happy', walk: t * 8 + 1, walkAmp: .45, yaw: .3 }, 1, 1);
      setShade(heroShade, 1.5, z + .1, Math.PI, 0, { aura: 0, eyeGlow: .3 }); setShade(girlShade, -1.5, z + .1, Math.PI, 0, { s: 1.0, aura: 0, lamp: 0, eyeGlow: .4 });
      setShade(keeper, 1.5, z, Math.PI, 1, { y: 4.65, s: .42, ew: 1.25, eh: .45, aura: .1, pose: { sit: 1 } });
      cam(V(0, 5.0, z - 11), V(0, 4.0, z), 48);
      keyFrom(-3, 5, -7, 1.2, '#ffe6c8'); rim(V(0, 15, 40), V(0, 4, z), 2.6, '#ffb66a');
    } else { // I3: she's 110 — Luna winks, raises her hand; wide dawn plaza, THE END
      const lt = t - 47.85;
      env = 2; setClock(8, 0);
      if (lt < 1.95) {
        lunaAt(0, 4, 0, { expr: lt > .5 ? 'laugh' : 'smile', roll: -.12, pitch: -.05 }, 1, 1);
        girl.userData.armR.rotation.set(-2.7, 0, .2);
        cam(V(.3, 5.1, 11.2), V(0, 4.9, 4), 36);
        keyFrom(-3, 4, 7, 1.4, '#ffe6c8'); rim(V(10, 15, -20), V(0, 4.5, 4), 2.4, '#ffb66a');
      } else {
        const k = eIO(lin(1.95, 4.5, lt));
        heroAt(1.4, 0, 0, { expr: 'happy', wave: t * 10 }, 1); lunaAt(-1.4, 0, 0, { expr: 'happy', wave: t * 10 + 1 }, 1.0, 1);
        setShade(heroShade, 1.4, -.1, 0, 0, { aura: 0, eyeGlow: .3 }); setShade(girlShade, -1.4, -.1, 0, 0, { s: 1.0, aura: 0, lamp: 0, eyeGlow: .4 });
        setShade(keeper, 1.4, 0, 0, 1, { y: 4.65, s: .42, ew: 1.25, eh: .45, aura: .1, pose: { sit: 1, wave: t * 10 } });
        RING.forEach(([x, z], j) => { if (j > 5) return; const c = crowd[j]; place(c, x * .8, 0, z * .5 - 2, 0); c.lookAt(0, 0, 20); poseAvatar(c, { expr: 'happy', wave: t * 9 + j });
          setShade(shades[j], x * .8, z * .5 - 2.1, 0, 0, { aura: 0, eyeGlow: .25 }); });
        cam(lerpV(V(0, 5, 13), V(0, 16, 30), k), lerpV(V(0, 4.5, 0), V(0, 9, -20), k), 50);
        keyFrom(-3, 5, 7, 1.3, '#ffe6c8'); rim(V(10, 15, -30), V(0, 4, 0), 2.4, '#ffb66a');
        extra = badge('THE END', sm(2.2, 2.6, lt), H * .1, '#ffffff');
        fade = lin(52.2, 52.6, t);
      }
    }
    return { flash, fade, extra, env, shk, bloomS, post };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
