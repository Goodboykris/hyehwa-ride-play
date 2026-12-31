// 행인 떼와 따로 그리는 한 사람(교수·경비원): 행인과 같은 몸과 셰이더에 소지품만 더한다
import * as T from 'three';
import { mat, reg } from './core.js';
import { body, VS, FS } from './body.js';
import { packQ, kit } from './fight.js';
import { extra } from './people.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), POSE = 19;
export const person = o => ({ on: false, x: 0, y: 0, z: 0, ex: 0, ez: 0, yaw: 0, h: 1, w: 1, ph: 0, v: 0, idle: 1, push: 0, led: true /* 따로 움직이는 사람: 놀라 달아나지 않는다 */, F: [0, 41, .5, .5], J: [.1, .1, .1, 0], P: [.05, .05, .07, .3], K: [.1, .1, .1, 0], ...o });
export function solo(scene, p, more, kit = null) { // kit(more) → { g, m }: 다른 몸(경찰복)을 쓸 때
  const { g, m } = kit ? kit(more) : { g: body(false, more), m: mat(VS, FS, { side: T.DoubleSide }) }, b = new T.InstancedInterleavedBuffer(new Float32Array(40), 40).setUsage(T.DynamicDrawUsage), q = new Float32Array(POSE), want = new Float32Array(POSE);
  ['iA', 'iB', 'iJ', 'iP', 'iK', 'iF', 'iQ', 'iR', 'iS', 'iT'].forEach((k, i) => g.setAttribute(k, new T.InterleavedBufferAttribute(b, 4, i * 4))); g.instanceCount = 1;
  const s = reg(new T.Mesh(g, m)); s.frustumCulled = false; s.visible = false; s.userData.mv = 1; s.layers.enable(1); scene.add(s);
  const list = on => { const i = extra.indexOf(p); if (on && i < 0) extra.push(p); else if (!on && i >= 0) extra.splice(i, 1); };
  return { want, q, hide() { s.visible = false; list(false); },
    draw(dt, k = 12) { // want 로 부드럽게 옮겨 가며 그린다. 걷는 다리는 p.v 가 맡는다
      const e = 1 - Math.exp(-dt * k), v = p.v; for (let i = 0; i < POSE; i++) q[i] += (want[i] - q[i]) * e;
      b.array.set([p.x, p.y + .015, p.z, p.yaw, p.ph, v > .12 ? .3 + cl(v / 1.5) * .55 + cl((v - 1.9) / 1.6) * .75 : 0, p.h, p.w, ...p.J, ...p.P, ...p.K, ...p.F]); packQ(b.array, 24, q); b.needsUpdate = true; s.visible = true; list(true); } };
}
