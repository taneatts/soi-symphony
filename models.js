// Finished 3D models: which files are ready, and how each one is sized, turned and placed.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Add a name here once models/<name>.glb is finished. Anything not listed, or that fails to load, keeps its simple shape.
const READY = ['cart', 'mortar', 'pestle', 'wok', 'bell', 'iceman', 'handbell', 'auntie', 'bamboo', 'rider', 'grandpa', 'khaen', 'dog', 'dish0', 'dish1', 'dish2', 'dish3', 'dish4', 'student', 'office', 'grandma', 'traveller', 'kid', 'vendor', 'builder', 'teen', 'uncle', 'girl', 'food0', 'food1', 'food2', 'food3', 'food4', 'food5', 'food6', 'food7', 'food8', 'house0', 'house1', 'house2', 'pole', 'tuktuk', 'table', 'stool', 'caddy', 'stove', 'plant', 'lantern', 'cat', 'fruitcart', 'garland', 'balloons', 'icecart', 'noodlestall', 'taxistand', 'speakers', 'sleepdog'];
// the temple fair (stage 2, fair.js). Loaded only when somebody goes there, so the first visit stays as short as before.
export const FAIR = ['dish5', 'dish6', 'dish7', 'dish8', 'dish9', 'cabin', 'temple', 'gamestall', 'carousel', 'soundtruck'];

// size: [axis, length in the game]. turn: [x, y, z] in radians to face the player. at: where its foot sits.
// foot: 'bottom', 'top', or how far up it is held (0 to 1). twin: draw it twice, this far apart, for a khaen's two rows of pipes.
// bowl: centre on the round part and ignore a handle sticking out to the right.
// tall: squash or stretch to this height, so a deep pot does not hide the street.
// tone: below 1 darkens the paint, because the cart lamp washes pale colours out.
// hand: where a neighbour holds the thing named in holds.
// plain: background, drawn with a cheaper material that only keeps the paint (it covers much of the screen).
// glow: the food lights itself a little with its own paint, so it stands out from the dark street while it flies.
export const SLOTS = {
  cart: { size: ['x', 7.3], tall: 1.3 }, // the cook's cart body under the three stations (scene.js CART_AT)
  mortar: { size: ['x', 1.12], tall: .82 },
  pestle: { size: ['y', 1.3], tone: .75 },
  wok: { size: ['z', 1.6], bowl: true, tall: .43, tone: .5, turn: [0, -Math.PI / 2, 0] },
  bell: { size: ['x', .96], tone: .6, at: [0, .06, 0] },
  iceman: { size: ['y', 1.75], tone: .5, holds: 'handbell', hand: [-.46, 1.14, .1] },
  auntie: { size: ['y', 1.75], tone: .44, holds: 'bamboo', hand: [-.42, 1.1, .2] },
  rider: { size: ['y', 1.75], tone: .55, turn: [0, -.8, 0] },
  grandpa: { size: ['y', 1.7], tone: .52, holds: 'khaen', hand: [.02, .98, .34] },
  dog: { size: ['y', .85], tone: .42 },
  handbell: { size: ['y', .5], foot: 'top', at: [0, .08, 0] },
  bamboo: { size: ['y', .62], foot: .2, tone: .6 },
  khaen: { size: ['y', 1.15], foot: .31, twin: .085, tone: .6 },
  dish0: { size: ['x', .94], tone: .6 }, dish1: { size: ['x', .94], tone: .6 }, dish2: { size: ['x', .86], tone: .6 }, dish3: { size: ['x', .86], tone: .6 }, dish4: { size: ['x', 1.14], tone: .6 },
  dish5: { size: ['x', 1.0], tone: .6 }, dish6: { size: ['x', 1.0], tone: .6 }, dish7: { size: ['x', .72], tone: .6, at: [0, .08, 0] }, dish8: { size: ['x', 1.06], tone: .7 }, dish9: { size: ['x', 1.1], tone: .6 },
  // the fair behind the cart (fair.js). They light themselves a little, like floodlit rides
  cabin: { size: ['y', 1.5], foot: 'top', tone: .62, plain: true, glow: .22 }, temple: { size: ['x', 9.5], tone: .6, plain: true, glow: .3 }, gamestall: { size: ['x', 3.1], tone: .4, plain: true, glow: .13 },
  carousel: { size: ['x', 4.4], tone: .6, plain: true, glow: .28 }, soundtruck: { size: ['x', 4.9], tone: .5, glow: .35, turn: [0, -Math.PI / 2, 0] },
  // the falling food, three for each station (scene.js buildFood): lime, chilli, garlic / prawn, fried egg, noodles / three bowls. 'max' = the longest side, foot .5 = turns about its middle
  food0: { size: ['max', .44], foot: .5, glow: .3 }, food1: { size: ['max', .6], foot: .5, glow: .3 }, food2: { size: ['max', .44], foot: .5, glow: .3 },
  food3: { size: ['max', .5], foot: .5, glow: .3 }, food4: { size: ['max', .54], foot: .5, glow: .3 }, food5: { size: ['max', .5], foot: .5, glow: .3 },
  food6: { size: ['x', .62], foot: .5, glow: .3 }, food7: { size: ['x', .62], foot: .5, glow: .3 }, food8: { size: ['x', .62], foot: .5, glow: .3 },
  // the street behind the cart (scene.js placeStreet). Darker than the food, so the food stays easy to see.
  house0: { size: ['x', 3.1], tone: .42, plain: true }, house1: { size: ['x', 3.1], tone: .42, plain: true }, house2: { size: ['x', 3.1], tone: .42, plain: true },
  pole: { size: ['y', 5.6], tone: .55, plain: true }, tuktuk: { size: ['x', 2.7], tone: .6, plain: true }, plant: { size: ['y', 1.25], tone: .55, plain: true },
  // the finale (scene.js placeFest): lanterns and garlands hang from their top, so foot 'top'
  lantern: { size: ['y', .62], foot: 'top', glow: .55 }, garland: { size: ['y', 1.0], foot: 'top', glow: .2 },
  // each neighbour's stall (scene.js STALL): it arrives when they join the band
  icecart: { size: ['x', 1.25], tone: .65 }, noodlestall: { size: ['x', 1.75], tone: .6 }, taxistand: { size: ['x', 1.9], tone: .6 }, speakers: { size: ['y', 1.9], glow: .35, tone: .7 }, sleepdog: { size: ['x', .72], tone: .75 },
  balloons: { size: ['y', 2.0], glow: .15 }, cat: { size: ['y', .5], tone: .8 }, fruitcart: { size: ['x', 1.75], tone: .7 },
  table: { size: ['x', 1.15], tone: .6, plain: true }, stool: { size: ['y', .44], tone: .85, plain: true }, caddy: { size: ['x', .5], tone: .6 }, stove: { size: ['x', .95], tall: .3, tone: .6 },
  // the crowd: one person in a T-pose, drawn many times (see crowd.js). dance: the end of the clip name they dance at the street party
  student: { size: ['y', 1.5], tone: .52, dance: '009', arms: [.2, .87, .085], neck: .945 }, office: { size: ['y', 1.62], tone: .52, dance: '140', arms: [.21, .89, .085], neck: .97 }, grandma: { size: ['y', 1.46], tone: .52, dance: '025', arms: [.19, .8, .078], neck: .868 },
  traveller: { size: ['y', 1.74], tone: .52, dance: '117', arms: [.2, 1.05, .085], neck: 1.155 }, kid: { size: ['y', 1.15], tone: .52, dance: '030', arms: [.155, .624, .068], neck: .683 },
  vendor: { size: ['y', 1.52], tone: .52, dance: '025', arms: [.21, .841, .08], neck: .915 }, builder: { size: ['y', 1.66], tone: .52, dance: '140', arms: [.24, .904, .088], neck: .982 }, teen: { size: ['y', 1.58], tone: .52, dance: '117', arms: [.17, .865, .073], neck: .93 },
  uncle: { size: ['y', 1.58], tone: .52, dance: '009', arms: [.3, .976, .09], neck: 1.055 }, girl: { size: ['y', 1.08], tone: .52, dance: '030', arms: [.17, .6, .078], neck: .67 }
};

// Whatever size, offset or direction a file comes in, hand back a group that fits its slot.
export function fit(scene, { size: [axis, want], turn = [0, 0, 0], at = [0, 0, 0], foot = 'bottom', bowl = false, tall, twin = 0 }) {
  const spun = new THREE.Group(); spun.rotation.set(...turn); spun.add(scene); if (twin) { const b = new THREE.Box3().setFromObject(scene, true), two = scene.clone(); two.position.z += twin * (b.max.y - b.min.y); spun.add(two); } spun.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(spun, true), d = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const len = axis === 'max' ? Math.max(d.x, d.y, d.z) : d[axis]; if (!(len > 0)) throw new Error('empty model');
  if (bowl) c.x = b.min.x + d.z / 2;
  const k = want / len, ky = tall ? tall / d.y : k, out = new THREE.Group(), box = new THREE.Group(), y = foot === 'bottom' ? b.min.y : foot === 'top' ? b.max.y : b.min.y + d.y * foot;
  box.scale.set(k, ky, k); box.position.set(at[0] - c.x * k, at[1] - y * ky, at[2] - c.z * k); box.add(spun); out.add(box); return out;
}

// Loads every finished model and calls put(name, group, slot) for each. One bad file never stops the rest.
// The files keep their numbers short to download faster (pack.mjs). Turn them back into plain floats here, so the rest of the game
// (merging, baking, the crowd's dance recording) works on them as before.
const held = []; // the short copies stay referenced: freeing ~8 MB of them caused a 50 ms clean-up pause mid-song
export function unpack(root) {
  root.traverse(o => {
    if (!o.isMesh) return; const g = o.geometry, get = ['getX', 'getY', 'getZ', 'getW'];
    for (const [k, a] of Object.entries(g.attributes)) {
      if (k === 'skinIndex' || (!a.isInterleavedBufferAttribute && a.array instanceof Float32Array)) continue;
      const n = a.itemSize, f = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) f[i * n + c] = a[get[c]](i);
      held.push(a); g.setAttribute(k, new THREE.BufferAttribute(f, n));
    }
    if (o.userData.q) { o.updateMatrix(); g.applyMatrix4(o.matrix); o.position.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); delete o.userData.q; }
    if (g.attributes.normal) g.normalizeNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  });
}
// Phones and tablets: the pictures of the models are halved, all but the paint of small ones. Everything at full size came to 430 MB of graphics memory and nearly as much
// again beside it, and iPhones close a page that asks for too much. The neighbours and the cart keep their paint sharp, because the camera goes close to them.
const PHONE = matchMedia('(pointer: coarse)').matches, CLOSE = new Set(['iceman', 'auntie', 'rider', 'grandpa', 'dog', 'cart']);
function halve(t) {
  const i = t.image; if (!(i?.width > 256) || t.userData.halved) return; const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }); if (!k) return; // plain memory: a canvas on the graphics card would only be read back
  c.width = i.width / 2; c.height = i.height / 2; k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high'; k.drawImage(i, 0, 0, c.width, c.height); t.userData.halved = true; t.image = c; t.needsUpdate = true; i.close?.();
}
let env, mirror; const nap = ms => new Promise(r => setTimeout(r, ms));
// Metal needs something to reflect: a plain lit room, drawn once. Its drawing programs are built off to the side first, with the same target it is drawn into.
const reflect = renderer => mirror ??= (async () => {
  const room = new RoomEnvironment(), to = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }), pm = new THREE.PMREMGenerator(renderer);
  renderer.setRenderTarget(to); const built = renderer.compileAsync(room, new THREE.PerspectiveCamera()); renderer.setRenderTarget(null); await built.catch(() => {});
  env = pm.fromScene(room, .04).texture; pm.dispose(); to.dispose();
})();
export async function loadModels(renderer, camera, scene, put, step = () => {}, list = READY) {
  const extra = list === READY && new URLSearchParams(location.search).get('try'), names = [...new Set([...list, ...(extra ? extra.split(',') : [])])].filter(n => SLOTS[n]);
  if (!names.length) return [];
  const lit = reflect(renderer);
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  let done = 0; const got = await Promise.all(names.map(async n => {
    try {
      let f; for (let k = 1; !f; k++) try { f = await L.loadAsync(`models/${n}.glb`); } catch (e) { if (k > 3) throw e; await nap(350 * k * k); } // a dropped connection or a short memory: three more tries over about five seconds
      await lit; unpack(f.scene); const g = fit(f.scene, SLOTS[n]); g.userData.clips = f.animations;
      g.traverse(o => { if (!o.isMesh) return; if (SLOTS[n].plain) { const s = o.material; o.material = new THREE.MeshLambertMaterial({ map: s.map, color: s.color }); s.dispose(); } if (o.isSkinnedMesh) o.frustumCulled = false; o.castShadow = o.receiveShadow = true; for (const m of [o.material].flat()) { if ('envMap' in m && !SLOTS[n].plain) { m.envMap = env; m.envMapIntensity = .45; } if (SLOTS[n].tone) m.color.multiplyScalar(SLOTS[n].tone); if (SLOTS[n].glow && m.map) { m.emissive.set('#fff'); m.emissiveMap = m.map; m.emissiveIntensity = SLOTS[n].glow; } for (const t of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap]) if (t) { if (PHONE && !(t === m.map && (CLOSE.has(n) || t.image?.width <= 512))) halve(t); t.anisotropy = 4; renderer.initTexture(t); } } });
      await renderer.compileAsync(g, camera, scene); // ready before it is shown, so nothing stutters
      g.traverse(o => { if (o.isMesh) for (const mt of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) if (mt[k]) renderer.initTexture(mt[k]); }); // pictures too: a stall appearing mid-song cost a 50 ms frame uploading its own
      step(++done, names.length); return [n, g];
    } catch (e) { console.warn('model not loaded, keeping the simple shape:', n, e.message); step(++done, names.length); return null; }
  }));
  const ok = new Map(got.filter(Boolean)); for (const [n, g] of ok) put(n, g, SLOTS[n], ok); return Object.assign([...ok.keys()], { missing: names.length - ok.size });
}
