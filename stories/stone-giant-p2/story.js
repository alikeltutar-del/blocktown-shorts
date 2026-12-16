// Story: In This Town, a Stone Giant Chooses You at 12 — Part 2 of 2 (final)
// Recap: tiny Pebble became the biggest giant and beat the Storm King with one punch.
// But the Storm King had three brothers (ice, sand, lightning). Pebble tries to grow again: nothing, his stones are gone.
// The brothers laugh, the town gives up. The narrator remembers how Pebble got big: one stone at a time.
// He gives Pebble one stone. Mia gives one. Leo throws one (bonk). Then the whole town does: 1,000+ stones.
// Pebble becomes a colossus "made of all of us". Three storms... ONE CLAP. Dawn: every stone goes home,
// and now every kid in town keeps one stone. Just in case. THE END.
export default function (E) {
  const { COL_POS, NS, THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV, rng,
    scene, hero, mia, leo, crowd, pebble, colossal, storm, fireG, iceG, makeGolem, poseGolem, poseAvatar, posePebble, crowdRing,
    stormClouds, setStones, stoneData, stoneMat, stones, bolt, fx, gold, halo, sparks, dust, snow, embers, motes, updParticles,
    glowSprite, sunGlow, wall, sky, moon, moonCore, PILE } = E;

  // ---------- the three Storm Brothers ----------
  const iceB = makeGolem({ seed: 21, h: 92, rock: '#5d7d9e', crack: '#8ff0ff', eye: '#ff2b3d', horns: true, spikes: true });
  const sandB = makeGolem({ seed: 22, h: 104, rock: '#9a7440', crack: '#ffb040', eye: '#ff2b3d', horns: true, spikes: true });
  const boltB = makeGolem({ seed: 23, h: 98, rock: '#2c2a4e', crack: '#fff27a', eye: '#ff2b3d', horns: true, spikes: true });
  const BROS = [iceB, sandB, boltB];
  const BPOS = [[-88, -218], [0, -250], [88, -218]];
  for (const g of BROS) { g.userData.baseScale = g.scale.x; scene.add(g); g.visible = false; }
  function placeBros(dy = 0, dz = 0, spread = 1) {
    BROS.forEach((g, i) => { const [x, z] = BPOS[i]; const X = x * spread, Z = z + dz; place(g, X, dy, Z, Math.atan2(-X, -Z)); });
  }
  function resetBros() { for (const g of BROS) { g.visible = false; g.rotation.set(0, 0, 0); g.userData.eye(1); g.userData.glow(1);
    g.traverse(o => { if (o.userData.off) { o.position.sub(o.userData.off); o.userData.off = null; } }); } }
  function explode(g, ex, seed) { let i = 0; g.traverse(o => { if (o.isMesh) { const r = rng(i++ * 7 + seed); const off = V((r() - .5) * 2, r() * 1.2 - .2, (r() - .5) * 1.5).multiplyScalar(eOut(ex) * 110 / g.scale.x); o.position.add(off); o.userData.off = off; } }); }
  const BHEAD = (i, dy = 0) => { const g = BROS[i]; return V(g.position.x, g.position.y + g.scale.x * 9.6 + dy, g.position.z); };

  // ---------- stones people hold ----------
  const heldMat = new THREE.MeshStandardMaterial({ color: '#8d8780', emissive: '#ffb21a', emissiveIntensity: .0, roughness: .9, flatShading: true });
  const kids = [hero, mia, leo, ...crowd];
  for (const av of kids) { const s = box(.8, .66, .75, heldMat, 0, -2.08, .1); s.rotation.set(.3, .5, .2); s.visible = false; av.userData.armR.add(s); av.userData.held = s; }
  const flyMat = new THREE.MeshStandardMaterial({ color: '#9a938a', emissive: '#ffb21a', emissiveIntensity: .35, roughness: .9, flatShading: true });
  const fStone = box(.8, .66, .75, flyMat); scene.add(fStone);
  const fGlow = glowSprite(new THREE.Color(1.6, 1.05, .35), 2.6); scene.add(fGlow);
  const chip = box(.3, .24, .28, mat('#8d8a86', { roughness: .9, flatShading: true })); scene.add(chip);
  // shockwave rings
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, .7), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 128), ringM); ring.rotation.x = -Math.PI / 2; scene.add(ring);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(.6, 1, 128), ringM.clone()); ring2.rotation.x = -Math.PI / 2; scene.add(ring2);
  const clapGlow = glowSprite(new THREE.Color(2.4, 1.7, .6), 40); scene.add(clapGlow);
  const mine = [fStone, fGlow, chip, ring, ring2, clapGlow];

  const P0 = V(0, 0, -4); // Pebble's spot while the town gives stones
  const handsFwd = (av, k = 1) => { const u = av.userData; u.armL.rotation.set(-1.3 * k, 0, .5 * k); u.armR.rotation.set(-1.3 * k, 0, -.5 * k); };
  const pebbleHead = V(0, 2.0, 0);

  const CAPS = [
    [0.05, 1.2, 'IN THIS TOWN,'], [1.2, 2.4, 'MY *TINY* GIANT'], [2.4, 3.8, 'BEAT THE *STORM KING*.'],
    [3.85, 5.6, 'BUT HE HAD *BROTHERS*.'], [5.65, 7.6, '*THREE* OF THEM.'],
    [7.65, 9.3, 'PEBBLE TRIED TO *GROW*...'], [9.35, 10.8, '*NOTHING.*'], [10.85, 12.4, 'HIS STONES WERE *GONE*.'], [12.45, 13.9, 'THE BROTHERS *LAUGHED*.'],
    [13.95, 15.6, '*ICE.* *SAND.* *LIGHTNING.*'], [15.65, 17.3, 'OUR GIANTS WERE STILL *HURT*.'], [17.35, 19.0, 'EVERYONE GAVE *UP*.'],
    [19.05, 20.6, 'BUT I *REMEMBERED*...'], [20.65, 22.3, 'HOW PEBBLE GOT *BIG*.'], [22.35, 23.9, '*ONE STONE* AT A TIME.'],
    [23.95, 25.5, 'SO I GAVE HIM *ONE*.'], [25.55, 26.9, '*MIA* GAVE ONE.'], [26.95, 28.3, '*LEO* GAVE ONE.'], [28.35, 31.4, 'THEN THE *WHOLE TOWN* DID.'],
    [31.45, 33.4, 'PEBBLE STARTED TO *GLOW*...'], [33.45, 35.0, 'AND *GROW*...'],
    [35.05, 36.6, 'BIGGER THAN *BEFORE*.'], [36.65, 38.4, 'MADE OF *ALL OF US*.'],
    [38.45, 40.1, 'THE BROTHERS *ATTACKED*.'], [40.15, 41.5, 'THREE STORMS...'], [41.55, 43.6, '*ONE CLAP.*'],
    [43.65, 45.6, 'EVERY STONE WENT *HOME*.'], [45.65, 47.6, 'AND NOW EVERY KID...'], [47.65, 49.6, 'KEEPS *ONE STONE*.'], [49.65, 51.3, '*JUST IN CASE.*'],
  ];
  const DURATION = 52.6;
  const SEGMENTS = [0, 3.8, 7.6, 13.9, 19.05, 23.95, 28.35, 31.4, 35, 38.4, 41.55, 43.6, 47.65, 52.6];

  const badge = (txt, a, y = H * .085, fill = '#ffd83a') => () => { if (a <= 0) return; hg.save(); hg.globalAlpha = clamp(a); hg.translate(W / 2, y);
    hg.font = 'bold 64px Pop'; const w = hg.measureText(txt).width + 80; hg.fillStyle = fill; hg.strokeStyle = '#000'; hg.lineWidth = 9;
    hg.beginPath(); hg.roundRect(-w / 2, -52, w, 104, 28); hg.fill(); hg.stroke(); hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText(txt, 0, 5); hg.restore(); hg.textAlign = 'left'; };
  const counter = (label, n, a) => () => { hg.save(); hg.globalAlpha = clamp(a); hg.textAlign = 'center'; hg.lineJoin = 'round';
    hg.font = 'bold 64px Pop'; hg.lineWidth = 12; hg.strokeStyle = '#000'; hg.strokeText(label, W / 2, H * .15); hg.fillStyle = '#fff'; hg.fillText(label, W / 2, H * .15);
    hg.font = 'bold 170px Pop'; hg.lineWidth = 18; const s = n.toLocaleString('en-US'); hg.strokeText(s, W / 2, H * .15 + 135); hg.fillStyle = '#ffd83a'; hg.fillText(s, W / 2, H * .15 + 135); hg.restore(); hg.textAlign = 'left'; };

  function frame(t) {
    let flash = 0, fade = 0, extra = null, env = 0, shk = 0, bloomS = .7;
    resetBros(); for (const o of mine) o.visible = false; for (const av of kids) av.userData.held.visible = false;
    heldMat.emissiveIntensity = 0; chip.rotation.set(0, 0, 0); fStone.material = flyMat; halo.material.color.setRGB(.7, .25, 1.2); snow.material.size = .3; dust.material.opacity = .55; fStone.scale.setScalar(1); fStone.rotation.set(0, 0, 0); pebble.userData.body.rotation.set(0, 0, 0);
    const broIdle = (g, i, o = {}) => { poseGolem(g, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2, bob: Math.sin(t * 1.2 + i * 2) * .25, ...o }); };

    if (t < 3.8) { // A: recap — ONE PUNCH
      const lt = t, hit = 1.25; bloomS = 1.15;
      env = lt < 1.6 ? 1 : 1 + .35 * sm(1.6, 3.8, lt);
      place(colossal, -14, 0, -40, Math.PI - .25);
      const wind = eIO(lin(0, 1.0, lt + .35)), pun = eIn(lin(1.0, hit, lt)), rec = eOut(lin(hit + .3, 3.8, lt));
      poseGolem(colossal, { aRx: mix(mix(0, .7, wind), -1.75, pun) * (1 - rec * .4), aRz: .15, fRx: mix(-1.3 * wind, 0, pun), aLx: -.6 * wind + .4 * pun, aLz: -.3, fLx: -1.2,
        twist: mix(.45 * wind, -.35, pun) * (1 - rec), lean: .25 * pun * (1 - rec * .5), pitch: .1 });
      colossal.position.z = -40 - 10 * pun; colossal.position.x = -14 + 3 * pun; colossal.userData.eye(1.4); colossal.userData.glow(.9);
      place(storm, 18, 14, -140, -.25); poseGolem(storm, { aLx: -.6, aRx: -.6, aLz: -.6, aRz: .6, fLx: -.9, fRx: -.9, pitch: .2 }); storm.userData.eye(1.3);
      const ex = clamp((lt - hit) / 1.6);
      if (lt > hit) { storm.userData.eye(1.2 * (1 - ex)); storm.userData.glow(1 - ex);
        let i = 0; storm.traverse(o => { if (o.isMesh) { const r = rng(i++ + 1); const off = V((r() - .5) * 2, r() * 1.2 - .2, -r() * 1.5).multiplyScalar(eOut(ex) * 90 / storm.scale.x); o.position.add(off); o.userData.off = off; } });
        storm.visible = ex < .98; }
      stormClouds(t, V(24, 26, -190), 70 * (1 + (lt > hit ? eOut(ex) * 2 : 0)), 50, lt > hit ? 1 - eOut(ex) * .8 : 1);
      flash = lt > hit ? .9 * Math.exp(-(lt - hit) * 3.5) : 0;
      shk = lt > hit ? 1.1 * Math.exp(-(lt - hit) * 2.5) : .12;
      const k = eOut(lin(0, 3.8, lt));
      cam(V(-60 + k * 8, 24 + k * 5, 28 + k * 8), V(4, 58, -105), 56, .03);
      keyFrom(-20, 10, 10, 1.3, '#ffe0c0'); rim(V(0, 60, -150), V(0, 60, -45), 3, lt > hit ? '#ffd48a' : '#b04dff');
      fx.position.set(-20, 50, -10); fx.color.set('#ffc860'); fx.intensity = 160;
      sparks.visible = lt > hit; updParticles(sparks, s => { const e = eOut((lt - hit) * .8); const a = s[0] * 6.28, b = s[1] * 3.14; const R = e * 120 * (.3 + s[2]); return [10 + Math.cos(a) * Math.sin(b) * R, 70 + Math.cos(b) * R, -105 + Math.sin(a) * Math.sin(b) * R]; });
      sparks.material.opacity = 1 - lin(hit, 3.8, lt);
      extra = badge('PART 2', 1 - lin(3.4, 3.8, lt));
    } else if (t < 7.6) { // B: the three brothers
      env = 3; bloomS = .7;
      stormClouds(t, V(0, 26, -290), 95, 80);
      halo.visible = true; halo.position.set(0, 110, -320); halo.material.opacity = .12; halo.material.color.setRGB(1.1, .2, .35);
      if (t < 5.6) {
        const lt = t - 3.8; const rise = mix(-75, 0, eOut(lin(0, 1.7, lt)));
        placeBros(rise, 0, .6); BROS.forEach((g, i) => { broIdle(g, i); g.userData.eye(.25); g.userData.glow(.6); });
        const k = eOut(lin(0, 1.8, lt));
        cam(V(18, 3.2 + k * 1.5, 34), V(0, 60 + k * 18, -220), 62);
        place(hero, 11.2, 0, 19, Math.PI + .15); poseAvatar(hero, { pitch: -.45, expr: 'shock' });
        place(pebble, 13.6, 0, 18.6, Math.PI - .1); posePebble(pebble, { expr: 'shock' });
        keyFrom(0, 10, 10, 2.2, '#ffd0c0'); rim(V(0, 120, -300), V(0, 3, 22), 3, '#ff3b5a');
        if (lt > .55 && lt < .67) { bolt(0, V(-120, 220, -230), V(-60, 0, -140)); flash = .25; fx.intensity = 600; fx.position.set(-50, 50, -120); fx.color.set('#ffb0c0'); }
        if (lt > 1.35 && lt < 1.47) { bolt(1, V(130, 230, -230), V(70, 0, -140)); flash = .2; fx.intensity = 600; fx.position.set(60, 50, -120); fx.color.set('#ffb0c0'); }
        shk = .35 * (1 - lin(1.2, 1.8, lt));
      } else {
        const lt = t - 5.6; placeBros(0, 0, .6);
        BROS.forEach((g, i) => { const on = sm(.15 + i * .5, .3 + i * .5, lt); broIdle(g, i, { pitch: .2 - .25 * on }); g.userData.eye(.2 + on * (1.3 + 1.5 * Math.exp(-Math.max(0, lt - .3 - i * .5) * 5))); g.userData.glow(.5 + on * .3); });
        const k = eIO(lin(0, 2, lt));
        cam(lerpV(V(0, 60, 30), V(0, 66, 0), k), V(0, 84, -225), 54);
        keyFrom(0, 10, 10, 2.2, '#ffb0b0'); rim(V(0, 120, -300), V(0, 60, -200), 3, '#ff3b5a');
        const ii = Math.min(2, Math.floor((lt - .15) / .5)); const fl = lt > .15 ? Math.exp(-((lt - .15) % .5) * 9) : 0;
        if (lt > .15 && ii >= 0) { flash = .12 * fl; fx.intensity = 300 * fl; fx.position.copy(BHEAD(ii, -5).add(V(0, 0, 40))); fx.color.set('#ff5060'); }
        if (lt > 1.6 && lt < 1.72) { bolt(2, V(-40, 260, -260), V(-20, 0, -120)); flash = .25; }
      }
    } else if (t < 13.9) { // C: Pebble can't grow
      env = t < 12.45 ? 3 : 3; bloomS = .8;
      if (t < 10.85) {
        place(pebble, 0, 0, 5, 0);
        const k = lin(7.6, 10.85, t);
        if (t < 9.35) { // straining
          const lt = t - 7.6, g = sm(0, 1.6, lt);
          posePebble(pebble, { expr: lt < .5 ? 'neutral' : 'happy', look: [0, -1], aLx: -2.9, aRx: -2.9, aLz: -.5 - Math.sin(t * 30) * .1 * g, aRz: .5 + Math.sin(t * 30) * .1 * g, glow: 1.8 * g, tilt: Math.sin(t * 47) * .05 * g });
          pebble.scale.setScalar(1 + .12 * g + Math.sin(t * 40) * .015 * g);
          gold.position.set(0, 1.5, 7); gold.intensity = 4 * g;
          sparks.visible = false; sparks.material.opacity = .3 * g; updParticles(sparks, s => { const life = (t * .8 + s[3]) % 1; const a = s[0] * 6.28 + life * 3, R = 1.0 + s[1] * 1.6 * (1 - life); return [Math.cos(a) * R, life * 3.5, 4 + Math.sin(a) * R]; });
          shk = .06 * g;
        } else { // pfff... nothing
          const lt = t - 9.35; const def = eOut(lin(0, .25, lt));
          posePebble(pebble, { expr: 'shock', look: [0, -1], aLx: mix(-2.9, 0, def), aRx: mix(-2.9, 0, def), glow: 3 * (1 - def) });
          pebble.scale.set(mix(1.12, 1, def) * (1 + .15 * Math.exp(-lt * 6) * Math.sin(lt * 30)), mix(1.12, 1, def), mix(1.12, 1, def));
          dust.visible = true; const e = eOut(lt * 1.4); updParticles(dust, s => { const a = s[0] * 6.28, R = .3 + s[1] * 1.6 * e; return [Math.cos(a) * R, .4 + s[2] * 1.2 * e, 5 + Math.sin(a) * R]; }); dust.material.opacity = .45 * (1 - e);
          // a tiny chip falls on his head
          chip.visible = true; const cy = lt < .7 ? mix(6, 2.05, eIn(lin(.1, .7, lt))) : 2.05 + Math.sin(clamp((lt - .7) / .4) * Math.PI) * .5 - (lt > 1.1 ? (lt - 1.1) * 4 : 0);
          chip.position.set(lt < .7 ? 0 : (lt - .7) * 1.2, Math.max(.12, cy), 5.1); chip.rotation.set(lt * 4, lt * 3, 0);
          if (lt > .7) posePebble(pebble, { expr: 'shock', look: [.3, -1], aLx: 0, aRx: 0 });
          if (lt > .7 && lt < .85) pebble.scale.set(1.15, .85, 1.15);
        }
        cam(V(.2, 1.55, 9.8 - k * .5), V(0, 1.25, 5), 46); keyFrom(-3, 2, 5, 1.7, '#ffe0c0'); rim(V(4, 8, -6), V(0, 1, 5), 2.5, '#ff4a6a');
      } else if (t < 12.45) { // stones gone: sad at the empty pile spot
        const lt = t - 10.85; snow.material.size = .3;
        setStones(7, (d, i) => ({ p: V(PILE.x - 1.5 + i * .55, .18, PILE.z + 1 + ((i * 37) % 5) * .35), s: .3 + (i % 3) * .08, rot: d.rot }));
        place(pebble, 22.6, 0, 9.4, -2.3); posePebble(pebble, { expr: 'sad', look: [0, 1], aLx: 0, aRx: 0, lean: .25 });
        pebble.userData.body.rotation.x = .25;
        cam(V(25.2 - lt * .3, 2.4, 16.5), V(23.2, 1.2, 8.0), 46); keyFrom(-4, 5, 6, 1.2, '#c9b6ff'); rim(V(30, 20, -20), V(23, 1, 8), 2.6, '#ff4a6a');
        snow.visible = true; updParticles(snow, q => { const life = (t * .25 + q[3]) % 1; return [18 + q[0] * 12 - life * 4, 10 - life * 10, 2 + q[1] * 14]; });
      } else { // brothers laugh
        const lt = t - 12.45; placeBros(0, 0, .6);
        BROS.forEach((g, i) => { const ph = t * 9 + i * 1.3; poseGolem(g, { bob: Math.abs(Math.sin(ph)) * .35, aLx: -.8, aRx: -.8, aLz: .2, aRz: -.2, fLx: -1.2, fRx: -1.2, pitch: -.3 - Math.abs(Math.sin(ph)) * .1, lean: -.1 }); g.userData.eye(1.4); g.userData.glow(1.1); });
        stormClouds(t, V(0, 26, -290), 95, 80);
        halo.visible = true; halo.position.set(0, 110, -320); halo.material.opacity = .12; halo.material.color.setRGB(1.1, .2, .35);
        const k = lin(0, 1.45, lt); cam(V(18, 5 + k, 26 - k * 3), V(0, 82, -225), 58, Math.sin(t * 4) * .015);
        keyFrom(0, 10, 10, 2.2, '#ffd0c0'); rim(V(0, 120, -300), V(0, 60, -200), 3, '#ff3b5a');
        shk = .15;
      }
    } else if (t < 19.05) { // D: attack, giants hurt, everyone gives up
      env = 1; bloomS = .85;
      if (t < 15.6) {
        const lt = t - 13.95, i = Math.min(2, Math.max(0, Math.floor(lt / .55))), st = lt - i * .55;
        placeBros(0, 40, .7); stormClouds(t, V(0, 26, -260), 95, 80);
        BROS.forEach((g, j) => { if (j === i) poseGolem(g, { aRx: -1.6 * eOut(st / .2), aRz: .1, fRx: -.1, aLx: -.5, aLz: -.5, pitch: .15, lean: .15 * eOut(st / .2) }); else broIdle(g, j); g.userData.eye(1.3); });
        const h = BHEAD(i); const side = [-1, 0, 1][i];
        cam(V(side * 16, 6 + st * 3, 26), V(h.x * .9, h.y - 22, h.z), 50, side * -.04);
        keyFrom(0, 10, 10, 2.2, '#e0d8ff'); rim(V(0, 120, -300), V(h.x, 40, -150), 3, ['#8ff0ff', '#ffb040', '#fff27a'][i]);
        if (i === 0) { snow.visible = true; updParticles(snow, q => { const life = (t * .9 + q[3]) % 1; return [-30 + q[0] * 60 + life * 30, 2 + q[1] * 40 - life * 10, -60 + life * 90 + q[2] * 10]; }); snow.material.size = .9; }
        if (i === 1) { dust.visible = true; dust.material.opacity = .55; updParticles(dust, q => { const life = (t * .7 + q[3]) % 1; return [-40 + q[0] * 80, q[1] * 30, -80 + life * 100]; }); }
        if (i === 2 && st > .05 && st < .22) { bolt(3, V(h.x + 20, h.y, h.z + 10), V(4, 0, -20)); flash = .4; fx.intensity = 700; fx.position.set(0, 30, -20); fx.color.set('#fff2a0'); }
        flash = Math.max(flash, .15 * Math.exp(-st * 12)); shk = .25;
      } else if (t < 17.3) { // our giants were still hurt
        const lt = t - 15.65;
        place(fireG, -6.5, 0, -9, .35); fireG.rotation.x = -1.45; fireG.userData.eye(.15); fireG.userData.glow(.25); poseGolem(fireG, {});
        place(iceG, 6.5, 0, -9, -.35); iceG.rotation.x = -1.45; iceG.userData.eye(.15); iceG.userData.glow(.25); poseGolem(iceG, {});
        place(mia, -3.2, 0, 1, -2.6); poseAvatar(mia, { expr: 'worried', pitch: .3 }); place(leo, 3.4, 0, 1, 2.6); poseAvatar(leo, { expr: 'worried', pitch: .3 });
        const k = lin(0, 1.65, lt); cam(V(-1 + k * 2, 13, 16 - k), V(0, 1, -14), 56);
        keyFrom(4, 6, 6, 1.0, '#c9b6ff'); rim(V(0, 60, -200), V(0, 3, -10), 2.5, '#b04dff');
        snow.visible = true; snow.material.size = .3; updParticles(snow, q => { const life = (t * .3 + q[3]) % 1; return [-25 + q[0] * 50 + life * 8, 22 - life * 22, -25 + q[1] * 40]; });
        if (lt > .9 && lt < 1.0) { bolt(0, V(-80, 160, -200), V(-40, 0, -120)); flash = .2; fx.intensity = 500; fx.position.set(-30, 40, -80); fx.color.set('#c9b0ff'); }
      } else { // everyone gave up
        const lt = t - 17.35;
        const grp = [mia, leo, ...crowd];
        grp.forEach((c, i) => { const a = i / grp.length * Math.PI * 2 + .3, R = 6.5 + (i % 3) * 2.2; const x = Math.cos(a) * R, z = Math.sin(a) * R * .7 - 1;
          place(c, x, -1.55, z, Math.atan2(-x, -z) + Math.PI * (i % 2) * .5); poseAvatar(c, { sit: 1, pitch: .5, expr: 'worried', belly: i % 3 === 0 ? 1 : 0 }); });
        place(hero, 0, 0, 3.5, 0); poseAvatar(hero, { expr: 'worried', pitch: -.35, yaw: .2 });
        place(pebble, 1.9, 0, 3.9, -.2); posePebble(pebble, { expr: 'sad', look: [0, 1], lean: .2 });
        const k = lin(0, 1.7, lt); cam(V(0, 7.5 - k, 21 - k * 2), V(0, 2.4, 0), 56);
        keyFrom(4, 6, 6, 1.0, '#c9b6ff'); rim(V(0, 60, -200), V(0, 3, 2), 2.5, '#b04dff');
        snow.visible = true; snow.material.size = .3; updParticles(snow, q => { const life = (t * .3 + q[3]) % 1; return [-20 + q[0] * 40 + life * 8, 16 - life * 16, -12 + q[1] * 30]; });
      }
    } else if (t < 23.95) { // E: I remembered — flashback
      if (t < 20.65) {
        env = 1; const k = lin(19.05, 20.65, t);
        place(hero, 0, 0, 4, 0); poseAvatar(hero, { expr: t < 19.75 ? 'worried' : 'determined', pitch: t < 19.75 ? .15 : -.05, yaw: t < 19.75 ? .2 : 0 });
        cam(V(.8, 5.0, 12.0 - k * 1.6), V(0, 4.2, 4), 46); keyFrom(-6, 3, 4, 1.8, '#ffe0c0'); rim(V(10, 12, -20), V(0, 5, 4), 2.8, '#b04dff');
        snow.visible = true; snow.material.size = .3; updParticles(snow, q => { const life = (t * .4 + q[3]) % 1; return [-6 + q[0] * 12 + life * 4, 10 - life * 10, 2 + q[1] * 8]; });
        gold.position.set(0, 4.5, 7); gold.intensity = 6 * sm(19.75, 20.5, t);
      } else { // flashback: night, Pebble carries one stone to the pile
        env = 0; const lt = t - 20.65;
        const n = 46; const top = V(PILE.x - 2.2, .45, PILE.z + 3.0); setStones(n + (lt > 2.55 ? 1 : 0), (d, i) => ({ p: i === n ? top : d.pile, s: i === n ? .66 : d.s, rot: d.rot }));
        const from = V(18.4, 0, 5.4), to = V(top.x - 1.7, 0, top.z - .2);
        const wk = eIO(lin(0, 2.0, lt)); const pp = lerpV(from, to, wk);
        const lift = sm(2.0, 2.5, lt);
        place(pebble, pp.x, 0, pp.z, lt < 2.0 ? Math.atan2(to.x - from.x, to.z - from.z) : mix(Math.atan2(to.x - from.x, to.z - from.z), .4, sm(2.6, 3.0, lt)));
        posePebble(pebble, { expr: lt < 2.6 ? 'happy' : 'wink', walk: lt < 2.0 ? lt * 24 : 0, walkAmp: .6, aLx: lt < 2.55 ? -3.0 : -2.7, aRx: lt < 2.55 ? -3.0 : -2.7 + Math.sin(t * 14) * .3 * (lt > 2.7) });
        if (lt < 2.55) { fStone.visible = true; fStone.material = E.stoneMat; const hp = V(pp.x, 2.15 + lift * .9, pp.z).lerp(V(top.x, top.y + .3, top.z), sm(2.05, 2.55, lt)); fStone.position.copy(hp); fStone.rotation.set(0, lt * .8, 0); fStone.scale.setScalar(.55 / .8 * 1.2); }
        sky.rotation.y = lt * .05;
        cam(V(18.6 + lt * .2, 3.0, 16.0 - lt * .3), V(20.6, .2, 6.6), 46);
        keyFrom(-10, 8, 6, 1.4, '#ffdcae'); rim(V(10, 25, -20), V(25, 3, 6), 2.5, '#ffcf8a');
        extra = () => { hg.save(); hg.fillStyle = 'rgba(255,170,80,.13)'; hg.fillRect(0, 0, W, H); const gr = hg.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, H * .62); gr.addColorStop(0, 'rgba(40,20,0,0)'); gr.addColorStop(1, 'rgba(40,20,0,.55)'); hg.fillStyle = gr; hg.fillRect(0, 0, W, H); hg.restore(); };
      }
    } else if (t < 28.35) { // F: giving stones
      env = 1; bloomS = .8;
      if (t < 25.55) { // I gave him one
        const lt = t - 23.95;
        place(hero, -2.3, 0, -4.2, Math.PI / 2 - .55); poseAvatar(hero, { expr: lt < .9 ? 'determined' : 'happy', pitch: .3 }); handsFwd(hero);
        place(pebble, 1.7, 0, -4, -Math.PI / 2 + .6);
        hero.updateMatrixWorld(true); const hand = V(0, 0, 0); hero.userData.armR.localToWorld(hand.set(0, -2.0, 0)); const hand2 = V(0, 0, 0); hero.userData.armL.localToWorld(hand2.set(0, -2.0, 0)); hand.lerp(hand2, .5);
        const f = sm(.55, 1.15, lt); const dst = V(1.7, 1.2, -4);
        if (lt < 1.2) { fStone.visible = fGlow.visible = true; const p = lerpV(hand, dst, f); p.y += Math.sin(f * Math.PI) * 1.2; fStone.position.copy(p); fStone.rotation.set(lt * 2 * f, lt * 3 * f, 0); fStone.scale.setScalar(1 - f * .6); fGlow.position.copy(p); fGlow.material.opacity = .5 + .5 * f; }
        const ab = lt > 1.15 ? Math.exp(-(lt - 1.15) * 4) : 0;
        posePebble(pebble, { expr: lt < 1.15 ? 'neutral' : (lt < 1.35 ? 'shock' : 'happy'), look: [-.6, -.6], glow: .5 + 3 * ab, aLx: lt > 1.35 ? -2.6 : 0, aRx: lt > 1.35 ? -2.6 : 0 });
        pebble.scale.setScalar(1 + .25 * ab); gold.position.set(1.7, 2, -1.5); gold.intensity = 6 + 25 * ab + 8 * f;
        cam(V(-.3, 3.4, 11.2 - lt * .3), V(-.3, 3.0, -4), 50); keyFrom(-3, 4, 6, 1.6, '#ffe0c0'); rim(V(0, 10, -20), V(0, 3, -4), 2.6, '#b04dff');
        sparks.visible = ab > .05; sparks.material.opacity = ab; updParticles(sparks, s => { const a = s[0] * 6.28, R = .3 + s[1] * 2.5 * (1 - ab); return [1.7 + Math.cos(a) * R, .3 + s[2] * 2.5, -4 + Math.sin(a) * R]; });
      } else if (t < 26.95) { // Mia gave one (over Pebble's shoulder)
        const lt = t - 25.55;
        place(pebble, 0, 0, -4, Math.PI); posePebble(pebble, { expr: 'happy', glow: 1 + 2.5 * sm(.75, .95, lt) * Math.exp(-Math.max(0, lt - .95) * 3), aLx: -2.6, aRx: -2.6 });
        place(mia, 0, 0, -.6, Math.PI); poseAvatar(mia, { expr: 'smile', pitch: .45 }); handsFwd(mia, .9);
        place(hero, -3.4, 0, -1.6, Math.PI + .5); poseAvatar(hero, { expr: 'smile', pitch: .3 });
        mia.updateMatrixWorld(true); const hand = V(0, 0, 0); mia.userData.armR.localToWorld(hand.set(0, -2.0, 0)); const h2 = V(0, 0, 0); mia.userData.armL.localToWorld(h2.set(0, -2.0, 0)); hand.lerp(h2, .5);
        const f = sm(.35, .9, lt);
        if (lt < .95) { fStone.visible = fGlow.visible = true; const p = lerpV(hand, V(0, 1.3, -4), f); fStone.position.copy(p); fStone.scale.setScalar(1 - f * .5); fGlow.position.copy(p); fGlow.material.opacity = .6; }
        cam(V(1.3, 1.9, -9.8), V(-.1, 4.3, -.6), 52); keyFrom(-3, 4, -6, 1.7, '#ffe0c0'); rim(V(0, 12, 20), V(0, 3, -1), 2.6, '#b04dff');
        gold.position.set(0, 2, -6); gold.intensity = 10 + 20 * sm(.75, .95, lt);
      } else { // Leo threw one — bonk
        const lt = t - 26.95;
        place(leo, -4.6, 0, -3.2, Math.PI / 2 - .2);
        const thr = eOut(lin(.1, .35, lt)); poseAvatar(leo, { expr: lt < .55 ? 'smile' : (lt < 1.0 ? 'shock' : 'laugh'), yaw: .2, pitch: .1 });
        leo.userData.armR.rotation.set(mix(-2.6, -1.2, thr), 0, -.2);
        place(pebble, 1.6, 0, -4, -Math.PI / 2 + .5);
        const from = V(-3.6, 5.2, -3.0), head = V(1.6, 2.05, -4);
        const f = lin(.25, .6, lt);
        if (lt < .25) { leo.userData.held.visible = true; }
        else if (lt < 1.05) { fStone.visible = true; fGlow.visible = lt > .6; let p;
          if (lt < .6) { p = lerpV(from, head, f); p.y += Math.sin(f * Math.PI) * 2.2; }
          else { const b = lin(.6, 1.05, lt); p = lerpV(head, V(1.6, 1.3, -4), b); p.y += Math.sin(b * Math.PI) * 1.6; p.x -= Math.sin(b * Math.PI) * .6; }
          fStone.position.copy(p); fStone.rotation.set(lt * 9, lt * 6, 0); fGlow.position.copy(p); fGlow.material.opacity = .5; }
        const bonk = lt > .6 && lt < .9;
        posePebble(pebble, { expr: lt < .6 ? 'neutral' : (lt < 1.05 ? 'shock' : 'happy'), look: [-.6, -.8], glow: lt > 1.05 ? 2.5 * Math.exp(-(lt - 1.05) * 3) + .8 : .8, aLx: lt > 1.1 ? -2.6 : 0, aRx: lt > 1.1 ? -2.6 + Math.sin(t * 16) * .3 : 0 });
        if (bonk) pebble.scale.set(1.2, .78, 1.2);
        cam(V(-2.0, 3.2, 10.6), V(-2.0, 3.0, -3.6), 56); keyFrom(-3, 4, 6, 1.6, '#ffe0c0'); rim(V(0, 10, -20), V(0, 3, -4), 2.6, '#7fe6ff');
        gold.position.set(1.6, 2, -1.5); gold.intensity = 10 + (lt > 1.05 ? 25 * Math.exp(-(lt - 1.05) * 3) : 0);
      }
    } else if (t < 31.4) { // G: the whole town — 1,000+ stones
      env = 1; bloomS = .85; const lt = t - 28.35;
      place(pebble, P0.x, 0, P0.z, 0); posePebble(pebble, { expr: 'happy', glow: 1.5 + lt * .5, aLx: -2.8, aRx: -2.8, aLz: -.3, aRz: .3 });
      const grp = [hero, mia, leo, ...crowd];
      grp.forEach((c, i) => { const a = i / grp.length * Math.PI * 2 + .2, R = 9 + (i % 3) * 1.6; const x = Math.cos(a) * R, z = P0.z + Math.sin(a) * R * .75;
        place(c, x, 0, z, Math.atan2(-x, P0.z - z)); const thrown = lt > .25 + i * .06; poseAvatar(c, { expr: 'happy', armsUp: thrown ? .85 : .5, bob: Math.abs(Math.sin(t * 8 + i)) * .1 });
        c.userData.held.visible = !thrown; });
      const N = Math.round(NS * eIO(lin(.2, 2.9, lt)));
      setStones(Math.max(1, N), (d, i) => { const st = .2 + (i / NS) * 2.4; const k = clamp((lt - st) / .7); const r = d.rnd, a0 = r * 6.283 + i;
        const R0 = 40 + ((i * 13) % 30); const start = V(Math.cos(a0) * R0, 2 + (i % 7), P0.z + Math.sin(a0) * R0);
        const sa = a0 + t * (1.4 + r) , sR = 2.6 + ((i * 7) % 11) * .5, sh = 1.5 + ((i * 17) % 23) * .75;
        const sw = V(P0.x + Math.cos(sa) * sR, sh, P0.z + Math.sin(sa) * sR);
        const p = lerpV(start, sw, eIO(k)); p.y += Math.sin(k * Math.PI) * (10 + r * 12);
        return { p, s: d.s * .9, rot: new THREE.Euler(d.rot.x + t * 3, d.rot.y + t * 2, d.rot.z) }; });
      stoneMat.emissive.set('#ff9a1a'); stoneMat.emissiveIntensity = .18;
      gold.position.set(0, 6, P0.z + 3); gold.intensity = 30 + lt * 20;
      const k = eIO(lin(0, 3.05, lt)); cam(lerpV(V(-6, 24, 30), V(6, 28, 34), k), V(0, 5, P0.z), 56);
      keyFrom(-10, 10, 10, 1.0, '#ffe0c0'); rim(V(0, 50, -120), V(0, 5, -4), 2.5, '#b04dff');
      sparks.visible = true; sparks.material.opacity = .7; updParticles(sparks, s => { const life = (t * .5 + s[3]) % 1; const a = s[0] * 6.28 + life * 6, R = 2 + s[1] * 6; return [Math.cos(a) * R, life * 18, P0.z + Math.sin(a) * R]; });
      const shown = Math.round(3 + (1000 - 3) * eIO(lin(.15, 2.85, lt))) + (lt > 2.85 ? Math.round((lt - 2.85) * 400) : 0);
      extra = counter('STONES', shown, clamp(lt / .25));
    } else if (t < 35.0) { // H: assembly
      env = 1; bloomS = .8; const lt = t - 31.4; const t0 = 31.4;
      halo.visible = true; halo.position.set(0, 120, -300); halo.material.opacity = .3;
      place(pebble, 0, 0, -6, 0); posePebble(pebble, { expr: 'happy', glow: 4, aLx: -2.8, aRx: -2.8, aLz: -.4, aRz: .4 }); pebble.visible = lt < .9; pebble.scale.setScalar(1 + lt * .8);
      gold.position.set(0, 4, -4); gold.intensity = (70 + lt * 40) * (lt < 1.2 ? 1 : .45);
      setStones(NS, (d, i) => { const r = d.rnd, a0 = r * 6.283 + i; const sa = a0 + t0 * (1.4 + r) + lt * (1.4 + r), sR = 2.6 + ((i * 7) % 11) * .5, sh = 1.5 + ((i * 17) % 23) * .75;
        const sw = V(P0.x + Math.cos(sa) * sR, sh, P0.z + Math.sin(sa) * sR);
        const st = .1 + (i / NS) * 2.3 + r * .25, k = clamp((lt - st) / .7); const e = eIO(k);
        const p = lerpV(sw, d.target, e); p.y += Math.sin(k * Math.PI) * (6 + r * 8);
        return { p, s: mix(d.s * .9, 3.6 + r * 1.6, eOut(k)), rot: new THREE.Euler(d.rot.x + t * 3 * (1 - k), d.rot.y + t * 2 * (1 - k), d.rot.z) }; });
      stoneMat.emissive.set('#ff9a1a'); stoneMat.emissiveIntensity = .14;
      const k = eIO(lin(0, 3.4, lt)); cam(lerpV(V(18, 12, 30), V(14, 24, 60), k), lerpV(V(4, 5, -6), V(0, 26, -10), k), 60);
      keyFrom(-10, 10, 10, 1.0, '#ffe0c0'); rim(V(0, 50, -120), V(0, 20, -10), 2.5, '#b04dff');
      crowdRing(t, 'shock', { cz: 10, R: 15, lz: -10 });
      place(hero, 7, 0, 14, Math.PI + .4); poseAvatar(hero, { pitch: -.5, armsOut: .2, expr: 'shock' });
      sparks.visible = true; sparks.material.opacity = 1; updParticles(sparks, s => { const life = (t * .5 + s[3]) % 1; const a = s[0] * 6.28 + life * 6, R = 6 + s[1] * 22; return [Math.cos(a) * R, life * 70, -10 + Math.sin(a) * R * .6]; });
      shk = .15 + .25 * lin(0, 3.6, lt);
    } else if (t < 38.4) { // I: reveal
      env = 1 + .15 * sm(35, 38, t); bloomS = .8;
      halo.visible = true; halo.position.set(0, 120, -300); halo.material.opacity = .3;
      place(colossal, COL_POS.x, 0, COL_POS.z, 0); colossal.userData.glow(.6);
      if (t < 36.65) {
        const lt = t - 35.0; flash = 1.0 * Math.exp(-lt * 4);
        const roar = sm(.7, 1.3, lt);
        poseGolem(colossal, { aLx: -.4 * roar, aRx: -.4 * roar, aLz: -.12 - .9 * roar, aRz: .12 + .9 * roar, fLx: -.25 - .9 * roar, fRx: -.25 - .9 * roar, pitch: .2 - .25 * roar, bob: Math.sin(lt * 2) * .05 });
        colossal.userData.eye(sm(.5, .8, lt) * (1 + 1.5 * Math.exp(-Math.max(0, lt - .8) * 4)));
        place(hero, 3.5, 0, 12, Math.PI + .3); poseAvatar(hero, { pitch: -.6, expr: 'shock' });
        cam(V(11 - lt * 1.2, 1.8 + lt * .3, 31 - lt * .6), V(0, 30 + lt * 1.5, -10), 66);
        keyFrom(-20, 10, 10, 1.6, '#ffe0c0'); rim(V(-60, 80, -150), V(0, 40, -10), 4, '#c070ff');
        gold.position.set(0, 60, 20); gold.intensity = 30 * sm(.5, 1, lt);
        shk = lt < .6 ? .5 * (1 - lt / .6) : 0;
        dust.visible = true; const e = eOut(lt * .7); updParticles(dust, s => { const ang = s[0] * 6.28, R = 10 + s[1] * 40 * e; return [Math.cos(ang) * R, s[2] * 12 * e, -10 + Math.sin(ang) * R * .6]; }); dust.material.opacity = .55 * (1 - lin(0, 2.4, lt));
      } else { // made of all of us
        const lt = t - 36.65;
        poseGolem(colossal, { aLx: -.4, aRx: -.4, aLz: -1.0, aRz: 1.0, fLx: -1.15, fRx: -1.15, pitch: -.12, bob: Math.sin(t * 2) * .05 }); colossal.userData.eye(1.6);
        crowdRing(t, 'cheer', { cz: 9, R: 13, lz: -10 });
        place(mia, -4, 0, 12, Math.PI + .2); poseAvatar(mia, { expr: 'happy', armsUp: .9, bob: Math.abs(Math.sin(t * 8)) * .25 });
        place(leo, 4, 0, 12, Math.PI - .2); poseAvatar(leo, { expr: 'happy', armsUp: .9, bob: Math.abs(Math.sin(t * 8 + 1)) * .25 });
        place(hero, 0, 0, 14, Math.PI); poseAvatar(hero, { expr: 'happy', armsUp: .9, bob: Math.abs(Math.sin(t * 8 + 2)) * .25 });
        const k = eOut(lin(0, 1.75, lt)); cam(V(-2 + k * 3, 3.2, 36 - k * 2), V(0, 24 + k * 4, -10), 64);
        keyFrom(-14, 10, 10, 1.6, '#ffe0c0'); rim(V(-60, 80, -150), V(0, 40, -10), 4, '#c070ff');
        gold.position.set(0, 30, 10); gold.intensity = 20;
        sparks.visible = true; sparks.material.opacity = .45; updParticles(sparks, s => { const life = (t * .4 + s[3]) % 1; return [(s[0] - .5) * 60, life * 60, -10 + (s[1] - .5) * 30]; });
      }
    } else if (t < 43.6) { // J: fight — ONE CLAP
      env = 1; bloomS = 1.0;
      place(colossal, 0, 0, -10, Math.PI); colossal.userData.glow(.8);
      if (t < 40.15) { // brothers attack
        const lt = t - 38.4; placeBros(0, 30 - lt * 6, .75);
        BROS.forEach((g, i) => { const k = eOut(lin(i * .15, .8 + i * .15, lt)); poseGolem(g, { aLx: -2.6 * k, aRx: -2.6 * k, aLz: -.3, aRz: .3, fLx: -.6, fRx: -.6, lean: .3 * k, pitch: -.1, bob: Math.sin(t * 3 + i) * .3 }); g.userData.eye(1.5); g.userData.glow(1.2); });
        stormClouds(t, V(0, 30, -250), 95, 80);
        poseGolem(colossal, { aLx: -.3, aRx: -.3, aLz: -.5, aRz: .5, fLx: -1.0, fRx: -1.0, pitch: .05 }); colossal.userData.eye(1.4);
        cam(V(-24, 12 + lt, 38), V(0, 60, -150), 60);
        keyFrom(-10, 10, 10, 2.0, '#ffe0c0'); rim(V(0, 120, -300), V(0, 40, -10), 3.5, '#ff3b5a');
        if (lt > .3 && lt < .42) { bolt(0, V(-60, 170, -190), V(-20, 0, -40)); flash = .3; fx.intensity = 700; fx.position.set(-20, 40, -40); fx.color.set('#d8c4ff'); }
        if (lt > 1.1 && lt < 1.22) { bolt(1, V(70, 180, -190), V(25, 0, -45)); flash = .25; fx.intensity = 700; fx.position.set(25, 40, -40); fx.color.set('#fff2a0'); }
        snow.visible = true; snow.material.size = .6; updParticles(snow, q => { const life = (t * .5 + q[3]) % 1; return [-60 + q[0] * 50, 10 + q[1] * 60, -120 + life * 140]; });
        dust.visible = true; dust.material.opacity = .4; updParticles(dust, q => { const life = (t * .35 + q[3]) % 1; return [-10 + q[0] * 70, q[1] * 30, -140 + life * 150]; });
        shk = .2;
      } else if (t < 41.55) { // three storms... windup (face)
        const lt = t - 40.15; placeBros(0, 22, .75);
        BROS.forEach((g, i) => { poseGolem(g, { aLx: -2.6, aRx: -2.6, aLz: -.3, aRz: .3, fLx: -.6, fRx: -.6, lean: .3, pitch: -.1 }); g.userData.eye(1.5); });
        const w = eIO(lin(0, 1.2, lt));
        poseGolem(colossal, { aLx: -.5 * w, aRx: -.5 * w, aLz: mix(-.5, -1.65, w), aRz: mix(.5, 1.65, w), fLx: -.2, fRx: -.2, pitch: -.05, lean: -.08 * w });
        colossal.userData.eye(1.4 + .8 * w);
        cam(V(-9 + lt, 27, -46), V(0, 46 + lt * 2, -10), 54);
        keyFrom(-6, 8, -10, 1.4, '#ffe0c0'); rim(V(0, 80, 100), V(0, 40, -10), 3.5, '#ffb84a');
        gold.position.set(0, 45, -30); gold.intensity = 30 * w;
        sparks.visible = true; sparks.material.opacity = .6 * w; updParticles(sparks, s => { const life = (t * .8 + s[3]) % 1; const sd = s[2] < .5 ? -1 : 1; return [sd * (22 + s[0] * 6), 40 + s[1] * 10 + life * 6, -14 + (s[3] - .5) * 6]; });
        shk = .08 * w;
      } else { // CLAP
        const lt = t - 41.55, hit = .3;
        placeBros(0, 22, .75);
        const clap = eIn(lin(0, hit, lt));
        poseGolem(colossal, { aLx: mix(-.5, -1.35, clap), aRx: mix(-.5, -1.35, clap), aLz: mix(-1.65, .62, clap), aRz: mix(1.65, -.62, clap), fLx: -.15, fRx: -.15, pitch: -.05, lean: .12 * clap });
        colossal.userData.eye(2.2);
        const ex = clamp((lt - hit - .15) / 1.5);
        BROS.forEach((g, i) => { poseGolem(g, { aLx: -2.6, aRx: -2.6, aLz: -.3, aRz: .3, fLx: -.6, fRx: -.6, lean: .3 - ex * .6, pitch: -.1 }); g.userData.eye(1.5 * (1 - ex)); g.userData.glow(1 - ex);
          if (ex > 0) explode(g, ex, 50 + i * 100); g.visible = ex < .98; });
        stormClouds(t, V(0, 30, -250), 95 * (1 + eOut(ex) * 1.5), 80, 1 - eOut(ex));
        const R = lt > hit ? eOut(lin(hit, hit + 1.3, lt)) * 420 : 0;
        ring.visible = ring2.visible = lt > hit; ring.position.set(0, 42, -34); ring.scale.setScalar(Math.max(.01, R)); ringM.opacity = 1 - lin(hit, hit + 1.4, lt);
        ring2.position.set(0, 42, -34); ring2.scale.setScalar(Math.max(.01, R * .82)); ring2.material.opacity = .45 * (1 - lin(hit, hit + 1.2, lt));
        clapGlow.visible = lt > hit - .05; clapGlow.position.set(0, 42, -34); clapGlow.material.opacity = Math.exp(-(lt - hit) * 2.5); clapGlow.scale.setScalar(40 + 80 * eOut(lt - hit));
        flash = lt > hit ? 1.0 * Math.exp(-(lt - hit) * 3.2) : 0;
        shk = lt > hit ? 1.2 * Math.exp(-(lt - hit) * 2.3) : .1;
        env = lt < .9 ? 1 : 1 + sm(.9, 2.05, lt);
        const k = eOut(lin(0, 2.05, lt));
        cam(V(-72 + k * 6, 30 + k * 3, 14 + k * 8), V(0, 52, -100), 58, .02);
        keyFrom(-20, 10, 10, 1.3, '#ffe0c0'); rim(V(0, 60, -150), V(0, 50, -20), 3, lt > hit ? '#ffd48a' : '#b04dff');
        gold.position.set(0, 42, -26); gold.intensity = lt > hit ? 250 * Math.exp(-(lt - hit) * 2) : 40 * clap;
        sparks.visible = lt > hit; updParticles(sparks, s => { const e = eOut((lt - hit) * .7); const a = s[0] * 6.28; const Rr = e * 160 * (.3 + s[2]); return [Math.cos(a) * Rr, 42 + (s[1] - .5) * 30 * e, -34 + Math.sin(a) * Rr]; });
        sparks.material.opacity = 1 - lin(hit, 2.05, lt);
      }
    } else { // K: dawn — every stone went home; keep one stone
      env = 2; bloomS = .7;
      sunGlow.position.set(120, 60, -600);
      if (t < 47.65) {
        const grp = [mia, leo, ...crowd];
        place(fireG, -14, 0, -18, .3); place(iceG, 14, 0, -18, -.3);
        const home = t < 45.65;
        grp.forEach((c, i) => { const a = (i / grp.length) * Math.PI * 1.15 + Math.PI * .92, R = 11 + (i % 3) * 2.6; const x = Math.cos(a) * R, z = Math.sin(a) * R * .55 - 4;
          place(c, x, 0, z, Math.atan2(-x * .3, 10 - z)); poseAvatar(c, { expr: 'happy', armsUp: .85, bob: home ? 0 : Math.abs(Math.sin(t * 8 + i)) * .22 }); });
        place(hero, 0, 0, 4, 0); poseAvatar(hero, { expr: 'happy', armsUp: home ? .85 : .9, bob: home ? 0 : Math.abs(Math.sin(t * 8)) * .15 });
        place(pebble, -1.55, 4.22, 4.1, .2); pebble.scale.setScalar(.75); posePebble(pebble, { expr: 'happy', aRx: -2.7, aLx: -2.7, glow: .6 });
        if (home) { // stones fall from the sky into raised hands
          const lt = t - 43.6; const all = [hero, ...grp];
          for (const c of all) c.updateMatrixWorld(true);
          poseGolem(fireG, { pitch: .15, aLx: -.5, aRx: -.5 }); poseGolem(iceG, { pitch: .15, aLx: -.5, aRx: -.5 }); fireG.userData.eye(1); iceG.userData.eye(1);
          const tgt = all.map(c => c.userData.held.getWorldPosition(V(0, 0, 0)));
          const arr = all.map((c, i) => .5 + ((i * 7) % all.length) / all.length * 1.2);
          all.forEach((c, i) => { c.userData.held.visible = lt > arr[i]; });
          setStones(all.length, (d, i) => { const k = clamp(1 - (arr[i] - lt) / 1.4); const p = tgt[i].clone(); p.y += (1 - eOut(k)) * 40; p.x += (1 - k) * 6; if (lt > arr[i]) p.y = -50; return { p, s: .7, rot: new THREE.Euler(lt * 3 + i, lt * 2, 0) }; });
          stoneMat.emissive.set('#ff9a1a'); stoneMat.emissiveIntensity = .6;
          heldMat.emissiveIntensity = .25;
          const k = lt / 2.05; cam(V(.5, 3.2, 21 - k), V(0, 8.5 + k, -4), 58);
          sparks.visible = true; sparks.material.opacity = .45; updParticles(sparks, s => { const life = (t * .3 + s[3]) % 1; return [(s[0] - .5) * 40, 40 - life * 40, (s[1] - .5) * 20 - 4]; });
        } else { // and now every kid...
          for (const c of [hero, ...grp]) c.userData.held.visible = true; heldMat.emissiveIntensity = .15;
          poseGolem(fireG, { aLx: -2.6, aRx: -2.6, bob: Math.abs(Math.sin(t * 5)) * .2 }); poseGolem(iceG, { aLx: -2.6, aRx: -2.6, bob: Math.abs(Math.sin(t * 5 + 1)) * .2 });
          const k = lin(45.65, 47.65, t); cam(V(-1 + k * 2, 4.4, 19 - k * 1.5), V(0, 6.5, -5), 56);
          motes.visible = true; updParticles(motes, s => { const life = (t * .1 + s[3]) % 1; return [(s[0] - .5) * 30, 1 + s[1] * 12 + life * 3, (s[2] - .5) * 16]; });
        }
        keyFrom(-6, 6, 5, 2.0, '#ffd6a0'); rim(V(30, 30, -60), V(0, 4, 0), 3.2, '#ffb66a');
      } else { // keeps one stone. just in case.
        place(hero, 0, 0, 4, 0); hero.userData.held.visible = true; heldMat.emissiveIntensity = .2;
        place(mia, -4.6, 0, 1.2, .35); poseAvatar(mia, { expr: 'happy', bob: Math.abs(Math.sin(t * 6)) * .05 }); mia.userData.held.visible = true;
        place(leo, 4.6, 0, 1.2, -.35); poseAvatar(leo, { expr: 'smile', belly: 0 }); leo.userData.held.visible = true;
        place(pebble, -1.55, 4.22, 4.1, .25); pebble.scale.setScalar(.75);
        if (t < 49.65) {
          const lt = t - 47.65;
          poseAvatar(hero, { expr: 'happy', yaw: -.1, bob: Math.abs(Math.sin(t * 6)) * .04 }); hero.userData.armR.rotation.set(-2.75, 0, .25);
          posePebble(pebble, { expr: 'happy', aRx: -2.7, aRz: .3 + Math.sin(t * 10) * .35, glow: .6 });
          const k = lt / 2; cam(V(1.2 - k * .6, 5.2, 13.8 - k * 1.2), V(.7, 6.0, 4), 52);
        } else {
          const lt = t - 49.65;
          poseAvatar(hero, { expr: lt > .7 ? 'laugh' : 'happy', yaw: -.25, pitch: -.05 }); hero.userData.armR.rotation.set(-1.4, 0, -.2);
          posePebble(pebble, { expr: lt > .6 ? 'wink' : 'happy', aRx: lt > .6 ? -2.4 : -1.2, aRz: .2, aLx: 0, glow: .6 });
          const k = eOut(lin(0, 2.95, lt)); cam(V(-.6 + k * .4, 5.2, 10.4 - k * 1.4), V(-.6, 5.0, 4), 44);
          extra = badge('THE END', sm(1.6, 1.9, lt), H * .1, '#ffffff');
          fade = lin(52.25, 52.6, t);
        }
        keyFrom(-6, 6, 5, 2.2, '#ffd6a0'); rim(V(30, 30, -60), V(0, 4, 4), 3.5, '#ffb66a');
        motes.visible = true; updParticles(motes, s => { const life = (t * .1 + s[3]) % 1; return [(s[0] - .5) * 20, 1 + s[1] * 10 + life * 3, (s[2] - .5) * 10 + 4]; });
      }
    }
    return { flash, fade, extra, env, shk, bloomS };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
