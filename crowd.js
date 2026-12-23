// The street crowd: five light models drawn many times over, each person with their own shirt colour and their own waving arms.
import * as THREE from 'three';

export const CROWD = ['student', 'office', 'grandma', 'traveller', 'kid', 'vendor', 'builder', 'teen', 'uncle', 'girl'];
// who stands at place i (3 rows of 10, odd places on the right). Everyone in a row differs from the person beside them, only a few are travellers, and the two children only stand in the front row, where they can be seen.
const ROWS = [[0, 5, 4, 1, 6, 9, 2, 7, 3, 8], [6, 1, 8, 0, 7, 2, 5, 3, 1, 6], [7, 2, 5, 0, 8, 1, 6, 7, 2, 5]];
export const typeAt = i => ROWS[Math.floor(i / 10)][i % 10];

const ease = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const HEAD = `attribute float aArm; attribute vec2 iArm; attribute vec3 iTint; uniform vec2 uShoulder; varying vec3 vTint; varying float vUp;
uniform sampler2D uVat; uniform vec3 uVatSize; uniform float uDance, uLoop; attribute float iPhase;
vec3 vatAt(int f, int part) { int W = int(uVatSize.x), i = gl_VertexID, row = i / W; return texelFetch(uVat, ivec2(i - row * W, (part * int(uVatSize.z) + f) * int(uVatSize.y) + row), 0).xyz; }
vec3 danced(int part) { float F = uVatSize.z, fr = fract(uLoop + iPhase) * F; int f0 = int(fr); return mix(vatAt(f0, part), vatAt(int(mod(fr + 1., F)), part), fract(fr)); }
vec2 swing(vec2 p, float s) { float a = (s > 0. ? iArm.y : iArm.x) * s * aArm, c = cos(a), d = sin(a); return vec2(c * p.x - d * p.y, d * p.x + c * p.y); }
`;

// model: one person in a T-pose, already sized. arms: [shoulder x, shoulder y, half the arm's thickness]. neck: white paint below this is the shirt.
export function crowdMesh(model, { arms: [sx, sy, band], neck, tone = 1 }, count) {
  model.updateMatrixWorld(true); let src; model.traverse(o => { if (o.isMesh && !src) src = o; });
  const geo = src.geometry.clone().applyMatrix4(src.matrixWorld), p = geo.attributes.position, w = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) w[i] = ease(sx - .04, sx + .07, Math.abs(p.getX(i))) * (1 - ease(band, band * 1.2, Math.abs(p.getY(i) - sy)));
  geo.setAttribute('aArm', new THREE.BufferAttribute(w, 1));
  const arm = new THREE.InstancedBufferAttribute(new Float32Array(count * 2), 2).setUsage(THREE.DynamicDrawUsage), tint = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  const phase = new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, (_, i) => (i * .37) % 1 * .25), 1); // not all in step
  geo.setAttribute('iArm', arm); geo.setAttribute('iTint', tint); geo.setAttribute('iPhase', phase);
  const u = { uVat: { value: NONE }, uVatSize: { value: new THREE.Vector3(1, 1, 1) }, uDance: { value: 0 }, uLoop: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ map: src.material.map, roughness: .75, color: new THREE.Color().setScalar(tone) });
  m.onBeforeCompile = s => {
    s.uniforms.uShoulder = { value: new THREE.Vector2(sx, sy) }; s.uniforms.uNeck = { value: neck }; Object.assign(s.uniforms, u);
    s.vertexShader = HEAD + s.vertexShader
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat side = sign(position.x); objectNormal.xy = swing(objectNormal.xy, side); if (uDance > 0.) objectNormal = normalize(mix(objectNormal, danced(1), uDance));')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec2 sh = vec2(uShoulder.x * sign(position.x), uShoulder.y); transformed.xy = sh + swing(transformed.xy - sh, sign(position.x)); vTint = iTint; vUp = position.y; if (uDance > 0.) transformed = mix(transformed, danced(0), uDance);');
    s.fragmentShader = 'uniform float uNeck; varying vec3 vTint; varying float vUp;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 q = sampledDiffuseColor.rgb; float hi = max(q.r, max(q.g, q.b)), lo = min(q.r, min(q.g, q.b)); // plain white cloth takes the shirt colour
        float cloth = (1. - smoothstep(.4, .62, (hi - lo) / max(hi, .001))) * smoothstep(.12, .3, hi) * (1. - smoothstep(uNeck + .012, uNeck + .03, vUp));
        diffuseColor.rgb = mix(diffuseColor.rgb, vTint * min(1., hi * 1.15) * diffuse, cloth); }`);
  };
  const mesh = new THREE.InstancedMesh(geo, m, count); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.userData = { arm, tint, u }; return mesh;
}
const NONE = new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType); NONE.needsUpdate = true;

// Records a dance from the rigged model: where every point is, and which way it faces, at frames moments of one loop.
// Done one moment at a time between screen updates, so loading never stutters. The crowd's shader plays it back (uDance 0 to 1).
export async function recordDance(model, clip, frames = 24) {
  let src; model.traverse(o => { if (o.isSkinnedMesh && !src) src = o; }); if (!src || !clip) return null;
  const mixer = new THREE.AnimationMixer(model); mixer.clipAction(clip).play();
  const g = src.geometry, P = g.attributes.position.array, Nn = g.attributes.normal.array, J = g.attributes.skinIndex.array, Wt = g.attributes.skinWeight.array, n = g.attributes.position.count, bones = src.skeleton.bones.length;
  const W = Math.min(n, 2048), rows = Math.ceil(n / W), data = new Float32Array(W * frames * rows * 2 * 4), back = frames * rows * W * 4, C = new Float32Array(bones * 16), M = new THREE.Matrix4(), T = new THREE.Matrix4();
  for (let f = 0; f < frames; f++) {
    await new Promise(r => setTimeout(r)); // one moment per step, about a millisecond each
    mixer.setTime(f / frames * clip.duration); model.updateMatrixWorld(true); src.skeleton.update(); const bm = src.skeleton.boneMatrices;
    T.multiplyMatrices(src.matrixWorld, src.bindMatrixInverse);
    for (let k = 0; k < bones; k++) M.fromArray(bm, k * 16).premultiply(T).multiply(src.bindMatrix).toArray(C, k * 16); // each bone's whole move, worked out once
    for (let i = 0, at = f * rows * W * 4; i < n; i++, at += 4) {
      let m0 = 0, m1 = 0, m2 = 0, m4 = 0, m5 = 0, m6 = 0, m8 = 0, m9 = 0, m10 = 0, m12 = 0, m13 = 0, m14 = 0;
      for (let j = 0; j < 4; j++) { const w = Wt[i * 4 + j]; if (!w) continue; const o = J[i * 4 + j] * 16; m0 += C[o] * w; m1 += C[o + 1] * w; m2 += C[o + 2] * w; m4 += C[o + 4] * w; m5 += C[o + 5] * w; m6 += C[o + 6] * w; m8 += C[o + 8] * w; m9 += C[o + 9] * w; m10 += C[o + 10] * w; m12 += C[o + 12] * w; m13 += C[o + 13] * w; m14 += C[o + 14] * w; }
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = Nn[i * 3], b = Nn[i * 3 + 1], c = Nn[i * 3 + 2];
      data[at] = m0 * x + m4 * y + m8 * z + m12; data[at + 1] = m1 * x + m5 * y + m9 * z + m13; data[at + 2] = m2 * x + m6 * y + m10 * z + m14;
      data[back + at] = m0 * a + m4 * b + m8 * c; data[back + at + 1] = m1 * a + m5 * b + m9 * c; data[back + at + 2] = m2 * a + m6 * b + m10 * c; // the shader normalises it
    }
  }
  mixer.stopAllAction(); src.skeleton.pose();
  const tex = new THREE.DataTexture(data, W, frames * rows * 2, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  return { tex, size: new THREE.Vector3(W, rows, frames), length: clip.duration };
}

