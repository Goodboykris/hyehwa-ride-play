// 바닥에 비친 시야: 손전등·카메라·두리번거리는 사람이 보는 범위를 부채꼴로 보여 준다. 벽과 차에 막힌 만큼 짧아진다
import * as T from 'three';
import { floorAt } from './floor.js';
import { sweep } from './phys.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function fan(scene, col, { R = 10, half = .47, NR = 13, NJ = 7, near = 1, gain = .15 } = {}) {
  const ray = new Float32Array(NR).fill(R), g = new T.BufferGeometry(), ix = []; for (let a = 0; a < NR - 1; a++) for (let b = 0; b < NJ - 1; b++) { const o = a * NJ + b; ix.push(o, o + 1, o + NJ, o + NJ, o + 1, o + NJ + 1); } g.setIndex(ix);
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(NR * NJ * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('k', new T.BufferAttribute(new Float32Array(NR * NJ), 1).setUsage(T.DynamicDrawUsage));
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(...col) } }, vertexShader: 'attribute float k;varying float q;void main(){q=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying float q;void main(){gl_FragColor=vec4(c*q,1.);}', transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 }));
  m.userData.mv = 1; m.frustumCulled = false; m.visible = false; m.renderOrder = 8; m.matrixAutoUpdate = false; scene.add(m);
  return { ray, R, half, hide() { m.visible = false; }, color(r, g_, b) { m.material.uniforms.c.value.setRGB(r, g_, b); },
    cast(x, y, z, fy, yaw) { for (let n = 0; n < NR; n++) { const a = yaw + (n / (NR - 1) - .5) * 2 * half, X = x + Math.sin(a) * R, Z = z + Math.cos(a) * R; ray[n] = Math.max(near * .9, R * sweep(x, y, z, X, floorAt(X, Z, fy) + .45, Z, .04)); } },
    draw(x, z, fy, yaw, k = 1) { const P = g.attributes.position, K = g.attributes.k; let o = 0; for (let n = 0; n < NR; n++) { const u = (n / (NR - 1) - .5) * 2, a = yaw + u * half, s = Math.sin(a), c = Math.cos(a), D = Math.max(near, ray[n]); for (let j = 0; j < NJ; j++) { const q = near + (D - near) * j / (NJ - 1), X = x + s * q, Z = z + c * q; P.array[o * 3] = X; P.array[o * 3 + 1] = floorAt(X, Z, fy) + .035; P.array[o * 3 + 2] = Z; const t = q / R; K.array[o++] = gain * k * cl((t - near / R + .02) * 6) * Math.max(0, 1 - t) ** .8 * (1 - Math.abs(u) ** 3); } } P.needsUpdate = K.needsUpdate = true; m.visible = true; } }; }
