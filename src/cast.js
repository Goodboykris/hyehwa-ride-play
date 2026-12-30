// 퀘스트 3에 나오는 사람들(의뢰한 학생, 산책하는 교수들)을 한 번에 그린다. 몸과 셰이더는 행인과 같고 안경만 더했다. 모두 가상 인물이다
import * as T from 'three';
import { mat, reg } from './core.js';
import { body, VS, FS, surf, sm, pw, hd } from './body.js';
import { packQ } from './fight.js';
import { extra } from './people.js';
import { person } from './solo.js';
import { room } from './phys.js';
const PI = Math.PI, N = 8, POSE = 19, list = [], cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)); let M = null, buf = null;
export const SPECS = 17; // 안경을 쓴 사람 표시
function glasses(g) { g.tag = [9, 12, SPECS, 0]; const zf = x => .1085 - x * x * 5.2;
  for (const q of [-1, 1]) { surf(g, 24, 5, (u, v) => { const a = u * PI * 2, b = v * PI * 2, r = .0019, x = pw(Math.cos(a), .72) * (.0270 + Math.cos(b) * r), y = pw(Math.sin(a), .76) * (.0195 + Math.cos(b) * r), X = q * .0335 + x; return hd([X, 1.6135 + y, zf(X) + Math.sin(b) * r]); });
    surf(g, 5, 7, (u, v) => { const a = u * PI * 2, z = zf(.062) - .001 - v * .094; return hd([q * (.0615 + .0250 * sm(0, .35, v)) + Math.cos(a) * .0016, 1.620 - .004 * v + Math.sin(a) * .0024, z]); }); }
  surf(g, 6, 5, (u, v) => { const a = u * PI * 2, x = (v - .5) * .018; return hd([x, 1.6190 + .003 * Math.cos(x * 160) + Math.cos(a) * .0019, zf(x) + Math.sin(a) * .0019]); }); }
export function cast(look = {}) { const p = { ...person(look), want: new Float32Array(POSE), q: new Float32Array(POSE), D: null /* 그릴 때만 쓰는 차림 */, seen: false }; list.push(p); return p; }
export function buildCast(scene) { if (M) return; const g = body(false, glasses); buf = new T.InstancedInterleavedBuffer(new Float32Array(40 * N), 40).setUsage(T.DynamicDrawUsage); ['iA', 'iB', 'iJ', 'iP', 'iK', 'iF', 'iQ', 'iR', 'iS', 'iT'].forEach((k, i) => g.setAttribute(k, new T.InterleavedBufferAttribute(buf, 4, i * 4))); g.instanceCount = 0; M = reg(new T.Mesh(g, mat(VS, FS, { side: T.DoubleSide }))); M.frustumCulled = false; M.visible = false; M.userData.mv = 1; M.layers.enable(1); scene.add(M); }
export function drawCast(dt, cam) { // want 로 부드럽게 옮겨 가며 그린다. 멀리 있는 사람은 부딪히지도 그리지도 않는다
  if (!M) return; const C = cam.position || cam, e = 1 - Math.exp(-dt * 12), e2 = 1 - Math.exp(-dt * 26); let n = 0;
  for (const p of list) { const on = p.on && !p.gone && !room.on && Math.hypot(C.x - p.x, C.z - p.z) < 190, i = extra.indexOf(p); if (on && i < 0) extra.push(p); else if (!on && i >= 0) extra.splice(i, 1); if (!on || n >= N) { p.seen = false; continue; }
    const k = p.seen ? p.fast > 0 ? e2 : e : 1; p.seen = true; p.fast = (p.fast || 0) - dt; for (let j = 0; j < POSE; j++) p.q[j] += (p.want[j] - p.q[j]) * k; const v = p.v, F = p.D || p.F; buf.array.set([p.x, p.y + .015, p.z, p.yaw, p.ph, v > .12 ? .3 + cl(v / 1.5) * .55 + cl((v - 1.9) / 1.6) * .75 : 0, p.h, p.w, ...p.J, ...p.P, ...p.K, ...F], n * 40); packQ(buf.array, n * 40 + 24, p.q); n++; }
  M.geometry.instanceCount = n; M.visible = n > 0; buf.needsUpdate = true; }
