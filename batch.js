// Fewer, bigger draws: the slow part on ordinary laptops and phones is how many separate things are drawn, not how big they are.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const fill = (n, c) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); return new THREE.BufferAttribute(a, 3); };

// Joins the plain-coloured meshes under root that pick() accepts into one mesh, in place. Their colours and glow move into the shape itself.
export function bake(root, pick, material) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), all = []; root.traverse(o => { if (o.isMesh && pick(o)) all.push(o); });
  const geo = mergeGeometries(all.map(o => { const g = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)), n = g.attributes.position.count, m = o.material; g.setAttribute('color', fill(n, m.color)); g.setAttribute('glow', fill(n, m.emissive.clone().multiplyScalar(m.emissiveIntensity))); return g; }));
  for (const o of all) { o.removeFromParent(); o.geometry.dispose(); } const out = new THREE.Mesh(geo, material); root.add(out); return out;
}
export function paint(o) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec3 glow; varying vec3 vGlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
    s.fragmentShader = 'varying vec3 vGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow;');
  }; return m;
}

// Many copies of one small shape in a single draw. Move swarm.items like any object, then call flush().
export function swarm(geo, material, n, colour) {
  const o = new THREE.InstancedMesh(geo, material, n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  o.items = Array.from({ length: n }, () => { const d = new THREE.Object3D(); d.visible = false; return d; }); const white = new THREE.Color(colour ?? '#fff'); if (colour) for (let i = 0; i < n; i++) o.setColorAt(i, white);
  o.flush = () => { let k = 0; for (const d of o.items) if (d.visible) { d.updateMatrix(); o.setMatrixAt(k, d.matrix); if (d.colour) o.setColorAt(k, d.colour); k++; } o.count = k; if (k) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; } };
  o.flush(); return o;
}
