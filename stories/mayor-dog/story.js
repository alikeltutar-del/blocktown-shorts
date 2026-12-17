// Story: In This Town, the Clock Tower Picks the Mayor... It Picked My Dog (standalone)
// Every year a golden beam from the clock tower picks the new mayor. This year it slid past the narrator (boy, auburn spiky hair,
// blue jacket) and landed on his dog Waffles (golden, floppy ears, eats socks). The old mayor fainted; his top hat landed on Waffles.
// Waffles' rules: belly rubs, no baths, throw every ball. At the balloon festival the big balloon broke loose with the old mayor inside.
// Nobody could reach the rope... except Waffles, who thought it was a toy and never lets go. The boy grabbed Waffles, the whole town
// grabbed the boy: tug of war. Waffles won, the old mayor bowed to a dog. One year later the beam picked... the cat.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV,
    scene, skyM, hemi, renderer, lanterns, moon, moonCore, sunGlow, crowd, makeAvatar, poseAvatar, blob, glowSprite, dust, motes, sparks,
    updParticles, tower, canvas, gold, dotT } = E;
  const mine = [];
  const reg = o => { scene.add(o); mine.push(o); return o; };
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)), m); o.position.set(x, y, z); return o; };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

  // =================== CLOCK + BEAM ===================
  let clockFace = null; tower.traverse(o => { if (o.isMesh && o.geometry.type === 'CircleGeometry') clockFace = o; });
  const CLOCK = V(0, 35, -44.6);
  const beamG = reg(new THREE.Group());
  const coneGeo = new THREE.CylinderGeometry(1.0, 3.1, 1, 36, 1, true); coneGeo.translate(0, -.5, 0);
  const coreGeo = new THREE.CylinderGeometry(.35, 1.3, 1, 24, 1, true); coreGeo.translate(0, -.5, 0);
  const bm = (o) => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.08, .42), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
  const beamOuter = new THREE.Mesh(coneGeo, bm(.16)), beamCore = new THREE.Mesh(coreGeo, bm(.22)); beamG.add(beamOuter); beamG.add(beamCore);
  const spot = reg(new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), new THREE.MeshBasicMaterial({ map: dotT, color: new THREE.Color(1.5, 1.1, .45), transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
  spot.rotation.x = -Math.PI / 2;
  const clockGlow = reg(glowSprite(new THREE.Color(1.6, 1.2, .55), 10)); clockGlow.position.copy(CLOCK).add(V(0, 0, .8));
  const _q = new THREE.Quaternion();
  function setBeam(tg, k = 1, t = 0) {
    if (k <= 0) return;
    beamG.visible = spot.visible = clockGlow.visible = true;
    const d = tg.clone().sub(CLOCK), len = d.length(); beamG.position.copy(CLOCK);
    beamG.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); beamOuter.scale.set(1, len, 1); beamCore.scale.set(1, len, 1);
    const fl = 1 + .06 * Math.sin(t * 9) + .04 * Math.sin(t * 23);
    beamOuter.material.opacity = .12 * k * fl; beamCore.material.opacity = .15 * k * fl;
    spot.position.set(tg.x, .07, tg.z); spot.material.opacity = .6 * k;
    clockGlow.material.opacity = .18 * k;
    gold.position.set(tg.x, 9, tg.z + 2); gold.intensity = 32 * k; gold.distance = 40;
    if (clockFace) clockFace.material.emissiveIntensity = .5 + .12 * k;
    beamState = { tg: tg.clone(), k, t };
  }
  let beamState = null;
  // after the camera is set: hide the cone if the camera is inside/near it, cull motes near the camera
  function finishBeam() {
    if (!beamState) return; const { tg, k, t } = beamState; beamState = null;
    const cp = E.camera.position, ax = tg.clone().sub(CLOCK), L = ax.length(); ax.normalize();
    const s = clamp(cp.clone().sub(CLOCK).dot(ax) / L), onAx = CLOCK.clone().add(ax.clone().multiplyScalar(s * L)), dist = cp.distanceTo(onAx), rad = mix(1.0, 3.1, s);
    const vis = sm(rad + .8, rad + 4, dist); beamOuter.material.opacity *= vis; beamCore.material.opacity *= vis; beamG.visible = vis > .01;
    motes.visible = true; motes.material.opacity = .8 * k;
    updParticles(motes, q => { const life = (t * (.25 + q[2] * .2) + q[3]) % 1; const p = CLOCK.clone().lerp(tg, .35 + .65 * life);
      const a = q[0] * 6.283, r = (.4 + 2.4 * life) * Math.sqrt(q[1]); const v = [p.x + Math.cos(a) * r, p.y + .3, p.z + Math.sin(a) * r];
      return Math.hypot(v[0] - cp.x, v[1] - cp.y, v[2] - cp.z) < 6 ? [0, -500, 0] : v; });
  }

  // =================== HATS ===================
  const blackM = mat('#17141c', { roughness: .45 }), goldM = new THREE.MeshStandardMaterial({ color: '#e0b23a', roughness: .35, metalness: .6, emissive: '#5a3a00', emissiveIntensity: .3 });
  function makeHat() { const g = new THREE.Group();
    g.add(RB(1.15, 1.25, 1.15, blackM, 0, .68, 0, .08)); g.add(RB(1.8, .12, 1.8, blackM, 0, .06, 0, .05)); g.add(box(1.17, .24, 1.17, goldM, 0, .26, 0)); return g; }

  // =================== HERO ===================
  const hero = makeAvatar({ seed: 71, skin: '#f1c8a0', hair: 'spiky', hairColor: '#7a3416', iris: '#2f6a3a',
    shirt: { style: 'jacket', base: '#2f6fd6', inner: '#ffffff', trim: '#1d4a9a', emblem: '#ffd23a' }, sleeve: '#2f6fd6', pants: '#33333d', shoes: '#ff5a3a' });
  hero.userData.baseScale = 1; const heroBlob = blob(hero, 3.2); reg(hero);
  function heroAt(x, y, z, ry, pose, o = {}) { place(hero, x, y, z, ry); hero.rotation.set(o.pitch || 0, ry, o.roll || 0); poseAvatar(hero, pose); heroBlob.visible = y < .3; }

  // =================== OLD MAYOR ===================
  const mayor = makeAvatar({ seed: 61, skin: '#f2c9a5', hair: 'swoop', hairColor: '#d9d9d9', iris: '#3a5a8a',
    shirt: { style: 'jacket', base: '#5b2d86', inner: '#ffffff', trim: '#d4a72c', emblem: '#d4a72c' }, sleeve: '#5b2d86', pants: '#2a2238', shoes: '#111' });
  mayor.userData.baseScale = 1.15; mayor.rotation.order = 'YXZ'; hero.rotation.order = 'YXZ'; const mayorBlob = blob(mayor, 3.4); reg(mayor);
  { const hd = mayor.userData.head; hd.add(RB(1.15, .3, .18, mat('#e6e6e6'), 0, .5, .76, .1));
    const tr = mayor.userData.torso; const ch = box(1.5, .1, .06, goldM, 0, .62, .53); tr.add(ch);
    const md = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .08, 20), goldM); md.rotation.x = Math.PI / 2; md.position.set(0, .2, .56); tr.add(md); }
  const mHat = makeHat(); mHat.position.set(0, 1.5, -.02); mayor.userData.head.add(mHat);
  function mayorAt(x, y, z, ry, pose, o = {}) { place(mayor, x, y, z, ry); mayor.rotation.set(o.pitch || 0, ry, o.roll || 0); poseAvatar(mayor, pose); mHat.visible = !!o.hat; mayorBlob.visible = !o.noBlob; }
  const fHat = reg(makeHat()); fHat.userData.baseScale = 1.15;

  // =================== WAFFLES (dog) ===================
  const furM = mat('#d9a24a', { roughness: .85 }), lightM = mat('#f6dfb2', { roughness: .85 }), earM = mat('#8a5326', { roughness: .85 }),
    noseM = mat('#1a1410', { roughness: .3 }), tongueM = mat('#ff6f8e', { roughness: .5 }), redM = mat('#d8343a', { roughness: .6 });
  const dogFaces = {};
  function dogFace(expr) {
    if (dogFaces[expr]) return dogFaces[expr];
    const c = canvas(512, 256), g = c.getContext('2d'); g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = '#2a160a', ex = [70, 186], ey = 72;
    const look = { focus: [0, -.85], up: [0, -.9], side: [.7, 0] }[expr] || [0, .1];
    for (let i = 0; i < 2; i++) { const x = ex[i], sg = i ? 1 : -1;
      if (expr === 'joy' || expr === 'proud') {
        g.strokeStyle = ink; g.lineWidth = 10; g.beginPath();
        if (expr === 'joy') { g.moveTo(x - 26, ey + 10); g.quadraticCurveTo(x, ey - 24, x + 26, ey + 10); }
        else { g.moveTo(x - 26, ey + 2); g.quadraticCurveTo(x, ey + 18, x + 26, ey + 2); }
        g.stroke();
      } else {
        const k = expr === 'shock' ? 1.15 : 1;
        g.save(); g.translate(x, ey); g.scale(k, k);
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 27, 31, 0, 0, 7); g.fill();
        g.save(); g.beginPath(); g.ellipse(0, 0, 27, 31, 0, 0, 7); g.clip();
        const pr = expr === 'shock' ? 9 : 19, px = look[0] * 9, py = look[1] * 12;
        const gr = g.createLinearGradient(0, -20, 0, 24); gr.addColorStop(0, '#1a0c04'); gr.addColorStop(.6, '#6a3d18'); gr.addColorStop(1, '#c98c4a');
        g.fillStyle = gr; g.beginPath(); g.arc(px, py + 3, pr, 0, 7); g.fill();
        g.fillStyle = '#0d0604'; g.beginPath(); g.arc(px, py + 3, pr * .5, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .35, py - pr * .3, pr * .36, 0, 7); g.fill(); g.beginPath(); g.arc(px + pr * .35, py + pr * .45, pr * .16, 0, 7); g.fill();
        if (expr === 'determined' || expr === 'focus') { g.fillStyle = '#d9a24a'; g.beginPath(); g.moveTo(-40, -40); g.lineTo(40, -40); g.lineTo(40 * -sg, -12); g.lineTo(-40 * -sg, -26); g.fill(); }
        g.restore();
        g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 27, 31, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
        g.restore();
      }
      // brows
      g.strokeStyle = '#7a4a1e'; g.lineWidth = 9; g.beginPath();
      if (expr === 'determined' || expr === 'focus') { g.moveTo(x - sg * 26, ey - 46); g.lineTo(x + sg * 22, ey - 32); }
      else if (expr === 'shock') { g.moveTo(x - 20, ey - 54); g.quadraticCurveTo(x, ey - 64, x + 20, ey - 54); }
      else if (expr === 'sad') { g.moveTo(x - sg * 22, ey - 34); g.lineTo(x + sg * 22, ey - 48); }
      else { g.moveTo(x - 20, ey - 44); g.quadraticCurveTo(x, ey - 52, x + 20, ey - 44); }
      g.stroke();
    }
    return (dogFaces[expr] = T(c));
  }
  const dog = reg(new THREE.Group()); dog.rotation.order = 'YXZ'; const dogBlob = blob(dog, 3.0);
  const dBody = new THREE.Group(); dBody.position.set(0, 1.35, 0); dog.add(dBody);
  dBody.add(RB(1.7, 1.45, 2.8, furM, 0, .55, 0, .38)); dBody.add(RB(1.25, .2, 2.1, lightM, 0, -.17, .05, .08)); dBody.add(RB(1.25, 1.0, .3, lightM, 0, .5, 1.33, .12));
  const dLegs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const g = new THREE.Group(); g.position.set(sx * .5, .05, sz * .95); dBody.add(g);
    g.add(RB(.5, 1.3, .55, furM, 0, -.6, 0, .12)); g.add(RB(.56, .25, .7, lightM, 0, -1.25, .08, .08)); return g; });
  const dTail = new THREE.Group(); dTail.position.set(0, 1.0, -1.3); dBody.add(dTail); dTail.add(RB(.32, .32, 1.25, furM, 0, 0, -.55, .12)); dTail.add(RB(.34, .34, .35, lightM, 0, 0, -1.15, .1));
  const dHead = new THREE.Group(); dHead.position.set(0, 1.3, 1.45); dBody.add(dHead);
  dHead.add(RB(1.55, 1.4, 1.35, furM, 0, .45, .25, .34)); dHead.add(RB(.98, .62, .8, lightM, 0, 0, 1.0, .22)); dHead.add(RB(.42, .3, .24, noseM, 0, .26, 1.42, .1));
  dHead.add(RB(.6, .5, .2, lightM, 0, .98, .9, .1)); // forehead blaze
  const dJaw = new THREE.Group(); dJaw.position.set(0, -.28, .72); dHead.add(dJaw); dJaw.add(RB(.86, .22, .68, lightM, 0, -.04, .32, .08));
  const dTongue = RB(.38, .58, .1, tongueM, 0, -.3, .6, .05); dJaw.add(dTongue);
  const dFaceM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); const dFace = new THREE.Mesh(new THREE.PlaneGeometry(1.48, .74), dFaceM); dFace.position.set(0, .78, .93); dHead.add(dFace);
  const dEars = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .8, .98, .25); dHead.add(g); g.add(RB(.24, 1.05, .66, earM, s * .06, -.45, 0, .1)); return g; });
  const dMouthA = new THREE.Object3D(); dMouthA.position.set(0, -.15, 1.45); dHead.add(dMouthA);
  const dRearA = new THREE.Object3D(); dRearA.position.set(0, .2, -1.55); dBody.add(dRearA);
  const dHat = makeHat(); dHat.scale.setScalar(.72); dHat.position.set(0, 1.12, .2); dHead.add(dHat);
  // sock (in mouth)
  const sockTex = (() => { const c = canvas(64, 128), g = c.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e0453a'; g.fillRect(0, i * 16, 64, 16); } return T(c); })();
  const sockM = new THREE.MeshStandardMaterial({ map: sockTex, roughness: .9 });
  const sock = new THREE.Group(); sock.position.set(.35, -.05, .45); dJaw.add(sock); sock.add(RB(.3, 1.0, .2, sockM, 0, -.5, 0, .08)); sock.add(RB(.3, .24, .55, sockM, 0, -1.0, .18, .08));
  // mayor sash
  const sashLbl = (() => { const c = canvas(256, 96), g = c.getContext('2d'); g.fillStyle = '#d8343a'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 256, 8); g.fillRect(0, 88, 256, 8);
    g.font = 'bold 58px Pop'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe27a'; g.fillText('MAYOR', 128, 52); return T(c); })();
  const sash = new THREE.Group(); dBody.add(sash);
  sash.add(RB(1.76, 1.52, .6, redM, 0, .55, .35, .3));
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.6, .5), new THREE.MeshStandardMaterial({ map: sashLbl, roughness: .7 })); p.position.set(s * .885, .58, .35); p.rotation.y = s * Math.PI / 2; p.rotation.z = 0; sash.add(p); }
  function setDog(p) {
    dog.visible = true; dog.scale.setScalar(p.s ?? .9); dog.position.copy(p.pos); dog.rotation.set(p.pitch || 0, p.ry || 0, p.roll || 0);
    const tx = dogFace(p.expr || 'happy'); if (dFaceM.map !== tx) { dFaceM.map = tx; dFaceM.needsUpdate = true; }
    dBody.position.set(0, 1.35 + (p.bob || 0), 0); dBody.rotation.set(0, 0, 0);
    const w = p.run || 0, ra = p.runAmp ?? .8;
    dLegs.forEach((g, i) => { const front = i < 2; g.rotation.set(p.run ? Math.sin(w + (front ? 0 : Math.PI) + (i % 2) * .5) * ra : 0, 0, 0); });
    if (p.sit) { dBody.rotation.x = -.55; dBody.position.y = 1.15 + (p.bob || 0); dBody.position.z = -.25; dLegs[0].rotation.x = dLegs[1].rotation.x = .55; dLegs[2].rotation.x = dLegs[3].rotation.x = -.9; }
    if (p.legs != null) dLegs.forEach((g, i) => g.rotation.x = p.legs + Math.sin((p.wiggle || 0) + i * 1.7) * (p.wiggleAmp || 0));
    if (p.stretch) { dLegs[0].rotation.x = dLegs[1].rotation.x = -1.2 * p.stretch; dLegs[2].rotation.x = dLegs[3].rotation.x = 1.1 * p.stretch; }
    dTail.rotation.set(.75 + (p.tailUp || 0), Math.sin(p.wag || 0) * (p.wagAmp ?? .6), 0);
    dHead.rotation.set(p.hp || 0, p.hy || 0, p.hr || 0);
    dJaw.rotation.x = p.jaw ?? .25; dTongue.scale.set(1, 1, 1); dHat.position.y = 1.12; dTongue.visible = p.tongue ?? true; dTongue.rotation.x = Math.sin(p.pant || 0) * .15;
    const eu = p.ears || 0; dEars.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.set(0, 0, s * (.12 + eu * 1.0) + Math.sin(p.flop || 0) * .12 * s); });
    dHat.visible = !!p.hat; sash.visible = !!p.sash; sock.visible = !!p.sock; if (p.sock) sock.rotation.set(Math.sin(p.sockSw || 0) * .4, 0, Math.cos((p.sockSw || 0) * .8) * .3);
    dogBlob.visible = !p.noBlob;
  }
  // place the dog so that its mouth / rear is exactly at a world point
  const _w = V(0, 0, 0);
  function dogMouthAt(p, target) { setDog({ ...p, pos: V(0, 0, 0) }); dog.updateMatrixWorld(true); dMouthA.getWorldPosition(_w); dog.position.copy(target).sub(_w); dog.updateMatrixWorld(true); }
  const dogRear = () => { dog.updateMatrixWorld(true); return dRearA.getWorldPosition(V(0, 0, 0)); };

  // =================== MITTENS (cat) ===================
  const catFaces = {};
  function catFace(expr) {
    if (catFaces[expr]) return catFaces[expr];
    const c = canvas(256, 256), g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
    const ex = [70, 186], ey = 104, ink = '#0e0c10';
    for (let i = 0; i < 2; i++) { const x = ex[i], sg = i ? 1 : -1;
      if (expr === 'wink' && i === 1) { g.strokeStyle = '#d8f0a0'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 26, ey + 4); g.quadraticCurveTo(x, ey - 16, x + 26, ey + 4); g.stroke(); continue; }
      g.fillStyle = '#b8f04a'; g.beginPath(); g.ellipse(x, ey, 30, 30, 0, 0, 7); g.fill();
      g.fillStyle = '#101008'; g.beginPath(); g.ellipse(x + 3, ey + 4, 7, 22, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8, ey - 4, 6, 0, 7); g.fill();
      // smug lid
      g.fillStyle = '#3b3846'; g.beginPath(); g.moveTo(x - 34, ey - 40); g.lineTo(x + 34, ey - 40); g.lineTo(x + 34, ey - 2 + sg * 4); g.lineTo(x - 34, ey - 2 - sg * 4); g.fill();
      g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 32, ey - 2 - sg * 4); g.lineTo(x + 32, ey - 2 + sg * 4); g.stroke();
    }
    g.fillStyle = '#ff8fb0'; g.beginPath(); g.moveTo(116, 150); g.lineTo(140, 150); g.lineTo(128, 164); g.fill();
    g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 164); g.quadraticCurveTo(120, 180, 108, 172); g.moveTo(128, 164); g.quadraticCurveTo(136, 180, 150, 170); g.stroke();
    g.strokeStyle = '#f2f2f2'; g.lineWidth = 3; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(128 + s * 44, 160 + k * 9); g.lineTo(128 + s * 112, 150 + k * 16); g.stroke(); }
    return (catFaces[expr] = T(c));
  }
  const catM = mat('#3b3846', { roughness: .8 }), catW = mat('#f4f1ea', { roughness: .8 });
  const cat = reg(new THREE.Group()); const catBlob = blob(cat, 2.0);
  cat.add(RB(1.3, 1.6, 1.4, catM, 0, .95, 0, .45)); cat.add(RB(.9, 1.0, .2, catW, 0, 1.0, .68, .1));
  for (const s of [-1, 1]) cat.add(RB(.4, .3, .5, catW, s * .32, .15, .6, .1));
  const catHead = new THREE.Group(); catHead.position.set(0, 2.05, .15); cat.add(catHead);
  catHead.add(RB(1.4, 1.15, 1.15, catM, 0, .45, 0, .34));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.32, .62, 4), catM); e.position.set(s * .45, 1.2, -.05); e.rotation.set(0, Math.PI / 4, s * -.25); catHead.add(e);
    const ei = new THREE.Mesh(new THREE.ConeGeometry(.18, .36, 4), mat('#ff9fb8')); ei.position.set(s * .45, 1.17, .1); ei.rotation.set(0, Math.PI / 4, s * -.25); catHead.add(ei); }
  const cFaceM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); const cFace = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), cFaceM); cFace.position.set(0, .4, .585); catHead.add(cFace);
  const catTail = new THREE.Group(); catTail.position.set(.3, .4, -.6); cat.add(catTail);
  for (let i = 0; i < 5; i++) { const s = RB(.26, .5, .26, catM, Math.sin(i * .5) * .3, .25 + i * .42, -.15 * i + .05 * i * i, .1); catTail.add(s); }
  const crate2 = reg(RB(2.2, 1.7, 2.2, mat('#8a5a2b', { roughness: .9 }), 0, .85, 0, .1)); { const pl = mat('#6a4220', { roughness: .9 }); for (const y of [.25, 1.45]) crate2.add(box(2.25, .25, 2.25, pl, 0, y - .85, 0)); }
  function setCat(p) { cat.visible = true; cat.position.copy(p.pos); cat.rotation.set(0, p.ry || 0, 0); cat.scale.setScalar(p.s ?? .95);
    const tx = catFace(p.expr || 'smug'); if (cFaceM.map !== tx) { cFaceM.map = tx; cFaceM.needsUpdate = true; }
    catHead.rotation.set(p.hp || 0, p.hy || 0, p.hr || 0); catTail.rotation.set(0, 0, Math.sin(p.t * 2) * .15); catBlob.visible = p.pos.y < .2; }

  // =================== STAGE ===================
  const STZ = -18, STY = 1.4;
  const stage = reg(new THREE.Group()); stage.position.set(0, 0, STZ);
  { const wd = mat('#7a5232', { roughness: .9 }), wd2 = mat('#5e3d24', { roughness: .9 });
    stage.add(box(14, STY, 6.5, wd, 0, STY / 2, 0)); for (let i = 0; i < 7; i++) stage.add(box(.08, .02, 6.5, wd2, -6 + i * 2, STY + .01, 0));
    stage.add(box(14.1, 1.0, .12, redM, 0, STY - .55, 3.3));
    for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.55, .9, 3), i % 2 ? mat('#ffd23a') : redM); f.position.set(-6.4 + i * 1.6, STY - 1.25, 3.38); f.rotation.set(Math.PI, 0, 0); stage.add(f); }
    for (const s of [-1, 1]) { stage.add(box(.25, 7, .25, mat('#3a2a1e'), s * 6.6, STY + 3.5, -2.6)); const fl = box(1.8, 1.1, .05, s < 0 ? redM : mat('#2f6fd6'), s * 6.6 + s * -.95, STY + 6.3, -2.6); stage.add(fl); }
    const mic = new THREE.Group(); mic.position.set(0, STY, 1.6); stage.add(mic); mic.add(box(.1, 2.6, .1, mat('#222'), 0, 1.3, 0)); mic.add(box(.6, .08, .6, mat('#222'), 0, .04, 0));
    const mh = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), mat('#555', { roughness: .3, metalness: .5 })); mh.position.set(0, 2.7, .05); mic.add(mh); stage.userData.mic = mic; }

  // =================== BALLOONS ===================
  function stripeTex(c1, c2) { const c = canvas(512, 256), g = c.getContext('2d');
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect(i * 32, 0, 32, 256); }
    g.fillStyle = '#ffffff'; g.fillRect(0, 150, 512, 14); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 200, 512, 56); return T(c); }
  const envGeo = new THREE.SphereGeometry(9, 32, 20);
  const basketM = mat('#9a6630', { roughness: .95 }), basketR = mat('#5e3a1a', { roughness: .9 }), ropeM = mat('#d9c08a', { roughness: .9 });
  function makeBalloon(c1, c2) {
    const g = new THREE.Group();
    const env = new THREE.Mesh(envGeo, new THREE.MeshStandardMaterial({ map: stripeTex(c1, c2), roughness: .7 })); env.scale.set(1, 1.15, 1); env.position.y = 19.5; g.add(env);
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.4, 2.4, 16, 1, true), new THREE.MeshStandardMaterial({ color: c1, roughness: .8, side: THREE.DoubleSide })); sk.position.y = 9.3; g.add(sk);
    g.add(RB(4, 2.4, 4, basketM, 0, 1.2, 0, .15)); g.add(RB(4.25, .35, 4.25, basketR, 0, 2.35, 0, .1));
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const a = V(sx * 1.85, 2.4, sz * 1.85), b = V(sx * 2.4, 8.2, sz * 2.4); const d = b.clone().sub(a);
      const r = box(.1, d.length(), .1, ropeM); r.position.copy(a.clone().add(b).multiplyScalar(.5)); r.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(r); }
    const fl = glowSprite(new THREE.Color(2.2, 1.1, .3), 3.5); fl.position.y = 8.2; g.add(fl); g.userData.flame = fl;
    return g;
  }
  const bigB = reg(makeBalloon('#e2453c', '#ffd23a'));
  const farB = [['#2f8fe0', '#ffffff', -70, 55, -170, .7], ['#3fbf5f', '#ffe14a', 85, 42, -210, .8], ['#9a4ad8', '#ff9a3a', 25, 85, -280, .9],
    ['#ff6fa8', '#ffffff', -130, 75, -300, .9], ['#ffb12a', '#e2453c', 150, 95, -340, 1.0], ['#2fc9c9', '#ffffff', -40, 110, -380, 1.0]].map(([a, b, x, y, z, s]) => {
    const o = reg(makeBalloon(a, b)); o.userData.home = V(x, y, z); o.scale.setScalar(s); return o; });
  function farBalloons(t, rise = 0) { farB.forEach((o, i) => { o.visible = true; o.position.copy(o.userData.home).add(V(Math.sin(t * .3 + i) * 3, rise * (6 + i * 2) + Math.sin(t * .8 + i * 2) * 1.2, 0)); o.userData.flame.material.opacity = .6 + .4 * Math.sin(t * 13 + i); }); }
  const BX = 9, BZ = -8; // big balloon spot
  function setBig(by, t, o = {}) { bigB.visible = true; bigB.position.set(BX + (o.dx || 0), by, BZ); bigB.rotation.set(Math.sin(t * 1.3) * (o.sway ?? .03), 0, Math.sin(t * 1.1) * (o.sway ?? .03)); bigB.userData.flame.material.opacity = .7 + .3 * Math.sin(t * 17); bigB.updateMatrixWorld(true); }
  // rope
  function makeRope(n) { const g = reg(new THREE.Group()); const segs = []; for (let i = 0; i < n; i++) { const m = box(.16, 1, .16, ropeM); g.add(m); segs.push(m); } g.userData.segs = segs; return g; }
  const rope = makeRope(20);
  function setRope(r, A, B, sag = 0, side = V(0, 0, 0)) { r.visible = true; const segs = r.userData.segs, n = segs.length; let prev = A.clone();
    for (let i = 1; i <= n; i++) { const s = i / n; const p = A.clone().lerp(B, s).add(V(0, -sag * Math.sin(Math.PI * s), 0)).add(side.clone().multiplyScalar(Math.sin(Math.PI * s * .5) * s));
      const m = segs[i - 1], d = p.clone().sub(prev), L = d.length(); m.position.copy(prev).add(p).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(1, L + .02, 1); prev = p; } }
  const stake = reg(new THREE.Group()); stake.add(box(.5, 1.4, .5, mat('#5e3d24'), 0, .7, 0)); stake.add(box(.7, .2, .7, mat('#3a2a1e'), 0, 1.4, 0)); stake.position.set(15, 0, -3);
  const burst = reg(glowSprite(new THREE.Color(1.8, 1.4, .8), 4));

  // =================== PROPS: balls, bathtub, confetti ===================
  const NB = 70; const balls = reg(new THREE.InstancedMesh(new THREE.SphereGeometry(.42, 14, 10), new THREE.MeshStandardMaterial({ roughness: .5 }), NB));
  const ballSeed = []; { let a = 7; const r = () => (a = (a * 16807) % 2147483647) / 2147483647; const cols = ['#ff4a3a', '#ffd23a', '#2f8fe0', '#3fbf5f', '#ff6fa8', '#9a4ad8', '#ffffff', '#ff9a2a'];
    for (let i = 0; i < NB; i++) { ballSeed.push([r(), r(), r(), r(), r()]); balls.setColorAt(i, new THREE.Color(cols[i % cols.length])); } }
  function setBalls(t) { balls.visible = true; const m = new THREE.Matrix4();
    ballSeed.forEach((s, i) => { const per = 1.1 + s[2] * .8, life = ((t + s[3] * per) / per) % 1; const x0 = (s[0] - .5) * 40, z0 = (s[1] - .5) * 28 - 2, dx = (s[4] - .5) * 10;
      const h = 6 + s[2] * 9; const p = V(x0 + dx * life, .42 + 4 * h * life * (1 - life), z0 + (s[3] - .5) * 6 * life); m.makeTranslation(p.x, p.y, p.z); balls.setMatrixAt(i, m); });
    balls.instanceMatrix.needsUpdate = true; }
  const tub = reg(new THREE.Group()); { const wm = mat('#f4f6f8', { roughness: .3 }); tub.add(RB(3.4, 1.4, 1.8, wm, 0, 1.0, 0, .45));
    const wtr = box(3.0, .05, 1.4, new THREE.MeshStandardMaterial({ color: '#7fd0ff', emissive: '#2a7ab0', emissiveIntensity: .3, roughness: .2 }), 0, 1.68, 0); tub.add(wtr);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tub.add(box(.3, .45, .3, goldM, sx * 1.3, .22, sz * .6));
    const duck = new THREE.Group(); duck.position.set(.6, 1.85, 0); tub.add(duck); duck.add(RB(.5, .38, .6, mat('#ffd23a'), 0, 0, 0, .15)); duck.add(RB(.34, .32, .32, mat('#ffd23a'), 0, .3, .18, .12)); duck.add(box(.2, .08, .16, mat('#ff8a1a'), 0, .28, .4)); }
  const NCF = 160; const conf = reg(new THREE.InstancedMesh(new THREE.PlaneGeometry(.35, .22), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .6, emissive: '#222', emissiveIntensity: .4 }), NCF));
  const confSeed = []; { let a = 99; const r = () => (a = (a * 16807) % 2147483647) / 2147483647; const cols = ['#ff4a3a', '#ffd23a', '#2f8fe0', '#3fbf5f', '#ff6fa8', '#ffffff'];
    for (let i = 0; i < NCF; i++) { confSeed.push([r(), r(), r(), r()]); conf.setColorAt(i, new THREE.Color(cols[i % cols.length])); } }
  function setConfetti(t, c, R = 14, Hh = 16) { conf.visible = true; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    confSeed.forEach((s, i) => { const life = (t * (.18 + s[2] * .12) + s[3]) % 1; const p = V(c.x + (s[0] - .5) * R * 2 + Math.sin(t * 2 + i) * .6, c.y + Hh * (1 - life), c.z + (s[1] - .5) * R);
      e.set(t * 4 + i, t * 3 + s[0] * 6, i); q.setFromEuler(e); m.compose(p, q, V(1, 1, 1)); conf.setMatrixAt(i, m); }); conf.instanceMatrix.needsUpdate = true; }

  // =================== CROWD ===================
  const CP = [[-9, 5.5], [-6, 8], [-3.8, 9.5], [1.2, 8.8], [4.2, 6.5], [7.2, 4.8], [10, 7], [-11.5, 9.5], [-7.4, 12], [2.6, 12.4], [6.4, 10.8], [10, 11]];
  function crowdCeremony(t, mode = 'look', o = {}) {
    crowd.forEach((c, i) => { if (o.skip && o.skip.includes(i)) return; const [x, z] = CP[i]; place(c, x, 0, z, 0); c.lookAt(o.lx ?? 0, 0, o.lz ?? -30);
      const ph = t * 9 + i * 1.7, pit = o.pitch ?? -.25;
      if (mode === 'cheer') poseAvatar(c, { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .25, pitch: pit });
      else if (mode === 'shock') poseAvatar(c, { expr: 'shock', armsOut: .35, pitch: pit });
      else if (mode === 'laugh') poseAvatar(c, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(ph)) * .12, pitch: pit });
      else if (mode === 'worried') poseAvatar(c, { expr: 'worried', pitch: pit, bob: Math.sin(t * 3 + i) * .02 });
      else poseAvatar(c, { expr: i % 3 ? 'neutral' : 'smile', pitch: pit, bob: Math.sin(t * 2 + i) * .03 }); });
  }
  const HP = V(-2.6, 0, 3.0), DP = V(.3, 0, 3.4), CATP = V(3.2, 0, 3.9);

  // =================== SKY ===================
  let dayK = 0;
  const C = x => new THREE.Color(x);
  const DAY = { top: C('#3d7ad0'), mid: C('#8dbcec'), bot: C('#e4eefa'), fog: C('#cfdcec'), hs: C('#dfeaff'), hg: C('#8a8f9a') };
  function post() {
    if (dayK > 0) { const k = dayK, u = skyM.uniforms; u.top.value.lerp(DAY.top, k); u.mid.value.lerp(DAY.mid, k); u.bot.value.lerp(DAY.bot, k); u.stars.value *= 1 - k;
      scene.fog.color.lerp(DAY.fog, k); scene.fog.density = mix(scene.fog.density, .0016, k); hemi.color.lerp(DAY.hs, k); hemi.groundColor.lerp(DAY.hg, k); hemi.intensity = mix(hemi.intensity, 1.25, k);
      renderer.toneMappingExposure = mix(renderer.toneMappingExposure, .95, k); scene.userData.winMat.emissiveIntensity = mix(scene.userData.winMat.emissiveIntensity, .2, k);
      for (const l of lanterns) l.intensity = mix(l.intensity, 0, k); moon.material.opacity = moonCore.material.opacity = 0; sunGlow.material.opacity = mix(sunGlow.material.opacity, .5, k); }
  }
  function ruleCard(n, a) {
    return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.5));
      hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .15); hg.scale(z * s, z * s); hg.rotate(-.05);
      hg.fillStyle = '#fff3d6'; hg.strokeStyle = '#3a2210'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-230, -78, 460, 156, 26); hg.fill(); hg.stroke();
      hg.fillStyle = '#d8343a'; hg.beginPath(); hg.roundRect(-230, -78, 460, 40, [26, 26, 0, 0]); hg.fill();
      hg.font = 'bold 26px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#fff'; hg.fillText('OFFICIAL MAYOR RULES', 0, -57);
      hg.font = 'bold 84px Pop'; hg.fillStyle = '#2a1a0e'; hg.fillText('RULE #' + n, 0, 28);
      hg.restore(); hg.textAlign = 'left'; };
  }
  function hudText(str, a, col = '#ffd83a') {
    return () => { if (a <= 0) return; hg.save(); hg.globalAlpha = a; hg.textAlign = 'center'; hg.lineJoin = 'round'; const z = W / 1080; hg.translate(W / 2, H * .16); hg.scale(z, z);
      hg.font = 'bold 110px Pop'; hg.lineWidth = 18; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; };
  }
  function puff(c, e, R0 = 3, R1 = 12) { dust.visible = e < 1; dust.material.opacity = .6 * (1 - e);
    updParticles(dust, s => { const a = s[0] * 6.283, r = mix(R0, R1, eOut(e)) * (.75 + s[1] * .4); return [c.x + Math.cos(a) * r, .3 + s[2] * 3 * eOut(e), c.z + Math.sin(a) * r * .8]; }); }
  function doBurst(p, k, size = 6) { if (k <= 0) return; burst.visible = true; burst.position.copy(p); burst.scale.setScalar(size * (1 + (1 - k) * .8)); burst.material.opacity = k * .5; }

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 1.3, 'IN THIS TOWN,'], [1.3, 3.0, 'THE CLOCK TOWER PICKS THE *MAYOR*.'], [3.05, 4.3, '*EVERY* YEAR.'],
    [4.35, 5.9, 'THIS YEAR, IT PICKED...'], [5.95, 7.3, 'MY *DOG*.'],
    [7.35, 8.8, 'HIS NAME IS *WAFFLES*.'], [8.85, 10.3, 'HE EATS *SOCKS*.'], [10.35, 12.0, 'THE OLD MAYOR *FAINTED*.'], [12.05, 13.5, 'HIS HAT LANDED ON *WAFFLES*.'],
    [13.55, 15.2, 'THE TOWER IS *NEVER* WRONG...'], [15.25, 16.8, 'SO WAFFLES MADE THE *RULES*.'], [16.85, 18.4, 'RULE ONE: *BELLY RUBS*.'],
    [18.45, 20.0, 'RULE TWO: *NO BATHS*!'], [20.05, 21.8, 'RULE THREE: *THROW EVERY BALL*.'],
    [21.85, 23.4, 'THEN CAME THE *BALLOON FESTIVAL*.'], [23.45, 25.0, 'THE BIG ONE *BROKE LOOSE*...'], [25.05, 26.6, 'WITH THE OLD MAYOR *INSIDE*!'],
    [26.65, 28.2, 'NOBODY COULD *REACH* IT.'], [28.25, 29.6, 'EXCEPT...'], [29.65, 31.2, 'WAFFLES THOUGHT IT WAS A *TOY*.'],
    [31.25, 32.8, 'AND WAFFLES *NEVER* LETS GO.'], [32.85, 34.4, 'SO I GRABBED *WAFFLES*.'], [34.45, 36.0, 'AND THE *WHOLE TOWN* GRABBED ME.'],
    [36.05, 37.6, '*TUG OF WAR*!'], [37.65, 39.2, 'WAFFLES *WON*.'], [39.25, 40.9, 'THE OLD MAYOR *BOWED*...'], [40.95, 42.4, 'TO A *DOG*.'],
    [42.45, 44.0, 'THE TOWER WAS *RIGHT*.'], [44.05, 45.6, 'ONE YEAR LATER...'], [45.65, 48.2, 'IT PICKED THE *CAT*.'],
  ];
  const DURATION = 48.2;
  const SEGMENTS = [0, 4.3, 7.3, 10.3, 13.5, 16.8, 20.0, 23.4, 26.6, 29.6, 32.8, 36.0, 39.2, 42.4, 45.6, 48.2];

  // ceremony set (night): stage + mayor + crowd + hero + dog
  function ceremonyBase(t, o = {}) {
    stage.visible = true; stage.userData.mic.visible = true;
    if (!o.noMayor) mayorAt(0, STY, STZ, 0, o.mayorPose || { expr: 'smile', armsOut: .45, bob: Math.sin(t * 2) * .02 }, { hat: true });
    if (!o.noCrowd) crowdCeremony(t, o.crowd || 'look', o);
  }

  function frame(t) {
    for (const o of mine) o.visible = false;
    let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .6;
    dayK = 0; gold.distance = 60; if (clockFace) clockFace.material.emissiveIntensity = .75;
    if (t < 1.3) { // A1: frame 0 — the golden beam pours from the clock tower over the night crowd
      const k = eIO(lin(0, 1.3, t));
      ceremonyBase(t, { pitch: -.35, skip: [5, 6, 10, 11] });
      heroAt(HP.x, 0, HP.z, Math.PI, { expr: 'neutral', pitch: -.3 }); setDog({ pos: DP, ry: Math.PI, sit: 1, hp: -.35, expr: 'happy', wag: t * 12, tongue: true, pant: t * 14 });
      setBeam(V(mix(-2, 5, k), 0, mix(8, 6, k)), 1, t);
      cam(lerpV(V(15, 3.0, 15), V(14, 3.4, 13.8), k), V(-3, 13, -22), 62);
      keyFrom(-4, 6, 6, .5, '#cfdcff'); rim(V(0, 40, -50), V(0, 3, 8), 2.4, '#ffd27a');
      flash = .25 * Math.exp(-t * 6);
    } else if (t < 3.05) { // A2: the clock lights up, beam sweeps
      const lt = t - 1.3, k = eIO(lin(0, 1.7, lt));
      ceremonyBase(t, { pitch: -.3 });
      heroAt(HP.x, 0, HP.z, Math.PI, { expr: 'neutral', pitch: -.3 }); setDog({ pos: DP, ry: Math.PI, sit: 1, hp: -.3, expr: 'happy' });
      setBeam(V(mix(-6, 4, k), 0, mix(9, 6, k)), 1, t);
      cam(lerpV(V(9, 27, -16), V(8, 29, -18), k), V(0, 33.5, -45), 44);
      keyFrom(4, 2, 8, 1.0, '#ffe2b0'); rim(V(0, 10, -10), V(0, 35, -45), 1.0, '#ffe7b0');
    } else if (t < 4.35) { // A3: every year — nervous faces as the beam passes
      const lt = t - 3.05, k = lin(0, 1.3, lt);
      ceremonyBase(t, { crowd: 'worried', pitch: -.15 });
      heroAt(HP.x, 0, HP.z, Math.PI, { expr: 'worried', pitch: -.2 }); setDog({ pos: DP, ry: Math.PI, sit: 1, hp: -.3, expr: 'happy', wag: t * 10 });
      setBeam(V(mix(8, -9, eIO(k)), 0, mix(6, 7.5, k)), 1, t);
      cam(V(-1.5 + lt * .8, 4.6, -7.5), V(-1, 4.2, 6), 54);
      keyFrom(-3, 5, -6, .6, '#cfdcff'); rim(V(0, 30, -40), V(0, 4, 6), 1.2, '#ffd27a');
    } else if (t < 5.95) { // B1: this year it picked... the beam lands on the hero
      const lt = t - 4.35; const land = eOut(lin(0, .45, lt));
      ceremonyBase(t, { crowd: 'look', pitch: -.1, lx: HP.x, lz: HP.z });
      const tg = V(mix(-8, HP.x, land), 0, mix(6, HP.z + .3, land));
      setBeam(tg, 1, t);
      heroAt(HP.x, 0, HP.z, Math.PI + .25, { expr: lt > .45 ? 'shock' : 'worried', armsOut: lt > .45 ? .25 : 0, pitch: lt > .5 ? -.35 : 0 });
      setDog({ pos: DP, ry: Math.PI, sit: 1, hp: -.2, expr: 'happy', wag: t * 12 });
      cam(V(-7.2 - lt * .3, 4.9, -3.2 + lt * .4), V(HP.x, 4.8, HP.z), 44);
      keyFrom(-2, 3, -5, .7, '#cfdcff'); rim(V(0, 30, -40), V(HP.x, 5, HP.z), 1.5, '#ffd27a');
    } else if (t < 7.35) { // B2: ...my dog. beam slides down to Waffles
      const lt = t - 5.95; const slide = eBack(lin(0, .4, lt));
      ceremonyBase(t, { crowd: lt > .5 ? 'shock' : 'look', pitch: -.1, lx: DP.x, lz: DP.z });
      setBeam(V(mix(HP.x, DP.x, slide), 0, mix(HP.z + .3, DP.z, slide)), 1, t);
      heroAt(HP.x, 0, HP.z, Math.PI + .7, { expr: 'shock', armsOut: .3, pitch: .2, yaw: .3 });
      setDog({ pos: DP, ry: Math.PI - .15, sit: 1, hp: .08 + Math.sin(t * 2) * .05, hr: lt > .6 ? .25 : 0, expr: lt > .5 ? 'joy' : 'happy', wag: t * 16, wagAmp: .8, tongue: true, pant: t * 15, jaw: .35 });
      cam(V(1.4 - lt * .2, 2.4, -3.8 + lt * .5), V(DP.x - .6, 2.9, DP.z), 46);
      keyFrom(-2, 2, -5, .7, '#ffe2b0'); rim(V(0, 30, -40), V(DP.x, 3, DP.z), 1.6, '#ffd27a');
      flash = .18 * Math.exp(-Math.max(0, lt - .25) * 8) * (lt > .25 ? 1 : 0);
    } else if (t < 8.85) { // C1: his name is Waffles — close-up, head tilt
      const lt = t - 7.35;
      setBeam(DP.clone(), .8, t);
      setDog({ pos: DP, ry: Math.PI, sit: 1, hp: -.05, hr: .22 * sm(.2, .6, lt), expr: 'happy', wag: t * 14, tongue: true, pant: t * 14, jaw: .3 });
      heroAt(HP.x, 0, HP.z, Math.PI + .7, { expr: 'smile', pitch: .2 });
      cam(V(DP.x + .4, 3.6, DP.z - 6.6 + lt * .4), V(DP.x, 3.1, DP.z), 40);
      keyFrom(-2, 2, -4, .9, '#ffe2b0'); rim(V(-6, 10, 12), V(DP.x, 3, DP.z), 1.8, '#9fb4ff');
    } else if (t < 10.35) { // C2: he eats socks
      const lt = t - 8.85;
      setBeam(DP.clone(), .8, t);
      setDog({ pos: DP, ry: Math.PI + .35, sit: 1, hp: .05, hr: Math.sin(t * 8) * .06, expr: 'joy', wag: t * 12, sock: true, sockSw: t * 9, jaw: .18 + .14 * Math.abs(Math.sin(t * 11)), tongue: false });
      cam(V(DP.x - 2.6, 2.9, DP.z - 3.8), V(DP.x - .6, 3.0, DP.z), 46);
      keyFrom(-3, 3, -4, .9, '#ffe2b0'); rim(V(4, 10, 12), V(DP.x, 3, DP.z), 1.6, '#9fb4ff');
    } else if (t < 12.05) { // C3: the old mayor fainted — hat flies
      const lt = t - 10.35, fall = eIn(lin(.45, 1.0, lt));
      stage.visible = true; stage.userData.mic.visible = true;
      mayorAt(0, STY + fall * .3, STZ, 0, { expr: 'shock', armsOut: .4 + fall * .4, pitch: -.2 * fall }, { pitch: -fall * 1.45, hat: lt < .45, noBlob: true });
      if (lt >= .45) { fHat.visible = true; const k = lin(.45, 1.65, lt); fHat.position.set(.4 * k, STY + 8.2 + 9 * k - 6 * k * k, STZ + .2 + 6 * k); fHat.rotation.set(k * 6, k * 2, k * 3); fHat.scale.setScalar(1.15); }
      crowdCeremony(t, 'shock', { pitch: -.15, skip: [3, 4] });
      cam(V(2.6, 5.4, -5.5), V(0, 6.2, STZ), 48);
      keyFrom(-3, 5, 6, 1.0, '#ffe2b0'); rim(V(0, 20, -40), V(0, 6, STZ), 2.0, '#ffd27a');
      shk = lt > 1.0 && lt < 1.3 ? .25 : 0;
    } else if (t < 13.55) { // C4: his hat landed on Waffles
      const lt = t - 12.05; const LAND = .55; const k = lin(0, LAND, lt);
      setBeam(DP.clone(), .7, t);
      const landed = lt >= LAND, bounce = landed ? Math.abs(Math.sin(lin(LAND, LAND + .35, lt) * Math.PI)) * .5 * (1 - lin(LAND, LAND + .35, lt)) : 0;
      setDog({ pos: DP, ry: Math.PI, sit: 1, hp: landed ? .05 : -.45, expr: landed ? (lt > 1.0 ? 'proud' : 'shock') : 'up', hat: landed, wag: t * (landed ? 16 : 4), tongue: lt > 1.0, jaw: lt > 1.0 ? .3 : .1, ears: landed && lt < 1.0 ? .5 : 0 });
      if (landed) dHat.position.y = 1.12 + bounce;
      else { fHat.visible = true; fHat.position.set(DP.x, mix(16, 3.85, eIn(k)), DP.z); fHat.rotation.set(0, lt * 8, (1 - k) * .8); fHat.scale.setScalar(.65); }
      heroAt(HP.x, 0, HP.z, Math.PI + .7, { expr: landed ? 'laugh' : 'shock', pitch: .2, belly: landed ? 1 : 0 });
      cam(V(DP.x + 1.8, 3.9, DP.z - 7), V(DP.x - .4, 3.6, DP.z), 46);
      keyFrom(-2, 3, -4, .9, '#ffe2b0'); rim(V(-6, 10, 12), V(DP.x, 3, DP.z), 1.8, '#9fb4ff');
    } else if (t < 15.25) { // C5: the tower is never wrong — dramatic tower, crowd heads
      const lt = t - 13.55, k = eIO(lin(0, 1.7, lt));
      ceremonyBase(t, { crowd: 'shock', pitch: -.35, noMayor: true });
      heroAt(HP.x, 0, HP.z, Math.PI, { expr: 'shock', pitch: -.35 }); setDog({ pos: DP, ry: Math.PI, sit: 1, hp: -.35, expr: 'proud', hat: true, wag: t * 10 });
      setBeam(DP.clone(), 1, t);
      cam(lerpV(V(-6, 8.5, 16), V(-5, 9.5, 14), k), V(0, 26, -45), 54);
      keyFrom(-4, 6, 6, .5, '#cfdcff'); rim(V(0, 40, -50), V(0, 3, 8), 2.4, '#ffd27a');
    } else if (t < 16.85) { // D1: so Waffles made the rules — day, stage, sash, hat, barking
      const lt = t - 15.25; dayK = 1;
      stage.visible = true; stage.userData.mic.visible = true;
      const bark = Math.max(0, Math.sin(lt * 9)) * (lt > .3 ? 1 : 0);
      setDog({ pos: V(0, STY, STZ + .4), ry: 0, expr: 'determined', hat: true, sash: true, jaw: .1 + .5 * bark, tongue: false, wag: t * 10, hp: -.1 - .15 * bark, ears: .3 * bark, bob: .05 * bark });
      crowdCeremony(t, 'look', { pitch: -.05, lz: STZ });
      mayorAt(5, STY, STZ - 1.5, -.4, { expr: 'worried', pitch: .1 }, { hat: false });
      cam(V(-1.2, 4.0, -7.5 - lt * .6), V(0, 4.2, STZ), 44);
      keyFrom(-4, 6, 6, 1.6, '#fff4e0'); rim(V(20, 30, -60), V(0, 3, STZ), 1.5, '#ffffff');
      extra = ruleCard(1, 0);
    } else if (t < 18.45) { // D2: rule one — belly rubs
      const lt = t - 16.85; dayK = 1;
      const P0 = V(3, 0, 2);
      setDog({ pos: P0.clone().add(V(0, 2.75, 0)), ry: .3, roll: Math.PI, expr: 'joy', hat: false, sash: true, legs: -.2, wiggle: t * 16, wiggleAmp: .35, wag: t * 18, tongue: true, jaw: .4, noBlob: true, hr: 0 });
      dogBlob.visible = false;
      [[0, -.3, 3.3, Math.PI * .95], [1, 3.2, 3.0, Math.PI * 1.25], [2, 4.6, 1.2, -Math.PI * .45]].forEach(([i, dx, dz, ry]) => { const c = crowd[i]; place(c, P0.x + dx, 0, P0.z + dz - 2.6, ry);
        c.lookAt(P0.x, 0, P0.z); c.rotation.x = 0; poseAvatar(c, { expr: 'laugh', pitch: .35 }); c.userData.armL.rotation.set(-1.2 + Math.sin(t * 14 + i) * .25, 0, .2); c.userData.armR.rotation.set(-1.2 - Math.sin(t * 14 + i) * .25, 0, -.2); });
      heroAt(P0.x - 2.6, 0, P0.z - .9, Math.PI * .55, { expr: 'laugh', pitch: .35 }); hero.userData.armL.rotation.set(-1.3 + Math.sin(t * 13) * .3, 0, 0); hero.userData.armR.rotation.set(-1.3 - Math.sin(t * 13) * .3, 0, 0);
      cam(V(P0.x - 1.4, 6.8, P0.z + 6.6 - lt * .4), V(P0.x, 2.2, P0.z - .4), 48);
      keyFrom(-3, 6, 5, 1.6, '#fff4e0'); rim(V(-20, 30, -40), P0, 1.5, '#ffffff');
      extra = ruleCard(1, lin(0, .2, lt));
    } else if (t < 20.05) { // D3: rule two — no baths (bathtub flies, kids cheer)
      const lt = t - 18.45; dayK = 1;
      crowd.forEach((c, i) => { if (i > 7) return; const x = -7 + i * 2, z = 4 + (i % 2) * 2.4; place(c, x, 0, z, 0); c.lookAt(0, 0, 30); const ph = t * 9 + i * 1.3;
        poseAvatar(c, { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .3, pitch: -.1 }); c.position.y = Math.abs(Math.sin(ph)) * .6; });
      heroAt(1, 0, 8.6, 0, { expr: 'laugh', armsUp: .9 + Math.sin(t * 9) * .1, bob: Math.abs(Math.sin(t * 9)) * .2 });
      setDog({ pos: V(-1.6, Math.abs(Math.sin(t * 9)) * .7, 9.6), ry: .2, expr: 'joy', sash: true, hat: true, wag: t * 18, tongue: true, jaw: .4, run: t * 10, runAmp: .4 });
      const k = lin(0, 1.5, lt); tub.visible = true; tub.position.set(mix(-26, 24, k), 3 + 20 * k * (1 - k) * 1.6, -4 - 6 * k); tub.rotation.set(k * 1.5, k * 3, k * 2.2); tub.scale.setScalar(1.2);
      cam(V(.5, 3.6, 22.5), V(0, 5.6, 0), 56);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(20, 30, -60), V(0, 3, 6), 1.2, '#ffffff');
      extra = ruleCard(2, lin(0, .2, lt));
    } else if (t < 21.85) { // D4: rule three — throw every ball
      const lt = t - 20.05; dayK = 1;
      setBalls(t);
      crowd.forEach((c, i) => { const a = i / 12 * Math.PI * 2 + .3, R = 10 + (i % 3) * 4; place(c, Math.cos(a) * R, 0, Math.sin(a) * R * .8 - 2, 0); c.lookAt(0, 0, -2); const ph = t * 8 + i;
        poseAvatar(c, { expr: 'laugh', armsUp: .5 + .5 * Math.max(0, Math.sin(ph)), bob: Math.abs(Math.sin(ph)) * .15, pitch: -.25 }); });
      const dr = t * 1.4; setDog({ pos: V(Math.cos(dr) * 5, Math.abs(Math.sin(t * 10)) * .5, Math.sin(dr) * 4 - 2), ry: dr + Math.PI, expr: 'joy', sash: true, hat: true, run: t * 16, runAmp: .9, wag: t * 20, tongue: true, jaw: .45, flop: t * 16 });
      cam(V(0, 20 - lt * 1.5, 30), V(0, 2.5, -3), 52);
      keyFrom(-4, 8, 6, 1.5, '#fff4e0'); rim(V(20, 30, -60), V(0, 3, 0), 1.2, '#ffffff');
      extra = ruleCard(3, lin(0, .2, lt));
    } else if (t < 23.45) { // E1: the balloon festival
      const lt = t - 21.85; dayK = 1;
      farBalloons(t, lin(0, 1.6, lt) * .4); setBig(0, t, { sway: .01 });
      rope.visible = true; setRope(rope, V(BX, .3, BZ), V(stake.position.x, 1.3, stake.position.z), 0); stake.visible = true;
      mayorAt(BX, .3, BZ, faceTo(BX, BZ, -6, 22), { expr: 'happy', wave: t * 8 }, { noBlob: true });
      crowd.forEach((c, i) => { const x = -6 + i * 1.6, z = 6 + (i % 3) * 2; place(c, x, 0, z, 0); c.lookAt(BX, 0, BZ); poseAvatar(c, { expr: 'happy', wave: i % 2 ? t * 9 + i : 0, pitch: -.3 }); });
      heroAt(-1.5, 0, 9.5, faceTo(-1.5, 9.5, BX, BZ), { expr: 'happy', pitch: -.3 }); setDog({ pos: V(.6, 0, 10.4), ry: faceTo(.6, 10.4, BX, BZ), sit: 1, expr: 'happy', hat: true, sash: true, wag: t * 10, hp: -.4 });
      cam(lerpV(V(-15, 2.2, 24), V(-14, 3.4, 22), eIO(lin(0, 1.6, lt))), V(4, 17, -12), 60);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(30, 40, -60), V(BX, 10, BZ), 1.5, '#ffffff');
    } else if (t < 25.05) { // E2: the big one broke loose
      const lt = t - 23.45, SNAP = .45; dayK = 1;
      farBalloons(t, .4);
      const by = lt < SNAP ? Math.max(0, Math.sin(lt * 30) * .15) : 7 * eOut(lin(SNAP, 1.6, lt));
      setBig(by, t, { sway: lt > SNAP ? .06 : .02 });
      stake.visible = true;
      const A = V(BX, by + .2, BZ);
      if (lt < SNAP) setRope(rope, A, V(stake.position.x, 1.3, stake.position.z), 0);
      else { const k = lin(SNAP, 1.6, lt); setRope(rope, A, A.clone().add(V(mix(6, 2, k), -mix(1, 13, eOut(k)), mix(5, 2, k))), .4); }
      mayorAt(BX, by + .3, BZ, faceTo(BX, BZ, 22, 4), { expr: lt > SNAP ? 'shock' : 'happy', armsOut: lt > SNAP ? .4 : 0 }, { noBlob: true });
      doBurst(V(stake.position.x, 1.4, stake.position.z), lt > SNAP ? Math.exp(-(lt - SNAP) * 6) : 0, 5);
      cam(V(23, 2.6, 10), V(11, 4.5, -5), 50);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(-30, 40, -60), V(BX, 6, BZ), 1.5, '#ffffff');
      shk = lt > SNAP && lt < SNAP + .25 ? .2 : 0;
    } else if (t < 26.65) { // E3: with the old mayor inside
      const lt = t - 25.05; dayK = 1;
      const by = 9 + lt * 3.4; setBig(by, t, { sway: .05 }); farBalloons(t, .5);
      const A = V(BX, by + .2, BZ); setRope(rope, A, A.clone().add(V(1.5 + Math.sin(t * 2) * .8, -14, 1)), .2);
      mayorAt(BX, by + .3, BZ, faceTo(BX, BZ, 19, 4) , { expr: 'shock', armsUp: .6 + Math.sin(t * 12) * .15, pitch: .1 }, { noBlob: true });
      cam(V(BX + 9.5, by + 4.5, BZ + 11.5), V(BX, by + 5.2, BZ), 46);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(-30, 60, -60), V(BX, by + 5, BZ), 1.5, '#ffffff');
    } else if (t < 28.25) { // E4: nobody could reach it — adults jumping
      const lt = t - 26.65; dayK = 1;
      const by = 22.5 + lt * .5; setBig(by, t, { sway: .04 }); farBalloons(t, .5);
      const A = V(BX, by + .2, BZ), B = A.clone().add(V(Math.sin(t * 2.2) * 1.4, -14, Math.cos(t * 1.7) * .8)); setRope(rope, A, B, .15);
      [4, 5, 6, 10].forEach((i, j) => { const c = crowd[i]; const x = BX - 3 + j * 2, z = BZ + 2.4 - (j % 2) * 2; const ph = t * 6.5 + j * 1.6, jump = Math.max(0, Math.sin(ph));
        place(c, x, jump * 1.5, z, 0); c.scale.setScalar(1.2); c.lookAt(B.x, jump * 1.5, B.z); poseAvatar(c, { expr: jump > .3 ? 'determined' : 'worried', armsUp: .95, pitch: -.5 }); });
      cam(V(BX - 3, 3.4, BZ + 25), V(BX, 8.2, BZ), 50);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(-30, 40, -60), V(BX, 6, BZ), 1.5, '#ffffff');
    } else if (t < 29.65) { // E5: except... Waffles locks on
      const lt = t - 28.25; dayK = 1;
      const DPOS = V(4, 0, 2); const ry = faceTo(DPOS.x, DPOS.z, BX, BZ);
      setDog({ pos: DPOS, ry, expr: 'focus', hat: true, sash: true, hp: -.55 + Math.sin(t * 2.2) * .06, hy: Math.sin(t * 2.2) * .12, wag: t * 22, wagAmp: .5, tongue: false, jaw: .05, bob: -.15 - .08 * Math.abs(Math.sin(t * 9)), stretch: .25 });
      dog.rotation.x = .12;
      const d = V(BX - DPOS.x, 0, BZ - DPOS.z).normalize();
      cam(V(DPOS.x + d.x * 4.6 + 1.0, 1.4, DPOS.z + d.z * 4.6 - .4), V(DPOS.x, 2.7 - lt * .1, DPOS.z), 44 - lt * 2);
      keyFrom(-2, 4, 3, 1.5, '#fff4e0'); rim(V(-20, 10, 30), DPOS, 1.4, '#ffffff');
    } else if (t < 31.25) { // E6: thought it was a toy — the leap
      const lt = t - 29.65; dayK = 1;
      const by = 24; setBig(by, t, { sway: .04 }); farBalloons(t, .6);
      const A = V(BX, by + .2, BZ); const B = A.clone().add(V(Math.sin(t * 2.2) * 1.0, -14, 0));
      const J0 = .25, J1 = 1.05; const k = lin(J0, J1, lt);
      setRope(rope, A, B, .1);
      if (lt < J0) { setDog({ pos: V(4, 0, 2), ry: faceTo(4, 2, BX, BZ), expr: 'focus', hat: true, sash: true, bob: -.3, stretch: .3, tongue: false, wag: t * 20 }); }
      else if (lt < J1) { const S = V(4, 0, 2); const p = S.clone().lerp(B.clone().add(V(0, -2.4, 0)), eOut(k)); p.y = mix(0, B.y - 2.4, eOut(k)) + Math.sin(k * Math.PI) * 2;
        setDog({ pos: p, ry: faceTo(4, 2, BX, BZ), pitch: -.9 * (1 - k * .3), expr: 'determined', hat: true, sash: true, stretch: 1, jaw: .6, tongue: false, flop: t * 20, ears: .8, noBlob: true }); }
      else { dogMouthAt({ ry: faceTo(4, 2, BX, BZ), pitch: -Math.PI / 2 * .92, expr: 'determined', hat: true, sash: true, legs: 1.2, wiggle: t * 14, wiggleAmp: .4, jaw: .02, tongue: false, wag: t * 26, wagAmp: .9, ears: .3, noBlob: true }, B); }
      cam(V(-3.5, 5, 13), V(6.5, 7.5, -4), 56);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(30, 40, -60), V(BX, 8, BZ), 1.5, '#ffffff');
      flash = lt > J1 ? .12 * Math.exp(-(lt - J1) * 10) : 0;
    } else if (t < 32.85) { // E7: and Waffles never lets go — hanging, growling, rising
      const lt = t - 31.25; dayK = 1;
      const by = 24.5 + lt * 1.6; setBig(by, t, { sway: .05 }); farBalloons(t, .6);
      const A = V(BX, by + .2, BZ), B = A.clone().add(V(Math.sin(t * 2.4) * .8, -14, Math.cos(t * 2) * .4)); setRope(rope, A, B, 0);
      dogMouthAt({ ry: faceTo(4, 2, BX, BZ) + Math.sin(t * 2) * .2, pitch: -Math.PI / 2 * .9, roll: Math.sin(t * 3) * .08, expr: 'determined', hat: true, sash: true, legs: 1.2, wiggle: t * 12, wiggleAmp: .35, jaw: .02, tongue: false, wag: t * 28, wagAmp: 1.0, hr: Math.sin(t * 20) * .08, noBlob: true }, B);
      cam(V(B.x + 5.5, B.y - 2.2, B.z + 6.5), V(B.x, B.y - 2.2, B.z), 50);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(-30, 40, -60), B, 1.5, '#ffffff');
      shk = .06;
    } else if (t < 34.45) { // E8: so I grabbed Waffles
      const lt = t - 32.85; dayK = 1;
      const by = 27 + lt * .8; setBig(by, t, { sway: .05 }); farBalloons(t, .6);
      const A = V(BX, by + .2, BZ), B = A.clone().add(V(Math.sin(t * 2.4) * .5, -14, 0)); setRope(rope, A, B, 0);
      dogMouthAt({ ry: faceTo(4, 2, BX, BZ), pitch: -Math.PI / 2 * .95, expr: 'determined', hat: true, sash: true, legs: 1.2, wiggle: t * 12, wiggleAmp: .3, jaw: .02, tongue: false, wag: t * 26, wagAmp: .9, noBlob: true }, B);
      const R = dogRear(); const GRAB = .75;
      if (lt < GRAB) { const k = lin(0, GRAB, lt); const hx = mix(BX + 7, R.x, eIO(k)), hz = mix(BZ + 6, R.z, eIO(k)); const hy = Math.max(0, Math.sin(lin(.45, GRAB, lt) * Math.PI * .5) * (R.y - 6.4));
        heroAt(hx, hy, hz, faceTo(hx, hz, BX, BZ), lt < .45 ? { expr: 'determined', walk: t * 16, walkAmp: .9 } : { expr: 'determined', armsUp: 1 }); }
      else heroAt(R.x, R.y - 6.5 + Math.sin(t * 6) * .05, R.z, faceTo(4, 2, BX, BZ) + Math.PI, { expr: 'shock', armsUp: 1, walk: t * 10, walkAmp: .4 });
      cam(V(BX + 13, 7, BZ + 13), V(BX, 9.5, BZ), 54);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(-30, 40, -60), V(BX, 10, BZ), 1.5, '#ffffff');
    } else if (t < 36.05) { // F1: the whole town grabbed me — the chain
      const lt = t - 34.45; dayK = 1;
      const by = 30.6 + Math.sin(t * 2) * .2; setBig(by, t, { sway: .03 }); farBalloons(t, .6);
      const A = V(BX, by + .2, BZ), B = A.clone().add(V(0, -14, 0)); setRope(rope, A, B, 0);
      dogMouthAt({ ry: Math.PI * .75, pitch: -Math.PI / 2 * .97, expr: 'determined', hat: true, sash: true, legs: 1.2, jaw: .02, tongue: false, wag: t * 26, wagAmp: .9, noBlob: true }, B);
      const R = dogRear(); heroAt(R.x, R.y - 6.5, R.z, Math.PI * .75, { expr: 'determined', armsUp: 1 });
      const hf = hero.position.clone();
      // line of townspeople: first holds the hero's feet, the rest pull back in a row
      const dir = V(1, 0, 2.1).normalize(); const n = 9;
      for (let j = 0; j < n; j++) { const c = crowd[j]; const p = V(hf.x, 0, hf.z).add(dir.clone().multiplyScalar(j * 1.9 + (j ? .6 : 0)));
        const join = j === 0 ? 1 : sm(0, .25, lt - j * .08);
        place(c, p.x, 0, p.z, 0); c.lookAt(hf.x, 0, hf.z); c.scale.setScalar(j % 3 === 1 ? 1.15 : 1.0); c.visible = join > .01;
        if (j === 0) poseAvatar(c, { expr: 'determined', armsUp: 1, pitch: -.6 });
        else { c.rotation.x = 0; c.rotateX(-.3 - Math.sin(t * 5 + j) * .05); poseAvatar(c, { expr: j % 2 ? 'determined' : 'worried', pitch: -.2 }); c.userData.armL.rotation.set(-1.35, 0, .15); c.userData.armR.rotation.set(-1.35, 0, -.15); } }
      mayorAt(BX, by + .3, BZ, Math.PI * .75, { expr: 'shock', armsOut: .5 }, { noBlob: true });
      cam(V(24, 7, 10), V(6, 10, -4), 64);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(-30, 40, -60), V(BX, 10, BZ), 1.5, '#ffffff');
    } else if (t < 37.65) { // F2: tug of war! — the line pulls, balloon comes down
      const lt = t - 36.05, k = eIO(lin(0, 1.55, lt)); dayK = 1;
      const pull = Math.max(0, Math.sin(lt * 7.5));
      const by = mix(30.6, 21, k); setBig(by, t, { sway: .05 }); farBalloons(t, .6);
      const A = V(BX, by + .2, BZ), B = A.clone().add(V(0, -14, 0)); setRope(rope, A, B, 0);
      dogMouthAt({ ry: Math.PI * .75, pitch: -Math.PI / 2 * .97, expr: 'determined', hat: true, sash: true, legs: 1.2, jaw: .02, tongue: false, wag: t * 26, wagAmp: .9, noBlob: true }, B);
      const R = dogRear(); const hy = Math.max(0, R.y - 6.5); heroAt(R.x, hy, R.z, Math.PI * .75, { expr: 'determined', armsUp: 1 });
      const hf = hero.position.clone(); const dir = V(1, 0, 2.1).normalize();
      for (let j = 0; j < 9; j++) { const c = crowd[j]; const p = V(hf.x, 0, hf.z).add(dir.clone().multiplyScalar(j * 1.9 + (j ? .6 : 0) + k * 2.5));
        place(c, p.x, 0, p.z, 0); c.lookAt(hf.x, 0, hf.z); c.scale.setScalar(j % 3 === 1 ? 1.15 : 1.0);
        if (j === 0) poseAvatar(c, { expr: 'determined', armsUp: 1, pitch: -.6, walk: t * 12, walkAmp: .3 });
        else { c.rotateX(-.35 - .15 * pull); poseAvatar(c, { expr: 'determined', pitch: -.2, walk: t * 10 + j, walkAmp: .35 }); c.userData.armL.rotation.set(-1.35, 0, .15); c.userData.armR.rotation.set(-1.35, 0, -.15); } }
      mayorAt(BX, by + .3, BZ, Math.PI * .75, { expr: 'shock', armsOut: .5 }, { noBlob: true });
      cam(V(-15, 1.3, 18), V(4, 12, -6), 62);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(30, 40, -60), V(BX, 10, BZ), 1.5, '#ffffff');
      shk = .05 + .08 * pull;
    } else if (t < 39.25) { // F3: Waffles won — balloon lands, mayor tumbles out
      const lt = t - 37.65, LAND = .6; dayK = 1;
      const by = lt < LAND ? mix(9, 0, eIn(lin(0, LAND, lt))) : Math.abs(Math.sin(lin(LAND, LAND + .3, lt) * Math.PI)) * .6 * (1 - lin(LAND, LAND + .3, lt));
      setBig(by, t, { sway: .02 }); farBalloons(t, .6);
      const D = V(BX - 6, 0, BZ + 6); const A = V(BX, by + .2, BZ); setRope(rope, A, D.clone().add(V(0, 2.9, .8)), .3);
      setDog({ pos: D, ry: faceTo(D.x, D.z, BX, BZ) + Math.PI, expr: lt > LAND + .3 ? 'proud' : 'determined', hat: true, sash: true, jaw: .02, tongue: false, wag: t * 22, wagAmp: .8, hp: .1 });
      // rope in mouth -> point mouth at rope end
      dog.updateMatrixWorld(true); dMouthA.getWorldPosition(_w); setRope(rope, A, _w.clone(), .2);
      if (lt < LAND + .25) mayorAt(BX, by + .3, BZ, Math.PI * .75, { expr: 'shock', armsUp: .7 }, { noBlob: true });
      else { const k = eOut(lin(LAND + .25, LAND + .85, lt)); mayorAt(BX - 3.2 * k, 2.6 * Math.sin(k * Math.PI) * .8, BZ + 3.2 * k, Math.PI * .75, { expr: 'shock', armsOut: .7 }, { pitch: k * 1.4, noBlob: true }); }
      heroAt(D.x - 2.5, 0, D.z + 1.8, faceTo(D.x - 2.5, D.z + 1.8, BX, BZ), { expr: lt > LAND ? 'laugh' : 'determined', armsUp: lt > LAND ? .9 : 0 });
      crowd.forEach((c, i) => { if (i > 8) return; const x = D.x - 9 - (i % 3) * 2.2, z = D.z - 4 + Math.floor(i / 3) * 2.4; place(c, x, 0, z, 0); c.lookAt(BX, 0, BZ); const ph = t * 9 + i;
        poseAvatar(c, lt > LAND ? { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .25 } : { expr: 'determined', pitch: -.2 }); });
      if (lt > LAND) puff(V(BX, 0, BZ), lin(LAND, LAND + 1.0, lt), 3, 14);
      cam(V(-4, 10, 27), V(4, 5, -5), 54);
      keyFrom(-4, 6, 6, 1.5, '#fff4e0'); rim(V(30, 40, -60), V(BX, 6, BZ), 1.5, '#ffffff');
      shk = lt > LAND ? .7 * Math.exp(-(lt - LAND) * 6) : 0; flash = lt > LAND ? .15 * Math.exp(-(lt - LAND) * 10) : 0;
    } else if (t < 40.95) { // G1: the old mayor bowed...
      const lt = t - 39.25; dayK = 1; const bw = eIO(lin(.1, .8, lt));
      const D = V(0, 0, 0);
      setDog({ pos: D, ry: 0, sit: 1, expr: 'proud', hat: true, sash: true, wag: t * 12, tongue: true, jaw: .25, hp: .1 });
      mayorAt(0, 0, 5, Math.PI, { expr: 'smile', pitch: .3 * bw }, { pitch: .4 * bw });
      mayor.userData.armL.rotation.set(-.3 * bw, 0, .2); mayor.userData.armR.rotation.set(-1.4 * bw, 0, -.6 * bw);
      heroAt(-3.4, 0, -1.2, .9, { expr: 'smile' });
      crowd.forEach((c, i) => { if (i > 6) return; const a = -1.0 + i * .33, R = 11; place(c, Math.sin(a) * R + 2, 0, -Math.cos(a) * R * .5 - 3, 0); c.lookAt(0, 0, 2); poseAvatar(c, { expr: 'smile', pitch: -.1 }); });
      cam(V(6.5, 4.4, -5 + lt * .3), V(0, 3.6, 2.4), 48);
      keyFrom(-3, 6, 6, 1.5, '#fff4e0'); rim(V(-30, 30, -10), V(0, 3, 2), 1.5, '#ffffff');
    } else if (t < 42.45) { // G2: to a dog — lick!
      const lt = t - 40.95; dayK = 1; const lick = lt > .35 && lt < 1.1 ? Math.sin((lt - .35) * 16) : 0;
      setDog({ pos: V(0, .3 + Math.abs(lick) * .3, .4), ry: 0, pitch: -.5, stretch: .6, expr: 'joy', hat: true, sash: true, wag: t * 20, wagAmp: .9, tongue: true, jaw: .5, hp: .25 + lick * .2, noBlob: false });
      dTongue.scale.set(1, 1 + Math.abs(lick) * .8, 1);
      mayorAt(0, 0, 5, Math.PI, { expr: lt > .5 ? 'laugh' : 'smile', pitch: .25 }, { pitch: .4 });
      cam(V(8, 6, -5.5), V(0, 4.6, 2.4), 48);
      keyFrom(-3, 6, 6, 1.5, '#fff4e0'); rim(V(-30, 30, -10), V(0, 3, 2), 1.5, '#ffffff');
    } else if (t < 44.05) { // G3: the tower was right — sunset celebration on the stage
      const lt = t - 42.45; env = 2;
      stage.visible = true; stage.userData.mic.visible = false;
      setDog({ pos: V(0, STY, STZ + .6), ry: 0, sit: 1, expr: 'joy', hat: true, sash: true, wag: t * 18, tongue: true, jaw: .4, hp: -.15, bob: Math.abs(Math.sin(t * 7)) * .08 });
      heroAt(-2.6, STY, STZ + .2, .25, { expr: 'laugh', armsUp: .9 + Math.sin(t * 9) * .1, bob: Math.abs(Math.sin(t * 9)) * .2 });
      mayorAt(2.8, STY, STZ, -.25, { expr: 'laugh', armsOut: .4 + .3 * Math.abs(Math.sin(t * 9)) }, {});
      crowd.forEach((c, i) => { const x = (i % 2 ? 1 : -1) * (3.6 + (Math.floor(i / 2) % 3) * 3.0), z = STZ + 6.5 + Math.floor(i / 6) * 2.6; place(c, x, 0, z, 0); c.lookAt(0, 0, STZ); const ph = t * 9 + i * 1.5;
        poseAvatar(c, { expr: 'happy', armsUp: .8 + Math.sin(ph) * .2, bob: Math.abs(Math.sin(ph)) * .25, pitch: -.2 }); });
      setConfetti(t, V(0, 2, STZ + 3), 12, 14);
      cam(V(.8, 3.2, STZ + 16 - lt * .8), V(0, 4.6, STZ), 46);
      keyFrom(-3, 6, 6, 1.3, '#ffd9b0'); rim(V(30, 20, -80), V(0, 4, STZ), 2.0, '#ffb070');
    } else { // H: one year later... the beam picks the cat
      const h2 = t >= 45.65, lt = h2 ? t - 45.65 : t - 44.05;
      ceremonyBase(t, { crowd: h2 && lt > .4 ? 'laugh' : 'look', pitch: -.1, lx: DP.x, lz: DP.z, noMayor: true });
      crate2.visible = true; crate2.position.set(CATP.x, 0, CATP.z);
      let tg;
      if (!h2) { const k = eIO(lin(0, 1.4, lt)); tg = V(mix(-9, DP.x - 1.2, k), 0, mix(7, DP.z, k)); }
      else { const k = eBack(lin(0, .45, lt)); tg = V(mix(DP.x - .4, CATP.x, k), 0, mix(DP.z, CATP.z, k)); }
      setBeam(tg, 1, t);
      const dogShock = h2 && lt > .35;
      setDog({ pos: DP, ry: Math.PI - (dogShock ? .5 : 0), sit: 1, expr: dogShock ? 'shock' : 'proud', hat: true, sash: true, wag: dogShock ? 0 : t * 14, tongue: !dogShock, jaw: dogShock ? .55 : .3, ears: dogShock ? .9 : 0, hp: dogShock ? .1 : -.25, hy: 0 });
      setCat({ pos: V(CATP.x, 1.7, CATP.z), ry: Math.PI + (h2 ? -.4 : 0), t, expr: h2 && lt > .9 ? 'wink' : 'smug', hp: -.1, hr: h2 ? .12 : 0 });
      heroAt(HP.x, 0, HP.z, Math.PI + (h2 ? -.5 : 0), { expr: h2 && lt > .4 ? 'laugh' : 'smile', belly: h2 && lt > .4 ? 1 : 0, pitch: -.1 });
      if (!h2) cam(V(.6 - lt * .3, 3.4, -6.2 + lt * .4), V(.4, 3.0, 3.6), 52);
      else cam(V(1.7 + lt * .15, 3.8, -5.4 + lt * .25), V(1.6, 3.2, 3.7), 46);
      keyFrom(-2, 4, -5, .8, '#cfdcff'); rim(V(0, 30, -40), V(1, 3, 4), 1.6, '#ffd27a');
      extra = !h2 ? hudText('1 YEAR LATER', clamp(lt / .2) * (1 - lin(1.3, 1.55, lt)), '#ffffff') : null;
      fade = lin(47.7, 48.2, t);
    }
    finishBeam();
    if (dayK > 0 && clockFace) clockFace.material.emissiveIntensity = .3;
    return { flash, fade, extra, env, shk, bloomS, post };
  }

  return { CAPS, DURATION, SEGMENTS, frame };
}
