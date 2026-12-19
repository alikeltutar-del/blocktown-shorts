// Story: In This Town, the Sea Disappears Every Night (Part 2, final)
// Bub (giant baby monster) takes his bath in our sea. He thinks we are toys: Gerald gets a tiny shower cap, Grandpa fishes out a giant sock.
// The sun comes up and our town has no sea, but Bub won't pull the plug without DUCKY (the MISSING poster). The giant rubber duck is in OUR bay:
// every night he was not just bathing, he was looking for her. Pinky promise; he pulls the plug. Next night the whole town pushes Ducky to the
// drain hole, she gets stuck, and Gerald (who hates every plan) finally says YES: one tiny pinch, one very big SQUEAK. The tap goes POP, hug.
// Now the sea brings presents every morning, Grandpa got the other sock, and Gerald "still hates" the hat. THE END.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function (E) {
  const { THREE, V, W, H, hg, box, mat, cam, place, keyFrom, rim, clamp, sm, lin, mix, eOut, eIn, eIO, eBack, lerpV, rng, mergeGeometries,
    scene, sky, skyM, hemi, renderer, lanterns, moon, moonCore, moonL, sunGlow, crowd, people, makeAvatar, poseAvatar, blob, glowSprite, dust, motes, sparks,
    updParticles, canvas, gold, fx, camera, golems, dotT } = E;
  const PI = Math.PI;
  // ---- retire the night plaza: this story has its own places ----
  { const keep = new Set([sky, moon, moonCore, sunGlow, ...people, ...golems, dust, motes, sparks, E.embers, E.snow, E.pebble]);
    for (const o of scene.children) if (!o.isLight && !keep.has(o) && (o.isMesh || o.isGroup)) { o.visible = false; o.traverse(q => q.layers.disableAll()); } }
  const mine = [];
  const reg = (o, par = scene) => { par.add(o); mine.push(o); return o; };
  const RB = (w, h, d, m, x = 0, y = 0, z = 0, r = .2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01)), m); o.position.set(x, y, z); return o; };
  const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const C = x => new THREE.Color(x);
  const bay = reg(new THREE.Group()), bath = reg(new THREE.Group());

  // =================== WATER (shared shader) ===================
  const waters = [];
  function makeWater(w, d, sx, sz) {
    const u = { t: { value: 0 }, level: { value: 0 }, vDepth: { value: 0 }, vS: { value: 18 }, vc: { value: new THREE.Vector2(0, 0) }, amp: { value: .5 }, foamK: { value: 1 },
      cDeep: { value: C('#06304a') }, cShal: { value: C('#16a5ad') }, cFoam: { value: C('#e8fbff') }, cSky: { value: C('#3a5a9a') }, mDir: { value: V(0, .3, -1).normalize() }, mCol: { value: C('#cfe0ff') },
      fogC: { value: C('#000') }, fogD: { value: 0 }, cell: { value: 1.1 }, glow: { value: 0 } };
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: `uniform float t,level,vDepth,vS,amp; uniform vec2 vc; varying vec3 vW; varying float vF;
      void main(){ vec4 w=modelMatrix*vec4(position,1.); float r=distance(w.xz,vc);
        float y=level+amp*(sin(w.x*.18+t*1.3)*.5+sin(w.z*.23-t*1.1)*.5+sin((w.x+w.z)*.41+t*2.)*.25);
        float f=vDepth/(1.+pow(r/vS,2.2)); f+=vDepth*.035*sin(atan(w.z-vc.y,w.x-vc.x)*4.+log(r+2.)*8.+t*3.5)*smoothstep(70.,14.,r);
        y-=f; vF=f; vW=vec3(w.x,y,w.z); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
      fragmentShader: `uniform float t,vDepth,foamK,fogD,cell,glow; uniform vec2 vc; uniform vec3 cDeep,cShal,cFoam,cSky,mDir,mCol,fogC; varying vec3 vW; varying float vF;
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 n=normalize(cross(dFdx(vW),dFdy(vW))); if(n.y<0.) n=-n; vec3 vv=normalize(cameraPosition-vW); float dist=distance(cameraPosition,vW);
        vec2 q=(floor(vW.xz/cell)+.5)*cell; vec2 d=q-vc; float r=length(d), a=atan(d.y,d.x);
        float fr=pow(1.-max(dot(n,vv),0.),3.);
        vec3 c=mix(cDeep,cShal,clamp(.28+.5*ns(q*.09+t*.12)+.25*(n.x+n.z),0.,1.)); c=mix(c,cSky,fr*.55);
        float k=clamp(vDepth/18.,0.,1.); c=mix(c,cShal*1.25,k*smoothstep(60.,10.,r)*.55); c=mix(c,cDeep*.3,k*smoothstep(27.,6.,r)*.9);
        float s=sin(a*4.+log(r+2.)*8.+t*3.5+(h2(q)-.5)*1.5); float fo=smoothstep(.55,.8,s)*k*smoothstep(95.,16.,r)*smoothstep(2.,9.,r);
        float fl=smoothstep(.66,.74,ns(q*.16+vec2(t*.25,-t*.2))*.7+h2(q)*.3)*foamK; fo=max(fo,fl*.75);
        c=mix(c,cFoam,fo*.92); vec3 rf=reflect(-vv,n); c+=mCol*pow(max(dot(rf,mDir),0.),40.)*.9; c+=cShal*glow;
        float fg=1.-exp(-fogD*fogD*dist*dist); c=mix(c,fogC,fg); gl_FragColor=vec4(c,1.); }` });
    const g = new THREE.PlaneGeometry(w, d, sx, sz); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData.u = u; waters.push(o); mine.push(o); return o;
  }
  const VC = new THREE.Vector2(5, -122);
  const sea = makeWater(760, 640, 230, 200); sea.position.set(0, 0, -320); bay.add(sea); sea.userData.u.vc.value.copy(VC);
  const tubW = makeWater(146, 72, 70, 36); bath.add(tubW);

  // =================== BAY: quay, pier, town, lighthouse, seabed ===================
  const SB = -14; // seabed level
  const wood = mat('#8a6040', { roughness: .95 }), wood2 = mat('#5f4029', { roughness: .95 }), stoneM = mat('#8d8794', { roughness: 1 }), stoneD = mat('#6b6674', { roughness: 1 });
  const winM = new THREE.MeshStandardMaterial({ color: '#ffd58a', emissive: '#ffb450', emissiveIntensity: 1.6 });
  const lampM = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ffb045', emissiveIntensity: 2.2 });
  const merged = (map, par) => { for (const k of map.keys()) par.add(new THREE.Mesh(mergeGeometries(map.get(k)), k)); };
  const addG = (map, m, g) => { if (!map.has(m)) map.set(m, []); map.get(m).push(g); };
  const bg = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
  const land = reg(new THREE.Group(), bay);
  { const M = new Map(), r = rng(12);
    addG(M, stoneM, bg(420, 18, 40, 0, SB + 5, 20)); // quay (top y=0)
    for (let i = 0; i < 70; i++) addG(M, r() < .5 ? stoneM : stoneD, bg(5.6, 2.4, .8, -200 + i * 5.8, -1.4 - Math.floor(r() * 4) * 2.9, -.1));
    addG(M, stoneD, bg(420, .8, 2, 0, .4, 0)); // curb
    const hillM = mat('#4f6b4a', { roughness: 1 });
    for (let k = 0; k < 4; k++) addG(M, k % 2 ? hillM : stoneD, bg(420, 9 * (k + 1), 24, 0, 4.5 * (k + 1), 46 + k * 24));
    const walls = ['#f4a9a0', '#f7d9a0', '#a9d8d2', '#b9c4f0', '#f3ead8', '#f5b8d0', '#bfe0a8'].map(c => mat(c, { roughness: .95 })), roofs = ['#c2553f', '#3f6b8a', '#8a4a6a', '#4a7a70'].map(c => mat(c, { roughness: .9, flatShading: true }));
    for (let row = 0; row < 5; row++) for (let i = 0; i < 19; i++) {
      const x = -170 + i * 19 + (r() - .5) * 5 + (row % 2) * 8, by = row ? 9 * row : 0, z = row ? 46 + (row - 1) * 24 : 24; if (!row && Math.abs(x) < 7) continue;
      const w = 10 + r() * 4, h = 8 + r() * 7, d = 10; const wm = walls[Math.floor(r() * 7)], rm = roofs[Math.floor(r() * 4)];
      addG(M, wm, bg(w, h, d, x, by + h / 2, z)); const rf = new THREE.ConeGeometry(w * .8, 5 + r() * 3, 4); rf.rotateY(PI / 4); rf.translate(x, by + h + 2.6, z); const rfg = rf.toNonIndexed(); rfg.deleteAttribute('uv'); rfg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(rfg.attributes.position.count * 2), 2));
      addG(M, rm, rf); addG(M, wood2, bg(2, 3.4, .3, x - w * .22, by + 1.7, z - d / 2 - .1));
      for (let f = 0; f < 2; f++) for (let q = 0; q < 2; q++) if (r() < .72) addG(M, winM, bg(1.5, 1.9, .3, x + (q - .35) * w * .42, by + 3.2 + f * 4.2 > by + h - 1 ? by + h - 1.8 : by + 5.4 * f + 3.6, z - d / 2 - .08)); }
    // pier
    addG(M, wood, bg(7, .6, 36, 0, -.3, -18)); addG(M, wood, bg(13, .6, 12, 0, -.3, -41));
    for (let i = 0; i < 24; i++) addG(M, wood2, bg(i > 17 ? 13 : 7, .06, .14, 0, .02, -1.5 - i * 2));
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) addG(M, wood2, bg(.9, 16, .9, s * (i > 4 ? 6 : 3.2), SB + 7.2, -5 - i * 8));
    merged(M, land); }
  // lanterns on quay + pier
  const posts = [[-3.4, -14], [3.4, -26], [-6, -36.5], [-24, 3], [24, 3], [-48, 3], [48, 3], [-72, 3], [72, 3]];
  for (const [x, z] of posts) { land.add(box(.35, 6, .35, mat('#23202a'), x, 3, z)); land.add(RB(1.1, 1.3, 1.1, lampM, x, 6.4, z, .15)); land.add(box(1.4, .2, 1.4, mat('#23202a'), x, 7.2, z)); }
  // lighthouse
  const LHX = 50, LHZ = -40; const lh = reg(new THREE.Group(), bay); lh.position.set(LHX, 0, LHZ);
  { const rockM = mat('#5c5866', { flatShading: true, roughness: 1 }), red = mat('#d8403a', { roughness: .8 }), wh = mat('#f4efe6', { roughness: .8 }); const r = rng(3);
    for (let i = 0; i < 16; i++) { const b = box(9 + r() * 6, 12 + r() * 6, 9 + r() * 6, rockM, (r() - .5) * 16, SB + 5 + r() * 4, (r() - .5) * 16); b.rotation.set((r() - .5) * .5, r() * 3, (r() - .5) * .5); lh.add(b); }
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(5.2 - i * .4 - .4, 5.2 - i * .4, 6, 8), i % 2 ? wh : red); c.position.y = 5 + i * 6; lh.add(c); }
    lh.add(box(8.6, .8, 8.6, mat('#2a2733'), 0, 38.4, 0)); const lamp = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 3.6, 8), lampM); lamp.position.y = 40.6; lh.add(lamp);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(3.8, 4, 8), red); rf.position.y = 44.4; lh.add(rf); }
  const lhBeam = new THREE.Group(); lhBeam.position.y = 40.6; lh.add(lhBeam);
  { const g = new THREE.CylinderGeometry(1.4, 13, 170, 20, 1, true); g.translate(0, -85, 0); g.rotateX(PI / 2);
    for (const s of [0, PI]) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, .95, .6), transparent: true, opacity: .085, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.rotation.y = s; lhBeam.add(m); } }
  // seabed with a round hole
  const HO = V(0, SB, -190), HR = 10;
  const sandT = (() => { const c = canvas(512, 512), g = c.getContext('2d'), r = rng(4); g.fillStyle = '#cdb07e'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? 'rgba(120,90,55,.28)' : 'rgba(255,236,190,.25)'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, i * 20 + Math.sin(x / 512 * PI * 4 + i) * 6); g.stroke(); }
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? 'rgba(90,66,40,.18)' : 'rgba(255,240,205,.2)'; g.fillRect(r() * 512, r() * 512, 4, 4); } const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const seabed = reg(new THREE.Group(), bay);
  { const sh = new THREE.Shape(); sh.moveTo(-600, -700); sh.lineTo(600, -700); sh.lineTo(600, 300); sh.lineTo(-600, 300); const h = new THREE.Path(); h.absarc(0, 0, HR, 0, PI * 2, true); sh.holes.push(h);
    const g = new THREE.ShapeGeometry(sh, 48); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 34, uv.getY(i) / 34); g.rotateX(-PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: sandT, roughness: .85 })); m.position.copy(HO); seabed.add(m);
    const chrome = new THREE.MeshStandardMaterial({ color: '#c9d6e2', roughness: .18, metalness: .55, emissive: '#3a4a5c', emissiveIntensity: .5 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(HR + .9, 1.25, 12, 64), chrome); ring.rotation.x = PI / 2; ring.position.copy(HO).add(V(0, .35, 0)); seabed.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(HR + 3.1, .35, 8, 64), chrome); ring2.rotation.x = PI / 2; ring2.position.copy(HO).add(V(0, .1, 0)); seabed.add(ring2);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const s = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .5, 6), chrome); s.position.set(HO.x + Math.cos(a) * (HR + 2.2), SB + .25, HO.z + Math.sin(a) * (HR + 2.2)); seabed.add(s); }
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(HR, HR, 60, 48, 1, true), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying float y; void main(){ y=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float y; void main(){ float k=clamp((y+30.)/60.,0.,1.); float b=step(.85,fract(y/5.)); gl_FragColor=vec4(mix(vec3(.005,.02,.035),vec3(.10,.22,.27),k*k*k)*(1.+b*.6),1.); }' })); tube.position.copy(HO).add(V(0, -30, 0)); seabed.add(tube);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(HR, 32), new THREE.MeshBasicMaterial({ color: '#02070b' })); cap.rotation.x = -PI / 2; cap.position.copy(HO).add(V(0, -59, 0)); seabed.add(cap);
    // rocks, corals, starfish, shells
    const r = rng(8), M = new Map(); const rk = mat('#6a6573', { flatShading: true, roughness: 1 }), cor = ['#ff6f7d', '#ff9a4a', '#b25cf0', '#36c5b0'].map(c => mat(c, { roughness: .8 })), star = mat('#ff8a4a', { roughness: .8 });
    for (let i = 0; i < 260; i++) { const x = (r() - .5) * 300, z = -30 - r() * 330; if (Math.hypot(x - HO.x, z - HO.z) < 24 || (Math.abs(x) < 11 && r() < .9)) continue; const k = r();
      if (k < .42) { const s = 1 + r() * r() * 7; const g = new THREE.BoxGeometry(s, s * .8, s * .9); g.rotateY(r() * 3); g.rotateZ((r() - .5) * .5); g.translate(x, SB + s * .25, z); addG(M, rk, g); }
      else if (k < .8) { const m = cor[Math.floor(r() * 4)], h = 1.5 + r() * 4; for (let j = 0; j < 4; j++) { const g = new THREE.BoxGeometry(.7, h * (.5 + r() * .5), .7); g.translate(0, h * .4, 0); g.rotateZ((r() - .5) * 1.3); g.rotateY(r() * 6); g.translate(x, SB, z); addG(M, m, g); } }
      else for (let j = 0; j < 5; j++) { const g = new THREE.BoxGeometry(.5, .25, 1.3); g.translate(0, .15, .6); g.rotateY(j / 5 * PI * 2 + i); g.translate(x, SB, z); addG(M, star, g); } }
    merged(M, seabed); }
  // shipwreck + anchor
  const wreck = reg(new THREE.Group(), bay); wreck.position.set(-25, SB - 1, -296); wreck.rotation.set(.06, 1.25, -.3);
  { const h1 = mat('#5a4232', { roughness: 1 }), h2 = mat('#3f2e24', { roughness: 1 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) if (!(i === 3 && s > 0)) { const b = box(1, 3.2, 44 - i * -2, i % 2 ? h1 : h2, s * (6 + i * 1.1), 1.6 + i * 3.1, 0); b.rotation.z = -s * .2; wreck.add(b); }
    for (let i = 0; i < 8; i++) wreck.add(box(13, .8, .8, h2, 0, 2, -18 + i * 5)); wreck.add(box(1.6, 46, 1.6, h1, 0, 23, -4)); wreck.add(box(20, 1, 1, h1, 0, 33, -4)); const sail = new THREE.Mesh(new THREE.PlaneGeometry(17, 16, 4, 4), new THREE.MeshStandardMaterial({ color: '#b9b2a2', side: THREE.DoubleSide, roughness: 1 })); sail.position.set(0, 24.5, -3); wreck.add(sail); wreck.add(box(16, 15, 1.2, h1, 0, 8, -22)); }
  const anchor = reg(new THREE.Group(), bay); anchor.position.set(15, SB, -262); anchor.rotation.set(0, -.3, .38);
  { const im = mat('#3c4a58', { roughness: .7, metalness: .2 }); anchor.add(box(2.6, 26, 2.6, im, 0, 13, 0)); anchor.add(box(14, 2.2, 2.2, im, 0, 22, 0)); const to = new THREE.Mesh(new THREE.TorusGeometry(3, .9, 8, 20), im); to.position.y = 29; anchor.add(to);
    for (const s of [-1, 1]) { const a = box(2.6, 12, 2.6, im, s * 5, 3.6, 0); a.rotation.z = -s * .95; anchor.add(a); const t = box(4.4, 3.4, 2.8, im, s * 10, 7.6, 0); t.rotation.z = s * .7; anchor.add(t); } }

  // =================== BOATS ===================
  function makeBoat(col, trim = '#f4efe6') { const g = new THREE.Group(), m = mat(col, { roughness: .7 }), tm = mat(trim, { roughness: .8 });
    g.add(box(4.2, .5, 7.4, wood2, 0, .25, -.4)); for (const s of [-1, 1]) { const b = box(.5, 1.8, 7.4, m, s * 2.2, 1.0, -.4); b.rotation.z = -s * .12; g.add(b); g.add(box(.7, .3, 7.5, tm, s * 2.35, 1.95, -.4)); const bw = box(.5, 1.8, 3.5, m, s * 1.15, 1.0, 4.4); bw.rotation.y = -s * .72; g.add(bw); const bt = box(.7, .3, 3.6, tm, s * 1.2, 1.95, 4.45); bt.rotation.y = -s * .72; g.add(bt); }
    g.add(box(4.6, 1.8, .5, m, 0, 1.0, -4.1)); g.add(box(4.8, .3, .7, tm, 0, 1.95, -4.1)); g.add(box(4, .3, 1.2, wood, 0, 1.15, -1.4)); g.rotation.order = 'YXZ'; return g; }
  const gBoat = reg(makeBoat('#e0392f')); const bLamp = RB(.6, .8, .6, lampM, 0, 2.9, 4.6, .1); gBoat.add(box(.16, 1.6, .16, wood2, 0, 2.0, 4.6)); gBoat.add(bLamp);
  const boats = ['#2f8fd0', '#f2b233', '#3fae7a', '#b05cc9'].map(c => reg(makeBoat(c)));
  const putBoat = (b, x, y, z, ry = 0, rx = 0, rz = 0, s = 1) => { b.visible = true; b.position.set(x, y, z); b.rotation.set(rx, ry, rz); b.scale.setScalar(s); };

  // =================== DUCK (27 units tall, faces +z) ===================
  const duck = reg(new THREE.Group());
  { const y = mat('#ffcf2a', { roughness: .45 }), y2 = mat('#f5b81a', { roughness: .5 }), or = mat('#ff7a1f', { roughness: .45 }), bk = mat('#16120f', { roughness: .9 }), wh = new THREE.MeshBasicMaterial({ color: '#fff' });
    duck.add(RB(21, 13, 27, y, 0, 5.5, 0, 5)); const tl = RB(10, 8, 8, y, 0, 12, -13, 3); tl.rotation.x = .5; duck.add(tl); for (const s of [-1, 1]) { const w = RB(3, 8, 15, y2, s * 11, 8, -1, 1.4); w.rotation.x = .12; duck.add(w); }
    duck.add(RB(15.5, 14, 14.5, y, 0, 18.5, 7, 5)); duck.add(RB(10, 2.6, 6.5, or, 0, 17.6, 16, 1.2)); duck.add(RB(8.4, 1.8, 5, or, 0, 15.7, 15.4, .9)); duck.add(RB(4, 3, 4, y, 0, 26.2, 5, 1.4));
    for (const s of [-1, 1]) { duck.add(RB(3.2, 4.4, .8, bk, s * 4.7, 21.4, 14.1, .39)); duck.add(box(1.2, 1.4, .3, wh, s * 4.7 - .6, 22.6, 14.5)); const ch = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20), mat('#ff9a5a')); ch.position.set(s * 6.1, 18.0, 14.28); duck.add(ch); } }

  // =================== HERO ===================
  const navy = mat('#22386b', { roughness: .85 }), redB = mat('#e2342f', { roughness: .7 });
  const hero = makeAvatar({ seed: 91, skin: '#e3ab7c', hair: 'pigtails', hairColor: '#2b1a17', iris: '#1f8f8a', shirt: { style: 'tee', base: '#f7f4ec', trim: '#f7f4ec' }, pants: '#2b4a86', shoes: '#ffc928' });
  hero.userData.baseScale = 1; hero.rotation.order = 'YXZ'; const heroBlob = blob(hero, 3.2); reg(hero);
  { const u = hero.userData; u.torso.children[0].visible = false; for (let i = 0; i < 4; i++) u.torso.add(RB(2.05, .25, 1.06, navy, 0, -.78 + i * .46, 0, .05));
    for (const a of [u.armL, u.armR]) for (let i = 0; i < 3; i++) a.add(box(.98, .22, .98, navy, 0, -.2 - i * .46, 0));
    for (const l of [u.legL, u.legR]) l.add(box(1.04, .75, 1.04, mat('#ffc928'), 0, -1.3, 0));
    u.head.add(RB(1.74, .34, 1.72, redB, 0, 1.28, -.02, .1)); u.head.add(RB(.5, .34, .3, redB, .42, 1.66, .5, .1)); const k = RB(.34, .5, .28, redB, .72, 1.72, .48, .1); k.rotation.z = -.6; u.head.add(k); const k2 = RB(.34, .5, .28, redB, .14, 1.74, .5, .1); k2.rotation.z = .6; u.head.add(k2); }
  function heroAt(x, y, z, ry, pose, o = {}) { place(hero, x, y, z, ry); hero.rotation.set(o.pitch || 0, ry, o.roll || 0); poseAvatar(hero, pose); if (o.arms) { hero.userData.armL.rotation.set(...o.arms[0]); hero.userData.armR.rotation.set(...o.arms[1]); } heroBlob.visible = !!o.blob; lant.visible = !!o.lantern; }
  const lant = new THREE.Group(); lant.position.set(0, -2.6, .15); hero.userData.armR.add(lant); lant.add(RB(.6, .8, .6, lampM, 0, 0, 0, .1)); lant.add(box(.75, .14, .75, mat('#23202a'), 0, .46, 0)); lant.add(box(.75, .14, .75, mat('#23202a'), 0, -.46, 0)); lant.add(box(.1, .5, .1, mat('#23202a'), 0, .7, 0));
  const lantPos = () => { hero.updateMatrixWorld(true); return lant.getWorldPosition(V(0, 0, 0)); };
  const lampLight = (p, k = 14, dist = 40, col = '#ffb050') => { gold.color.set(col); gold.position.copy(p); gold.intensity = k; gold.distance = dist; };

  // =================== GRANDPA ===================
  const yel = mat('#f2b822', { roughness: .6 }), yel2 = mat('#c98f10', { roughness: .6 }), beardM = mat('#f2f2f0', { roughness: .95 });
  const gp = makeAvatar({ seed: 92, skin: '#e8b48c', hair: 'cap', capColor: '#f2b822', hairColor: '#f2f2f0', iris: '#3a6f9a', shirt: { style: 'jacket', base: '#f2b822', inner: '#2f5f8a', trim: '#c98f10' }, sleeve: '#f2b822', pants: '#3a4250', shoes: '#2a2a30' });
  gp.userData.baseScale = 1.12; gp.rotation.order = 'YXZ'; const gpBlob = blob(gp, 3.4); reg(gp);
  { const h = gp.userData.head; h.add(RB(1.5, .75, .34, beardM, 0, .12, .74, .14)); h.add(RB(1.1, .5, .3, beardM, 0, -.28, .72, .12)); h.add(RB(1.0, .2, .2, beardM, 0, .5, .8, .08)); for (const s of [-1, 1]) { h.add(RB(.28, .8, .7, beardM, s * .8, .5, .2, .1)); h.add(RB(.42, .16, .12, beardM, s * .36, 1.06, .78, .05)); }
    h.add(RB(2.3, .16, 2.3, yel, 0, 1.36, -.06, .06)); h.add(RB(1.5, .5, 1.5, yel2, 0, 1.75, -.02, .16)); }
  // fishing rod in grandpa's right hand
  const rod = new THREE.Group(); rod.position.set(0, -1.7, .3); gp.userData.armR.add(rod); { const r = box(.12, 6.5, .12, wood2, 0, 0, 2.6); r.rotation.x = PI / 2 - .35; r.position.set(0, 1.0, 3.0); rod.add(r); rod.add(box(.3, .4, .4, mat('#444'), 0, -.1, .4)); }
  const gpFoam = new THREE.Group(); { const fm = mat('#ffffff', { roughness: .9, emissive: '#8fb0c0', emissiveIntensity: .35 }); for (const [x, y, z, s] of [[0, 2.2, 0, .9], [.5, 2.05, .2, .6], [-.5, 2.05, -.1, .7], [.1, 2.6, .05, .5]]) gpFoam.add(RB(s, s * .8, s, fm, x, y, z, s * .25)); gp.userData.head.add(gpFoam); }
  function gpAt(x, y, z, ry, pose, o = {}) { place(gp, x, y, z, ry); gp.rotation.set(o.pitch || 0, ry, o.roll || 0); if (o.s) gp.scale.setScalar(o.s); poseAvatar(gp, pose); if (o.rod) gp.userData.armR.rotation.set(-1.15, 0, -.1); if (o.rod && o.two) gp.userData.armL.rotation.set(-1.15, 0, .35); rod.visible = !!o.rod; gpFoam.visible = !!o.foam; gpBlob.visible = !!o.blob; }

  // =================== GERALD the hermit crab (faces +z, ~1.7 tall) ===================
  const crabM = mat('#ff5d40', { roughness: .6 }), crabD = mat('#c93a26', { roughness: .65 }), eyeW = mat('#ffffff', { roughness: .3 }), eyeB = mat('#15100e', { roughness: .2 });
  const crab = reg(new THREE.Group()); crab.rotation.order = 'YXZ'; const crabBlob = blob(crab, 2.6); const cB = new THREE.Group(); crab.add(cB);
  cB.add(RB(1.7, .95, 1.15, crabM, 0, .75, 0, .25)); cB.add(RB(1.3, .3, .9, mat('#ffb08a', { roughness: .7 }), 0, .4, .12, .1));
  const cEyes = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .42, 1.2, .3); cB.add(g); g.add(box(.17, .5, .17, crabM, 0, .18, 0)); g.add(RB(.62, .62, .5, eyeW, 0, .66, .02, .2)); const p = RB(.32, .4, .12, eyeB, 0, .66, .27, .055); g.add(p); const hi = box(.11, .12, .04, new THREE.MeshBasicMaterial({ color: '#fff' }), -.05, .74, .345); g.add(hi); const lid = RB(.7, .4, .6, crabM, 0, .92, .03, .12); g.add(lid); g.userData = { p, hi, lid, s }; return g; });
  const mouthTex = {}; const crabMouth = e => { if (mouthTex[e]) return mouthTex[e]; const c = canvas(128, 64), g = c.getContext('2d'); g.strokeStyle = '#4a120a'; g.fillStyle = '#4a120a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
    if (e === 'frown') { g.moveTo(36, 44); g.quadraticCurveTo(64, 14, 92, 44); g.stroke(); } else if (e === 'shock') { g.ellipse(64, 32, 16, 22, 0, 0, 7); g.fill(); } else if (e === 'smug') { g.moveTo(40, 30); g.quadraticCurveTo(70, 52, 96, 22); g.stroke(); } else { g.moveTo(38, 34); g.lineTo(90, 34); g.stroke(); } return (mouthTex[e] = T(c)); };
  const cMM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); const cMo = new THREE.Mesh(new THREE.PlaneGeometry(.95, .48), cMM); cMo.position.set(0, .78, .59); cB.add(cMo);
  const cClaws = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .85, .75, .35); cB.add(g); g.add(box(.26, .26, .7, crabM, 0, 0, .25)); const h = new THREE.Group(); h.position.set(0, 0, .65); g.add(h); h.add(RB(.66, .58, .5, crabM, 0, 0, .15, .14)); h.add(RB(.26, .5, .6, crabM, s * .18, 0, .6, .1)); const pn = RB(.22, .42, .5, crabD, -s * .2, 0, .56, .09); h.add(pn); g.userData = { h, pn, s }; return g; });
  const cLegs = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(s * .75, .55, .25 - i * .35); cB.add(g); const a = box(.7, .18, .18, crabD, s * .3, 0, 0); g.add(a); g.add(box(.18, .6, .18, crabD, s * .62, -.26, 0)); cLegs.push(g); }
  { const cup = new THREE.Group(); cup.position.set(0, 1.15, -.62); cup.rotation.x = -.5; cB.add(cup); const cm = mat('#f7f7fb', { roughness: .25 }), bl = mat('#2f6fd0', { roughness: .3 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.62, .92, 1.25, 10), cm); cup.add(b); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(.8, .85, .24, 10), bl); b2.position.y = -.22; cup.add(b2); const b3 = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .16, 10), cm); b3.position.y = .7; cup.add(b3); const h = new THREE.Mesh(new THREE.TorusGeometry(.34, .1, 6, 14), cm); h.position.set(.95, .05, 0); cup.add(h); }
  function setCrab(p) { crab.visible = true; crab.position.copy(p.pos); crab.rotation.set(p.pitch || 0, p.ry || 0, p.roll || 0); crab.scale.setScalar(p.s || 1); cB.position.y = p.bob || 0; cB.rotation.y = p.twist || 0;
    const mt = crabMouth(p.mouth || 'flat'); if (cMM.map !== mt) { cMM.map = mt; cMM.needsUpdate = true; }
    const lk = p.look || [0, 0]; for (const g of cEyes) { const u = g.userData; u.p.position.set(lk[0] * .14, .66 + lk[1] * .13, .27); u.hi.position.set(lk[0] * .14 - .05, .75 + lk[1] * .13, .345); u.lid.position.y = mix(1.06, .82, p.lid ?? .3); u.lid.rotation.z = (p.angry ? -u.s * .35 * p.angry : 0); u.lid.visible = (p.lid ?? .3) > .02; g.scale.setScalar(p.eyeS || 1); }
    for (const g of cClaws) { const u = g.userData, s = u.s; const c = p.claws || 'down'; const j = p.clawJ || 0;
      if (c === 'up') g.rotation.set(-1.5 + j * .2, s * .5, s * .2); else if (c === 'cross') g.rotation.set(-.25, -s * 1.25, 0); else if (c === 'no') g.rotation.set(-1.1, s * .5 + Math.sin(j * 1) * .5, 0); else g.rotation.set(.15, s * .55, 0);
      u.h.rotation.set(0, 0, 0); u.pn.rotation.y = -s * (p.pinch || 0); }
    cLegs.forEach((g, i) => { g.rotation.set(0, 0, p.walk ? Math.sin(p.walk + i * 2.1) * .35 : 0); }); crabBlob.visible = !!p.blob; }
  // sit the crab on the hero's head
  function crabOnHead(p = {}) { hero.updateMatrixWorld(true); const w = hero.userData.head.localToWorld(V(0, 1.75, -.15)); setCrab({ s: .78, ry: hero.rotation.y + (p.dry || 0), ...p, pos: w }); }

  // =================== FOAM + BUBBLES ===================
  const NF = 900, foamMesh = reg(new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, .22), new THREE.MeshStandardMaterial({ color: '#f7fdff', roughness: .9, emissive: '#7fb0c4', emissiveIntensity: .22 }), NF)); foamMesh.frustumCulled = false;
  const fSeed = []; { const r = rng(55); for (let i = 0; i < NF; i++) fSeed.push([r(), r(), r(), r(), r()]); }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  function setFoam(n, f, t) { foamMesh.visible = true; let k = 0; for (let i = 0; i < Math.min(n, NF); i++) { const p = f(fSeed[i], i); if (!p) continue; const s = p[3]; _e.set(fSeed[i][0] * 3, fSeed[i][1] * 6, fSeed[i][2] * 3); _q.setFromEuler(_e); _m.compose(V(p[0], p[1] + Math.sin(t * 1.6 + i) * .08 * s, p[2]), _q, V(s, s * .85, s)); foamMesh.setMatrixAt(k++, _m); } foamMesh.count = k; foamMesh.instanceMatrix.needsUpdate = true; }
  const NBU = 130, bubM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec3 n,v; void main(){ vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); n=normalize(normalMatrix*mat3(instanceMatrix)*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float k; varying vec3 n,v; void main(){ float f=pow(1.-max(dot(normalize(n),v),0.),2.2); vec3 c=.55+.45*cos(6.28*(f*1.1+vec3(0.,.33,.67)+n.y*.25)); float s=smoothstep(.93,.97,dot(normalize(n),normalize(vec3(-.45,.6,.66)))); gl_FragColor=vec4(mix(c,vec3(1.),.35+s),(.10+f*.75+s*.8)*k); }' });
  const bubbles = reg(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), bubM, NBU)); bubbles.frustumCulled = false;
  function setBubbles(t, c, R, Hh, s0, s1, n = NBU, sp = 1) { bubbles.visible = true; const cp = camera.position; let k = 0; for (let i = 0; i < n; i++) { const s = fSeed[i]; const life = (t * (.07 + s[2] * .08) * sp + s[3]) % 1; const p = V(c.x + (s[0] - .5) * 2 * R.x + Math.sin(t * 1.2 + i) * s0 * 1.2, c.y + Hh * life, c.z + (s[1] - .5) * 2 * R.z); const z = mix(s0, s1, s[4] * s[4]) * clamp(life * 8) * clamp((1 - life) * 20);
      if (p.distanceTo(cp) < z * 3 + 2) continue; _m.compose(p, _q.identity(), V(z, z, z)); bubbles.setMatrixAt(k++, _m); } bubbles.count = k; bubbles.instanceMatrix.needsUpdate = true; }

  // =================== PIPE ===================
  const pipe = reg(new THREE.Group()); const PR = 6;
  { const c = canvas(512, 512), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3f97a0'); gr.addColorStop(.5, '#2a6f80'); gr.addColorStop(1, '#3f97a0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = '#c9a24a'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#7a5a20'; g.fillRect(0, 60, 512, 10); g.fillStyle = '#f6dd90'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(32 + i * 64, 32, 13, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(160,240,245,.25)'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % 512, 80 + (i * 53) % 400, 6, 60); const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 34); pipe.userData.tex = t;
    const cy = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR, 420, 32, 1, true), new THREE.MeshStandardMaterial({ map: t, side: THREE.BackSide, roughness: .5, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .16 })); cy.rotation.x = PI / 2; pipe.add(cy); }
  const pLight = reg(glowSprite(new THREE.Color(1.0, .95, .8), 12)); const pDisk = reg(new THREE.Mesh(new THREE.CircleGeometry(PR * .995, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(.98, .93, .8), fog: false })));
  const NS2 = 90, streak = reg(new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .09, 5), new THREE.MeshBasicMaterial({ color: '#bff4ff', transparent: true, opacity: .55 }), NS2)); streak.frustumCulled = false;

  // =================== BATHROOM ===================
  const TX = 73, TZ = 36, RIM = 20; let dawnWin;
  const porc = mat('#f6f3ee', { roughness: .25 }), chromeB = new THREE.MeshStandardMaterial({ color: '#d4dde6', roughness: .34, metalness: .5, emissive: '#56616c', emissiveIntensity: .3 });
  { bath.add(RB(2 * TX + 16, 74, 8, porc, 0, RIM - 37, TZ + 4, 3.5)); bath.add(RB(2 * TX + 16, 74, 8, porc, 0, RIM - 37, -TZ - 4, 3.5)); for (const s of [-1, 1]) bath.add(RB(8, 74, 2 * TZ + 14, porc, s * (TX + 4), RIM - 37, 0, 3.5));
    bath.add(RB(2 * TX + 22, 5, 12, porc, 0, RIM, TZ + 4, 2.4)); bath.add(RB(2 * TX + 22, 5, 12, porc, 0, RIM, -TZ - 4, 2.4)); for (const s of [-1, 1]) bath.add(RB(12, 5, 2 * TZ + 20, porc, s * (TX + 4), RIM, 0, 2.4)); }
  const tile = (a, b, line, n = 8) => { const c = canvas(512, 512), g = c.getContext('2d'), s = 512 / n, r = rng(2); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 && b ? b : a; g.fillRect(x * s, y * s, s, s); g.fillStyle = `rgba(255,255,255,${r() * .16})`; g.fillRect(x * s, y * s, s, s); g.strokeStyle = line; g.lineWidth = 4; g.strokeRect(x * s, y * s, s, s); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x * s + 8, y * s + 8, s * .5, 5); } const t = T(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const FL = -54;
  { const wt = tile('#8fd6cf', null, '#d8f4ee'); const ft = tile('#f3ead8', '#5b86c4', '#cfc6b4', 4);
    const wall = (w, h, x, y, z, ry) => { const tt = wt.clone(); tt.needsUpdate = true; tt.repeat.set(w / 100, h / 100); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tt, roughness: .35 })); m.position.set(x, y, z); m.rotation.y = ry; bath.add(m); return m; };
    const HH = 260, cy = FL + HH / 2; wall(330, HH, -150, cy, 0, PI / 2); wall(330, HH, 150, cy, 0, -PI / 2); wall(300, HH, 0, cy, -120, 0); wall(300, HH, 0, cy, 150, PI);
    ft.repeat.set(3, 3); const f = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), new THREE.MeshStandardMaterial({ map: ft, roughness: .3 })); f.rotation.x = -PI / 2; f.position.y = FL; bath.add(f);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), mat('#f3ead8')); ce.rotation.x = PI / 2; ce.position.y = FL + HH; bath.add(ce);
    // border strip + window + shelf on the far wall (x=-150)
    for (const [w, x, z, ry] of [[330, -149, 0, PI / 2], [300, 0, -119, 0]]) { const b = box(w, 8, 1, mat('#f7b84a'), x, 92, z); b.rotation.y = ry; bath.add(b); }
    const wc = canvas(256, 256), g = wc.getContext('2d'); g.fillStyle = '#16245c'; g.fillRect(0, 0, 256, 256); const r = rng(6); for (let i = 0; i < 40; i++) { g.fillStyle = '#fff'; g.fillRect(r() * 256, r() * 256, 3, 3); } g.fillStyle = '#fff3c8'; g.beginPath(); g.arc(170, 90, 36, 0, 7); g.fill(); g.fillStyle = '#f3ead8'; g.fillRect(122, 0, 12, 256); g.fillRect(0, 122, 256, 12);
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), new THREE.MeshBasicMaterial({ map: T(wc) })); wn.position.set(-149, 128, 34); wn.rotation.y = PI / 2; bath.add(wn);
    const dc = canvas(256, 256), dg = dc.getContext('2d'), gr = dg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#6fb4ea'); gr.addColorStop(.5, '#ffc0a0'); gr.addColorStop(1, '#ffe08a'); dg.fillStyle = gr; dg.fillRect(0, 0, 256, 256); dg.fillStyle = '#fff3b0'; dg.beginPath(); dg.arc(70, 190, 40, 0, 7); dg.fill(); dg.fillStyle = '#f3ead8'; dg.fillRect(122, 0, 12, 256); dg.fillRect(0, 122, 256, 12);
    dawnWin = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), new THREE.MeshBasicMaterial({ map: T(dc), transparent: true, opacity: 0 })); dawnWin.position.set(-148.6, 128, 34); dawnWin.rotation.y = PI / 2; bath.add(dawnWin); const fr = box(2, 62, 62, mat('#f3ead8'), -151.5, 128, 34); bath.add(fr);
    // MISSING poster
    const pc = canvas(384, 512), p = pc.getContext('2d'); p.fillStyle = '#fff6dc'; p.fillRect(0, 0, 384, 512); p.strokeStyle = '#d23b34'; p.lineWidth = 14; p.strokeRect(10, 10, 364, 492); p.textAlign = 'center'; p.fillStyle = '#d23b34'; p.font = 'bold 82px Pop'; p.fillText('MISSING', 192, 98);
    p.fillStyle = '#ffcf2a'; p.beginPath(); p.roundRect(84, 250, 210, 110, 40); p.fill(); p.beginPath(); p.roundRect(180, 150, 120, 120, 34); p.fill(); p.beginPath(); p.moveTo(90, 270); p.lineTo(60, 210); p.lineTo(150, 260); p.fill(); p.fillStyle = '#ff7a1f'; p.beginPath(); p.roundRect(286, 200, 62, 30, 12); p.fill(); p.fillStyle = '#16120f'; p.fillRect(248, 178, 20, 28); p.fillStyle = '#2a2a3a'; p.font = 'bold 62px Pop'; p.fillText('DUCKY', 192, 444);
    const po = new THREE.Mesh(new THREE.PlaneGeometry(42, 56), new THREE.MeshStandardMaterial({ map: T(pc), roughness: .9 })); po.position.set(-148.5, 46, 58); po.rotation.set(0, PI / 2, 0); po.rotateZ(.06); bath.add(po); const po2 = po.clone(); po2.position.set(-20, 50, -118.5); po2.rotation.set(0, 0, -.05); bath.add(po2);
    // shelf with bottles on wall x=-150
    bath.add(RB(16, 3, 70, mat('#c98a52'), -142, 70, -62, 1)); [['#ff6f9f', 26, -86], ['#5bc46a', 20, -70], ['#ffb13a', 30, -52], ['#7a6cf0', 18, -36]].forEach(([c, h, z]) => { bath.add(RB(11, h, 11, mat(c, { roughness: .3 }), -141, 72 + h / 2, z, 2.5)); bath.add(RB(5, 6, 5, mat('#fff'), -141, 74 + h, z, 1.2)); });
  }
  // the tap: horizontal spout coming from x=150 to TPX, mouth faces -x
  const TPX = 60, TPY = 46, TR = 7; const tap = new THREE.Group(); bath.add(tap);
  { const cy = new THREE.Mesh(new THREE.CylinderGeometry(TR + 2, TR + 2, 92, 28, 1, true), chromeB); cy.rotation.z = PI / 2; cy.position.set(TPX + 46, TPY, 0); tap.add(cy);
    const ic = canvas(8, 256), ig = ic.getContext('2d'), gr = ig.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5fb0bb'); gr.addColorStop(.12, '#2f7886'); gr.addColorStop(.3, '#0c2c36'); gr.addColorStop(.5, '#031016'); gr.addColorStop(1, '#031016'); ig.fillStyle = gr; ig.fillRect(0, 0, 8, 256); const it = T(ic); const inn = new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, 92, 28, 1, true), new THREE.MeshStandardMaterial({ map: it, side: THREE.BackSide, roughness: .7, emissive: '#ffffff', emissiveMap: it, emissiveIntensity: .25 })); inn.rotation.z = PI / 2; inn.position.copy(cy.position); tap.add(inn);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(TR + 1.1, 1.7, 14, 40), chromeB); lip.rotation.y = PI / 2; lip.position.set(TPX, TPY, 0); tap.add(lip); const fl = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 5, 28), chromeB); fl.rotation.z = PI / 2; fl.position.set(147, TPY, 0); tap.add(fl);
    const bend = new THREE.Mesh(new THREE.CircleGeometry(TR, 24), new THREE.MeshBasicMaterial({ color: '#01080b' })); bend.rotation.y = -PI / 2; bend.position.set(TPX + 60, TPY, 0); tap.add(bend);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 18, 16), chromeB); st.rotation.z = PI / 2; st.position.set(140, TPY, s * 36); tap.add(st); const hd = new THREE.Group(); hd.position.set(128, TPY, s * 36); tap.add(hd); hd.add(RB(6, 26, 6, chromeB, 0, 0, 0, 2.5)); hd.add(RB(6, 6, 26, chromeB, 0, 0, 0, 2.5)); const bt = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 1, 20), mat(s < 0 ? '#e0392f' : '#2f7fe0')); bt.rotation.z = PI / 2; bt.position.x = -3.6; hd.add(bt); } }
  // drips from the tap
  const drops = reg(new THREE.InstancedMesh(new THREE.SphereGeometry(.7, 8, 6), new THREE.MeshStandardMaterial({ color: '#8fe6f0', emissive: '#2a9aa8', emissiveIntensity: .5, roughness: .1 }), 12), bath); drops.frustumCulled = false;

  // ---- BUB: giant baby monster (faces +z, water line y=0) ----
  const furT = (() => { const c = canvas(256, 256), g = c.getContext('2d'), r = rng(31); g.fillStyle = '#8a86f2'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1300; i++) { const x = r() * 256, y = r() * 256, l = 8 + r() * 14; g.strokeStyle = r() < .5 ? 'rgba(90,80,200,.35)' : 'rgba(190,190,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 5, y + l); g.stroke(); } return T(c); })();
  const fur = new THREE.MeshStandardMaterial({ map: furT, roughness: .95 }), furL = mat('#c9c8ff', { roughness: .95 }), hornM = mat('#ffe9b8', { roughness: .5 }), capM = (() => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#ff7fb0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(32 + x * 64 + (y % 2) * 32, 32 + y * 64, 13, 0, 7); g.fill(); } return new THREE.MeshStandardMaterial({ map: T(c), roughness: .35 }); })(), frill = mat('#ffc2d8', { roughness: .5 });
  const bub = reg(new THREE.Group(), bath); bub.position.set(-38, 0, 0); bub.rotation.order = 'YXZ';
  bub.add(RB(46, 46, 34, fur, 0, -8, 0, 9)); bub.add(RB(28, 30, 4, furL, 0, -4, 16, 1.9));
  const bH = new THREE.Group(); bH.position.set(0, 14, 2); bub.add(bH); bH.add(RB(42, 33, 34, fur, 0, 16, 0, 9)); bH.add(RB(26, 12, 5, furL, 0, 7, 16, 2.4));
  const bCap = new THREE.Group(); bCap.position.set(0, 29, -1); bH.add(bCap); bCap.add(RB(41, 17, 34, capM, 0, 7, 0, 8)); bCap.add(RB(45, 5, 38, frill, 0, 0, 0, 2.4)); bCap.add(RB(6, 5, 6, frill, 0, 17, 0, 2));
  for (const s of [-1, 1]) { const h1 = RB(7, 8, 7, hornM, s * 23, 25, 0, 2); h1.rotation.z = -s * .9; bH.add(h1); const h2 = RB(5, 8, 5, hornM, s * 27.5, 30, 0, 1.6); h2.rotation.z = -s * .25; bH.add(h2); const er = RB(8, 11, 4, fur, s * 23.5, 13, -2, 1.9); er.rotation.z = s * .5; bH.add(er); }
  const bFaces = {}; function bubFace(e, lk) { const key = e + lk.map(v => Math.round(v * 8)).join(','); if (bFaces[key]) return bFaces[key]; const c = canvas(1024, 768), g = c.getContext('2d'); g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round'; const ink = '#231a4a';
    for (const s of [-1, 1]) { const x = 256 + s * 102, y = 130; if (e === 'joy' || e === 'cryjoy') { g.strokeStyle = ink; g.lineWidth = 15; g.beginPath(); g.moveTo(x - 42, y + 16); g.quadraticCurveTo(x, y - 42, x + 42, y + 16); g.stroke(); if (e === 'cryjoy') { g.fillStyle = '#8fe2ff'; g.strokeStyle = '#4aa8e0'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + s * 46, y + 14); g.quadraticCurveTo(x + s * 76, y + 60, x + s * 50, y + 64); g.quadraticCurveTo(x + s * 26, y + 58, x + s * 46, y + 14); g.fill(); g.stroke(); } continue; }
      const R = e === 'wow' ? 68 : e === 'sad' ? 64 : 60; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = ink; g.stroke(); const px = x + lk[0] * 22, py = y + lk[1] * 22, pr = e === 'wow' ? 42 : e === 'sad' ? 46 : 38; const gr = g.createLinearGradient(0, py - pr, 0, py + pr); gr.addColorStop(0, '#2a1660'); gr.addColorStop(.6, '#7a3fd0'); gr.addColorStop(1, '#ff9ad0'); g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#120a2a'; g.beginPath(); g.arc(px, py, pr * .5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - 14, py - 15, 13, 0, 7); g.fill(); g.beginPath(); g.arc(px + 14, py + 14, 6.5, 0, 7); g.fill();
      if (e === 'sad') { g.save(); g.beginPath(); g.arc(x, y, R - 3, 0, 7); g.clip(); g.fillStyle = 'rgba(150,225,255,.75)'; g.beginPath(); g.moveTo(x - 70, y + 40); g.quadraticCurveTo(x - 30, y + 28, x, y + 40); g.quadraticCurveTo(x + 30, y + 52, x + 70, y + 38); g.lineTo(x + 70, y + 90); g.lineTo(x - 70, y + 90); g.fill(); g.restore(); g.strokeStyle = ink; g.lineWidth = 13; g.beginPath(); g.moveTo(x - s * 40, y - 92); g.quadraticCurveTo(x, y - 86, x + s * 46, y - 66); g.stroke(); }
      if (e === 'wow') { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 4 : 15; g.lineTo(px + 12 + Math.cos(a) * r, py - 2 + Math.sin(a) * r); } g.fill(); } }
    g.fillStyle = 'rgba(255,120,180,.5)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 180, 222, 36, 20, 0, 0, 7); g.fill(); }
    g.fillStyle = '#5a1e4a'; g.strokeStyle = ink; g.lineWidth = 8; const my = 236; g.beginPath(); if (e === 'sad') { g.lineWidth = 10; g.beginPath(); g.moveTo(206, my + 26); g.quadraticCurveTo(222, my - 6, 240, my + 8); g.quadraticCurveTo(256, my + 20, 272, my + 8); g.quadraticCurveTo(290, my - 6, 306, my + 26); g.stroke(); } else if (e === 'hum') { g.ellipse(256, my + 4, 16, 14, 0, 0, 7); g.fill(); g.stroke(); } else { const J = e === 'joy' || e === 'cryjoy', w = e === 'wow' || J ? 66 : 44, h = e === 'wow' ? 92 : J ? 78 : 50; g.moveTo(256 - w, my - 12); g.quadraticCurveTo(256, my + 4, 256 + w, my - 12); g.quadraticCurveTo(256 + w * .8, my + h, 256, my + h); g.quadraticCurveTo(256 - w * .8, my + h, 256 - w, my - 12); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#ff7f9f'; g.beginPath(); g.ellipse(256, my + h, w * .6, h * .42, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(256 + s * 22 - 10, my - 7, 20, 20, 5); g.fill(); } }
    return (bFaces[key] = T(c)); }
  const bFM = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .5 }); const bF = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), bFM); bF.position.set(0, 14.5, 18.8); bF.renderOrder = 2; bH.add(bF);
  // paws: free hands with a stretched forearm from the shoulder
  const paws = [-1, 1].map(s => { const g = reg(new THREE.Group(), bath); const hand = new THREE.Group(); g.add(hand); hand.add(RB(15, 13, 10, fur, 0, 0, 0, 4)); hand.add(RB(9, 7, 2.4, mat('#ff9cc0', { roughness: .6 }), 0, -1, 4.4, 1.1)); const fs = []; for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.position.set(-5 + i * 5, 5, 0); hand.add(p); p.add(RB(4.6, 10, 6, fur, 0, 4, 0, 2)); p.add(RB(3, 2.6, 1.6, furL, 0, 6.5, 2.7, .7)); fs.push(p); } const th = new THREE.Group(); th.position.set(-s * 7, 0, 1); hand.add(th); th.add(RB(4.6, 9, 6, fur, -s * 2.5, 3, 0, 2)); const arm = RB(11, 1, 11, fur, 0, 0, 0, .49); g.add(arm); g.userData = { hand, fs, th, arm, s }; return g; });
  // pos = palm centre (world); nrm = palm direction; up = finger direction
  function setPaw(i, pos, nrm, up, curl = .3, sho, point) { const g = paws[i], u = g.userData; g.visible = true; const z = nrm.clone().normalize(), y = up.clone().addScaledVector(z, -up.dot(z)).normalize(), x = y.clone().cross(z); _m.makeBasis(x, y, z); u.hand.position.copy(pos); u.hand.quaternion.setFromRotationMatrix(_m); for (const f of u.fs) f.rotation.x = curl; if (point) u.fs[1].rotation.x = .05; u.th.rotation.set(curl * .7, 0, 0);
    const S = sho || bub.localToWorld(V(u.s * 22, 8, 6)), W0 = pos.clone().addScaledVector(y, -5); const d = W0.clone().sub(S); u.arm.position.copy(S).add(W0).multiplyScalar(.5); u.arm.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); u.arm.scale.set(1, d.length(), 1); }
  function setBub(p) { bub.visible = true; bub.position.set(p.x ?? -38, p.y || 0, p.z || 0); bub.rotation.set(0, p.ry ?? PI / 2, p.roll || 0); bH.rotation.set(p.hp || 0, p.hy || 0, p.hr || 0); const tx = bubFace(p.expr || 'smile', p.look || [0, 0]); if (bFM.map !== tx) { bFM.map = tx; bFM.needsUpdate = true; } bub.updateMatrixWorld(true); }
  // bath foam: patches along the walls + a collar around Bub (pile = extra height in front of him)
  function bathFoam(t, o = {}) { const bx = o.bx ?? -38; setFoam(o.n || 760, (s, i) => {
      if (i % 5 < 2) { const a = s[0] * PI * 2, R = 24 + s[1] * 13, h = (o.pile || 0) * Math.max(0, 1 - Math.abs(s[1] - .3) * 1.6) * s[2]; return [bx + Math.cos(a) * R * 1.0, .5 + h + (1 - s[1]) * 4 * s[3], Math.max(-TZ + 2, Math.min(TZ - 2, Math.sin(a) * R * 1.15)), 3 + s[4] * 5]; }
      if (i % 5 === 2) { const sd = s[0] < .5 ? -1 : 1; return [-TX + s[1] * 2 * TX, .3 + s[3] * 2, sd * (TZ - 1 - s[2] * s[2] * 14), 2 + s[4] * 4]; }
      const isl = Math.floor(s[0] * 6), cx = [10, 34, 52, 20, 46, 2][isl], cz = [-22, 20, -24, 30, -6, 12][isl]; if (o.clear && Math.hypot(cx - o.clear.x, cz - o.clear.z) < o.clear.r) return null; const a = s[1] * 6.28, R = Math.sqrt(s[2]) * 8; return [cx + Math.cos(a) * R, .3 + (1 - Math.sqrt(s[2])) * 3 * s[3], cz + Math.sin(a) * R, 1.2 + s[4] * 2.8]; }, t); }

  // =================== SKY / LIGHT MODES ===================
  let mode = 'night';
  const moonDisk = reg((() => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = 'rgba(205,190,160,.5)'; for (const [x, y, r] of [[80, 90, 26], [160, 70, 16], [170, 160, 34], [90, 180, 18], [120, 130, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ map: T(c), transparent: true, fog: false, depthWrite: false })); })());
  let moonAt = V(60, 190, -900), moonS = 78;
  const MODES = {
    night: { top: '#081233', mid: '#1b4a7a', bot: '#4a86a8', fog: '#234c6e', fd: .0026, hs: '#86b4e8', hg: '#3a3f52', hi: 1.15, stars: 1, exp: 1.08, win: 1.7, deep: '#04263f', shal: '#0f97a6', foam: '#dff8ff', sky: '#3f78b0', mc: '#5f7aa0' },
    dawn: { top: '#5aa6e0', mid: '#ffb9a0', bot: '#ffe3b0', fog: '#f6cdb0', fd: .0011, hs: '#fff0e0', hg: '#b09a90', hi: 1.55, stars: 0, exp: 1.1, win: .4, deep: '#0f86ac', shal: '#3fd0c8', foam: '#ffffff', sky: '#ffcdb0', mc: '#8a6a48' },
    bath: { top: '#f3ead8', mid: '#bfe6e0', bot: '#f3ead8', fog: '#cfe9e4', fd: .0007, hs: '#fff4e0', hg: '#a8c8c8', hi: 1.45, stars: 0, exp: 1.14, win: 1, deep: '#1487a0', shal: '#4fd0cf', foam: '#ffffff', sky: '#e8f6f2', mc: '#fff2d8' },
    bathNight: { top: '#4a5a90', mid: '#6f88b0', bot: '#4a5a90', fog: '#5f78a0', fd: .0009, hs: '#b4c4ff', hg: '#5a6c90', hi: 1.05, stars: 0, exp: 1.08, win: 1, deep: '#0f5f80', shal: '#37a8b4', foam: '#e8f4ff', sky: '#a8bce8', mc: '#c8d8ff' },
    pipe: { top: '#06222c', mid: '#06222c', bot: '#06222c', fog: '#0a3440', fd: .006, hs: '#a8eef0', hg: '#3a6a70', hi: .9, stars: 0, exp: 1.05, win: 1, deep: '#0', shal: '#0', foam: '#fff', sky: '#0', mc: '#0' } };
  function post() { const P = MODES[mode], u = skyM.uniforms; u.top.value.set(P.top); u.mid.value.set(P.mid); u.bot.value.set(P.bot); u.stars.value = P.stars; scene.fog.color.set(P.fog); scene.fog.density = P.fd; hemi.color.set(P.hs); hemi.groundColor.set(P.hg); hemi.intensity = P.hi; renderer.toneMappingExposure = P.exp; winM.emissiveIntensity = P.win; lampM.emissiveIntensity = mode === 'dawn' ? .7 : 2.0;
    lanterns.forEach((l, i) => { l.intensity = mode === 'night' && bay.visible ? 55 : 0; const p = posts[i]; l.position.set(p[0], 6, p[1] + (i > 2 ? -2 : 0)); l.distance = 40; }); moonL.intensity = mode === 'night' ? 1.5 : mode === 'dawn' ? .6 : .35; moonL.color.set(mode === 'night' ? '#a8c8ff' : '#fff0dc'); moonL.position.set(40, 130, -120);
    moon.material.opacity = mode === 'night' ? .5 : 0; moonCore.material.opacity = 0; moon.position.copy(moonAt); moon.scale.setScalar(moonS * 5); moonDisk.visible = mode === 'night'; moonDisk.position.copy(moonAt).add(V(0, 0, 3)); moonDisk.scale.setScalar(moonS); moonDisk.lookAt(camera.position);
    sunGlow.material.opacity = mode === 'dawn' ? .55 : 0; sunGlow.position.set(-160, 90, -900);
    for (const w of waters) { const q = w.userData.u; q.cDeep.value.set(P.deep); q.cShal.value.set(P.shal); q.cFoam.value.set(P.foam); q.cSky.value.set(P.sky); q.mCol.value.set(P.mc); q.fogC.value.copy(scene.fog.color); q.fogD.value = P.fd; q.mDir.value.copy(mode === 'night' ? moonAt : V(-160, 120, -900)).normalize(); } }
  function seaSet(t, level, o = {}) { const u = sea.userData.u; sea.visible = true; u.t.value = t; u.level.value = level; u.vDepth.value = o.depth || 0; u.vS.value = o.vs || 17; u.amp.value = o.amp ?? .5; u.foamK.value = o.foam ?? .5; u.glow.value = o.glow || 0; u.cell.value = o.cell || 1.1; }
  const seaY = (x, z, t, level, depth, vs = 17, amp = .5) => { const r = Math.hypot(x - VC.x, z - VC.y); return level + amp * (Math.sin(x * .18 + t * 1.3) * .5 + Math.sin(z * .23 - t * 1.1) * .5) - depth / (1 + Math.pow(r / vs, 2.2)); };
  function bayOn(t, o = {}) { bay.visible = true; land.visible = o.land !== false; lh.visible = o.lh !== false; seabed.visible = !!o.seabed; wreck.visible = anchor.visible = !!o.far; lhBeam.rotation.y = t * .9 + 2.2; lhBeam.visible = mode === 'night' && !o.seabed; }
  function bathOn(t) { mode = 'bath'; bath.visible = true; tubW.visible = true; const u = tubW.userData.u; u.t.value = t * 1.2; u.level.value = 0; u.amp.value = .55; u.foamK.value = .35; u.cell.value = 1.3; u.vDepth.value = 0; u.vc.value.set(999, 999);
    drops.visible = true; for (let i = 0; i < 12; i++) { const s = fSeed[i], l = (t * 1.1 + s[0]) % 1; _m.makeTranslation(TPX - 1.5 - s[1] * 1.5, TPY - TR - 1 - 38 * l * l, (s[2] - .5) * 5); drops.setMatrixAt(i, _m); } drops.instanceMatrix.needsUpdate = true; }
  const steam = (t, c, R, o = .3) => { dust.visible = true; dust.material.color.set('#ffffff'); dust.material.opacity = o; updParticles(dust, (s, i) => { if (i > 120) return [0, -900, 0]; const l = (t * (.25 + s[2] * .2) + s[3]) % 1; return [c.x + (s[0] - .5) * R, c.y + l * 5, c.z + (s[1] - .5) * R]; }); };
  function puff(c, e, R1 = 9, col = '#d8c090') { dust.visible = e < 1; dust.material.color.set(col); dust.material.opacity = .55 * (1 - e); updParticles(dust, s => { const a = s[0] * 6.283, r = mix(1, R1, eOut(e)) * (.6 + s[1] * .5); return [c.x + Math.cos(a) * r, c.y + .3 + s[2] * 3 * eOut(e), c.z + Math.sin(a) * r]; }); }
  function badge(a, txt = 'THE END') { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4)); hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .83); hg.scale(z * s, z * s); hg.rotate(-.04); hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-290, -66, 580, 132, 30); hg.fill(); hg.stroke(); hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText(txt, 0, 6); hg.restore(); hg.textAlign = 'left'; }; }
  function tag(str, a, y = .13, col = '#ffffff') { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W / 2, H * y); hg.scale(z * s, z * s); hg.rotate(-.05); hg.font = 'bold 120px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = 24; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  // foam caps + beards for townspeople (parented by position)
  const hats = crowd.slice(0, 8).map((c, i) => { const g = new THREE.Group(); const r = rng(i + 60); for (let k = 0; k < 6; k++) { const s = .5 + r() * .5; g.add(RB(s, s * .85, s, foamMesh.material, (r() - .5) * 1.3, 1.75 + r() * .7, (r() - .5) * 1.1, s * .25)); } if (i % 2 === 0) for (let k = 0; k < 5; k++) { const s = .4 + r() * .25; g.add(RB(s, s, s * .7, foamMesh.material, (k - 2) * .3, .12 - (2 - Math.abs(k - 2)) * .18, .82, s * .25)); } c.userData.head.add(g); return g; });


  // =================== PART 2 PROPS ===================
  // Gerald's tiny shower cap
  const gHat = new THREE.Group(); gHat.position.set(0, 2.12, .02); cB.add(gHat); gHat.add(RB(1.72, .22, 1.1, frill, 0, 0, 0, .1)); gHat.add(RB(1.5, .62, .95, capM, 0, .36, 0, .26)); gHat.add(RB(.26, .2, .26, frill, 0, .74, 0, .08));
  // town shower caps
  const caps = crowd.map(c => { const g = new THREE.Group(); g.add(RB(2.05, .28, 2.05, frill, 0, 1.12, -.02, .12)); g.add(RB(1.85, .85, 1.85, capM, 0, 1.55, -.02, .4)); c.userData.head.add(g); return g; });
  // giant soap bar
  const soap = reg(new THREE.Group()); { const sc = canvas(256, 128), g = sc.getContext('2d'); g.fillStyle = '#ff9fc4'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#e8709f'; g.lineWidth = 8; g.beginPath(); g.roundRect(20, 18, 216, 92, 30); g.stroke(); g.fillStyle = '#e8709f'; g.font = 'bold 62px Pop'; g.textAlign = 'center'; g.fillText('SOAP', 128, 86);
    const sm2 = mat('#ff8fba', { roughness: .85 }); soap.add(RB(13, 4, 8.5, sm2, 0, 0, 0, 1.5)); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.6), new THREE.MeshStandardMaterial({ map: T(sc), roughness: .85 })); p.position.set(0, 0, s * 4.27); p.rotation.y = s < 0 ? PI : 0; soap.add(p); } soap.rotation.order = 'YXZ'; }
  const soapAt = (x, y, z, ry, rx = 0, rz = 0) => { soap.visible = true; soap.position.set(x, y, z); soap.rotation.set(rx, ry, rz); };
  // giant striped socks (opening at the top, y 0..10)
  const sockA = mat('#f25a4a', { roughness: 1 }), sockB = mat('#fff3df', { roughness: 1 }), sockC = mat('#3fae9a', { roughness: 1 });
  const mkSock = () => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) g.add(RB(3.1, 1.45, 3.1, i % 2 ? sockB : sockA, 0, 3 + i * 1.35, 0, .4)); g.add(RB(3.4, 1.3, 3.4, sockC, 0, 10.9, 0, .4)); g.add(RB(3.1, 2.6, 3.2, sockA, 0, 1.4, .1, .7)); g.add(RB(3.1, 2.4, 3.2, sockB, 0, 1.3, 2.2, .6)); g.add(RB(3.0, 2.2, 2.4, sockC, 0, 1.2, 4.3, .9)); return g; };
  const sock1 = reg(mkSock()), sock2 = reg(mkSock());
  // plug on a ball chain
  const plug = reg(new THREE.Group(), bath); { const rb = mat('#2a2630', { roughness: .5 }); const a = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 7, 5, 28), rb); plug.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 1.6, 28), rb); b.position.y = 3; plug.add(b); for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), chromeB); s.position.y = 5 + i * 2; plug.add(s); } }
  // bulge running through the tap
  const bulge = reg(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), chromeB), bath);
  // small gift ducks
  const minis = Array.from({ length: 16 }, () => { const d = duck.clone(); d.visible = false; return reg(d); });
  // tear drops
  const tears = Array.from({ length: 6 }, () => reg(new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 10), new THREE.MeshStandardMaterial({ color: '#8fe2ff', emissive: '#3a9ad0', emissiveIntensity: .5, roughness: .1 })), bath));
  function weep(t, k = 1) { bub.updateMatrixWorld(true); tears.forEach((o, i) => { const l = (t * .55 * k + i * .37) % 1, s = i % 2 ? 1 : -1; const p = bH.localToWorld(V(s * (9.5 + l), 17 - 26 * l * l, 20 + l * 2)); o.visible = true; o.position.copy(p); o.scale.set(.8, 1.2 * clamp(l * 6), .8); }); }
  const ring = reg(new THREE.Group()); for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(1.75, .55, 10, 6, PI / 6 + .02), i % 2 ? sockB : sockA); s.rotation.z = i * PI / 6; ring.add(s); } ring.rotation.x = PI / 2;
  const toys = [[30, 20, .6], [14, -20, 2.2], [46, -18, -1], [4, 24, 1.4]];
  const toyBoats = (t, s = 1.3) => toys.forEach(([x, z, r], i) => putBoat(boats[i], x, .3 + Math.sin(t * 2 + i) * .3, z, r + t * .1, Math.sin(t * 2 + i) * .07, 0, s));
  const pushPose = (c, t, i, e) => { poseAvatar(c, { expr: e, walk: t * 8 + i * 1.7, walkAmp: .55, bob: Math.abs(Math.sin(t * 8 + i)) * .1 }); c.userData.armL.rotation.set(-1.5, 0, .1); c.userData.armR.rotation.set(-1.5, 0, -.1); };
  const whirl = (t, depth, level) => { const u = tubW.userData.u; u.vc.value.set(WC.x, WC.y); u.vDepth.value = depth; u.vS.value = 11; u.level.value = level; u.t.value = t * 1.5; u.foamK.value = .2; };
  const WC = new THREE.Vector2(24, 0);

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 2.7, 'IN THIS TOWN, THE SEA *DISAPPEARS* EVERY NIGHT.'], [2.75, 4.65, 'BECAUSE THIS GUY TAKES A *BATH* IN IT.'], [4.7, 6.15, 'HE THOUGHT WE WERE *TOYS*.'], [6.2, 7.6, 'GERALD GOT A *HAT*.'], [7.65, 9.15, 'GRANDPA CAUGHT A *SOCK*.'],
    [9.2, 10.7, 'BUT THE *SUN* WAS COMING UP...'], [10.75, 12.45, 'AND OUR TOWN HAD *NO SEA*.'], [12.5, 14.35, 'I SAID: PLEASE, PULL THE *PLUG*!'], [14.4, 16.85, '"NOT WITHOUT... *DUCKY*."'],
    [16.9, 18.35, 'HE POINTED AT THE *WALL*.'], [18.4, 19.15, '*WAIT*...'], [19.2, 20.65, 'I *KNOW* THAT DUCK!'], [20.7, 22.45, 'HE WASN\'T JUST TAKING A *BATH*.'], [22.5, 24.55, 'EVERY NIGHT, HE WAS *LOOKING* FOR HER.'],
    [24.6, 26.05, 'SO I MADE A *PROMISE*.'], [26.1, 27.65, 'AND HE PULLED THE *PLUG*.'], [27.7, 29.75, 'THE NEXT NIGHT, THE *WHOLE TOWN* PUSHED.'], [29.8, 31.25, 'BUT DUCKY GOT *STUCK*.'],
    [31.3, 32.85, 'THEN *GERALD* LOOKED AT ME...'], [32.9, 34.15, 'AND SAID *YES*.'], [34.2, 35.45, 'ONE TINY *PINCH*.'], [35.5, 37.35, 'ONE VERY BIG... *SQUEAK!*'], [37.5, 39.35, 'FAR, FAR AWAY, THE *TAP* WENT...'],
    [39.4, 40.35, '*POP.*'], [40.4, 42.3, '"*DUCKY!*"'], [42.4, 44.45, 'THE SEA *STILL* DISAPPEARS EVERY NIGHT.'], [44.5, 46.25, 'BUT NOW, EVERYBODY KNOWS *WHY*.'],
    [46.3, 48.35, 'AND EVERY MORNING, IT BRINGS *PRESENTS*.'], [48.4, 50.15, 'GRANDPA GOT THE *OTHER SOCK*.'], [50.2, 53, 'AND GERALD STILL *HATES* THE HAT.'],
  ];
  const DURATION = 53;
  const SEGMENTS = [0, 2.7, 4.7, 7.6, 10.7, 14.4, 16.9, 20.7, 24.6, 27.7, 31.3, 34.2, 37.4, 40.4, 44.5, 48.4, 53].map(x => Math.round(x * 30) / 30);

  function frame(t) {
    for (const o of mine) o.visible = false;
    for (const h of hats) h.visible = false; for (const h of caps) h.visible = false; gHat.visible = t > 6.2; dust.material.color.set('#a58f78'); dust.material.opacity = .4;
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .5; mode = 'night'; sky.position.set(0, 0, 0); moonAt = V(60, 190, -900); moonS = 78; gold.intensity = 0; fx.intensity = 0; fx.color.set('#ffffff'); bubM.uniforms.k.value = 1; dawnWin.material.opacity = t > 9.2 && t < 27 ? 1 : 0; duck.scale.setScalar(1); bub.scale.setScalar(1);
    if (t < 2.7) { // A1: frame 0 — tiny us on his palm, his giant eyes right behind us
      const k = eIO(lin(0, 2.6, t)), hy = 16.5 + Math.sin(t * 2.2) * .5; bathOn(t); setBub({ expr: t > 1.5 && t < 1.66 ? 'joy' : 'wow', look: [.1, .05], hp: .06, hr: Math.sin(t * 1.6) * .05, y: 2 });
      setPaw(0, V(9, hy, 5), V(.12, 1, 0), V(.12, .1, -1), .95); const top = hy + 5.5;
      heroAt(9.4, top, 2.2, PI / 2 + .1, { expr: 'shock', armsOut: .35 + Math.sin(t * 24) * .03, yaw: Math.sin(t * 2.4) * .25, bob: Math.sin(t * 26) * .02 }, { blob: true }); setCrab({ pos: V(12.4, top, 5.4), ry: PI / 2, s: 1.2, lid: 0, mouth: 'shock', look: [Math.sin(t * 5) * .8, .2], claws: 'up', clawJ: Math.sin(t * 22), eyeS: 1.1, blob: true });
      setBubbles(t, V(0, 5, 0), V(26, 0, 22), 60, .5, 2.2, 60); bathFoam(t, { pile: 4 }); cam(lerpV(V(33, 33, 2), V(36.5, 34, 2.3), k), lerpV(V(0, 23.5, 1.2), V(0, 20.5, 1.4), k), 56); keyFrom(-6, 10, 10, 1.6, '#fff2d8'); rim(V(-120, 100, -60), V(0, 30, 0), 1.6, '#ffffff'); shk = .04;
    } else if (t < 4.7) { // A2: this guy takes a bath in it — wide
      const lt = t - 2.7, k = eIO(lin(0, 1.9, lt)); bathOn(t); const sp = Math.abs(Math.sin(t * 6)); setBub({ expr: 'joy', hr: Math.sin(t * 6) * .09, y: 2 }); setPaw(0, V(-14, 20 + sp * 16, 30), V(.6, -.8, 0), V(.5, .8, 0), .1); setPaw(1, V(-14, 20 + (1 - sp) * 16, -30), V(.6, -.8, 0), V(.5, .8, 0), .1); toyBoats(t * 1.6);
      bathFoam(t, { pile: 5 + sp * 3 }); setBubbles(t, V(0, 0, 0), V(60, 0, 34), 90, .8, 3.6, 130, 2.4); cam(lerpV(V(78, 50, 34), V(108, 78, 44), k), V(-18, 17, 0), 54); keyFrom(-6, 24, 14, 1.5, '#fff2d8'); rim(V(-120, 100, -60), V(-38, 30, 0), 1.4, '#ffffff'); shk = .12;
    } else if (t < 6.2) { // B1: toys — she surfs a soap bar
      const lt = t - 4.7; bathOn(t); const a = -.5 + lt * .75, x = 6 + lt * 9, z = 11 - lt * 10, y = 1.6 + Math.sin(t * 9) * .45; setBub({ expr: 'joy', hp: .18, hr: Math.sin(t * 6) * .08, x: -46 }); soapAt(x, y, z, PI / 2 - .5, Math.sin(t * 9) * .07, Math.sin(t * 7) * .09);
      heroAt(x, y + 1.9, z, PI / 2 - .15, { expr: lt > .55 ? 'laugh' : 'shock', armsOut: .95 + Math.sin(t * 16) * .12, bob: -.1, roll: Math.sin(t * 8) * .14 }); crabOnHead({ lid: 0, mouth: 'shock', claws: 'up', clawJ: Math.sin(t * 24) }); setPaw(1, V(x - 15, 1.2, z - 3), V(1, -.1, 0), V(.25, 1, 0), .8);
      setFoam(330, s => { const l = s[0] * 22; return [x - 3 - l * .9, .3 + s[2] * 2 * (1 - l / 24), z + (s[1] - .5) * (9 + l), .8 + s[4] * 2.4]; }, t); setBubbles(t, V(x, 0, z), V(18, 0, 14), 26, .3, 1.5, 60, 2);
      cam(V(x + 23, 13.5, z + 8), V(x - 8, 5.4, z - 2.2), 56); keyFrom(6, 8, 8, 1.6, '#fff2d8'); rim(V(-120, 60, -60), V(x, 8, z), 1.8, '#ffffff');
    } else if (t < 7.65) { // B2: Gerald got a hat
      const lt = t - 6.2, D = .42, dr = eBack(lin(.12, D, lt)); bathOn(t); const P = V(24, 3.4, 0); soapAt(24, 1.4, 0, PI / 2); gHat.visible = true; gHat.position.y = 2.12 + (1 - clamp(dr)) * 7; const sq = lt > D && lt < D + .2 ? Math.sin((lt - D) / .2 * PI) * .18 : 0;
      setBub({ expr: 'joy', x: -46 }); setCrab({ pos: P, ry: PI / 2, s: 2.1 * (1 - sq * .4), lid: lt < D ? .1 : .72, angry: lt > .75 ? 1 : 0, mouth: lt < D ? 'flat' : 'frown', look: lt < D ? [0, 1] : [0, 0], claws: lt > .9 ? 'cross' : 'down' }); crab.scale.y *= 1 - sq;
      bathFoam(t, { bx: -46, clear: { x: 34, z: 20, r: 30 } }); setBubbles(t, V(14, 0, 0), V(8, 0, 12), 20, .3, 1.2, 40); cam(V(P.x + 13.4 - lt * .5, P.y + 4.4, 2.2), V(P.x, P.y + 1.6, 0), 44); keyFrom(4, 5, 6, 1.6, '#fff2d8'); rim(V(-60, 40, -40), P, 2, '#ffffff');
    } else if (t < 9.2) { // B3: Grandpa caught a sock
      const lt = t - 7.65; bathOn(t); const bx = 14, bz = 2, y = .4 + Math.sin(t * 5) * .4, up = eBack(lin(.1, .6, lt)); setBub({ expr: lt > .6 ? 'wow' : 'smile', look: [.1, .5], hp: .1, x: -46 }); bathFoam(t, { bx: -46, pile: 3, clear: { x: 12, z: 6, r: 22 } });
      putBoat(gBoat, bx, y, bz, PI / 2 - .5, Math.sin(t * 5) * .05, Math.sin(t * 4) * .07, 1.9); gpAt(bx - 1.2, y + .2, bz, PI / 2 - .5, { expr: lt > .8 ? 'smile' : 'neutral', sit: 1, yaw: .15 }, { s: 2.1, rod: true, two: true, foam: true, pitch: 0 }); gp.updateMatrixWorld(true);
      const tip = rod.localToWorld(V(0, 2.1, 5.9)); sock1.visible = true; sock1.scale.setScalar(.72); sock1.position.set(tip.x, tip.y - 9.5 + (up - 1) * 12, tip.z); sock1.rotation.set(0, PI / 2 + Math.sin(t * 5) * .25, Math.sin(t * 6) * .12);
      drops.visible = true; for (let i = 0; i < 12; i++) { const s = fSeed[i], l = (t * 1.6 + s[0]) % 1; _m.makeTranslation(tip.x + (s[1] - .5) * 2, tip.y - 9 - 9 * l * l, tip.z + (s[2] - .5) * 3); drops.setMatrixAt(i, _m); } drops.instanceMatrix.needsUpdate = true;
      setBubbles(t, V(10, 0, 0), V(16, 0, 14), 26, .4, 1.4, 40, 2); cam(V(bx + 27, 15, bz + 14 - lt * .6), V(bx + 2, 9.5, bz + 1.5), 52); keyFrom(6, 8, 8, 1.5, '#fff2d8'); rim(V(-120, 60, -60), V(bx, 8, bz), 1.8, '#ffffff');
    } else if (t < 10.75) { // C1: the sun is coming up in the bathroom window
      const lt = t - 9.2, k = sm(.1, 1.1, lt); bathOn(t); dawnWin.material.opacity = k; setBub({ y: 2, expr: 'hum', z: 8, hy: lt > .8 ? .25 : 0, hr: Math.sin(t * 4) * .06 }); bathFoam(t, { pile: 4 }); setBubbles(t, V(-30, 20, 10), V(30, 0, 30), 110, .8, 3, 60);
      cam(V(38 + lt * 3, 60, 20), V(-110, 92, 28), 46); keyFrom(-10, 6, -10, mix(1.1, 1.7, k), k > .5 ? '#ffd9a8' : '#fff2d8'); rim(V(-140, 128, 34), V(-38, 50, 0), mix(1, 4.5, k), '#ffb870');
    } else if (t < 12.5) { // C2: and our town had no sea
      const lt = t - 10.75; mode = 'dawn'; bayOn(t, { seabed: true, lh: false }); [[-6.5, -57, .9, .24], [6, -54, -.8, -.28], [12, -40, 1.4, .2], [-11, -38, 2.4, -.18]].forEach(([x, z, ry, rz], i) => putBoat(boats[i], x, SB + .6, z, ry, 0, rz, 1.25));
      [[0, 0, -46], [1, -2.6, -44.6], [2, 2.7, -45], [3, -4.6, -42.4], [4, 4.9, -42.8], [5, 1.2, -42]].forEach(([i, x, z]) => { place(crowd[i], x, 0, z, PI); poseAvatar(crowd[i], { expr: i % 3 === 2 ? 'worried' : 'shock', pitch: .4, armsOut: i === 0 ? .9 : .25, yaw: i ? Math.sin(t * 2 + i) * .3 : 0 }); });
      ring.visible = true; ring.position.set(0, 1.75, -46); cam(V(-2.6 - lt * .5, SB + 4.0, -74 + lt * .9), V(0, -3.4, -44), 58); keyFrom(-5, 6, -2, 1.8, '#fff0dc'); rim(V(60, 30, 40), V(0, -6, -40), 2.2, '#ffc890'); puff(V(0, SB, -56), .4, 24); dust.material.opacity = .12;
    } else if (t < 14.4) { // C3: please, pull the plug!
      const lt = t - 12.5; bathOn(t); const x = 24, y = 1.8 + Math.sin(t * 3) * .3; soapAt(x, y, 0, .1, 0, Math.sin(t * 3) * .04); heroAt(x - .8, y + 1.9, 1.4, -PI / 2 + .12, { expr: lt > .75 ? 'shout' : 'worried', pitch: -.32, bob: lt > .75 ? Math.abs(Math.sin(t * 9)) * .12 : 0 }, { arms: lt > .75 ? [[-2.5, 0, -.5], [-2.5, 0, .5]] : [[-1.3, 0, .55], [-1.3, 0, -.55]] }); setCrab({ pos: V(x - .4, y + 2, -2.6), ry: -PI / 2 + .15, s: 1.3, lid: .5, angry: .6, mouth: 'frown', claws: 'cross', look: [0, .7] });
      setFoam(200, s => { const a = s[0] * 6.283, r = 9 + s[1] * 22; return [x + Math.cos(a) * r, .3, Math.max(-33, Math.min(33, Math.sin(a) * r)), .8 + s[4] * 2.6]; }, t); setBubbles(t, V(x + 16, 0, 0), V(14, 0, 26), 46, .4, 1.8, 60);
      cam(V(x - 15.5 + lt * .5, y + 9.2, 5), V(x + 2, y + 5, -.7), 50); keyFrom(-6, 8, 6, 1.5, '#ffe6c8'); rim(V(120, 60, -60), V(x, 6, 0), 1.6, '#ffffff');
    } else if (t < 16.9) { // C4: "Not without... DUCKY."
      const lt = t - 14.4, sad = lt > .62, w = lt < 1.75 && lt > .1 ? Math.abs(Math.sin(t * 8)) : 0; bathOn(t); setBub({ y: 2, expr: sad ? 'sad' : 'smile', look: sad ? [0, .3 + .2 * Math.sin(t * 1.5)] : [0, .5], hp: .06 + w * .05, hr: sad ? .09 * sm(.6, 1.1, lt) : 0 }); if (sad && lt > 1.2) weep(t - 15.6); setPaw(0, V(-12, 16, 13), V(-.4, .2, -1), V(.1, 1, 0), .5); setPaw(1, V(-12, 16, -13), V(-.4, .2, 1), V(.1, 1, 0), .5);
      bathFoam(t, { pile: 3 }); setBubbles(t, V(-10, 0, 0), V(30, 0, 30), 80, .6, 2.2, 40); cam(V(50 - lt * 2.6, 34, 13), V(-38, 22.5, 0), 48); keyFrom(-6, 12, 10, 1.5, '#ffe6c8'); rim(V(-120, 100, 40), V(-38, 30, 0), 2, '#ffd0a0');
    } else if (t < 18.4) { // D1: he pointed at the wall
      const lt = t - 16.9, k = eBack(lin(.05, .5, lt)); bathOn(t); setPaw(1, V(mix(-40, -29, k), mix(4, 19, k) + Math.sin(t * 9) * .5, mix(-40, -60, k)), V(-.1, -.8, -.5), V(.2, .6, -.8), 1.35, V(-50, -6, -16), true); setFoam(160, s => [-60 + s[0] * 80, .5 + s[3], -30 - s[1] * 5, 2 + s[4] * 3], t); setBubbles(t, V(-20, 0, -40), V(40, 0, 20), 80, .6, 2.4, 40);
      cam(lerpV(V(-4, 45, 36), V(-12, 47, 8), eIO(lin(.3, 1.45, lt))), V(-21, 35, -118), 46); keyFrom(6, 10, 8, 1.5, '#ffe6c8'); rim(V(-120, 100, 40), V(-20, 40, -110), 1.4, '#ffd0a0');
    } else if (t < 19.2) { // D2: wait...
      const lt = t - 18.4; bathOn(t); const x = 24, y = 1.8; soapAt(x, y, 0, .1); heroAt(x, y + 1.9, .8, -PI / 2 + .1, { expr: 'shock', pitch: -.08, bob: lt < .2 ? Math.sin(lt / .2 * PI) * .25 : 0 }); crabOnHead({ lid: 0, mouth: 'shock', look: [0, .2], claws: 'up', eyeS: 1.12 }); setBubbles(t, V(x + 12, 0, 0), V(8, 0, 20), 34, .4, 1.6, 40);
      cam(V(x - 9.8 + lt * 2.4, y + 7.6, 2.2), V(x, y + 6.6, .6), 46); keyFrom(-5, 6, 5, 1.6, '#ffe6c8'); rim(V(120, 60, -60), V(x, 6, 0), 1.8, '#ffffff'); shk = .06;
    } else if (t < 20.7) { // D3: I know that duck! — she is sitting in our empty bay
      const lt = t - 19.2; mode = 'dawn'; bayOn(t, { seabed: true, lh: false }); duck.visible = true; const sq = lt < .5 ? Math.sin(lt / .5 * PI * 2) * .1 * (1 - lt * 2) : 0; duck.position.set(4, SB + .3, -72); duck.rotation.set(0, PI + .22, -.05); duck.scale.set(1 + sq, 1 - sq, 1 + sq); [[0, -3, -46.2], [3, -5.2, -44.2]].forEach(([i, x, z]) => { place(crowd[i], x, 0, z, PI); poseAvatar(crowd[i], { expr: 'neutral', armsOut: .1, yaw: -.5 }); }); gpAt(0, 0, -46, PI, { expr: 'neutral' }, {}); gp.visible = false;
      cam(lerpV(V(-12, SB + 7, -136), V(-9, SB + 8, -122), eOut(lin(0, 1.4, lt))), V(3, SB + 11, -72), 50); keyFrom(-5, 8, -2, 1.7, '#fff0dc'); rim(V(60, 40, 40), V(9, 0, -60), 2.2, '#ffc890');
    } else if (t < 22.5) { // D4: he wasn't just taking a bath — he lifts a boat and looks underneath
      const lt = t - 20.7, k = eIO(lin(.1, .75, lt)); bathOn(t); dawnWin.material.opacity = 0; const bx = -2, by = mix(1, 13, k); toyBoats(t); putBoat(boats[0], bx, by, 11, PI / 2, 0, mix(0, .55, k), 2.0); setPaw(0, V(bx - 1, by + 2.5, 22), V(0, -.2, -1), V(.2, 1, 0), .5); setPaw(1, V(-12, 8, -26), V(.2, -1, 0), V(1, .1, 0), .3);
      setBub({ y: 2, expr: lt > 1.15 ? 'sad' : 'smile', look: [-.45, lt > 1.15 ? .6 : .35], hp: .16, hy: -.14, hr: lt > .7 && lt < 1.15 ? -.18 : 0 }); bathFoam(t, { pile: 3 }); setBubbles(t, V(0, 0, 0), V(40, 0, 30), 60, .6, 2.2, 40); cam(V(58, 32, 20), V(-30, 21, 3), 50); keyFrom(-6, 14, 12, 1.3, '#dfe6ff'); rim(V(-120, 100, 34), V(-38, 30, 0), 2.2, '#a8c0ff');
    } else if (t < 24.6) { // D5: every night he was looking for her — small and alone in the big bath
      const lt = t - 22.5, k = eIO(lin(0, 2.1, lt)); bathOn(t); dawnWin.material.opacity = 0; mode = 'bathNight'; setBub({ y: -2, expr: 'sad', look: [.25, -.1 + .6 * sm(.9, 1.4, lt)], hp: mix(-.1, .2, sm(.9, 1.5, lt)), hy: .2, x: -44 }); weep(t - 22.5, .9); setPaw(0, V(-18, 8, 10), V(-1, .1, -.3), V(.1, 1, -.2), .6); setPaw(1, V(-18, 8, -10), V(-1, .1, .3), V(.1, 1, .2), .6); toys.forEach(([x, z, r], i) => putBoat(boats[i], x, .3, z, r, 0, 0, 1.2)); bathFoam(t, { bx: -44, pile: 1, n: 420 });
      cam(lerpV(V(38, 34, 14), V(60, 50, 24), k), V(-42, 25, -4), 54); keyFrom(-8, 16, 4, .9, '#b8c8ff'); rim(V(-140, 128, 34), V(-38, 30, 0), 3.2, '#9fb8ff'); fx.color.set('#ffdca0'); fx.position.set(14, 40, 14); fx.intensity = 120; 
    } else if (t < 26.1) { // E1: the promise — tiny hand, giant finger
      const lt = t - 24.6, k = eBack(lin(.1, .55, lt)), sh = lt > .6 ? Math.sin(t * 13) * .35 * (1 - lin(1.1, 1.4, lt)) : 0; bathOn(t); const x = 24, y = 1.8; soapAt(x + 1.5, y, 0, .1); setBub({ y: 2, expr: 'sad', look: [0, .5] });
      heroAt(x, y + 1.9, .6, -PI / 2 + .95, { expr: lt > .5 ? 'happy' : 'smile', pitch: -.12 }, { arms: [[-.55, 0, -1.45 + sh * .25], [0, 0, .12]] }); setCrab({ pos: V(x + 3.4, y + 2, 1.2), ry: -PI / 2 + .8, s: 1.2, lid: .6, mouth: 'flat', claws: 'down', look: [-.4, .2] });
      setPaw(0, V(mix(-3, 6.9, k), y + 5.1 + sh, -1.2), V(-.1, -.15, 1), V(1, .04, .06), 1.75, V(-34, 16, 16), true); setBubbles(t, V(x, 0, -14), V(20, 0, 8), 30, .4, 1.6, 50); setFoam(160, s => [x - 26 + s[0] * 50, .3, -8 - s[1] * 22, .8 + s[4] * 2.6], t);
      cam(V(x - 4.6 + lt * .4, y + 9, 26), V(x - 3.4, y + 2.2, 0), 50); keyFrom(-4, 8, 8, 1.6, '#ffe6c8'); rim(V(-60, 60, -60), V(x, 6, 0), 2.0, '#ffd0a0');
    } else if (t < 27.7) { // E2: he pulled the plug
      const lt = t - 26.1, k = eOut(lin(.1, .5, lt)), d = eIO(lin(.2, 1.1, lt)); bathOn(t); whirl(t, 26 * d, -3 * d); const py = mix(-16, 26, k); plug.visible = true; plug.position.set(-4, py, 22); plug.rotation.set(Math.sin(t * 6) * .12, 0, .1); setBub({ y: 2 - 3 * d, x: -44, expr: lt > .6 ? 'joy' : 'smile', look: [.2, .3] }); setPaw(0, V(-6, py + 34, 25), V(0, -.2, -1), V(.2, 1, 0), 1.0);
      boats.forEach((b, i) => { const a = i * 1.7 - t * 2.6, R = 21 - d * 5; putBoat(b, WC.x + Math.cos(a) * R, -26 * d / (1 + Math.pow(R / 11, 2.2)) - 3 * d, WC.y + Math.sin(a) * R, -a + PI, 0, -.4 * d, 1.1); });
      { const a = .2 - t * 2.6 + 70, R = 15 - d * 3, sy = -26 * d / (1 + Math.pow(R / 11, 2.2)) - 3 * d; soapAt(WC.x + Math.cos(a) * R, sy + 1.6, Math.sin(a) * R, -a, 0, -.3 * d); heroAt(soap.position.x, sy + 3.4, soap.position.z, PI / 2, { expr: 'laugh', armsUp: .95, sit: 1 }); crabOnHead({ lid: 0, mouth: 'shock', claws: 'up', clawJ: Math.sin(t * 30) });
        const a2 = a + 2.6, R2 = 17 - d * 3; const gy = -26 * d / (1 + Math.pow(R2 / 11, 2.2)) - 3 * d; putBoat(gBoat, WC.x + Math.cos(a2) * R2, gy, Math.sin(a2) * R2, -a2 + PI, 0, -.3 * d, 1.5); gpAt(gBoat.position.x, gy + .8, gBoat.position.z, PI / 2, { expr: 'smile', wave: t * 12, sit: 1 }, { s: 1.7 }); }
      setFoam(340, s => { const a = s[0] * 6.283 - t * (1.2 + s[2]), R = 22 + s[1] * 26; return [WC.x + Math.cos(a) * R, -3 * d - 26 * d / (1 + Math.pow(R / 11, 2.2)), Math.max(-34, Math.min(34, Math.sin(a) * R)), 1 + s[4] * 3]; }, t);
      cam(lerpV(V(84, 58, 34), V(80, 66, 30), lt), V(6, 3, 2), 58); keyFrom(-6, 22, 14, 1.5, '#ffe6c8'); rim(V(-120, 100, 34), V(0, 10, 0), 1.8, '#ffd0a0'); shk = .12;
    } else if (t < 29.8) { // F1: the next night, the whole town pushed
      const lt = t - 27.7; bayOn(t, { seabed: true, lh: false }); const z = -146 - lt * 3.4, wb = Math.sin(t * 8); moonAt = V(130, 190, 800); moonS = 90; duck.visible = true; duck.position.set(0, SB + .6 + Math.abs(wb) * .5, z); duck.rotation.set(wb * .025, PI, wb * .04);
      const P = [[-13.6, 2], [-13.9, 7], [-13.2, -3.5], [-9, 17.5], [-5, 18.6], [-1, 18.4], [-11.6, 14]]; P.forEach(([x, dz], i) => { const c = crowd[i]; place(c, x, SB, z + dz, i > 2 ? PI : PI - .9); c.scale.multiplyScalar(1.25); pushPose(c, t, i, ['brace', 'shout', 'determined'][i % 3]); if (i < 3) c.rotation.y = PI / 2 + .5 + PI / 6; });
      place(hero, -8.5, SB, z - 15, PI); poseAvatar(hero, { expr: 'shout', walk: t * 8, walkAmp: .7, wave: 0 }); hero.scale.setScalar(1.25); hero.rotation.y = PI + .15; hero.userData.armR.rotation.set(-2.9, 0, .2); lant.visible = true; heroBlob.visible = true; crabOnHead({ dry: 0, lid: .6, angry: .7, mouth: 'frown', claws: 'cross', s: 1.0 }); lampLight(lantPos(), 60, 60); fx.color.set('#ffc27a'); fx.position.set(-18, SB + 12, z + 6); fx.intensity = 160;
      dust.visible = true; dust.material.color.set('#d8c090'); dust.material.opacity = .3; updParticles(dust, (s, i) => { if (i > 220) return [0, -900, 0]; const l = (t * .9 + s[3]) % 1; return [-14 + s[0] * 28, SB + .4 + l * 4 * s[2], z + 14 + l * 12 * s[1]]; });
      cam(V(-44, SB + 11, z - 46), V(-3.5, SB + 6.5, z - 3.5), 55); keyFrom(-3, 7, 4, 1.5, '#ffe2c0'); rim(V(60, 70, -60), V(0, SB + 12, z), 2.8, '#8fc8ff'); shk = .06;
    } else if (t < 31.3) { // F2: but Ducky got stuck
      const lt = t - 29.8, dr = lin(0, .28, lt), j = lt > .5 ? Math.abs(Math.sin(t * 9)) : 0; stuck(t, mix(8, 0, eIn(dr)), lt > .28 ? Math.sin((lt - .28) * 26) * .07 * Math.exp(-(lt - .28) * 4) + (j < .25 && lt > .5 ? .035 : 0) : 0);
      const top = SB + STK + 25.4; heroAt(-2.4, top + j * 3, HO.z + 10.6, 0, { expr: j > .4 ? 'shout' : 'brace', armsUp: j * .9, bob: 0 }); crabOnHead({ lid: 0, mouth: 'shock', claws: 'up', look: [0, -.5] }); townRound(t, 'push');
      cam(V(6 - lt, SB + 12, HO.z + 66 - lt * 2), V(0, SB + 7.5, HO.z), 48); keyFrom(-5, 10, 6, 1.4, '#ffe2c0'); rim(V(40, 80, -300), V(0, SB + 12, HO.z), 2.8, '#8fc8ff'); shk = lt > .28 && lt < .5 ? .4 : 0; puff(V(0, SB, HO.z), lin(.28, 1.1, lt), 24);
    } else if (t < 34.2) { // F3/F4: Gerald looked at me... and said YES
      const b = t >= 32.9, lt = b ? t - 32.9 : t - 31.3; bayOn(t, { seabed: true, lh: false }); const P = V(0, SB, HO.z + 34); moonAt = V(-60, 240, -900); duck.visible = true; duck.position.set(-9, SB + STK, HO.z - 4); duck.rotation.set(0, 0, 0); duck.scale.set(.95, 1, .9);
      const a = b ? 1 : sm(.75, 1.25, lt); setCrab({ pos: P, ry: mix(-.5, 0, a), s: b ? 1.75 + .25 * eBack(lin(0, .25, lt)) : 1.75, lid: b ? .28 : mix(.75, .5, a), angry: b ? .9 : 0, mouth: b ? 'smug' : 'flat', look: b ? [0, 0] : [mix(-.9, 0, a), 0], claws: b ? 'up' : 'down', clawJ: b ? Math.sin(t * 12) : 0, pinch: b ? .55 * Math.abs(Math.sin(t * 11)) : 0, blob: true, bob: b ? Math.abs(Math.sin(lin(0, .3, lt) * PI)) * .8 : 0 });
      if (b) extra = tag('YES.', lin(.05, .3, lt), .13, '#7dff8a'); cam(V(P.x + .6, P.y + 3.6, P.z + (b ? 11.2 : 14 - lt * .9)), V(P.x, P.y + (b ? 1.5 : 1.3), P.z), b ? 44 : 42); keyFrom(-3, 4, 4, 1.5, '#ffe8cc'); rim(V(20, 24, -220), P, 3, '#8fd0ff'); lampLight(V(P.x + 4, SB + 6, P.z + 4), 12, 24);
    } else if (t < 35.5) { // F5: one tiny pinch
      const lt = t - 34.2, k = eIO(lin(.25, .75, lt)), sn = lt > .85; stuck(t, 0, sn ? .05 * Math.sin(t * 40) : 0, PI); const tz = HO.z + 17.6; setCrab({ pos: V(1.4, SB, tz + 3.7 - k * 2.1), ry: PI / 2 + .35, s: 1.9, lid: .45, angry: .8, mouth: 'smug', claws: 'up', clawJ: sn ? 0 : Math.sin(t * 10), pinch: sn ? .6 : 0, look: [.5, .3], bob: k * .5, blob: true });
      heroAt(-6.5, SB, tz + 5.5, PI / 2 + .35, { expr: 'shock', armsOut: .3 }, { blob: true }); if (sn) { sparks.visible = true; sparks.material.opacity = 1; updParticles(sparks, (s, i) => { if (i > 30) return [0, -900, 0]; const r = (lt - .85) * 14 * (.4 + s[1]); const a = s[0] * 6.283; return [3, SB + 6 + Math.sin(a) * r, tz - 1.2 + Math.cos(a) * r]; }); }
      cam(V(17.5 - lt * .6, SB + 6, tz + 3.4), V(0, SB + 2.5, tz + .7), 54); keyFrom(-4, 6, 6, 1.5, '#ffe2c0'); rim(V(-40, 60, -300), V(0, SB + 4, tz), 2.6, '#8fc8ff'); lampLight(V(4, SB + 8, tz + 6), 16, 30); shk = sn ? .08 : 0;
    } else if (t < 37.5) { // F6: SQUEAK — she squeezes through
      const lt = t - 35.5, S = .95, b = lt >= S; const k = lin(S, S + .3, lt); if (!b) { const p = lin(0, S, lt); stuck(t, 0, -.16 * p + Math.sin(t * 60) * .03 * p); townRound(t, 'look'); } else { if (k < 1) { stuck(t, -44 * eIn(k), 0); duck.scale.set(.62, 1.5, .62); } else { bayOn(t, { seabed: true, lh: false }); townRound(t, 'look'); } townRound(t, lt < S + .45 ? 'blown' : 'cheer', lin(S, S + .45, lt)); extra = tag('SQUEEEAK!', lin(S, S + .25, lt), .15, '#ffd83a'); puff(V(0, SB, HO.z), lin(S + .1, S + 1.0, lt), 34); }
      moonAt = V(-40, 230, -900); moonS = 110; const ju = lt > S + .45 ? Math.abs(Math.sin(t * 8)) * 1.2 : 0; heroAt(-6.5, SB + ju, HO.z + 19, b ? .35 : PI - .5, { expr: b ? 'laugh' : 'worried', armsUp: b ? .9 : 0, armsOut: b ? 0 : .3 }, { blob: true }); setCrab({ pos: V(6, SB, HO.z + 20), ry: .1, s: 1.8, lid: .55, angry: .4, mouth: 'smug', claws: b ? 'cross' : 'up', blob: true });
      cam(V(3, SB + 17, HO.z + 70 - lt), V(0, SB + 3.5, HO.z), 48); keyFrom(-5, 10, 6, 1.4, '#ffe2c0'); rim(V(40, 80, -300), V(0, SB + 12, HO.z), 2.8, '#8fc8ff'); shk = b && lt < S + .4 ? .5 : .05;
    } else if (t < 39.4) { // G1: far away, the tap went...
      const lt = t - 37.5, k = eIO(lin(.3, 1.8, lt)), no = lt > .75; bathOn(t); mode = 'bathNight'; setBub({ y: 0, expr: no ? 'wow' : 'sad', look: no ? [-.1, -.45] : [0, .7], hp: no ? -.1 : .2, hr: no ? .14 : 0, x: -40 }); bulge.visible = true; bulge.position.set(mix(142, 70, k), TPY, 0); const bs = 13.5 + Math.sin(t * 34) * .7; bulge.scale.set(bs * 1.25, bs, bs); tap.position.y = no ? Math.sin(t * 55) * .35 : 0; bathFoam(t, { bx: -40, pile: 2 }); setBubbles(t, V(0, 0, 0), V(50, 0, 30), 60, .6, 2.4, 50);
      cam(V(106 - lt * 4, 72, 52), V(21, 32, -8), 66); keyFrom(-6, 16, 10, 1.3, '#ffe9cc'); rim(V(-140, 128, 34), V(0, 30, 0), 2.6, '#a8c0ff'); shk = no ? .12 : 0; fx.color.set('#ffdca0'); fx.position.set(30, 70, 40); fx.intensity = 120;
    } else if (t < 40.4) { // G2: POP
      const lt = t - 39.4, k = lin(.02, .95, lt), e = eOut(lin(0, .3, lt)); bathOn(t); tap.position.y = 0; duck.visible = true; duck.position.set(mix(TPX - 4, -2, k), TPY - 12 + 34 * k - 46 * k * k, 0); duck.rotation.set(-.5 + k * 1.1, -PI / 2, Math.sin(lt * 9) * .12); duck.scale.set(mix(.45, 1, e), mix(.45, 1, e), mix(1.6, 1, e));
      setBubbles(t, V(30, 20, 0), V(26, 0, 22), 60, .6, 3, 130, 3); setFoam(220, s => { const a = s[0] * 6.283, r = (4 + s[1] * 26) * e; return [TPX - 4 - lt * 34 * s[2], TPY + Math.sin(a) * r - lt * lt * 30, Math.cos(a) * r, (1 + s[4] * 3) * (1 - lt * .6)]; }, t); sparks.visible = true; sparks.material.opacity = 1 - lt; updParticles(sparks, (s, i) => { if (i > 160) return [0, -900, 0]; const a = s[0] * 6.283, r = 60 * lt * (.3 + s[1]); return [TPX - 6 - lt * 50 * s[2], TPY + Math.sin(a) * r, Math.cos(a) * r]; });
      cam(V(-40, 40, 22), V(TPX - 11, TPY - 8, 0), 60); keyFrom(-6, 10, 8, 1.7, '#fff2d8'); rim(V(120, 100, -60), V(30, 40, 0), 2, '#ffffff'); flash = .7 * Math.exp(-lt * 9); shk = .4 * (1 - k);
    } else if (t < 42.4) { // G3: "DUCKY!"
      const lt = t - 40.4, sq = eBack(lin(0, .3, lt)), w = Math.sin(t * 7); bathOn(t); setBub({ y: 3 + Math.abs(w) * 1.5, x: -40, z: -7, expr: 'cryjoy', hr: -.16 + w * .05, hp: .02 }); duck.visible = true; const q = 1 - .1 * Math.abs(w); duck.position.set(mix(0, -10, sq), 11 + Math.abs(w) * 1.5, 17); duck.rotation.set(0, PI / 2 + .12, .14 + w * .04); duck.scale.set(.86 * q, .9 / q, .86);
      const dy = duck.position.y; setPaw(0, V(4, dy + 1.5, 20), V(-1, 0, 0), V(.05, .5, -1), .75, V(-30, 10, 34)); setPaw(1, V(3, dy + 1, 5), V(-1, 0, .1), V(.1, .7, 1), .75, V(-24, 12, -24)); bathFoam(t, { bx: -40, pile: 6 }); setBubbles(t, V(-10, 0, 4), V(44, 0, 34), 90, .8, 3.2, 130, 2.4);
      cam(V(72 - lt * 3, 37, 20), V(-30, 21, 2), 56); keyFrom(-6, 14, 12, 1.6, '#fff2d8'); rim(V(-120, 100, -60), V(-30, 30, 0), 2, '#ffe0b0'); flash = .35 * Math.exp(-lt * 8); 
    } else if (t < 44.5) { // H1: the sea still disappears — and the town waves goodbye
      const lt = t - 42.4, k = lin(0, 2.1, lt); bayOn(t); const dp = mix(30, 44, k), lv = mix(-1.5, -4, k); seaSet(t, lv, { depth: dp, vs: 21, amp: .7, foam: .25, glow: .03 }); boats.forEach((b, i) => putBoat(b, [-5.6, 5.8, 9, -9][i], -1 - k * 2, [-30, -24, -38, -20][i], i, 0, 0, .9));
      [[0, -3.6, -44.4], [1, 2.6, -44.8], [2, -4.9, -40.6], [3, 4.8, -41], [4, .3, -41.4], [5, -1.9, -38], [6, 3.0, -37.6]].forEach(([i, x, z]) => { place(crowd[i], x, 0, z, PI + Math.sin(t * 3 + i) * .12); caps[i].visible = true; poseAvatar(crowd[i], { expr: 'happy', wave: t * 10 + i, bob: Math.abs(Math.sin(t * 5 + i)) * .12 }); }); heroAt(-.5, 0, -45.6, PI + .1, { expr: 'happy', armsUp: .9 + Math.sin(t * 9) * .1 }); crabOnHead({ dry: PI, lid: .5, mouth: 'flat' });
      moonAt = V(120, 62, -900); cam(lerpV(V(-3, 19, -19), V(-2, 18, -22), k), V(1.5, -6, -84), 62); keyFrom(-3, 5, 6, 1.2, '#ffe0b8'); rim(V(20, 60, -200), V(0, 4, -42), 2.4, '#8fe0ff');
    } else if (t < 46.3) { // H2: everybody knows why — shower caps and towels
      const lt = t - 44.5; bayOn(t, { lh: false }); moonAt = V(-200, 220, -900); [[0, -3.5, -44.6], [1, 3.4, -44.8], [2, -5.2, -41], [3, 5.2, -41.2], [4, 1.8, -41], [5, -1.9, -40.6], [6, 3.6, -37.4], [7, -3.8, -37]].forEach(([i, x, z]) => { const h = Math.abs(Math.sin(t * 6 + i * 1.3)) * .35; place(crowd[i], x, h, z, PI - x * .04); caps[i].visible = true; poseAvatar(crowd[i], { expr: i % 3 ? 'laugh' : 'happy', wave: i % 2 ? t * 11 + i : 0, armsUp: i % 2 ? 0 : .85 + .12 * Math.sin(t * 10 + i) }); });
      heroAt(0, Math.abs(Math.sin(t * 6)) * .3, -45.4, PI, { expr: 'laugh', wave: t * 11 }); crabOnHead({ lid: .7, angry: .5, mouth: 'flat', claws: 'cross' }); seaSet(t, -5, { amp: .6, foam: .6 }); setBubbles(t, V(0, -5, -50), V(12, 0, 5), 20, .25, .9, 50, 2);
      cam(V(-1.2 + lt * .5, 6.6, -60.5 + lt * .6), V(0, 4.3, -43), 50); keyFrom(-4, 5, -4, 1.6, '#ffe8cc'); rim(V(30, 40, 40), V(0, 4, -42), 2.4, '#8fd0ff');
    } else if (t < 48.4) { // H3: and every morning it brings presents
      const lt = t - 46.3; mode = 'dawn'; bayOn(t, { lh: true }); const lv = mix(-6, -1.6, eOut(lin(0, 1, lt))); seaSet(t, lv, { amp: .7, foam: .9 }); const r = rng(77); minis.forEach((d, i) => { const row = i < 5 ? 0 : i < 10 ? 1 : 2, x = row === 0 ? [-9, -1.5, 6.5, -17, 15][i] : (r() - .5) * 64, z = [-63, -82, -108][row] - r() * 10 + (row ? 0 : r() * 4), s = row === 0 ? .27 : .24 + r() * .24, y = lv - .3 + Math.sin(t * 3 + i * 1.9) * .55; d.visible = true; d.position.set(x, y, z); d.rotation.set(Math.sin(t * 3 + i) * .08, (r() - .5) * 1.4 + (row === 0 ? -x * .03 : 0), Math.sin(t * 2.6 + i * 2) * .1); d.scale.setScalar(s);
        if (i < 5) { const a = i === 1 ? hero : crowd[i]; const py = y + 11.8 * s, ry = d.rotation.y; if (i === 1) { heroAt(x, py - .4, z - 1.8, ry, { expr: 'laugh', sit: 1, armsUp: .9 + .1 * Math.sin(t * 10) }); crabOnHead({ lid: .6, mouth: 'flat', claws: 'cross' }); } else { place(a, x, py - .4, z - 1.8, ry); caps[i].visible = i % 2 === 0; poseAvatar(a, { expr: i % 2 ? 'laugh' : 'happy', sit: 1, armsUp: .8 + .15 * Math.sin(t * 9 + i) }); } } });
      setFoam(420, s => { const z = -60 - s[1] * 90, x = (s[0] - .5) * 90; return [x, lv + .2, z, .8 + s[4] * 2.6]; }, t); setBubbles(t, V(0, lv, -60), V(30, 0, 30), 34, .4, 1.8, 110, 1.6);
      cam(V(-2 + lt * 1.2, 9.5, -42), V(0, -5, -78), 60); keyFrom(-4, 8, 8, 1.6, '#fff0dc'); rim(V(-100, 60, -300), V(0, 4, -70), 2.2, '#ffc890');
    } else if (t < 50.2) { // H4: Grandpa got the other sock
      const lt = t - 48.4; mode = 'dawn'; bayOn(t, { lh: false }); seaSet(t, -1.6, { amp: .5, foam: .8 }); const x0 = -1, z0 = -42, ry = PI - .35; gpAt(x0, 1.0, z0, ry, { expr: lt > .9 ? 'smile' : 'neutral', yaw: lt > .9 ? -.2 : 0, bob: 0 }, { rod: true, two: true }); gp.userData.legL.visible = gp.userData.legR.visible = false;
      const sx = Math.cos(ry), sz = -Math.sin(ry); [sock1, sock2].forEach((s, i) => { const d = i ? .72 : -.72; s.visible = true; s.scale.set(.42, .29, .42); s.position.set(x0 + sx * d, .0, z0 + sz * d); s.rotation.set(0, ry + (i ? .1 : -.1), 0); }); minis.slice(0, 3).forEach((d, i) => { d.visible = true; d.position.set([8, -13, 15][i], -2 + Math.sin(t * 2 + i) * .3, [-40, -36, -30][i]); d.rotation.set(0, PI - .4 + i, 0); d.scale.setScalar(.3); });
      setFoam(120, s => [(s[0] - .5) * 60 + 4, -1.2, -30 - s[1] * 40, .8 + s[4] * 2], t); setBubbles(t, V(0, -1, -44), V(16, 0, 10), 18, .2, .9, 50); cam(V(4.6 - lt * .3, 5.6, -56.5), V(-.8, 2.5, -42), 46); keyFrom(-4, 5, -4, 1.7, '#fff0dc'); rim(V(40, 40, 20), V(0, 4, -42), 2.2, '#ffc890');
    } else { // H5: Gerald still hates the hat
      const lt = t - 50.2, C1 = 1.15, c = lt > C1, jump = c ? Math.abs(Math.sin(lin(C1, C1 + .25, lt) * PI)) * .5 : 0; mode = 'dawn'; bayOn(t, { lh: false }); seaSet(t, -1.6, { amp: .5, foam: .8 }); const P = V(0, 0, -44); const sw = Math.sin(lt * 5.2);
      setCrab({ pos: P, ry: PI + (c ? 0 : .55 * sw), s: 1.9, roll: c ? 0 : sw * .12, bob: c ? jump : Math.abs(sw) * .2, lid: c ? (lt < C1 + .4 ? 0 : .65) : .62, angry: c && lt > C1 + .4 ? 1 : 0, mouth: c ? (lt < C1 + .4 ? 'shock' : 'frown') : 'smug', claws: c ? (lt < C1 + .4 ? 'down' : 'cross') : 'up', clawJ: Math.sin(t * 6), look: c ? [0, 0] : [0, .8], blob: true });
      if (!c) { sparks.visible = true; sparks.material.opacity = .8; updParticles(sparks, (s, i) => { if (i > 22) return [0, -900, 0]; const a = s[0] * 6.283 + t; return [Math.cos(a) * 3.4, 2 + s[1] * 5, -44 + Math.sin(a) * 2]; }); }
      setFoam(100, s => [(s[0] - .5) * 50, -1.2, -24 + s[1] * 14, .8 + s[4] * 2], t); setBubbles(t, V(0, -1, -34), V(12, 0, 6), 16, .2, .9, 40); cam(V(-.8, 4.2, -58 + lt * .35), V(0, 1.6, -44), 42); keyFrom(-3, 4, -3, 1.7, '#fff0dc'); rim(V(20, 30, 20), P, 2.4, '#ffc890'); extra = badge(lin(1.7, 2.05, lt)); fade = sm(2.5, 2.75, lt) * .5;
    }
    if (t < 48.4 || t >= 50.2) { gp.userData.legL.visible = gp.userData.legR.visible = true; }
    return { env: 0, post, flash, fade, extra, shk, bloomS };
  }
  // duck wedged in the drain hole (dy = extra height, sq = squash, ry)
  const STK = -8.5;
  function stuck(t, dy, sq, ry = 0) { bayOn(t, { seabed: true, lh: false, land: false }); moonAt = V(-40, 230, -900); moonS = 110; duck.visible = true; duck.position.set(0, SB + STK + dy, HO.z); duck.rotation.set(0, ry, Math.sin(t * 5) * .015); duck.scale.set(.95 * (1 + sq), 1 - sq, .9 * (1 + sq)); }
  function townRound(t, how, k = 0) { [[0, -14.5, 4], [1, 14.5, 4], [2, -13.5, -4], [3, 13.5, -4], [4, -16, 9.5], [5, 16, 9], [6, -11, 11.5], [7, 11.5, 11.5]].forEach(([i, x, dz]) => { const c = crowd[i], z = HO.z + dz, out = faceTo(0, 0, x, dz), b = how === 'blown' ? eOut(k) : 0, R = Math.hypot(x, dz), nx = x * (1 + b * .28), nz = dz * (1 + b * .28), h = how === 'blown' ? Math.sin(k * PI) * 4 : how === 'cheer' ? Math.abs(Math.sin(t * 8 + i)) * .9 : 0;
    const cc = how === 'cheer' || how === 'blown' ? 1.06 : 1; place(c, x * cc + (how === 'blown' ? x * .28 * (b - 1) : 0), SB + h, HO.z + dz * cc + (how === 'blown' ? dz * .28 * (b - 1) : 0), how === 'push' ? out + PI : how === 'look' ? out + PI : 0); c.scale.multiplyScalar(1.2); caps[i].visible = false;
    if (how === 'push') pushPose(c, t, i, ['brace', 'determined', 'shout'][i % 3]); else poseAvatar(c, how === 'blown' ? { expr: 'shock', armsOut: 1, armsUp: .4 } : how === 'cheer' ? { expr: 'laugh', armsUp: .85 + .1 * Math.sin(t * 9 + i) } : { expr: 'worried', armsOut: .15 }); }); }
  return { CAPS, DURATION, SEGMENTS, frame };
}
