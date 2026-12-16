// Story: In This Town, the Number Above Your Head Counts Down (Part 1 of 2)
// Everyone has a glowing number above their head: it counts down the days to the day you become a hero.
// The baker's is a gold star (he once stopped a flood... with bread). The narrator (a girl, bun hair, coral hoodie) always had 9999.
// Even the goose (Honk) had 12. Then one morning her number said 1. Numbers never jump. The town panicked, Mom bubble-wrapped her,
// she tried to train and faceplanted. At midnight it hit 0, the ground shook, the mountain behind town opened its eyes and stood up...
// and above ITS head was a number too: ZERO. PART 2 SOON.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV,
    scene, skyM, hemi, renderer, lanterns, moon, moonCore, sunGlow, crowd, makeAvatar, poseAvatar, blob, glowSprite, dust, motes, sparks,
    particles, updParticles, tower, canvas, crate, halo } = E;
  const mine = [];
  const reg = o => { scene.add(o); mine.push(o); return o; };
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m); o.position.set(x, y, z); return o; };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const rngL = seed => { let a = seed; return () => (a = (a * 16807) % 2147483647) / 2147483647; };

  // =================== NUMBERS ===================
  const numCache = {};
  function numTex(s, kind = 'gold') {
    const key = s + '|' + kind; if (numCache[key]) return numCache[key];
    const fs = 200, pad = 64; const m = canvas(8, 8).getContext('2d'); m.font = `bold ${fs}px Pop`;
    const star = s === '*';
    const tw = star ? fs * 1.05 : m.measureText(s).width;
    const c = canvas(Math.ceil(tw + pad * 2), 340), g = c.getContext('2d');
    g.font = `bold ${fs}px Pop`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const cx = c.width / 2, cy = 178;
    const dim = kind === 'dim';
    const path = () => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 42 : 100; g.lineTo(cx + Math.cos(a) * r, cy - 8 + Math.sin(a) * r); } g.closePath(); };
    g.shadowColor = dim ? 'rgba(150,170,220,.7)' : 'rgba(255,165,30,1)'; g.shadowBlur = dim ? 22 : 46;
    g.strokeStyle = dim ? '#1c2030' : '#3a1a00'; g.lineWidth = 22;
    if (star) { path(); g.stroke(); } else g.strokeText(s, cx, cy);
    g.shadowColor = 'transparent';
    const gr = g.createLinearGradient(0, cy - 90, 0, cy + 90);
    if (dim) { gr.addColorStop(0, '#f2f4fa'); gr.addColorStop(1, '#9aa3ba'); } else { gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.45, '#ffd84a'); gr.addColorStop(1, '#ff9a1a'); }
    g.fillStyle = gr; if (star) { path(); g.fill(); } else g.fillText(s, cx, cy);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return (numCache[key] = t);
  }
  const numPool = []; let numI = 0;
  function num(str, pos, h, o = {}) {
    let s = numPool[numI++];
    if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false })); reg(s); numPool.push(s); }
    const tx = numTex(str, o.kind || 'gold'), m = s.material; if (m.map !== tx) { m.map = tx; m.needsUpdate = true; }
    s.visible = (o.a ?? 1) > .002; s.position.copy(pos); const asp = tx.image.width / tx.image.height;
    s.scale.set(h * asp * (o.sx ?? 1), h * (o.sy ?? 1), 1); s.material.rotation = o.rot || 0;
    const gl = o.glow ?? 1; m.color.setRGB(1.12 * gl, 1.06 * gl, 1.0 * gl); m.opacity = o.a ?? 1;
    return s;
  }
  // number above an avatar (or any object whose head top is ~top*scale)
  function numOver(av, str, o = {}) {
    const s = av.scale.y, p = av.position.clone(); p.y += (o.top ?? 7.55) * s + (o.dy || 0); if (o.dx) p.x += o.dx;
    return num(str, p, (o.h ?? 1.45) * (o.hs ?? Math.max(1, s * .9)), o);
  }
  const burst = reg(glowSprite(new THREE.Color(1.8, 1.25, .45), 4));

  // =================== HERO (girl, bun, coral hoodie) ===================
  const hero = makeAvatar({ seed: 41, skin: '#8d5a3b', hair: 'bun', hairColor: '#1a1210', iris: '#7a4512',
    shirt: { style: 'hoodie', base: '#ff7a45', trim: '#b8461f' }, pants: '#24586a', shoes: '#ffd23a' });
  const heroBlob = blob(hero, 3.2); reg(hero); hero.rotation.order = 'YXZ';
  // bubble wrap
  const bubTex = (() => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#e8f6ff'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const cx = x * 32 + (y % 2) * 16 + 8, cy = y * 32 + 16;
      const gr = g.createRadialGradient(cx - 4, cy - 4, 1, cx, cy, 13); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.7, '#cfeaff'); gr.addColorStop(1, '#9cc8e8');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 12, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3); return t; })();
  const wrapM = new THREE.MeshStandardMaterial({ map: bubTex, transparent: true, opacity: .7, roughness: .15, metalness: .05 });
  const wrap = RB(3.7, 3.9, 2.3, wrapM, 0, 2.35, 0, 1.0); hero.add(wrap);
  const wrapTop = RB(1.9, .45, 1.6, wrapM, 0, 4.35, 0, .2); hero.add(wrapTop);
  function heroAt(x, z, ry, pose, o = {}) {
    place(hero, x, o.y || 0, z, ry); poseAvatar(hero, pose); heroBlob.visible = !o.noBlob;
    wrap.visible = wrapTop.visible = !!o.wrap; if (o.pitchBody) hero.rotation.x = o.pitchBody;
  }

  // =================== GOOSE (Honk) ===================
  const gooseFaces = {};
  function gooseFace(expr) {
    if (gooseFaces[expr]) return gooseFaces[expr];
    const c = canvas(256, 256), g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = '#15100c', ex = [62, 194], ey = 118;
    for (let i = 0; i < 2; i++) { const x = ex[i], sg = i ? 1 : -1;
      if (expr === 'laugh') { g.strokeStyle = ink; g.lineWidth = 12; g.beginPath(); g.moveTo(x - 26, ey + 8); g.quadraticCurveTo(x, ey - 24, x + 26, ey + 8); g.stroke(); continue; }
      g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.ellipse(x, ey, 30, 34, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#120c08'; g.beginPath(); g.arc(x - sg * 4, ey + 6, expr === 'shock' ? 10 : 17, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - sg * 4 - 6, ey - 2, 6, 0, 7); g.fill();
      if (expr === 'angry' || expr === 'smug') { g.fillStyle = '#f7f5ef'; g.beginPath(); g.moveTo(x - 40, ey - 60); g.lineTo(x + 40, ey - 60);
        if (expr === 'angry') { g.lineTo(x + 40, ey - 34 + sg * 16); g.lineTo(x - 40, ey - 34 - sg * 16); } else { g.lineTo(x + 40, ey - 6); g.lineTo(x - 40, ey - 6); } g.fill();
        g.strokeStyle = ink; g.lineWidth = 9; g.beginPath();
        if (expr === 'angry') { g.moveTo(x - 34, ey - 34 - sg * 14); g.lineTo(x + 34, ey - 34 + sg * 14); } else { g.moveTo(x - 32, ey - 8); g.lineTo(x + 32, ey - 8); }
        g.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (gooseFaces[expr] = t);
  }
  const GW = mat('#f7f5ef', { roughness: .85 }), GO = mat('#ff9a1f', { roughness: .55 });
  const goose = new THREE.Group(); reg(goose); const gooseBlob = blob(goose, 2.4);
  const gb = new THREE.Group(); goose.add(gb);
  gb.add(RB(1.5, 1.15, 2.1, GW, 0, 1.45, -.1, .42));
  const gTail = RB(.9, .45, .7, GW, 0, 1.8, -1.2, .15); gTail.rotation.x = -.6; gb.add(gTail);
  const neck = new THREE.Group(); neck.position.set(0, 1.8, .75); gb.add(neck);
  neck.add(RB(.6, 1.7, .6, GW, 0, .8, 0, .22));
  const gh = new THREE.Group(); gh.position.set(0, 1.7, .05); neck.add(gh);
  gh.add(RB(.95, .85, 1.0, GW, 0, .25, 0, .3));
  const gfM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); const gf = new THREE.Mesh(new THREE.PlaneGeometry(.92, .82), gfM); gf.position.set(0, .3, .505); gh.add(gf);
  gh.add(box(.56, .2, .62, GO, 0, .06, .72));
  const gLow = new THREE.Group(); gLow.position.set(0, -.02, .45); gh.add(gLow); gLow.add(box(.48, .14, .56, GO, 0, -.06, .28));
  const gWings = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .78, 1.85, -.1); gb.add(g); g.add(RB(.24, .85, 1.55, GW, 0, -.3, 0, .1)); return g; });
  const gLegs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .36, .9, 0); goose.add(g); g.add(box(.16, .9, .16, GO, 0, -.45, 0)); g.add(box(.55, .09, .65, GO, 0, -.88, .16)); return g; });
  const GOOSE_TOP = 4.0;
  function setGoose(p) {
    goose.visible = true; goose.position.copy(p.pos); goose.rotation.set(p.pitch || 0, p.ry || 0, p.roll || 0); goose.scale.setScalar(p.s ?? .85);
    const tx = gooseFace(p.expr || 'neutral'); if (gfM.map !== tx) { gfM.map = tx; gfM.needsUpdate = true; }
    gb.position.y = p.bob || 0; gb.rotation.set(p.lean || 0, 0, 0);
    neck.rotation.set(p.neck || 0, 0, 0); gh.rotation.set(p.hp || 0, p.hy || 0, p.hr || 0); gLow.rotation.x = p.beak || 0;
    gWings.forEach((g, i) => g.rotation.set(0, 0, (i ? -1 : 1) * (p.flap || 0)));
    gLegs.forEach((g, i) => { g.rotation.x = p.walk ? Math.sin(p.walk + i * Math.PI) * .6 : (p.sit ? -1.4 : 0); });
    gooseBlob.visible = !p.noBlob;
  }
  const honk = (t, f = 18) => .5 * Math.max(0, Math.sin(t * f));

  // =================== MOM + BAKER ===================
  const mom = makeAvatar({ seed: 51, skin: '#7d4e33', hair: 'bun', hairColor: '#120c0a', iris: '#5a3210',
    shirt: { style: 'tee', base: '#4a7bd1', trim: '#2a4a8a' }, pants: '#3a3550', shoes: '#ffffff' });
  blob(mom, 3.6); reg(mom);
  const tape = new THREE.Mesh(new THREE.TorusGeometry(.38, .16, 8, 16), mat('#c9c2b0', { roughness: .5 })); tape.position.set(0, -2.0, .35); mom.userData.armR.add(tape);
  const baker = makeAvatar({ seed: 52, skin: '#f0c4a0', hair: 'cap', capColor: '#f7f7f7', hairColor: '#5a3420', iris: '#4a2a14',
    shirt: { style: 'tee', base: '#f2efe6', trim: '#d9d2c3' }, pants: '#3a3a52', shoes: '#222' });
  blob(baker, 3.8); reg(baker);
  { const hd = baker.userData.head, W2 = mat('#ffffff', { roughness: .7 });
    hd.add(box(1.25, 1.0, 1.25, W2, 0, 2.05, 0)); hd.add(RB(1.85, .75, 1.85, W2, 0, 2.75, 0, .3));
    const mu = RB(1.0, .26, .16, mat('#5a3420'), 0, .5, .78, .08); hd.add(mu);
    baker.userData.torso.add(RB(1.9, 1.25, .55, mat('#ffffff', { roughness: .8 }), 0, -.35, .5, .25)); }
  const loafM = mat('#c98a3d', { roughness: .75 }), crustM = mat('#e3ad5e', { roughness: .7 });
  const baguette = new THREE.Group(); baguette.add(RB(.42, 3.0, .42, loafM, 0, 0, 0, .19));
  for (let i = 0; i < 4; i++) { const sc = box(.06, .3, .44, crustM, .0, -1.0 + i * .66, .0); sc.rotation.x = .5; baguette.add(sc); }
  baguette.position.set(0, -2.1, .2); baker.userData.armR.add(baguette);
  // bread wall + flood water
  const breadWall = reg(new THREE.Group());
  { const gs = [], cs = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
      const x = -7.2 + i * 1.8 + (row % 2) * .9, y = .4 + row * .78; if (x > 7.6) continue;
      const g = new RoundedBoxGeometry(1.7, .74, .95, 2, .3); g.translate(x, y, 0); gs.push(g);
      for (let k = 0; k < 3; k++) { const s2 = new THREE.BoxGeometry(.07, .06, .7); s2.rotateY(.6); s2.translate(x - .45 + k * .45, y + .38, 0); cs.push(s2); } }
    breadWall.add(new THREE.Mesh(E.mergeGeometries(gs), loafM)); breadWall.add(new THREE.Mesh(E.mergeGeometries(cs), crustM)); }
  const waterGeo = new THREE.PlaneGeometry(44, 22, 44, 22); waterGeo.rotateX(-Math.PI / 2);
  const water = reg(new THREE.Mesh(waterGeo, new THREE.MeshStandardMaterial({ color: '#2a6fb0', roughness: .6, metalness: 0, emissive: '#0c2a4a', emissiveIntensity: .5, flatShading: true })));
  const water0 = waterGeo.attributes.position.array.slice();
  function setWater(t, base) {
    water.visible = true; water.position.set(0, 0, 14.5); const a = waterGeo.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = water0[i * 3], z = water0[i * 3 + 2]; a.setY(i, base + Math.sin(x * .6 + t * 3) * .18 + Math.sin(z * .9 + t * 2.3 + x * .2) * .14); }
    a.needsUpdate = true; waterGeo.computeVertexNormals();
  }
  const spray = particles(160, '#cfe8ff', .3, false, .8); mine.push(spray);

  // =================== THE MOUNTAIN ===================
  const MT = reg(new THREE.Group()); const MP = V(-75, 0, -420); const MRISE = 72;
  const mRock = new THREE.MeshStandardMaterial({ color: '#56606f', roughness: 1, flatShading: true });
  const mSnow = new THREE.MeshStandardMaterial({ color: '#e9eff8', roughness: .9, flatShading: true });
  const mDark = new THREE.MeshStandardMaterial({ color: '#2e3540', roughness: 1, flatShading: true });
  const MR = 108, MH = 225;
  { const r = rngL(4242);
    const cg = new THREE.ConeGeometry(MR, MH, 9, 6); const p = cg.attributes.position;
    const hsh = (x, y, z) => { const v = Math.sin(Math.round(x * 10) * 12.9898 + Math.round(y * 10) * 78.233 + Math.round(z * 10) * 37.719) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > MH / 2 - 1) continue; const h1 = hsh(x, y, z), h2 = hsh(z, x, y); const k = 1 + (h1 - .5) * .16; p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, y + (h2 - .5) * 6 * (y > -MH / 2 + 1 ? 1 : 0)); }
    cg.computeVertexNormals(); const body = new THREE.Mesh(cg, mRock); body.position.y = MH / 2; MT.add(body);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(MR * .4 * 1.04, MH * .4, 9, 2), mSnow); cap.position.y = MH - MH * .2 + .5; MT.add(cap);
    // snow streaks
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .2, y = MH * .56; const rr = MR * (1 - y / MH);
      const s = box(9, 26 + r() * 16, 4, mSnow, Math.sin(a) * rr * .98, y, Math.cos(a) * rr * .98); s.rotation.set(-.4 * Math.cos(a), a, .4 * Math.sin(a) * 0); s.lookAt(Math.sin(a) * rr * 3, y + rr * .9, Math.cos(a) * rr * 3); MT.add(s); }
    // trees
    const tg = []; for (let i = 0; i < 150; i++) { const a = (r() - .5) * Math.PI * 1.7, y = 4 + r() * 85, rr = MR * (1 - y / MH) + 2;
      const c = new THREE.ConeGeometry(3.2 + r() * 1.5, 10 + r() * 5, 5); c.translate(Math.sin(a) * rr, y + 5, Math.cos(a) * rr); tg.push(c); }
    MT.add(new THREE.Mesh(E.mergeGeometries(tg), mat('#1d3628', { roughness: 1, flatShading: true })));
    // legs (hidden under ground until it stands)
    for (const s of [-1, 1]) { MT.add(box(46, 80, 48, mRock, s * 46, -40, 0)); MT.add(box(56, 16, 66, mDark, s * 46, -74, 8)); }
    // arms
  }
  const mArms = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 78, 70, 0); MT.add(g);
    g.add(box(30, 70, 30, mRock, s * 6, -30, 0)); g.add(box(38, 34, 40, mDark, s * 8, -78, 4)); return g; });
  // eyes
  const EY = 128, ER = MR * (1 - EY / MH);
  const eyeM = new THREE.MeshStandardMaterial({ color: '#bff6ff', emissive: '#7fe8ff', emissiveIntensity: 3.2 });
  const mEyes = [-1, 1].map(s => { const x = s * 18, z = Math.sqrt(ER * ER - x * x) + 2.5;
    const g = new THREE.Group(); g.position.set(x, EY, z); g.rotation.set(-.44, s * .35, 0); MT.add(g);
    g.add(box(26, 15, 5, mDark, 0, 0, -1.5)); const e = box(19, 8, 3, eyeM, 0, -.5, 1.4); e.rotation.z = -s * .12; g.add(e);
    const brow = box(28, 6, 7, mRock, 0, 9, 2); brow.rotation.z = s * .22; g.add(brow);
    const gl = glowSprite(new THREE.Color(.5, 1.3, 1.7), 24); gl.position.set(0, 0, 6); g.add(gl);
    return { g, e, gl, brow }; });
  MT.rotation.y = Math.atan2(-MP.x, -MP.z);
  function setMountain(o = {}) {
    MT.visible = true; MT.position.set(MP.x, (o.rise ?? 0) * MRISE, MP.z);
    const op = o.eyes ?? 0;
    mEyes.forEach(({ e, gl, brow }, i) => { e.scale.y = mix(.06, 1, op); gl.material.opacity = .08 + .3 * op; eyeM.emissiveIntensity = mix(1.2, 3.2, op); });
    mArms.forEach((g, i) => g.rotation.set(-.2 * (o.rise ?? 0), 0, (i ? 1 : -1) * (.15 + .35 * (o.arms ?? 0))));
  }
  const MTOP = () => V(MP.x, MH + MT.position.y, MP.z);
  const rocks = particles(200, '#4a4440', 5, false, .95); mine.push(rocks);

  // =================== SET: clock hands ===================
  tower.children.forEach(o => { if (o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01 && o.position.y > 35) o.visible = false; });
  const handM = mat('#1e1a18'); const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(0, 35, 5.2); minH.position.set(0, 35, 5.25);
  hourH.add(box(.42, 1.9, .1, handM, 0, .85, 0)); minH.add(box(.3, 2.8, .1, handM, 0, 1.25, 0)); tower.add(hourH); tower.add(minH);
  function setClock(h, m) { minH.rotation.z = -m / 60 * Math.PI * 2; hourH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; }
  const bigCrate = reg(RB(3.4, 3.4, 3.4, mat('#8a5a2b', { roughness: .9 }), 0, 1.7, 0, .12));
  { const pl = mat('#6a4220', { roughness: .9 }); for (const y of [.5, 2.9]) bigCrate.add(box(3.5, .35, 3.5, pl, 0, y - 1.7, 0)); }

  // =================== CROWD ===================
  const CN = ['2,041', '365', '48', '730', '3', '1,200', '86', '5,000', '19', '640', '7', '300'];
  function kid(av, x, z, ry, pose) { place(av, x, 0, z, ry); poseAvatar(av, pose); }
  function crowdNums(list, o = {}) { list.forEach(i => numOver(crowd[i], o.override?.[i] ?? CN[i], { h: o.h ?? 1.3, a: o.a ?? 1 })); }

  // =================== SKY ===================
  let dayK = 0, mtnFog = 0, flick = 1, dawn = 0;
  const C = x => new THREE.Color(x);
  const DAY = { top: C('#3d7ad0'), mid: C('#8dbcec'), bot: C('#e4eefa'), fog: C('#cfdcec'), hs: C('#dfeaff'), hg: C('#8a8f9a') };
  function post() {
    if (dayK > 0) { const k = dayK, u = skyM.uniforms; u.top.value.lerp(DAY.top, k); u.mid.value.lerp(DAY.mid, k); u.bot.value.lerp(DAY.bot, k); u.stars.value *= 1 - k;
      scene.fog.color.lerp(DAY.fog, k); scene.fog.density = mix(scene.fog.density, .0018, k); hemi.color.lerp(DAY.hs, k); hemi.groundColor.lerp(DAY.hg, k); hemi.intensity = mix(hemi.intensity, 1.25, k);
      renderer.toneMappingExposure = mix(renderer.toneMappingExposure, .95, k); scene.userData.winMat.emissiveIntensity = mix(scene.userData.winMat.emissiveIntensity, .2, k);
      for (const l of lanterns) l.intensity = mix(l.intensity, 0, k); moon.material.opacity = moonCore.material.opacity = 0; sunGlow.material.opacity = mix(sunGlow.material.opacity, .5, k); }
    if (mtnFog > 0) { scene.fog.density = mix(scene.fog.density, .0011, mtnFog); moon.position.set(420, 380, -800); moonCore.position.copy(moon.position); }
    for (const l of lanterns) l.intensity *= flick; scene.userData.winMat.emissiveIntensity *= mix(.5, 1, flick);
  }
  function badge(a) {
    return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4));
      hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .83); hg.scale(z * s, z * s); hg.rotate(-.04);
      hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-250, -62, 500, 124, 30); hg.fill(); hg.stroke();
      hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('PART 2 SOON', 0, 6);
      hg.restore(); hg.textAlign = 'left'; };
  }
  function doBurst(p, k, size = 6) { if (k <= 0) return; burst.visible = true; burst.position.copy(p); burst.scale.setScalar(size * (1 + (1 - k) * .8)); burst.material.opacity = k * .45; }
  function sparkAt(t, c, t0, R = 2.5) { const sparks = motes; sparks.visible = true; const e = eOut(lin(t0, t0 + .7, t)); sparks.material.opacity = .5 * (1 - lin(t0 + .3, t0 + 1.1, t));
    updParticles(sparks, (s, i) => { if (i % 4) return [0, -500, 0]; const a = s[0] * 6.28, b = s[1] * 3.14, r = .2 + e * R * (.5 + s[2]); return [c.x + Math.cos(a) * Math.sin(b) * r, c.y + Math.cos(b) * r - e * e * .6, c.z + Math.sin(a) * Math.sin(b) * r * .6]; }); }

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 1.2, 'IN THIS TOWN,'], [1.2, 2.7, 'EVERYONE HAS A *NUMBER*...'], [2.75, 4.1, 'ABOVE THEIR *HEAD*.'],
    [4.15, 5.6, 'IT COUNTS *DOWN*...'], [5.65, 7.55, 'TO THE DAY YOU BECOME A *HERO*.'],
    [7.6, 9.25, 'OUR BAKER STOPPED A *FLOOD*...'], [9.3, 10.65, 'WITH *BREAD*.'],
    [10.7, 12.35, 'MINE SAID *9999*.'], [12.4, 14.25, 'EVEN THE *GOOSE* BEAT ME.'],
    [14.3, 15.75, 'THEN ONE *MORNING*...'], [15.8, 17.25, 'IT SAID *ONE*.'], [17.3, 18.75, '*ONE DAY* LEFT.'],
    [18.8, 20.35, 'NUMBERS *NEVER* JUMP.'], [20.4, 21.95, 'THE TOWN *PANICKED*.'], [22.0, 23.6, 'SCHOOL GOT *CANCELLED*!'],
    [23.65, 25.3, 'MOM *BUBBLE-WRAPPED* ME.'], [25.35, 26.9, 'I TRIED TO *TRAIN*.'], [26.95, 28.5, 'I WAS *NOT* READY.'],
    [28.55, 30.1, 'AT *MIDNIGHT*...'], [30.15, 31.75, 'MY NUMBER HIT *ZERO*.'], [31.8, 33.4, 'THE GROUND *SHOOK*.'],
    [33.45, 35.1, 'THE *MOUNTAIN*...'], [35.15, 36.9, '*OPENED ITS EYES*.'], [36.95, 38.6, 'IT *STOOD UP*.'],
    [38.65, 40.25, 'AND ABOVE ITS HEAD...'], [40.3, 41.85, 'WAS A NUMBER *TOO*.'], [41.9, 43.5, '*ZERO*.'],
    [43.55, 45.9, 'IS IT HERE... FOR *ME*?'],
  ];
  const DURATION = 47.0;
  const SEGMENTS = [0, 4.15, 9.3, 14.3, 18.8, 23.65, 28.55, 33.45, 38.65, 43.55, 47.0];

  // kid cluster for the opening
  const KP = [[0, 0], [-4.2, -4.5], [4.6, -3.6], [-7.5, -10], [1.6, -9], [8.5, -11], [-2.8, -15], [5.4, -18], [-10, -19], [11, -21], [-6, -26], [2, -29]];

  const PI = Math.PI;
  // subject-centred camera: camera on the azimuth `az` around subject s (az = PI: camera on the -z side, looking toward +z, away from the tower)
  function shot(s, az, d, h, lookY, fov = 50) { cam(V(s.x + Math.sin(az) * d, h, s.z + Math.cos(az) * d), V(s.x, lookY, s.z), fov); }
  const F = (x, z) => V(x, 0, z);
  function frame(t) {
    for (const o of mine) o.visible = false; numI = 0;
    let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .6;
    dayK = 0; mtnFog = 0; flick = 1; setClock(9, 12); dust.material.size = 1.8; sparks.material.size = .45; halo.material.color.setRGB(.7, .25, 1.2);
    const mtnCam = V(-40, 34, -5);
    if (t < 2.75) { // A: close on a kid's glowing number, pull back: numbers everywhere
      const k = eIO(lin(0, 2.75, t));
      KP.forEach(([x, z0], i) => { const z = -z0; const c = crowd[i]; kid(c, x, z, faceTo(x, z, 0, -22), { expr: i === 0 ? 'happy' : i % 3 ? 'smile' : 'neutral', pitch: i === 0 ? -.3 : -.1, bob: Math.sin(t * 2 + i) * .03 }); });
      KP.forEach((_, i) => numOver(crowd[i], CN[i], { h: i === 0 ? 1.5 : 1.35, glow: 1 + .08 * Math.sin(t * 5 + i) }));
      cam(lerpV(V(-.5, 5.2, -8.4), V(-.4, 6.4, -16), k), lerpV(V(0, 4.7, 0), V(0, 4.6, 6), k), mix(48, 52, k));
      keyFrom(-3, 4, -6, 1.4, '#ffe1c0'); rim(V(0, 12, 30), V(0, 5, 0), 2.4, '#9f7bff');
      motes.visible = true; motes.material.opacity = .3; updParticles(motes, s => [(s[0] - .5) * 26, 2 + s[1] * 10 + Math.sin(t + s[3] * 6) * .3, -2 + s[2] * 26]);
    } else if (t < 4.15) { // B: high wide: numbers over every head
      const lt = t - 2.75;
      KP.forEach(([x, z0], i) => { const z = -z0 - 4; const c = crowd[i]; kid(c, x, z, faceTo(x, z, 0, -30), { expr: i % 2 ? 'happy' : 'smile', pitch: -.2, bob: Math.sin(t * 2 + i) * .03 }); });
      KP.forEach((_, i) => numOver(crowd[i], CN[i], { h: 1.6 }));
      cam(V(1 - lt * .8, 17 - lt * .8, -17), V(0, 2, 10), 50);
      keyFrom(-5, 9, -6, 1.3, '#ffe1c0'); rim(V(0, 20, 40), V(0, 3, 5), 2.2, '#9f7bff');
    } else if (t < 5.65) { // C: it counts down: 3 -> 2
      const lt = t - 4.15, flip = lt > .62;
      const c = crowd[4]; kid(c, 0, 0, PI, { expr: flip ? 'happy' : 'smile', pitch: -.3, bob: flip ? Math.abs(Math.sin((lt - .62) * 10)) * .12 * Math.exp(-(lt - .62) * 3) : 0 });
      const pop = flip ? 1 + .35 * Math.exp(-(lt - .62) * 9) : 1;
      numOver(c, flip ? '2' : '3', { h: 1.7, sx: pop, sy: flip ? pop : mix(1, .2, sm(.45, .62, lt)) });
      for (const [i, x, z] of [[1, -4, 6], [2, 4.5, 7]]) { kid(crowd[i], x, z, faceTo(x, z, 0, -12), { expr: 'smile', pitch: -.1 }); numOver(crowd[i], CN[i], { h: 1.3 }); }
      shot(F(0, 0), PI, 8.8 - lt * .4, 5.2, 4.9, 48);
      keyFrom(-3, 3, -6, 1.5, '#ffe1c0'); rim(V(0, 10, 15), V(0, 6, 0), 2.4, '#9f7bff');
      if (flip) { doBurst(V(0, 7.55, 0), 1 - lin(.62, 1.1, lt), 4); sparkAt(lt, V(0, 7.55, 0), .62, 2.0); }
    } else if (t < 7.6) { // D: to the day you become a hero: the baker, gold star, crowd cheering
      const lt = t - 5.65;
      place(baker, 0, 0, 0, PI); baker.scale.setScalar(1.22); poseAvatar(baker, { expr: 'happy', pitch: -.05 });
      baker.userData.armL.rotation.set(-.15, 0, -.55); baker.userData.armR.rotation.set(-.15, 0, .55); baguette.visible = false;
      numOver(baker, '*', { h: 2.0, top: 8.6, rot: Math.sin(t * 2) * .06, glow: 1.05 });
      [[-5, 5], [-2.2, 7.5], [2.6, 7], [5.6, 4.5], [-7.5, 1.5], [7.8, 1]].forEach(([x, z], j) => { const c = crowd[j]; const ph = t * 9 + j * 1.7;
        kid(c, x, z, faceTo(x, z, 0, 0), { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .22 }); });
      cam(V(-1.2, 2.4, -11 + lt * .6), V(0, 7.0, 0), 50);
      keyFrom(-3, 3, -6, 1.6, '#ffe1c0'); rim(V(0, 14, 15), V(0, 7, 0), 2.6, '#ffc070');
      motes.visible = true; motes.material.opacity = .35; updParticles(motes, s => { const life = (t * .35 + s[3]) % 1; const a = s[0] * 6.28, R = 1.2 + s[1] * 3; return [Math.cos(a) * R, 9 + life * 5, Math.sin(a) * R * .5]; });
    } else if (t < 10.7) { // E/F: our baker stopped a flood... with BREAD
      const lt = t - 7.6, close = t > 9.3;
      breadWall.visible = true; breadWall.position.set(0, 0, 2.5); setWater(t, 1.75);
      place(baker, 0, 2.35, 2.5, PI); baker.scale.setScalar(1.22); baguette.visible = true;
      if (!close) { poseAvatar(baker, { expr: 'determined', pitch: -.05 }); baker.userData.armR.rotation.set(-2.7, 0, .15); baker.userData.armL.rotation.set(-.1, 0, -.6); }
      else { const l2 = t - 9.3; poseAvatar(baker, { expr: l2 > .3 ? 'laugh' : 'happy', pitch: -.1, bob: l2 > .3 ? Math.abs(Math.sin(t * 9)) * .06 : 0 }); baker.userData.armR.rotation.set(-2.9, 0, .1 + .08 * Math.sin(t * 8)); baker.userData.armL.rotation.set(-.1, 0, -.6); }
      numOver(baker, '*', { h: 1.7, top: 9.6, glow: 1.05 });
      spray.visible = true; spray.material.opacity = .7; updParticles(spray, s => { const life = (t * 1.3 + s[3]) % 1; const x = -8 + s[0] * 16; return [x, 2.3 + Math.sin(life * Math.PI) * (1.2 + s[1] * 1.5), 3.2 + s[2] * .6 - life * .6]; });
      if (!close) cam(V(-3 + lt * .5, 9.0, -14.5), V(0, 7.0, 3), 54);
      else { const l2 = t - 9.3; cam(V(-.8, 8.6, -6.2 + l2 * .3), V(0, 8.3, 2.5), 50); }
      keyFrom(-3, 5, -6, 1.5, '#ffe1c0'); rim(V(0, 12, 25), V(0, 5, 3), 2.4, '#7fd0ff');
    } else if (t < 12.4) { // G: mine said 9999 (dim number, sad)
      const lt = t - 10.7;
      heroAt(0, 0, PI, { expr: 'worried', pitch: -.25, bob: -.04 });
      numOver(hero, '9999', { kind: 'dim', h: 1.3, glow: .9 });
      [[2, -5, 6, '48'], [4, 4.5, 7, '3'], [6, -1.5, 12, '86']].forEach(([i, x, z, n]) => { kid(crowd[i], x, z, faceTo(x, z, 0, -4), { expr: 'smile', pitch: -.1 }); numOver(crowd[i], n, { h: 1.3 }); });
      shot(F(0, 0), PI, 9.5 - lt * .5, 5.0, 4.5, 50);
      keyFrom(-3, 4, -6, 1.4, '#ffe1c0'); rim(V(0, 10, 15), V(0, 5, 0), 2.2, '#9f7bff');
    } else if (t < 14.3) { // H: even the goose beat me — goose honks, "12"
      const lt = t - 12.4;
      heroAt(-1.6, 0, 2.1, { expr: lt > .8 ? 'worried' : 'neutral', pitch: .05 });
      const hk = honk(t, 20) * (lt > .45 ? 1 : 0);
      setGoose({ pos: V(1.8, 0, 0), ry: -2.0, s: 1.0, expr: 'angry', beak: hk, neck: -.25 - hk * .3, flap: lt > .45 ? .6 + .4 * Math.sin(t * 22) : 0, bob: hk * .15 });
      numOver(hero, '9999', { kind: 'dim', h: 1.2, glow: .85 });
      num('12', V(1.8, GOOSE_TOP + 1.3, -.4), 1.6, { glow: 1.05, sx: 1 + .1 * hk, sy: 1 + .1 * hk });
      cam(V(0, 4.4, -13.5 + lt * .4), V(0, 4.0, 0), 46);
      keyFrom(-3, 4, -6, 1.5, '#ffe1c0'); rim(V(0, 10, 15), V(0, 4, 0), 2.2, '#9f7bff');
      shk = hk * .03;
    } else if (t < 15.8) { // I: then one morning (dawn, yawn)
      const lt = t - 14.3; env = 2;
      const yawn = sm(.1, .6, lt) * (1 - sm(1.1, 1.45, lt));
      heroAt(0, 0, PI, { expr: yawn > .3 ? 'laugh' : 'smile', armsUp: .95 * yawn, bob: .12 * yawn, pitch: -.1 * yawn });
      numOver(hero, '9999', { kind: 'dim', h: 1.3 });
      shot(F(0, 0), PI - .5, 11 - lt * .5, 4.6, 5.0, 50);
      keyFrom(4, 4, -6, 1.6, '#ffd0a0'); rim(V(60, 30, 80), V(0, 5, 0), 3.0, '#ffb070');
    } else if (t < 17.3) { // J: it said ONE (flip, flash)
      const lt = t - 15.8, flip = lt > .32; dayK = .55; env = 2;
      heroAt(0, 0, PI, { expr: flip ? 'shock' : 'neutral', pitch: -.35, armsOut: flip ? .25 : 0 });
      const pop = flip ? 1 + .5 * Math.exp(-(lt - .32) * 8) : 1;
      numOver(hero, flip ? '1' : '9999', { kind: flip ? 'gold' : 'dim', h: flip ? 1.8 : 1.3, sx: pop, sy: flip ? pop : mix(1, .15, sm(.15, .32, lt)), glow: flip ? 1.1 : .9 });
      shot(F(0, 0), PI, 8.4 - lt * .3, 5.0, 4.5, 50);
      keyFrom(3, 3, -6, 1.5, '#ffe0c0'); rim(V(40, 30, 60), V(0, 5, 0), 2.6, '#ffb070');
      if (flip) { doBurst(V(0, 7.6, 0), 1 - lin(.32, .9, lt), 5); sparkAt(lt, V(0, 7.6, 0), .32, 2.4); flash = .3 * Math.exp(-(lt - .32) * 9); shk = .1 * Math.exp(-(lt - .32) * 6); }
    } else if (t < 18.8) { // K: one day left — low angle orbit
      const lt = t - 17.3; dayK = .8; env = 2;
      heroAt(0, 0, PI, { expr: 'shock', pitch: -.4, armsOut: .3 });
      numOver(hero, '1', { h: 2.0, glow: 1.1 + .06 * Math.sin(t * 8) });
      const a = PI - .35 + lt * .3; cam(V(Math.sin(a) * 5.6, 2.4, Math.cos(a) * 5.6), V(0, 5.5, 0), 60);
      keyFrom(2, 2, -6, 1.4, '#ffe0c0'); rim(V(30, 30, 50), V(0, 6, 0), 2.4, '#ffb070');
    } else if (t < 20.4) { // L: numbers never jump — kids gather, stare, point
      const lt = t - 18.8; dayK = 1; env = 2;
      heroAt(0, 0, PI, { expr: 'worried', pitch: -.2, yaw: Math.sin(t * 3) * .3 });
      numOver(hero, '1', { h: 1.9 });
      const R = 6.5; for (let j = 0; j < 9; j++) { const a = -PI * .4 + j / 8 * PI * 1.8, x = Math.cos(a) * R * (1 + (j % 2) * .25), z = Math.sin(a) * R * (1 + (j % 2) * .25) + 1.5;
        const c = crowd[j]; kid(c, x, z, faceTo(x, z, 0, 0), { expr: 'shock', armsOut: j % 3 ? .3 : 0, pitch: -.1 }); if (j % 3 === 0) c.userData.armR.rotation.set(-1.6, 0, 0);
        numOver(c, CN[j], { h: 1.2 }); }
      cam(V(0, 13 - lt * .8, -13), V(0, 2.5, 1.5), 50);
      keyFrom(-4, 8, -6, 1.4, '#fff0dd'); rim(V(0, 20, 30), V(0, 3, 0), 1.6, '#ffd0a0');
    } else if (t < 22.0) { // M: the town panicked — everyone runs in circles, goose too
      const lt = t - 20.4; dayK = 1; env = 2;
      heroAt(0, 0, t * 2.2, { expr: 'shock', armsOut: .35 });
      numOver(hero, '1', { h: 1.7 });
      for (let j = 0; j < 12; j++) { const c = crowd[j], dir = j % 2 ? 1 : -1, R = 7 + (j % 4) * 2.6, a = j * 1.1 + t * 1.6 * dir / (R / 7);
        const x = Math.cos(a) * R, z = Math.sin(a) * R * .8 + 2; kid(c, x, z, 0, { expr: j % 3 ? 'shock' : 'worried', walk: t * 16 + j, walkAmp: 1, armsUp: j % 2 ? .7 + .2 * Math.sin(t * 20 + j) : 0, bob: Math.abs(Math.sin(t * 16 + j)) * .25 });
        c.lookAt(Math.cos(a + dir * .3) * R, 0, Math.sin(a + dir * .3) * R * .8 + 2); numOver(c, CN[j], { h: 1.15 }); }
      const ga = -t * 2.4, gx = Math.cos(ga) * 4.2, gz = Math.sin(ga) * 3.4 - 1;
      setGoose({ pos: V(gx, 0, gz), ry: faceTo(gx, gz, Math.cos(ga - .3) * 4.2, Math.sin(ga - .3) * 3.4 - 1), s: .85, expr: 'angry', walk: t * 22, flap: .7 + .5 * Math.sin(t * 25), beak: honk(t, 16), neck: -.3 });
      num('12', V(gx, GOOSE_TOP * .85 + 1.3, gz), 1.2);
      cam(V(0, 9, -21 + lt * .8), V(0, 2.5, 1), 50);
      keyFrom(-4, 8, -6, 1.4, '#fff0dd'); rim(V(0, 20, 30), V(0, 3, 0), 1.6, '#ffd0a0');
      shk = .04;
    } else if (t < 23.65) { // N: school got cancelled — kids cheer, hero still worried
      const lt = t - 22.0; dayK = 1; env = 2;
      [[-4.5, 1], [-1.8, 3], [1.8, 3.2], [4.6, 1.2], [-6.5, 5.5], [6.6, 5.8], [0, 6.5]].forEach(([x, z], j) => { const c = crowd[j + 3]; const ph = t * 10 + j * 1.9;
        kid(c, x, z, faceTo(x, z, 0, -12), { expr: j % 2 ? 'laugh' : 'happy', armsUp: .85 + Math.sin(ph) * .15, bob: Math.abs(Math.sin(ph)) * .45 }); numOver(c, CN[j + 3], { h: 1.2, dy: Math.abs(Math.sin(ph)) * .45 }); });
      heroAt(0, -2.8, PI, { expr: 'worried', pitch: -.05 }); numOver(hero, '1', { h: 1.5 });
      cam(V(-.5, 4.6, -15 + lt * .6), V(0, 4.6, 1), 48);
      keyFrom(-4, 6, -6, 1.5, '#fff0dd'); rim(V(0, 20, 30), V(0, 3, 0), 1.6, '#ffd0a0');
      sparks.visible = true; sparks.material.opacity = .45; updParticles(sparks, s => { const life = (t * .4 + s[3]) % 1; const a = s[0] * 6.28, R = 2 + s[1] * 9; return [Math.cos(a) * R, 12 - life * 12, 3 + Math.sin(a) * R * .5]; });
    } else if (t < 25.35) { // O: mom bubble-wrapped me — waddle, goose pecks: pop
      const lt = t - 23.65; dayK = 1; env = 2;
      const hx = mix(1.0, -1.0, lt / 1.7);
      heroAt(hx, 0, PI + .35, { expr: 'worried', walk: t * 7, walkAmp: .15, pitch: .05, roll: Math.sin(t * 7) * .1 }, { wrap: 1 });
      hero.userData.armL.rotation.set(0, 0, 0); hero.userData.armR.rotation.set(0, 0, 0); hero.rotation.z = Math.sin(t * 7) * .06;
      numOver(hero, '1', { h: 1.4 });
      place(mom, 4.2, 0, 2.5, PI - .5); mom.scale.setScalar(1.25); poseAvatar(mom, { expr: 'worried', pitch: -.05 }); mom.userData.armR.rotation.set(-1.0, 0, .2); mom.userData.armL.rotation.set(-1.0, 0, -.2);
      numOver(mom, '640', { h: 1.3 });
      const peck = sm(.55, .75, lt) * (1 - sm(.8, 1.0, lt)) + sm(1.15, 1.3, lt) * (1 - sm(1.35, 1.5, lt));
      setGoose({ pos: V(hx - 2.9, 0, -.4), ry: PI / 2 - .5, s: .8, expr: 'smug', neck: .7 * peck, hp: .3 * peck, beak: peck > .8 ? .3 : 0 });
      cam(V(-.6, 4.4, -12.5), V(0, 4.0, 0), 48);
      keyFrom(-4, 6, -6, 1.5, '#fff0dd'); rim(V(0, 20, 30), V(0, 3, 0), 1.8, '#ffd0a0');
    } else if (t < 26.95) { // P: I tried to train — pushing a crate that won't move; goose sits on it
      const lt = t - 25.35; dayK = 1; env = 2;
      bigCrate.visible = true; bigCrate.position.set(1.2, 1.7, 0); bigCrate.rotation.set(0, 0, 0);
      heroAt(-1.75 + Math.sin(t * 30) * .03, 0, PI / 2, { expr: 'determined', walk: t * 10, walkAmp: .35, pitch: .1 });
      hero.userData.armL.rotation.set(-1.45, 0, 0); hero.userData.armR.rotation.set(-1.45, 0, 0); hero.rotation.x = .3;
      num('1', V(-.6, 7.3, 0), 1.3);
      setGoose({ pos: V(2.2, 3.4, 0), ry: -2.6, s: .78, sit: 1, expr: 'smug', noBlob: 1 });
      cam(V(-1.2, 3.4, -12.5 + lt * .4), V(.3, 3.9, 0), 48);
      keyFrom(-4, 6, -6, 1.5, '#fff0dd'); rim(V(0, 20, 30), V(0, 3, 0), 1.8, '#ffd0a0');
      shk = .02;
    } else if (t < 28.55) { // Q: I was NOT ready — hero jumps, faceplants; goose laughs
      const lt = t - 26.95; dayK = 1; env = 2;
      const jump = lt < .55 ? Math.sin(lt / .55 * PI) * 1.6 : 0, fall = eIn(lin(.42, .66, lt)), hx = -4.4;
      heroAt(hx, 0, PI / 2, { expr: lt > .66 ? 'shock' : 'determined', armsUp: lt < .6 ? .9 : 0, armsOut: lt > .66 ? .9 : 0 }, { y: jump * (1 - fall) + fall * .45 });
      hero.rotation.x = fall * PI / 2 * .96;
      num('1', lerpV(V(hx, 7.55 + jump, 0), V(hx + 5.9, 2.6, 0), fall), 1.3);
      if (lt > .66) { dust.visible = true; dust.material.opacity = .5 * (1 - lin(.66, 1.4, lt)); const e = eOut(lin(.66, 1.2, lt)); updParticles(dust, s => [hx + 3 + (s[0] - .5) * 7 * e, .3 + s[1] * 1.2 * e, (s[2] - .5) * 3 * e]); shk = .12 * Math.exp(-(lt - .66) * 7); }
      const lg = lt > .72;
      setGoose({ pos: V(2.9, 0, 2.5), ry: PI + .5, s: .9, expr: lg ? 'laugh' : 'neutral', beak: lg ? .35 + .2 * Math.sin(t * 24) : 0, neck: lg ? -.35 : 0, flap: lg ? .4 + .3 * Math.sin(t * 20) : 0, bob: lg ? Math.abs(Math.sin(t * 14)) * .12 : 0 });
      num('12', V(2.9, GOOSE_TOP * .9 + 1.3, 2.1), 1.2);
      cam(V(-1.0, 3.8, -14.5), V(-1.0, 3.0, 0), 48);
      keyFrom(-4, 6, -6, 1.5, '#fff0dd'); rim(V(0, 20, 30), V(0, 3, 0), 1.8, '#ffd0a0');
    } else if (t < 30.15) { // R: at midnight — clock strikes 12
      const lt = t - 28.55, strike = lt > .5;
      setClock(strike ? 12 : 11, strike ? 0 : 59);
      cam(V(4.5, 31.5, -21 - lt * 1.0), V(0, 35.2, -45), 34);
      keyFrom(2, -4, 6, 1.0, '#ffe7b0'); rim(V(0, 10, -10), V(0, 35, -45), 1.5, '#ffe7b0');
      flash = strike ? .2 * Math.exp(-(lt - .5) * 8) : 0; shk = strike ? .25 * Math.exp(-(lt - .5) * 5) : 0;
    } else if (t < 31.8) { // S: my number hit ZERO
      const lt = t - 30.15, flip = lt > .45;
      heroAt(0, 0, PI, { expr: flip ? 'shock' : 'worried', pitch: -.35, armsOut: flip ? .3 : .1 });
      const pop = flip ? 1 + .6 * Math.exp(-(lt - .45) * 8) : 1;
      numOver(hero, flip ? '0' : '1', { h: 1.9, sx: pop, sy: flip ? pop : mix(1, .15, sm(.3, .45, lt)), glow: flip ? 1.15 : 1 });
      shot(F(0, 0), PI + .15, 8.4 - lt * .3, 5.0, 4.5, 50);
      keyFrom(-3, 3, -6, 1.3, '#ffe1c0'); rim(V(0, 10, 15), V(0, 6, 0), 2.4, '#9f7bff');
      if (flip) { doBurst(V(0, 7.6, 0), 1 - lin(.45, 1.0, lt), 6); sparkAt(lt, V(0, 7.6, 0), .45, 2.8); flash = .35 * Math.exp(-(lt - .45) * 8); shk = .15 * Math.exp(-(lt - .45) * 5); }
      E.gold.position.set(0, 7.6, -1.5); E.gold.intensity = flip ? 30 * Math.exp(-(lt - .45) * 2) + 6 : 4;
    } else if (t < 33.45) { // T: the ground shook
      const lt = t - 31.8; env = .2;
      flick = .35 + .65 * (.5 + .5 * Math.sin(t * 41) * Math.sin(t * 13.3));
      heroAt(0, -4, PI, { expr: 'shock', armsOut: .45, pitch: -.05, bob: Math.sin(t * 40) * .05 });
      numOver(hero, '0', { h: 1.6 });
      for (let j = 0; j < 8; j++) { const a = PI * .2 + j / 7 * PI * .6, R = 9 + (j % 2) * 3.5, x = Math.cos(a) * R * 1.1, z = -4 + Math.sin(a) * R * .7;
        kid(crowd[j], x, z, faceTo(x, z, 0, -30), { expr: 'shock', armsOut: .4, bob: Math.sin(t * 40 + j) * .05 }); numOver(crowd[j], CN[j], { h: 1.2 }); }
      dust.visible = true; dust.material.opacity = .4; updParticles(dust, s => [(s[0] - .5) * 30, ((t * .6 + s[3]) % 1) * 3, -14 + s[1] * 20]);
      cam(V(0, 5.6, -21), V(0, 4.6, 0), 50);
      keyFrom(-4, 6, -6, 1.3, '#ffe1c0'); rim(V(0, 20, 30), V(0, 4, -4), 2.0, '#9f7bff');
      shk = .35 + .1 * Math.sin(t * 3);
    } else if (t < 35.15) { // U: the mountain... (high above roofs, slow push)
      const lt = t - 33.45; env = .4; mtnFog = 1;
      setMountain({ eyes: 0 });
      cam(mtnCam.clone().add(V(lt * .5, 0, -lt * 2)), V(MP.x, 115, MP.z), 42 - lt * 2);
      keyFrom(10, 10, -6, 1.0, '#cfd8ff'); rim(V(-200, 400, -900), V(MP.x, 100, MP.z), 2.0, '#9f7bff');
      shk = .05;
    } else if (t < 36.95) { // V: opened its eyes (telephoto)
      const lt = t - 35.15, op = eOut(lin(.3, .75, lt)); env = .5; mtnFog = 1;
      setMountain({ eyes: op });
      const eyeC = V(MP.x, EY, MP.z).add(V(Math.sin(MT.rotation.y), 0, Math.cos(MT.rotation.y)).multiplyScalar(ER));
      cam(mtnCam, eyeC, 14 - lt * 1.2);
      keyFrom(10, 10, -6, 1.0, '#cfd8ff'); rim(V(-200, 400, -900), V(MP.x, 100, MP.z), 2.0, '#9f7bff');
      flash = lt > .3 ? .18 * Math.exp(-(lt - .3) * 6) : 0; shk = lt > .3 ? .08 * Math.exp(-(lt - .3) * 3) : 0;
    } else if (t < 38.65) { // W: it stood up
      const lt = t - 36.95, up = eIO(lin(.1, 1.6, lt)); env = mix(.5, 3, sm(0, 1.4, lt) * .45); mtnFog = 1;
      setMountain({ eyes: 1, rise: up, arms: up });
      rocks.visible = true; updParticles(rocks, s => { const life = (t * .7 + s[3]) % 1; const a = (s[0] - .5) * 2.4 + MT.rotation.y, y0 = 40 + s[1] * 150; const rr = MR * (1 - y0 / MH) + 6;
        return [MP.x + Math.sin(a) * rr, y0 + up * MRISE - life * life * 120, MP.z + Math.cos(a) * rr]; });
      dust.visible = true; dust.material.opacity = .3; dust.material.size = 14; updParticles(dust, s => [MP.x + (s[0] - .5) * 300, s[1] * 60 * up, MP.z + 40 + (s[2] - .5) * 120]);
      cam(V(-30, 28, 12 - lt * 1.5), V(MP.x * .95, 150, MP.z), 52);
      keyFrom(10, 10, -6, 1.0, '#cfd8ff'); rim(V(-200, 400, -900), V(MP.x, 100, MP.z), 2.2, '#9f7bff');
      shk = .25 * (1 - sm(1.2, 1.7, lt)) + .05;
    } else if (t < 43.55) { // X/Y/Z: tilt up above its head... a number: ZERO
      const lt = t - 38.65; env = 1.35; mtnFog = 1;
      setMountain({ eyes: 1, rise: 1, arms: 1 });
      const top = MTOP(), numP = top.clone().add(V(0, 58, 0));
      const show = eOut(lin(1.75, 2.5, lt)), zoom = lt > 3.25, zp = zoom ? 1 + .25 * Math.exp(-(lt - 3.25) * 6) : 1;
      num('0', numP, 62, { a: show, sx: mix(.4, 1, show) * zp, sy: mix(.4, 1, show) * zp, glow: 1.15 });
      halo.visible = true; halo.position.copy(numP).add(V(0, 0, -30)); halo.scale.setScalar(260); halo.material.color.setRGB(1.2, .75, .2); halo.material.opacity = .35 * show;
      if (lt < 3.25) { const k = eIO(lin(0, 1.6, lt));
        const eyeC = V(MP.x, EY + MRISE, MP.z);
        cam(mtnCam, lerpV(eyeC, numP.clone().add(V(0, -25, 0)), k), mix(22, 34, k));
        flash = .25 * Math.exp(-Math.max(0, lt - 1.75) * 6) * (lt > 1.75 ? 1 : 0); }
      else { const k = eOut(lin(3.25, 4.9, lt));
        cam(mtnCam, lerpV(numP.clone().add(V(0, -60, 0)), numP.clone().add(V(0, -20, 0)), k), mix(30, 22, k));
        flash = .3 * Math.exp(-(lt - 3.25) * 7); shk = .1 * Math.exp(-(lt - 3.25) * 4); }
      keyFrom(10, 10, -6, 1.0, '#cfd8ff'); rim(V(-200, 400, -900), V(MP.x, 100, MP.z), 2.2, '#9f7bff');
      sparks.visible = true; sparks.material.opacity = .7 * show; sparks.material.size = 3; updParticles(sparks, s => { const life = (t * .3 + s[3]) % 1; const a = s[0] * 6.28, R = 20 + s[1] * 60; return [numP.x + Math.cos(a) * R, numP.y - 40 + life * 80, numP.z + Math.sin(a) * R * .4]; });
    } else { // AA: is it here... for me?
      const lt = t - 43.55; env = .7;
      heroAt(0, 0, PI + .2, { expr: lt > 1.2 ? 'determined' : 'worried', pitch: -.35, armsOut: .1 });
      numOver(hero, '0', { h: 1.8, glow: 1.1 + .05 * Math.sin(t * 6) });
      shot(F(0, 0), PI + .1, 8.6 - lt * .35, 4.8, 4.5, 50);
      keyFrom(-3, 3, -6, 1.5, '#ffd6b0'); rim(V(-20, 30, -60), V(0, 5, 0), 1.8, '#7fe8ff');
      E.gold.position.set(0, 7.6, -1.5); E.gold.intensity = 6;
      extra = badge(lin(1.6, 2.0, lt));
      fade = lin(46.7, 47.0, t) * .6;
    }
    return { flash, fade, extra, env, shk, bloomS, post };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
