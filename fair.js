// The temple fair (stage 2): what stands behind the cart instead of the shophouses.
// Rides, stalls, temple and truck are Hyper3D models; the wheel's frame and lights, the flags and the fireworks are built here.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const R = 3.15, SPOKES = 10; // the Ferris wheel
const SKY = ['#a04a7c', '#6a3080', '#3a1f66', '#1d1445', '#3b1f58']; // from the ground up, and the trees
const FLAG = ['#ff4f79', '#ffc83d', '#4fe0c0', '#6a7dff', '#ff8a3d'];
const LIGHT = ['#ff5a8a', '#ffd34d', '#5ff0d0', '#8f9dff', '#ff9a4d'].map(c => new THREE.Color(c)), OFF = new THREE.Color('#3a2f4e');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tint = (geo, color) => { const g = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const bar = (a, b, r, color) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...A.add(B).multiplyScalar(.5).toArray()); return tint(g, color); };

export class Fair {
  constructor(scene) { // scene.js Scene: this only needs its many() and its three.js scene
    this.of = scene; const g = this.g = new THREE.Group(); g.visible = false; scene.s.add(g); this.turn = 0; this.lamps = 0; this.parts = {}; this.wide = null;
    this.buildSky(); this.buildWheel(); this.buildFlags();
  }
  buildSky() { // a night sky that glows at the foot, stars, and a dark line of trees where the ground ends
    const dome = new THREE.SphereGeometry(44, 32, 20), y = dome.attributes.position, c = new THREE.Color(), col = new Float32Array(y.count * 3), stop = [[-1, SKY[0]], [.02, SKY[0]], [.13, SKY[1]], [.34, SKY[2]], [1, SKY[3]]].map(([h, k]) => [h, new THREE.Color(k)]);
    for (let i = 0; i < y.count; i++) { const h = y.getY(i) / 44, j = Math.max(1, stop.findIndex(s => s[0] >= h)); c.lerpColors(stop[j - 1][1], stop[j][1], (h - stop[j - 1][0]) / (stop[j][0] - stop[j - 1][0])).toArray(col, i * 3); }
    dome.setAttribute('color', new THREE.BufferAttribute(col, 3)); const flat = o => new THREE.MeshBasicMaterial({ fog: false, toneMapped: false, depthWrite: false, ...o }), sky = new THREE.Mesh(dome, flat({ vertexColors: true, side: THREE.BackSide })); sky.renderOrder = -20; this.g.add(sky);
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77), star = []; while (star.length < 150 * 3) { const a = -Math.PI * rnd(), h = .1 + rnd() * .8; star.push(Math.cos(a) * Math.sqrt(1 - h * h) * 42, h * 42, Math.sin(a) * Math.sqrt(1 - h * h) * 42); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(star, 3)); const stars = this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, color: '#ffe9c8', transparent: true, opacity: .75, fog: false, toneMapped: false, depthWrite: false })); stars.renderOrder = -19; stars.frustumCulled = false; this.g.add(stars);
    const trees = new THREE.Shape(); trees.moveTo(-46, 0); for (let x = -46; x <= 46; x += .8) trees.lineTo(x, 1.7 + Math.sin(x * .7) * .35 + Math.sin(x * 1.9 + 1) * .28 + rnd() * .45); trees.lineTo(46, 0); const t = new THREE.Mesh(new THREE.ShapeGeometry(trees), flat({ color: SKY[4] })); t.position.set(0, 0, -29.6); t.renderOrder = -18; this.g.add(t);
  }
  buildWheel() {
    const w = this.wheel = new THREE.Group(), spin = this.spin = new THREE.Group(), steel = '#e9e2f2', geo = []; this.g.add(w); w.add(spin);
    for (const z of [-.34, .34]) { const rim = new THREE.TorusGeometry(R, .05, 6, 56); rim.translate(0, 0, z); geo.push(tint(rim, steel)); const inner = new THREE.TorusGeometry(R * .55, .035, 5, 40); inner.translate(0, 0, z); geo.push(tint(inner, steel)); }
    for (let i = 0; i < SPOKES; i++) { const a = i / SPOKES * Math.PI * 2, x = Math.cos(a) * R, y = Math.sin(a) * R; for (const z of [-.34, .34]) geo.push(bar([0, 0, z], [x, y, z], .032, steel)); geo.push(bar([x, y, -.34], [x, y, .34], .035, '#ffc83d')); }
    const hub = new THREE.CylinderGeometry(.34, .34, .9, 18); hub.rotateX(Math.PI / 2); geo.push(tint(hub, '#ff4f79'));
    spin.add(new THREE.Mesh(mergeGeometries(geo), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: .05 })));
    this.legs = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); w.add(this.legs);
    // lamps on both rims and along the spokes: a fifth of them for each neighbour who plays
    const at = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; at.push([Math.cos(a) * R, Math.sin(a) * R, .42, i]); }
    for (let i = 0; i < SPOKES; i++) for (let k = 1; k < 5; k++) { const a = i / SPOKES * Math.PI * 2, r = R * k / 5; at.push([Math.cos(a) * r, Math.sin(a) * r, .42, i * 4 + k]); }
    const b = this.bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.11, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }), at.length), M = new THREE.Matrix4(); at.forEach(([x, y, z], i) => { b.setMatrixAt(i, M.makeTranslation(x, y, z)); b.setColorAt(i, OFF); }); b.frustumCulled = false; this.lampAt = at.map(p => p[3]); spin.add(b);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const k = cv.getContext('2d'), gr = k.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.25, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = gr; k.fillRect(0, 0, 64, 64);
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(at.flatMap(([x, y, z]) => [x, y, z + .06]), 3)); hg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(at.length * 3), 3)); // a soft glow round every lamp that is on
    const h = this.halos = new THREE.Points(hg, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cv), size: 1.15, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); h.frustumCulled = false; h.renderOrder = 2; spin.add(h);
  }
  buildFlags() { // paper flags on the three bulb wires (scene.js street)
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-.17, 0, 0, .17, 0, 0, 0, -.36, 0], 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
    const at = []; for (const [z, y] of [[-3.2, 4.2], [-6.4, 4.7], [-9.6, 5.1]]) for (let i = 0; i < 34; i++) { const k = (i + .5) / 34; at.push([(k - .5) * 17, y - Math.sin(k * Math.PI) * .75 - .02, z + .03]); }
    const f = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .08 }), at.length), M = new THREE.Matrix4(); at.forEach((p, i) => { f.setMatrixAt(i, M.makeTranslation(...p)); f.setColorAt(i, new THREE.Color(FLAG[i % 5])); }); f.frustumCulled = false; this.g.add(f);
  }
  // a model has arrived
  put(name, m) {
    m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; if (name === 'temple') o.material.emissiveIntensity = .62; } }); // the temple is lit up for the fair
    if (name === 'cabin') { m.updateMatrixWorld(true); this.cabins = []; m.traverse(o => { if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, o.material, SPOKES); im.frustumCulled = false; this.cabins.push([im, o.matrixWorld.clone()]); this.wheel.add(im); }); }
    else if (name === 'gamestall') this.parts.stalls = m;
    else { this.parts[name] = m; this.g.add(m); }
    this.wide = null; // place again
  }
  // The rides stand where the camera sees them: spread out on a wide screen, gathered and higher on a tall one.
  place(portrait) {
    if (this.wide === !portrait) return; this.wide = !portrait; const P = this.parts, put = (m, x, y, z, ry, s) => { if (m) { m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); } };
    const [wx, wy, wz, ws] = portrait ? [2.7, 6.6, -16, 1.12] : [6.7, 4.75, -17, 1]; this.wheel.position.set(wx, wy, wz); this.wheel.rotation.y = portrait ? -.08 : -.2; this.wheel.scale.setScalar(ws);
    const foot = -wy / ws; this.legs.geometry.dispose(); this.legs.geometry = mergeGeometries([-.62, .62].flatMap(z => [bar([0, 0, z], [-1.9, foot, z], .085, '#b9a9d6'), bar([0, 0, z], [1.9, foot, z], .085, '#b9a9d6')]));
    put(P.temple, portrait ? -3.5 : -6.6, 0, -19.5, .12, portrait ? .95 : .78);
    put(P.carousel, portrait ? -6.4 : -10.9, 0, -14, 0, portrait ? .8 : .95);
    put(P.soundtruck, portrait ? .2 : .1, 0, -11.2, 0, 1);
    if (P.stalls) { this.row?.removeFromParent(); this.row = this.of.many(P.stalls, (portrait ? [[-4.6, -12.6, .15], [4.9, -12.6, -.15]] : [[-5.3, -12.8, .14], [5.2, -12.8, -.14], [9.1, -12.2, -.25], [12.9, -11.4, -.35], [-14.2, -11.6, .4]]).map(([x, z, r]) => [x, 0, z, r])); this.g.add(this.row); }
  }
  update(dt, T, beat, pulse, st, portrait, dim) { // dim: 0 lit, 1 dark
    this.place(portrait); const n = st.party || st.festive ? 5 : st.playing.filter(Boolean).length; this.lamps += (n / 5 - this.lamps) * Math.min(1, dt * 1.6);
    this.turn += dt * (still ? 0 : .07 + this.lamps * .2); this.spin.rotation.z = this.turn; const step = ((Math.floor(beat * 2) % 1000) + 1000) % 1000;
    if (step !== this.step || Math.abs(this.lamps - (this.shown ?? -1)) > .01 || dim !== this.dimmed) { // a chase on every half beat
      this.step = step; this.shown = this.lamps; this.dimmed = dim; const c = new THREE.Color(), lit = Math.round(this.lamps * 40);
      this.lampAt.forEach((k, i) => { const on = (k * 7) % 40 < lit; c.copy(on ? LIGHT[(k + (still ? 0 : step)) % 5] : OFF).multiplyScalar((on ? ((k + step) % 2 ? 1.5 : .85) : 1) * (1 - dim * .8)); this.bulbs.setColorAt(i, c); if (!on) c.setRGB(0, 0, 0); else c.multiplyScalar(.55); c.toArray(this.halos.geometry.attributes.color.array, i * 3); }); this.bulbs.instanceColor.needsUpdate = this.halos.geometry.attributes.color.needsUpdate = true;
    }
    if (this.cabins) { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(); for (const [im, base] of this.cabins) { for (let i = 0; i < SPOKES; i++) { const a = this.turn + i / SPOKES * Math.PI * 2; im.setMatrixAt(i, M.compose(p.set(Math.cos(a) * R, Math.sin(a) * R, 0), Q.setFromEuler(E.set(0, .3, still ? 0 : Math.sin(T * 1.4 + i * 1.9) * .07)), S).multiply(base)); } im.instanceMatrix.needsUpdate = true; } }
    const P = this.parts, b = still ? 0 : pulse; if (P.carousel) P.carousel.rotation.y += dt * (still ? 0 : .25 + this.lamps * .35);
    if (P.soundtruck) { P.soundtruck.scale.set(1 + b * .012 * n / 5, 1 + b * .03 * n / 5, 1); this.glow ??= (() => { const l = []; P.soundtruck.traverse(o => { if (o.isMesh && o.material.emissiveMap) l.push(o.material); }); return l; })(); for (const m of this.glow) m.emissiveIntensity = (.25 + pulse * .5 * (.3 + this.lamps)) * (1 - dim * .7); }
  }
}

// Fireworks: one cloud of points, each burst rewrites the oldest few. They move on the graphics card.
export class Sparks {
  constructor(s, n = 900) {
    this.n = n; this.i = 0; const g = this.geo = new THREE.BufferGeometry(); for (const [k, size] of [['position', 3], ['aVel', 3], ['aTint', 3], ['aTime', 2]]) { const a = new THREE.BufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.attributes.aTime.array.fill(-9);
    this.u = { uNow: { value: 0 }, uPx: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      vertexShader: 'attribute vec3 aVel, aTint; attribute vec2 aTime; uniform float uNow, uPx; varying vec3 vC; varying float vA; void main(){ float t = uNow - aTime.x; if (t < 0. || t > aTime.y) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; } vec3 p = position + aVel * (1. - exp(-2.6 * t)) / 2.6; p.y -= .55 * t * t; float k = 1. - t / aTime.y; vA = k * k; vC = aTint; vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = uPx * (.16 + .1 * k) / -v.z; }',
      fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = 1. - smoothstep(.1, 1., d); gl_FragColor = vec4(mix(vC, vec3(1.), .5 * vA * a) * a * vA * 1.7, 1.); }' });
    this.o = new THREE.Points(g, m); this.o.frustumCulled = false; this.o.visible = false; this.o.renderOrder = 6; s.add(this.o); this.until = 0;
  }
  burst(x, y, z, color, count = 64, power = 5.2) {
    const { position: P, aVel: V, aTint: C, aTime: A } = this.geo.attributes, now = this.u.uNow.value, c = new THREE.Color(color), w = new THREE.Color('#fff3c4'), life = 1.5 + Math.random() * .4;
    for (let j = 0; j < count; j++) { const i = this.i++ % this.n, a = Math.random() * 6.2832, h = Math.random() * 2 - 1, r = Math.sqrt(1 - h * h), v = power * (.82 + Math.random() * .18); P.setXYZ(i, x, y, z); V.setXYZ(i, Math.cos(a) * r * v, h * v, Math.sin(a) * r * v * .5); (j % 5 ? c : w).toArray(C.array, i * 3); A.setXY(i, now, life * (.7 + Math.random() * .3)); }
    for (const b of [P, V, C, A]) b.needsUpdate = true; this.until = now + 2; this.o.visible = true;
  }
  update(T, px) { this.u.uNow.value = T; this.u.uPx.value = px; if (T > this.until) this.o.visible = false; }
}
