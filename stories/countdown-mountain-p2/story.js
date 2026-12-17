// Story: In This Town, the Number Above Your Head Counts Down (Part 2 of 2, final)
// Her number hit 0, and so did the mountain's. Everyone ran (the goose ran first). Her legs were too scared to run.
// The mountain reached down and opened its hand; she climbed on, up to its face. It was crying: "I waited 10,000 years...
// but I'm just a rock." Then she looked behind it: a giant lake, spilling toward the town. The mountain was never just a rock:
// it had been holding the lake back all along. "You ARE a hero! Now... SIT DOWN!" It sat. The water stopped (the baker,
// baguette ready, was disappointed). Both numbers turned into gold stars. Now it waves at her every morning.
// Honk is still 12. He's furious. THE END.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV,
    scene, skyM, hemi, renderer, lanterns, moon, moonCore, sunGlow, crowd, makeAvatar, poseAvatar, blob, glowSprite, dust, motes, sparks,
    particles, updParticles, tower, canvas, halo } = E;
  const mine = [];
  const reg = o => { scene.add(o); mine.push(o); return o; };
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m); o.position.set(x, y, z); return o; };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const rngL = seed => { let a = seed; return () => (a = (a * 16807) % 2147483647) / 2147483647; };
  const PI = Math.PI;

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
  function numOver(av, str, o = {}) {
    const s = av.scale.y, p = av.position.clone(); p.y += (o.top ?? 7.55) * s + (o.dy || 0); if (o.dx) p.x += o.dx;
    return num(str, p, (o.h ?? 1.45) * (o.hs ?? Math.max(1, s * .9)), o);
  }
  const burst = reg(glowSprite(new THREE.Color(1.8, 1.25, .45), 4));
  function doBurst(p, k, size = 6) { if (k <= 0) return; burst.visible = true; burst.position.copy(p); burst.scale.setScalar(size * (1 + (1 - k) * .8)); burst.material.opacity = k * .45; }
  function sparkAt(t, c, t0, R = 2.5) { motes.visible = true; const e = eOut(lin(t0, t0 + .7, t)); motes.material.opacity = .5 * (1 - lin(t0 + .3, t0 + 1.1, t));
    updParticles(motes, (s, i) => { if (i % 4) return [0, -500, 0]; const a = s[0] * 6.28, b = s[1] * 3.14, r = .2 + e * R * (.5 + s[2]); return [c.x + Math.cos(a) * Math.sin(b) * r, c.y + Math.cos(b) * r - e * e * .6, c.z + Math.sin(a) * Math.sin(b) * r * .6]; }); }

  // =================== HERO (girl, bun, coral hoodie) ===================
  const hero = makeAvatar({ seed: 41, skin: '#8d5a3b', hair: 'bun', hairColor: '#1a1210', iris: '#7a4512',
    shirt: { style: 'hoodie', base: '#ff7a45', trim: '#b8461f' }, pants: '#24586a', shoes: '#ffd23a' });
  const heroBlob = blob(hero, 3.2); reg(hero); hero.rotation.order = 'YXZ';
  function heroAt(x, z, ry, pose, o = {}) { place(hero, x, o.y || 0, z, ry); poseAvatar(hero, pose); heroBlob.visible = !o.noBlob; }

  // =================== GOOSE (Honk) ===================
  const gooseFaces = {};
  function gooseFace(expr) {
    if (gooseFaces[expr]) return gooseFaces[expr];
    const c = canvas(256, 256), g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = '#15100c', ex = [62, 194], ey = 118;
    for (let i = 0; i < 2; i++) { const x = ex[i], sg = (i ? 1 : -1) * (expr === 'angry' ? -1 : 1);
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
    gLegs.forEach((g, i) => { g.rotation.x = p.walk ? Math.sin(p.walk + i * Math.PI) * .7 : 0; });
    gooseBlob.visible = !p.noBlob;
  }
  const honk = (t, f = 18) => .5 * Math.max(0, Math.sin(t * f));

  // =================== BAKER ===================
  const baker = makeAvatar({ seed: 52, skin: '#f0c4a0', hair: 'cap', capColor: '#f7f7f7', hairColor: '#5a3420', iris: '#4a2a14',
    shirt: { style: 'tee', base: '#f2efe6', trim: '#d9d2c3' }, pants: '#3a3a52', shoes: '#222' });
  blob(baker, 3.8); reg(baker);
  { const hd = baker.userData.head, W2 = mat('#ffffff', { roughness: .7 });
    hd.add(box(1.25, 1.0, 1.25, W2, 0, 2.05, 0)); hd.add(RB(1.85, .75, 1.85, W2, 0, 2.75, 0, .3));
    hd.add(RB(1.0, .26, .16, mat('#5a3420'), 0, .5, .78, .08));
    baker.userData.torso.add(RB(1.9, 1.25, .55, mat('#ffffff', { roughness: .8 }), 0, -.35, .5, .25)); }
  const loafM = mat('#c98a3d', { roughness: .75 }), crustM = mat('#e3ad5e', { roughness: .7 });
  const baguette = new THREE.Group(); baguette.add(RB(.42, 3.0, .42, loafM, 0, 0, 0, .19));
  for (let i = 0; i < 4; i++) { const sc = box(.06, .3, .44, crustM, .0, -1.0 + i * .66, .0); sc.rotation.x = .5; baguette.add(sc); }
  baguette.position.set(0, -2.1, .2); baker.userData.armR.add(baguette);

  // =================== THE MOUNTAIN ===================
  const MT = reg(new THREE.Group()); const MP = V(-170, 0, -280); const MRISE = 72;
  const MRY = Math.atan2(-MP.x, -MP.z);
  const FW = V(Math.sin(MRY), 0, Math.cos(MRY)), RT = V(Math.cos(MRY), 0, -Math.sin(MRY)); // mountain local +z (toward town) and +x in world
  const MDIST = Math.hypot(MP.x, MP.z);
  let curRise = 1;
  const ML = (x, y, z, rise = curRise) => V(MP.x + x * RT.x + z * FW.x, y + rise * MRISE, MP.z + x * RT.z + z * FW.z);
  const LW = (x, y, z) => ML(x, y, z, 0);
  const LC = (x, y, z) => ML(x, y, z, 0); // mountain-local x/z, world y
  const ryL = (dx, dz) => Math.atan2(dx * RT.x + dz * FW.x, dx * RT.z + dz * FW.z);
  const mRock = new THREE.MeshStandardMaterial({ color: '#56606f', roughness: 1, flatShading: true });
  const mSnow = new THREE.MeshStandardMaterial({ color: '#e9eff8', roughness: .9, flatShading: true });
  const mDark = new THREE.MeshStandardMaterial({ color: '#2e3540', roughness: 1, flatShading: true });
  const crackG = new THREE.MeshStandardMaterial({ color: '#4d7f8c', emissive: '#7fe8ff', emissiveIntensity: .6 });
  const MR = 108, MH = 225;
  { const r = rngL(4242);
    const cg = new THREE.ConeGeometry(MR, MH, 9, 6); const p = cg.attributes.position;
    const hsh = (x, y, z) => { const v = Math.sin(Math.round(x * 10) * 12.9898 + Math.round(y * 10) * 78.233 + Math.round(z * 10) * 37.719) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > MH / 2 - 1) continue; const h1 = hsh(x, y, z), h2 = hsh(z, x, y); const k = 1 + (h1 - .5) * .16; p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, y + (h2 - .5) * 6 * (y > -MH / 2 + 1 ? 1 : 0)); }
    cg.computeVertexNormals(); const body = new THREE.Mesh(cg, mRock); body.position.y = MH / 2; MT.add(body);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(MR * .4 * 1.04, MH * .4, 9, 2), mSnow); cap.position.y = MH - MH * .2 + .5; MT.add(cap);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .2, y = MH * .56; const rr = MR * (1 - y / MH);
      const s = box(9, 26 + r() * 16, 4, mSnow, Math.sin(a) * rr * .98, y, Math.cos(a) * rr * .98); s.lookAt(Math.sin(a) * rr * 3, y + rr * .9, Math.cos(a) * rr * 3); MT.add(s); }
    const tg = []; for (let i = 0; i < 150; i++) { const a = (r() - .5) * Math.PI * 1.7, y = 4 + r() * 85, rr = MR * (1 - y / MH) + 2;
      if (Math.abs(a) < .5 && y > 55) continue; // keep the face clear
      const c = new THREE.ConeGeometry(3.2 + r() * 1.5, 10 + r() * 5, 5); c.translate(Math.sin(a) * rr, y + 5, Math.cos(a) * rr); tg.push(c); }
    MT.add(new THREE.Mesh(E.mergeGeometries(tg), mat('#1d3628', { roughness: 1, flatShading: true })));
    for (const s of [-1, 1]) { MT.add(box(46, 80, 48, mRock, s * 46, -40, 0)); MT.add(box(56, 16, 66, mDark, s * 46, -74, 8)); }
  }
  const mArms = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 78, 70, 0); MT.add(g);
    g.add(box(30, 70, 30, mRock, s * 6, -30, 0)); g.add(box(38, 34, 40, mDark, s * 8, -78, 4)); return g; });
  const EY = 128, ER = MR * (1 - EY / MH);
  const zAt = (y, x) => Math.sqrt(Math.max(0, (MR * (1 - y / MH)) ** 2 - x * x)) + 2;
  const eyeM = new THREE.MeshStandardMaterial({ color: '#bff6ff', emissive: '#7fe8ff', emissiveIntensity: 3.0 });
  const mEyes = [-1, 1].map(s => { const x = s * 18, z = Math.sqrt(ER * ER - x * x) + 2.5;
    const g = new THREE.Group(); g.position.set(x, EY, z); g.rotation.set(-.44, s * .35, 0); MT.add(g);
    g.add(box(26, 15, 5, mDark, 0, 0, -1.5)); const e = box(19, 8, 3, eyeM, 0, -.5, 1.4); e.rotation.z = -s * .12; g.add(e);
    const brow = box(28, 6, 7, mRock, 0, 9, 2); g.add(brow);
    const gl = glowSprite(new THREE.Color(.5, 1.3, 1.7), 24); gl.position.set(0, 0, 6); g.add(gl);
    return { g, e, gl, brow, s }; });
  // mouth
  const MY = 86, mouthG = new THREE.Group(); mouthG.position.set(0, MY, zAt(MY, 0) - 1); mouthG.rotation.x = -.44; MT.add(mouthG);
  const mouthM = new THREE.MeshStandardMaterial({ color: '#0d1a22', emissive: '#2a9ab8', emissiveIntensity: .5, roughness: 1 });
  const mouthC = box(22, 3.4, 6, mouthM, 0, 0, 0); mouthG.add(mouthC);
  const mouthS = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 10, 0, 0); mouthG.add(g); g.add(box(12, 3.4, 6, mouthM, s * 5.5, 0, 0)); return g; });
  // tear
  const tearM = new THREE.MeshStandardMaterial({ color: '#bff6ff', emissive: '#7fe8ff', emissiveIntensity: 1.2, transparent: true, opacity: .9 });
  const tearB = RB(3.2, 4.6, 3.2, tearM, 0, 0, 0, 1.4); MT.add(tearB);
  const tearGl = glowSprite(new THREE.Color(.5, 1.2, 1.6), 12); MT.add(tearGl);
  const tearTrail = box(1.4, 1, .6, tearM, 0, 0, 0); MT.add(tearTrail);
  function setMountain(o = {}) {
    curRise = o.rise ?? 1;
    MT.visible = true; MG.visible = true; MT.position.set(MP.x, curRise * MRISE, MP.z); MT.rotation.set(0, MRY, 0);
    const op = o.eyes ?? 1, sad = o.sad || 0, hap = o.happy || 0, wide = o.wide || 0;
    mEyes.forEach(({ e, gl, brow, s }) => {
      e.scale.y = mix(.06, 1, op) * (1 - .62 * hap) * (1 + .35 * wide); e.position.y = -.5 + hap * 2.2;
      gl.material.opacity = (.08 + .3 * op) * (1 + .4 * wide);
      brow.rotation.z = s * (.22 * (1 - hap) + .32 * sad - .3 * hap); brow.position.y = 9 + 3 * hap + 3.5 * wide - 1.2 * sad; });
    eyeM.emissiveIntensity = mix(1.2, o.close ? 1.15 : 3.0, op); if (o.close) mEyes.forEach(({ gl }) => gl.material.opacity *= .15); crackG.emissiveIntensity = o.close ? .2 : .6;
    const wv = o.wave;
    mArms.forEach((g, i) => { const s = i ? 1 : -1;
      if (wv !== undefined && s === 1) g.rotation.set(0, 0, 2.55 + .35 * Math.sin(wv));
      else g.rotation.set(-.2 * curRise, 0, -s * (.15 + .35 * (o.arms ?? 1)) * -1); });
    const mo = o.mouth || 0, smile = o.smile || 0;
    mouthC.scale.y = 1 + 2.6 * mo; mouthS.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = s * (smile * .45 - (o.frown || 0) * .35); g.scale.y = 1 + 2.0 * mo; });
    const tr = o.tear;
    tearB.visible = tearGl.visible = tr !== undefined && tr > 0; tearTrail.visible = false;
    if (tearB.visible) { const k = eIn(clamp(tr)), x = -18 - 2 * k, y = EY - 8 - 64 * k, z = zAt(y, x) + 2.2;
      const sz = sm(0, .2, tr); tearB.scale.setScalar(.3 + .9 * sz); tearB.position.set(x, y, z); tearB.rotation.set(-.44, -.35, 0);
      tearGl.position.set(x, y, z + 2); tearGl.material.opacity = .3 * sz;
      const y0 = EY - 8; tearTrail.position.set(x + 1, (y0 + y) / 2, zAt((y0 + y) / 2, x) + 1.4); tearTrail.scale.set(1, Math.max(.01, y0 - y), 1); tearTrail.rotation.set(-.44, -.35, 0); }
  }
  const MTOP = () => V(MP.x, MH + MT.position.y, MP.z);
  const rocks = particles(200, '#4a4440', 5, false, .95); mine.push(rocks);

  // =================== THE GIANT HAND ===================
  const GH = reg(new THREE.Group()); GH.rotation.order = 'YXZ';
  GH.add(RB(26, 5, 26, mRock, 0, 0, 0, 1.5));
  [[-4, -3, 11, .4], [5, 4, 9, -.7], [-1, 7, 6, .15], [7, -6, 5, 1.1]].forEach(([x, z, l, r]) => { const c = box(.7, .3, l, crackG, x, 2.55, z); c.rotation.y = r; GH.add(c); });
  const fingers = [-9.6, -3.2, 3.2, 9.6].map((x, i) => { const p1 = new THREE.Group(); p1.position.set(x, 0, 11.5); GH.add(p1);
    const l1 = (i === 0 || i === 3) ? 8 : 10; p1.add(RB(5.6, 5, l1 + 1, mRock, 0, 0, l1 / 2, 1.2));
    const p2 = new THREE.Group(); p2.position.set(0, 0, l1); p1.add(p2); p2.add(RB(5.2, 4.6, 9, mRock, 0, 0, 4.2, 1.4));
    return [p1, p2]; });
  const thP = new THREE.Group(); thP.position.set(12, 0, -2); GH.add(thP); thP.add(RB(10, 5.4, 6.4, mRock, 4.5, 0, 0, 1.3));
  const thP2 = new THREE.Group(); thP2.position.set(9, 0, 0); thP.add(thP2); thP2.add(RB(8, 5, 6, mRock, 3.6, 0, 0, 1.4));
  const fore = new THREE.Group(); fore.position.set(0, 0, -11); GH.add(fore);
  fore.add(RB(22, 17, 170, mRock, 0, 0, -85, 3));
  function setHand(pos, o = {}) {
    GH.visible = true; GH.position.copy(pos); GH.rotation.set(o.pitch || 0, o.yaw ?? MRY, o.roll || 0);
    const c = o.curl ?? 0;
    fingers.forEach(([a, b], i) => { a.rotation.x = -c * 1.15 * (1 + (i % 2) * .08); b.rotation.x = -c * 1.45; });
    thP.rotation.set(0, -c * .5, c * .7); thP2.rotation.z = c * .9;
    fore.rotation.x = o.arm ?? .35;
  }

  // =================== LAKE, DAM, FLOOD (mountain-local, never raised) ===================
  const MG = reg(new THREE.Group()); MG.position.copy(MP); MG.rotation.y = MRY;
  const platM = new THREE.MeshStandardMaterial({ color: '#2a3324', roughness: 1, flatShading: true });
  MG.add(box(1000, 40, 870, platM, 0, 20, -465));
  for (const s of [-1, 1]) MG.add(box(40, 50, 870, platM, s * 500, 25, -465));
  MG.add(box(1040, 50, 40, platM, 0, 25, -900));
  { const r = rngL(77); const tg = []; for (let i = 0; i < 120; i++) { const side = r() < .5 ? -1 : 1, z = -60 - r() * 820; const c = new THREE.ConeGeometry(4 + r() * 2, 12 + r() * 6, 5); c.translate(side * (500 + (r() - .5) * 30), 56, z); tg.push(c); }
    MG.add(new THREE.Mesh(E.mergeGeometries(tg), mat('#1d3628', { roughness: 1, flatShading: true }))); }
  const lakeGeo = new THREE.PlaneGeometry(960, 840, 48, 42); lakeGeo.rotateX(-PI / 2);
  const lakeM = new THREE.MeshStandardMaterial({ color: '#2a6aa8', emissive: '#103a6a', emissiveIntensity: .7, roughness: .25, metalness: .15, flatShading: true });
  const lake = new THREE.Mesh(lakeGeo, lakeM); lake.position.set(0, 42.8, -455); MG.add(lake);
  const lake0 = lakeGeo.attributes.position.array.slice();
  function waveLake(t) { const a = lakeGeo.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = lake0[i * 3], z = lake0[i * 3 + 2]; a.setY(i, Math.sin(x * .03 + t * 1.2) * 1.2 + Math.sin(z * .05 - t * 2.4 + x * .01) * 1.4); }
    a.needsUpdate = true; lakeGeo.computeVertexNormals(); }
  // waterfall (front lip of the plateau, under the mountain)
  const fallTex = (() => { const c = canvas(64, 256), g = c.getContext('2d'); g.fillStyle = '#5aa6e0'; g.fillRect(0, 0, 64, 256);
    const r = rngL(9); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(235,248,255,${.25 + r() * .6})`; g.fillRect(r() * 64, r() * 256, 1 + r() * 3, 20 + r() * 60); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 1); return t; })();
  const fallM = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: .95, color: new THREE.Color(.85, .95, 1.0) });
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(170, 44), fallM); fall.position.set(0, 20, -28); MG.add(fall);
  // flood sheet
  const floodGeo = new THREE.PlaneGeometry(1, 1, 36, 70); floodGeo.rotateX(-PI / 2);
  const flood0 = floodGeo.attributes.position.array.slice();
  const floodM = new THREE.MeshStandardMaterial({ color: '#3d8ad0', roughness: .35, metalness: .1, emissive: '#1a4a80', emissiveIntensity: .9, flatShading: true, side: THREE.DoubleSide });
  const flood = new THREE.Mesh(floodGeo, floodM); flood.frustumCulled = false; MG.add(flood);
  const hwAt = zl => mix(80, 175, clamp((zl + 28) / 330));
  function setFlood(t, front, surge) {
    flood.visible = true; const a = floodGeo.attributes.position;
    for (let i = 0; i < a.count; i++) { const u = flood0[i * 3] + .5, v = flood0[i * 3 + 2] + .5;
      const zl = mix(-30, front, v), hw = hwAt(zl), xl = (u - .5) * 2 * hw * (1 - .25 * Math.pow(Math.abs(u - .5) * 2, 6) * 0);
      const y = .35 + Math.sin(xl * .35 + t * 3) * .12 + Math.sin(zl * .4 - t * 6) * .15 + surge * 2.6 * Math.exp(-Math.max(0, front - zl) / 7) + 9 * Math.exp(-(zl + 30) / 14);
      a.setXYZ(i, xl, y, zl); }
    a.needsUpdate = true; floodGeo.computeVertexNormals();
    foam.visible = true; foam.material.opacity = .9 * (.35 + .65 * surge);
    updParticles(foam, s => { const zl = front - s[1] * 3.5 - (s[3] < .3 ? s[2] * 20 : 0), hw = hwAt(zl), xl = (s[0] - .5) * 2 * hw; const p = LW(xl, .5 + s[2] * 3.2 * surge + Math.abs(Math.sin(t * 7 + s[3] * 20)) * .6 * surge, zl); return [p.x, p.y, p.z]; });
  }
  const foam = particles(420, '#eef8ff', 1.6, false, .9); mine.push(foam);
  const frontAt = t => t < 38.9 ? mix(-30, 238, Math.pow(lin(28.3, 38.9, t), .8)) : 238 + 62 * eOut(lin(38.9, 40.9, t));
  const surgeAt = t => t < 38.9 ? 1 : 1 - sm(38.9, 40.9, t);
  const STOPZ = MDIST - 27.6; // where the water stops (local z) ~ plaza edge

  // =================== SET: clock hands ===================
  tower.children.forEach(o => { if (o.isMesh && o.geometry.parameters && Math.abs(o.geometry.parameters.width - .35) < .01 && o.position.y > 35) o.visible = false; });
  const handM = mat('#1e1a18'); const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(0, 35, 5.2); minH.position.set(0, 35, 5.25);
  hourH.add(box(.42, 1.9, .1, handM, 0, .85, 0)); minH.add(box(.3, 2.8, .1, handM, 0, 1.25, 0)); tower.add(hourH); tower.add(minH);
  function setClock(h, m) { minH.rotation.z = -m / 60 * Math.PI * 2; hourH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; }

  // =================== CROWD ===================
  const CN = ['2,041', '365', '48', '730', '3', '1,200', '86', '5,000', '19', '640', '7', '300'];
  function kid(av, x, z, ry, pose) { place(av, x, 0, z, ry); poseAvatar(av, pose); }
  // world point from the plaza centre: a = along the mountain axis (+ toward town), b = across (+ = mountain's +x)
  const PZ = (a, b, y = 0) => V(FW.x * a + RT.x * b, y, FW.z * a + RT.z * b);
  const GIRL_RY = MRY + PI; // facing the mountain
  const HAND_PLAZA = PZ(-36, 0);
  const HAND_FACE = [-22, 108, 74]; // mountain-local palm centre at its face
  const handFace = (rise = curRise) => ML(HAND_FACE[0], HAND_FACE[1], HAND_FACE[2], rise);

  // =================== SKY ===================
  let dayK = 0, mtnFog = 1, lakeMoon = 0, dimFace = 0;
  const C = x => new THREE.Color(x);
  const DAY = { top: C('#3d7ad0'), mid: C('#8dbcec'), bot: C('#e4eefa'), fog: C('#cfdcec'), hs: C('#dfeaff'), hg: C('#8a8f9a') };
  function post() {
    if (mtnFog > 0) scene.fog.density = mix(scene.fog.density, .0011, mtnFog);
    if (dayK > 0) { const k = dayK, u = skyM.uniforms; u.top.value.lerp(DAY.top, k); u.mid.value.lerp(DAY.mid, k); u.bot.value.lerp(DAY.bot, k); u.stars.value *= 1 - k;
      scene.fog.color.lerp(DAY.fog, k); scene.fog.density = mix(scene.fog.density, .0012, k); hemi.color.lerp(DAY.hs, k); hemi.groundColor.lerp(DAY.hg, k); hemi.intensity = mix(hemi.intensity, 1.25, k);
      renderer.toneMappingExposure = mix(renderer.toneMappingExposure, .95, k); scene.userData.winMat.emissiveIntensity = mix(scene.userData.winMat.emissiveIntensity, .2, k);
      for (const l of lanterns) l.intensity = mix(l.intensity, 0, k); moon.material.opacity = moonCore.material.opacity = 0; sunGlow.material.opacity = mix(sunGlow.material.opacity, .5, k); }
    if (dimFace) { E.keyL.intensity *= .65; E.rimL.intensity *= .45; hemi.intensity *= .75; }
    if (lakeMoon) { const p = LW(-120, 330, -1100); moon.position.copy(p); moonCore.position.copy(p); moon.material.opacity = moonCore.material.opacity = 1; }
  }
  function badge(a) {
    return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4));
      hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .83); hg.scale(z * s, z * s); hg.rotate(-.04);
      hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-190, -62, 380, 124, 30); hg.fill(); hg.stroke();
      hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('THE END', 0, 6);
      hg.restore(); hg.textAlign = 'left'; };
  }

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 1.25, 'IN THIS TOWN,'], [1.3, 2.85, 'YOUR NUMBER COUNTS *DOWN*...'], [2.9, 4.25, 'TO YOUR *HERO DAY*.'],
    [4.3, 5.75, 'MINE HIT *ZERO*.'], [5.8, 7.45, 'SO DID THE *MOUNTAIN\'S*.'],
    [7.5, 8.85, 'EVERYONE *RAN*.'], [8.9, 10.55, 'THE *GOOSE* RAN FIRST.'],
    [10.6, 11.95, 'I *DIDN\'T* RUN.'], [12.0, 13.85, 'MY LEGS WERE TOO *SCARED*.'],
    [13.9, 15.45, 'IT REACHED *DOWN*...'], [15.5, 17.15, 'AND OPENED ITS *HAND*.'],
    [17.2, 18.65, 'I CLIMBED *ON*.'], [18.7, 20.35, 'UP... AND *UP*.'],
    [20.4, 22.15, 'ITS EYES WERE *CRYING*.'], [22.2, 24.45, '"I WAITED *10,000 YEARS*..."'], [24.5, 26.45, '"BUT I\'M JUST A *ROCK*."'],
    [26.5, 28.25, 'THEN I LOOKED *BEHIND* IT.'], [28.3, 29.75, 'A GIANT *LAKE*...'], [29.8, 31.65, '*SPILLING* TOWARD OUR TOWN!'],
    [31.7, 33.55, 'IT WAS NEVER *JUST* A ROCK.'], [33.6, 35.45, 'IT WAS HOLDING THE LAKE *BACK*.'],
    [35.5, 37.05, '"YOU *ARE* A HERO!"'], [37.1, 38.65, '"NOW... *SIT DOWN*!"'],
    [38.7, 39.95, 'IT *SAT*.'], [40.0, 41.55, 'THE WATER *STOPPED*.'], [41.6, 43.55, 'OUR BAKER WAS... *DISAPPOINTED*.'],
    [43.6, 45.55, 'OUR NUMBERS TURNED INTO *STARS*.'], [45.6, 47.75, 'NOW IT WAVES AT ME *EVERY MORNING*.'],
    [47.8, 49.35, 'HONK IS STILL *12*.'], [49.4, 51.0, 'HE\'S *FURIOUS*.'],
  ];
  const DURATION = 52.5;
  const SEGMENTS = [0, 4.3, 8.9, 13.9, 18.7, 22.2, 26.5, 31.7, 35.5, 40.0, 43.6, 47.8, 52.5];

  function frame(t) {
    for (const o of mine) o.visible = false; numI = 0; fall.visible = flood.visible = false;
    let flash = 0, fade = 0, extra = null, env = .35, shk = 0, bloomS = .6;
    dayK = 0; mtnFog = 1; lakeMoon = 0; dimFace = 0; curRise = 1; setClock(12, 3); dust.material.size = 1.8; motes.material.size = .45; sparks.material.size = .45;
    const front = frontAt(t), surge = surgeAt(t);
    const sat = t >= 39.0;
    const mtnStd = o => setMountain(Object.assign({ rise: 1, eyes: 1, arms: 1 }, o));
    const showFlood = () => { if (front > -29) setFlood(t, front, surge); };
    const mtn0 = (h = 62, o = {}) => { const top = MTOP(); const p = top.clone().add(V(0, 58, 0)); num(o.str || '0', p, h, { glow: 1.15, ...o }); return p; };
    const g0 = V(0, 0, 0);

    if (t < 2.9) { // A: frame 0 — the girl with her gold 0, the risen mountain with its giant 0 behind her
      const lt = t;
      mtnStd({ sad: .2 }); mtn0(62, { glow: 1.1 + .05 * Math.sin(t * 5) });
      heroAt(0, 0, MRY + .15, { expr: 'shock', pitch: -.18, armsOut: .2, bob: Math.sin(t * 3) * .02 });
      numOver(hero, '0', { h: 1.7, glow: 1.12 + .06 * Math.sin(t * 6) });
      [[-9, 6], [-14, -4], [-20, 3], [10, -8], [16, 2], [22, -6]].forEach(([a, b], j) => { const p = PZ(a, b); kid(crowd[j], p.x, p.z, GIRL_RY + (b * .015), { expr: 'shock', pitch: -.35, armsOut: j % 2 ? .25 : 0 }); numOver(crowd[j], CN[j], { h: 1.2 }); });
      cam(LC(3.0 - lt * .3, 1.0, 336.5 - lt * .5), LC(-18, 62 + lt * 2, 195), 72);
      keyFrom(3, 4, 4, 1.4, '#ffe1c0'); rim(ML(0, 300, 200), V(0, 5, 0), 2.6, '#7fe8ff');
      E.gold.position.copy(PZ(1.5, 0, 7.6)); E.gold.intensity = 8;
    } else if (t < 4.3) { // B: high crane over the crowd: numbers everywhere, all looking up at the mountain
      const lt = t - 2.9;
      mtnStd({}); mtn0(62);
      heroAt(0, 0, GIRL_RY, { expr: 'shock', pitch: -.4 }); numOver(hero, '0', { h: 1.8 });
      for (let j = 0; j < 12; j++) { const a = 4 + (j % 4) * 4.5 + (j > 7 ? 3 : 0), b = ((j * 7) % 12 - 5.5) * 2.6; const p = PZ(a, b);
        kid(crowd[j], p.x, p.z, GIRL_RY + b * .01, { expr: j % 3 ? 'shock' : 'worried', pitch: -.4 }); numOver(crowd[j], CN[j], { h: 1.3 }); }
      cam(LC(8.4 - lt, 14.2 - lt * .6, 372 - lt * 2), LC(-26, 62, 214), 60);
      keyFrom(-4, 8, 6, 1.3, '#ffe1c0'); rim(ML(0, 300, 200), V(0, 3, 0), 2.4, '#7fe8ff');
    } else if (t < 5.8) { // C: mine hit zero — close, pulse
      const lt = t - 4.3, pulse = 1 + .25 * Math.exp(-lt * 5) + .04 * Math.sin(t * 9);
      mtnStd({});
      heroAt(0, 0, MRY, { expr: 'worried', pitch: -.1, bob: -.03 });
      numOver(hero, '0', { h: 1.9, sx: pulse, sy: pulse, glow: 1.15 });
      doBurst(V(0, 7.6, 0).add(PZ(0, 0)), 1 - lin(0, .6, lt), 5); sparkAt(lt, V(0, 7.6, 0), 0, 2.4);
      cam(PZ(7.8 - lt * .4, -.8, 4.4), V(0, 5.6, 0), 50);
      keyFrom(-3, 3, 5, 1.5, '#ffe1c0'); rim(ML(0, 300, 200), V(0, 6, 0), 2.6, '#7fe8ff');
      E.gold.position.set(0, 7.6, 0).add(PZ(1.5, 0)); E.gold.intensity = 16 * Math.exp(-lt * 2) + 7;
    } else if (t < 7.5) { // D: so did the mountain's — telephoto tilt from its eyes to the giant 0
      const lt = t - 5.8, k = eIO(lin(0, 1.4, lt));
      mtnStd({ wide: .2 }); const np = mtn0(62, { glow: 1.15 + .05 * Math.sin(t * 6) });
      halo.visible = true; halo.position.copy(np).add(V(0, 0, -30)); halo.scale.setScalar(200); halo.material.color.setRGB(1.2, .75, .2); halo.material.opacity = .1;
      const eyeC = ML(0, EY, ER);
      cam(PZ(2, 2, 3), lerpV(eyeC, np.clone().add(V(0, -22, 0)), k), mix(16, 28, k));
      keyFrom(10, 10, 6, 1.0, '#cfd8ff'); rim(V(-260, 420, -900), ML(0, 100, 0), 2.2, '#9f7bff');
      sparks.visible = true; sparks.material.opacity = .7; sparks.material.size = 3; updParticles(sparks, s => { const life = (t * .3 + s[3]) % 1; const a = s[0] * 6.28, R = 20 + s[1] * 60; return [np.x + Math.cos(a) * R, np.y - 40 + life * 80, np.z + Math.sin(a) * R * .4]; });
    } else if (t < 8.9) { // E: everyone ran (toward camera, away from the mountain)
      const lt = t - 7.5;
      mtnStd({}); mtn0(62);
      for (let j = 0; j < 11; j++) { const b = ((j * 5) % 11 - 5) * 2.7, a0 = -10 - (j % 4) * 4.5, a = a0 + (t - 7.5) * (11 + (j % 3) * 2); const p = PZ(a, b);
        kid(crowd[j], p.x, p.z, MRY, { expr: j % 2 ? 'shock' : 'worried', walk: t * 17 + j, walkAmp: 1.1, armsUp: j % 3 === 0 ? .8 + .2 * Math.sin(t * 22 + j) : 0, bob: Math.abs(Math.sin(t * 17 + j)) * .3 });
        numOver(crowd[j], CN[j], { h: 1.2, dy: Math.abs(Math.sin(t * 17 + j)) * .3 }); }
      { const p = PZ(-4 + lt * 12, 4.5); place(baker, p.x, 0, p.z, MRY); baker.scale.setScalar(1.22); baguette.visible = true; poseAvatar(baker, { expr: 'shock', walk: t * 15, walkAmp: 1.0, bob: Math.abs(Math.sin(t * 15)) * .25 });
        baker.userData.armR.rotation.set(-2.6, 0, .2); numOver(baker, '*', { h: 1.6, top: 9.6 }); }
      cam(PZ(22, 1.5, 3.2), PZ(-30, -3, 10), 52);
      keyFrom(-4, 6, 6, 1.4, '#ffe1c0'); rim(ML(0, 300, 200), V(0, 3, 0), 2.4, '#7fe8ff');
      dust.visible = true; dust.material.opacity = .35; updParticles(dust, s => { const p = PZ(-12 + s[0] * 30 + lt * 8, (s[1] - .5) * 28, ((t * .9 + s[3]) % 1) * 1.5); return [p.x, p.y, p.z]; });
      shk = .05;
    } else if (t < 10.6) { // F: THE GOOSE RAN FIRST — sprinting at camera
      const lt = t - 8.9, a = 6 + lt * 9;
      mtnStd({});
      const gp = PZ(a, -.4);
      setGoose({ pos: gp, ry: MRY, s: 1.0, expr: 'shock', walk: t * 30, flap: .8 + .6 * Math.sin(t * 34), beak: .35 + .15 * Math.sin(t * 25), neck: .45, lean: .35, bob: Math.abs(Math.sin(t * 30)) * .2 });
      num('12', gp.clone().add(V(0, GOOSE_TOP + 1.1, 0)), 1.3, { rot: Math.sin(t * 20) * .1 });
      for (let j = 0; j < 7; j++) { const b = ((j * 5) % 7 - 3) * 3, aa = a - 12 - (j % 3) * 4; const p = PZ(aa, b);
        kid(crowd[j], p.x, p.z, MRY, { expr: 'shock', walk: t * 17 + j, walkAmp: 1.1, bob: Math.abs(Math.sin(t * 17 + j)) * .3 }); numOver(crowd[j], CN[j], { h: 1.1 }); }
      cam(PZ(a + 7, 1.4, 2.0), PZ(a, -.4, 3.4), 55);
      keyFrom(-3, 4, 5, 1.5, '#ffe1c0'); rim(ML(0, 300, 200), V(0, 3, 0), 2.4, '#7fe8ff');
      dust.visible = true; dust.material.opacity = .45; updParticles(dust, s => { const life = (t * 2 + s[3]) % 1; const p = PZ(a - .5 - life * 3, (s[0] - .5) * 1.4, .1 + life * .8 * s[1]); return [p.x, p.y, p.z]; });
      shk = .03;
    } else if (t < 12.0) { // G: I didn't run — alone in the empty plaza
      const lt = t - 10.6;
      mtnStd({}); mtn0(62);
      heroAt(0, 0, GIRL_RY, { expr: 'worried', pitch: -.3 }); numOver(hero, '0', { h: 2.0 });
      setGoose({ pos: PZ(26 + lt * 6, 10), ry: MRY, s: .9, expr: 'shock', walk: t * 30, flap: .8 }); // tiny goose escaping in the corner
      cam(LC(1.8, 5.3 + lt * .4, 351.3 - lt * 1.2), LC(-14.7, 60.7, 176.1), 65);
      keyFrom(-4, 8, 6, 1.3, '#ffe1c0'); rim(ML(0, 300, 200), V(0, 3, 0), 2.4, '#7fe8ff');
      dust.visible = true; dust.material.opacity = .25; updParticles(dust, s => { const p = PZ(-8 + s[0] * 20, (s[1] - .5) * 20, ((t * .3 + s[3]) % 1) * 1.2); return [p.x, p.y, p.z]; });
    } else if (t < 13.9) { // H: my legs were too scared — knees knocking, tilt up
      const lt = t - 12.0, k = eIO(lin(.7, 1.6, lt));
      mtnStd({});
      heroAt(0, 0, MRY + .15, { expr: lt > 1.0 ? 'shock' : 'worried', pitch: -.05, armsOut: .12 });
      const sh = Math.sin(t * 46);
      hero.userData.legL.rotation.set(sh * .12, 0, -.08 + sh * .1); hero.userData.legR.rotation.set(-sh * .12, 0, .08 - sh * .1);
      hero.userData.torso.position.x = sh * .03;
      numOver(hero, '0', { h: 1.6 });
      cam(PZ(6.5, -1.5, mix(1.6, 4.3, k)), V(0, mix(1.4, 5.6, k), 0), 50);
      keyFrom(-3, 3, 5, 1.5, '#ffe1c0'); rim(ML(0, 300, 200), V(0, 4, 0), 2.4, '#7fe8ff');
      shk = .015;
    } else if (t < 15.5) { // I: it reached down... (giant hand descending, from behind the girl)
      const lt = t - 13.9, k = eOut(lin(0, 1.55, lt));
      mtnStd({ arms: 1.4 });
      heroAt(0, 0, GIRL_RY, { expr: 'shock', pitch: -.5, armsOut: .2 });
      numOver(hero, '0', { h: 1.7 });
      const hp = HAND_PLAZA.clone(); hp.y = mix(70, 14, k);
      setHand(hp, { curl: .85, arm: .75 });
      cam(LC(-1.3, 3.3, 339.6 + lt * .6), LC(3.1, 21.8 + lt * 2, 263.8), 65);
      keyFrom(-4, 6, 6, 1.3, '#ffe1c0'); rim(ML(0, 300, 200), hp, 2.6, '#7fe8ff');
      rocks.visible = true; rocks.material.size = .9; updParticles(rocks, s => { const life = (t * .8 + s[3]) % 1; const p = hp.clone().add(PZ((s[0] - .5) * 20, (s[1] - .5) * 24, -life * 30)); return [p.x, p.y, p.z]; });
      shk = .04 + .03 * Math.sin(t * 30);
    } else if (t < 17.2) { // J: and opened its hand (lands palm-up, fingers uncurl)
      const lt = t - 15.5, land = eIn(lin(0, .22, lt)), open = eOut(lin(.35, 1.1, lt));
      mtnStd({ arms: 1.4 });
      heroAt(0, 0, GIRL_RY, { expr: lt > .5 ? 'shock' : 'worried', pitch: -.15, armsOut: .3 });
      numOver(hero, '0', { h: 1.5 });
      const hp = HAND_PLAZA.clone(); hp.y = mix(14, 2.5, land);
      setHand(hp, { curl: mix(.85, 0, open), arm: .75 });
      cam(LC(-12.5 + lt * .8, 8.5, 352), LC(8.9, 2.4, 280.2), 55);
      keyFrom(-4, 6, 6, 1.4, '#ffe1c0'); rim(ML(0, 300, 200), hp, 2.6, '#7fe8ff');
      if (lt > .22) { const e = eOut(lin(.22, 1.0, lt)); dust.visible = true; dust.material.opacity = .55 * (1 - lin(.5, 1.6, lt)); dust.material.size = 3;
        updParticles(dust, s => { const a = s[0] * 6.28, R = 10 + e * 14 * (.4 + s[1]); return [hp.x + Math.cos(a) * R, .3 + s[2] * 3 * e, hp.z + Math.sin(a) * R]; });
        shk = .3 * Math.exp(-(lt - .22) * 6); flash = .12 * Math.exp(-(lt - .22) * 9); }
    } else if (t < 18.7) { // K: I climbed on
      const lt = t - 17.2, hp = HAND_PLAZA.clone(); hp.y = 2.5;
      mtnStd({ arms: 1.4 });
      setHand(hp, { curl: 0, arm: .75 });
      // walk to fingertips (a = -16+33 = 17 -> palm edge ~ -16+13+18), climb, stand on the palm
      const w = lin(0, .45, lt), c = eIO(lin(.45, .95, lt)), s2 = eIO(lin(.95, 1.4, lt));
      const a = mix(-.5, -4.8, w) + mix(0, -3.5, c) + mix(0, -6, s2), y = mix(0, 5, c);
      heroAt(PZ(a, 0).x, PZ(a, 0).z, GIRL_RY, { expr: c > 0 && c < 1 ? 'determined' : 'smile', walk: (w < 1 || s2 > 0 && s2 < 1) ? t * 12 : 0, walkAmp: .6, armsUp: c > 0 && c < 1 ? .9 : 0, pitch: -.1 }, { y });
      numOver(hero, '0', { h: 1.4 });
      cam(PZ(-2, 17, 8), PZ(-9, 0, 4), 50);
      keyFrom(-4, 6, 6, 1.4, '#ffe1c0'); rim(ML(0, 300, 200), hp, 2.6, '#7fe8ff');
    } else if (t < 20.4) { // L: up... and up — the town shrinks below
      const lt = t - 18.7, k = eIn(lin(0, 1.7, lt)) * .85 + lin(0, 1.7, lt) * .15;
      mtnStd({ arms: 1.4 });
      const hp = HAND_PLAZA.clone(); hp.y = mix(2.5, 150, k);
      setHand(hp, { curl: .15, arm: .9 });
      const gp2 = hp.clone().add(PZ(14, 0)); heroAt(gp2.x, gp2.z, GIRL_RY + .3, { expr: 'shock', armsOut: .45, pitch: .35, bob: -.25 }, { y: hp.y + 2.5 });
      numOver(hero, '0', { h: 1.4 });
      cam(hp.clone().add(PZ(19, 4, 22 + k * 8)), hp.clone().add(PZ(13, -1, -2)), 60);
      keyFrom(-4, 6, 6, 1.4, '#ffe1c0'); rim(ML(0, 300, 200), hp, 2.6, '#7fe8ff');
      motes.visible = true; motes.material.opacity = .45; motes.material.size = .6; updParticles(motes, s => { const yy = hp.y - 10 + ((s[1] * 40 - t * 70) % 40 + 40) % 40 - 10; const p = hp.clone().add(PZ((s[0] - .5) * 40, (s[2] - .5) * 40)); return [p.x, yy, p.z]; });
    } else if (t < 22.2) { // M: its eyes were crying — over the girl's shoulder, a giant tear rolls
      const lt = t - 20.4;
      mtnStd({ sad: 1, tear: lin(.2, 1.7, lt), frown: .6, close: 1 });
      const hp = handFace(); setHand(hp, { curl: .1, arm: -.4 });
      heroAt(hp.x, hp.z, GIRL_RY - .15, { expr: 'worried', pitch: -.45 }, { y: hp.y + 2.5 });
      numOver(hero, '0', { h: 1.2 });
      cam(LC(-28 + lt * .5, 192, 89.7 - lt * .8), LC(-21, 186, 61.7), 65); dimFace = 1;
      keyFrom(3, 4, 6, 1.4, '#ffe1c0'); rim(ML(0, 140, 140), ML(-18, 120, 40), 2.0, '#7fe8ff');
      E.gold.position.copy(hp).add(V(0, 9, 0)); E.gold.intensity = 6;
    } else if (t < 24.5) { // N: "I waited 10,000 years..." — low angle on the whole face, mouth moves
      const lt = t - 22.2, talk = Math.abs(Math.sin(lt * 5.2)) * (lt < 2.0 ? 1 : 0);
      mtnStd({ sad: 1, tear: 1.2, mouth: talk * .9, frown: .5, close: 1 });
      const hp = handFace(); setHand(hp, { curl: .1, arm: -.4 });
      heroAt(hp.x, hp.z, GIRL_RY - .2, { expr: 'worried', pitch: -.5 }, { y: hp.y + 2.5 });
      numOver(hero, '0', { h: 1.2 });
      cam(LC(-29.9 + lt * .5, 191, 93.5 - lt * .8), LC(-6.9, 186, 46.7), 65); dimFace = 1;
      keyFrom(3, 4, 6, 1.3, '#d6e0ff'); rim(ML(0, 140, 140), ML(0, 110, 40), 2.0, '#7fe8ff');
      rocks.visible = true; rocks.material.size = 1.6; updParticles(rocks, s => { const life = (t * .5 + s[3]) % 1; const y = 130 - life * 60, x = (s[0] - .5) * 50; const p = ML(x, y, zAt(y, x) + 3 + s[2] * 4); return [p.x, p.y, p.z]; });
      shk = .03 * talk;
    } else if (t < 26.5) { // O: "But I'm just a rock." — close on her, the sad eye glowing behind
      const lt = t - 24.5, talk = Math.abs(Math.sin(lt * 5.5)) * (lt < 1.6 ? 1 : 0);
      mtnStd({ sad: 1, tear: 1.2, mouth: talk * .8, frown: .7, eyes: mix(1, .6, sm(1.2, 1.8, lt)), close: 1 });
      const hp = handFace(); setHand(hp, { curl: .1, arm: -.4 });
      heroAt(hp.x, hp.z, ryL(-13.6, 12.9) + .5, { expr: lt > 1.0 ? 'worried' : 'shock', pitch: -.15, yaw: .35 }, { y: hp.y + 2.5 });
      numOver(hero, '0', { h: 1.0, a: .9 });
      const hd = hp.clone().add(V(0, 2.5 + 5.6, 0));
      cam(LC(-35.6 + lt * .4, 189.7, 86.9 - lt * .4), LC(-19.4, 187.8, 71.7), 40);
      keyFrom(-3, 2, 5, 1.4, '#ffe1c0'); rim(ML(0, 140, 140), hd, 2.4, '#7fe8ff');
      E.gold.position.copy(hd).add(V(0, 2, 0)); E.gold.intensity = 5;
    } else if (t < 28.3) { // P: then I looked behind it — she turns, shocked
      const lt = t - 26.5, turn = eIO(lin(.15, .7, lt));
      mtnStd({ sad: .8, tear: 1.2, eyes: .7, close: 1 });
      const hp = handFace(); setHand(hp, { curl: .1, arm: -.4 });
      heroAt(hp.x, hp.z, GIRL_RY + mix(0, .9, turn), { expr: lt > .6 ? 'shock' : 'worried', pitch: -.25, yaw: mix(0, .5, turn), armsOut: lt > .7 ? .3 : 0 }, { y: hp.y + 2.5 });
      numOver(hero, '0', { h: 1.1 });
      const hd = hp.clone().add(V(0, 8, 0));
      cam(hd.clone().add(PZ(-6.5 + lt * .8, -4.5, -.6)), hd.clone().add(V(0, -.6, 0)), 46);
      keyFrom(-3, 2, 5, 1.4, '#ffe1c0'); rim(ML(0, 140, 140), hd, 2.4, '#7fe8ff');
    } else if (t < 29.8) { // Q: a giant lake... (over the mountain's shoulder)
      const lt = t - 28.3; env = .5; lakeMoon = 1;
      mtnStd({ sad: .8, eyes: .7 }); waveLake(t); fall.visible = true; fallTex.offset.y = -t * 1.6; showFlood();
      cam(LC(59.6 + lt * 3, 417.9, 149.2), LC(19.8, 6.9, -461.3), 60);
      keyFrom(-10, 10, 6, 1.0, '#cfd8ff'); rim(LW(-120, 330, -1100), ML(0, 40, -300), 2.4, '#bfe0ff');
      sparks.visible = true; sparks.material.opacity = .6; sparks.material.size = 2.5; updParticles(sparks, s => { const p = LW((s[0] - .5) * 900, 42, -60 - s[1] * 800); const tw = Math.max(0, Math.sin(t * 6 + s[3] * 40)); return tw > .6 ? [p.x, p.y, p.z] : [0, -500, 0]; });
      shk = .02;
    } else if (t < 31.7) { // R: spilling toward our town! (flood racing at the camera)
      const lt = t - 29.8; env = .7;
      mtnStd({ sad: .8, eyes: .8 }); fall.visible = true; fallTex.offset.y = -t * 1.6; showFlood();
      cam(LC(18, 34 - lt * 2, 215 - lt * 4), LC(0, 48, 20), 55);
      keyFrom(-10, 10, 6, 1.0, '#cfd8ff'); rim(V(-260, 420, -900), ML(0, 40, 100), 2.4, '#bfe0ff');
      shk = .1 + .04 * Math.sin(t * 13);
    } else if (t < 33.6) { // S: it was never just a rock — her realisation
      const lt = t - 31.7;
      mtnStd({ sad: .6, eyes: .8, close: 1 });
      const hp = handFace(); setHand(hp, { curl: .1, arm: -.4 });
      heroAt(hp.x, hp.z, GIRL_RY + .5, { expr: lt > .6 ? 'determined' : 'shock', pitch: -.15 }, { y: hp.y + 2.5 });
      numOver(hero, '0', { h: 1.4, glow: 1.1 + .1 * sm(.5, 1, lt) });
      const hd = hp.clone().add(V(0, 8, 0)); const a = .4 + lt * .25;
      const off = PZ(-Math.cos(a) * 9, Math.sin(a) * 9, -1.2);
      cam(hd.clone().add(off), hd.clone().add(V(0, .2, 0)), 46);
      keyFrom(-3, 2, 5, 1.5, '#ffe1c0'); rim(ML(0, 140, 140), hd, 2.4, '#7fe8ff');
      E.gold.position.copy(hd).add(V(0, 2.5, 0)); E.gold.intensity = 8 + 10 * sm(.5, 1, lt);
    } else if (t < 35.5) { // T: it was holding the lake back (side view: the cork lifted, water pouring under it)
      const lt = t - 33.6; env = .6; lakeMoon = 1;
      mtnStd({ sad: .5, eyes: .8 }); waveLake(t); fall.visible = true; fallTex.offset.y = -t * 1.6; showFlood();
      cam(LC(331.2 - lt * 6, 154, 348.1), LC(19.8, 80.2, -126.6), 60);
      keyFrom(-10, 10, 6, 1.0, '#cfd8ff'); rim(LW(-120, 330, -1100), ML(0, 40, 0), 2.4, '#bfe0ff');
      shk = .03;
    } else if (t < 37.1) { // U: "You ARE a hero!"
      const lt = t - 35.5;
      mtnStd({ sad: mix(.6, 0, sm(.5, 1.2, lt)), wide: sm(.5, 1.0, lt), eyes: 1, close: 1 });
      const hp = handFace(); setHand(hp, { curl: .1, arm: -.4 });
      heroAt(hp.x, hp.z, ryL(-.8, -.6), { expr: 'laugh', armsUp: .55 + .1 * Math.sin(t * 9), pitch: -.5, bob: .05 * Math.abs(Math.sin(t * 9)) }, { y: hp.y + 2.5 });
      numOver(hero, '0', { h: 1.3, glow: 1.2 });
      cam(LC(-32, 187.5, 86.7 + lt * .6), LC(3.4, 188.7, 31.8), 60); dimFace = 1;
      keyFrom(3, 4, 6, 1.4, '#ffe1c0'); rim(ML(0, 140, 140), ML(-18, 120, 40), 2.0, '#7fe8ff');
      E.gold.position.copy(hp).add(V(0, 11, 0)); E.gold.intensity = 10;
    } else if (t < 38.7) { // V: "Now... SIT DOWN!" — she points down, its eyes pop wide
      const lt = t - 37.1, pt = sm(.55, .75, lt);
      mtnStd({ wide: .5 + .5 * pt, eyes: 1, close: 1 });
      const hp = handFace(); setHand(hp, { curl: .1, arm: -.4 });
      heroAt(hp.x, hp.z, GIRL_RY - .25, { expr: 'determined', pitch: -.3 }, { y: hp.y + 2.5 });
      hero.userData.armR.rotation.set(mix(-.4, -2.4, pt), 0, .1); hero.userData.armL.rotation.set(0, 0, -.5); hero.userData.armR.rotation.x = mix(-.4, -1.1, pt) - .3 * pt;
      numOver(hero, '0', { h: 1.3, glow: 1.2 });
      const hd = hp.clone().add(V(0, 8, 0));
      cam(LC(-34, 190.8, 107 - lt), LC(-1.3, 183.9, 31), 60); dimFace = 1;
      keyFrom(-3, 2, 5, 1.5, '#ffe1c0'); rim(ML(0, 140, 140), hd, 2.4, '#7fe8ff');
      E.gold.position.copy(hd).add(V(0, 2.5, 0)); E.gold.intensity = 10;
      shk = pt * .06 * Math.exp(-(lt - .7) * 4) * (lt > .7 ? 1 : 0);
    } else if (t < 40.0) { // W: IT SAT. — wide from the town
      const lt = t - 38.7, drop = eIn(lin(.15, .55, lt)), bounce = lt > .55 ? Math.sin((lt - .55) * 18) * Math.exp(-(lt - .55) * 6) * .04 : 0;
      env = mix(.7, .5, sm(.6, 1.2, lt));
      setMountain({ rise: 1 - drop + bounce, eyes: 1, arms: 1, wide: .5 });
      fall.visible = drop < .9; fallTex.offset.y = -t * 1.6; showFlood();
      cam(LC(-4.7, 11.6, 290.8), LC(19.6, 65.7, -11.3), 60);
      keyFrom(-10, 10, 6, 1.0, '#cfd8ff'); rim(V(-260, 420, -900), ML(0, 40, 100), 2.4, '#bfe0ff');
      if (lt > .55) { const e = eOut(lin(.55, 1.3, lt)); dust.visible = true; dust.material.opacity = .5 * (1 - lin(.8, 1.3, lt)); dust.material.size = 16;
        updParticles(dust, s => { const a = s[0] * 6.28, R = 110 + e * 90 * (.3 + s[1]); const p = LW(Math.cos(a) * R, s[2] * 40 * e, Math.sin(a) * R); return [p.x, p.y, p.z]; });
        shk = .5 * Math.exp(-(lt - .55) * 4); flash = .25 * Math.exp(-(lt - .55) * 8); }
    } else if (t < 41.6) { // X: the water stopped — at the baker's toes, baguette ready
      const lt = t - 40.0; env = .5;
      setMountain({ rise: 0, eyes: 1, arms: 1 }); showFlood();
      const bp = PZ(-25.5, -2); place(baker, bp.x, 0, bp.z, GIRL_RY + .2); baker.scale.setScalar(1.22); baguette.visible = true;
      poseAvatar(baker, { expr: 'determined', pitch: -.05 }); baker.userData.armR.rotation.set(-2.7, 0, .15); baker.userData.armL.rotation.set(-.3, 0, -.6);
      numOver(baker, '*', { h: 1.5, top: 9.6 });
      cam(LC(10.9 - lt * .5, 7.7, 320.7), LC(-10.1, 6.8, 277.2), 55);
      keyFrom(-4, 6, 6, 1.4, '#ffe1c0'); rim(V(-260, 420, -900), bp, 2.2, '#7fd0ff');
      spray(t, front, surge);
    } else if (t < 43.6) { // Y: our baker was... disappointed
      const lt = t - 41.6, dn = eIO(lin(.4, 1.4, lt)); env = mix(.5, 1.6, sm(1.5, 2.0, lt) * 0);
      setMountain({ rise: 0, eyes: 1, arms: 1 }); showFlood();
      const bp = PZ(-25.5, -2); place(baker, bp.x, 0, bp.z, GIRL_RY + .2); baker.scale.setScalar(1.22); baguette.visible = true;
      poseAvatar(baker, { expr: lt > .5 ? 'worried' : 'determined', pitch: mix(-.05, .3, dn), bob: -.15 * dn });
      baker.userData.armR.rotation.set(mix(-2.7, -.2, dn), 0, mix(.15, .05, dn)); baker.userData.armL.rotation.set(-.1, 0, -.2);
      numOver(baker, '*', { h: 1.5, top: 9.6, dy: -.15 * dn });
      for (let j = 0; j < 5; j++) { const p = PZ(-14 + j * 2.5, (j - 2) * 4.5); kid(crowd[j], p.x, p.z, GIRL_RY, { expr: 'happy', pitch: -.1 }); numOver(crowd[j], CN[j], { h: 1.1 }); }
      const bh = bp.clone().add(V(0, 8.2, 0));
      cam(bh.clone().add(PZ(-6.8, .8, -1.4)), bh.clone().add(V(0, -.6, 0)), 46);
      keyFrom(-3, 3, 5, 1.5, '#ffe1c0'); rim(V(0, 30, 40), bh, 2.0, '#ffd0a0');
    } else if (t < 44.5) { // Z1: our numbers turned into stars — hers first
      const lt = t - 43.6, flip = lt > .25; env = mix(.6, 1.4, lin(0, .9, lt)); curRise = 0;
      setMountain({ rise: 0, eyes: 1, arms: 1, happy: .6, close: 1 });
      const hp = handFace(0); setHand(hp, { curl: .1, arm: -.4 });
      heroAt(hp.x, hp.z, GIRL_RY + PI - .3, { expr: flip ? 'happy' : 'shock', pitch: -.35, armsOut: flip ? .3 : 0 }, { y: hp.y + 2.5 });
      const pop = flip ? 1 + .55 * Math.exp(-(lt - .25) * 8) : 1;
      const np = numOver(hero, flip ? '*' : '0', { h: 1.8, sx: pop, sy: flip ? pop : mix(1, .15, sm(.1, .25, lt)), glow: 1.15 });
      if (flip) { doBurst(np.position, 1 - lin(.25, .8, lt), 6); sparkAt(lt, np.position, .25, 2.6); flash = .3 * Math.exp(-(lt - .25) * 9); }
      const hd = hp.clone().add(V(0, 8, 0));
      cam(hd.clone().add(PZ(10.5, 1.6, -1.2)), hd.clone().add(V(0, -.6, 0)), 50);
      keyFrom(-3, 3, 5, 1.5, '#ffe1c0'); rim(ML(0, 140, 140), hd, 2.4, '#ffc070');
      E.gold.position.copy(hd).add(V(0, 3, 0)); E.gold.intensity = flip ? 30 * Math.exp(-(lt - .25) * 2) + 8 : 6;
    } else if (t < 45.6) { // Z2: ...and the mountain's (dawn breaking)
      const lt = t - 44.5, flip = lt > .2; env = mix(1.4, 2, lin(0, 1.1, lt)); curRise = 0;
      setMountain({ rise: 0, eyes: 1, arms: 1, happy: 1, smile: 1 });
      const top = MTOP(), np = top.clone().add(V(0, 58, 0)); const pop = flip ? 1 + .3 * Math.exp(-(lt - .2) * 7) : 1;
      num(flip ? '*' : '0', np, flip ? 78 : 62, { sx: pop, sy: flip ? pop : mix(1, .15, sm(.05, .2, lt)), glow: 1.15 });
      halo.visible = true; halo.position.copy(np).add(V(0, 0, -30)); halo.scale.setScalar(300); halo.material.color.setRGB(1.2, .75, .2); halo.material.opacity = flip ? .45 : .2;
      if (flip) { flash = .3 * Math.exp(-(lt - .2) * 8); doBurst(np, 1 - lin(.2, .8, lt), 160); }
      cam(PZ(4, 4, 2.5), ML(0, 190, 0, 0), 40);
      keyFrom(10, 10, 6, 1.2, '#ffd8b0'); rim(V(300, 120, -900), ML(0, 100, 0, 0), 2.4, '#ffb070');
      sparks.visible = true; sparks.material.opacity = .8; sparks.material.size = 3.5; updParticles(sparks, s => { const life = (t * .3 + s[3]) % 1; const a = s[0] * 6.28, R = 25 + s[1] * 70; return [np.x + Math.cos(a) * R, np.y - 50 + life * 100, np.z + Math.sin(a) * R * .4]; });
    } else if (t < 47.8) { // AA: now it waves at me every morning (day)
      const lt = t - 45.6; env = 2; dayK = 1; curRise = 0; setClock(7, 30);
      setMountain({ rise: 0, eyes: 1, arms: 1, happy: 1, smile: 1, wave: t * 3.2 });
      mtn0(70, { str: '*', glow: 1.05 });
      heroAt(0, 0, GIRL_RY + .3, { expr: 'laugh', wave: t * 9, pitch: -.3 });
      numOver(hero, '*', { h: 1.8, rot: Math.sin(t * 2) * .08 });
      for (let j = 0; j < 4; j++) { const p = PZ(-4 - j * 3, (j % 2 ? 1 : -1) * (7 + j * 2)); kid(crowd[j + 4], p.x, p.z, GIRL_RY, { expr: 'happy', wave: t * 8 + j }); numOver(crowd[j + 4], CN[j + 4], { h: 1.1 }); }
      cam(LC(2.6, 1.7, 339.9 - lt * .5), LC(-.2, 49.4, 202.5), 60);
      keyFrom(-4, 6, 6, 1.3, '#fff0dd'); rim(V(300, 120, -900), V(0, 4, 0), 2.0, '#ffd0a0');
    } else if (t < 49.4) { // AB: Honk is still 12 (glaring at her star)
      const lt = t - 47.8; env = 2; dayK = 1; curRise = 0; setClock(7, 32);
      setMountain({ rise: 0, eyes: 1, happy: 1, smile: 1 });
      heroAt(...[PZ(0, -2.2)].map(p => [p.x, p.z])[0], ryL(.5, 1), { expr: 'smile', pitch: .2 });
      numOver(hero, '*', { h: 1.7 });
      const gp = PZ(0, 2.4); setGoose({ pos: gp, ry: GIRL_RY + PI - 1.3, s: 1.0, expr: 'angry', neck: -.35, hp: -.4, hy: -.2 });
      num('12', gp.clone().add(V(0, GOOSE_TOP + 1.2, 0)), 1.5, { sx: 1 + .25 * Math.exp(-lt * 6), sy: 1 + .25 * Math.exp(-lt * 6) });
      cam(LC(7.5, 4.1, 339.4 - lt * .3), LC(-3.3, 4.6, 319), 50);
      keyFrom(-4, 6, 6, 1.4, '#fff0dd'); rim(V(300, 120, -900), V(0, 4, 0), 2.0, '#ffd0a0');
    } else { // AC: he's FURIOUS — honk into the camera. THE END
      const lt = t - 49.4; env = 2; dayK = 1; curRise = 0; setClock(7, 33);
      setMountain({ rise: 0, eyes: 1, happy: 1, smile: 1 });
      const hk = honk(t, 20) * (lt > .2 ? 1 : 0);
      const gp = PZ(0, 2.4); setGoose({ pos: gp, ry: MRY, s: 1.0, expr: 'angry', beak: .15 + hk, neck: .25 - hk * .3, hp: .1, flap: .6 + .4 * Math.sin(t * 24), bob: hk * .2 });
      num('12', gp.clone().add(V(0, GOOSE_TOP + 1.2, 0)), 1.5, { rot: Math.sin(t * 30) * .12 * (hk > .1 ? 1 : .3) });
      heroAt(...[PZ(-6, -3)].map(p => [p.x, p.z])[0], MRY, { expr: 'laugh', bob: Math.abs(Math.sin(t * 10)) * .06 });
      numOver(hero, '*', { h: 1.6 });
      cam(PZ(6.2 - lt * .3, 2.5, 4.6), gp.clone().add(V(0, 3.6, 0)).add(PZ(0, -.9)), 48);
      keyFrom(-3, 4, 6, 1.5, '#fff0dd'); rim(V(300, 120, -900), gp, 2.0, '#ffd0a0');
      shk = hk * .04;
      extra = badge(lin(.8, 1.2, lt));
      fade = lin(52.2, 52.5, t) * .6;
    }
    return { flash, fade, extra, env, shk, bloomS, post };
  }
  function spray(t, front, surge) {
    dust.visible = true; dust.material.opacity = .45 * surge + .1; dust.material.size = .5;
    updParticles(dust, s => { const zl = front - s[1] * 2, hw = hwAt(zl), xl = (s[0] - .5) * 30 - 30; const life = (t * 1.5 + s[3]) % 1;
      const p = LW(xl, .4 + Math.sin(life * PI) * (.6 + s[2]) * (.3 + surge), zl + life * .8); return [p.x, p.y, p.z]; });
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
  function applyEnv(r) { E.setEnv(r.env ?? 0); (r.post || (() => {}))(); E.bloom.strength = r.bloomS ?? .6; E.camera.updateMatrixWorld(); }
  function thumb(o = {}) { E.hideAll(); const r = frame(o.t ?? 21.6); applyEnv(r);
    coverText([['THE MOUNTAIN', .125, 112, '#ffffff'], ['WAS CRYING?!', .2, 140, '#ffd83a']], 'PART 2'); }
  return { CAPS, DURATION, SEGMENTS, frame, thumb };
}
