// 지하주차장 감시 카메라 다섯: 좌우로 천천히 돌며 붉은 부채꼴 안을 본다. 전기를 내리면 꺼진다
import * as T from 'three';
import { G, propMat, reg } from './core.js';
import { GAR } from './garhole.js';
import { bike } from './bike.js';
import { garXZ } from './garcars.js';
import { sweep, phys } from './phys.js';
import { fan } from './fan.js';
import { sight } from './guard.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), hyp = Math.hypot, Y = GAR.y0 + 1.94, EYE = GAR.y0 + 1.76 /* 보·배관 밑에서 본다 */, A0 = Math.atan2(GAR.rx, GAR.rz) /* 틀의 a 방향이 세계에서 향하는 각 */;
// [a, b, 가운데 방향(0 = 입구 쪽, π = 안쪽), 좌우로 도는 폭, 한 번 오가는 초]
const L = [[3.8, -5.05, Math.PI, 1.05, 9], [-14.5, -5.05, Math.PI, 1.15, 11], [20.3, -5.05, Math.PI, 1.15, 10], [2.0, -21.45, Math.PI, 1.15, 10.5], [22.3, -27.7, 2.18, 1.0, 9.5]], R = 8.5, HALF = .40, O = []; let clock = 0, rT = 0;
export const cams = { on: true, sees: -1 /* 주인공을 보고 있는 카메라 번호 */, fast: 1, step, build, hide };
function build(scene) { if (O.length) return; const g = new G().box(0, -.055, .03, .075, .075, .20, [.72, .73, .72]).box(0, -.02, .10, .09, .012, .10, [.60, .61, .60]).tube([0, -.02, .13], [0, -.02, .15], .024, .024, 10, [.01, .01, .012], 0, true).tube([0, 0, -.02], [0, .09, -.02], .012, .012, 6, [.5, .5, .5]).geo(), red = new G().box(.028, .012, .132, .012, .012, .006, [1, .05, .03], -3).geo(), m = propMat({ side: T.DoubleSide });
  for (const [a, b] of L) { const [x, z] = garXZ(a, b), M = [g, red].map(q => { const o = reg(new T.Mesh(q, m)); o.frustumCulled = false; o.visible = false; o.userData.mv = 1; scene.add(o); return o; }); O.push({ x, z, M, yaw: 0, f: fan(scene, [1, .16, .10], { R, half: HALF, NR: 9, near: .6, gain: .17 }) }); } }
function hide() { cams.sees = -1; for (const o of O) { o.f.hide(); for (const m of o.M) m.visible = false; } }
function step(dt, cam) {
  const C = cam.position || cam; if (!O.length || hyp(C.x - GAR.x, C.z - GAR.z) > 60 || C.y > GAR.y0 + 9) return hide(); clock += dt * cams.fast; const cast = (rT -= dt) < 0; if (cast) rT = .1; let see = -1;
  O.forEach((o, i) => { const [, , c, w, T_] = L[i], u = Math.sin(clock / T_ * 2 * Math.PI + i * 2.1), e = Math.sign(u) * Math.min(1, Math.abs(u) * 1.25); if (cams.on) o.yaw = A0 - Math.PI / 2 + c + e * w; o.M.forEach((m, k) => { m.visible = !k || cams.on; m.position.set(o.x, Y, o.z); m.rotation.set(.38, o.yaw, 0, 'YXZ'); m.updateMatrixWorld(true); }); if (!cams.on) return o.f.hide(); if (cast) o.f.cast(o.x, EYE, o.z, GAR.y0, o.yaw); o.f.draw(o.x, o.z, GAR.y0, o.yaw, cams.sees === i ? 2.4 : 1);
    if (!cast) { if (cams.sees === i) see = i; return; } const dx = bike.x - o.x, dz = bike.z - o.z, d = hyp(dx, dz); if (d > R || Math.abs(bike.y - GAR.y0) > 1.2 || d > .8 && Math.abs(wrap(Math.atan2(dx, dz) - o.yaw)) > HALF) return; phys.skip = bike.car; const t = sweep(o.x, EYE, o.z, bike.x, bike.y + (bike.car ? 1 : sight.low ? .55 : 1.1), bike.z, .04); phys.skip = null; if (t * d > d - .5) see = i; }); cams.sees = see; }
