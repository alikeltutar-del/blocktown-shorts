// Story: In This Town, Snowmen Come Alive Until Sunrise (standalone)
// Snow town, first snow, every snowman comes alive but melts at sunrise.
// Hero (girl, blue jacket, red scarf) keeps her little snowman Button alive by chasing the clock tower's shadow all day.
import { drawFace } from '../../engine/lib.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV, rng,
    scene, skyM, hemi, renderer, sunGlow, moon, moonCore, lanterns, ground, plaza, fx, gold, sparks, crowd, makeAvatar, poseAvatar, blob, particles, updParticles, crowdRing } = E;

  // ---------- snow town look (persistent changes, this story only) ----------
  ground.material.color.set('#d9e3f0'); plaza.visible = false;
  scene.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.color) return;
    const m = o.material; const hex = m.color.getHexString();
    if (m.flatShading && ['5a2d2a', '3a3f55', '4d3326', '2f4040'].includes(hex)) m.color.set('#eef3fb');      // roofs + tower roof -> snow
    if (m.flatShading && hex === '2c3d4e') m.color.set('#aebdd2');                                        // mountains -> snowy
  });

  // ---------- materials ----------
  const snowM = new THREE.MeshStandardMaterial({ color: '#eef3fc', roughness: .9, emissive: '#7f97c0', emissiveIntensity: .08 });
  const coalM = mat('#141414', { roughness: .6 }), carrotM = mat('#ff7a1a', { roughness: .55 }), stickM = mat('#5a3a22', { roughness: 1 });
  const rb = (w, h, d, r, m = snowM) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
  const faceCache = {};
  const faceTex = (e, look) => { const k = e + (look ? look.map(v => v.toFixed(1)).join() : ''); return faceCache[k] || (faceCache[k] = drawFace('pebble', e, { look })); };
  const glowTex = drawFace('pebbleGlow', 'neutral');

  // ---------- snowman builder ----------
  const mine = []; // all my objects (hidden every frame)
  function makeSnowman(o) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const b1 = rb(3.0, 2.4, 2.8, .6); b1.position.y = 1.2; body.add(b1);
    const mid = new THREE.Group(); mid.position.y = 2.4; body.add(mid);
    const b2 = rb(2.3, 1.9, 2.1, .45); b2.position.y = .95; mid.add(b2);
    for (let i = 0; i < 3; i++) mid.add(box(.26, .26, .14, coalM, 0, .4 + i * .48, 1.05));
    const head = new THREE.Group(); head.position.set(0, 1.85, 0); mid.add(head);
    head.add((() => { const m = rb(1.8, 1.6, 1.7, .4); m.position.y = .8; return m; })());
    const fm = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .6 });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), fm); face.position.set(0, .86, .86); head.add(face);
    const gm = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.2, 2.0, 2.8) });
    const gface = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), gm); gface.position.set(0, .86, .87); head.add(gface);
    const coal = new THREE.Group(); for (const s of [-1, 1]) coal.add(box(.24, .24, .12, coalM, s * .4, .98, .87)); head.add(coal);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(.17, .85, 5), carrotM); nose.rotation.x = Math.PI / 2; nose.position.set(0, .7, .86 + .42); head.add(nose);
    const mkArm = s => { const p = new THREE.Group(); p.position.set(s * 1.05, 1.3, 0); mid.add(p);
      p.add(box(.14, 1.9, .14, stickM, 0, -.95, 0));
      const f1 = box(.1, .55, .1, stickM, s * .14, -1.75, 0); f1.rotation.z = s * .6; p.add(f1);
      const f2 = box(.1, .45, .1, stickM, -s * .12, -1.82, 0); f2.rotation.z = -s * .5; p.add(f2); return p; };
    const armL = mkArm(-1), armR = mkArm(1);
    if (o.scarf) { const sc = mat(o.scarf, { roughness: .8 }); mid.add(box(2.05, .42, 1.95, sc, 0, 1.92, 0));
      const tail = box(.46, 1.15, .14, sc, .55, 1.35, 1.1); tail.rotation.z = .12; mid.add(tail);
      if (o.stripe) { const st = mat(o.stripe); mid.add(box(.47, .14, .16, st, .58, 1.2, 1.1)); mid.add(box(.47, .14, .16, st, .6, .95, 1.1)); } }
    const hat = new THREE.Group(); head.add(hat);
    if (o.hat === 'top') { const bk = mat('#1b1b22', { roughness: .5 }); hat.add(box(2.0, .14, 1.9, bk, 0, 1.62, 0)); hat.add(box(1.3, 1.25, 1.25, bk, 0, 2.3, 0)); hat.add(box(1.33, .22, 1.28, mat('#2fa05a'), 0, 1.82, 0)); }
    if (o.hat === 'crown') { const gd = new THREE.MeshStandardMaterial({ color: '#ffcc33', metalness: .6, roughness: .35, emissive: '#7a5200', emissiveIntensity: .3 });
      hat.add(box(1.7, .5, .14, gd, 0, 1.8, .72)); hat.add(box(1.7, .5, .14, gd, 0, 1.8, -.72)); hat.add(box(.14, .5, 1.5, gd, .8, 1.8, 0)); hat.add(box(.14, .5, 1.5, gd, -.8, 1.8, 0));
      for (const x of [-.7, 0, .7]) { const sp = box(.26, .42, .14, gd, x, 2.25, .72); sp.rotation.z = Math.PI / 4; hat.add(sp); const sb = sp.clone(); sb.position.z = -.72; hat.add(sb); }
      hat.add(box(.3, .3, .1, mat('#e0263c', { emissive: '#e0263c', emissiveIntensity: .6 }), 0, 1.8, .8)); }
    if (o.hat === 'helmet') { const mt = new THREE.MeshStandardMaterial({ color: '#9aa6b8', metalness: .7, roughness: .3 });
      hat.add(box(2.0, .95, 1.9, mt, 0, 1.6, -.02)); hat.add(box(2.06, .18, .2, mt, 0, 1.18, .9)); hat.add(box(.28, 1.0, 1.4, mat('#d22b3a'), 0, 2.45, -.1)); }
    if (o.hat === 'beanie') { const bn = mat(o.beanie || '#e0a62a'); hat.add(box(1.86, .55, 1.76, bn, 0, 1.62, 0)); hat.add(box(.4, .35, .4, mat('#ffffff'), 0, 2.05, 0)); }
    const shades = new THREE.Group(); { const bk = mat('#0c0c10', { roughness: .2, metalness: .4 });
      shades.add(box(.6, .36, .08, bk, -.38, .97, .93)); shades.add(box(.6, .36, .08, bk, .38, .97, .93)); shades.add(box(1.55, .08, .08, bk, 0, 1.12, .93)); }
    shades.visible = false; head.add(shades);
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(2.4, 28), new THREE.MeshStandardMaterial({ color: '#9fc6e8', roughness: .15, metalness: .2, transparent: true, opacity: .8 }));
    puddle.rotation.x = -Math.PI / 2; puddle.position.y = .06; root.add(puddle);
    root.scale.setScalar(o.s);
    root.userData = { baseScale: o.s, body, mid, head, face, fm, gface, gm, coal, nose, armL, armR, hat, shades, puddle };
    blob(root, 4.2); scene.add(root); mine.push(root); return root;
  }
  function poseSnow(sn, p = {}) {
    const u = sn.userData, m = p.melt || 0;
    u.body.scale.set(1 + .5 * m, Math.max(.06, 1 - .9 * m), 1 + .5 * m);
    u.body.position.y = p.bob || 0; u.body.rotation.set(p.lean || 0, p.twist || 0, p.tilt || 0);
    u.armL.rotation.set(p.aLx || 0, 0, -(p.aL ?? 1.9)); u.armR.rotation.set(p.aRx || 0, 0, (p.aR ?? 1.9));
    u.head.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0);
    const ho = p.headOff || [0, 0, 0]; u.head.position.set(ho[0], 1.85 + ho[1], ho[2]);
    const f = p.face || 'coal';
    u.coal.visible = f === 'coal'; u.gface.visible = f === 'glow'; u.face.visible = f !== 'coal' && f !== 'glow';
    if (f === 'glow') { const g = p.glow ?? 1; u.gm.color.setRGB(.9 * g, 1.6 * g, 2.4 * g); }
    else if (u.face.visible) { const tx = faceTex(f, p.look); if (u.fm.map !== tx) { u.fm.map = tx; u.fm.needsUpdate = true; } }
    const gone = m > .8; u.nose.visible = (p.nose ?? true) && !gone; u.shades.visible = !!p.shades; u.hat.visible = (p.hat ?? true) && !gone;
    if (gone) { u.armL.visible = u.armR.visible = u.face.visible = u.gface.visible = u.coal.visible = false; } else { u.armL.visible = u.armR.visible = true; }
    u.puddle.visible = m > .02; u.body.visible = m < .93; u.puddle.scale.setScalar(.3 + m * 1.1);
  }

  const king = makeSnowman({ s: 5, hat: 'crown', scarf: '#2f5fd0', stripe: '#ffffff' });
  const knight = makeSnowman({ s: 4.3, hat: 'helmet', scarf: '#8a2be2' });
  const tophat = makeSnowman({ s: 4.0, hat: 'top', scarf: '#2fa05a', stripe: '#ffd83a' });
  const button = makeSnowman({ s: .58, scarf: '#d8283a', stripe: '#ffffff' });
  const giants = [king, knight, tophat];

  // hero (girl, narrator)
  const hero = makeAvatar({ seed: 12, skin: '#c98b5e', hair: 'pigtails', hairColor: '#24160f', iris: '#3f8a4a',
    shirt: { style: 'jacket', base: '#3a7be0', inner: '#f4f1ea', trim: '#1f4a99', emblem: '#ffffff' }, sleeve: '#3a7be0', pants: '#2d2a3a', shoes: '#f2f2f2' });
  { const sc = mat('#d8283a', { roughness: .8 }); const t = hero.userData.torso; t.add(box(2.2, .44, 1.22, sc, 0, .96, 0)); const tl = box(.5, 1.25, .16, sc, .55, .2, .62); tl.rotation.z = .1; t.add(tl);
    t.add(box(.52, .14, .18, mat('#ffffff'), .57, -.05, .63)); }
  blob(hero, 3.2); scene.add(hero); mine.push(hero);

  // sled
  const sled = new THREE.Group(); { const wd = mat('#a0522d', { roughness: .8 }), mt = mat('#c8ccd4', { metalness: .6, roughness: .3 });
    for (let i = 0; i < 4; i++) sled.add(box(1.7, .16, .62, wd, 0, .62, -1.1 + i * .72));
    for (const s of [-1, 1]) { sled.add(box(.12, .12, 3.2, mt, s * .72, .08, 0)); const c = box(.12, .55, .12, mt, s * .72, .3, 1.62); c.rotation.x = -.5; sled.add(c);
      for (const z of [-.9, .9]) sled.add(box(.1, .5, .1, mt, s * .72, .35, z)); } }
  blob(sled, 3); scene.add(sled); mine.push(sled);
  const rope = box(.07, .07, 1, mat('#e8d29a')); scene.add(rope); mine.push(rope);
  function setRope(a, b) { rope.visible = true; const d = b.clone().sub(a); rope.position.copy(a).add(b).multiplyScalar(.5); rope.scale.set(1, 1, d.length()); rope.lookAt(b); }

  // tower shadow (fake, on the snow)
  const TW = V(0, 0, -50);
  const shadowG = new THREE.Group(); shadowG.position.set(0, .08, -50); scene.add(shadowG); mine.push(shadowG);
  const shM = new THREE.MeshBasicMaterial({ color: '#16264a', transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, fog: false });
  { const sh = new THREE.Shape(); const P = [[-6.2, 0], [6.2, 0], [6.2, .74], [6.9, .76], [6.9, .78], [5.1, .8], [5.1, .86], [0, 1], [-5.1, .86], [-5.1, .8], [-6.9, .78], [-6.9, .76], [-6.2, .74]];
    sh.moveTo(...P[0]); P.slice(1).forEach(p => sh.lineTo(...p)); var shP = new THREE.Mesh(new THREE.ShapeGeometry(sh), shM); shP.rotation.x = Math.PI / 2; shadowG.add(shP); }
  function setShadow(th, L, op = .5) { shadowG.visible = true; shadowG.rotation.y = th; shP.scale.set(1, L, 1); shM.opacity = op; }
  const TH = h => -0.42 + (h - 7) / 11 * 0.84;
  const LEN = h => 24 + 44 * Math.pow(Math.abs(h - 12.5) / 5.5, 1.3);
  const along = (th, d, lat, y = 0) => V(TW.x + Math.sin(th) * d + Math.cos(th) * lat, y, TW.z + Math.cos(th) * d - Math.sin(th) * lat);
  const H0 = 7.1, th0 = TH(H0);

  // particles
  const flakes = particles(700, new THREE.Color(1.15, 1.25, 1.45), .3, true, .9); mine.push(flakes);
  const puff = particles(260, '#f4f8ff', 1.3, false, .9); mine.push(puff);
  const drips = particles(80, new THREE.Color(.8, 1.2, 1.7), .22, true, .9); mine.push(drips);
  function snowfall(t, c, k = 1) { flakes.visible = k > 0; flakes.material.opacity = .9 * k;
    updParticles(flakes, s => { const fall = (t * (1.6 + s[2] * 1.4) + s[3] * 40) % 40; return [c.x + (s[0] - .5) * 50 + Math.sin(t * .8 + s[1] * 20) * 1.2, c.y + 22 - fall, c.z + (s[1] - .5) * 50]; }); }
  function puffAt(p, e, R = 4, Hh = 3) { puff.visible = e < 1; puff.material.opacity = .9 * (1 - e);
    updParticles(puff, s => { const a = s[0] * 6.28, r = R * (.2 + s[1]) * eOut(e); return [p.x + Math.cos(a) * r, p.y + s[2] * Hh * eOut(e) - e * e * 2, p.z + Math.sin(a) * r]; }); }
  function dripAt(t, c, w, h, k = 1) { drips.visible = k > 0; drips.material.opacity = .9 * k;
    updParticles(drips, s => { const life = (t * (1.2 + s[2]) + s[3]) % 1; return [c.x + (s[0] - .5) * w, c.y + h * (1 - life * life), c.z + (s[1] - .5) * w * .8]; }); }
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), snowM); ball.material = snowM; scene.add(ball); mine.push(ball);
  const mound = rb(3.6, 2.2, 3.4, .9); scene.add(mound); mine.push(mound);
  const carrot = new THREE.Mesh(new THREE.ConeGeometry(.17, .85, 5), carrotM); scene.add(carrot); mine.push(carrot);

  // sky blends handled after setEnv
  let dayK = 0, nightK = 0, sunOp = 1;
  const C = x => new THREE.Color(x);
  const DAY = { top: C('#3d7ad0'), mid: C('#8dbcec'), bot: C('#e4eefa'), fog: C('#cfdcec'), hs: C('#dfeaff'), hg: C('#8a8f9a') };
  const NIGHT = { top: C('#0b1230'), mid: C('#1f2d5a'), bot: C('#3c4a78'), fog: C('#1b2440'), hs: C('#6f86c9'), hg: C('#2a2420') };
  const blendTo = (P, k, hi, fd, exp, stars, win, lan, moonO) => {
    const u = skyM.uniforms; u.top.value.lerp(P.top, k); u.mid.value.lerp(P.mid, k); u.bot.value.lerp(P.bot, k); u.stars.value = mix(u.stars.value, stars, k);
    scene.fog.color.lerp(P.fog, k); scene.fog.density = mix(scene.fog.density, fd, k); hemi.color.lerp(P.hs, k); hemi.groundColor.lerp(P.hg, k); hemi.intensity = mix(hemi.intensity, hi, k);
    renderer.toneMappingExposure = mix(renderer.toneMappingExposure, exp, k); scene.userData.winMat.emissiveIntensity = mix(scene.userData.winMat.emissiveIntensity, win, k);
    for (const l of lanterns) l.intensity = mix(l.intensity, lan, k);
    moon.material.opacity = moonCore.material.opacity = mix(moon.material.opacity, moonO, k); };
  function post() {
    sunGlow.material.opacity *= sunOp;
    if (dayK > 0) { blendTo(DAY, dayK, 1.25, .0016, .95, 0, .2, 0, 0); sunGlow.material.opacity = mix(sunGlow.material.opacity, .55, dayK); }
    if (nightK > 0) { blendTo(NIGHT, nightK, .8, .0042, .92, 1, 2.2, 60, 1); sunGlow.material.opacity *= 1 - nightK; }
  }

  // ---------- captions ----------
  const CAPS = [
    [0.05, 1.15, 'IN THIS TOWN,'], [1.15, 2.3, 'ON THE *FIRST SNOW*...'], [2.3, 3.9, 'EVERY *SNOWMAN* COMES ALIVE.'],
    [3.95, 5.6, 'BUT ONLY UNTIL *SUNRISE*.'], [5.65, 7.4, 'KIDS BUILT *GIANTS*.'],
    [7.45, 9.0, 'I BUILT MINE *LAST*.'], [9.05, 10.6, 'HE WOKE UP...'], [10.65, 12.0, 'AND HIS HEAD *FELL OFF*.'], [12.05, 13.4, 'I NAMED HIM *BUTTON*.'],
    [13.45, 15.2, 'WE HAD THE *BEST* NIGHT.'], [15.25, 17.0, '*SNOWBALL WAR!*'], [17.05, 18.3, 'BUTTON HIT THE *KING*...'], [18.35, 19.4, 'RIGHT IN THE *NOSE*.'],
    [19.45, 21.2, 'THEN THE SKY TURNED *ORANGE*.'], [21.25, 23.0, 'THE GIANTS STARTED TO *MELT*.'], [23.05, 24.6, 'BUTTON LOOKED AT ME...'], [24.65, 25.9, '*SCARED*.'],
    [25.95, 27.4, 'THEN I SAW IT.'], [27.45, 29.4, 'THE CLOCK TOWER\'S *SHADOW*.'], [29.45, 31.0, '*RUN!*'], [31.05, 32.6, '*SHADE!*'],
    [32.65, 34.4, 'BUT THE SUN *MOVES*...'], [34.45, 37.6, 'SO ALL DAY... WE *MOVED* WITH IT.'],
    [37.65, 39.4, 'BY NIGHT...'], [39.45, 41.2, 'HE WAS *STILL HERE*.'], [41.25, 43.6, 'THE ONLY SNOWMAN WHO SAW *TWO NIGHTS*.'],
    [43.65, 45.6, 'NOW EVERY MORNING...'], [45.65, 48.6, 'WE *RUN.*'],
  ];
  const DURATION = 48.6;
  const SEGMENTS = [0, 3.8, 7.4, 13.4, 15.2, 19.4, 23.0, 25.9, 29.4, 32.6, 37.6, 41.2, 43.6, 48.6];

  const KING = V(0, 0, -20);
  const hide = () => { for (const o of mine) o.visible = false; ball.scale.setScalar(1); mound.scale.setScalar(1); };
  // hero + sled travelling in direction (mx,mz), hero at p
  function haul(p, ry, t, speed, opts = {}) {
    place(hero, p.x, 0, p.z, ry); poseAvatar(hero, { walk: t * speed, walkAmp: opts.amp ?? 1.0, expr: opts.expr || 'determined', bob: Math.abs(Math.sin(t * speed)) * .12, pitch: opts.pitch ?? .1 });
    hero.userData.armR.rotation.set(.55, 0, .15);
    const back = V(-Math.sin(ry), 0, -Math.cos(ry)); const sp = p.clone().add(back.clone().multiplyScalar(opts.gap ?? 3.6));
    place(sled, sp.x, 0, sp.z, ry); sled.rotation.z = Math.sin(t * speed * .5) * .03;
    const hand = p.clone().add(V(Math.cos(ry) * 1.55 + back.x * .7, 2.2, -Math.sin(ry) * 1.55 + back.z * .7));
    setRope(hand, sp.clone().add(V(-back.x * 1.65, .45, -back.z * 1.65)));
    place(button, sp.x, .7, sp.z, ry + (opts.bry || 0));
    return sp;
  }

  function frame(t) {
    hide(); dayK = 0; nightK = 0; sunOp = 1;
    let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .7;
    if (t < 3.8) { // A: hook — giant snowman eyes light up
      const flare = t > .35 ? Math.exp(-(t - .35) * 4) : 0;
      place(king, KING.x, 0, KING.z, 0);
      const up = sm(1.5, 3.3, t);
      poseSnow(king, { face: 'glow', glow: .75 + .25 * sm(0, .35, t) + 1.0 * flare, aL: mix(1.1, 2.7, up), aR: mix(1.1, 2.7, up), pitch: mix(.12, -.05, up), bob: -.3 * flare });
      place(knight, -19, 0, -10, .5); poseSnow(knight, { face: 'glow', glow: .6 * sm(1.2, 2.0, t), aL: 1.3, aR: 1.3 });
      place(tophat, 19, 0, -10, -.5); poseSnow(tophat, { face: 'glow', glow: .6 * sm(1.6, 2.4, t), aL: 1.3, aR: 1.3 });
      crowdRing(t, t > 1.6 ? 'cheer' : 'shock', { cz: 3, R: 14, lx: 0, lz: -20 });
      const k = eIO(lin(.9, 3.7, t));
      cam(lerpV(V(6, 23.5, 9 + t * .5), V(9, 3.2, 31), k), lerpV(V(0, 26.5, -18), V(0, 16, -16), k), mix(44, 58, k), mix(.03, 0, k));
      shk = .5 * flare;
      keyFrom(-8, 6, 10, .9, '#cfe0ff'); rim(V(0, 40, -80), V(0, 20, -20), 2.2, '#8fb8ff');
      fx.position.set(0, 25.5, -8); fx.color.set('#8fdcff'); fx.intensity = 6 + 22 * flare;
      snowfall(t, mix(1, 0, k) > .5 ? V(2, 12, -2) : V(5, 0, 18));
      flash = .1 * flare;
    } else if (t < 7.4) {
      if (t < 5.6) { // B1: until sunrise — clock tower over the king's shoulder
        const lt = t - 3.8;
        place(king, KING.x, 0, KING.z, 0); poseSnow(king, { face: 'glow', glow: .8, aL: 1.6, aR: 1.6, yaw: -.1, pitch: -.35 });
        cam(V(14 - lt * .6, 28.5, -4 + lt * .4), V(0, 35, -46), 40);
        keyFrom(-4, 6, 6, 1.0, '#cfe0ff'); rim(V(0, 60, -120), V(0, 30, -30), 2.4, '#9fc0ff');
        snowfall(t, V(4, 18, -14));
      } else { // B2: kids built giants
        const lt = t - 5.6;
        place(king, KING.x, 0, KING.z, 0); poseSnow(king, { face: 'glow', glow: .9, aL: 2.7 + Math.sin(t * 5) * .15, aR: 2.7 - Math.sin(t * 5) * .15, bob: Math.abs(Math.sin(t * 4)) * .12 });
        place(knight, -19, 0, -10, .5); poseSnow(knight, { face: 'glow', glow: .9, aL: 1.4, aR: 2.9, aRx: -.4, pitch: -.1 });
        place(tophat, 19, 0, -10, -.5); poseSnow(tophat, { face: 'glow', glow: .9, aL: 2.4 + Math.sin(t * 8) * .3, aR: 1.5, roll: Math.sin(t * 3) * .1 });
        crowdRing(t, 'cheer', { cz: 6, R: 13, lx: 0, lz: 30 });
        cam(V(1.5 - lt, 2.6, 31), V(0, 14.5, -12), 64);
        keyFrom(-6, 8, 8, 1.3, '#d6e4ff'); rim(V(0, 50, -90), V(0, 15, -15), 2.6, '#8fb8ff');
        snowfall(t, V(0, 0, 18));
      }
    } else if (t < 13.4) { // C: Button
      place(king, KING.x, 0, KING.z, 0); poseSnow(king, { face: 'glow', glow: .8, aL: 1.6, aR: 1.6 });
      place(tophat, 19, 0, -10, -.5); poseSnow(tophat, { face: 'glow', glow: .8 });
      place(knight, -19, 0, -10, .5); poseSnow(knight, { face: 'glow', glow: .8 });
      const BP = V(-1.2, 0, 10);
      place(button, BP.x, 0, BP.z, .25);
      place(hero, 2.2, 0, 9.6, -1.05);
      snowfall(t, V(0, 0, 14));
      if (t < 9.0) { // C1
        const lt = t - 7.45;
        poseSnow(button, { face: 'coal', aL: 1.25, aR: 1.25, nose: lt > .7 });
        if (lt > .55 && lt < .75) { carrot.visible = true; place(carrot, BP.x + .25, mix(5.5, 2.75, eIn(lin(.55, .7, lt))), BP.z + 1.0); carrot.rotation.set(Math.PI / 2 - .4, 0, 0); carrot.scale.setScalar(.58); }
        poseAvatar(hero, { expr: 'determined', pitch: .25, yaw: -.15 });
        hero.userData.armR.rotation.set(-1.25 + Math.sin(t * 14) * .15, 0, .2); hero.userData.armL.rotation.set(-1.1 + Math.sin(t * 14 + 2) * .15, 0, -.25);
        cam(V(.4, 3.7, 17.2 - lt * .6), V(.4, 2.7, 9.8), 44);
        keyFrom(-5, 5, 6, 1.5, '#ffe6cc'); rim(V(0, 15, -10), V(0, 2, 10), 2.4, '#9fc0ff');
      } else if (t < 10.6) { // C2 wake
        const lt = t - 9.05, w = lt > .4;
        const pop = w ? eBack(lin(.4, .65, lt)) : 1;
        poseSnow(button, { face: w ? 'shock' : 'coal', look: w ? [mix(-.7, .7, sm(.8, 1.4, lt)), 0] : undefined, aL: w ? 1.9 : 1.25, aR: w ? 1.9 : 1.25, bob: w ? (1 - pop) * .5 : 0 });
        button.scale.setScalar(.58 * (w ? mix(1.15, 1, lin(.4, .7, lt)) : 1));
        poseAvatar(hero, { expr: w ? 'shock' : 'determined' });
        cam(V(-.6, 2.95, 14.6 - lt * .5), V(-1.2, 2.75, 10), 32);
        keyFrom(-3, 3, 5, 1.5, '#ffe6cc'); rim(V(4, 10, 2), V(-1.2, 3, 10), 2.4, '#9fc0ff');
        sparks.visible = w; sparks.material.opacity = .7 * (1 - lin(.4, 1.5, lt));
        updParticles(sparks, s => { const e = eOut((lt - .4) * 1.2), a = s[0] * 6.28, R = .4 + s[1] * 2.6 * e; return [BP.x + Math.cos(a) * R, 1.2 + s[2] * 2.6 * e, BP.z + Math.sin(a) * R * .6]; });
        gold.position.set(BP.x, 3, BP.z + 2); gold.intensity = w ? 25 * (1 - lin(.4, 1.4, lt)) : 0;
        flash = w ? .18 * Math.exp(-(lt - .4) * 9) : 0;
      } else if (t < 12.0) { // C3 head falls off
        const lt = t - 10.65; const turn = sm(0, .25, lt);
        const fall = clamp((lt - .3) / .45), roll = clamp((lt - .75) / .5);
        const hx = 1.2 * eIn(fall) + 1.4 * eOut(roll), hy = -3.3 * eIn(fall) + (roll > 0 ? Math.sin(roll * Math.PI) * .35 : 0);
        poseSnow(button, { face: lt > .3 ? 'shock' : 'happy', yaw: .5 * turn, headOff: [hx, hy, .2 * fall], roll: -(fall * 1.2 + roll * 3), aL: 1.9 + Math.sin(lt * 30) * .5 * (lt > .5), aR: 1.9 - Math.sin(lt * 30) * .5 * (lt > .5) });
        poseAvatar(hero, { expr: lt > .45 ? 'shock' : 'smile', armsOut: lt > .45 ? .6 : 0 });
        cam(V(.6, 3.3, 18.2), V(.4, 2.2, 9.8), 42);
        keyFrom(-5, 5, 6, 1.5, '#ffe6cc'); rim(V(0, 15, -10), V(0, 2, 10), 2.4, '#9fc0ff');
        shk = lt > .72 && lt < .9 ? .08 : 0;
      } else { // C4 named him Button
        const lt = t - 12.05;
        poseSnow(button, { face: lt > 1.0 ? 'wink' : 'happy', roll: .14, yaw: .15, aL: 1.7, aR: 2.6 + Math.sin(t * 14) * .35, bob: Math.abs(Math.sin(t * 7)) * .15 });
        poseAvatar(hero, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(t * 9)) * .08, yaw: -.1 });
        cam(V(.2, 3.4, 16.4 - lt * .5), V(.2, 2.7, 9.8), 40);
        keyFrom(-5, 5, 6, 1.6, '#ffe6cc'); rim(V(0, 15, -10), V(0, 2, 10), 2.4, '#9fc0ff');
      }
    } else if (t < 19.4) { // D: best night
      place(king, KING.x, 0, KING.z, 0); place(knight, -19, 0, -10, .5); place(tophat, 19, 0, -10, -.5);
      if (t < 15.2) { // D1 Button rides on hero's head
        const lt = t - 13.45, spin = Math.sin(t * 3) * .35;
        place(hero, 0, 0, 6, spin); poseAvatar(hero, { expr: 'laugh', armsUp: .85, bob: Math.abs(Math.sin(t * 8)) * .18 });
        const by = 5.55 + Math.abs(Math.sin(t * 8)) * .18 * 1.2;
        place(button, Math.sin(spin) * -.1, by, 6, spin); poseSnow(button, { face: 'happy', aL: 2.8, aR: 2.8 + Math.sin(t * 16) * .2 });
        poseSnow(king, { face: 'glow', glow: .8, aL: 2.4, aR: 1.4, bob: Math.abs(Math.sin(t * 4)) * .15 });
        poseSnow(knight, { face: 'glow', glow: .8, aL: 2.2, aR: 2.2 }); poseSnow(tophat, { face: 'glow', glow: .8, aL: 2.4, aR: 2.4 });
        crowdRing(t, 'cheer', { cz: 0, R: 12, lx: 0, lz: 6 });
        cam(V(.5, 5.2, 19 - lt * .8), V(0, 5.4, 6), 48);
        keyFrom(-5, 5, 6, 1.5, '#ffe6cc'); rim(V(0, 30, -40), V(0, 5, 6), 2.6, '#9fc0ff');
        snowfall(t, V(0, 0, 12));
      } else if (t < 17.0) { // D2 snowball war
        const lt = t - 15.25, hitT = .95;
        const kid = crowd[3]; const KP = V(5, 0, 5);
        const wind = sm(0, .45, lt), thr = sm(.45, .62, lt);
        poseSnow(knight, { face: 'glow', glow: .9, aL: 1.3, aR: mix(1.9, 2.9, wind) - 2.0 * thr, aRx: mix(0, .6, wind) - 1.6 * thr, twist: .3 * wind - .5 * thr });
        poseSnow(king, { face: 'glow', glow: .8, aL: 2.6, aR: 2.6, bob: lt > hitT ? Math.abs(Math.sin(t * 9)) * .3 : 0 });
        poseSnow(tophat, { face: 'glow', glow: .8, aL: 2.3, aR: 1.4 });
        const from = V(-12.5, 17, -5), k = clamp((lt - .55) / (hitT - .55));
        if (lt > .55 && lt < hitT) { ball.visible = true; const p = lerpV(from, V(KP.x, 2, KP.z), k); p.y += Math.sin(k * Math.PI) * 8; ball.position.copy(p); ball.scale.setScalar(2.0); ball.rotation.set(t * 5, t * 3, 0); }
        if (lt > hitT) { mound.visible = true; mound.position.set(KP.x, .7, KP.z); mound.scale.set(1, mix(.3, 1, eOut(lin(hitT, hitT + .15, lt))), 1); puffAt(V(KP.x, 1.5, KP.z), lin(hitT, hitT + .8, lt), 5, 4);
          const pop = eBack(lin(hitT + .4, hitT + .65, lt)); place(kid, KP.x, mix(-4, -1.9, pop), KP.z + .4, -.3); poseAvatar(kid, { expr: 'laugh', armsUp: pop * .9 }); }
        else { place(kid, KP.x, 0, KP.z, -.9); poseAvatar(kid, { expr: lt > .6 ? 'shock' : 'happy', armsOut: lt > .6 ? .5 : 0 }); }
        [0, 1, 2, 5, 6].forEach((i, j) => { const c = crowd[i]; const a = j * 1.3 + 1; place(c, 9 + Math.cos(a) * 5, 0, 2 + Math.sin(a) * 4, -.6 + j * .3); poseAvatar(c, { expr: 'laugh', walk: t * 12 + j, walkAmp: .8, bob: Math.abs(Math.sin(t * 12 + j)) * .1 }); });
        cam(V(17, 5, 25), V(-2, 8.5, -3), 58);
        keyFrom(-6, 8, 8, 1.4, '#e0eaff'); rim(V(-20, 30, -40), V(0, 6, 0), 2.4, '#9fc0ff');
        snowfall(t, V(4, 0, 12)); shk = lt > hitT && lt < hitT + .25 ? .2 : 0;
      } else if (t < 18.3) { // D3a Button throws at the king
        const lt = t - 17.05; const BP = V(.8, 0, 8.5);
        place(button, BP.x, 0, BP.z, Math.PI - .05);
        const wind = sm(0, .35, lt), thr = sm(.35, .5, lt);
        poseSnow(button, { face: 'happy', aL: 1.6, aR: mix(1.9, 2.7, wind) - 1.6 * thr, aRx: .8 * wind - 1.8 * thr, lean: -.15 * wind + .25 * thr });
        poseSnow(king, { face: 'glow', glow: .8, aL: 1.6, aR: 1.6, pitch: .15 });
        poseSnow(knight, { face: 'glow', glow: .8 }); poseSnow(tophat, { face: 'glow', glow: .8 });
        const nose = V(0, 25.2, -11.4), from = V(BP.x - .5, 2.6, BP.z - .6), k = clamp((lt - .45) / .8);
        if (lt > .45) { ball.visible = true; const p = lerpV(from, nose, eOut(k)); p.y += Math.sin(k * Math.PI) * 3; ball.position.copy(p); ball.scale.setScalar(.32); }
        cam(V(2.6, 1.4, 13.5), V(.2, 13, -12), 58);
        keyFrom(4, 6, 6, 1.2, '#e0eaff'); rim(V(0, 40, -60), V(0, 3, 8), 3.0, '#9fc0ff');
        snowfall(t, V(0, 0, 8));
      } else { // D3b right in the nose
        const lt = t - 18.35, hit = .12;
        place(king, KING.x, 0, KING.z, 0);
        poseSnow(king, { face: lt > hit ? 'shock' : 'glow', glow: .9, look: [.0, .5], nose: lt < hit, aL: 1.6 + (lt > hit ? .8 : 0), aR: 1.6 + (lt > hit ? .8 : 0), roll: lt > hit ? Math.sin(lt * 20) * .06 * (1 - lin(hit, .8, lt)) : 0 });
        if (lt > hit) { carrot.visible = true; const k = lin(hit, 1.05, lt); place(carrot, .4 + k * 2, 25.1 + Math.sin(k * 2.4) * 2.2 - k * k * 14, -11.4 + k * 2.5); carrot.rotation.set(k * 9, 0, k * 6); carrot.scale.setScalar(5); puffAt(V(0, 25.2, -11.2), lin(hit, .7, lt), 2.5, 2); }
        else { ball.visible = true; ball.position.set(0, 25.2, mix(-6, -11.2, lt / hit)); ball.scale.setScalar(.32); }
        cam(V(5.5, 25.2, 4.5), V(.3, 25.0, -16), 40);
        keyFrom(-6, 6, 8, 1.2, '#e0eaff'); rim(V(10, 40, -40), V(0, 25, -20), 2.4, '#9fc0ff');
        snowfall(t, V(3, 14, -4)); shk = lt > hit && lt < hit + .25 ? .15 : 0;
      }
    } else if (t < 25.9) { // E: sunrise, melting
      const rise = lin(19.45, 21.2, t);
      env = t < 21.2 ? 2 * sm(19.45, 21.0, t) : 2;
      sunGlow.position.set(0, mix(-40, 90, eOut(lin(19.45, 24, t))), -700);
      const meltG = lin(21.0, 25.9, t);
      place(king, 14, 0, -22, -.3); place(knight, -28, 0, -24, .6); place(tophat, 24, 0, -6, -.7);
      const sadF = t > 21 ? 'sad' : 'glow';
      poseSnow(king, { face: sadF, glow: .9 - .6 * rise, look: [.2, -.6], pitch: -.2, aL: mix(1.6, .9, meltG), aR: mix(1.6, .9, meltG), melt: .5 * meltG });
      poseSnow(knight, { face: sadF, glow: .9 - .6 * rise, look: [.4, -.6], pitch: -.2, aL: 1.2, aR: 1.2, melt: .45 * meltG });
      poseSnow(tophat, { face: sadF, glow: .9 - .6 * rise, look: [-.3, -.6], pitch: -.2, aL: 1.2, aR: 1.2, melt: .55 * meltG });
      if (t < 21.2) {
        crowdRing(t, 'shock', { cz: 10, R: 12, lx: 0, lz: -60 });
        cam(V(0, 3.2, 27), V(0, 23, -50), 54);
        keyFrom(0, 6, 8, .9, '#ffd2a8'); rim(V(0, 40, -300), V(0, 5, 10), 3.2 * rise, '#ffa860');
        snowfall(t, V(0, 0, 18), 1 - rise);
      } else if (t < 23.0) {
        const lt = t - 21.25;
                cam(V(6, 2.6, 16 - lt * .5), V(21, 10.5, -6), 54);
        keyFrom(-2, 6, 8, 1.1, '#ffd2a8'); rim(V(0, 60, -300), V(24, 10, -6), 3.5, '#ffa860');
        dripAt(t, V(24, 0, -6), 9, 13, .9);
      } else {
        const lt = t - 23.05, BP = V(0, 0, 8.5);
        place(button, BP.x, 0, BP.z, 0);
        const scared = t > 24.65;
        poseSnow(button, { face: scared ? 'shock' : 'sad', look: scared ? [0, -.3] : [0, -.7], pitch: -.12, aL: 1.3, aR: 1.3, melt: .05 + .04 * lin(23.05, 25.9, t), roll: scared ? Math.sin(t * 38) * .03 : 0 });
        if (!scared) cam(V(.2, 3.5, 13.6), V(0, 2.75, 8.5), 34);
        else cam(V(.1, 3.1, 11.9 - lt * .1), V(0, 2.85, 8.5), 30);
        keyFrom(0, 4, 6, 1.1, '#ffd6b0'); rim(V(0, 40, -300), V(0, 3, 8.5), 3.2, '#ffa860');
        dripAt(t, V(0, 1.2, 8.7), 1.4, 2.0, .8);
      }
    } else if (t < 32.6) { // F: the shadow
      env = 2; sunOp = .6; sunGlow.position.set(Math.sin(th0) * -700 + Math.cos(th0) * 170, 120, -50 - Math.cos(th0) * 700 - Math.sin(th0) * 170);
      const L0 = LEN(H0); setShadow(th0, L0, .5);
      place(king, 14, 0, -22, -.3); poseSnow(king, { face: 'sad', look: [0, -.5], melt: .55, aL: .9, aR: .9 });
      place(tophat, 24, 0, -6, -.7); poseSnow(tophat, { face: 'sad', melt: .62, aL: 1, aR: 1 });
      place(knight, -28, 0, -24, .6); poseSnow(knight, { face: 'sad', melt: .5, aL: 1, aR: 1 });
      const dir = V(Math.sin(th0), 0, Math.cos(th0));
      if (t < 27.4) { // F1 hero sees it
        const lt = t - 25.95; const HP = V(2, 0, 6);
        place(hero, HP.x, 0, HP.z, Math.PI + .2); poseAvatar(hero, { expr: lt < .5 ? 'shock' : 'determined', pitch: -.28, yaw: -.1 });
        cam(V(HP.x + .9, 4.9, HP.z - 7.4 + lt * .4), V(HP.x, 4.65, HP.z), 38);
        keyFrom(0, 6, -4, 1.7, '#ffc890'); rim(V(0, 10, 30), V(HP.x, 4, HP.z), 1.4, '#9fc0ff');
      } else if (t < 29.4) { // F2 reveal
        const lt = t - 27.45; const HP = along(th0, 44, 2.5);
        place(hero, HP.x, 0, HP.z, Math.atan2(-dir.x, -dir.z)); poseAvatar(hero, { pitch: -.3, armsOut: .15 });
        const SP = along(th0, 44, -1.8); place(sled, SP.x, 0, SP.z, Math.atan2(-dir.x, -dir.z)); place(button, SP.x, .7, SP.z, Math.atan2(-dir.x, -dir.z)); poseSnow(button, { face: 'sad', aL: 1.3, aR: 1.3, melt: .1 });
        const cp = along(th0, 66 + lt * .8, 2.5, 8.5); cam(cp, along(th0, 6, 0, 16 + lt), 54); sunOp = .4; setShadow(th0, LEN(H0), .62);
        keyFrom(0, 8, 6, .7, '#9fb4e0'); rim(V(sunGlow.position.x, 80, sunGlow.position.z), V(0, 4, 0), 3.5, '#ffb070');
      } else if (t < 31.0) { // F3 RUN
        const lt = t - 29.45; const lat = mix(-14, 1.8, eOut(lin(0, 1.5, lt)));
        const p = along(th0, 44, lat); const ry = Math.atan2(Math.cos(th0), -Math.sin(th0)); // facing +lateral
        haul(p, ry, t, 22, { expr: 'determined', pitch: .2 });
        poseSnow(button, { face: 'shock', aL: 2.6, aR: 2.6, lean: .2, melt: .1, bob: Math.abs(Math.sin(t * 22)) * .3 });
        cam(along(th0, 57, 5, 3.4), along(th0, 41, -6, 2.6), 54);
        keyFrom(-4, 6, 6, 1.5, '#ffd6b0'); rim(V(sunGlow.position.x, 80, sunGlow.position.z), p, 3.0, '#ffb070');
        puffAt(along(th0, 44, lat - 4, .3), (lt * 2) % 1, 1.8, 1.2);
      } else { // F4 SHADE!
        const lt = t - 31.05; const p = along(th0, 44, 1.8); const ry = Math.atan2(Math.cos(th0), -Math.sin(th0));
        const sp = haul(p, ry, 0, 0, { expr: 'happy' }); poseAvatar(hero, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(t * 10)) * .1, yaw: .5 });
        place(button, sp.x, .7, sp.z, ry + 1.2); poseSnow(button, { face: 'happy', aL: 2.8, aR: 2.8 + Math.sin(t * 18) * .25, bob: Math.abs(Math.sin(t * 9)) * .2, melt: .1 });
        const bp = V(sp.x, 2.3, sp.z), toCam = along(th0, 52, -4.5); cam(V(toCam.x, 3.0, toCam.z), bp, 42); button.rotation.y = Math.atan2(E.camera.position.x - sp.x, E.camera.position.z - sp.z) - .25;
        keyFrom(-3, 4, 5, .85, '#b9cbf0'); rim(V(sunGlow.position.x, 80, sunGlow.position.z), bp, 1.6, '#ffb070');
              }
    } else if (t < 37.6) { // G: all day
      env = 2;
      const hour = t < 34.4 ? mix(H0, 9.4, sm(32.65, 34.4, t)) : mix(9.4, 18.0, eIO(lin(34.45, 37.5, t)));
      dayK = sm(8, 10.5, hour) * (1 - .75 * sm(16, 18, hour));
      const th = TH(hour), L = LEN(hour), dir = V(Math.sin(th), 0, Math.cos(th));
      const elev = Math.sin(Math.PI * (hour - 6.5) / 12);
      sunGlow.position.set(-dir.x * 700, 40 + 380 * elev, -50 - dir.z * 700);
      setShadow(th, L, mix(.5, .42, dayK));
      place(king, 14, 0, -22, -.3); poseSnow(king, { face: 'sad', melt: mix(.6, 1, lin(7, 11, hour)), aL: .9, aR: .9 });
      place(tophat, 24, 0, -6, -.7); poseSnow(tophat, { face: 'sad', melt: mix(.65, 1, lin(7, 10.5, hour)), aL: 1, aR: 1 });
      place(knight, -28, 0, -24, .6); poseSnow(knight, { face: 'sad', melt: mix(.55, 1, lin(7, 11.5, hour)), aL: 1, aR: 1 });
      if (t < 34.4) { // G1 shadow slides away
        const lt = t - 32.65; const p = along(th0, 44, 1.8); const ry = Math.atan2(Math.cos(th0), -Math.sin(th0));
        const sp = haul(p, ry, 0, 0, {}); poseAvatar(hero, { expr: lt > .8 ? 'shock' : 'happy', yaw: .4, pitch: .2 });
        const out = lt > 1.0;
        place(button, sp.x, .7, sp.z, ry + 1.2); poseSnow(button, { face: out ? 'shock' : 'happy', look: out ? [-.6, -.4] : undefined, aL: out ? 2.6 : 1.8, aR: out ? 2.6 : 1.8, melt: .1 });
        if (out) dripAt(t, V(sp.x, 1.8, sp.z), 1.2, 1.6, .8);
        cam(along(th0, 60, 7, 13), along(th0, 42, -.5, 1), 44); button.rotation.y = Math.atan2(E.camera.position.x - sp.x, E.camera.position.z - sp.z) - .4;
        keyFrom(-6, 8, 8, 1.3, '#ffe2c0'); rim(V(sunGlow.position.x, 120, sunGlow.position.z), p, 2.5, '#ffc080');
      } else { // G2 timelapse
        const lt = t - 34.45;
        const d = clamp(L - 14, 13, 54); const p = along(th, d, 2.2); const ry = Math.atan2(Math.cos(th), -Math.sin(th)); // facing +lateral
        haul(p, ry, t, 26, { expr: lt > 2.0 ? 'worried' : 'determined', amp: .9 });
        poseSnow(button, { face: 'happy', aL: 2.7, aR: 2.7 + Math.sin(t * 20) * .3, melt: .1 });
        const cp = along(th, d + 22, -6, 17); cam(cp, along(th, d - 4, 0, 1), 50);
        keyFrom(-6, 10, 8, mix(1.2, 1.6, dayK), dayK > .5 ? '#fff6e6' : '#ffd6b0'); rim(V(sunGlow.position.x, 200, sunGlow.position.z), p, 2.2, '#ffd8a0');
        extra = () => { const h = Math.floor(hour), mm = Math.floor((hour - h) * 60 / 5) * 5; const h12 = ((h + 11) % 12) + 1; const s = `${h12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
          const a = clamp(lt / .25) * (1 - lin(2.95, 3.15, lt));
          hg.save(); hg.globalAlpha = a; hg.textAlign = 'center'; hg.lineJoin = 'round';
          const z = W / 1080; const cx = W / 2, cy = H * .17; hg.translate(cx, cy); hg.scale(z, z); hg.translate(-cx, -cy); hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10;
          hg.beginPath(); hg.arc(cx, cy - 120, 42, 0, 7); hg.stroke(); hg.fill();
          for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + t * 2; hg.save(); hg.translate(cx + Math.cos(an) * 70, cy - 120 + Math.sin(an) * 70); hg.rotate(an); hg.strokeRect(-14, -5, 28, 10); hg.fillRect(-14, -5, 28, 10); hg.restore(); }
          hg.font = 'bold 150px Pop'; hg.lineWidth = 18; hg.strokeText(s, cx, cy + 40); hg.fillStyle = '#ffffff'; hg.fillText(s, cx, cy + 40);
          hg.restore(); hg.textAlign = 'left'; };
      }
    } else if (t < 43.6) { // H: night — still here
      env = 2; nightK = sm(37.65, 39.2, t);
      sunGlow.position.set(0, 40, 650);
      [[king, 14, -22, -.3], [tophat, 24, -6, -.7], [knight, -28, -24, .6]].forEach(([g, x, z, r]) => { place(g, x, 0, z, r); poseSnow(g, { face: 'sad', melt: 1, aL: .9, aR: .9 }); });
      const HP = V(0, 0, 4);
      if (t < 39.4) { // H1 lying in the snow
        const lt = t - 37.65;
        place(hero, HP.x - 1.2, .55, HP.z, .2); hero.rotation.x = -Math.PI / 2; poseAvatar(hero, { expr: 'happy', armsOut: .9 });
        place(sled, HP.x + 3.4, 0, HP.z - 1, .4); place(button, HP.x + 3.4, .7, HP.z - 1, .4); poseSnow(button, { face: 'happy', look: [0, -.6], aL: 1.8, aR: 1.8 });
        cam(V(HP.x + 2.2, 7.2 - lt * .6, HP.z + 10.5), V(HP.x + .6, 1.2, HP.z - 2.5), 50);
        keyFrom(-4, 8, 4, mix(1.3, .45, nightK), nightK > .5 ? '#cfdcff' : '#ffd6b0'); hemi.intensity *= 1;  rim(V(0, 30, -40), HP, 2.2, '#9fc0ff');
      } else {
        place(hero, HP.x, -1.55, HP.z, 0); poseAvatar(hero, { sit: 1, expr: 'happy', yaw: .35, roll: -.08 });
        hero.userData.armL.rotation.set(-1.0, 0, .2); hero.userData.armR.rotation.set(-1.4, 0, -.9);
        place(button, HP.x + 1.7, 0, HP.z + 1.1, -.25);
        if (t < 41.2) { // H2 hug
          poseSnow(button, { face: t > 40.4 ? 'wink' : 'happy', aL: 2.3, aR: 2.3, bob: Math.abs(Math.sin(t * 6)) * .08 });
          cam(V(.4, 3.3, 13.4), V(.9, 2.4, 4.8), 38);
          keyFrom(-4, 5, 6, 1.4, '#d6e2ff'); rim(V(0, 20, -30), V(0, 2, 4), 2.6, '#9fc0ff');
          gold.position.set(0, 3, 9); gold.intensity = 12;
          snowfall(t, V(0, 0, 8), sm(39.4, 40.4, t));
        } else { // H3 crane up
          const lt = t - 41.25, k = eIO(lin(0, 2.3, lt));
          poseSnow(button, { face: 'happy', aL: 2.6, aR: 2.6 });
          cam(lerpV(V(1.2, 4.4, 13.5), V(5, 21, 33), k), lerpV(V(0, 2.6, 4), V(-1, 3, -6), k), mix(42, 56, k));
          keyFrom(-6, 8, 6, 1.3, '#d6e2ff'); rim(V(0, 40, -60), V(0, 3, 4), 2.5, '#9fc0ff');
          gold.position.set(0, 3, 8); gold.intensity = 14;
          snowfall(t, V(0, 0, 10));
        }
      }
    } else { // I: every morning — we run
      env = 2; dayK = .25;
      const th = th0; setShadow(th, LEN(H0), .5); sunGlow.position.set(Math.sin(th) * -700 + Math.cos(th) * 170, 120, -50 - Math.cos(th) * 700 - Math.sin(th) * 170);
      const away = Math.atan2(-Math.sin(th), -Math.cos(th));
      if (t < 45.6) { // I1 ready
        const lt = t - 43.65; const p = along(th, 40, -1.2), sp = along(th, 44.2, -1.2);
        place(hero, p.x, 0, p.z, away + Math.PI + .5); poseAvatar(hero, { expr: 'determined', pitch: .15, yaw: .3 });
        hero.userData.armR.rotation.set(.4, 0, .2); hero.userData.legL.rotation.x = .35; hero.userData.legR.rotation.x = -.3;
        place(sled, sp.x, 0, sp.z, away + Math.PI); place(button, sp.x, .7, sp.z, away + Math.PI + .25);
        poseSnow(button, { face: 'happy', shades: true, aL: 2.5, aR: 1.6, aRx: -.7, roll: .08 });
        setRope(p.clone().add(V(0, 2.2, 0)), sp.clone().add(V(0, .45, 0)));
        const mid = lerpV(p, sp, .42); cam(lerpV(along(th, 42, 15, 3.8), along(th, 42, 13.5, 3.5), lt / 2), V(mid.x, 2.5, mid.z), 46); sunOp = .6;
        keyFrom(-4, 6, 6, 1.5, '#ffd6b0'); rim(V(sunGlow.position.x, 80, sunGlow.position.z), mid, 2.4, '#ffb070');
      } else { // I2 run toward camera, along the shadow
        const lt = t - 45.65; const d = 50 - lt * 7.5;
        const p = along(th, d, 0); const ry = Math.atan2(-Math.sin(th), -Math.cos(th));
        haul(p, ry, t, 24, { expr: 'laugh', pitch: .05 });
        poseSnow(button, { face: 'happy', shades: true, aL: 2.8, aR: 2.8 + Math.sin(t * 22) * .25, bob: Math.abs(Math.sin(t * 12)) * .25 });
        const cp = along(th, d - 11 - lt * .5, 2.2, 3.2); cam(cp, along(th, d + 2, 0, 2.4), 52);
        keyFrom(0, 6, -2, 1.5, '#ffd6b0'); rim(V(0, 50, 60), p, 2.0, '#9fc0ff');
        puffAt(along(th, d + 4, 0, .3), (lt * 2.2) % 1, 1.8, 1.2);
        fade = lin(48.25, 48.6, t);
      }
    }
    return { flash, fade, extra, env, shk, bloomS, post };
  }

  return { CAPS, DURATION, SEGMENTS, frame };
}
