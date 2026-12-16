// Story: In This Town, Your Shadow Wakes Up at 10 (Part 1 of 2)
// On your 10th birthday your shadow peels off the ground and becomes your best friend.
// When the narrator (green hoodie, auburn swoop hair) turns 10, his shadow stands up... but it is a GIRL's shadow,
// with a bun, a skirt and a glowing lantern. She points at the clock tower (locked for 100 years) and writes FIND ME.
// At midnight the lock clicks, the door opens: inside is a girl with NO shadow. She whispers: "He took yours too."
// Last shot: a giant top-hat shadow (the Shadow Keeper) rises behind the clock tower. PART 2 SOON.
export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV,
    scene, crowd, makeAvatar, poseAvatar, blob, glowSprite, motes, sparks, dust, updParticles, tower, crate, lanterns, particles, halo, canvas } = E;

  const mine = [];
  const reg = o => { scene.add(o); mine.push(o); return o; };

  // ---------- shadow people ----------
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
    sh.position.set(x, o.y ?? (.04 * (1 - k)), z); sh.rotation.set(-(Math.PI / 2) * (1 - eOut(k)), ry, 0);
    sh.scale.set(s * (o.sx ?? 1), s * (o.sy ?? 1), s * mix(.05, 1, sm(0, .35, k)));
    const d = sh.userData.shade; d.aura.material.opacity = (o.aura ?? .3) * sm(.4, 1, k);
    d.eyes.scale.set(o.ew ?? 1, o.eh ?? 1, 1); d.eg.material.opacity = (o.eyeGlow ?? .35) * Math.min(1, (o.eh ?? 1));
    d.eyes.visible = (o.eyesOn ?? 1) > 0; if (o.eyesOn !== undefined) { d.eg.material.opacity *= o.eyesOn; d.eyes.scale.y *= Math.max(.02, o.eyesOn); }
    if (d.lamp) { const L = o.lamp ?? 1; d.lamp.color.setRGB(1.6 * L + .05, 1.1 * L + .03, .4 * L + .02); d.lampG.material.opacity = .45 * L; d.lampL.intensity = (o.lampI ?? 10) * L; }
    poseAvatar(sh, o.pose || {});
  }
  const SH_HAIRS = ['cap', 'bun', 'swoop', 'spiky', 'pigtails', 'cap'];
  const shades = SH_HAIRS.map((h, i) => makeShade({ hair: h, seed: 30 + i }));
  const girlShade = makeShade({ hair: 'pigtails', seed: 77, skirt: 1, lantern: 1, eye: [2.6, 1.9, .7], eyeGlow: [1.2, .8, .25], aura: [.55, .3, .75] });
  const keeper = makeShade({ hair: 'swoop', seed: 91, hat: 1, eye: [2.8, 2.8, 3.0], eyeGlow: [1, 1, 1.3], aura: [.5, .2, .9] });

  // ---------- hero: auburn swoop, green hoodie, party hat ----------
  const hero = makeAvatar({ seed: 12, skin: '#f2c9a5', hair: 'swoop', hairColor: '#7a3a1e', iris: '#2f7a3a',
    shirt: { style: 'hoodie', base: '#3fae6a', trim: '#23704a' }, pants: '#3a3a52', shoes: '#e04a3a' });
  const heroBlob = blob(hero, 3.2); reg(hero);
  const partyHat = new THREE.Group(); hero.userData.head.add(partyHat); partyHat.position.set(.25, 1.95, 0); partyHat.rotation.z = -.25;
  { const c = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.1, 8), mat('#ff4fa0', { roughness: .6 })); partyHat.add(c);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), mat('#ffd83a')); b.position.y = .6; partyHat.add(b);
    for (const y of [-.25, .1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.42 * (.5 - y) * 1.05, .42 * (.5 - y + .1) * 1.05, .1, 8), mat('#ffd83a')); r.position.y = y; partyHat.add(r); } }

  // ---------- the girl in the tower ----------
  const girl = makeAvatar({ seed: 78, skin: '#f3dccb', hair: 'pigtails', hairColor: '#cfc6e8', iris: '#6a4cc0',
    shirt: { style: 'tee', base: '#7a5aa8', trim: '#3e2a5e' }, pants: '#4a3a6a', shoes: '#2a2238' });
  { const sk = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.7, 1.6, 4), mat('#6a4c9c', { roughness: .85 })); sk.rotation.y = Math.PI / 4; sk.scale.z = .7; sk.position.y = 1.55; girl.add(sk);
    const a = girl.userData.armL, dk = mat('#2a2430', { roughness: .5 });
    a.add(box(.1, .55, .1, dk, 0, -2.05, .15)); a.add(box(.7, .14, .7, dk, 0, -2.36, .15));
    a.add(box(.56, .7, .56, mat('#5a5660', { roughness: .3 }), 0, -2.78, .15)); a.add(box(.7, .12, .7, dk, 0, -3.18, .15)); }
  reg(girl); // no blob: she has no shadow

  // ---------- tower door, chains, padlock ----------
  const DZ = -43.9;
  const doorG = reg(new THREE.Group());
  const stoneM = mat('#5a5560', { roughness: .95 });
  doorG.add(box(.8, 7.8, 1.0, stoneM, -2.5, 3.9, DZ + .2)); doorG.add(box(.8, 7.8, 1.0, stoneM, 2.5, 3.9, DZ + .2)); doorG.add(box(5.8, .9, 1.0, stoneM, 0, 7.95, DZ + .2));
  const glowCol = new THREE.Color(1.0, .72, .36);
  const doorway = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 7.4), new THREE.MeshBasicMaterial({ color: glowCol, toneMapped: false })); doorway.position.set(0, 3.7, -43.96); doorG.add(doorway);
  const pivot = new THREE.Group(); pivot.position.set(-2.1, 0, DZ + .05); doorG.add(pivot);
  const wood = mat('#4a2e1a', { roughness: .9 }), iron = mat('#2a2522', { roughness: .5, metalness: .4 });
  pivot.add(box(4.2, 7.4, .3, wood, 2.1, 3.7, 0));
  for (const y of [1.4, 3.7, 6.0]) pivot.add(box(4.3, .28, .36, iron, 2.1, y, 0));
  for (const x of [1.05, 2.1, 3.15]) pivot.add(box(.06, 7.3, .32, mat('#3a2414'), x, 3.7, .01));
  pivot.add(box(.35, .35, .2, iron, 3.6, 3.5, .2));
  const chainM = mat('#6a6a72', { roughness: .4, metalness: .6 });
  const chains = [-1, 1].map(s => { const c = box(5.4, .24, .24, chainM, 0, 3.6, DZ + .45); c.rotation.z = s * .75; doorG.add(c); return c; });
  const lock = new THREE.Group(); doorG.add(lock);
  lock.add(box(.95, 1.0, .45, mat('#c9a23a', { roughness: .35, metalness: .6 }), 0, 0, 0));
  const shackle = new THREE.Group(); lock.add(shackle);
  shackle.add(box(.14, .65, .14, chainM, -.3, .7, 0)); shackle.add(box(.14, .65, .14, chainM, .3, .7, 0)); shackle.add(box(.74, .14, .14, chainM, 0, 1.0, 0));
  lock.add(box(.14, .3, .05, mat('#111'), 0, -.1, .24));
  function setDoor(open, unlock) { // unlock 0..1 drop of padlock/chains
    doorG.visible = true; pivot.rotation.y = -1.85 * eIO(open); doorway.visible = open > .001;
    const u = clamp(unlock); shackle.position.y = .28 * sm(0, .15, u);
    const f = eIn(lin(.15, 1, u));
    lock.position.set(.1 * f, mix(3.45, .5, f), DZ + .7 + .4 * f); lock.rotation.set(f * 1.2, 0, f * .9);
    chains.forEach((c, i) => { c.position.set((i ? 1 : -1) * .3 * f, mix(3.6, .2, f), DZ + .45 + f * .5); c.rotation.z = (i ? 1 : -1) * mix(.75, .05, f); c.visible = true; });
  }

  // ---------- clock hands ----------
  tower.children.forEach(o => { if (o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01 && o.position.y > 35) o.visible = false; });
  const handM = mat('#1e1a18');
  const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(0, 35, 5.2); minH.position.set(0, 35, 5.25);
  hourH.add(box(.42, 1.9, .1, handM, 0, .85, 0)); minH.add(box(.3, 2.8, .1, handM, 0, 1.25, 0)); tower.add(hourH); tower.add(minH);
  function setClock(h, m) { minH.rotation.z = -m / 60 * Math.PI * 2; hourH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; }

  // ---------- glowing writing on the ground ----------
  const TXT = 'FIND ME', txCache = {};
  function txTex(n) {
    if (txCache[n]) return txCache[n];
    const c = canvas(1024, 384), g = c.getContext('2d'); g.font = 'bold 230px Pop'; g.textBaseline = 'middle';
    const full = g.measureText(TXT).width, x0 = (1024 - full) / 2;
    g.shadowColor = 'rgba(255,190,80,1)'; g.shadowBlur = 30; g.fillStyle = '#fff1c8';
    g.fillText(TXT.slice(0, n), x0, 200);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (txCache[n] = t);
  }
  const txMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(2.0, 1.5, .7), blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 });
  const txPlane = reg(new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.4), txMat)); txPlane.rotation.x = -Math.PI / 2;
  const TXP = V(.9, .06, -2.0);
  function setText(n, glow = 1) { txPlane.visible = true; txPlane.position.copy(TXP); const tx = txTex(Math.max(0, Math.min(7, n | 0))); if (txMat.map !== tx) { txMat.map = tx; txMat.needsUpdate = true; } txMat.opacity = glow; }
  const finger = reg(glowSprite(new THREE.Color(2.2, 1.6, .7), 1.6));

  // own particles: smoke below the keeper
  const smoke = particles(160, '#120a20', 3.2, false, .65); mine.push(smoke);
  const bag = reg(new THREE.Group());
  bag.add(box(2.2, 1.6, 1.2, mat('#d23b3b', { roughness: .8 }), 0, 0, 0)); bag.add(box(1.6, .7, .3, mat('#a82a2a'), 0, -.2, .65));
  bag.add(box(2.0, .5, 1.5, mat('#2a6fd1'), .1, 1.05, 0)); bag.add(box(1.7, .45, 1.3, mat('#f0c030'), -.1, 1.52, 0)); bag.add(box(1.3, .4, 1.1, mat('#3fae6a'), .15, 1.95, 0));
  const glowL = reg(new THREE.PointLight('#ffb24a', 0, 40, 1.4));

  // ---------- helpers ----------
  const KP = [[-9, -2], [-5.5, 1.5], [-2, -3.5], [2.5, .5], [5.5, -3], [9, 1]];
  function kidsWithShades(t, o = {}) {
    for (let i = 0; i < 6; i++) {
      const c = crowd[i], [x, z] = KP[i]; place(c, x, 0, z, 0); c.lookAt(o.lx ?? 0, 0, o.lz ?? 30);
      const k = o.k ? o.k(i) : 1;
      poseAvatar(c, { expr: k > .5 ? (i % 2 ? 'happy' : 'shock') : 'shock', armsOut: k > .5 && i % 2 ? .4 : .2, pitch: -.05 });
      setShade(shades[i], x, z - mix(.3, 2.2, eOut(k)), c.rotation.y, k, { aura: .5, pose: { expr: 'neutral', armsUp: k > .9 && i % 3 === 0 ? .5 + .2 * Math.sin(t * 6 + i) : 0 } });
    }
  }
  const RING = [[-7, 2.5], [-9.5, 6], [-6, 10], [7, 2.5], [9.5, 6.5], [6.5, 10.5], [-3.5, -1.5], [3.5, -2], [-11, 10], [11, 11]];
  function watchers(t, mode, o = {}) {
    RING.forEach(([x, z], j) => { const c = crowd[j]; if (o.skip && o.skip.includes(j)) return; place(c, x, 0, z, 0); c.lookAt(o.lx ?? 0, 0, o.lz ?? 6);
      const ph = t * 8 + j * 1.3;
      if (mode === 'cheer') poseAvatar(c, { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .2 });
      else if (mode === 'shock') poseAvatar(c, { expr: 'shock', armsOut: .35, pitch: -.05 });
      else poseAvatar(c, { expr: j % 2 ? 'happy' : 'smile', bob: Math.sin(t * 2 + j) * .03 });
      if (o.shades && j < 6) setShade(shades[j], x - .4, z - 1.8, c.rotation.y, 1, { pose: { expr: 'neutral', bob: Math.sin(t * 2 + j) * .04 } });
    });
  }
  const HZ = 6, SZ = HZ - 2.4; // hero spot, his shade's standing spot
  function heroAt(x, z, ry, pose, hat = 1) { place(hero, x, 0, z, ry); poseAvatar(hero, pose); partyHat.visible = hat > 0; heroBlob.visible = true; }
  let flick = 1;
  function post() { for (const l of lanterns) l.intensity *= flick; scene.userData.winMat.emissiveIntensity *= mix(.4, 1, flick); }
  function badge(a) {
    return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4));
      hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .83); hg.scale(z * s, z * s); hg.rotate(-.04);
      hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-250, -62, 500, 124, 30); hg.fill(); hg.stroke();
      hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('PART 2 SOON', 0, 6);
      hg.restore(); hg.textAlign = 'left'; };
  }

  // ---------- captions ----------
  const CAPS = [
    [0.05, 1.2, 'IN THIS TOWN,'], [1.2, 2.4, 'ON YOUR *10TH* BIRTHDAY...'], [2.4, 3.9, 'YOUR *SHADOW* WAKES UP.'],
    [3.95, 5.5, 'IT *STANDS UP*...'], [5.55, 7.2, 'AND BECOMES YOUR *BEST FRIEND*.'], [7.25, 8.8, 'IT CARRIES YOUR *BAG*.'], [8.85, 10.4, 'IT PLAYS *TAG* WITH YOU.'],
    [10.45, 12.0, 'TONIGHT WAS *MY* TURN.'], [12.05, 13.6, 'THE LANTERNS *FLICKERED*...'], [13.65, 15.2, 'MY SHADOW *STOOD UP*...'],
    [15.25, 16.8, 'BUT IT WASN\'T *ME*.'], [16.85, 18.4, 'IT WAS A *GIRL*...'], [18.45, 20.0, 'HOLDING A *LANTERN*.'],
    [20.05, 21.6, 'I WAVED. SHE *DIDN\'T*.'], [21.65, 23.2, 'I DANCED. SHE *FACEPALMED*.'],
    [23.25, 24.8, 'THEN SHE *POINTED*...'], [24.85, 26.4, 'AT THE OLD *CLOCK TOWER*.'], [26.45, 28.2, 'LOCKED FOR *100 YEARS*.'],
    [28.25, 29.8, 'SHE KNELT DOWN...'], [29.85, 31.6, 'AND WROTE TWO *WORDS*.'], [31.65, 33.4, '*FIND ME*.'],
    [33.45, 35.0, 'SO AT *MIDNIGHT*...'], [35.05, 36.6, 'WE SNUCK TO THE *TOWER*.'], [36.65, 38.2, 'THE LOCK *CLICKED*...'], [38.25, 39.8, 'THE DOOR *OPENED*...'],
    [39.85, 41.6, 'AND INSIDE WAS A *GIRL*...'], [41.65, 43.3, 'WITH *NO SHADOW*.'], [43.35, 45.0, 'SHE WHISPERED...'], [45.05, 47.0, '"HE TOOK *YOURS* TOO."'],
  ];
  const DURATION = 49.0;
  const SEGMENTS = [0, 3.95, 8.85, 13.65, 18.45, 23.25, 28.25, 33.45, 38.25, 43.35, 49.0];

  function frame(t) {
    for (const o of mine) o.visible = false;
    let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .55;
    flick = 1; setClock(9, 12);
    if (t < 2.4) { // A1: a kid's flat shadow opens glowing eyes and peels up behind him
      const k = mix(.14, 1, eIO(lin(0, 1.9, t))), c = crowd[0];
      place(c, 1.8, 0, 1.0, -.45); poseAvatar(c, { expr: 'shock', armsOut: .3 + .15 * k, pitch: -.08 });
      setShade(shades[0], -1.7, 1.4 - mix(.0, 1.6, k), .15, k, { aura: .5, pose: { armsUp: .35 * sm(.6, 1, k) } });
      cam(lerpV(V(.4, 2.4, 12.5), V(.2, 2.8, 11.0), eIO(lin(0, 2.4, t))), lerpV(V(-.1, 2.8, -.5), V(-.1, 3.7, -.5), k), 54);
      keyFrom(-3, 4, 7, 1.3, '#ffe1c0'); rim(V(0, 8, -20), V(0, 4, 0), 2.4, '#9f7bff');
      shk = .12 * Math.exp(-Math.max(0, t - .45) * 3) * (t > .45 ? 1 : 0); flash = 0;
    } else if (t < 3.95) { // A2: all over town, shadows stand up
      const lt = t - 2.4;
      kidsWithShades(t, { k: i => eOut(lin(i * .12, .55 + i * .12, lt)) });
      cam(V(0, 4.2 - lt * .3, 21 - lt * 1.4), V(0, 4.4, -3), 52);
      keyFrom(-5, 7, 8, 1.2, '#ffe1c0'); rim(V(0, 20, -40), V(0, 4, 0), 2.2, '#9f7bff');
    } else if (t < 5.55) { // B1: it stands up (stretches)
      const lt = t - 3.95, c = crowd[3];
      place(c, -1.6, 0, 1.4, .25); poseAvatar(c, { expr: lt > .7 ? 'happy' : 'shock', pitch: -.05, yaw: .5 });
      const yawn = sm(.15, .6, lt) * (1 - sm(1.1, 1.45, lt));
      setShade(shades[3], 1.4, -.8, -.2, 1, { eh: mix(1, .2, yawn), pose: { armsUp: .95 * yawn, bob: .15 * yawn, pitch: -.15 * yawn } });
      cam(V(-.6, 3.4, 11.5 - lt * .6), V(.3, 4.4, -.2), 48);
      keyFrom(-3, 5, 7, 1.3, '#ffe1c0'); rim(V(0, 10, -20), V(0, 4, 0), 2.0, '#9f7bff');
    } else if (t < 7.25) { // B2: best friend — high five
      const lt = t - 5.55, c = crowd[1]; const hit = 1.0;
      const k = sm(.25, hit, lt), after = lt > hit;
      place(c, -1.55, 0, 0, Math.PI / 2); poseAvatar(c, { expr: after ? 'laugh' : 'happy', bob: after ? Math.abs(Math.sin(t * 9)) * .1 : 0 });
      c.userData.armR.rotation.set(-mix(.3, 2.75, k), 0, 0);
      setShade(shades[1], 1.55, 0, -Math.PI / 2, 1, { eh: after ? .35 : 1, pose: {} });
      shades[1].userData.armL.rotation.set(-mix(.3, 2.75, k), 0, 0);
      cam(V(0, 4.6, 10.5 - lt * .4), V(0, 4.8, 0), 46);
      keyFrom(-3, 5, 7, 1.3, '#ffe1c0'); rim(V(0, 10, -20), V(0, 4, 0), 2.0, '#9f7bff');
      if (after) { sparks.visible = true; sparks.material.opacity = .35 * Math.max(0, 1 - (lt - hit) * 1.6);
        updParticles(sparks, s => { const e = eOut(lin(hit, hit + .6, lt)); const a = s[0] * 6.28, b = s[1] * 3.14, R = .2 + e * (1.5 + s[2] * 1.5); return [Math.cos(a) * Math.sin(b) * R, 6.0 + Math.cos(b) * R, Math.sin(a) * Math.sin(b) * R * .5]; }); }
      shk = after ? .1 * Math.exp(-(lt - hit) * 8) : 0;
    } else if (t < 8.85) { // B3: carries your bag — comedy tower of crates
      const lt = t - 7.25, x = mix(-5.5, 1.5, lt / 1.6);
      const c = crowd[2]; place(c, x + 2.2, 0, 0, Math.PI / 2); poseAvatar(c, { expr: 'smile', walk: t * 9, walkAmp: .5, pitch: -.1 });
      c.userData.armL.rotation.set(-.2, 0, -.5); c.userData.armR.rotation.set(-.2, 0, .5);
      const sh = shades[2]; setShade(sh, x - 1.2, -.3, Math.PI / 2, 1, { pose: { walk: t * 9 + 1, walkAmp: .55 } });
      sh.userData.armL.rotation.set(-2.9, 0, -.25); sh.userData.armR.rotation.set(-2.9, 0, .25);
      const wob = Math.sin(t * 7) * .06 + (lt > 1.0 ? Math.sin((lt - 1) * 14) * .12 * Math.exp(-(lt - 1) * 3) : 0);
      bag.visible = true; bag.position.set(x - 1.2, 6.25, -.3); bag.rotation.set(0, .3, wob);
      cam(V(x + .4, 4.8, 15.5), V(x + .4, 5.2, 0), 50);
      keyFrom(-3, 5, 7, 1.3, '#ffe1c0'); rim(V(0, 10, -20), V(0, 4, 0), 2.0, '#9f7bff');
    } else if (t < 10.45) { // B4: plays tag — chase around a lantern pole, high wide
      const lt = t - 8.85;
      for (let j = 0; j < 3; j++) { const c = crowd[4 + j]; const a = t * 1.9 + j * 2.1, R = 6.5;
        place(c, Math.cos(a) * R, 0, Math.sin(a) * R * .8, 0); c.lookAt(Math.cos(a + .3) * R, 0, Math.sin(a + .3) * R * .8);
        poseAvatar(c, { expr: 'laugh', walk: t * 15 + j, walkAmp: .9, bob: Math.abs(Math.sin(t * 15 + j)) * .2 });
        const b = a - .55, sh = shades[3 + j]; setShade(sh, Math.cos(b) * R, Math.sin(b) * R * .8, 0, 1, { pose: { walk: t * 15 + j + 1, walkAmp: .9, bob: Math.abs(Math.sin(t * 15 + j)) * .2 } });
        sh.lookAt(Math.cos(b + .3) * R, 0, Math.sin(b + .3) * R * .8); sh.userData.armR.rotation.set(-1.6, 0, 0); }
      cam(V(0, 13 - lt * .6, 17), V(0, 1.5, 0), 50);
      keyFrom(-5, 9, 6, 1.2, '#ffe1c0'); rim(V(0, 20, -30), V(0, 2, 0), 2.0, '#9f7bff');
    } else if (t < 12.05) { // C1: tonight was my turn (party hat)
      const lt = t - 10.45;
      heroAt(0, HZ, 0, { expr: lt > .5 ? 'happy' : 'smile', bob: Math.sin(t * 5) * .03, pitch: .05 });
      watchers(t, 'cheer', { lz: HZ, shades: true });
      cam(V(.4, 5.1, HZ + 8.6 - lt * .7), V(0, 4.85, HZ), 40);
      keyFrom(-3, 4, 6, 1.6, '#ffe6c8'); rim(V(0, 12, -14), V(0, 4.5, HZ), 2.4, '#9f7bff');
      sparks.visible = true; sparks.material.opacity = .55;
      updParticles(sparks, s => { const life = (t * .4 + s[3]) % 1; const a = s[0] * 6.28, R = 3 + s[1] * 9; return [Math.cos(a) * R, 11 - life * 11, HZ - 4 + Math.sin(a) * R * .5]; });
    } else if (t < 13.65) { // C2: the lanterns flickered; a flat dark shape slides under him
      const lt = t - 12.05;
      flick = .25 + .75 * (.5 + .5 * Math.sin(t * 37) * Math.sin(t * 11.3)) * (1 - sm(.2, .9, lt) * .55);
      heroAt(0, HZ, 0, { expr: 'worried', pitch: .25, armsOut: .15 }); heroBlob.visible = false;
      watchers(t, 'shock', { lz: HZ });
      setShade(girlShade, 0, HZ - .35, 0, 0, { eyesOn: 0, lamp: 0, s: 1.0 });
      cam(V(5.5, 2.3, HZ + 13), V(0, 2.6, HZ - 2.5), 46);
      keyFrom(-3, 5, 7, mix(1.3, .7, 1 - flick), '#ffe1c0'); rim(V(0, 10, -20), V(0, 4, HZ), 1.8, '#9f7bff');
    } else if (t < 15.25) { // C3: my shadow stood up (gold eyes, bun, skirt)
      const lt = t - 13.65, k = eIO(lin(.15, 1.4, lt));
      flick = .7 + .3 * Math.sin(t * 23);
      heroAt(0, HZ, 0, { expr: 'shock', armsOut: .3, pitch: -.05 }); heroBlob.visible = false;
      setShade(girlShade, -.3, HZ - mix(.35, 2.4, k), 0, k, { eyesOn: sm(0, .25, lt), lamp: 0, s: 1.0, aura: .5 });
      cam(lerpV(V(6.0, 2.4, HZ + 7.5), V(5.4, 2.6, HZ + 7.0), k), lerpV(V(-.6, 2.6, HZ - 2.5), V(-.5, 4.2, HZ - 1.4), k), 54);
      keyFrom(-3, 4, 7, 1.2, '#ffe1c0'); rim(V(0, 8, HZ - 20), V(0, 4, HZ), 2.4, '#b07bff');
      shk = .1 * sm(.2, .5, lt) * (1 - sm(1.2, 1.5, lt));
    } else if (t < 16.85) { // C4: it wasn't me — hero turns, lantern ignites
      const lt = t - 15.25, turn = eIO(lin(0, .55, lt)), lit = sm(.6, .75, lt);
      heroAt(0, HZ, Math.PI * turn, { expr: 'shock', armsOut: .35, pitch: -.12 }); heroBlob.visible = false;
      setShade(girlShade, 0, SZ, 0, 1, { lamp: lit, s: 1.0, aura: .36 });
      cam(V(9.5, 4.0, HZ - .8 + lt * .3), V(0, 4.4, HZ - 1.2), 46);
      keyFrom(-3, 5, 7, 1.0, '#ffe1c0'); rim(V(0, 8, -20), V(0, 4, HZ), 2.0, '#b07bff');
      flash = lt > .6 ? .18 * Math.exp(-(lt - .6) * 8) : 0;
    } else if (t < 18.45) { // D1: it was a girl — over-the-shoulder, bun silhouette, gold eyes blink
      const lt = t - 16.85, blink = lt > .9 && lt < 1.05 ? .1 : 1;
      heroAt(0, HZ, Math.PI, { expr: 'shock', pitch: -.1 }); hero.visible = false;
      setShade(girlShade, 0, SZ, .75 * sm(.1, .6, lt), 1, { s: 1.0, eh: blink, pose: { roll: -.12 * sm(.2, .7, lt) }, aura: .38 });
      cam(V(7.5 - lt * .5, 4.4, SZ + 7.5), V(0, 4.2, SZ), 46);
      keyFrom(-2, 3, 5, .9, '#ffe1c0'); rim(V(0, 8, -20), V(0, 4, HZ), 1.6, '#b07bff');
    } else if (t < 20.05) { // D2: holding a lantern — raises it; warm light on his face
      const lt = t - 18.45, up = eIO(lin(.1, .8, lt));
      heroAt(0, HZ, Math.PI, { expr: lt > .7 ? 'smile' : 'shock', pitch: .05 }); heroBlob.visible = false;
      setShade(girlShade, 0, SZ, 0, 1, { s: 1.0, lampI: 9, aura: .3 }); girlShade.userData.armL.rotation.set(-1.25 * up, 0, -.35 * up);
      cam(V(-7.5, 4.6, HZ + 2.2 - lt * .3), V(-.4, 4.4, HZ - 1.2), 42);
      keyFrom(-2, 3, 5, .5, '#ffe1c0'); rim(V(0, 8, -20), V(0, 4, HZ), 1.4, '#b07bff');
    } else if (t < 23.25) { // D3/D4: I waved, she didn't / I danced, she facepalmed
      const danced = t > 21.65, lt = danced ? t - 21.65 : t - 20.05;
      if (!danced) {
        heroAt(.2, HZ, Math.PI, { expr: lt > .9 ? 'worried' : 'happy', wave: t * 12, pitch: .02 });
        setShade(girlShade, 0, SZ, 0, 1, { s: 1.0, pose: { roll: lt > .9 ? .15 : 0 }, aura: .36 });
      } else {
        const ph = t * 11;
        heroAt(.2 + Math.sin(t * 5.5) * .4, HZ, Math.PI + Math.sin(t * 5.5) * .5, { expr: 'laugh', walk: ph, walkAmp: .8, armsUp: .7 + .25 * Math.sin(ph), bob: Math.abs(Math.sin(ph)) * .35 });
        const fp = sm(.45, .8, lt);
        setShade(girlShade, 0, SZ, 0, 1, { s: 1.0, eh: mix(1, .25, fp), pose: { pitch: .2 * fp, roll: -.05 * fp }, aura: .36 });
        girlShade.userData.armR.rotation.set(-2.4 * fp, 0, -.95 * fp);
      }
      cam(V(10.5, 4.6, (HZ + SZ) / 2 + .4), V(0, 4.3, (HZ + SZ) / 2), 44);
      keyFrom(-3, 5, 7, 1.2, '#ffe1c0'); rim(V(0, 8, -20), V(0, 4, HZ), 1.6, '#b07bff');
    } else if (t < 24.85) { // E1: then she pointed — at the tower
      const lt = t - 23.25, turn = eIO(lin(0, .5, lt)), pt = eOut(lin(.35, .85, lt));
      heroAt(2.3, HZ + .6, Math.PI - .3, { expr: 'worried', pitch: -.15 }); heroBlob.visible = false;
      setShade(girlShade, -.9, SZ, Math.PI * turn, 1, { s: 1.0, aura: .36 }); girlShade.userData.armR.rotation.set(-2.0 * pt, 0, -.1);
      cam(V(-2.5, 3.0, HZ + 9.5 - lt * .5), V(.2, 8.5, -44), 50);
      keyFrom(-3, 5, 7, 1.0, '#ffe1c0'); rim(V(0, 30, -50), V(0, 4, HZ), 1.8, '#b07bff');
    } else if (t < 26.45) { // E2: the old clock tower (low angle push)
      const lt = t - 24.85;
      setDoor(0, 0); setClock(9, 12);
      cam(V(-4.5 + lt * .5, 2.2, -12 - lt * 1.4), V(0, 21, -48), 54);
      keyFrom(-6, 8, 6, 1.2, '#cfd8ff'); rim(V(0, 60, 0), V(0, 20, -50), 1.2, '#b07bff');
    } else if (t < 28.25) { // E3: locked for 100 years — chains + padlock
      const lt = t - 26.45;
      setDoor(0, 0);
      cam(V(-1.6 + lt * .3, 3.6, -35.5 - lt * .6), V(0, 3.5, -44), 44);
      keyFrom(-4, 5, 6, 1.2, '#cfd8ff'); rim(V(10, 20, -30), V(0, 3, -44), 1.2, '#b07bff');
      motes.visible = true; motes.material.opacity = .25;
      updParticles(motes, s => { const a = s[0] * 6.28; return [Math.cos(a) * s[1] * 6, .5 + s[2] * 8 + Math.sin(t * .6 + s[3] * 6) * .3, -41 + Math.sin(a) * 2]; });
    } else if (t < 33.45) { // F: she kneels and writes FIND ME
      const lt = t - 28.25;
      const kneel = eIO(lin(0, .9, lt));
      const gx = .9, gz = 2.0;
      setShade(girlShade, gx, gz, Math.PI * .92, 1, { s: 1.0, aura: .3, y: -1.5 * kneel, pose: { pitch: .35 * kneel } });
      const u = girlShade.userData; u.legL.rotation.x = u.legR.rotation.x = 1.5 * kneel; girlShade.rotation.x = .3 * kneel;
      const wr = lin(1.6, 3.15, lt), n = Math.floor(wr * 7.99);
      u.armR.rotation.set(-mix(0, 1.15, kneel), 0, lt > 1.6 && lt < 3.2 ? .3 + .5 * Math.sin(lt * 9) : .2);
      setText(lt < 1.6 ? 0 : n, lt > 3.4 ? 1 + .6 * Math.exp(-(lt - 3.4) * 4) : 1);
      if (lt > 1.4 && lt < 3.25) { finger.visible = true; finger.material.opacity = .9; finger.position.set(TXP.x - 2.6 + 5.2 * wr, .3, TXP.z + Math.sin(lt * 17) * .25); }
      glowL.visible = true; glowL.position.set(TXP.x, 1.2, TXP.z); glowL.intensity = 8 * clamp(wr * 1.5);
      if (lt < 1.6) cam(V(9.0, 3.6, 6.5), V(.9, 2.2, 1.8), 46);
      else if (lt < 3.4) { const k = lin(1.6, 3.4, lt); cam(V(.9, 14 - k * .6, .6), V(.9, 0, -2.0), 48); }
      else { const k = eOut(lin(3.4, 5.2, lt)); cam(V(.9, mix(13.2, 11.5, k), .4), V(.9, 0, -2.1), 46); }
      keyFrom(-3, 6, 6, .9, '#ffe1c0'); rim(V(0, 10, -20), V(0, 2, 2), 1.4, '#b07bff');
      flash = lt > 3.4 ? .14 * Math.exp(-(lt - 3.4) * 7) : 0;
    } else if (t < 35.05) { // G1: so at midnight — clock strikes 12
      const lt = t - 33.45, strike = lt > .45;
      setClock(strike ? 12 : 11, strike ? 0 : 59);
      cam(V(4.5, 31.5, -21 - lt * 1.0), V(0, 35.2, -45), 34);
      keyFrom(2, -4, 6, 1.0, '#ffe7b0'); rim(V(0, 10, -10), V(0, 35, -45), 1.5, '#ffe7b0');
      flash = strike ? .2 * Math.exp(-(lt - .45) * 8) : 0; shk = strike ? .25 * Math.exp(-(lt - .45) * 5) : 0;
    } else if (t < 36.65) { // G2: we snuck to the tower (from behind, lantern lighting the way)
      const lt = t - 35.05, z = mix(-22, -30, lt / 1.6);
      setDoor(0, 0); setClock(12, 1);
      heroAt(1.1, z, Math.PI, { expr: 'determined', walk: t * 9, walkAmp: .45, pitch: .05 }, 0);
      setShade(girlShade, -1.4, z - .4, Math.PI, 1, { s: 1.0, aura: .3, lampI: 26, pose: { walk: t * 9 + 1, walkAmp: .45 } });
      girlShade.userData.armL.rotation.set(-.9, 0, 0);
      cam(V(2.2, 6.2, z + 14), V(0, 3.5, z - 9), 46);
      keyFrom(-3, 5, 7, .5, '#cfd8ff'); rim(V(0, 6, -40), V(0, 4, z), 1.6, '#b07bff');
    } else if (t < 38.25) { // G3: the lock clicked
      const lt = t - 36.65, un = lin(.45, 1.3, lt);
      setDoor(0, un);
      setShade(girlShade, -2.3, -40.8, Math.PI + .5, 1, { s: 1.0, aura: 0, lampI: 8 });
      girlShade.userData.armR.rotation.set(-1.45 * (1 - sm(.5, .9, lt)), 0, .35);
      girlShade.userData.armL.rotation.set(-.9, 0, 0);
      cam(V(2.4, 3.5, -38.2), V(-.3, 3.3, -43.6), 42);
      keyFrom(-3, 4, 6, .8, '#cfd8ff'); rim(V(0, 8, -30), V(0, 3, -44), 1.0, '#b07bff');
      shk = lt > .45 ? .08 * Math.exp(-(lt - .45) * 8) : 0;
    } else if (t < 39.85) { // G4: the door opened — gold light spills out
      const lt = t - 38.25, op = lin(.1, 1.5, lt);
      setDoor(op, 1);
      heroAt(2.5, -36.5, Math.PI, { expr: 'shock', armsOut: .25, pitch: .05 }, 0);
      setShade(girlShade, -2.5, -37.2, Math.PI, 1, { s: 1.0, aura: .15, lampI: 8 }); girlShade.userData.armL.rotation.set(-.5, 0, 0);
      glowL.visible = true; glowL.position.set(0, 4, -41.5); glowL.intensity = 25 * eIO(op);
      cam(V(0, 4.8, -25.5 + lt * .6), V(0, 4.0, -44), 44);
      keyFrom(-3, 5, 7, .6, '#cfd8ff'); rim(V(0, 4, -44), V(0, 4, -37), 1.6 * eIO(op), '#ffc070');
      shk = .05 * (1 - op);
    } else if (t < 41.65) { // H1: inside was a girl
      const lt = t - 39.85;
      setDoor(1, 1);
      place(girl, 0, 0, -43.35, 0); poseAvatar(girl, { expr: lt < .7 ? 'neutral' : 'worried', pitch: -.05 });
      girl.userData.armL.rotation.set(-.35, 0, 0);
      glowL.visible = true; glowL.position.set(0, 4.5, -38); glowL.intensity = 5;
      motes.visible = true; motes.material.opacity = .3; updParticles(motes, s => [ (s[0] - .5) * 4, .5 + s[1] * 7, -43.8 + s[2] * 1.5 ]);
      cam(V(.4, 4.6, -36.4 + lt * .9), V(0, 4.6, -43.5), 40);
      keyFrom(-2, 3, 6, .7, '#ffe1c0'); rim(V(0, 4, -45), V(0, 4.5, -43.3), 1.2, '#ffc070');
    } else if (t < 43.35) { // H2: with no shadow — the two silhouettes face each other
      const lt = t - 41.65;
      setDoor(1, 1);
      place(girl, 0, 0, -43.35, 0); poseAvatar(girl, { expr: 'worried', pitch: .05 }); girl.userData.armL.rotation.set(-.35, 0, 0);
      setShade(girlShade, 0, -38.6, Math.PI, 1, { s: 1.0, aura: .2, lampI: 8 }); girlShade.userData.armL.rotation.set(-.35, 0, 0);
      glowL.visible = true; glowL.position.set(0, 4.5, -40); glowL.intensity = 8;
      cam(V(10.5 - lt * .4, 3.2, -38.6), V(0, 3.4, -40.6), 46);
      keyFrom(-3, 5, 7, .6, '#cfd8ff'); rim(V(0, 4, -45), V(0, 4, -39), 1.4, '#ffc070');
    } else if (t < 46.0) { // H3: she whispered... he took yours too
      const lt = t - 43.35;
      setDoor(1, 1);
      place(girl, 0, 0, -43.35, 0); poseAvatar(girl, { expr: 'worried', pitch: lt > 1.7 ? .25 : .08 });
      girl.userData.armL.rotation.set(-.35, 0, 0);
      if (lt > 1.7) girl.userData.armR.rotation.set(-.9, 0, -.15);
      glowL.visible = true; glowL.position.set(0, 4.5, -38); glowL.intensity = 4;
      motes.visible = true; motes.material.opacity = .25; updParticles(motes, s => [(s[0] - .5) * 4, .5 + s[1] * 7, -43.8 + s[2] * 1.5]);
      cam(V(.3, 5.0, -38.6 + lt * .25), V(0, 5.0, -43.4), 36);
      keyFrom(-2, 3, 6, .7, '#ffe1c0'); rim(V(0, 4, -45), V(0, 4.5, -43.3), 1.0, '#ffc070');
    } else if (t < 47.05) { // H4: hero looks down — no shadow at his feet
      const lt = t - 46.0;
      heroAt(0, -37.5, Math.PI, { expr: 'shock', pitch: .45 * sm(0, .4, lt), armsOut: .3 }, 0); heroBlob.visible = false;
      glowL.visible = true; glowL.position.set(0, 4.5, -43); glowL.intensity = 10;
      cam(V(.2, 5.3, -42.0), V(0, 3.4, -37.5), 52);
      keyFrom(0, 2, 6, .5, '#ffc070'); rim(V(0, 8, -30), V(0, 4, -37.5), 1.6, '#b07bff');
    } else { // I: the Shadow Keeper rises behind the clock tower
      const lt = t - 47.05, up = eOut(lin(0, 1.2, lt));
      env = .35; setDoor(1, 1); setClock(12, 1);
      setShade(keeper, 15, -60, -.45, 1, { y: mix(0, 12, up), s: 6, sy: 1.12, aura: .45, eyesOn: sm(.5, .8, lt), eyeGlow: .3,
        pose: { pitch: .15 } });
      const ku = keeper.userData; ku.armR.rotation.set(-2.5, 0, -.5); ku.armL.rotation.set(-.3, 0, .2);
      halo.visible = true; halo.position.set(8, 46, -90); halo.material.opacity = .45 * up; halo.scale.setScalar(140);
      smoke.visible = true; updParticles(smoke, s => { const a = s[0] * 6.28; return [15 + Math.cos(a) * s[1] * 11, mix(0, 12, up) + s[2] * 16 - ((t * .4 + s[3]) % 1) * 4, -60 + Math.sin(a) * s[1] * 4]; });
      cam(V(-5.5, 2.6, 4 - lt * .8), V(6, 35, -50), 52);
      keyFrom(-6, 8, 6, 1.0, '#cfd8ff'); rim(V(0, 60, -100), V(0, 30, -50), 2.0, '#b07bff');
      shk = .08 * (1 - up);
      extra = badge(lin(.35, .75, lt));
      fade = lin(48.7, 49.0, t) * .6;
    }
    return { flash, fade, extra, env, shk, bloomS, post };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
