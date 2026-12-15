// Story: In This Town, a Stone Giant Chooses You — Part 1
// Engine objects arrive in E; see engine.js for what each one is.
export default function (E) {
  const { COL_POS, NC, NS, PILE, Q, THREE, V, W, _look, beam, beamGlow, blob, blobTex, bloom, bolt, boltM, bolts, box, cam, camera, canvas, clamp, cloudMat, cloudSeed, cobbleTex, colossal, composer, computeTargets, crackGroup, crackM, crackSegs, crate, crowd, crowdRing, ct, dotT, dotTexture, drawCaption, drawHUD, dust, eBack, eIO, eIn, eOut, embers, eyeFlare, eyePairs, farClouds, farEyes, fireG, fx, glowSprite, gold, golems, ground, halo, hc, hemi, hero, hideAll, hookG, hudPlane, hudScene, hudTex, iceG, keyFrom, keyL, lanterns, leo, lerpV, lin, makeAvatar, makeGolem, makePebble, mat, mergeGeometries, mia, mix, moon, moonL, motes, particles, pebble, people, place, plaza, poseAvatar, poseGolem, posePebble, redM, renderer, rim, rimL, rng, rt, scene, setEnv, setStones, shake, skyM, skyMaterial, sm, snow, sparks, stoneData, stoneMat, stones, storm, stormClouds, sunGlow, tex, tower, updParticles, vig, wall } = E;
  const CAPS = [
  [0.05, 1.15, 'IN THIS TOWN,'], [1.15, 2.25, 'WHEN YOU TURN *12*...'], [2.25, 3.8, 'A *STONE GIANT* CHOOSES YOU.'],
  [3.85, 5.6, 'MIA GOT A *FIRE* GIANT.'], [5.65, 7.4, 'LEO GOT AN *ICE* GIANT.'],
  [7.45, 9.0, 'THEN IT WAS *MY* TURN.'], [9.05, 10.6, 'THE GROUND *SHOOK*...'], [10.65, 12.0, 'AND OUT CAME...'], [12.05, 13.4, '*THIS.*'],
  [13.45, 15.0, 'EVERYONE *LAUGHED*.'], [15.05, 16.6, 'I NAMED HIM *PEBBLE*.'], [16.65, 18.0, 'HE COULDN\'T *FIGHT*.'], [18.05, 19.4, 'HE COULDN\'T *FLY*.'],
  [19.45, 21.6, 'BUT EVERY NIGHT...'], [21.65, 24.4, 'HE SAVED *ONE STONE*.'],
  [24.45, 26.4, 'THEN THE *STORM KING* CAME.'], [26.45, 28.0, 'THE FIRE GIANT *FELL*.'], [28.05, 29.6, 'THE ICE GIANT *FELL*.'], [29.65, 31.0, 'EVERYONE *RAN*.'],
  [31.05, 32.6, 'PEBBLE LOOKED AT ME...'], [32.65, 34.0, 'AND *SMILED*.'],
  [34.05, 35.7, 'EVERY STONE HE SAVED...'], [35.75, 37.0, 'CAME *BACK*.'], [38.3, 40.6, 'THE *BIGGEST* GIANT EVER.'],
  [40.65, 42.6, '*ONE PUNCH.*'], [43.05, 45.4, 'NOW NOBODY LAUGHS AT *SMALL* THINGS.'],
  [45.5, 46.9, 'BUT THE STORM *WHISPERED*...'], [46.95, 48.6, '"I HAVE *BROTHERS*."'],
];
  const DURATION = 48.6;
  const SEGMENTS = [0, 3.8, 7.4, 13.4, 15, 19.4, 24.4, 31, 34, 40.6, 43, 45.4, 48.6];
  function frame(t) {
  let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .7;
  const hY = (g) => g.position.y;
  if (t < 3.8) { // A: hook
    env = 0;
    const rise = mix(-20, 0, eOut(lin(0, 3.3, t)));
    place(hookG, -24, rise, -92, .3); hookG.userData.eye(.6 + .4 * sm(0, .35, t) + 1.2 * Math.exp(-Math.max(0, t - .35) * 5) * (t > .35));
    hookG.userData.glow(.7 + sm(.3, 1.2, t) * .6);
    poseGolem(hookG, { aLx: -.25 - sm(1.8, 3.4, t) * .9, aRx: -.25 - sm(1.8, 3.4, t) * .9, aLz: -.3 - sm(1.8, 3.4, t) * .6, aRz: .3 + sm(1.8, 3.4, t) * .6, fLx: -.4 - sm(1.8, 3.4, t) * .8, fRx: -.4 - sm(1.8, 3.4, t) * .8, pitch: .18, lean: .1 });
    const headY = rise + 57.5, hz = -92 + 3, hx = -24 + 3 * Math.sin(.3);
    eyeFlare.visible = true; eyeFlare.position.set(hx + 1.6, headY + .2, hz + 4.5); eyeFlare.scale.setScalar(2.2 * (1 + Math.exp(-Math.max(0, t - .35) * 5))); eyeFlare.material.color.setRGB(.8, 1.8, 3);
    const k = eOut(lin(.85, 3.6, t));
    const p = lerpV(V(hx + 10, headY - 6, hz + 34 - t * 4), V(16, 8, 34), k), l = lerpV(V(hx, headY - 2, hz), V(-12, 34, -68), k);
    cam(p, l, mix(46, 60, k), mix(.04, -.02, k)); shk = .9 * (1 - lin(2.6, 3.8, t)) * sm(.3, .9, t);
    dust.visible = true; updParticles(dust, (s) => { const life = (t * .4 + s[3]) % 1; const a = s[0] * 6.283, R = 14 + s[1] * 26; return [-24 + Math.cos(a) * R, life * 18 * s[2], -92 + Math.sin(a) * R * .7]; });
    keyL.position.set(hx + 30, headY + 20, hz + 60); keyL.target.position.set(hx, headY - 6, hz); keyL.intensity = 2.2; keyL.color.set('#a9c8ff'); rim(V(-60, 100, -200), V(hx, 40, -92), 3.5, '#8fb8ff');
    fx.position.set(hx, headY, hz + 12); fx.color.set('#7fc8ff'); fx.intensity = 45;
    flash = .12 * Math.exp(-Math.max(0, t - .35) * 8) * (t > .35);
  } else if (t < 7.4) { // B: Mia / Leo
    env = 0; const isMia = t < 5.6; const lt = isMia ? t - 3.8 : t - 5.6; const s = isMia ? -1 : 1;
    const kid = isMia ? mia : leo, G = isMia ? fireG : iceG;
    place(kid, s * 8, 0, 4, -s * .25); place(G, s * 15, 0, -14, -s * .35);
    place(isMia ? leo : mia, -s * 8, 0, 4, s * .3); poseAvatar(isMia ? leo : mia, { expr: 'neutral', yaw: -s * .5 });
    place(isMia ? iceG : fireG, -s * 15, 0, -14, s * .35); poseGolem(isMia ? iceG : fireG, { pitch: .1 });
    crowdRing(t, 'idle');
    if (isMia) poseAvatar(mia, { expr: 'happy', wave: t * 9, yaw: -.15, bob: Math.abs(Math.sin(t * 7)) * .06 });
    else poseAvatar(leo, { expr: 'determined', belly: 1, yaw: .1, pitch: -.05 });
    const flex = eBack(lin(.15, .7, lt));
    if (isMia) poseGolem(fireG, { aLx: -1.4 * flex, aRx: -1.4 * flex, aLz: -1.1 * flex - .1, aRz: 1.1 * flex + .1, fLx: -.3 - 1.5 * flex, fRx: -.3 - 1.5 * flex, pitch: .15 - .2 * flex, bob: -.15 * flex });
    else poseGolem(iceG, { aLx: -2.7 * flex, aRx: -2.7 * flex, aLz: -.4, aRz: .4, fLx: -.2, fRx: -.2, pitch: -.35 * flex, lean: -.1 * flex });
    G.userData.glow(isMia ? 1 + flex * .6 : .45 + flex * .25);
    const k = lt / 1.8; cam(V(s * (4.4 + k * .8), 1.6, 15.5 - k * 1.6), V(s * 10.5, 9 + k * 1.2, -6), 56);
    keyFrom(-s * 10, 6, 6, 1.6); rim(V(s * 15, 30, -40), V(s * 8, 3, 4), 2.5, isMia ? '#ff8a3a' : '#7fe6ff');
    fx.position.set(s * 13, 12, -8); fx.color.set(isMia ? '#ff7a2a' : '#6fdcff'); fx.intensity = isMia ? 220 : 90;
    const P = isMia ? embers : snow; P.visible = true;
    updParticles(P, isMia ? (q) => { const life = (t * .5 + q[3]) % 1; return [-15 + (q[0] - .5) * 18 + Math.sin(life * 6 + q[1] * 9) * 1.2, life * 26, -14 + (q[1] - .5) * 12]; }
      : (q) => { const life = (t * .18 + q[3]) % 1; return [15 + (q[0] - .5) * 26 + Math.sin(life * 4 + q[2] * 9), 28 - life * 28, -10 + (q[1] - .5) * 22]; });
    flash = .22 * Math.exp(-lt * 10);
  } else if (t < 13.4) { // C: my turn
    env = 0; place(hero, 0, 0, 4, 0); place(mia, -7, 0, -1, .5); place(leo, 7, 0, -1, -.5);
    place(fireG, -15, 0, -16, .3); place(iceG, 15, 0, -16, -.3); poseGolem(fireG, { pitch: .25 }); poseGolem(iceG, { pitch: .25 });
    crowdRing(t, t > 9 ? 'shock' : 'idle', { cz: -6 });
    poseAvatar(mia, { expr: t > 9 ? 'shock' : 'neutral', yaw: .3 }); poseAvatar(leo, { expr: t > 9 ? 'shock' : 'smile', yaw: -.3, belly: t < 9 ? 1 : 0 });
    crackGroup.visible = t > 9.0; crackGroup.position.set(0, 0, 7.5);
    const reveal = eOut(lin(9.1, 10.4, t)) * 9; crackSegs.forEach(c => c.m.visible = c.d < reveal);
    crackM.emissiveIntensity = t < 12 ? 1.5 + 1.5 * sm(10.4, 11.8, t) : .8;
    beam.material.opacity = t < 12 ? sm(10.6, 11.6, t) * .22 : 0; beam.scale.set(1 + sm(11, 12, t) * .6, 1, 1 + sm(11, 12, t) * .6);
    beamGlow.material.opacity = t < 12 ? sm(9.5, 11.5, t) : 0; beamGlow.scale.setScalar(5 + 7 * sm(10.5, 12, t)); beamGlow.position.y = 1;
    gold.position.set(0, 3, 8); gold.intensity = t < 12 ? 70 * sm(9.2, 11.8, t) : 30 * Math.exp(-(t - 12) * 3);
    if (t < 9.0) { // C1 close up
      const k = lin(7.4, 9, t); poseAvatar(hero, { expr: 'worried', pitch: .08, bob: Math.sin(t * 3) * .02 });
      cam(V(.8, 5.0, 12.2 - k * 1.4), V(0, 4.15, 4), 46); keyFrom(-6, 3, 4, 1.8); rim(V(10, 12, -20), V(0, 5, 4), 2.5);
    } else if (t < 10.6) { // C2 shake
      poseAvatar(hero, { expr: 'shock', armsOut: .55, pitch: .35 }); const k = lin(9, 10.6, t);
      cam(V(3.2, 1.0, 15.5 - k), V(0, 2.6, 5), 54); shk = .35; keyFrom(-6, 3, 6, 1.3);
      dust.visible = true; updParticles(dust, s => { const life = (t * .8 + s[3]) % 1; const a = s[0] * 6.28, R = 1 + s[1] * 6; return [Math.cos(a) * R, life * 4 * s[2], 7.5 + Math.sin(a) * R]; });
      rim(V(0, 2, 9), V(0, 3, 4), 2.5, '#ffb84a');
    } else if (t < 12.0) { // C3 beam
      poseAvatar(hero, { expr: 'shock', armsOut: .9, pitch: -.5 * sm(10.6, 11.5, t) });
      const k = eIO(lin(10.6, 12, t)); cam(V(-2.5, 1.4, 19), lerpV(V(0, 3, 6), V(0, 16, 2), k), 56); shk = .25 + .4 * k;
      sparks.visible = true; updParticles(sparks, s => { const life = (t * .9 + s[3]) % 1; const a = s[0] * 6.28 + life * 3, R = .5 + s[1] * 3; return [Math.cos(a) * R, life * 30, 7.5 + Math.sin(a) * R]; });
      keyFrom(-4, 2, 6, .8); rim(V(0, 2, 9), V(0, 3, 4), 2.2, '#ffb84a'); sparks.material.opacity = .5;
    } else { // C4 pebble
      const lt = t - 12; flash = .9 * Math.exp(-lt * 7);
      const pop = eBack(lin(0, .35, lt)); place(pebble, 0, Math.max(0, Math.sin(clamp(lt / .5) * Math.PI) * 1.4), 8.5, 0); pebble.scale.setScalar(Math.max(.01, pop));
      posePebble(pebble, { expr: lt > .45 ? 'happy' : 'shock', aRx: lt > .55 ? -2.6 : 0, aRz: lt > .55 ? .4 + Math.sin(lt * 18) * .4 : .15, bob: 0 });
      poseAvatar(hero, { expr: 'shock', pitch: .4, armsOut: .4 });
      cam(V(.6, 1.15, 13.2), V(0, 1.9, 7.5), 50); keyFrom(-3, 2, 5, 1.8); rim(V(5, 8, -5), V(0, 1, 8), 2.5);
      dust.visible = true; updParticles(dust, s => { const e = eOut(lt * 1.5), a = s[0] * 6.28, R = .4 + s[1] * 3 * e; return [Math.cos(a) * R, .2 + s[2] * 1.5 * e, 8.5 + Math.sin(a) * R]; });
      dust.material.opacity = .3 * (1 - lin(0, 1.0, lt));
    }
  } else if (t < 15.0) { // D: laughing
    env = 0; place(mia, -3.6, 0, -1, .35); place(leo, 3.6, 0, -1, -.35);
    poseAvatar(mia, { expr: 'laugh', belly: 1, bob: Math.abs(Math.sin(t * 11)) * .15, pitch: -.2, roll: Math.sin(t * 11) * .05 });
    poseAvatar(leo, { expr: 'laugh', bob: Math.abs(Math.sin(t * 10 + 1)) * .15, pitch: -.25, wave: t * 6 });
    leo.userData.armR.rotation.set(-1.6, 0, -.3); // pointing
    place(fireG, -11, 0, -16, .35); place(iceG, 11, 0, -16, -.35);
    poseGolem(fireG, { bob: Math.abs(Math.sin(t * 8)) * .25, aLx: -.8, aRx: -.8, aLz: .2, aRz: -.2, fLx: -1.2, fRx: -1.2, pitch: -.2 });
    poseGolem(iceG, { bob: Math.abs(Math.sin(t * 8 + 1)) * .25, aRx: -1.4, fRx: -.3, pitch: -.25 });
    crowdRing(t, 'laugh', { cz: -5, R: 12 });
    const k = lin(13.4, 15, t); cam(V(0, 3.4, 12.5 - k * 1.5), V(0, 5.2, -3), 56, Math.sin(t * 3) * .01);
    keyFrom(0, 6, 6, 1.6); rim(V(0, 30, -50), V(0, 3, -1), 2.2);
  } else if (t < 19.4) { // E1 night with pebble
    env = 0; wall.visible = crate.visible = true;
    if (t < 16.6) {
      place(hero, 14.6, 0, 13.6, 0); poseAvatar(hero, { sit: 1, expr: 'smile', yaw: .25, pitch: .1 });
      place(pebble, 17.0, 2.0, 13.6, -.4); posePebble(pebble, { expr: 'happy', aRx: -2.7, aRz: .3 + Math.sin(t * 14) * .4 });
      const k = lin(15, 16.6, t); cam(V(16.4 - k * .4, 3.6, 24.5 - k * .8), V(15.9, 3.0, 13.6), 48);
      keyFrom(-4, 5, 6, 1.4, '#c9d6ff'); rim(V(10, 25, -20), V(15, 3, 13), 3, '#9fc0ff');
    } else if (t < 18.0) {
      const lt = t - 16.6; place(hero, 13.8, 0, 13.6, 0); poseAvatar(hero, { sit: 1, expr: lt > .7 ? 'smile' : 'neutral', yaw: .6 });
      // punch crate, bounce back
      const hit = .45, bx = lt < hit ? 16.2 + eIn(lin(.15, hit, lt)) * .9 : 17.1 - eOut(lin(hit, 1.0, lt)) * 2.0;
      const fall = eOut(lin(hit, .9, lt));
      place(pebble, bx, Math.sin(clamp((lt - hit) / .5) * Math.PI) * .9, 17.5, Math.PI / 2); pebble.rotation.x = 0; pebble.rotation.z = fall * 1.45;
      posePebble(pebble, { expr: lt < hit ? 'neutral' : 'shock', aRx: lt < hit ? -1.6 * eIn(lin(.1, hit, lt)) : -2.8, aLx: -1.0, walk: lt * 20 * (lt < hit), walkAmp: .5 });
      crate.rotation.z = -.08 * Math.sin(clamp((lt - hit) * 6) * Math.PI);
      cam(V(16.8, 2.2, 28.5), V(16.8, 1.3, 17.5), 48); keyFrom(-3, 4, 6, 1.6, '#d0dcff'); rim(V(25, 10, 5), V(17, 1, 17.5), 2.5, '#9fc0ff');
      flash = lt > hit && lt < hit + .1 ? .12 : 0; shk = lt > hit && lt < hit + .25 ? .12 : 0;
    } else {
      const lt = t - 18.0; place(hero, 13.8, 0, 13.6, 0); poseAvatar(hero, { sit: 1, expr: lt > .9 ? 'laugh' : 'smile', yaw: .5, bob: lt > .9 ? Math.abs(Math.sin(t * 10)) * .08 : 0 });
      const jump = lt > .35 ? clamp((lt - .35) / .55) : 0; const yy = 2.0 + Math.sin(jump * Math.PI * .5) * 1.2 * (jump < .4 ? jump / .4 : 1) - (jump > .4 ? eIn((jump - .4) / .6) * 3.2 : 0);
      place(pebble, 17.0 + jump * .6, Math.max(0, yy), 13.6 + jump * 1.6, 0);
      const flap = Math.sin(lt * 38);
      posePebble(pebble, { expr: jump > .5 ? 'shock' : 'neutral', look: [0, -1], aLz: -1.4 - flap * .6, aRz: 1.4 + flap * .6, aLx: 0, aRx: 0 });
      if (yy <= 0.01 && jump > .9) { pebble.scale.set(1.3, .7, 1.3); }
      cam(V(16.2, 3.0, 25.5), V(16.4, 1.6, 14.5), 50); keyFrom(-4, 5, 6, 1.4, '#c9d6ff'); rim(V(10, 25, -20), V(15, 3, 13), 3, '#9fc0ff');
      dust.visible = jump > .9; if (jump > .9) { const e = eOut((lt - 1.25) * 2); updParticles(dust, s => { const a = s[0] * 6.28, R = .3 + s[1] * 1.5 * e; return [17.6 + Math.cos(a) * R, .1 + s[2] * .5 * e, 15.2 + Math.sin(a) * R]; }); dust.material.opacity = .5 * (1 - e); }
    }
  } else if (t < 24.4) { // E2 timelapse
    env = 0; const lt = t - 19.4;
    const g = eIO(lin(0.6, 4.6, lt)); const n = Math.max(1, Math.floor(g * NS));
    setStones(n, d => ({ p: d.pile, s: d.s, rot: d.rot }));
    wall.visible = false;
    const cyc = (lt * mix(1.6, 4, lin(0, 4, lt))) % 1; const top = stoneData[Math.min(NS - 1, n)].pile;
    const from = V(20, 0, 13), to = V(top.x - 2.4, 0, top.z + 2.4);
    const pp = lerpV(from, to, cyc < .8 ? cyc / .8 : 1);
    place(pebble, pp.x, 0, pp.z, Math.atan2(to.x - from.x, to.z - from.z)); posePebble(pebble, { expr: 'happy', walk: lt * 30, walkAmp: .6, aLx: -3.0, aRx: -3.0, aLz: .2, aRz: -.2 });
    const rockHeld = stoneData[NS - 1]; // reuse: draw held stone via crate? use a box
    crate.visible = cyc < .8; crate.position.set(pp.x, 2.05, pp.z); crate.rotation.set(0, lt * 3, 0); crate.scale.setScalar(.5); crate.material = stoneMat;
    sky.rotation.y = lt * .25; moon.position.set(-260 + lt * 160, 420 - Math.abs(lt - 2.5) * 40, -900); moonCore.position.copy(moon.position);
    cam(V(13.5 + lt * .4, 7.5 - lt * .2, 20 - lt * .2), V(23.5, 2.2, 7), 54);
    keyFrom(-10, 8, 6, 1.3, '#c9d6ff'); rim(V(10, 25, -20), V(25, 3, 6), 2.5, '#9fc0ff');
    extra = () => { const nn = Math.max(1, Math.round(1 + eIO(lin(.3, 4.7, lt)) * 364)); const a2 = clamp(lt / .3);
      hg.save(); hg.globalAlpha = a2; hg.font = 'bold 64px Pop'; hg.textAlign = 'center'; hg.lineWidth = 12; hg.strokeStyle = '#000'; hg.strokeText('NIGHT', W / 2, H * .17); hg.fillStyle = '#fff'; hg.fillText('NIGHT', W / 2, H * .17);
      hg.font = 'bold 170px Pop'; hg.lineWidth = 18; hg.strokeText(String(nn), W / 2, H * .17 + 135); hg.fillStyle = '#ffd83a'; hg.fillText(String(nn), W / 2, H * .17 + 135); hg.restore(); hg.textAlign = 'left'; };
  } else if (t < 31.0) { // F: storm
    env = Math.min(1, lin(24.4, 25.2, t)); bloomS = 1.0;
    place(storm, 0, 32, -230, 0); storm.userData.eye(sm(24.7, 25.1, t) * 1.2); storm.userData.glow(.8 + .4 * Math.sin(t * 5));
    poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2, bob: Math.sin(t * 1.3) * 1.5 });
    stormClouds(t, V(0, 30, -230), 120, 140);
    setStones(NS, d => ({ p: d.pile, s: d.s, rot: d.rot }));
    const flick = (k) => (Math.sin(t * 37 + k) > .6 ? .5 : 1);
    if (t < 26.4) {
      const lt = t - 24.4; const k = eOut(lt / 2); cam(V(-8 + k * 2, 2.5 + k * 1.5, 34 - k * 5), V(6, 78 + k * 10, -170), 62);
      keyFrom(0, 10, 10, .6, '#b9a0ff'); rim(V(0, 100, -230), V(0, 3, 0), 2, '#b04dff');
      if (lt > .5 && lt < .62) { bolt(0, V(-60, 150, -200), V(-30, 0, -120)); flash = .35; fx.intensity = 700; fx.position.set(-30, 40, -100); fx.color.set('#c9b0ff'); }
      if (lt > 1.3 && lt < 1.42) { bolt(1, V(70, 160, -210), V(40, 0, -110)); flash = .25; fx.intensity = 700; fx.position.set(40, 40, -100); }
      place(hero, -3, 0, 22, Math.PI - .3); poseAvatar(hero, { pitch: -.5 }); place(pebble, -1.4, 0, 21.5, Math.PI - .3); posePebble(pebble, { expr: 'shock' });
      storm.position.set(10, 20, -170); storm.scale.setScalar(storm.userData.baseScale * 1.15);
      halo.visible = true; halo.position.set(10, 110, -230); halo.material.opacity = .55 * sm(0, .8, lt);
    } else if (t < 29.6) {
      const isF = t < 28.0, lt = isF ? t - 26.4 : t - 28.0, s = isF ? -1 : 1, G = isF ? fireG : iceG;
      place(isF ? iceG : fireG, -s * 15, 0, -16, s * .3); poseGolem(isF ? iceG : fireG, { pitch: -.3, aLx: -.6, aRx: -.6 });
      if (!isF) { place(fireG, -15, 0, -16, 0); fireG.rotation.z = 1.45; fireG.userData.eye(0); fireG.userData.glow(.2); }
      place(G, s * 15, 0, -16, s * .3);
      const fall = eIn(lin(.35, 1.15, lt));
      if (isF) G.rotation.z = fall * 1.45; else { G.rotation.x = -fall * 1.45; G.rotation.y = s * .3; }
      G.userData.eye(1 - fall); G.userData.glow(mix(1.6, .2, fall));
      poseGolem(G, { aLx: -.6 - fall * 1.5, aRx: -.6 - fall * 1.5, aLz: -.4 - fall, aRz: .4 + fall, pitch: -.3 + fall * .6 });
      if (lt > .1 && lt < .3) { bolt(isF ? 2 : 3, V(s * 15 + 20, 200, -200), V(s * 15, 22, -16)); flash = .35; fx.intensity = 700; fx.position.set(s * 15, 30, -10); fx.color.set('#d8c4ff'); }
      cam(V(s * 5, 3.5, 15 + lt), V(s * 15, 10 - fall * 4, -14), 58); shk = lt > 1.1 && lt < 1.5 ? .6 : (lt > .1 && lt < .4 ? .3 : 0);
      keyFrom(-s * 10, 8, 8, .9, '#c9b6ff'); rim(V(0, 80, -230), V(s * 15, 10, -16), 2.4, '#b04dff');
      dust.visible = lt > 1.1; if (lt > 1.1) { const e = eOut((lt - 1.1) * 1.4); updParticles(dust, q => { const a = q[0] * 6.28, R = 3 + q[1] * 16 * e; return [s * 15 + (isF ? s * 14 : 0) + Math.cos(a) * R, q[2] * 7 * e, -16 + (isF ? 0 : 14) + Math.sin(a) * R * .6]; }); dust.material.opacity = .6 * (1 - lin(1.1, 1.6, lt) * .5); }
      const P = isF ? embers : snow; P.visible = true; updParticles(P, q => { const life = (t * .4 + q[3]) % 1; return [s * 20 + (q[0] - .5) * 30, life * 20 * (1 - fall * .7), -12 + (q[1] - .5) * 20]; });
    } else {
      const lt = t - 29.6;
      place(fireG, -15, 0, -16, 0); fireG.rotation.z = 1.45; fireG.userData.eye(0); fireG.userData.glow(.2);
      place(iceG, 15, 0, -16, .3); iceG.rotation.x = -1.45; iceG.userData.eye(0); iceG.userData.glow(.2);
      place(hero, 0, 0, 2, 0); poseAvatar(hero, { expr: 'worried', pitch: -.3, yaw: .2 });
      place(pebble, 1.8, 0, 2.4, -.3); posePebble(pebble, { expr: 'neutral', look: [-.6, -.6] });
      const all = [mia, leo, ...crowd];
      all.forEach((c, i) => { const dir = i % 2 ? 1 : -1; const z = 9 - (i % 5) * 3.2 + (i % 3); const x = -dir * 22 + dir * (lt * 17 + (i * 2.3) % 7);
        place(c, x, 0, z, dir * Math.PI / 2); poseAvatar(c, { walk: lt * 16 + i, walkAmp: 1.1, expr: 'shock', bob: Math.abs(Math.sin(lt * 16 + i)) * .18, pitch: .1 }); });
      cam(V(.5, 3.2, 20), V(0, 3.8, 0), 56); keyFrom(4, 6, 6, 1.0, '#c9b6ff'); rim(V(0, 60, -200), V(0, 3, 2), 2.5, '#b04dff');
      if (lt > .55 && lt < .66) { bolt(0, V(-40, 150, -150), V(-20, 0, -60)); flash = .3; fx.intensity = 700; fx.position.set(-20, 40, -40); }
    }
  } else if (t < 34.0) { // G: pebble looks up
    env = 1; const lt = t - 31.0; halo.visible = true; halo.position.set(0, 120, -290); halo.material.opacity = .4;
    setStones(NS, d => ({ p: d.pile, s: d.s, rot: d.rot }));
    place(pebble, 0, 0, 5.5, .0); posePebble(pebble, { expr: lt > 1.6 ? 'happy' : 'neutral', look: [0, -1], glow: 1.6 * sm(2.0, 3.0, lt), aLx: 0, aRx: 0 });
    pebble.userData.body.rotation.x = -.25;
    place(storm, 0, 32, -230, 0); storm.userData.eye(1.2); stormClouds(t, V(0, 30, -230), 120, 140);
    poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2 });
    const k = lin(0, 3, lt); cam(V(0, 4.2 - k * .5, 9.6 - k * .9), V(0, .9, 5.5), 50);
    keyFrom(0, 3, 4, 1.4, '#ffe0c0'); rim(V(0, 10, -10), V(0, 1, 5.5), 2.5, '#b04dff');
    gold.position.set(0, 1.5, 7); gold.intensity = 18 * sm(1.8, 3, lt);
    sparks.visible = lt > 2; updParticles(sparks, s => { const life = (t * .7 + s[3]) % 1; const a = s[0] * 6.28 + life * 4, R = .6 + s[1] * 1.6; return [Math.cos(a) * R, life * 4, 5.5 + Math.sin(a) * R]; });
    sparks.material.opacity = .5 * sm(2, 3, lt);
  } else if (t < 40.6) { // H: assembly + reveal
    env = 1; bloomS = .75; halo.visible = true; halo.position.set(0, 120, -290); halo.material.opacity = .4;
    place(storm, 0, 32, -230, 0); storm.userData.eye(1.2); stormClouds(t, V(0, 30, -230), 120, 140);
    poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2 });
    place(fireG, -32, 0, -6, 0); fireG.rotation.z = 1.45; fireG.userData.eye(0); fireG.userData.glow(.2);
    place(iceG, 32, 0, -8, .3); iceG.rotation.x = -1.45; iceG.userData.eye(0); iceG.userData.glow(.2);
    if (t < 37.0) {
      const lt = t - 34.0;
      place(pebble, 0, 0, -6, 0); posePebble(pebble, { expr: 'happy', glow: 4, aLx: -2.8, aRx: -2.8, aLz: -.4, aRz: .4 }); pebble.visible = lt < .9; pebble.scale.setScalar(1 + lt * .8);
      gold.position.set(0, 4, -4); gold.intensity = (60 + lt * 40) * (lt < 1.2 ? 1 : .4);
      setStones(NS, (d, i) => { const st = .15 + (i / NS) * 2.2 + d.rnd * .25, k = clamp((lt - st) / .7); const e = eIO(k);
        const p = lerpV(d.pile, d.target, e); p.y += Math.sin(k * Math.PI) * (8 + d.rnd * 10);
        const ang = (1 - e) * 2.5; p.x += Math.sin(ang * 3 + i) * (1 - e) * 2; const sc = mix(d.s, 3.6 + d.rnd * 1.6, eOut(k));
        return { p, s: sc, rot: new THREE.Euler(d.rot.x + k * 6, d.rot.y + k * 4, d.rot.z) }; });
      stoneMat.emissive.set('#ff9a1a'); stoneMat.emissiveIntensity = .12 * sm(0, 1, lt);
      const k = eIO(lin(0, 3, lt)); cam(lerpV(V(20, 16, 36), V(16, 24, 62), k), lerpV(V(14, 6, 0), V(0, 26, -10), k), 60);
      keyFrom(-10, 10, 10, 1.0, '#ffe0c0'); rim(V(0, 50, -120), V(0, 20, -10), 2.5, '#b04dff');
      place(hero, 8, 0, 16, Math.PI + .4); poseAvatar(hero, { pitch: -.5, armsOut: .2 });
      sparks.visible = true; sparks.material.opacity = 1; updParticles(sparks, s => { const life = (t * .5 + s[3]) % 1; const a = s[0] * 6.28 + life * 6, R = 6 + s[1] * 22; return [Math.cos(a) * R, life * 70, -10 + Math.sin(a) * R * .6]; });
      shk = .2 + .25 * lin(0, 3, lt);
    } else {
      const lt = t - 37.0; flash = 1.0 * Math.exp(-lt * 4);
      place(colossal, COL_POS.x, 0, COL_POS.z, 0);
      const roar = sm(1.0, 1.6, lt);
      poseGolem(colossal, { aLx: -.4 * roar, aRx: -.4 * roar, aLz: -.12 - .9 * roar, aRz: .12 + .9 * roar, fLx: -.25 - .9 * roar, fRx: -.25 - .9 * roar, pitch: .2 - .25 * roar, bob: Math.sin(lt * 2) * .05 });
      colossal.userData.eye(sm(.9, 1.2, lt) * (1 + 1.5 * Math.exp(-Math.max(0, lt - 1.2) * 4))); colossal.userData.glow(.4 + .25 * roar);
      place(hero, 3.5, 0, 12, Math.PI + .3); poseAvatar(hero, { pitch: -.6, expr: 'shock' });
      cam(V(11 - lt * 1.2, 1.8 + lt * .3, 31 - lt * .6), V(0, 30 + lt * 1.2, -10), 66);
      keyFrom(-20, 10, 10, 1.6, '#ffe0c0'); rim(V(-60, 80, -150), V(0, 40, -10), 4, '#c070ff');
      gold.position.set(0, 60, 20); gold.intensity = 30 * sm(.9, 1.3, lt);
      shk = lt < .6 ? .5 * (1 - lt / .6) : (lt > 1.0 && lt < 1.8 ? .35 : 0);
      dust.visible = true; const e = eOut(lt * .7); updParticles(dust, s => { const ang = s[0] * 6.28, R = 10 + s[1] * 40 * e; return [Math.cos(ang) * R, s[2] * 12 * e, -10 + Math.sin(ang) * R * .6]; }); dust.material.opacity = .55 * (1 - lin(0, 3.6, lt));
    }
  } else if (t < 43.0) { // I: punch
    const lt = t - 40.6; bloomS = 1.2;
    const hit = .62;
    env = lt < 1.0 ? 1 : 1 + sm(1.0, 2.4, lt);
    place(colossal, -14, 0, -40, Math.PI - .25);
    const wind = eIO(lin(0, .4, lt)), pun = eIn(lin(.4, hit, lt)), rec = eOut(lin(hit + .3, 2.4, lt));
    poseGolem(colossal, { aRx: mix(mix(0, .7, wind), -1.75, pun) * (1 - rec * .4), aRz: .15, fRx: mix(-1.3 * wind, 0, pun), aLx: -.6 * wind + .4 * pun, aLz: -.3, fLx: -1.2,
      twist: mix(.45 * wind, -.35, pun) * (1 - rec), lean: .25 * pun * (1 - rec * .5), pitch: .1 });
    colossal.position.z = -40 - 10 * pun; colossal.position.x = -14 + 3 * pun; colossal.userData.eye(1.3); colossal.userData.glow(.8);
    place(storm, 18, 14, -140, -.25); poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2 });
    const ex = clamp((lt - hit) / 1.6);
    if (lt > hit) { storm.userData.eye(1.2 * (1 - ex)); storm.userData.glow(1 - ex);
      let i = 0; storm.traverse(o => { if (o.isMesh) { const r = rng(i++ + 1); const off = V((r() - .5) * 2, r() * 1.2 - .2, -r() * 1.5).multiplyScalar(eOut(ex) * 90 / storm.scale.x); o.position.add(off); o.userData.off = off; } });
      storm.visible = ex < .98; }
    if (lt < hit + 1.2) stormClouds(t, V(18, 26, -140), 100 * (1 + (lt > hit ? eOut(ex) * 2 : 0)), 100, lt > hit ? 1 - eOut(ex) : 1);
    flash = lt > hit ? 1.1 * Math.exp(-(lt - hit) * 3) : 0;
    shk = lt > hit ? 1.2 * Math.exp(-(lt - hit) * 2.5) : .15;
    const k = eOut(lin(0, 2.4, lt));
    cam(V(-62 + k * 6, 24 + k * 4, 28 + k * 6), V(6, 58, -105), 56, .03);
    keyFrom(-20, 10, 10, 1.2, '#ffe0c0'); rim(V(0, 60, -150), V(0, 60, -45), 3, lt > hit ? '#ffd48a' : '#b04dff');
    sparks.visible = lt > hit; updParticles(sparks, s => { const e = eOut((lt - hit) * .8); const a = s[0] * 6.28, b = s[1] * 3.14; const R = e * 120 * (.3 + s[2]); return [10 + Math.cos(a) * Math.sin(b) * R, 70 + Math.cos(b) * R, -105 + Math.sin(a) * Math.sin(b) * R]; });
    sparks.material.opacity = 1 - lin(hit, 2.4, lt);
  } else if (t < 45.4) { // J: dawn
    env = 2; const lt = t - 43.0;
    place(hero, 0, 0, 4, 0); poseAvatar(hero, { expr: 'happy', bob: Math.abs(Math.sin(t * 6)) * .05, yaw: .15 });
    hero.userData.armL.rotation.set(-2.7, 0, -.3);
    place(pebble, 1.55, 4.22, 4.1, -.2); posePebble(pebble, { expr: lt > 1.4 ? 'wink' : 'happy', aRx: -2.7, aRz: .3 + Math.sin(t * 10) * .35, glow: .6 });
    pebble.scale.setScalar(.75);
    place(mia, -4.5, 0, 1.5, .35); poseAvatar(mia, { expr: 'happy', armsUp: .9, bob: Math.abs(Math.sin(t * 8)) * .25 });
    place(leo, 4.5, 0, 1.5, -.35); poseAvatar(leo, { expr: 'happy', armsUp: .9, bob: Math.abs(Math.sin(t * 8 + 1)) * .25 });
    crowdRing(t, 'cheer', { cz: -5, R: 12 });
    place(fireG, -14, 0, -16, .3); place(iceG, 14, 0, -16, -.3); poseGolem(fireG, { aLx: -2.6, aRx: -2.6, bob: Math.abs(Math.sin(t * 5)) * .2 }); poseGolem(iceG, { aLx: -2.6, aRx: -2.6, bob: Math.abs(Math.sin(t * 5 + 1)) * .2 });
    const k = lt / 2.4; cam(V(1.6 - k * 1.2, 4.6, 13.2 - k * 1.2), V(.4, 5.0, 4), 50);
    keyFrom(-6, 6, 5, 2.2, '#ffd6a0'); rim(V(30, 30, -60), V(0, 4, 4), 3.5, '#ffb66a');
    sunGlow.position.set(120, 60, -600);
    motes.visible = true; updParticles(motes, s => { const life = (t * .1 + s[3]) % 1; return [(s[0] - .5) * 20, 1 + s[1] * 10 + life * 3, (s[2] - .5) * 10 + 4]; });
    sparks.visible = true; sparks.material.opacity = .35; updParticles(sparks, s => { const life = (t * .35 + s[3]) % 1; return [(s[0] - .5) * 26, 18 - life * 18, (s[1] - .5) * 14 - 6]; });
  } else { // K: brothers
    const lt = t - 45.4; env = 2 + sm(0, .9, lt); bloomS = 1.0;
    farClouds.visible = true; farEyes.visible = true;
    { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), r = rng(66);
      for (let i = 0; i < 200; i++) { const x = (r() - .5) * 900, y = 90 + r() * 200 * (1 - Math.abs(x) / 600), z = -520 - r() * 120; const s = 30 + r() * 60;
        q.setFromEuler(new THREE.Euler(r(), r() + t * .02, r())); m.compose(V(x + Math.sin(t * .3 + i) * 6, y, z), q, V(s, s * .6, s)); farClouds.setMatrixAt(i, m); }
      farClouds.instanceMatrix.needsUpdate = true; }
    const pos = [[-150, 170, -470], [0, 225, -480], [150, 160, -470]];
    eyePairs.forEach((g, i) => { const o = sm(.5 + i * .55, .75 + i * .55, lt); g.position.set(...pos[i]); g.scale.set(1, Math.max(.01, o), 1); g.children.forEach(c => { if (c.isSprite) c.material.opacity = o; else c.material.emissiveIntensity = 5 * o * (1 + .3 * Math.sin(t * 6 + i)); }); });
    const k = eOut(lin(0, 3.1, lt)); cam(V(-6, 38 + k * 4, 70 - k * 10), V(0, 185 + k * 15, -480), 58);
    keyFrom(0, 10, 10, .6, '#b9a0ff'); rim(V(0, 100, -400), V(0, 3, 0), 2, '#ff2b3d');
    if (lt > 1.3 && lt < 1.4) { bolt(1, V(-80, 300, -470), V(-40, 0, -300)); flash = .25; fx.intensity = 500; fx.position.set(-40, 40, -200); fx.color.set('#ff9aa0'); }
    if (lt > 2.4 && lt < 2.5) { bolt(2, V(120, 300, -470), V(80, 0, -300)); flash = .2; fx.intensity = 500; fx.position.set(80, 40, -200); }
    place(hero, 0, 0, 22, Math.PI); poseAvatar(hero, { pitch: -.3 }); place(pebble, 1.55, 4.22, 22.1, Math.PI); pebble.scale.setScalar(.75); posePebble(pebble, { expr: 'shock', aLx: 0, aRx: 0 });
    fade = lin(48.25, 48.6, t);
  }
  return { flash, fade, extra, env, shk, bloomS };
  }


  return { CAPS, DURATION, SEGMENTS, frame };
}
