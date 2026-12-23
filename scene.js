// The street, the cart, the food and the crowd. Placeholder shapes until real models arrive.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BEAT, STEP, BAR, LEAD_IN, PARTS, ORDERS, FLIGHT, CLOSE, SOLO, song, soloSteps } from './song.js';
import { dish, saucer, NEIGHBOURS, modelled, HELD } from './props.js';
import { loadModels, FAIR } from './models.js';
import { Fair, Sparks } from './fair.js';
import { bake, paint, swarm } from './batch.js';
import { CROWD, typeAt, crowdMesh, recordDance } from './crowd.js';
const STALL = { icecart: 0, noodlestall: 1, taxistand: 2, speakers: 3, sleepdog: 4 }; // each neighbour's own corner of the soi, by band seat
const STALL_AT = { icecart: [-5.5, 0, -7.9, .45], noodlestall: [-3.7, 0, -9.7, .25], taxistand: [5.7, 0, -9.3, -.3], speakers: [2.9, 0, -9.4, -.2], sleepdog: [-2.75, 4.09, -.85, .25] }; // x, y, z, turn: in the gaps between the neighbours as the camera sees them; the dog naps on the cart roof across from the cat
const FEST = ['lantern', 'cat', 'fruitcart', 'garland', 'balloons']; // they arrive for the last order and stay for the party
const STREET = ['house0', 'house1', 'house2', 'pole', 'tuktuk', 'table', 'stool', 'caddy', 'stove', 'plant'];

export const LANE_COLORS = ['#ff7a3d', '#ffc83d', '#4fe0c0'];
const BEAM = ['#ff2fa0', '#12c8ff', '#ffa51f', '#a04bff'].map(c => new THREE.Color(c)); // party beams: greens and pale tones turn grey against the blue street
const X = [-2.05, 0, 2.05], TOP = 1.0, FAIR_DISH = 5; // the fair's five dishes come after the soi's five
const SEAT = [[-3.85, 0, -1.6], [-1.03, 0, -1.6], [1.03, 0, -2], [3.85, 0, -1.6], [0, 4.1, -.72]], PLATE = [1.03, TOP, .82]; // where neighbours stand, where the dish is put together
const MOUTH = [1.72, 1.56, 1.5];
const LOOK = new THREE.Vector3();
const CART_AT = [.32, -.3, .05]; // where the Hyper3D cart body stands: its worktop meets TOP
const AIM = [[1.74, .62], [1.66, .86], [1.42, .56]]; // height and radius of each station's rim, where the timing rings sit         // height where things land
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); return o; };
const rnd = (a, b) => a + Math.random() * (b - a);
// Shadows: one material for each kind of figure. The renderer's own shared one is rebuilt whenever the drawing order brings a new mix of kinds, which froze a frame mid-song.
const CAST = [0, 1, 2].map(() => new THREE.MeshDepthMaterial()), shade = o => { if (o.isMesh && o.castShadow) o.customDepthMaterial ??= CAST[o.isSkinnedMesh ? 1 : o.isInstancedMesh ? 2 : 0]; };
// paint a copy of a shape and move it into place, ready to be merged with others
const part = (geo, color, x = 0, y = 0, z = 0, rx = 0) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(), c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.rotateX(rx); g.translate(x, y, z); return g; };
const NOBODY = new THREE.Matrix4().makeScale(0, 0, 0);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = k => k * k * (3 - 2 * k), NIGHT = { soi: ['#1b1a3d', '#2a2350', '#3a3560'], fair: ['#331a52', '#6b3a74', '#54405e'] }; // sky, haze, ground

export class Scene {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    const s = this.s = new THREE.Scene(); s.background = new THREE.Color('#1b1a3d'); s.fog = new THREE.Fog('#2a2350', 11, 30);
    this.cam = new THREE.PerspectiveCamera(42, 1, .1, 60);
    s.add(this.hemi = new THREE.HemisphereLight('#a9b0ff', '#8a4a58', 1.9));
    const key = this.key = new THREE.SpotLight('#ffd9a0', 90, 18, .95, .6, 1.6); key.position.set(0, 5.6, 2.6); key.target.position.set(0, .6, -.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; key.shadow.autoUpdate = false; this.shade = 0; this.shadeGap = 0; s.add(key, key.target);
    const back = new THREE.PointLight('#ff5fa2', 26, 14, 1.7); back.position.set(-6, 4.4, -7.5); this.warmLamp = new THREE.Color('#ffb35c'); s.add(back);
    const back2 = new THREE.PointLight('#39d6ff', 26, 14, 1.7); back2.position.set(6, 4.4, -8); s.add(back2); this.backs = [back, back2]; this.backCol = this.backs.map(l => l.color.clone()); this.backAt = this.backs.map(l => l.position.clone());
    { // party beams: four soft light cones sweeping up from behind the crowd in the dance parts, a new colour every beat
      const gc = document.createElement('canvas'); gc.width = 4; gc.height = 64; const gk = gc.getContext('2d'), gg = gk.createLinearGradient(0, 0, 0, 64); gg.addColorStop(0, '#000'); gg.addColorStop(.75, '#fff'); gg.addColorStop(1, '#fff'); gk.fillStyle = gg; gk.fillRect(0, 0, 4, 64);
      const geo = new THREE.CylinderGeometry(1.15, .1, 10, 20, 1, true); geo.translate(0, 5, 0); const fade = new THREE.CanvasTexture(gc);
      this.beams = [-6.5, -2.4, 2.4, 6.5].map((x, i) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#fff', alphaMap: fade, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(x, .3, -9.6); m.visible = false; m.renderOrder = 5; s.add(m); return m; });
    }
    this.bg0 = s.background.clone(); this.pipCam = new THREE.PerspectiveCamera(34, 1.5, .3, 40); this.pip = null; this.darkOn = false; this.darkT = 0; this.relit = 0; // the close-up of a neighbour who joins, and the power cut
    this.camP = new THREE.Vector3(); this.camL = new THREE.Vector3(); this.cut = { to: 'title', t: 1, d: 1, p: new THREE.Vector3(), l: new THREE.Vector3(), s: 1 }; this.shift = 0; this.hushK = 0; this.lampK = 1; this.soloK = 0; this.soiOnly = []; this.stage = 0; // the camera shots (film), a street gone quiet, Grandpa alone in the dark, and which stage stands behind the cart
    this.street(); this.cart(); this.settle(); this.stations(); this.rainFx(); this.crowdFx(); this.soiBand();
    this.fair = new Fair(this); this.sparks = new Sparks(s); this.food = new Map(); this.bits = []; this.kickAmt = 0; this.rain = 0; this.rainTo = 0;
    const hc = document.createElement('canvas'); hc.width = hc.height = 64; const hk = hc.getContext('2d'), hg = hk.createRadialGradient(32, 32, 8, 32, 32, 31); hg.addColorStop(0, '#fff'); hg.addColorStop(.55, '#ffffffb0'); hg.addColorStop(1, '#fff0'); hk.fillStyle = hg; hk.fillRect(0, 0, 64, 64);
    this.haloMat = LANE_COLORS.map(c => new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), color: c, transparent: true, opacity: .55, depthWrite: false, fog: false }));
    const tg = new THREE.TorusGeometry(.1, .035, 6, 14), tm = mat('#ffdf8a', { emissive: '#8a6a20', emissiveIntensity: .7 }); this.tailS = swarm(tg, tm, 30); this.tail = this.tailS.items; s.add(this.tailS); // long noodles behind a hold
    this.foodMat = paint({ roughness: .75 }); this.pool = Array.from({ length: 9 }, (_, i) => Array.from({ length: 3 }, () => { const g = this.buildFood(Math.floor(i / 3), i % 3); g.visible = false; return g; }));
    const bitGeo = new THREE.IcosahedronGeometry(.05, 0), bitMat = [...LANE_COLORS, '#fff6dd'].map(c => new THREE.Color(c)); this.bitMat = bitMat; this.bitI = 0;
    this.bitS = swarm(bitGeo, new THREE.MeshBasicMaterial(), 72, '#fff'); this.bitPool = this.bitS.items; s.add(this.bitS);
    this.resize(); this.crowdIn(18); this.loadModels();
    this.cam.position.copy(this.base); this.cam.lookAt(this.look); this.warm = r.compileAsync(s, this.cam).catch(() => {}); // the graphics card gets ready while the models download. Drawing right here instead held the whole page for three seconds on a first visit
  }

  street() {
    const s = this.s, old = this.old = {}; for (const k of ['house', 'table', 'stool', 'caddy']) s.add(old[k] = new THREE.Group()); this.houseAt = []; // simple shapes a Hyper3D piece can replace (placeStreet)
    const road = this.road = mesh(new THREE.PlaneGeometry(60, 40), mat('#3a3560', { roughness: .8 }), 0, 0, -10); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; s.add(road);
    const walls = ['#8c4a5e', '#3f6f86', '#a8703f', '#5d5492', '#3c7a68', '#9a4f48'];
    const panes = [];
    for (let i = 0; i < 9; i++) {
      const w = 3.1, h = 4.4 + (i * 37 % 5) * .75, x = (i - 4) * 3.25, g = new THREE.Group(); g.position.set(x, 0, -13 - Math.abs(i - 4) * -.55);
      g.add(mesh(new THREE.BoxGeometry(w, h, 2), mat(walls[i % 6]), 0, h / 2, 0));
      g.add(mesh(new THREE.BoxGeometry(w * .82, 1.7, .1), mat(i % 2 ? '#c9c3b4' : '#6d7f92', { metalness: .4, roughness: .5 }), 0, .95, 1.02)); // roller shutter
      const aw = mesh(new THREE.BoxGeometry(w * .95, .07, 1), mat(['#ff5fa2', '#2fb6a0', '#ffc83d'][i % 3]), 0, 2.1, 1.45); aw.rotation.x = .28; g.add(aw);
      for (let f = 0; f < 2; f++) for (const wx of [-.75, .75]) { panes.push([g.position.x + wx, 3 + f * 1.35, g.position.z + 1]); }
      old.house.add(g); this.houseAt.push([x, g.position.z + 1, i * 37 % 5]);
    }
    const pane = (list, o) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.72, .82, .08), mat('#ffcf7a', o), list.length); list.forEach((p, i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p))); m.frustumCulled = false; s.add(m); this.soiOnly.push(m); return m; };
    this.lit = pane(panes, { emissive: '#ffb347', emissiveIntensity: 1.1 }); this.dark = pane([...panes].reverse(), {}); this.panes = panes.length; // the first ones light up, the rest stay dark
    // bulbs on wires across the street
    this.bulbs = [0, 1, 2, 3, 4, 5].map(i => mat('#fff0c8', { emissive: ['#ffb84d', '#ff6f91', '#58e0d0'][i % 3], emissiveIntensity: 2 })); const strung = this.bulbs.map(() => []), bg = new THREE.SphereGeometry(.085, 10, 8);
    const wire = [];
    for (const [z, y] of [[-3.2, 4.2], [-6.4, 4.7], [-9.6, 5.1]]) {
      const pts = [];
      for (let i = 0; i <= 16; i++) { const k = i / 16, p = new THREE.Vector3((k - .5) * 17, y - Math.sin(k * Math.PI) * .75, z); pts.push(p); strung[i % 6].push(bg.clone().translate(p.x, p.y - .1, p.z)); }
      for (let i = 0; i < 16; i++) wire.push(pts[i], pts[i + 1]);
    }
    s.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wire), new THREE.LineBasicMaterial({ color: '#15122b' })));
    strung.forEach((l, i) => s.add(new THREE.Mesh(mergeGeometries(l), this.bulbs[i])));
    // plastic tables and stools
    for (const [x, z] of [[-4.6, -3.8], [4.7, -4.1], [-6.3, -7], [6.2, -7.4]]) {
      old.table.add(mesh(new THREE.CylinderGeometry(.62, .62, .05, 20), mat('#f2f2ee'), x, .72, z), mesh(new THREE.CylinderGeometry(.05, .07, .7, 8), mat('#888'), x, .36, z));
      for (const a of [.4, 2.4, 4.4]) old.stool.add(mesh(new THREE.CylinderGeometry(.16, .23, .42, 12), mat(x < 0 ? '#e8404f' : '#2f7de0'), x + Math.cos(a) * .95, .21, z + Math.sin(a) * .95));
    }
  }

  // everything that never moves becomes a few big meshes
  settle() {
    const mine = new Set(); for (const g of Object.values(this.old)) g.traverse(o => mine.add(o));
    const kinds = new Map(); this.s.traverse(o => { const m = o.material; if (o.isMesh && !mine.has(o) && !o.isInstancedMesh && m.isMeshStandardMaterial && !m.map && !o.receiveShadow && !this.bulbs.includes(m)) { const k = m.metalness + '|' + m.roughness; kinds.set(k, [...(kinds.get(k) || []), o]); } });
    for (const l of kinds.values()) { const { metalness, roughness } = l[0].material; bake(this.s, o => l.includes(o), paint({ metalness, roughness })); }
    for (const g of Object.values(this.old)) bake(g, o => o.isMesh, paint({ roughness: .75 }));
  }

  cart() {
    const c = this.cartG = new THREE.Group(); this.s.add(c);
    const steel = mat('#c8d0d6', { metalness: .55, roughness: .32 }), worn = mat('#55466b', { metalness: .25, roughness: .55 });
    const top = mesh(new THREE.BoxGeometry(6.9, .12, 2.3), worn, 0, TOP - .06, .1); top.receiveShadow = true; c.add(top);
    const cloth = document.createElement('canvas'); cloth.width = cloth.height = 64; const k = cloth.getContext('2d'); k.fillStyle = '#ff4f79'; k.fillRect(0, 0, 64, 64); k.fillStyle = '#ffd2dc'; k.fillRect(0, 0, 32, 32); k.fillRect(32, 32, 32, 32);
    const tex = new THREE.CanvasTexture(cloth); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(14, 2.2); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter;
    const front = mesh(new THREE.BoxGeometry(6.9, 1.1, .06), new THREE.MeshStandardMaterial({ map: tex, roughness: .6 }), 0, .4, 1.26), rail = mesh(new THREE.BoxGeometry(6.96, .07, .08), steel, 0, TOP - .02, 1.27);
    c.add(front, rail); this.cartBody = [top, front, rail]; // the Hyper3D cart takes their place (loadModels)
    for (const x of [-3.35, 3.35]) c.add(mesh(new THREE.CylinderGeometry(.045, .045, 3.1, 8), steel, x, 2.5, -.85));
    const roof = mesh(new THREE.BoxGeometry(7.3, .1, 1.5), mat('#12a08c'), 0, 4.02, -.75); roof.rotation.x = .14; c.add(roof);
    for (let i = 0; i < 15; i++) c.add(mesh(new THREE.ConeGeometry(.24, .3, 3), mat(i % 2 ? '#ffc83d' : '#12a08c'), -3.4 + i * .486, 3.74, -.05).rotateX(Math.PI));
    // things hanging from the rail
    const hang = [['#6d4a7d', -3.15], ['#cfc3a8', -1.2], ['#cfc3a8', 1.2], ['#6d4a7d', 3.15]]; // kept off the paths the food falls along
    for (const [col, x] of hang) for (let j = 0; j < 4; j++) c.add(mesh(new THREE.SphereGeometry(.085, 8, 6), mat(col), x + (j % 2) * .07, 3.5 - j * .13, -.55));
    // jars along the back edge
    for (let i = 0; i < 4; i++) { const x = [-3.2, -2.83, 2.83, 3.2][i]; this.old.caddy.add(mesh(new THREE.CylinderGeometry(.15, .15, .36, 14), mat(['#d94b2b', '#7aa63c', '#e0b050', '#f4efe0'][i]), x, TOP + .18, .92), mesh(new THREE.CylinderGeometry(.16, .16, .06, 14), mat('#e8404f'), x, TOP + .39, .92)); }
  }

  stations() {
    this.st = []; this.rings = [];
    const lathe = (pts, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 32), m);
    const add = (i, ...o) => { const g = new THREE.Group(); g.position.set(X[i], TOP, .05); g.add(...o); g.traverse(n => { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); this.s.add(g); this.st.push({ g, hit: 0, miss: 0 }); return g; };
    // clay mortar and wooden pestle
    const clay = mat('#b5653c', { side: THREE.DoubleSide }), wood = mat('#d9a05f');
    this.pestle = new THREE.Group(); this.pestle.add(mesh(new THREE.CylinderGeometry(.1, .15, 1.15, 14), wood, 0, .55, 0), mesh(new THREE.SphereGeometry(.14, 14, 10), wood, 0, 1.15, 0)); this.pestle.rotation.z = -.32;
    add(0, lathe([[0, 0], [.4, 0], [.43, .08], [.33, .2], [.4, .42], [.56, .74], [.5, .74], [.34, .42], [0, .3]], clay), this.pestle);
    // wok on a burner
    this.wok = new THREE.Group(); this.wok.add(lathe([[0, 0], [.3, .03], [.58, .16], [.8, .38], [.77, .4], [.55, .2], [.28, .07], [0, .05]], mat('#4a4f5c', { metalness: .7, roughness: .35, side: THREE.DoubleSide })));
    const handle = mesh(new THREE.CylinderGeometry(.05, .06, .62, 10), wood, .98, .44, .28); handle.rotation.set(.3, 0, -1.25); this.wok.add(handle); this.wok.position.y = .34;
    const burner = this.burner = mesh(new THREE.TorusGeometry(.4, .07, 8, 24), mat('#2a2c36', { metalness: .6 }), 0, .08, 0); burner.rotation.x = Math.PI / 2;
    add(1, burner, this.wok);
    this.fire = swarm(new THREE.ConeGeometry(.085, .42, 9), new THREE.MeshBasicMaterial({ transparent: true, opacity: .92 }), 9, '#fff'); this.flames = this.fire.items; this.st[1].g.add(this.fire);
    this.flames.forEach((f, i) => { const a = i / 9 * Math.PI * 2; f.position.set(Math.cos(a) * .36, .2, Math.sin(a) * .36); f.colour = new THREE.Color(i % 2 ? '#ffc02e' : '#ff5a14'); f.visible = true; });
    // counter bell
    const brass = mat('#f2b632', { metalness: .35, roughness: .3, emissive: '#6b3f00', emissiveIntensity: .45 });
    this.bell = new THREE.Group(); this.bell.add(lathe([[.44, .06], [.48, .06], [.45, .16], [.3, .36], [.06, .45], [0, .46]], brass), mesh(new THREE.CylinderGeometry(.05, .05, .12, 10), brass, 0, .5, 0), mesh(new THREE.SphereGeometry(.07, 12, 8), brass, 0, .58, 0));
    add(2, mesh(new THREE.CylinderGeometry(.54, .58, .08, 28), mat('#3a2a22'), 0, .04, 0), this.bell);
    this.st.forEach((st, i) => { const ring = (a, b, o) => { const r = mesh(new THREE.RingGeometry(a, b, 56), new THREE.MeshBasicMaterial({ color: LANE_COLORS[i], transparent: true, opacity: o, depthWrite: false, toneMapped: false }), X[i], TOP + .014, .12); r.rotation.x = -Math.PI / 2; this.s.add(r); return r; }; st.base = ring(.8, .84, .55); st.base.visible = false; }); // the rim line below does this job now; two sets of circles read as noise
    // when to press: a thin line lying on each station's rim, and one ring per falling food that shrinks onto it at the moment to press.
    // Flat on the rim (not facing the camera) so they read as the mortar's mouth and never cover the cooks or the food (a player found upright ones too heavy).
    const flat = { transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }, aimGeo = new THREE.RingGeometry(.95, 1, 64), closeGeo = new THREE.RingGeometry(.9, 1, 64); // the closing ring twice as thick as before: a phone player found the meeting hard to judge
    this.laneCol = LANE_COLORS.map(c => new THREE.Color(c)); this.cream = new THREE.Color('#fff6e0');
    this.aim = AIM.map(([y, r], i) => { const m = new THREE.Mesh(aimGeo, new THREE.MeshBasicMaterial({ color: '#fff6e0', opacity: .3, ...flat })); m.position.set(X[i], y, .05); m.rotation.x = -Math.PI / 2; m.scale.setScalar(r); m.userData.r = r; m.renderOrder = 20; this.s.add(m); return m; });
    this.closing = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(closeGeo, new THREE.MeshBasicMaterial({ ...flat })); m.rotation.x = -Math.PI / 2; m.renderOrder = 21; m.visible = false; this.s.add(m); return m; });
  }

  makeFood(note) {
    const k = Math.floor(note.t * 7.3) % 3, key = note.lane * 3 + k, g = this.pool[key].pop() || this.buildFood(note.lane, k);
    g.userData = { key, from: new THREE.Vector3(X[note.lane] * 1.22 + rnd(-.25, .25), 3.3, -.25), spin: rnd(3, 6), dead: 0 }; g.visible = true; g.scale.setScalar(.01);
    return g;
  }
  buildFood(lane, k) {
    const g = new THREE.Group(), note = { lane }, made = this.foodModel?.[lane * 3 + k]; g.kind = lane * 3 + k; (this.foods ??= []).push(g);
    if (made) g.add(made.clone());
    else if (note.lane === 0) {
      if (k === 0) g.add(mesh(new THREE.SphereGeometry(.2, 14, 10), mat('#8fd14f', { emissive: '#2b5a10', emissiveIntensity: .5 })));
      else if (k === 1) { const c = mesh(new THREE.ConeGeometry(.1, .52, 10), mat('#ff3b30', { emissive: '#7a0d08', emissiveIntensity: .6 })); g.add(c, mesh(new THREE.CylinderGeometry(.03, .03, .14, 6), mat('#4c9a2a'), 0, -.31, 0)); }
      else for (let i = 0; i < 3; i++) g.add(mesh(new THREE.SphereGeometry(.13, 10, 8), mat('#fff3d6', { emissive: '#5a4a2a', emissiveIntensity: .4 }), Math.cos(i * 2.1) * .11, 0, Math.sin(i * 2.1) * .11));
    } else if (note.lane === 1) {
      if (k === 0) { g.add(mesh(new THREE.TorusGeometry(.17, .085, 10, 18, 4.3), mat('#ff8a5c', { emissive: '#7a2a10', emissiveIntensity: .5 }))); }
      else if (k === 1) g.add(mesh(new THREE.CylinderGeometry(.26, .24, .05, 18), mat('#fffaf0')), mesh(new THREE.SphereGeometry(.11, 12, 8), mat('#ffb300', { emissive: '#7a4a00', emissiveIntensity: .6 }), 0, .04, 0));
      else for (let i = 0; i < 4; i++) { const t = mesh(new THREE.TorusGeometry(.16, .03, 6, 18), mat('#ffe6a3', { emissive: '#6a5520', emissiveIntensity: .4 })); t.rotation.set(i, i * 1.7, 0); g.add(t); }
    } else {
      g.add(mesh(new THREE.CylinderGeometry(.3, .17, .16, 22), mat('#2f7de0')), mesh(new THREE.SphereGeometry(.2, 12, 8), mat(['#ff9a3d', '#ffe08a', '#ff6a4a'][k], { emissive: '#5a2a08', emissiveIntensity: .5 }), 0, .08, 0), mesh(new THREE.SphereGeometry(.07, 8, 6), mat('#59b84a'), .08, .26, 0));
    }
    if (!made) bake(g, () => true, this.foodMat).castShadow = true;
    const halo = new THREE.Sprite(this.haloMat[lane]); halo.scale.setScalar(.95); halo.renderOrder = -1; g.add(halo); // lifts the food off the background
    g.traverse(shade); this.s.add(g); return g;
  }
  drop(g) { g.visible = false; this.pool[g.userData.key].push(g); }

  hit(lane, note, quality) {
    const st = this.st[lane]; st.hit = 1; this.kickAmt = quality === 2 ? 1 : .5;
    const g = note && this.food.get(note); if (g) { this.drop(g); this.food.delete(note); }
    if (note) this.burst(lane, quality === 2 ? 12 : 6);
  }
  burst(lane, count) {
    for (let i = 0; i < count; i++) { const b = this.bitPool[this.bitI++ % this.bitPool.length]; b.colour = this.bitMat[i % 3 ? lane : 3]; b.position.set(X[lane], MOUTH[lane], .05); b.visible = true; b.userData = { v: new THREE.Vector3(rnd(-2, 2), rnd(1.8, 4.6), rnd(-1.2, 1.4)), t: 0 }; if (!this.bits.includes(b)) this.bits.push(b); }
  }
  miss(note) { this.st[note.lane].miss = 1; const g = this.food.get(note); if (g) { g.userData.dead = .001; g.userData.v = new THREE.Vector3((note.lane - 1 || (Math.random() < .5 ? -1 : 1)) * rnd(1.2, 2), 2.4, 1.6); } }

  crowdFx() {
    this.people = []; const skin = ['#e0a878', '#c98a5a', '#f0c498', '#a86f48'], shirt = ['#ff5f7e', '#ffc83d', '#39c6b0', '#6a7dff', '#ff8a3d', '#f4efe6', '#b46bff'];
    const body = new THREE.CapsuleGeometry(.24, .5, 4, 12), head = new THREE.SphereGeometry(.2, 14, 12), hair = new THREE.SphereGeometry(.215, 14, 10, 0, Math.PI * 2, 0, 1.75), arm = new THREE.CapsuleGeometry(.06, .36, 3, 8), leg = new THREE.CapsuleGeometry(.08, .3, 3, 8), eye = new THREE.SphereGeometry(.026, 8, 6);
    arm.translate(0, -.2, 0);
    const painted = mat('#ffffff', { vertexColors: true });
    for (let i = 0; i < 30; i++) {
      const row = Math.floor(i / 10), col = i % 10, side = col % 2 ? 1 : -1, g = new THREE.Group();
      const sc = shirt[(i * 5 + row) % 7], kc = skin[(i * 3) % 4], hc = ['#1d1626', '#3a2418', '#15151f', '#5a3a28', '#c8c4cc'][(i * 7) % 5], armG = part(arm, sc);
      const L = mesh(armG, painted, -.27, .98, 0), R = mesh(armG, painted, .27, .98, 0);
      g.add(L, R, mesh(mergeGeometries([part(body, sc, 0, .74, 0), part(head, kc, 0, 1.34, 0), part(hair, hc, 0, 1.36, -.02, -.35), part(leg, '#2c2b4a', -.1, .22, 0), part(leg, '#2c2b4a', .1, .22, 0), part(eye, '#1d1430', -.07, 1.34, .19), part(eye, '#1d1430', .07, 1.34, .19)]), painted));
      g.scale.setScalar(rnd(.86, 1.12));
      g.userData = { home: new THREE.Vector3(side * (.45 + Math.floor(col / 2) * .98) + (row % 2) * .35 + rnd(-.12, .12), 0, -3.35 - row * 1.1 + rnd(-.15, .15)), away: side * rnd(12, 15), k: 0, off: rnd(-.06, .06), shirt: new THREE.Color(sc), L, R, hop: rnd(.7, 1.2) };
      g.visible = false; this.people.push(g); this.s.add(g);
    }
    this.crowd = 0;
  }

  soiBand() {
    this.band = NEIGHBOURS.map((make, i) => { const n = make(), [x, , z] = SEAT[i]; n.g.scale.setScalar(i === 4 ? 1 : 1.22); n.g.position.set(x, 0, z); n.g.visible = false; n.k = 0; n.far = i === 4 ? 0 : x < 0 ? -9 : 9; n.note = 0; this.s.add(n.g); return n; });
    this.dishes = Array.from({ length: 10 }, (_, i) => { const g = dish(i); g.position.set(...PLATE); this.s.add(g); return g; }); this.cooking = -1; this.serving = [];
    const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'); k.font = '52px serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineWidth = 7; k.strokeStyle = '#2a1634'; k.strokeText('\u266a', 32, 34); k.fillStyle = '#fff6e0'; k.fillText('\u266a', 32, 34);
    const map = new THREE.CanvasTexture(c); this.notesUp = Array.from({ length: 20 }, () => { const n = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false })); n.visible = false; n.userData.t = 9; this.s.add(n); return n; }); this.noteI = 0;
  }
  setDish(i) { this.cooking = i < 0 ? -1 : i + (song.fair ? FAIR_DISH : 0); const g = this.dishes[this.cooking]; if (g) { g.position.set(...PLATE); g.scale.setScalar(1); g.visible = true; g.userData.layers.forEach((l, j) => { l.userData.k = j ? 0 : 1; }); if (g.userData.final) g.userData.final.userData.k = 0; } }
  serve({ i, n, joins }, close) { this.serving.push({ g: this.dishes[i + (song.fair ? FAIR_DISH : 0)], to: SEAT[n], who: n, t: 0, ok: joins }); if (joins && close) this.spot(n); } // close: with a close-up in the corner
  // A short close-up in a corner, like a TV insert, while the player keeps cooking: the dish lands in their hands and they start to play.
  spot(i) { const n = this.band[i]; if (!n) return; this.pip = { i, t: 0, at: null, box: new THREE.Box3().setFromObject(n.g) }; /* the quick box: the exact one walks every skinned vertex and stalls a frame */}
  // Where the close-up may go: a tall card right of the falling food, or a wide one above it, whichever is bigger. No room (a square window): none.
  pipPlace() {
    const W = innerWidth, H = innerHeight, v = new THREE.Vector3(), r = new THREE.Vector3(), box = [], low = id => { const e = document.getElementById(id); return e ? e.offsetTop + e.offsetHeight : 0; };
    for (const lane of [0, 1, 2]) for (const off of [-.25, .25]) for (let j = 1; j <= 20; j++) { const q = j / 20; this.path(v, lane, FLIGHT * (1 - q), X[lane] * 1.22 + off); r.copy(v); r.x += .5 * Math.min(1, q * 5); v.project(this.cam); r.project(this.cam); const R = Math.abs(r.x - v.x) * W / 2; box.push([(v.x + 1) * W / 2, (1 - v.y) * H / 2, R]); }
    const gap = 14, pts = document.getElementById('points'), hud = Math.max(pts.offsetTop + document.getElementById('score').offsetHeight + 26, low('pauseBtn')) + 14, /* 26: the combo line, which is empty when a streak has not started */ right = Math.max(...box.map(([x, , R]) => x + R)) + 10, out = [];
    { const w = Math.min(300, W - gap - right), h = Math.min(w * 1.15, H * .5); if (w >= 96) out.push([W - gap - w, hud, w, h]); }
    { const y = (W / H <= 1.25 || (H <= 520 && W < 600) ? low('banner') : Math.max(hud, low('banner'))) + 12; for (let h = Math.min(290, H * .4); h >= 72; h -= 4) { const w = Math.min(h * 1.5, W - 2 * gap), x = W - gap - w; if (box.every(([a, b, R]) => a + R < x || b - R > y + h + 6)) { out.push([x, y, w, h]); break; } } }
    return out.sort((a, b) => b[2] * b[3] - a[2] * a[3])[0]?.map(Math.round) || null;
  }
  drawPip(dt) {
    const P = this.pip, el = document.getElementById('pip'); if (!P) return; P.t += dt; const DUR = 3.6;
    if (P.t > DUR || !this.band[P.i].g.visible) { this.pip = null; el?.classList.remove('in'); return; }
    const W = innerWidth, H = innerHeight; if (P.W !== W || P.H !== H) { P.at = this.pipPlace(); P.W = W; P.H = H; } if (!P.at) { el?.classList.remove('in'); return; }
    const [x0, y0, w0, h0] = P.at, k = Math.min(1, P.t / .25, (DUR - P.t) / .2), e = 1 - Math.pow(1 - k, 3), w = Math.max(2, Math.round(w0 * e)), h = Math.max(2, Math.round(h0 * e)), x = Math.round(x0 + (w0 - w) / 2), y = Math.round(y0 + (h0 - h) / 2);
    if (el) { el.classList.add('in'); el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; }
    const b = P.box, c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), n = this.band[P.i].g.position, tall = Math.max(z.y, z.x * .8), dog = P.i === 4, open = .306 * Math.max(1, 1.08 * h0 / w0); // open: half the height of the picture at arm's length. A tall card sees more body, so the face still fits across
    const aim = new THREE.Vector3(n.x, dog ? SEAT[4][1] + .64 : b.min.y + z.y * .74, n.z), D = dog ? .42 / open : tall * .64 + .45, side = dog ? 0 : -Math.sign(n.x || 1) * .32, drift = P.t * .05; // close, from behind the counter, so the stations never block the face
    this.pipCam.aspect = w0 / h0; this.pipCam.fov = 2 * Math.atan(open) * 180 / Math.PI; this.pipCam.updateProjectionMatrix();
    this.pipCam.position.set(aim.x + side * D + drift * Math.sign(side || 1), aim.y + .18, aim.z + D * .95 - drift); this.pipCam.lookAt(aim);
    const r = this.r; r.setScissorTest(true); r.setScissor(x, H - y - h, w, h); r.setViewport(x, H - y - h, w, h); const flying = [...this.serving.map(d => d.g), ...this.food.values(), ...this.closing, this.tailS].filter(o => o.visible); flying.forEach(o => { o.visible = false; }); /* the dish on its way and the food falling to the bell would cross the face */ r.render(this.s, this.pipCam); flying.forEach(o => { o.visible = true; }); r.setScissorTest(false); r.setViewport(0, 0, W, H);
  }
  neighbours(dt, beat, st) {
    const g = this.dishes[this.cooking];
    const done = g?.userData.final; if (done) { const u = done.userData; u.k += ((st.cooked > .68 ? 1 : 0) - u.k) * Math.min(1, dt * 9); done.visible = u.k > .4; done.scale.setScalar(u.k); } // the finished plate replaces the layers
    if (g) g.userData.layers.forEach((l, j) => { const on = j === 0 || st.cooked > [0, .12, .4, .68][j]; l.userData.k += ((on ? 1 : 0) - l.userData.k) * Math.min(1, dt * 9); l.visible = l.userData.k > .02 && !done?.visible; l.scale.setScalar(Math.max(.01, l.userData.k)); });
    for (let i = this.serving.length; i--;) { // the finished plate flies to whoever ordered it
      const v = this.serving[i]; v.t += dt * 1.3; const e = Math.min(1, v.t), [x, y, z] = v.to;
      if (v.ok) { v.g.position.set(THREE.MathUtils.lerp(PLATE[0], x, e), THREE.MathUtils.lerp(TOP, y + (y ? .5 : 1.75 + this.lift[v.who]), e) + Math.sin(e * Math.PI) * .9, THREE.MathUtils.lerp(PLATE[2], z + .5, e)); v.g.scale.setScalar(v.t < 1 ? 1 : Math.max(.01, 1 - (v.t - 1) * 2.2)); }
      else { v.g.position.x = PLATE[0] + v.t * v.t * 5; v.g.position.y = TOP - v.t * v.t * 2; }
      if (v.t > 1.45) { v.g.visible = false; this.serving.splice(i, 1); }
    }
    const step = beat * 4, inBar = ((step % 16) + 16) % 16, title = st.order < 0 && !st.live;
    this.band.forEach((n, i) => {
      const live = !!st.playing[i], waiting = (st.live && ORDERS[st.order]?.n === i) || st.stay === i, want = live || waiting ? 1 : 0, alone = st.solo >= 0; n.k += Math.sign(want - n.k) * Math.min(Math.abs(want - n.k), dt * .8); n.g.visible = n.k > .001; if (!n.g.visible) return;
      let ago = 99; for (const p of alone && i === 3 ? soloSteps(Math.floor(st.solo / BAR)) : PARTS[i]) if (!alone || inBar >= p) ago = Math.min(ago, (inBar - p + 16) % 16); const sounding = live && (title || step >= LEAD_IN * 16) && (!alone || i === 3 || st.solo > BAR * 3), hit = sounding ? Math.max(0, 1 - ago * STEP / .22) : 0;
      if (sounding && ago < n.ago - .5 && n.k > .9 && !title) { const s = this.notesUp[this.noteI++ % this.notesUp.length]; s.userData.t = 0; s.userData.x = n.g.position.x + rnd(-.3, .3); s.userData.y = SEAT[i][1] + (i === 4 ? 1 : 2.15 + this.lift[i]); s.position.z = SEAT[i][2] + .3; s.visible = true; } n.ago = ago;
      const e = 1 - Math.pow(1 - n.k, 2), [x, y, z] = SEAT[i], bob = still || st.dance ? 0 : live && !(alone && st.solo < BAR * 3) ? Math.abs(Math.sin(beat * Math.PI)) * .1 : 0;
      if (i === 4) n.g.position.set(x, y - (1 - e) * 1.2 + bob, z - (1 - e) * 1.2); else n.g.position.set(THREE.MathUtils.lerp(n.far, x, e), this.lift[i] + bob + (n.k < .98 ? Math.abs(Math.sin(n.k * 22)) * .08 : 0), z);
      n.g.rotation.y = i === 4 ? 0 : n.k < .98 ? Math.sign(n.far) * (want ? -1 : 1) * .9 * (1 - e) : Math.sin(beat * Math.PI / 2) * (live ? .16 : .04); n.move(hit, beat, live && !(alone && st.solo < BAR * (i === 3 ? 1.45 : 3)), !!st.dance && !still, dt);
    });
    for (const s of this.notesUp) if (s.visible) { const u = s.userData; u.t += dt; s.position.x = u.x + Math.sin(u.t * 5) * .08; s.position.y = u.y + u.t * .9; s.material.opacity = Math.max(0, 1 - u.t / .9); s.scale.setScalar(.34); if (u.t > .9) s.visible = false; }
  }
  // how far a note at time t is along its path, and where that is
  path(v, lane, left, fromX) { const e = Math.min(1 - left / FLIGHT, 1.1), k = Math.max(0, e); return v.set(THREE.MathUtils.lerp(fromX, X[lane], k), THREE.MathUtils.lerp(3.3, MOUTH[lane], k) + Math.sin(Math.min(k, 1) * Math.PI) * .85, THREE.MathUtils.lerp(-.25, .05, k)); }

  rainFx() {
    const n = 420, p = new Float32Array(n * 6); this.drops = p;
    for (let i = 0; i < n; i++) { const x = rnd(-9, 9), y = rnd(0, 8), z = rnd(-12, -1.6); p.set([x, y, z, x - .03, y + .34, z], i * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.rainL = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#a9c4ff', transparent: true, opacity: 0 })); this.rainL.frustumCulled = false; this.s.add(this.rainL);
  }

  // swap a finished crowd model in for everyone of that type
  dress(name, m, slot) {
    const who = this.people.filter((_, i) => CROWD[typeAt(i)] === name), o = crowdMesh(m, slot, who.length);
    who.forEach((g, k) => { g.clear(); this.s.remove(g); g.userData.shirt.toArray(o.userData.tint.array, k * 3); }); (this.troupe ??= []).push({ o, who }); this.s.add(o); this.placeCrowd();
    (this.dances ??= []).push(recordDance(m, (m.userData.clips || []).find(c => c.name.endsWith(slot.dance))).then(d => { if (!d) return; const u = o.userData.u; u.uVat.value = d.tex; this.r.initTexture(d.tex); u.uVatSize.value.copy(d.size); o.userData.loop = d.length; })); // for the street party at the end
  }
  placeCrowd() {
    for (const { o, who } of this.troupe || []) {
      who.forEach((g, k) => { const a = o.userData.arm.array, { L, R } = g.userData, reach = z => .5 + Math.abs(z) * .65 - Math.PI / 2; // from arms held out level
        if (g.visible) { g.updateMatrix(); o.setMatrixAt(k, g.matrix); } else o.setMatrixAt(k, NOBODY); a[k * 2] = reach(L.rotation.z); a[k * 2 + 1] = reach(R.rotation.z); });
      o.instanceMatrix.needsUpdate = true; o.userData.arm.needsUpdate = true;
    }
  }

  // swap a finished model in for its simple shape
  async loadModels() {
    try { this.loaded = await loadModels(this.r, this.cam, this.s, (name, m, slot, all) => this.place(name, m, slot, all), (k, n) => this.onStep?.(k, n));
    this.onStep?.(-1); await Promise.all([...(this.dances || []), this.warm, this.prepare()]); } catch (e) { console.warn('models', e); }
    this.ready = true; // every model in and every dance recorded: the cover can lift (game.js)
  }
  loadFair(step) { this.fairStep = step; return this.fairP ??= loadModels(this.r, this.cam, this.s, (name, m, slot, all) => this.place(name, m, slot, all), (k, n) => this.fairStep?.(k, n), FAIR).then(() => this.prepare()).catch(e => console.warn('fair', e)).then(() => { this.fairReady = true; }); }
  // Has the drawing programs for everything now in the street built side by side, the shadows' too, so that rehearse() does not have to wait for them one by one.
  prepare() {
    this.s.traverse(shade); const r = this.r, box = new THREE.BufferGeometry(), to = new THREE.WebGLRenderTarget(8, 8), casts = new THREE.Group();
    this.s.traverse(o => { const m = o.customDepthMaterial; if (o.isMesh && o.castShadow && m && !casts.children.some(c => c.material === m)) { const c = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, m) : o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, m, 1) : new THREE.Mesh(box, m); if (o.isSkinnedMesh) c.skeleton = o.skeleton; casts.add(c); } });
    const all = [r.compileAsync(this.s, this.cam)]; r.setRenderTarget(to); all.push(r.compileAsync(casts, this.cam, this.s)); r.setRenderTarget(null); return Promise.all(all).then(() => to.dispose(), () => {});
  }
  place(name, m, slot, all) {
      const swap = (g, m, keep) => { for (const c of [...g.children]) if (c !== keep) g.remove(c); g.add(m); };
      if (CROWD.includes(name)) return this.dress(name, m, slot);
      const who = ['iceman', 'auntie', 'rider', 'grandpa', 'dog'].indexOf(name);
      if (name === 'mortar') swap(this.st[0].g, m, this.pestle);
      else if (name === 'pestle') swap(this.pestle, m);
      else if (name === 'wok') swap(this.wok, m);
      else if (name === 'bell') swap(this.bell, m);
      else if (name === 'cart') { this.cartBody.forEach(o => { o.visible = false; }); m.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = false; } }); m.position.add(new THREE.Vector3(...CART_AT)); this.cartG.add(m); }
      else if (who >= 0) { const n = this.band[who], held = slot.holds && (all.get(slot.holds) || HELD[slot.holds]()); n.move = modelled(who, n.g, m, held, slot.hand); }
      else if (STREET.includes(name)) this.placeStreet(name, m, all);
      else if (FEST.includes(name)) this.placeFest(name, m);
      else if (name in STALL) { const [x, y, z, ry] = STALL_AT[name]; m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); m.position.set(x, y, z); m.rotation.y = ry; m.visible = false; m.userData = { who: STALL[name], k: 0, x, y, ry }; (this.stalls ??= []).push(m); this.s.add(m); }
      else if (name.startsWith('food')) { const key = +name[4]; (this.foodModel ??= [])[key] = m; for (const g of this.foods) if (g.kind === key) { for (const c of g.children.filter(c => !c.isSprite)) { g.remove(c); c.geometry?.dispose(); } g.add(m.clone()); } } // the shape-built food gives way to the model
      else if (name.startsWith('dish')) { const g = this.dishes[+name[4]]; if (name === 'dish7') m.add(saucer()); m.visible = false; m.userData.k = 0; g.userData.final = m; g.add(m); } // the roti came without a plate
      else if (FAIR.includes(name)) this.fair.put(name, m);
  }
  // Which stage stands behind the cart: 0 the soi, 1 the temple fair.
  setStage(k) {
    if (this.stage === k) return; this.stage = k; const [sky, haze, ground] = k ? NIGHT.fair : NIGHT.soi; for (const o of this.soiOnly) o.visible = !k; this.old.house.visible = !k && !this.housed; this.dark.visible = !k && !this.housed; this.fair.g.visible = !!k;
    this.bg0.set(sky); this.s.background.set(sky); this.s.fog.color.set(haze); this.road.material.color.set(ground); this.haze(); (this.signs || []).forEach(g => { g.visible = false; g.userData.k = 0; });
  }

  // Hyper3D pieces of the street. Each kind is one draw however many copies stand around.
  placeStreet(name, m, all) {
    const old = this.old, box = new THREE.Box3().setFromObject(m), front = z => z - box.max.z; // models sit centred; line their front up with z
    if (name.startsWith('house')) {
      const kinds = ['house0', 'house1', 'house2'].filter(n => all.has(n)); if (name !== kinds[0]) return; // the first one places them all
      const glass = kinds.map(n => { // where each window's glass is, found by aiming a ray at it (the awnings stick out further than the wall)
        const g = all.get(n), b = new THREE.Box3().setFromObject(g), h = b.max.y, ray = new THREE.Raycaster(); g.updateMatrixWorld(true);
        return { b, h, spots: [.512, .785].flatMap(f => [-.56, .56].map(x => { ray.set(new THREE.Vector3(x, f * h, b.max.z + 1), new THREE.Vector3(0, 0, -1)); const hit = ray.intersectObject(g, true)[0]; return [x, f, hit ? hit.point.z - b.max.z : -.5]; })) };
      });
      kinds.forEach((n, t) => this.soi(all.get(n), this.houseAt.filter((_, i) => i % kinds.length === t).map(([x, z, v]) => [x, 0, z - glass[t].b.max.z, 0, [1, 1 + (v - 2) * .07, 1]])));
      const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), k = new THREE.Vector3(); let i = 0; // the lit windows move onto the model's glass
      this.houseAt.forEach(([x, z, v], h) => { const { h: tall, spots } = glass[h % kinds.length], ky = 1 + (v - 2) * .07; for (const [sx, f, dz] of spots) this.lit.setMatrixAt(i++, M.compose(p.set(x + sx, f * tall * ky, z + dz + .045), q, k.set(.62 / .72, .95 * ky / .82, 1))); });
      this.lit.instanceMatrix.needsUpdate = true; this.panes = i; this.dark.visible = false; old.house.visible = false; this.housed = true;
      this.neon(this.houseAt.map(([x, z, v], h) => [x, glass[h % kinds.length].h * (1 + (v - 2) * .07), z]));
    }
    else if (name === 'pole') this.soi(m, [[-8.5, 0, -9.6, .2], [8.5, 0, -9.8, -.2]]); // at the far ends of the bulb wires, clear of the corners of the screen
    else if (name === 'tuktuk') this.soi(m, [[-6.6, 0, -9.4, .55]]);
    else if (name === 'plant') this.soi(m, [[-2.2, 0, front(-11.4)], [2.4, 0, front(-11.3)], [-7.9, 0, front(-11)], [5.9, 0, front(-10.9)]]);
    else if (name === 'table') { this.many(m, [[-4.6, 0, -3.8, .3], [4.7, 0, -4.1, -.3], [-6.3, 0, -7, .1], [6.2, 0, -7.4, -.1]]); old.table.visible = false; }
    else if (name === 'stool') { const at = []; for (const [x, z] of [[-4.6, -3.8], [4.7, -4.1], [-6.3, -7], [6.2, -7.4]]) for (const a of [.4, 2.4, 4.4]) at.push([x + Math.cos(a) * .95, 0, z + Math.sin(a) * .95, a]); this.many(m, at, at.map(([x]) => x < 0 ? '#e8404f' : '#3d86e8')); old.stool.visible = false; }
    else if (name === 'caddy') { for (const x of [-3, 3]) { const c = m.clone(); c.position.set(x, TOP, .9); c.rotation.y = -x * .08; this.cartG.add(c); } old.caddy.visible = false; }
    else if (name === 'stove') { this.st[1].g.add(m); this.burner.visible = false; }
  }
  soi(m, places) { const g = this.many(m, places); g.visible = !this.stage; this.soiOnly.push(g); } // stands only in the soi, not at the fair
  neon(fronts) { // glowing shop signs under the roof line (lower down the cart roof hides them), no words: a bowl, a chilli, a fish, a drink, a note, a star. They light up as the street fills
    const draw = [
      k => { k.beginPath(); k.arc(128, 52, 46, 0, Math.PI); k.closePath(); k.stroke(); for (const x of [104, 128, 152]) { k.beginPath(); k.moveTo(x, 40); k.bezierCurveTo(x - 10, 28, x + 10, 22, x, 8); k.stroke(); } },
      k => { k.beginPath(); k.moveTo(70, 40); k.bezierCurveTo(120, 30, 170, 50, 196, 92); k.bezierCurveTo(150, 80, 110, 62, 70, 60); k.closePath(); k.stroke(); k.beginPath(); k.moveTo(70, 50); k.lineTo(52, 32); k.stroke(); },
      k => { k.beginPath(); k.ellipse(120, 56, 56, 28, 0, 0, Math.PI * 2); k.stroke(); k.beginPath(); k.moveTo(176, 56); k.lineTo(206, 30); k.lineTo(206, 82); k.closePath(); k.stroke(); k.beginPath(); k.arc(92, 50, 5, 0, Math.PI * 2); k.stroke(); },
      k => { k.beginPath(); k.moveTo(96, 24); k.lineTo(160, 24); k.lineTo(150, 96); k.lineTo(106, 96); k.closePath(); k.stroke(); k.beginPath(); k.moveTo(140, 24); k.lineTo(156, 4); k.stroke(); k.beginPath(); k.moveTo(100, 48); k.lineTo(156, 48); k.stroke(); },
      k => { k.beginPath(); k.ellipse(104, 84, 18, 13, -.4, 0, Math.PI * 2); k.moveTo(122, 82); k.lineTo(122, 18); k.lineTo(166, 30); k.lineTo(166, 46); k.lineTo(122, 34); k.stroke(); },
      k => { k.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 46; k.lineTo(128 + Math.cos(a) * r, 58 + Math.sin(a) * r); } k.closePath(); k.stroke(); }];
    const cols = ['#ff4fa3', '#36f1ff', '#ffe14d', '#7dff6a', '#ff8a3d', '#b77bff'], geo = new THREE.PlaneGeometry(1.3, .59);
    this.signs = fronts.map(([x, h, z], i) => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 116; const k = c.getContext('2d'), col = cols[(i * 4) % 6];
      k.strokeStyle = col; k.lineWidth = 9; k.lineCap = k.lineJoin = 'round'; k.shadowColor = col; k.shadowBlur = 14;
      k.beginPath(); k.roundRect(8, 6, 240, 104, 22); k.stroke(); k.lineWidth = 10; draw[(i * 5) % draw.length](k);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.r.initTexture(t);
      const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      o.position.set(x + (i % 2 ? .3 : -.3), h * .915, z + .08); o.userData = { k: 0, order: (i * 5) % fronts.length }; o.visible = false; this.s.add(o); return o;
    });
  }
  placeFest(name, m) {
    if (!this.fest) { this.fest = new THREE.Group(); this.fest.visible = false; this.s.add(this.fest); this.festK = 0; }
    m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
    const add = (x, y, z, ry = 0, d = 0) => { const c = m.clone(); c.position.set(x, y, z); c.rotation.y = ry; c.userData = { name, home: new THREE.Vector3(x, y, z), ry, d, seed: this.fest.children.length * 1.7 }; this.fest.add(c); };
    if (name === 'lantern') { let d = 0; for (const [z, Y, ks] of [[-3.2, 4.2, [2, 14]], [-6.4, 4.7, [3, 6, 10, 13]], [-9.6, 5.1, [4, 8, 12]]]) for (const i of ks) { const k = i / 16; add((k - .5) * 17, Y - Math.sin(k * Math.PI) * .75 - .1, z, 0, (d++ % 5) * .1); } } // hung from the bulb wires
    else if (name === 'garland') for (const x of [-3.62, 3.62]) add(x, 3.92, -.05, 0, .15); // from the front corners of the cart roof
    else if (name === 'balloons') { add(-7.3, 0, -6.2, .3, .25); add(7.4, 0, -6.4, -.3, .35); } // tied by the far tables, clear of the neighbours
    else if (name === 'cat') add(2.75, 4.09, -.85, -.2, .3); // up on the cart roof, beside the soi dog
    else if (name === 'fruitcart') add(6.1, 0, -5.7, -.55, 0); // a neighbour's cart rolls in from the right
  }
  stallsUpdate(dt, T, beat, pulse, st) { // a neighbour who joins the band brings their stall: it slides in from the side of the street and stays
    for (const m of this.stalls || []) {
      const u = m.userData, want = (st.order >= 0 || st.festive) && st.playing[u.who] ? 1 : 0; u.k = Math.max(0, Math.min(1, u.k + (want ? dt * .7 : -dt * 3))); m.visible = u.k > 0; if (!m.visible) continue;
      const e = 1 - Math.pow(1 - u.k, 3), side = Math.sign(u.x) || 1;
      if (u.who === 4) { m.scale.setScalar(Math.max(.001, u.k < 1 ? e + Math.sin(u.k * Math.PI) * .2 : 1)); m.position.y = u.y + (still ? 0 : Math.max(0, Math.sin(T * 1.3)) * .01); } // the sleeping dog just breathes
      else { m.position.x = u.x + side * (1 - e) * 6; m.position.y = u.k < 1 ? Math.abs(Math.sin(u.k * 18)) * .04 : 0; }
      if (u.who === 3) { const b = still ? 0 : pulse; m.scale.set(1 + b * .03, 1 - b * .04, 1 + b * .03); m.traverse(o => { if (o.isMesh && o.material.emissiveMap) o.material.emissiveIntensity = .35 + pulse * .9; }); } // the speakers thump on every beat
    }
  }
  festival(dt, T, want) { // the last order brings out the decorations; each one drops, rises, pops or rolls in
    if (!this.fest) return; this.festK = Math.max(0, Math.min(1, this.festK + (want ? .45 : -1.1) * dt)); const K = this.festK; this.fest.visible = K > 0; if (!K) return;
    const sw = still ? 0 : 1;
    for (const c of this.fest.children) {
      const u = c.userData, t = Math.max(0, Math.min(1, (K - u.d) * 2.2)), e = 1 - Math.pow(1 - t, 3); c.visible = t > 0; if (!t) continue; const h = u.home;
      if (u.name === 'lantern' || u.name === 'garland') { c.position.set(h.x, h.y + (1 - e) * 3, h.z); c.rotation.z = Math.sin(T * 1.3 + u.seed) * .07 * sw; }
      else if (u.name === 'balloons') { c.position.set(h.x, h.y - (1 - e) * 2.5 + Math.sin(T * 1.6 + u.seed) * .06 * sw, h.z); c.rotation.z = Math.sin(T * 1.1 + u.seed) * .05 * sw; }
      else if (u.name === 'cat') { const p = t < 1 ? Math.sin(t * Math.PI) * .25 + e : 1; c.scale.setScalar(Math.max(.001, p)); c.rotation.y = u.ry + Math.sin(T * .7) * .3 * sw; }
      else if (u.name === 'fruitcart') { c.position.set(h.x + (1 - e) * 7, h.y + (t < 1 ? Math.abs(Math.sin(T * 9)) * .03 : 0), h.z); }
    }
  }
  many(m, places, colours) {
    m.updateMatrixWorld(true); const out = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), k = new THREE.Vector3();
    m.traverse(o => {
      if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, o.material, places.length);
      places.forEach(([x, y, z, ry = 0, s = 1], i) => { im.setMatrixAt(i, M.compose(v.set(x, y, z), q.setFromEuler(e.set(0, ry, 0)), Array.isArray(s) ? k.set(...s) : k.setScalar(s)).multiply(o.matrixWorld)); if (colours) im.setColorAt(i, new THREE.Color(colours[i])); });
      im.castShadow = im.receiveShadow = false; im.frustumCulled = false; out.add(im); // far from the cart lamp, so no shadows to pay for
    });
    this.s.add(out); return out;
  }

  resize() {
    const w = innerWidth, h = innerHeight, a = w / h; this.maxFull ??= matchMedia('(pointer: coarse)').matches ? 1.5 : 2; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.maxRatio ??= this.maxFull)); this.r.setSize(w, h, false);
    this.cam.aspect = a; this.portrait = a < .85; this.cam.fov = this.portrait ? 52 : 42;
    // keep all three stations in frame whatever the shape of the window
    const half = this.portrait ? 2.95 : 3.2, d = Math.max(6.4, half / (Math.tan(this.cam.fov * Math.PI / 360) * a));
    SEAT[3][0] = Math.max(2.6, Math.min(4.35, Math.tan(this.cam.fov * Math.PI / 360) * a * (d + 1.8) - .8)); SEAT[0][0] = -SEAT[3][0]; // the outer neighbours stay fully in view
    this.lift = this.portrait ? [.8, .8, .8, .8, 0] : [0, .42, .42, 0, 0]; // those behind the mortar, wok or bell stand higher (the counter covers their feet)
    this.base = new THREE.Vector3(0, 3.7 + (d - 6.4) * .12, .2 + d); this.look = new THREE.Vector3(0, this.portrait ? 3.5 : 2.25 + Math.max(0, d - 6.4) * .12, -1.2);
    this.partyMove = this.portrait ? new THREE.Vector3(0, 2.8, -1.8) : new THREE.Vector3(0, 2.4, 1.2); this.partyLook = this.portrait ? new THREE.Vector3(0, 1, -4) : new THREE.Vector3(0, 1.1, -3.8); // where the party camera moves to (update)
    this.fair?.place(this.portrait); this.lens(); this.reach = d; this.haze(); this.cam.updateProjectionMatrix();
  }
  haze() { const [a, b] = this.stage ? [9, 56] : [5, 25]; this.s.fog.near = this.reach + a; this.s.fog.far = this.reach + b; } // the fair's rides stand far back and still have to shine
  // ---- The camera has a few places to be: cook (behind the counter), party, title, grandpa, fair. film() glides from wherever it is now.
  film(to, secs = 1.6) { if (this.cut.to === to) return; if (still) { if (to !== 'cook' && to !== 'title') return; secs = 0; } this.cut = { to, from: this.cut.to, t: 0, d: Math.max(.001, secs), p: this.camP.clone(), l: this.camL.clone(), s: this.shift }; }
  shotAt(name, p, l) {
    const tall = this.portrait, T = performance.now() / 1000; p.copy(this.base); l.copy(this.look);
    if (name === 'party') { if (this.stage && !tall) { p.y += 1.6; p.z += 3.2; l.set(0, 2.6, -5); } else { p.add(this.partyMove); l.copy(this.partyLook); } } // at the fair the wheel, the temple and the fireworks belong in the picture
    else if (name === 'title') { p.addScaledVector(this.partyMove, tall ? .5 : .62); l.lerp(this.partyLook, tall ? .5 : .62); if (!tall) { p.z += 2.3; p.y += .35; } }
    else if (name === 'grandpa') { const [x, , z] = SEAT[3], y = this.lift[3]; if (tall) { p.set(x + .25, y + 2.15, z + 5); l.set(x + .02, y + 1.38, z); } else { p.set(x + .62, 1.95, z + 3.35); l.set(x - .42, 1.5, z); } p.x += Math.sin(T * .22) * .12; } // from the outer side, with the dark street behind him
    else if (name === 'fair') { if (tall) { p.set(-.6, 6.2, this.base.z + 1.5); l.set(.6, 6.6, -14); } else { p.set(-.9 + Math.min(1, this.cut.t / 4) * 1.1, 6.7, 2.6); l.set(-.2, 4.3, -14); } } // over the cart roof
  }
  lens(k = this.shift) { const W = innerWidth, H = innerHeight; this.shift = k; if (k < .002) { if (this.cam.view?.enabled) this.cam.clearViewOffset(); return; } this.portrait ? this.cam.setViewOffset(W, H, 0, -H * .17 * k, W, H) : this.cam.setViewOffset(W, H, -W * .17 * k, 0, W, H); } // on the title the picture moves aside for the words
  crowdIn(n) { this.people.forEach((g, i) => { g.userData.k = i < n ? 1 : 0; }); this.band.forEach(b => { b.k = 1; }); this.festK = 1; (this.stalls || []).forEach(m => { m.userData.k = 1; }); } // everyone already in place, for the title
  // when frames keep arriving late: first redraw shadows half as often, then step the resolution down
  // A browser saving the battery hands out 30 pictures a second however little there is to draw. So when even the lowest resolution comes at a steady 30, the full one is
  // tried again, once and never during a song: if that is not slower it stays, else the lowest comes back at once.
  pace(gap, busy) {
    const t = performance.now(), full = Math.min(this.maxFull, devicePixelRatio || 1), set = r => { this.maxRatio = r; this.hold = t + 2500; this.resize(); };
    this.avg = (this.avg ?? 16) * .97 + Math.min(gap, 100) * .03;
    if (this.capped) { if (this.avg > 38) { this.capped = false; this.avg = 16; set(1); } else if (this.avg < 20) this.capped = false; return; }
    if (!this.tried && !busy && this.maxRatio === 1 && full > 1 && t > this.hold && this.avg > 31.5 && this.avg < 35) { this.tried = this.capped = true; set(full); return; }
    if (this.avg > 21 && this.shadeGap < .03) { this.shadeGap = .03; this.hold = t + 2500; this.avg = 16; return; }
    if (this.avg > 22 && this.maxRatio > 1 && t > (this.hold ?? 0)) { this.avg = 16; set(Math.max(1, Math.min(this.maxRatio, devicePixelRatio || 1) - .25)); }
  }
  // screen position above a station, for judgement text
  point(lane) { const v = new THREE.Vector3(X[lane], TOP - .12, 1.3).project(this.cam); return [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight]; }

  update(now, dt, st) { // now = song time in seconds, st = { notes, crowd, rain, mood, live }
    const beat = now / BEAT, ph = beat - Math.floor(beat), pulse = Math.pow(1 - ph, 3), T = performance.now() / 1000;
    if (st.live) for (const n of st.notes) {
      if (n.state || n.t - now > FLIGHT) continue;
      if (!this.food.has(n)) this.food.set(n, this.makeFood(n));
    }
    for (const [n, g] of this.food) {
      const u = g.userData;
      if (u.dead) { u.dead += dt; u.v.y -= 11 * dt; g.position.addScaledVector(u.v, dt); g.rotation.x += 9 * dt; if (u.dead > 1) { this.drop(g); this.food.delete(n); } continue; }
      const k = Math.max(0, 1 - (n.t - now) / FLIGHT); /* never below 0: when the timing slider moves the song back, a negative size turned the food upside down and huge */ this.path(g.position, n.lane, n.t - now, u.from.x);
      g.rotation.set(n.lane === 2 ? 0 : k * u.spin, k * u.spin, 0); g.scale.setScalar(Math.min(1, k * 5) * 1.12);
    }
    let ci = 0; const soon = [0, 0, 0], flash = [0, 0, 0];
    if (st.live) for (const n of st.notes) {
      const left = n.t - now; if (left <= 0 && left > -.16) flash[n.lane] = Math.max(flash[n.lane], 1 + left / .16); // the rim lights up at the exact moment, hit or not, so the beat has one clear mark
      if (left > CLOSE || n.state || left < 0 || ci >= this.closing.length) continue;
      const c = this.closing[ci++], k = left / CLOSE, a = this.aim[n.lane]; c.visible = true; c.position.copy(a.position);
      c.scale.setScalar(a.userData.r * (1 + k * .9)); c.material.color.copy(this.laneCol[n.lane]); c.material.opacity = Math.min(1, (1 - k) * 2.2); soon[n.lane] = Math.max(soon[n.lane], 1 - k);
    }
    while (ci < this.closing.length) this.closing[ci++].visible = false;
    this.aim.forEach((a, i) => { a.visible = st.live; const f = flash[i] * flash[i]; a.material.opacity = Math.min(1, .4 + soon[i] * .45 + this.st[i].hit * .15 + f * .6); a.material.color.copy(this.cream).lerp(this.laneCol[i], f); a.scale.setScalar(a.userData.r * (1 + this.st[i].hit * .12 + f * .07)); });
    let ti = 0; // noodles trailing behind a hold drop into the wok one by one
    if (st.live) for (const n of st.notes) if (n.len && n.state >= 0 && !n.broke && !n.done) for (let t = n.t + STEP / 2; t < n.t + n.len; t += STEP / 2) { const left = t - now; if (left < 0 || left > FLIGHT || ti >= this.tail.length) continue; const q = this.tail[ti++]; q.visible = true; this.path(q.position, 1, left, 0); q.rotation.set(t * 9, t * 5, 0); }
    while (ti < this.tail.length) this.tail[ti++].visible = false; this.tailS.flush();
    if (st.held[1] && dt) { this.st[1].hit = Math.max(this.st[1].hit, .45 + Math.sin(T * 30) * .2); if (Math.random() < dt * 22) this.burst(1, 1); }
    this.neighbours(dt, beat, st);
    this.st.forEach((s, i) => {
      s.hit = Math.max(0, s.hit - dt * 6); s.miss = Math.max(0, s.miss - dt * 3);
s.base.material.opacity = .5 + s.hit * .5; s.base.scale.setScalar(1 + s.hit * .12); s.g.position.x = X[i] + Math.sin(T * 60) * .05 * s.miss; s.g.scale.set(1 + s.hit * .08, 1 - s.hit * .12, 1 + s.hit * .08);
    });
    const [m, w, b] = this.st;
    this.pestle.position.y = .28 + (1 - m.hit) * .34; this.wok.rotation.z = Math.sin(w.hit * Math.PI) * .3; this.wok.position.y = .34 + Math.sin(w.hit * Math.PI) * .22; this.bell.rotation.z = Math.sin(T * 55) * .14 * b.hit;
    this.flames.forEach((f, i) => { const k = .75 + Math.sin(T * 17 + i * 2.4) * .25 + w.hit * 1.8; f.scale.set(1 + w.hit * .4, k, 1 + w.hit * .4); f.position.y = .02 + .21 * k; }); this.fire.flush();
    for (let i = this.bits.length; i--;) { const q = this.bits[i], u = q.userData; u.t += dt; u.v.y -= 10 * dt; q.position.addScaledVector(u.v, dt); q.scale.setScalar(Math.max(.01, 1 - u.t * 1.5)); if (u.t > .66) { q.visible = false; this.bits.splice(i, 1); } } this.bitS.flush();

    this.crowd = st.crowd;
    this.people.forEach((g, i) => {
      const u = g.userData, want = i < st.crowd ? 1 : 0; u.k += Math.sign(want - u.k) * Math.min(Math.abs(want - u.k), dt * .55); g.visible = u.k > .001; if (!g.visible) return;
      const e = 1 - Math.pow(1 - u.k, 2), walking = u.k < .98, q = ((beat + u.off) % 1 + 1) % 1, hop = still || st.dance ? 0 : Math.sin(q * Math.PI) * (.07 + st.mood * .17) * u.hop;
      g.position.set(THREE.MathUtils.lerp(u.away, u.home.x, e), hop, u.home.z); g.rotation.y = walking ? -Math.sign(u.away) * 1.2 * (1 - e) : st.dance ? 0 : Math.sin((beat + i) * Math.PI / 2) * .22; g.rotation.z = st.dance ? 0 : Math.sin(beat * Math.PI + i) * .06 * st.mood;
      const up = st.mood > .72 ? 2.5 + Math.sin(beat * Math.PI * 2 + i) * .35 : .25 + Math.sin(beat * Math.PI + i) * .3; u.L.rotation.z += (-up - u.L.rotation.z) * Math.min(1, dt * 9); u.R.rotation.z += (up - u.R.rotation.z) * Math.min(1, dt * 9);
    });
    this.placeCrowd();
    this.stallsUpdate(dt, T, beat, pulse, st);
    this.festival(dt, T, st.party || st.festive || (st.live && st.order >= ORDERS.length - 1));
    const dancing = st.dance && !still ? 1 : 0; // the whole crowd dances at the end (crowd.js recordDance)
    for (const { o } of this.troupe || []) { const u = o.userData.u; if (!o.userData.loop) continue; u.uDance.value += (dancing - u.uDance.value) * Math.min(1, dt * 5); if (u.uDance.value < .002) u.uDance.value = 0; u.uLoop.value += dt / o.userData.loop; }

    this.rain += ((st.rain ? 1 : 0) - this.rain) * Math.min(1, dt * 1.6); this.rainL.material.opacity = this.rain * .6; this.rainL.visible = this.rain > .02;
    if (this.rainL.visible) { const p = this.drops; for (let i = 1; i < p.length; i += 3) p[i] -= 13 * dt; for (let i = 0; i < p.length; i += 6) if (p[i + 1] < 0) { p[i + 1] += 8; p[i + 4] += 8; } this.rainL.geometry.attributes.position.needsUpdate = true; }
    const warm = Math.min(1, st.crowd / 24) * (1 - this.rain * .6), far = this.stage ? .55 : 0; // the fair is lit even before anyone comes
    this.bulbs.forEach((m, i) => { m.emissiveIntensity = (.5 + Math.max(warm, far) * 2.4) * (i % 2 === Math.floor(beat) % 2 ? 1 + pulse * .7 : .8); }); this.lit.count = Math.min(this.panes, Math.ceil(warm * this.panes));
    if (!this.stage) for (const g of this.signs || []) { const u = g.userData, on = warm * this.signs.length > u.order + .5 ? 1 : 0; u.k = Math.max(0, Math.min(1, u.k + (on - u.k > 0 ? dt * 2 : -dt * 3))); g.visible = u.k > 0; if (!g.visible) continue; const flick = u.k < 1 && Math.sin(T * 47 + u.order * 3) > .2 ? .25 : 1; g.material.opacity = u.k * flick * (still ? 1 : .8 + (u.order % 2 === Math.floor(beat) % 2 ? pulse * .2 : 0)) * (1 - this.rain * .2); } this.dark.count = this.panes - this.lit.count;
    // The power cut (last bar of the rain): the lights flicker out, only the cart lamp and the rings glow; on the next order everything slams back on.
    if (st.dark && !this.darkOn) { this.darkOn = true; this.darkT = 0; } else if (!st.dark && this.darkOn) { this.darkOn = false; this.relit = 1; this.kickAmt = 1; }
    this.darkT += dt; this.relit = Math.max(0, this.relit - dt * 1.4);
    const D = this.darkOn ? (still || this.darkT > .56 || this.darkT < .16 ? 1 : this.darkT < .34 ? .3 : 1) : 0, lit = 1 - D, glow = this.relit * this.relit;
    // a quiet street: everything off, even the cart lamp, until somebody lights the burner (lampK)
    this.hushK += ((st.hush || 0) - this.hushK) * Math.min(1, dt * 1.7); const H = this.hushK, L = st.hush ? this.lampK += ((st.lamp ?? 1) - this.lampK) * Math.min(1, dt * 5) : this.lampK = 1; this.fire.visible = L > .25;
    this.hemi.intensity = (1.6 + Math.max(warm, far) * 1.1 - this.rain * .5) * (1 - D * .8) * (1 - H * .68) + glow * 1.2; this.key.intensity = (80 + pulse * 14) * (1 - D * .55) * (H > .01 ? .06 + .94 * L : 1) + glow * 70;
    const disco = !still && (st.party || (st.live && st.order >= ORDERS.length - 1 && now > 0)) ? 1 : 0; this.discoK = (this.discoK || 0) + (disco - (this.discoK || 0)) * Math.min(1, dt * 2);
    if (disco && Math.floor(beat) !== this.lastBeat) { this.lastBeat = Math.floor(beat); this.kickAmt = Math.max(this.kickAmt, .55); }
    this.beams.forEach((m, i) => { m.visible = this.discoK > .02; if (!m.visible) return; m.rotation.z = Math.sin(T * 1.3 + i * 1.7) * .55; m.rotation.x = .25 + Math.sin(T * .9 + i) * .12; m.material.opacity = this.discoK * (.2 + pulse * .2); m.material.color.copy(BEAM[(((Math.floor(beat) + i) % 4) + 4) % 4]); });
    this.backs.forEach((l, i) => { l.intensity = 26 * lit * (1 - H * .82) + glow * 40 + this.discoK * (14 + pulse * 46); if (this.discoK > .01) l.color.setHSL(((Math.floor(beat) * .19 + i * .5) % 1 + 1) % 1, .85, .58); else l.color.copy(this.backCol[i]); });
    this.soloK += ((st.solo >= 0 ? 1 : 0) - this.soloK) * Math.min(1, dt * (st.solo >= 0 ? 1.6 : 20)); { const l = this.backs[1]; if (this.soloK > .02) { l.position.set(SEAT[3][0] + .5, 3.35 + this.lift[3], SEAT[3][2] + 1.5); l.color.copy(this.warmLamp); l.intensity = 13 * this.soloK + glow * 40; } else l.position.copy(this.backAt[1]); } // one warm lamp on Grandpa while he plays in the dark, borrowed from the back of the street
    if (H > .01) this.bulbs.forEach(m => { m.emissiveIntensity *= 1 - H * .92; });
    if (D || glow) { this.bulbs.forEach(m => { m.emissiveIntensity = m.emissiveIntensity * lit + glow * 5; }); for (const g of this.signs || []) g.material.opacity *= lit; if (D > .5) { this.lit.count = 0; this.dark.count = this.panes; } }
    this.s.background.copy(this.bg0).multiplyScalar((1 - D * .65) * (1 - H * .5));
    this.kickAmt = Math.max(0, this.kickAmt - dt * 7); const sway = still ? 0 : 1;
    if (this.fair.g.visible) this.fair.update(dt, T, beat, pulse, st, this.portrait, D);
    if (this.sparks.o.visible) this.sparks.update(T, this.r.domElement.height * .5 / Math.tan(this.cam.fov * Math.PI / 360) );
    // at the street party the camera rises and steps back over the cart, so the whole dancing soi shows instead of a row of heads behind the band
    const c = this.cut, P = this.camP, Q = this.camL; c.t = Math.min(c.d, c.t + dt); const ck = ease(c.t / c.d); this.shotAt(c.to, P, Q); P.lerpVectors(c.p, P, ck); if (c.from === 'fair' && ck < 1) P.z += Math.sin(ck * Math.PI) * 1.8; /* swings out in front of the cart roof on the way down */ Q.lerpVectors(c.l, Q, ck);
    const shift = c.s + ((c.to === 'title' ? 1 : 0) - c.s) * ck; if (shift !== this.shift) this.lens(shift);
    this.cam.position.copy(P); this.cam.position.x += Math.sin(T * .35) * .16 * sway; this.cam.position.y += -this.kickAmt * .035 * sway; this.cam.lookAt(LOOK.copy(Q));
    if (T - this.shade > this.shadeGap) { this.shade = T; this.key.shadow.needsUpdate = true; }
    if (!this.drawn?.[this.stage] && (this.stage ? this.fairReady : this.ready)) { (this.drawn ??= [])[this.stage] = true; this.rehearse(); }
    this.r.render(this.s, this.cam); this.drawPip(dt);
  }
  // Draws everything this stage will ever show once, hidden or not, just before a normal frame covers it up. The graphics card prepares a thing the first
  // time it is drawn, and that cost up to 90 ms in the middle of the song whenever a neighbour, a dish or a crowd arrived.
  rehearse() {
    for (let i = 0; i < 9; i++) if (!this.pool[i].length) { const g = this.buildFood(Math.floor(i / 3), i % 3); g.visible = false; g.userData = { key: i }; this.pool[i].push(g); }
    this.band.forEach(n => new THREE.Box3().setFromObject(n.g)); // a skinned figure's size is worked out once and kept: the LIVE close-up needs it at once
    this.s.traverse(shade); const hid = [], whole = [], none = [], skip = new Set(this.stage ? this.soiOnly : [this.fair.g]);
    const walk = o => { if (skip.has(o)) return; if (!o.visible) { hid.push(o); o.visible = true; } if (o.frustumCulled) { whole.push(o); o.frustumCulled = false; } if (o.isInstancedMesh && !o.count) { none.push(o); o.count = 1; } o.children.forEach(walk); }; walk(this.s);
    this.key.shadow.needsUpdate = true; this.r.render(this.s, this.cam);
    hid.forEach(o => { o.visible = false; }); whole.forEach(o => { o.frustumCulled = true; }); none.forEach(o => { o.count = 0; }); this.key.shadow.needsUpdate = true;
  }
  // a firework over the street, where this screen shows sky
  firework(big = 1) { const tall = this.portrait, z = -17, w = tall ? 5.2 : 10.5, up = this.cut.to === 'fair' && !tall ? .7 : 0; if (still) return; this.sparks.u.uNow.value = performance.now() / 1000; this.sparks.burst(rnd(-w, w), (tall ? rnd(8.5, 13) : rnd(6.3, 7.6)) + up, z, ['#ff5a8a', '#ffd34d', '#5ff0d0', '#8f9dff', '#ff9a4d'][Math.random() * 5 | 0], Math.round(70 * big), 5.2 * big); }
  photo() { // the street as it is now, without the score card on top, for the end-of-song photo
    const src = this.r.domElement, tall = src.height > src.width, w = tall ? 720 : 1280, h = tall ? 1280 : 720, c = document.createElement('canvas'); c.width = w; c.height = h;
    this.r.render(this.s, this.cam); const k = Math.max(w / src.width, h / src.height); c.getContext('2d').drawImage(src, (w - src.width * k) / 2, (h - src.height * k) / 2, src.width * k, src.height * k); // drawn straight after rendering, so the picture is still there
    return c;
  }
  vanish(notes) { for (const n of notes) { const g = this.food.get(n); if (g) { this.drop(g); this.food.delete(n); } } }
  clear() { this.pip = null; this.soloK = 0; this.darkOn = false; this.relit = 0; this.backs[1].position.copy(this.backAt[1]); document.getElementById('pip')?.classList.remove('in'); for (const g of this.food.values()) this.drop(g); this.food.clear(); this.serving.length = 0; this.cooking = -1; this.dishes.forEach(g => { g.visible = false; }); this.notesUp.forEach(s => { s.visible = false; }); }
}
