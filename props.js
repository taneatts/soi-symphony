// Finished dishes and the five neighbours, built from simple shapes. Each is merged so it costs one or two draws.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const paint = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .65 });
const V = (a = [0, 0, 0]) => new THREE.Vector3(...a);
// a coloured shape, placed: [geometry, colour, position, rotation, scale]
function shape([geo, color, pos, rot = [0, 0, 0], scale = 1]) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g.applyMatrix4(new THREE.Matrix4().compose(V(pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), Array.isArray(scale) ? V(scale) : V([scale, scale, scale])));
}
const solid = list => { const m = new THREE.Mesh(mergeGeometries(list.map(shape)), paint); m.castShadow = m.receiveShadow = true; return m; };
const ball = (r, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h), cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 12) => new THREE.ConeGeometry(r, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const ring = (R, r, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, 7, 20, arc), pill = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 12), flat = Math.PI / 2;
const spread = (n, r, f) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, k = r * Math.sqrt((i + .5) / n); return f(Math.cos(a) * k, Math.sin(a) * k, i); });

/* ---------- dishes: plate first, then one layer per stage of cooking ---------- */
const plate = (c = '#f7f3ea', rim = '#3a7bd5') => [[cyl(.46, .3, .07, 28), c, [0, .035, 0]], [ring(.45, .018), rim, [0, .075, 0], [flat, 0, 0]]];
const bowl = (c, rim) => [[cyl(.42, .22, .26, 28), c, [0, .13, 0]], [ring(.41, .025), rim, [0, .26, 0], [flat, 0, 0]]];
const lime = (x, y, z) => [ball(.08), '#8fd14f', [x, y, z], [0, 0, .4], [1, .7, 1]];
const shrimp = (x, y, z, a) => [ring(.085, .035, 4.2), '#ff7f50', [x, y, z], [flat, 0, a]];
const strands = (n, r, y, c, t = .02) => spread(n, r, (x, z, i) => [ring(.09 + (i % 3) * .03, t), c, [x, y + (i % 4) * .025, z], [flat + (i % 5 - 2) * .25, i, 0]]);
const DISHES = [
  [plate(), spread(26, .28, (x, z, i) => [box(.2, .022, .026), i % 4 ? '#dff0b8' : '#ffa64d', [x, .1 + (i % 6) * .028, z], [0, i * 1.3, (i % 3 - 1) * .3]]), spread(6, .26, (x, z, i) => [ball(.06), i % 2 ? '#e8382e' : '#ff5f45', [x, .23, z]]), [...spread(9, .22, (x, z) => [ball(.026, 6, 5), '#d9a05f', [x, .29, z]]), lime(.3, .14, .24)]],
  [plate('#fbeedd', '#e8404f'), strands(16, .24, .11, '#eeb765', .024), [shrimp(-.12, .25, .12, 0), shrimp(.14, .25, .05, 2), shrimp(0, .26, -.14, 4)], [[cyl(.12, .12, .02), '#fff', [.02, .28, .02]], [ball(.05), '#ffb300', [.02, .3, .02]], lime(.3, .14, .22), ...spread(6, .3, (x, z) => [box(.015, .015, .16), '#59b84a', [x, .27, z], [0, x * 9, 0]])]],
  [bowl('#2f6fc4', '#f4efe0'), [[cyl(.38, .38, .02, 28), '#7a3b1e', [0, .245, 0]]], strands(10, .2, .26, '#f3e3bd'), [...spread(5, .24, (x, z) => [ball(.07), '#9c5a3c', [x, .31, z]]), ...spread(8, .26, (x, z, i) => [box(.09, .012, .05), '#4fa83d', [x, .34, z], [0, i, .2]])]],
  [bowl('#c9ccd2', '#8e939c'), [[cyl(.38, .38, .02, 28), '#f0642a', [0, .245, 0]]], [shrimp(-.14, .28, .1, 0), shrimp(.15, .28, .04, 2), shrimp(0, .28, -.16, 4)], [...spread(5, .24, (x, z) => [ball(.065), '#efe3cf', [x, .28, z], [0, 0, 0], [1, .6, 1]]), ...spread(4, .28, (x, z, i) => [cone(.022, .16), '#d9202a', [x, .3, z], [flat, 0, i]]), lime(.2, .29, .2)]],
  [[[cyl(.56, .52, .05, 32), '#d7b26a', [0, .025, 0]], [ring(.55, .03), '#a87a34', [0, .06, 0], [flat, 0, 0]]], [[ball(.2), '#fff', [0, .1, 0], [0, 0, 0], [1, .8, 1]], ...strands(8, .12, .1, '#eeb765').map(s => (s[2][0] -= .34, s))], [...spread(7, .13, (x, z, i) => [box(.16, .022, .026), i % 3 ? '#dff0b8' : '#ffa64d', [x + .34, .1 + i * .012, z], [0, i, 0]]), shrimp(-.34, .2, .02, 1)], [...[0, 1, 2].map(i => [cyl(.012, .012, .5, 6), '#d9a05f', [-.12 + i * .12, .12, .38], [0, 0, flat]]), ...spread(6, .12, (x, z) => [ball(.06), '#b4562f', [x * 1.6, .13, z * .6 + .38]]), lime(.1, .28, -.3), [cone(.04, .3), '#d9202a', [0, .3, 0], [0, 0, .3]]]],
  // the temple fair: pork skewers, grilled squid, banana roti, coconut cakes, a mountain of sausages
  [plate(), [[box(.62, .02, .4), '#4c9a3a', [0, .085, 0], [0, .3, 0]]], [-.2, -.07, .07, .2].map(x => [box(.1, .09, .34), '#b0562a', [x, .14, 0], [0, .1, 0]]), [...[-.2, -.07, .07, .2].map(x => [cyl(.012, .012, .34, 6), '#d9b06a', [x, .13, .26], [flat, 0, 0]]), [ball(.11), '#fbf7ee', [.24, .17, -.2]]]],
  [plate('#f7f3ea', '#e8404f'), [[pill(.12, .22), '#e79a5a', [-.13, .17, -.02], [flat, 0, .1]]], [[pill(.12, .22), '#e08a4a', [.12, .17, -.02], [flat, 0, -.1]]], [[cyl(.11, .08, .09), '#fff', [.27, .13, .2]], [cyl(.095, .095, .02), '#6fae3c', [.27, .18, .2]], ...[-.18, -.08, .07, .17].map(x => [pill(.028, .1), '#c9703a', [x, .11, .26], [flat, 0, 0]])]],
  [plate('#f6a8c0', '#ec7fa2'), [[box(.5, .06, .5), '#e8b04c', [0, .1, 0]]], [[box(.5, .05, .5), '#f0c060', [0, .15, 0], [0, .08, 0]]], [...[[-.1, .1], [.12, -.08], [.02, .02]].map(([x, z]) => [cyl(.07, .07, .03), '#fff0b0', [x, .2, z]]), ...[-.14, 0, .14].map(z => [box(.42, .015, .03), '#fffdf6', [0, .19, z], [0, .5, 0]])]],
  [[[cyl(.46, .4, .1, 28), '#33343c', [0, .05, 0]], [box(.16, .04, .1), '#33343c', [.5, .08, 0]], [box(.16, .04, .1), '#33343c', [-.5, .08, 0]]], [0, 1, 2].map(i => [ball(.11), '#fbf6ea', [Math.cos(i * 1.05) * .28, .11, Math.sin(i * 1.05) * .28], [0, 0, 0], [1, .6, 1]]), [3, 4, 5].map(i => [ball(.11), '#fbf6ea', [Math.cos(i * 1.05) * .28, .11, Math.sin(i * 1.05) * .28], [0, 0, 0], [1, .6, 1]]), [[ball(.11), '#fbf6ea', [0, .11, 0], [0, 0, 0], [1, .6, 1]], ...spread(8, .3, (x, z) => [ball(.022, 6, 5), '#59b84a', [x, .18, z]])]],
  [[[cyl(.56, .52, .05, 32), '#d7b26a', [0, .025, 0]], [ring(.55, .03), '#a87a34', [0, .06, 0], [flat, 0, 0]]], spread(8, .36, (x, z) => [ball(.12), '#a5522a', [x, .13, z]]), spread(5, .22, (x, z) => [ball(.12), '#b45a2e', [x, .28, z]]), [[ball(.12), '#bf6434', [0, .43, 0]], [ball(.16), '#a8d06a', [.38, .15, .1]], ...[0, 1, 2].map(i => [cone(.028, .22), '#d9202a', [-.1 + i * .1, .1, .42], [flat, 0, 1.2]])]]
];
export const saucer = () => solid([[cyl(.52, .34, .07, 28), '#f6a8c0', [0, -.045, 0]], [ring(.51, .02), '#ec7fa2', [0, -.008, 0], [flat, 0, 0]]]); // for a model that came without its plate
export function dish(i) {
  const g = new THREE.Group(); g.userData.layers = DISHES[i].map(l => { const m = solid(l); g.add(m); return m; }); g.visible = false; return g;
}

/* ---------- neighbours ---------- */
const face = (y = 1.36, r = .24) => [[ball(.032, 8, 6), '#1d1430', [-.085, y + .02, r - .02]], [ball(.032, 8, 6), '#1d1430', [.085, y + .02, r - .02]], [ring(.06, .012, Math.PI), '#7a2a2a', [0, y - .055, r - .02], [0, 0, Math.PI]], [ball(.035, 8, 6), '#ff8f86', [-.15, y - .05, r - .055], [0, 0, 0], [1, .7, .5]], [ball(.035, 8, 6), '#ff8f86', [.15, y - .05, r - .055], [0, 0, 0], [1, .7, .5]]];
const torso = (shirt, skin, pants) => [[pill(.26, .5), shirt, [0, .74, 0]], [ball(.25, 18, 14), skin, [0, 1.36, 0]], [pill(.085, .3), pants, [-.11, .22, 0]], [pill(.085, .3), pants, [.11, .22, 0]], ...face()];
const hairCap = new THREE.SphereGeometry(.265, 16, 10, 0, Math.PI * 2, 0, 1.7);
const armShape = (shirt, skin) => [[pill(.065, .26), shirt, [0, -.14, 0]], [ball(.075), skin, [0, -.36, 0]]];
function person(shirt, skin, pants, extra, left = [], right = []) {
  const g = new THREE.Group(), L = solid([...armShape(shirt, skin), ...left]), R = solid([...armShape(shirt, skin), ...right]);
  L.position.set(-.3, 1.02, .02); R.position.set(.3, 1.02, .02); g.add(solid([...torso(shirt, skin, pants), ...extra]), L, R); g.userData = { L, R }; return g;
}
const pose = (o, x, z, y = 0) => o.rotation.set(x, y, z);

// Each returns a group and how it moves: hit = 1 on its own note fading to 0, b = beat, live = playing or only waiting.
export const NEIGHBOURS = [
  () => { // ice-cream man with a hand bell
    const g = person('#6fc3ff', '#c98a5a', '#3a4a7a', [[cyl(.25, .26, .16, 20), '#fff', [0, 1.55, 0]], [box(.34, .03, .2), '#fff', [0, 1.49, .24]], [box(.56, .12, .02), '#ff6fa5', [0, .86, .27]]],
      [[cone(.07, .22), '#d9a05f', [0, -.5, .06], [Math.PI, 0, 0]], [ball(.1), '#ff9ac2', [0, -.36, .06]]], [[cyl(.02, .02, .2, 8), '#8a5a30', [0, -.46, 0]], [cyl(.05, .13, .2, 16), '#ffcf3f', [0, -.62, 0]], [ball(.04), '#b87d12', [0, -.73, 0]]]);
    return { g, move: (hit, b, live) => { pose(g.userData.L, -1.3, -.15); pose(g.userData.R, live ? -2.5 : -.5, live ? .35 + hit * .75 : .2); } };
  },
  () => { // noodle auntie who knocks two pieces of bamboo
    const g = person('#f03f8e', '#c98a5a', '#5a3a8a', [...[[0, 1.62, 0], [-.17, 1.55, .02], [.17, 1.55, .02], [-.24, 1.4, -.04], [.24, 1.4, -.04], [0, 1.5, -.18]].map(p => [ball(.13), '#2a1c1a', p]), [box(.4, .34, .03), '#2fb6b0', [0, .62, .26]]],
      [[cyl(.035, .035, .5, 8), '#e0b060', [0, -.52, 0]]], [[cyl(.07, .07, .34, 10), '#d9a05f', [0, -.4, .02], [0, 0, flat]]]);
    return { g, move: (hit, b, live) => { pose(g.userData.L, -1.7 + hit * .5, -.2 + hit * .5); pose(g.userData.R, -1.2, -.35); } };
  },
  () => { // motorbike taxi
    const g = person('#ff7a1a', '#a86f48', '#26314f', [[ball(.29, 18, 12), '#2f7de0', [0, 1.42, -.03], [0, 0, 0], [1, .92, 1]], [box(.06, .1, .5), '#fff', [0, 1.66, -.04], [0, 0, 0]], [ball(.215, 16, 12), '#a86f48', [0, 1.35, .09]], ...face(1.35, .31), [cyl(.12, .12, .02, 18), '#fff6e0', [0, .84, .26], [flat, 0, 0]]]);
    const bike = new THREE.Group(), lamp = new THREE.Mesh(ball(.12, 16, 10), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd76a', emissiveIntensity: .4 })); lamp.position.set(0, .12, .16);
    bike.add(solid([[cyl(.03, .03, .86, 8), '#c8d0d6', [0, .22, 0], [0, 0, flat]], [cyl(.045, .045, .16, 10), '#22222c', [-.4, .22, 0], [0, 0, flat]], [cyl(.045, .045, .16, 10), '#22222c', [.4, .22, 0], [0, 0, flat]], [ball(.19), '#e8202f', [0, .1, .04], [0, 0, 0], [1, 1, .8]], [box(.2, .4, .22), '#e8202f', [0, -.2, .05]], [ball(.06), '#9fd8ff', [-.36, .42, 0]], [ball(.06), '#9fd8ff', [.36, .42, 0]]]), lamp); bike.position.set(0, .78, .42); g.add(bike);
    return { g, move: (hit, b, live) => { bike.rotation.z = live ? Math.sin(b * 40) * .03 * (.4 + hit) : 0; bike.position.y = .78 + hit * .07; lamp.material.emissiveIntensity = .4 + (live ? .4 + hit * 3 : 0); pose(g.userData.L, -1.35 - hit * .12, -.1); pose(g.userData.R, -1.35 - hit * .3, .1); } };
  },
  () => { // Grandpa and his khaen
    const pipes = []; for (let i = 0; i < 7; i++) for (const z of [0, .07]) pipes.push([cyl(.028, .028, 1.15 - Math.abs(i - 3) * .09, 8), i % 2 ? '#c98f3f' : '#e0b060', [(i - 3) * .062, .16, z]]);
    const g = person('#f4efe6', '#d9a273', '#7a3b4f', [[hairCap, '#eceaf0', [0, 1.39, -.05], [-.75, 0, 0]], [box(.16, .035, .04), '#eceaf0', [0, 1.3, .24]], [box(.6, .14, .34), '#d9304f', [0, 1.0, 0], [0, 0, .12]]]);
    const khaen = new THREE.Group(); khaen.add(solid([...pipes, [box(.5, .11, .16), '#5a3018', [0, -.12, .035]], [box(.5, .03, .14), '#2a1a10', [0, .3, .035]]])); khaen.position.set(.3, 1.2, .36); g.add(khaen);
    return { g, move: (hit, b, live) => { const s = live ? Math.sin(b * Math.PI / 2) * .22 : 0; khaen.rotation.z = -.42 + s * .6; khaen.position.y = 1.2 + hit * .06; pose(g.userData.L, -1.5, .25 + s * .4); pose(g.userData.R, -1.5, -.25 + s * .4); } };
  },
  () => { // the soi dog, up on the awning
    const g = new THREE.Group(), tan = '#d99a52', cream = '#f7e3c0'; g.add(solid([[pill(.17, .26), tan, [0, .3, -.02], [.35, 0, 0]], [ball(.12), cream, [0, .34, .14]], [pill(.05, .16), cream, [-.1, .1, .16]], [pill(.05, .16), cream, [.1, .1, .16]], [ball(.12), tan, [-.17, .12, -.06]], [ball(.12), tan, [.17, .12, -.06]], [ring(.15, .03), '#e8202f', [0, .5, .02], [flat, 0, 0]]]));
    const head = new THREE.Group(); head.add(solid([[ball(.21, 16, 12), tan, [0, .12, 0]], [ball(.11), cream, [0, .07, .17], [0, 0, 0], [1, .8, 1]], [ball(.04), '#1d1430', [0, .12, .27]], [ball(.032), '#1d1430', [-.08, .18, .17]], [ball(.032), '#1d1430', [.08, .18, .17]], [cone(.08, .2, 4), '#a86a2c', [-.14, .32, 0], [0, 0, .25]], [cone(.08, .2, 4), '#a86a2c', [.14, .32, 0], [0, 0, -.25]]])); head.position.y = .52;
    const jaw = solid([[ball(.08), cream, [0, 0, .08], [0, 0, 0], [1, .45, 1.2]], [ball(.045), '#ff6f7f', [0, .02, .12], [0, 0, 0], [1, .4, 1.2]]]); jaw.position.set(0, .01, .09); head.add(jaw);
    const tail = solid([[pill(.035, .24), tan, [0, .14, 0]]]); tail.position.set(0, .26, -.2); g.add(head, tail);
    return { g, move: (hit, b, live) => { head.rotation.x = -hit * .55; head.rotation.z = live ? Math.sin(b * Math.PI) * .14 : .2; jaw.rotation.x = hit * .7; tail.rotation.z = Math.sin(b * Math.PI * 2) * (live ? .8 : .25); } };
  }
];

/* ---------- neighbours with a finished model ---------- */
// simple versions of what they hold, used until those models arrive too; each hangs from or turns about its own origin
export const HELD = {
  handbell: () => solid([[cyl(.02, .02, .2, 8), '#8a5a30', [0, -.1, 0]], [cyl(.05, .13, .2, 16), '#ffcf3f', [0, -.26, 0]], [ball(.04), '#b87d12', [0, -.37, 0]]]),
  bamboo: () => solid([[cyl(.035, .035, .62, 10), '#e0b060', [0, .19, 0]]]),
  khaen: () => solid([...Array.from({ length: 14 }, (_, i) => [cyl(.028, .028, 1.15 - Math.abs((i >> 1) - 3) * .09, 8), (i >> 1) % 2 ? '#c98f3f' : '#e0b060', [((i >> 1) - 3) * .062, 0, (i % 2) * .07]]), [box(.5, .11, .16), '#5a3018', [0, -.28, .035]]])
};
// The whole figure bounces like a toy; what it holds moves on its own.
// A figure with bones (from Hyper3D rigging) nods along and leans its chest. At the party the whole band dances with the instruments in hand:
// steps, hops and turns of the whole figure. The stock dance clips pulled these figures' arms and clothes out of shape (rigcheck.html), so they are not used here.
const LOW = [0, 0, -1.15, .1]; // how far Grandpa's khaen turns and sinks when he is not playing
const STEP_OUT = [.15, .13, .05, .1, .1], HOP = [.13, .12, .07, .06, .2], TURNS = [0, 1, null, null, 2]; // per neighbour: side step, hop, and which 4 beats of 12 they spin in (not the motorbike, and Grandpa needs his breath)
export function modelled(who, g, body, held, hand) {
  g.clear(); g.add(body); let at = hand; const bones = {}; body.traverse(o => { if (o.isBone) bones[o.name] = o; });
  if (held) {
    held.position.set(...hand); body.add(held);
    const hands = ['LeftHand', 'RightHand'].map(n => bones[n]).filter(Boolean);
    if (hands.length) { // hang it from the nearer hand, so it goes where the hand goes
      body.updateMatrixWorld(true); const p = held.getWorldPosition(new THREE.Vector3()), d = h => h.getWorldPosition(new THREE.Vector3()).distanceTo(p), near = hands.sort((x, y) => d(x) - d(y))[0], pivot = new THREE.Group();
      pivot.position.set(...hand); body.add(pivot); near.attach(pivot); pivot.add(held); at = [0, 0, 0]; held.position.set(0, 0, 0);
    }
  }
  const head = bones.Head, chest = who < 4 && bones.Spine1, rest = [head, chest].map(x => x && x.quaternion.clone()), q = new THREE.Quaternion(), e = new THREE.Euler(), bend = (bone, r, x, y, z) => { if (bone) bone.quaternion.copy(r).multiply(q.setFromEuler(e.set(x, y, z))); };
  let up = 0, jig = 0; // jig: 0 playing at the counter, 1 dancing
  return (hit, b, live, party = false, dt = 0) => {
    const on = live || party; jig += ((party ? 1 : 0) - jig) * Math.min(1, dt * 4); if (jig < .002) jig = 0;
    const s = Math.sin(b * Math.PI), hop = Math.abs(s), nod = on ? hop : 0, sway = on ? s : 0, slow = on ? Math.sin(b * Math.PI / 2) : 0; // in the air between the beats, down on every beat
    if (who === 3) { up += ((on ? 1 : 0) - up) * Math.min(1, dt * 3.2); held.rotation.set(LOW[0] * (1 - up), -.5 + LOW[1] * (1 - up), -1.12 + (LOW[2] + .17) * (1 - up)); held.position.y = at[1] - .07 * up - LOW[3] * (1 - up); } // the khaen comes up to play and goes down when he stops
    if (who < 4) { bend(head, rest[0], -nod * .16 - hit * .1, jig * slow * .16, jig * s * .13); bend(chest, rest[1], 0, -jig * s * .12, slow * .07); } else bend(head, rest[0], -nod * .1, 0, slow * .16);
    const land = jig * (1 - hop) * .06, turn = TURNS[who] == null ? 0 : Math.min(1, Math.max(0, (((b % 12) + 12) % 12 - TURNS[who] * 4 - 1) / 2)), spin = jig * turn * turn * (3 - 2 * turn) * Math.PI * 2; // one of them is always about to spin
    body.scale.set(1 + hit * .05 + land, 1 - hit * .08 - land, 1 + hit * .05 + land);
    body.position.set(jig * s * STEP_OUT[who], jig * hop * HOP[who], 0); body.rotation.set(jig * (who === 3 ? -.1 + hop * .08 : 0), spin + jig * slow * .22, sway * .05 - jig * s * .07);
    if (who === 0) held.rotation.z = -2.8 + (on ? Math.sin(hit * 9) * .5 * hit : 0); // raised, mouth up and outward
    if (who === 1) { const k = on ? hit : 0; held.rotation.set(0, 0, .25 - k * 2.42); held.position.set(at[0] + k * .03, at[1] - k * .02, at[2] + k * .1); } // swings in to strike the piece in her other hand
    if (who === 2) { body.rotation.z += on ? Math.sin(b * 40) * .02 * (.4 + hit) : 0; body.rotation.x -= jig * Math.max(0, s) * .16; body.position.y += hit * .05; } // the front wheel comes up
    if (who === 3) { held.rotation.z += sway * .1 * up; held.position.y += hit * .05 * up; }
    if (who === 4) { body.rotation.x -= hit * .22; body.rotation.z = jig ? body.rotation.z : live ? sway * .09 : .06; body.position.y += hit * .1; }
  };
}
