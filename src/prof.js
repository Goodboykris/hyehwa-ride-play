// 정문 앞의 교수: 긴 코트에 목도리, 안경, 갈색 서류 가방. 가상 인물이라 이름도 학과도 없다
import { hex } from './core.js';
import { F, surf, sm, pw, hd } from './body.js';
import { solo, person } from './solo.js';
import { arm } from './pubowner.js';
import { bike } from './bike.js';
import { H } from './world.js';
import { room } from './phys.js';
import { scene as cut } from './scene.js';
import { talk } from './talk.js';
const PI = Math.PI, hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const me = person({ h: 1.0, w: 1.04, F: [1 << F.coat | 1 << F.scarf | 1 << F.shorthair, 41, .99 /* 희끗한 머리. 때리거나 치이지 않는 사람 */, .9 /* 갈색 구두와 가방 */], J: [...hex('#5a452f'), .56 /* 모직 코트 */], P: [...hex('#24262b'), .2], K: [...hex('#6b2f2a'), 0] });
let S = null, clock = 0, wave = 0, base = 0;
export const prof = { get on() { return me.on; }, get x() { return me.x; }, get z() { return me.z; }, get y() { return me.y; }, call: false /* 손을 흔들어 부른다 */, look: null /* 바라볼 곳 [x,z] */, mouth: () => [me.x, me.y + 2.0, me.z], build, place, hide, step };
function kit(g) { // 가는 안경테와 서류 가방(오른손)
  g.tag = [9, 12, -1, 0]; const zf = x => .1085 - x * x * 5.2;
  for (const q of [-1, 1]) { surf(g, 28, 6, (u, v) => { const a = u * PI * 2, b = v * PI * 2, r = .0017, x = pw(Math.cos(a), .8) * (.0265 + Math.cos(b) * r), y = pw(Math.sin(a), .85) * (.0195 + Math.cos(b) * r), X = q * .0335 + x; return hd([X, 1.6135 + y, zf(X) + Math.sin(b) * r]); });
    surf(g, 5, 8, (u, v) => { const a = u * PI * 2, z = zf(.062) - .001 - v * .094; return hd([q * (.0615 + .0250 * sm(0, .35, v)) + Math.cos(a) * .0014, 1.620 - .004 * v + Math.sin(a) * .0022, z]); }); }
  surf(g, 6, 6, (u, v) => { const a = u * PI * 2, x = (v - .5) * .018; return hd([x, 1.6190 + .003 * Math.cos(x * 160) + Math.cos(a) * .0017, zf(x) + Math.sin(a) * .0017]); });
  const X = -.243, B = [1, 1, 1]; g.tag = [3, 3, -1, 0]; g.box(X, .435, .012, .095, .285, .40, B); g.box(X, .700, .012, .102, .030, .41, B); g.box(X - .052, .50, .012, .008, .16, .34, B); // 가방 몸통·덮개
  g.tag = [3, 12, -1, 0]; g.tube([X, .728, -.055], [X, .768, -.045], .008, .008, 8, B); g.tube([X, .728, .080], [X, .768, .070], .008, .008, 8, B); g.tube([X, .768, -.048], [X, .768, .073], .0095, .0095, 8, B, 0, true); // 손잡이
  g.tag = [3, 14, -1, 0]; for (const z of [-.09, .115]) g.box(X - .054, .655, z, .010, .050, .032, B); }
function build(scene) { S ||= solo(scene, me, kit); }
function place(x, z, yaw) { me.x = x; me.z = z; me.y = H(x, z); me.yaw = base = yaw; me.on = true; me.v = 0; prof.look = null; }
function hide() { me.on = false; S?.hide(); }
function step(dt, cam) {
  if (!S || !me.on) return; const C = cam.position || cam; if (hyp(C.x - me.x, C.z - me.z) > 190 || room.on) return S.hide(); clock += dt; me.ex = me.ez = 0;
  const d = hyp(bike.x - me.x, bike.z - me.z), near = d < 13, w = S.want, r = { q: w }, say = cut.on; w.fill(0); wave += ((prof.call && near && d > 3 && !say ? 1 : 0) - wave) * Math.min(1, dt * 5);
  const L = prof.look, to = say || near && !L ? Math.atan2(bike.x - me.x, bike.z - me.z) : L ? Math.atan2(L[0] - me.x, L[1] - me.z) : base + Math.sin(clock * .5) * .5 + Math.sin(clock * .21 + 1) * .3; me.yaw += wrap(to - me.yaw) * Math.min(1, dt * 4);
  w[12] = 1; arm(r, 1, [-.27, .86, .03]); const g = say ? .5 + .5 * Math.sin(clock * 1.7 + Math.sin(clock * .9) * 1.4) : 0; // 말할 때는 빈손으로 짚어 가며 이야기한다
  if (wave > .02) arm(r, -1, [.27 + .16 * wave + Math.sin(clock * 8) * .12 * wave, .90 + .84 * wave, .08 + .12 * wave]); else if (say) arm(r, -1, [.25 - .08 * g, 1.02 + .16 * g, .24 + .08 * g]); else arm(r, -1, [.27, .90, .07]);
  w[6] = say ? .05 + .03 * Math.sin(clock * 1.1) : .02; S.draw(dt); }
