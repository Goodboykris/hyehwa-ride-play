// 빨간 쿠페 주인(동료 교수): 정문과 국제관 사이를 걸어 다닌다. 가끔 멈칫하고 뒤를 돌아본다. 가상 인물이라 이름도 학과도 없다
import { hex } from './core.js';
import { F } from './body.js';
import { solo, person } from './solo.js';
import { arm } from './pubowner.js';
import { bike } from './bike.js';
import { H } from './world.js';
import { sweep, phys, room } from './phys.js';
import { fan } from './fan.js';
const PI = Math.PI, hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), P = [[-60, -17], [-60, -20], [-84, -40], [-89, -41], [-98, -56], [-106, -90], [-116, -108], [-127, -108], [-161, -142], [-195, -158], [-207, -158], [-241, -182], [-270, -181], [-293, -214], [-290, -224], [-275, -241]] /* 충돌 자료 위에서 찾은 빈 길 */, D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
const LEN = D[D.length - 1], VIEW = 14, HALF = 1.0, me = person({ h: .98, w: 1.24, F: [1 << F.coat | 1 << F.shorthair, 41, .99, .9], J: [...hex('#6b1a20'), .56], P: [...hex('#2a2622'), .2], K: [...hex('#c9b48a'), 0] });
let S = null, eye = null, s = 0, dir = 1, st = 'walk', t = 0, wait = 8, rT = 0, clock = 0, side = 1, scare = 0;
export const mark = { get on() { return me.on; }, get x() { return me.x; }, get z() { return me.z; }, get y() { return me.y; }, get st() { return st; }, sees: false, clear: false /* 사이가 트였다 */, quick: 0 /* 어려울수록 자주 돌아본다 */, mouth: () => [me.x, me.y + 2.0, me.z], build, start, hide, step, flee() { scare = 9; st = 'walk'; wait = 11; } };
function cup(g) { const W = [1, 1, 1], x = -.243; g.tag = [3, 13, -1, 0]; g.tube([x, .76, .05], [x, .86, .05], .030, .038, 14, W, 0, true); g.tag = [3, 3, -1, 0]; g.tube([x, .785, .05], [x, .83, .05], .0335, .037, 14, W); g.tag = [3, 12, -1, 0]; g.tube([x, .858, .05], [x, .872, .05], .040, .038, 14, W, 0, true); } // 종이컵 커피
function build(scene) { if (S) return; S = solo(scene, me, cup); eye = fan(scene, [1, .78, .20], { R: VIEW, half: HALF, NR: 13, NJ: 6, near: 1, gain: .20 }); }
const at = q => { let i = 1; while (i < D.length - 1 && D[i] < q) i++; const k = (q - D[i - 1]) / (D[i] - D[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; };
function start(q = 45) { s = q; dir = 1; st = 'walk'; wait = 9; scare = 0; [me.x, me.z] = at(s); me.y = H(me.x, me.z); const [a, b] = at(s + 1); me.yaw = Math.atan2(a - me.x, b - me.z); me.on = true; me.v = 0; }
function hide() { me.on = false; mark.sees = mark.clear = false; S?.hide(); eye?.hide(); }
function step(dt, cam) {
  if (!S || !me.on) return; const C = cam.position || cam; clock += dt; t -= dt; scare -= dt; me.ex = me.ez = 0; const [ax, az] = at(Math.max(0, Math.min(LEN, s + dir * .8))), fwd = hyp(ax - me.x, az - me.z) > .05 ? Math.atan2(ax - me.x, az - me.z) : me.yaw; let yaw = fwd, turn = 5;
  if (st === 'walk') { const v = scare > 0 ? 1.95 : 1.28; me.v += (v - me.v) * Math.min(1, dt * 5); s += dir * me.v * dt; if (s <= 0 || s >= LEN) { s = Math.max(0, Math.min(LEN, s)); dir = -dir; st = 'end'; t = 7; } else if ((wait -= dt) < 0) { st = 'tell'; t = .95; } }
  else { me.v *= Math.exp(-dt * 9); if (st === 'tell') { if (t < 0) { st = 'look'; t = 2.1 + Math.random() * 1.1; side = Math.random() < .5 ? 1 : -1; } } else if (st === 'look') { yaw = fwd + PI + side * .35 + Math.sin(clock * 1.7) * .35; turn = 8; if (t < 0) { st = 'walk'; wait = 5.5 + Math.random() * 5.5 - mark.quick; } } else if (t < 0) { st = 'walk'; wait = 6; } }
  me.yaw += wrap(yaw - me.yaw) * Math.min(1, dt * turn); [me.x, me.z] = at(s); me.y += (H(me.x, me.z) - me.y) * Math.min(1, dt * 12); if (Math.abs(me.y - H(me.x, me.z)) > 1) me.y = H(me.x, me.z); me.ph += me.v * dt * 4.6 / me.h;
  if ((rT -= dt) < 0) { rT = .1; const dx = bike.x - me.x, dz = bike.z - me.z, d = hyp(dx, dz); mark.sees = mark.clear = false; if (d < VIEW && !room.on) { phys.skip = bike.car; const q = sweep(me.x, me.y + 1.6, me.z, bike.x, bike.y + 1.2, bike.z, .05); phys.skip = null; mark.clear = q * d > d - .5; mark.sees = mark.clear && (d < 1 || Math.abs(wrap(Math.atan2(dx, dz) - me.yaw)) < HALF); } if (st === 'look') eye.cast(me.x, me.y + 1.5, me.z, me.y, me.yaw); }
  if (hyp(C.x - me.x, C.z - me.z) > 190) { S.hide(); eye.hide(); return; } const w = S.want, r = { q: w }, sw = Math.sin(me.ph) * .14 * Math.min(1, me.v); w.fill(0); w[12] = 1; const sip = Math.max(0, Math.sin(clock * .33)) ** 14; arm(r, 1, [-.24 + .16 * sip, 1.05 + .42 * sip, .27 - .06 * sip]); if (st === 'tell' || st === 'look') arm(r, -1, [.17, 1.66, .02]); /* 뒷머리를 긁적인다 */ else arm(r, -1, [.28, .90, .05 - sw]); w[6] = .03; S.draw(dt); if (st === 'look') eye.draw(me.x, me.z, me.y, me.yaw, mark.sees ? 1.7 : 1); else eye.hide(); }
