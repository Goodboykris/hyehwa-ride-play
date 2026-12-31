// 대학로11길 뒤편을 걸어서 도는 순찰 경찰 둘(퀘스트 3): 골목 어귀와 뒷마당에서 막힌 구석까지. 틀은 주차장 경비원(guard.js)과 같고 옷과 길이 다르다
// 알아보면(join) 신고를 거치지 않고 그 자리에서 진짜 경찰 한 조(police.js 의 take)가 되어 뒤쫓는다
import { blocked } from './world.js';
import { mk, lamp } from './guard.js';
import { copKit } from './cop.js';
import { law, copLook } from './police.js';
import { events } from './fight.js';
import { talk } from './talk.js';
import { CEL, TOP, celZone, celNext } from './cell.js';
const hyp = Math.hypot;
export const MOUTH = [241, 270.6]; // 골목 어귀: 대학로11길
// 골목 길 그물(충돌 자료에서 잰 가운데 줄)
const N = [[234.4, 254.7], [238, 257.6], [240.75, 264.75], [241, 270], [242.25, 253.5], [245, 251.75], [245.5, 250.25], [250, 245], [256.5, 244], [258.5, 258.5], [258.75, 262.5], [261.5, 266], [252, 269.3], [237, 255]], E = [[0, 13], [13, 1], [13, 4], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [3, 12], [12, 11]], G = N.map((_, i) => E.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []));
const clear = (x, z, X, Z) => { const n = Math.ceil(hyp(X - x, Z - z) / .4), l = hyp(X - x, Z - z) || 1, u = -(Z - z) / l * .25, v = (X - x) / l * .25; for (let i = 1; i <= n; i++) { const a = x + (X - x) * i / n, b = z + (Z - z) * i / n; if (blocked(a + u, b + v) || blocked(a - u, b - v)) return false; } return true; };
export function lane(x, z, T) { // 벽을 돌아 T 로 가는 다음 자리
  if (hyp(T[0] - x, T[1] - z) < 1 || clear(x, z, T[0], T[1])) return T; const near = (a, b) => { let k = 0, m = 1e9; N.forEach((n, i) => { const d = hyp(n[0] - a, n[1] - b) + (clear(a, b, n[0], n[1]) ? 0 : 40); if (d < m) { m = d; k = i; } }); return k; }, s = near(T[0], T[1]), D = N.map(() => 1e9), Q = [s]; D[s] = 0;
  while (Q.length) { const c = Q.shift(); for (const k of G[c]) { const d = D[c] + hyp(N[c][0] - N[k][0], N[c][1] - N[k][1]); if (d < D[k] - .01) { D[k] = d; Q.push(k); } } }
  let b = -1, m = 1e9; const cost = i => { const d = hyp(N[i][0] - x, N[i][1] - z); return D[i] * 1.002 + d + (d < .3 && D[i] > 0 ? 2 : 0); }, pick = i => { const e = cost(i); if (e < m) { m = e; b = i; } }; // 이미 그 줄 위에 있으면 줄을 따라간다
  for (const [i, k] of E) { const u = N[k][0] - N[i][0], v = N[k][1] - N[i][1], s = Math.max(0, Math.min(1, ((x - N[i][0]) * u + (z - N[i][1]) * v) / (u * u + v * v))); if (hyp(N[i][0] + u * s - x, N[i][1] + v * s - z) < .8) { pick(i); pick(k); } }
  if (b < 0) N.forEach((n, i) => { if (clear(x, z, n[0], n[1])) pick(i); }); if (b < 0) b = near(x, z); return D[b] === 0 && hyp(N[b][0] - x, N[b][1] - z) < .3 ? T : N[b]; }
export function wayTo(me, T, low = celZone(T[0], T[1], T[2] ?? 1e9)) { const f = celZone(me.x, me.z, me.y); if (f < 3) return celNext(me.x, me.z, me.y, T, low); if (low === 3) return lane(me.x, me.z, T); return hyp(me.x - TOP[0], me.z - TOP[1]) < .9 ? celNext(me.x, me.z, me.y, T, low) : lane(me.x, me.z, TOP); }
export const watch = { on: false /* 교수를 데려오는 동안만 순찰을 돈다 */, out: false /* 알아보고 뒤쫓는 중: 순찰 자리는 비어 있다 */ };
const AT = { who: '경찰', tone: 'cop', more: lamp, kit: copKit, xz: (x, z) => [x, z], y: CEL.y0, tall: 5, home: MOUTH, live: () => watch.on && !watch.out, next: wayTo, back: (me, x, z) => celZone(me.x, me.z, me.y) < 3 ? celNext(me.x, me.z, me.y, [x, z], 3) : clear(me.x, me.z, x, z) ? null : lane(me.x, me.z, [x, z]) };

const YARD = [[256.5, 244, 2.5], [250, 245], [245.5, 250.25], [245, 251.75], [242.25, 253.5], [237, 255, 3], [242.25, 253.5], [245, 251.75], [245.5, 250.25], [250, 245, 1.5]], ROAD = [[261.5, 266, 2.5], [252, 269.3], [241, 270], [240.75, 264.75], [238, 257.6, 2.5], [240.75, 264.75], [241, 270, 1.5], [252, 269.3]];
export const wards = [mk(YARD, copLook(0), AT), mk(ROAD, copLook(1), AT)];
export function join(q, say) { // q 가 알아봤다: 둘 다 뒤쫓는다
  if (watch.out || !q?.on) return null; const L = [q, ...wards.filter(o => o !== q && o.on)], u = law.take(L.map(o => ({ x: o.x, z: o.z, y: o.me.y, yaw: o.me.yaw, i: wards.indexOf(o) }))); if (!u) return null; watch.out = true; const p = u.men[0]; if (say) talk.say('cop', '경찰', say, () => [p.x, p.y + 2.05, p.z]); return p; }
for (const o of wards) { o.me.cop = true; o.me.hurt = (B, dx, dz) => { const p = join(o, '경찰을 때려? 거기 서!'); return p ? p.hurt(B, dx, dz) : false; }; } // 먼저 때리거나 차로 치면 바로 쫓아온다
events.patrol = () => { const q = watch.on && !watch.out && wards.find(o => o.sees); return !!(q && join(q, '거기! 지금 뭐 하는 겁니까!')); }; // 불빛 안에서 사고를 치면
law.walkers = wards;
