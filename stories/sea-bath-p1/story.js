// Story: In This Town, the Sea Disappears Every Night (Part 1)
// Beach town. Every night the sea drains away in a giant whirlpool; every morning it comes back warm and full of bubbles. Nobody asks why.
// Once it brought back a house-sized rubber duck. Grandpa (yellow raincoat, always fishing): "Don't ask." One night the sea takes Grandpa.
// The narrator (girl, dark pigtails, red bandana, navy striped shirt, yellow boots) follows it with Gerald the hermit crab (teacup shell,
// hates every plan), finds a perfectly round hole with a chrome ring, jumps, slides down a pipe and comes out of a giant TAP: our sea is in a
// BATHTUB, and Bub, a giant baby monster (periwinkle fur, pink dotted shower cap), is playing with Grandpa. "Ooh... a new TOY!" PART 2 SOON.
// Clue for part 2: a MISSING poster of his rubber duck on the bathroom wall.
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
  { const y = mat('#ffcf2a', { roughness: .45 }), y2 = mat('#f5b81a', { roughness: .5 }), or = mat('#ff7a1f', { roughness: .45 }), bk = mat('#16120f', { roughness: .2 }), wh = new THREE.MeshBasicMaterial({ color: '#fff' });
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
  const TX = 73, TZ = 36, RIM = 20;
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
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), new THREE.MeshBasicMaterial({ map: T(wc) })); wn.position.set(-149, 128, 34); wn.rotation.y = PI / 2; bath.add(wn); const fr = box(2, 62, 62, mat('#f3ead8'), -151.5, 128, 34); bath.add(fr);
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
    for (const s of [-1, 1]) { const x = 256 + s * 102, y = 130; if (e === 'joy') { g.strokeStyle = ink; g.lineWidth = 15; g.beginPath(); g.moveTo(x - 42, y + 16); g.quadraticCurveTo(x, y - 42, x + 42, y + 16); g.stroke(); continue; }
      const R = e === 'wow' ? 68 : 60; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = ink; g.stroke(); const px = x + lk[0] * 22, py = y + lk[1] * 22, pr = e === 'wow' ? 42 : 38; const gr = g.createLinearGradient(0, py - pr, 0, py + pr); gr.addColorStop(0, '#2a1660'); gr.addColorStop(.6, '#7a3fd0'); gr.addColorStop(1, '#ff9ad0'); g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#120a2a'; g.beginPath(); g.arc(px, py, pr * .5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - 14, py - 15, 13, 0, 7); g.fill(); g.beginPath(); g.arc(px + 14, py + 14, 6.5, 0, 7); g.fill();
      if (e === 'wow') { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 4 : 15; g.lineTo(px + 12 + Math.cos(a) * r, py - 2 + Math.sin(a) * r); } g.fill(); } }
    g.fillStyle = 'rgba(255,120,180,.5)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 180, 222, 36, 20, 0, 0, 7); g.fill(); }
    g.fillStyle = '#5a1e4a'; g.strokeStyle = ink; g.lineWidth = 8; const my = 236; g.beginPath(); if (e === 'hum') { g.ellipse(256, my + 4, 16, 14, 0, 0, 7); g.fill(); g.stroke(); } else { const w = e === 'wow' || e === 'joy' ? 66 : 44, h = e === 'wow' ? 92 : e === 'joy' ? 78 : 50; g.moveTo(256 - w, my - 12); g.quadraticCurveTo(256, my + 4, 256 + w, my - 12); g.quadraticCurveTo(256 + w * .8, my + h, 256, my + h); g.quadraticCurveTo(256 - w * .8, my + h, 256 - w, my - 12); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#ff7f9f'; g.beginPath(); g.ellipse(256, my + h, w * .6, h * .42, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(256 + s * 22 - 10, my - 7, 20, 20, 5); g.fill(); } }
    return (bFaces[key] = T(c)); }
  const bFM = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .5 }); const bF = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), bFM); bF.position.set(0, 14.5, 18.8); bF.renderOrder = 2; bH.add(bF);
  // paws: free hands with a stretched forearm from the shoulder
  const paws = [-1, 1].map(s => { const g = reg(new THREE.Group(), bath); const hand = new THREE.Group(); g.add(hand); hand.add(RB(15, 13, 10, fur, 0, 0, 0, 4)); hand.add(RB(9, 7, 2.4, mat('#ff9cc0', { roughness: .6 }), 0, -1, 4.4, 1.1)); const fs = []; for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.position.set(-5 + i * 5, 5, 0); hand.add(p); p.add(RB(4.6, 10, 6, fur, 0, 4, 0, 2)); p.add(RB(3, 2.6, 1.6, furL, 0, 6.5, 2.7, .7)); fs.push(p); } const th = new THREE.Group(); th.position.set(-s * 7, 0, 1); hand.add(th); th.add(RB(4.6, 9, 6, fur, -s * 2.5, 3, 0, 2)); const arm = RB(11, 1, 11, fur, 0, 0, 0, .49); g.add(arm); g.userData = { hand, fs, th, arm, s }; return g; });
  // pos = palm centre (world); nrm = palm direction; up = finger direction
  function setPaw(i, pos, nrm, up, curl = .3, sho) { const g = paws[i], u = g.userData; g.visible = true; const z = nrm.clone().normalize(), y = up.clone().addScaledVector(z, -up.dot(z)).normalize(), x = y.clone().cross(z); _m.makeBasis(x, y, z); u.hand.position.copy(pos); u.hand.quaternion.setFromRotationMatrix(_m); for (const f of u.fs) f.rotation.x = curl; u.th.rotation.set(curl * .7, 0, 0);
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
  function badge(a) { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a * 1.4)); hg.save(); hg.globalAlpha = clamp(a * 3); hg.translate(W / 2, H * .83); hg.scale(z * s, z * s); hg.rotate(-.04); hg.fillStyle = '#ffd83a'; hg.strokeStyle = '#000'; hg.lineWidth = 10; hg.beginPath(); hg.roundRect(-290, -66, 580, 132, 30); hg.fill(); hg.stroke(); hg.font = 'bold 76px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.fillStyle = '#111'; hg.fillText('PART 2 SOON', 0, 6); hg.restore(); hg.textAlign = 'left'; }; }
  function tag(str, a, y = .13, col = '#ffffff') { return () => { if (a <= 0) return; const z = W / 1080, s = eBack(clamp(a)); hg.save(); hg.translate(W / 2, H * y); hg.scale(z * s, z * s); hg.rotate(-.05); hg.font = 'bold 120px Pop'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.lineJoin = 'round'; hg.lineWidth = 24; hg.strokeStyle = '#000'; hg.strokeText(str, 0, 0); hg.fillStyle = col; hg.fillText(str, 0, 0); hg.restore(); hg.textAlign = 'left'; }; }
  // foam caps + beards for townspeople (parented by position)
  const hats = crowd.slice(0, 8).map((c, i) => { const g = new THREE.Group(); const r = rng(i + 60); for (let k = 0; k < 6; k++) { const s = .5 + r() * .5; g.add(RB(s, s * .85, s, foamMesh.material, (r() - .5) * 1.3, 1.75 + r() * .7, (r() - .5) * 1.1, s * .25)); } if (i % 2 === 0) for (let k = 0; k < 5; k++) { const s = .4 + r() * .25; g.add(RB(s, s, s * .7, foamMesh.material, (k - 2) * .3, .12 - (2 - Math.abs(k - 2)) * .18, .82, s * .25)); } c.userData.head.add(g); return g; });

  // =================== CAPTIONS ===================
  const CAPS = [
    [0.05, 2.3, 'IN THIS TOWN, THE SEA *DISAPPEARS*.'], [2.35, 3.9, '*EVERY* SINGLE NIGHT.'], [3.95, 5.65, 'IN THE MORNING, IT COMES *BACK*.'],
    [5.7, 6.8, '*WARM*.'], [6.85, 8.4, 'AND FULL OF *BUBBLES*.'], [8.45, 9.95, 'NOBODY ASKS *WHY*.'], [10.0, 11.7, 'ONCE, IT BROUGHT BACK *THIS*.'],
    [11.75, 13.5, 'GRANDPA SAID: *DON\'T ASK*.'], [13.55, 14.9, 'THEN ONE NIGHT...'], [14.95, 16.65, 'THE SEA TOOK *GRANDPA*.'], [16.7, 18.2, 'SO I *FOLLOWED* IT.'],
    [18.25, 19.6, 'THIS IS *GERALD*.'], [19.65, 21.3, 'GERALD *HATED* THIS PLAN.'], [21.35, 22.95, 'WE WALKED FOR *MILES*...'], [23.0, 24.55, 'AND FOUND A *HOLE*.'],
    [24.6, 26.3, 'WITH A SHINY *METAL RING*.'], [26.35, 27.6, 'GERALD SAID *NO*.'], [27.65, 28.9, 'I SAID *YES*.'], [28.95, 31.1, 'DOWN... DOWN... *DOWN*...'],
    [31.15, 32.55, 'THEN I SAW *LIGHT*.'], [32.6, 33.9, 'I LOOKED OUT...'], [33.95, 35.65, 'AND FOUND OUR *SEA*.'], [35.7, 37.35, 'IN A *BATHTUB*.'],
    [37.4, 39.3, 'AND *SOMEBODY* WAS IN IT.'], [39.35, 40.65, 'HE WAS PLAYING...'], [40.7, 42.4, 'WITH *GRANDPA*.'], [42.45, 43.95, 'THEN HE LOOKED *UP*.'],
    [44.0, 46.2, '"OOH... A NEW *TOY*!"'], [46.3, 48.6, 'GERALD WAS *RIGHT*.'],
  ];
  const DURATION = 48.6;
  const SEGMENTS = [0, 3.95, 6.85, 10.0, 13.55, 16.7, 19.65, 23.0, 26.35, 28.95, 32.6, 35.7, 39.35, 42.45, 46.3, 48.6];

  // boats spiralling in the whirlpool
  function spin(b, i, t, level, depth, R, sp = .9, s = 1) { const a = i * 2.1 - t * sp, x = VC.x + Math.cos(a) * R, z = VC.y + Math.sin(a) * R; putBoat(b, x, seaY(x, z, t, level, depth) + .1, z, -a + PI, Math.sin(t * 2 + i) * .08, -.35 * clamp(depth / 25) * (R < 45 ? 1 : .4), s); return V(x, b.position.y, z); }

  function frame(t) {
    for (const o of mine) o.visible = false;
    for (const h of hats) h.visible = false; dust.material.color.set('#a58f78');
    let flash = 0, fade = 0, extra = null, shk = 0, bloomS = .5; mode = 'night'; sky.position.set(0, 0, 0); moonAt = V(60, 190, -900); moonS = 78; gold.intensity = 0; fx.intensity = 0; fx.color.set('#ffffff'); bubM.uniforms.k.value = 1;
    if (t < 2.35) { // A1: frame 0 — the whole bay is a giant glowing whirlpool
      const k = lin(0, 2.3, t); bayOn(t); const dp = mix(34, 46, k), lv = mix(-1.5, -5, eIn(k));
      seaSet(t, lv, { depth: dp, vs: 21, amp: .7, foam: .25, glow: .03 });
      boats.forEach((b, i) => spin(b, i, t + 4, lv, dp, [38, 50, 30, 60][i] - k * 4, .85, 1.5));
      heroAt(-2.1, 0, -42.5, PI + .3, { expr: 'shock', armsOut: .35, bob: Math.sin(t * 5) * .03 }, { lantern: true }); crabOnHead({ dry: PI + .1, lid: 0, mouth: 'shock', look: [0, 0], claws: 'up', clawJ: Math.sin(t * 14), eyeS: 1.15 });
      lampLight(lantPos(), 12, 30);
      moonAt = V(120, 62, -900); cam(lerpV(V(-5.6, 22, -24), V(-4.2, 20, -27), eIO(k)), V(1.5, -8, -88), 62); keyFrom(-3, 5, 6, .9, '#ffe0b8'); rim(V(20, 60, -200), V(0, 4, -42), 2.4, '#8fe0ff'); shk = .05;
    } else if (t < 3.95) { // A2: dry seabed, boats drop
      const lt = t - 2.35; bayOn(t, { seabed: true }); moonAt = V(-200, 200, -900);
      const D = .5; [[-5.2, -55, .9, .24], [4.6, -51, -.8, -.28], [10, -38, 1.4, .2], [-9, -36, 2.4, -.18]].forEach(([x, z, ry, rz], i) => { const L = D + i * .13, kk = lin(0, L, lt), b = Math.abs(Math.sin(lin(L, L + .3, lt) * PI)) * .9; putBoat(boats[i], x, mix(-3, SB + .6, eIn(kk)) + (lt > L ? b : 0), z, ry, 0, lt > L ? rz : rz * .2, 1.25); });
      puff(V(-2, SB, -42), lin(D, D + 1.0, lt), 22); if (lt < D) dust.visible = false;
      heroAt(0, 0, -45.8, PI, { expr: 'worried', pitch: .35 }, { lantern: true }); crabOnHead({ lid: 0, mouth: 'shock', look: [0, -.8], claws: 'up' });
      cam(V(-1.5 - lt * .5, SB + 4.2, -77 + lt * .8), V(0, -5, -42), 60); keyFrom(-5, 6, -2, 1.5, '#cfe0ff'); rim(V(0, 30, 40), V(0, -6, -40), 2.0, '#ffc27a'); shk = lt > D && lt < D + .35 ? .3 : 0;
    } else if (t < 5.7) { // A3: dawn, the sea comes back
      const lt = t - 3.95, k = eOut(lin(0, 1.4, lt)); mode = 'dawn'; bayOn(t, { seabed: k < .9 }); const lv = mix(-13, -1.6, k); seaSet(t, lv, { amp: mix(1.6, .5, k), foam: mix(1.2, .8, k) });
      boats.forEach((b, i) => { const [x, z] = [[-12, -60], [12, -72], [-24, -84], [24, -56]][i]; putBoat(b, x, lv + .1 + Math.sin(t * 2 + i) * .4, z, i * 1.3, Math.sin(t * 2.4 + i) * .1, Math.sin(t * 2 + i) * .1, 1.5); });
      setFoam(420, s => { const z = -6 - s[1] * 90, x = (s[0] - .5) * 90; if (Math.abs(x) < 8 && z > -50) return null; return [x, lv + .4, z, 1 + s[4] * 3]; }, t); setBubbles(t, V(0, lv, -60), V(40, 0, 40), 30, .4, 1.6, 90);
      heroAt(-2.1, 0, -42.5, PI + .25, { expr: 'happy', armsUp: .85 + Math.sin(t * 8) * .1 }); crabOnHead({ dry: PI, lid: .5, mouth: 'flat' });
      cam(V(-5, 16, -26 - lt * .6), V(1.2, 0, -78), 62); keyFrom(-3, 6, 8, 1.4, '#fff0dc'); rim(V(-100, 60, -200), V(0, 4, -42), 2.2, '#ffc890');
    } else if (t < 6.85) { // A4: warm — feet in the steaming sea
      const lt = t - 5.7; mode = 'dawn'; bayOn(t, { lh: false }); seaSet(t, -1.9, { amp: .3, foam: .5 });
      heroAt(0, -1.95, -46.6, PI, { expr: 'laugh', sit: 1, armsOut: .35, roll: Math.sin(t * 3) * .1, bob: Math.sin(t * 4) * .04 }); setCrab({ pos: V(3.6, .02, -45.9), ry: PI - .2, s: 1.25, lid: .75, mouth: 'smug', claws: 'down' });
      steam(t, V(0, -1.5, -50), 13, .26); setFoam(90, s => { const x = (s[0] - .5) * 30, z = -49 - s[1] * 10; if (Math.abs(x) < 3 && z > -52) return null; return [x, -1.6, z, .6 + s[4] * 1.5]; }, t);
      cam(V(-1.8, 3.4, -57.5 + lt * .5), V(1.5, 1.5, -46), 54); keyFrom(-4, 5, -4, 1.6, '#fff0dc'); rim(V(40, 30, 10), V(0, 3, -46), 1.8, '#ffc890');
    } else if (t < 10.0) { // A5/A6: bubbles; nobody asks why
      const b = t >= 8.45, lt = b ? t - 8.45 : t - 6.85; mode = 'dawn'; bayOn(t, { lh: false }); seaSet(t, -1.6, { amp: .4, foam: 1 });
      const P = b ? [[0, -2.4, 5], [1, 2.2, 5.6]] : [[0, -6, 8], [1, -2.2, 10.5], [2, 1.6, 7.6], [3, 5.6, 10], [4, 9, 8], [5, -9.6, 11], [6, -4.6, 14], [7, 4, 14.5]];
      for (const [i, x, z] of P) { const c = crowd[i]; place(c, x, 0, z, 0); c.lookAt(b ? x * .6 : x * .4, 0, b ? -10 : -20); hats[i].visible = true; const ph = t * 7 + i * 1.8;
        if (b) { const sh = sm(.35 + i * .25, .6 + i * .25, lt) * (1 - sm(1.15 + i * .1, 1.4, lt)); poseAvatar(c, { expr: 'neutral', armsOut: sh * .75, roll: (i ? -1 : 1) * .18 * sh, bob: sh * .12, yaw: (i ? -.25 : .25) }); }
        else { poseAvatar(c, { expr: i % 3 === 0 ? 'laugh' : 'happy', armsUp: i % 2 ? .8 + .15 * Math.sin(ph) : 0, belly: i % 2 ? 0 : 1, bob: Math.abs(Math.sin(ph)) * .2 }); c.position.y = Math.abs(Math.sin(ph)) * .35; } }
      setFoam(b ? 150 : 520, s => { const x = (s[0] - .5) * 44, z = -2 + s[1] * 22; if (b && z < 3.5 && Math.abs(x) < 7) return null; for (const [, px, pz] of P) if (Math.hypot(x - px, z - pz) < 1.6) return null; return [x, .3 + s[3] * (b ? .4 : 1.3), z, .7 + s[4] * 1.9]; }, t); setBubbles(t, V(0, .5, 5), V(b ? 8 : 14, 0, 8), 13, .25, 1.0, b ? 60 : 130, 2);
      if (b) cam(V(.2, 5.6, -7.6 + lt * .3), V(0, 3.6, 5), 48); else cam(V(-3 + lt, 7.2, -12.5), V(0, 3.4, 8), 56); keyFrom(-4, 5, -4, 1.5, '#fff0dc'); rim(V(40, 30, 60), V(0, 4, 8), 1.8, '#ffc890');
    } else if (t < 11.75) { // B1: the duck — tilt up
      const lt = t - 10.0, k = eIO(lin(.1, 1.15, lt)); mode = 'dawn'; bayOn(t, { lh: false }); seaSet(t, -1.6, { amp: .5, foam: .8 });
      duck.visible = true; duck.position.set(4, -2.6 + Math.sin(t * 1.8) * .5, -78); duck.rotation.set(0, -.22, Math.sin(t * 1.5) * .035); duck.scale.setScalar(1.12);
      heroAt(-2.6, 0, -42.5, PI + .2, { expr: 'shock', pitch: -.5, armsOut: .3 }, { blob: true }); crabOnHead({ lid: 0, mouth: 'shock', look: [0, 1], claws: 'up', eyeS: 1.1 }); [[0, 2.2, -40.5], [3, 4.8, -42.5]].forEach(([i, x, z]) => { place(crowd[i], x, 0, z, PI); poseAvatar(crowd[i], { expr: 'shock', pitch: -.5, armsOut: .25 }); });
      setFoam(360, s => { const x = (s[0] - .5) * 60, z = -48 - s[1] * 54; if (Math.hypot(x - 4, z + 78) < 15) return null; return [x, -1.2, z, 1 + s[4] * 2.6]; }, t); setBubbles(t, V(0, 0, -56), V(24, 0, 16), 34, .4, 1.5, 80);
      cam(lerpV(V(-5.5, 5.5, -31), V(-7.5, 6, -10), k), lerpV(V(-1.5, 4.2, -44), V(1.2, 4.5, -60), k), 56); keyFrom(-4, 6, 8, 1.6, '#fff0dc'); rim(V(-80, 60, -200), V(0, 14, -60), 2.2, '#ffc890');
    } else if (t < 13.55) { // B2: Grandpa: don't ask
      const lt = t - 11.75; mode = 'dawn'; bayOn(t, { lh: false }); seaSet(t, -1.6, { amp: .5, foam: .8 });
      duck.visible = true; duck.position.set(-48, -2.6 + Math.sin(t * 1.8) * .5, -41); duck.rotation.set(0, PI / 2 - .1, Math.sin(t * 1.5) * .03); duck.scale.setScalar(1);
      gpAt(-.4, 0, -42.6, PI / 2 + .25, { expr: 'neutral', pitch: .02, yaw: lt > .9 ? -.35 : 0 }, { rod: true, two: true, blob: true }); heroAt(-2.2, 0, -37.8, PI / 2 + .55, { expr: lt > .9 ? 'worried' : 'shock', yaw: .35 }, { blob: true, arms: [[0, 0, -.15], [-1.4, 0, 1.35 + Math.sin(t * 14) * .08]] });
      setFoam(120, s => { const x = -12 - s[0] * 46, z = -41 + (s[1] - .5) * 54; if (Math.hypot(x + 48, z + 41) < 15) return null; return [x, -1.2, z, 1 + s[4] * 2.4]; }, t); setBubbles(t, V(-8, 0, -41), V(14, 0, 14), 22, .25, 1, 50);
      cam(V(14.6 - lt * .4, 5.4, -39.2), V(-2.4, 4.3, -40.3), 52); keyFrom(4, 5, 3, 1.6, '#fff0dc'); rim(V(-60, 40, -100), V(0, 4, -42), 2.0, '#ffc890');
    } else if (t < 14.95) { // C1: one night... Grandpa fishing in his red boat
      const lt = t - 13.55; bayOn(t, { lh: false }); seaSet(t, -1.5, { amp: .6, foam: .25, glow: .02 }); const y = -1.6 + Math.sin(t * 2) * .25, bx = 2, bz = -72;
      putBoat(gBoat, bx, y, bz, .5 + lt * .12, Math.sin(t * 1.7) * .05, Math.sin(t * 2.1) * .06, 1); gpAt(bx - .5, y - .75, bz - 1.2, .5 + lt * .12, { expr: 'smile', sit: 1 }, { rod: true, two: true }); lampLight(V(bx + 2.2, y + 3, bz + 4.2), 16, 30);
      cam(V(bx + 6.2, 4.4, bz + 11.5 - lt * .6), V(bx + .4, 1.6, bz), 50); keyFrom(-4, 4, 3, 1.2, '#ffe0b8'); rim(V(-40, 60, -160), V(bx, 3, bz), 2.6, '#8fd8ff'); moonAt = V(-230, 210, -900);
    } else if (t < 16.7) { // C2: the sea takes Grandpa
      const lt = t - 14.95, k = lin(0, 1.75, lt); bayOn(t, { lh: false, land: false }); const dp = 48; seaSet(t * 1.6, -2, { depth: dp, vs: 20, amp: .5, foam: .15, glow: .03 });
      const R = mix(15, 11, eIn(k)), a = .25 - lt * 1.6, x = VC.x + Math.cos(a) * R, z = VC.y + Math.sin(a) * R, y = seaY(x, z, t * 1.6, -2, dp, 20) + .2; const ry = -a + PI; putBoat(gBoat, x, y, z, ry, 0, -.4, 2.1); gpAt(x, y + 1.0, z, .15, { expr: lt > .7 ? 'smile' : 'shock', wave: lt > .6 ? t * 12 : 0, sit: 1 }, { s: 2.3 }); lampLight(V(x, y + 6, z), 40, 40);
      cam(V(VC.x + 4, 33 - lt * 3, VC.y + 47), V(VC.x + 1, -17, VC.y + 4), 54); keyFrom(-4, 10, 6, 1.5, '#ffe6c8'); rim(V(-40, 80, -300), V(x, y, z), 2.4, '#8fe0ff'); shk = .12;
    } else if (t < 18.25) { // C3: so I followed it — leap off the pier
      const lt = t - 16.7, J = .55, G = 1.12; bayOn(t, { seabed: true, lh: false }); moonAt = V(90, 330, 760); moonS = 70;
      if (lt < J) { heroAt(0, 0, -46.0, PI, { expr: 'determined', pitch: .15, bob: -.12 * sm(.3, .5, lt) }, { lantern: true }); } else { const k = lin(J, G, lt); const y = mix(0, SB, k * k) + 3.2 * Math.sin(k * PI) * (1 - k * .4); heroAt(0, y, mix(-46, -55, k), PI, k < 1 ? { expr: 'shout', armsUp: .9, walk: 1.2, walkAmp: .8 } : { expr: 'determined', bob: -.35 * (1 - lin(G, G + .25, lt)), armsOut: .4 * (1 - lin(G, G + .3, lt)) }, { lantern: true }); }
      crabOnHead({ lid: lt < J ? .5 : 0, mouth: lt < J ? 'frown' : 'shock', claws: 'up', clawJ: Math.sin(t * 20), look: [0, -.4] }); lampLight(lantPos(), 22, 45); if (lt > G) puff(V(0, SB, -55), lin(G, G + .7, lt), 8);
      cam(V(-3.4, SB + 2.2, -69), lt < J ? V(0, 1.6, -46) : lerpV(V(0, 1.6, -46), V(0, SB + 2.9, -55), eIO(lin(J, G, lt))), 50); keyFrom(-4, 5, -4, 1.3, '#dfe8ff'); rim(V(20, 40, 60), V(0, -4, -50), 2.4, '#ffc27a'); shk = lt > G && lt < G + .2 ? .25 : 0;
    } else if (t < 19.65) { // D1: this is Gerald
      const lt = t - 18.25; bayOn(t, { seabed: true, lh: false }); const P = V(2, SB, -80); moonAt = V(-160, 180, 800);
      const pop = eBack(lin(0, .3, lt)); setCrab({ pos: P, ry: PI, s: 1.5 * pop + .01, lid: mix(.2, .85, sm(.7, .9, lt)), mouth: 'flat', claws: lt < .7 ? 'up' : 'down', clawJ: Math.sin(t * 16), pinch: .4 * Math.abs(Math.sin(t * 12)), blob: true, look: [0, 0] });
      cam(V(P.x - 1.2, SB + 3.4, P.z - 10 + lt * .5), V(P.x, SB + .9, P.z), 42); keyFrom(-3, 4, -3, 1.5, '#ffe8cc'); rim(V(20, 20, 30), P, 2.6, '#8fd0ff'); lampLight(V(P.x + 2.5, SB + 4, P.z - 2.5), 8, 20); extra = tag('GERALD', lin(.1, .5, lt), .15, '#ffd83a');
    } else if (t < 21.35) { // D2: Gerald hated this plan — sneaks away, gets carried
      const lt = t - 19.65; bayOn(t, { seabed: true, lh: false }); const z = -92, GR = .85; const hx = lt < GR ? 1.7 : mix(1.7, .4, eIO(lin(GR, GR + .3, lt))); moonAt = V(-160, 200, 800);
      if (lt < GR) { heroAt(hx, SB, z, PI + .2 + .0, { expr: 'determined', yaw: -.2 }, { lantern: false, blob: true, arms: [[-1.5, 0, .1], [0, 0, .15]] }); setCrab({ pos: V(mix(-.2, -3.6, lt / GR), SB, z - 2.4), ry: PI, s: 1.25, walk: t * 26, look: [lt < .5 ? .9 : -.9, 0], lid: 0, mouth: 'frown', bob: Math.abs(Math.sin(t * 24)) * .12, blob: true, claws: 'down' }); }
      else { const k = eOut(lin(GR, GR + .25, lt)); heroAt(hx, SB, z, PI + .1, { expr: 'smile', walk: t * 8, walkAmp: .0 }, { blob: true, arms: [[-.2, 0, -.2], [-2.75, 0, .1]] }); hero.updateMatrixWorld(true); const hnd = hero.userData.armR.localToWorld(V(0, -2.1, 0)); setCrab({ pos: V(hnd.x, hnd.y - .5 + (1 - k) * -2, hnd.z), ry: PI, s: 1.15, roll: Math.sin(t * 10) * .14, lid: .55, angry: 1, mouth: 'frown', walk: t * 22, claws: 'cross' }); }
      cam(V(-.8, SB + 5.2, z - 14.5 + lt * .4), V(-.6, SB + 3.2, z), 52); keyFrom(-4, 5, -4, 1.4, '#ffe8cc'); rim(V(20, 20, 30), V(0, SB + 3, z), 2.6, '#8fd0ff'); lampLight(V(1, SB + 5, z - 4), 8, 25);
    } else if (t < 23.0) { // D3: we walked for miles
      const lt = t - 21.35; bayOn(t, { seabed: true, lh: false, land: false, far: true }); const z = mix(-226, -233, lt / 1.6); moonAt = V(-40, 235, -900); moonS = 120;
      heroAt(1, SB, z, PI, { expr: 'determined', walk: t * 7, walkAmp: .7 }, { lantern: true, blob: true }); crabOnHead({ dry: PI, lid: .6, angry: 1, mouth: 'frown', claws: 'cross' }); lampLight(lantPos(), 30, 50);
      cam(V(5 - lt, SB + 5.2, -198 - lt * 1.2), V(-1.5, SB + 17, -240), 62); keyFrom(-4, 6, 4, .9, '#dfe8ff'); rim(V(-60, 80, -400), V(0, SB, -240), 2.6, '#9fdcff');
    } else if (t < 24.6) { // D4: and found a hole
      const lt = t - 23.0, k = eIO(lin(0, 1.5, lt)); bayOn(t, { seabed: true, lh: false, land: false }); moonAt = V(0, 260, -900);
      heroAt(-2, SB, HO.z + HR + 4.6, PI, { expr: 'shock', pitch: .45, armsOut: .2 }, { lantern: true, blob: true }); crabOnHead({ lid: 0, mouth: 'shock', look: [0, -1], claws: 'up' }); lampLight(lantPos(), 30, 45);
      cam(lerpV(V(-3, SB + 13, HO.z + 28), V(-1, SB + 33, HO.z + 27), k), V(0, SB, HO.z - 1 + (1 - k) * 4), 56); keyFrom(-4, 10, 6, 1.1, '#dfe8ff'); rim(V(0, 60, -400), HO, 2.2, '#9fdcff');
    } else if (t < 26.35) { // D5: shiny metal ring
      const lt = t - 24.6; bayOn(t, { seabed: true, lh: false, land: false }); moonAt = V(-60, 150, 900); moonS = 60; const z = HO.z + HR + 4.2;
      heroAt(-1.1, SB, z, PI, { expr: lt > .8 ? 'worried' : 'neutral', pitch: .3, roll: .12 }, { lantern: true, blob: true, arms: [[-.5, 0, -.1], [-1.1, 0, .15]] }); setCrab({ pos: V(2.5, SB + 1.45, z - 3.4), ry: PI - .2, s: 1.1, lid: .1, mouth: 'flat', look: [.2, -.9], claws: 'no', clawJ: t * 22, blob: false }); lampLight(lantPos().add(V(0, 0, -1.2)), 20, 25);
      sparks.visible = true; sparks.material.opacity = .8 * Math.max(0, Math.sin(lt * 5)); updParticles(sparks, (s, i) => i > 26 ? [0, -900, 0] : [(s[0] - .5) * 10, SB + 1.5 + s[1] * .7, HO.z + Math.sqrt(Math.max(0, (HR + .9) ** 2 - ((s[0] - .5) * 10) ** 2)) + (s[2] - .5)]);
      cam(V(-3 + lt * 1.2, SB + 8.4, HO.z - 3.5), V(.4, SB + 2.0, z), 54); keyFrom(-4, 5, -4, 1.3, '#dfe8ff'); rim(V(20, 30, 60), V(0, SB, z), 2.2, '#9fdcff');
    } else if (t < 27.65) { // D6: Gerald said no
      const lt = t - 26.35; bayOn(t, { seabed: true, lh: false, land: false }); const P = V(2.5, SB + 1.45, HO.z + HR + .8); moonAt = V(-160, 180, 800); const sh = Math.sin(t * 17);
      setCrab({ pos: P, ry: PI, twist: sh * .35, s: 1.5, lid: .5, angry: 1, mouth: 'frown', claws: lt < .75 ? 'no' : 'cross', clawJ: t * 20, look: [0, .1] }); extra = tag('NOPE.', lin(.1, .4, lt), .16, '#ff6a4d');
      cam(V(P.x - 1.4, P.y + 2.9, P.z - 9.6), V(P.x, P.y + .6, P.z), 42); keyFrom(-3, 4, -3, 1.5, '#ffe8cc'); rim(V(20, 20, 30), P, 2.6, '#8fd0ff'); lampLight(V(P.x - 3, SB + 5, P.z - 3), 9, 20);
    } else if (t < 28.95) { // D7: I said yes — seen from inside the hole
      const lt = t - 27.65, J = .5; bayOn(t, { seabed: true, lh: false, land: false }); moonAt = V(60, 830, 330); moonS = 70;
      if (lt < J) heroAt(-.6, SB + 1.4, HO.z + HR + 1.2, PI, { expr: 'happy', pitch: .55, bob: -.2 * sm(.2, .45, lt) }, { lantern: true }); else { const k = lin(J, 1.3, lt); heroAt(-.6, SB + 1.4 + 4 * Math.sin(Math.min(1, k * 1.6) * PI) * (1 - k) - 16 * k * k, mix(HO.z + HR + 1.2, HO.z + 1.5, eOut(k)), PI, { expr: 'laugh', armsUp: .95, walk: t * 14, walkAmp: .5, pitch: .5 }, { lantern: true, pitch: .5 }); }
      crabOnHead({ lid: 0, mouth: 'shock', claws: 'up', clawJ: Math.sin(t * 30), look: [0, -1], pitch: .5 }); lampLight(lantPos(), 24, 40);
      cam(V(-1.2, SB - 13, HO.z - 3.5), V(-.3, SB + (lt < J ? 0 : -1), HO.z + 5.5), 62); camera.up.set(0, 1, 0); keyFrom(0, -4, -3, 1.3, '#ffe8cc'); rim(V(40, 120, -260), HO, 2.6, '#9fdcff');
    } else if (t < 32.6) { // E: the pipe
      const a = t < 31.15, lt = a ? t - 28.95 : t - 31.15; mode = 'pipe'; pipe.visible = true; pipe.userData.tex.offset.y = (t * 5.2) % 1; moonS = 1;
      const sw = Math.sin(t * 3.2) * .5; streak.visible = true; for (let i = 0; i < NS2; i++) { const s = fSeed[i], an = s[0] * 6.283, R = PR * (.72 + s[1] * .22), z = ((s[2] * 120 + t * 95) % 120) - 70; _m.makeTranslation(Math.cos(an) * R, Math.sin(an) * R, z); streak.setMatrixAt(i, _m); } streak.instanceMatrix.needsUpdate = true;
      if (a) { // camera in front, looking back at us
        heroAt(Math.sin(sw) * 2.4, -5.6 + (1 - Math.cos(sw)) * 2 - 1.2, -2, 0, { expr: lt > 1.2 ? 'laugh' : 'shout', sit: 1, armsUp: .8 + Math.sin(t * 20) * .1, bob: Math.sin(t * 26) * .05 }, { roll: sw * .7, pitch: -.12, lantern: true }); hero.userData.legL.rotation.x = -1.4 + Math.sin(t * 22) * .15; hero.userData.legR.rotation.x = -1.4 - Math.sin(t * 22) * .15;
        setCrab({ pos: V(1.5 + Math.sin(t * 2.7) * .5 + Math.sin(t * 5) * .8, 1.9 + Math.sin(t * 5.6) * .3 - Math.cos(t * 5) * .8, -.5), ry: Math.sin(t * 3) * .8, roll: t * 5, s: 1.0, lid: 0, mouth: 'shock', claws: 'up', clawJ: Math.sin(t * 30), eyeS: 1.2 });
        cam(V(0, 0, 9.6), V(0, -2.9, -4), 64, Math.sin(t * 1.9) * .22); keyFrom(-2, 3, 5, 1.4, '#ffe8cc'); rim(V(0, 4, -40), V(0, 0, 0), 2.4, '#7ff0ff'); fx.color.set('#9ff6ff'); fx.position.set(0, 2, -14); fx.intensity = 60; shk = .1;
      } else { // from behind: the light at the end
        const k = eIn(lin(0, 1.4, lt)); const dz = mix(-150, -24, k); pipe.userData.tex.offset.y = (-t * 5.2) % 1; pDisk.visible = pLight.visible = true; pDisk.position.set(0, 0, dz); pLight.position.set(0, 0, dz + 3); pLight.scale.setScalar(15); pLight.material.opacity = .55;
        heroAt(0, -6.6, -2, PI, { expr: 'shock', sit: 1, armsUp: .6 }, { roll: Math.sin(t * 4) * .15, lantern: true }); crabOnHead({ dry: PI, lid: 0, mouth: 'shock', claws: 'up', clawJ: Math.sin(t * 30), look: [0, 0] });
        cam(V(0, 1.2, 9.4), V(0, -4.2, -8), 62, Math.sin(t * 1.9) * .12); keyFrom(-2, 3, 5, .9, '#ffe8cc'); rim(V(0, 4, -40), V(0, 0, 0), 2.6, '#ffeec0'); fx.color.set('#fff0cc'); fx.position.set(0, 1, -12); fx.intensity = 40 + 60 * k; shk = .08; flash = .95 * sm(1.18, 1.44, lt);
      }
    } else if (t < 33.95) { // F1: a tiny girl looks out of a giant tap
      const lt = t - 32.6, k = eIO(lin(.1, 1.3, lt)); bathOn(t); const peek = eOut(lin(.05, .45, lt)); heroAt(mix(TPX + 6, TPX + .9, peek), TPY - TR + .1, .3, -PI / 2, { expr: lt > .5 ? 'shock' : 'worried', pitch: .22, armsOut: .25 }, { blob: true }); setCrab({ pos: V(TPX + .6, TPY - TR + .1, 3.5), ry: -PI / 2, s: 1.15, lid: 0, mouth: 'shock', look: [0, -.4], claws: lt > .5 ? 'up' : 'down' });
      fx.color.set('#fff2d8'); fx.position.set(TPX - 10, TPY + 6, 8); fx.intensity = 45; cam(lerpV(V(TPX - 17, TPY - 1, 4), V(TPX - 44, TPY + 3, 18), k), V(TPX + 2, TPY - 4, 0), 52); keyFrom(-4, 8, 4, 1.4, '#fff2d8'); rim(V(0, 100, -60), V(TPX, TPY, 0), 1.4, '#ffffff'); flash = .9 * Math.exp(-lt * 7);
    } else if (t < 35.7) { // F2: our sea — over her shoulder, looking down at foam and boats
      const lt = t - 33.95, k = eIO(lin(0, 1.6, lt)); bathOn(t); bathFoam(t, { bx: -60, n: 700, clear: { x: 34, z: 20, r: 1 } }); [[30, 14, .6], [16, -10, 2.2], [40, -18, -1], [4, 20, 1.4]].forEach(([x, z, r], i) => putBoat(boats[i], x - 6, .3 + Math.sin(t * 2 + i) * .3, z, r + t * .1, Math.sin(t * 2 + i) * .07, 0, 1.5)); setBubbles(t, V(16, 0, 0), V(34, 0, 26), 60, .5, 2.2, 90);
      heroAt(TPX - .2, TPY - TR + .1, -2.4, -PI / 2, { expr: 'shock', pitch: .5, armsOut: .3 }, { blob: true }); setCrab({ pos: V(TPX - .2, TPY - TR + .1, 2.6), ry: -PI / 2, s: 1.1, lid: 0, claws: 'up', clawJ: Math.sin(t * 20) });
      cam(lerpV(V(TPX + 11, TPY + 2.8, .4), V(TPX + 7.5, TPY + 4.2, .4), k), V(TPX - 30, 20 - k * 4, 0), 62); keyFrom(8, 10, 4, 1.3, '#fff2d8'); rim(V(-80, 100, -60), V(TPX, TPY, 0), 1.4, '#ffffff'); tap.visible = true;
    } else if (t < 37.4) { // F3: in a bathtub — the big reveal, pulling back
      const lt = t - 35.7, k = eIO(lin(0, 1.6, lt)); bathOn(t); setBub({ y: -46, expr: 'hum' }); bathFoam(t, { pile: 17 }); [[30, 14, .6], [12, -14, 2.2], [40, -18, -1]].forEach(([x, z, r], i) => putBoat(boats[i], x, .3, z, r, 0, 0, 1.3)); setBubbles(t, V(0, 0, 0), V(60, 0, 34), 80, .8, 3.2, 100);
      heroAt(TPX + .9, TPY - TR + .1, 0, -PI / 2, { expr: 'shock', armsUp: .5 }); cam(lerpV(V(112, 92, 26), V(164, 140, 42), k), lerpV(V(30, 24, 0), V(8, 2, 0), k), 56); keyFrom(-6, 30, 10, 1.5, '#fff2d8'); rim(V(-100, 100, -60), V(0, 0, 0), 1.2, '#ffffff');
    } else if (t < 39.35) { // F4: and somebody was in it — he rises out of the foam
      const lt = t - 37.4, k = eBack(lin(.35, 1.15, lt)); bathOn(t); setBub({ y: mix(-52, 0, k), expr: lt > 1.45 ? 'joy' : 'smile', look: [0, .2], hr: Math.sin(t * 3) * .05 }); bathFoam(t, { pile: mix(16, 5, k) });
      setBubbles(t, V(-30, 0, 0), V(40, 0, 34), 90, .8, 3.4, 110, 2); cam(V(69 - lt * 2, 32, 25), V(-38, 16, 0), 56); keyFrom(-6, 20, 14, 1.5, '#fff2d8'); rim(V(-120, 100, -60), V(-38, 30, 0), 1.6, '#ffffff'); shk = lt > .35 && lt < 1.1 ? .35 : 0;
      extra = null;
    } else if (t < 40.7) { // F5: he was playing... a giant paw pushes a little red boat
      const lt = t - 39.35; bathOn(t); const bx = mix(4, 14, eIO(lin(0, 1.2, lt))), bz = 4 + Math.sin(t * 2.4) * 2; setBub({ expr: 'hum', look: [.15, .75], hp: .22, hr: Math.sin(t * 5) * .06 }); bathFoam(t, { pile: 4, clear: { x: 12, z: 6, r: 18 } });
      putBoat(gBoat, bx, .4 + Math.sin(t * 5) * .3, bz, PI / 2 + Math.sin(t * 3) * .25, Math.sin(t * 6) * .08, Math.sin(t * 5) * .08, 1.9); bLamp.visible = true; setPaw(1, V(bx - 13, 8.5, bz), V(1, -.35, 0), V(.25, 1, 0), .55); setPaw(0, V(-24, 12, 24), V(.2, -1, 0), V(1, .1, 0), .4);
      setBubbles(t, V(0, 0, 0), V(40, 0, 30), 60, .6, 2.4, 70); cam(V(62, 27, 28), V(-6, 6, 1), 56); keyFrom(-6, 16, 14, 1.5, '#fff2d8'); rim(V(-120, 100, -60), V(0, 10, 0), 1.6, '#ffffff'); gpAt(bx - 1.5, .6, bz, PI / 2, { expr: 'neutral', sit: 1 }, { s: 2.1, rod: true, two: true, foam: true });
    } else if (t < 42.45) { // F6: with Grandpa — still fishing, totally calm
      const lt = t - 40.7; bathOn(t); const bx = 14, bz = 4, y = .4 + Math.abs(Math.sin(t * 5)) * 1.1; const rock = Math.sin(t * 5) * .13; setBub({ expr: 'joy', hp: .15, x: -44 }); bathFoam(t, { bx: -44, pile: 3, clear: { x: 12, z: 6, r: 18 } });
      putBoat(gBoat, bx, y, bz, PI / 2 - .35, rock * .5, rock, 1.9); gpAt(bx - 1.2, y - .4 + .6, bz, PI / 2 - .35, { expr: 'neutral', sit: 1, yaw: lt > .7 ? .25 : 0 }, { s: 2.1, rod: true, two: true, foam: true, roll: rock }); setPaw(1, V(bx - 14, 9, bz - 1), V(1, -.2, 0), V(.3, 1, 0), .6);
      setBubbles(t, V(10, 0, 0), V(16, 0, 14), 26, .4, 1.4, 60, 2); cam(V(bx + 21, 13.5, bz + 13 - lt * .6), V(bx - 1, 9, bz), 50); keyFrom(6, 8, 8, 1.5, '#fff2d8'); rim(V(-120, 60, -60), V(bx, 8, bz), 1.8, '#ffffff');
    } else if (t < 44.0) { // F7: then he looked up
      const lt = t - 42.45, k = eIO(lin(.25, .75, lt)); bathOn(t); setBub({ expr: lt > .95 ? 'wow' : 'smile', look: [0, mix(.9, -.55, k)], hp: mix(.28, -.2, k), hr: .05 }); bathFoam(t, { pile: 4 }); setBubbles(t, V(-10, 0, 0), V(30, 0, 30), 80, .6, 2.6, 60);
      cam(V(56 - lt * 6, 42 + k * 6, 22), V(-38, 15, 0), 54); keyFrom(-6, 14, 10, 1.6, '#fff2d8'); rim(V(-120, 100, -60), V(-38, 30, 0), 1.6, '#ffffff'); shk = lt > .95 && lt < 1.15 ? .2 : 0;
    } else if (t < 46.3) { // F8: "Ooh... a new TOY!" — the paw comes for us
      const lt = t - 44.0, k = eIO(lin(.35, 2.2, lt)); bathOn(t); const talk = lt < 1.9 ? Math.abs(Math.sin(t * 9)) : 0; setBub({ x: mix(-34, -22, k), y: mix(6, 13, k), expr: 'wow', look: [.1, -.25], hp: -.12 - talk * .06, hr: Math.sin(t * 4) * .05 }); bathFoam(t, { bx: mix(-34, -22, k), pile: 4 });
      setPaw(0, V(mix(6, 34, k), mix(22, 45, k), mix(26, 17, k)), V(.8, .1, -.35), V(.35, .9, -.1), mix(.1, .55, k)); setPaw(1, V(mix(0, 18, k), mix(14, 34, k), -28), V(.8, 0, .4), V(.3, .9, .1), .2);
      heroAt(TPX + .6, TPY - TR + .1, -1.7, -PI / 2 - .15, { expr: 'shock', pitch: -.1, armsOut: .6, bob: Math.sin(t * 30) * .02 }, { blob: true }); setCrab({ pos: V(TPX + 2, TPY - TR + .1, 3.2), ry: -PI / 2, s: 1.1, lid: 0, claws: 'up', clawJ: Math.sin(t * 24) });
      setBubbles(t, V(10, 0, 0), V(30, 0, 30), 90, .6, 2.2, 60); cam(V(TPX + 12 + lt * .6, TPY + 1.6, 1.2), V(0, TPY - 14, 0), 62); keyFrom(6, 8, 8, 1.5, '#fff2d8'); rim(V(-120, 100, -60), V(TPX, TPY, 0), 1.6, '#ffffff'); shk = .05 + .1 * k;
    } else { // F9: Gerald was right — PART 2 SOON
      const lt = t - 46.3; bathOn(t); const sh = eIO(lin(0, 1.6, lt)); heroAt(TPX + .8, TPY - TR + .1, -2.0, -PI / 2, { expr: lt > 1.1 ? 'worried' : 'shock', pitch: -.18, yaw: lt > 1.1 ? .5 : 0, armsOut: .3 }, { blob: true }); setCrab({ pos: V(TPX + .2, TPY - TR + .1, 2.7), ry: -PI / 2 - (lt > .5 ? .35 : 0), s: 1.45, lid: .6, angry: .7, mouth: 'frown', claws: 'cross', look: [lt > .5 ? -.8 : 0, .3] });
      setPaw(0, V(TPX - 9, TPY + mix(27, 14.6, sh), 1), V(1, .1, 0), V(.12, -1, 0), mix(-.1, .35, sh), V(TPX - 30, TPY + 90, 14)); fx.color.set('#fff2d8'); fx.position.set(TPX - 9, TPY + 2, -4); fx.intensity = mix(22, 12, sh);
      cam(V(TPX - 33 + lt * .8, TPY + .6, 2.4), V(TPX + 1.5, TPY - 4.5, .4), 31); keyFrom(-4, 4, -3, mix(1.5, 1.0, sh), '#fff2d8'); rim(V(0, 100, -60), V(TPX, TPY, 0), 1.2, '#ffffff'); extra = badge(lin(.7, 1.1, lt)); fade = sm(2.1, 2.3, lt) * .6;
    }
    return { env: 0, post, flash, fade, extra, shk, bloomS };
  }
  return { CAPS, DURATION, SEGMENTS, frame };
}
