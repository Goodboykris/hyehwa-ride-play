// 점프·주먹질·밟기와 행인의 맞대응. 맞은 사람은 버티며 덤비고, 여러 대 맞아야 쓰러진다. 쓰러진 사람을 몇 번 밟으면 죽고 돈을 떨어뜨린다. 아이와 노인은 맞지 않고 피한다
import * as T from 'three';
import { hex } from './core.js';
import { bike } from './bike.js';
import { hash, ppl } from './people.js';
import { H, blocked } from './world.js';
import { support, sweep, gather, deepest, exz, escape, room as inn } from './phys.js';
import { F } from './body.js';
import { ch } from './chase.js';
import { cash } from './cash.js';
import { drunk } from './drunk.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, R = Math.random, PI = Math.PI;
// ---------- 자세: [어깨 오·왼, 팔꿈치 오·왼, 팔 안쪽돌림 오·왼, 허리, 비틀기, 허벅지 오·왼, 무릎 오·왼, 상체비중, 넘어짐, 낮춤, 하체비중, 옆기울기] ----------
export const POSE = 19 /* 17·18: 팔뚝 옆으로 눕히기 오·왼 */; const P = new Float32Array(POSE), zero = () => P.fill(0);
const drop = () => { let m = 0; for (let i = 0; i < 2; i++) m = Math.max(m, .40 * Math.cos(P[8 + i]) + .48 * Math.cos(P[8 + i] - P[10 + i])); return .88 - m; };
function guard(t, w = 1) { const b = Math.sin(t * 6.5); P[0] = -.78 + b * .04; P[1] = -.98 - b * .04; P[2] = -2.05; P[3] = -1.72; P[4] = .30; P[5] = -.28; P[6] = .15; P[7] = -.30; P[8] = -.30 + b * .03; P[9] = .40 + b * .03; P[10] = .40 + b * .06; P[11] = .46 + b * .06; P[12] = w; }
export const BLOW = [{ d: .34, hit: .30, dmg: 13, r: 1.22 }, { d: .40, hit: .32, dmg: 16, r: 1.28 }, { d: .56, hit: .44, dmg: 21, r: 1.25 }, { d: .60, hit: .40, dmg: 22, r: 1.45 }, { d: .56, hit: .34, dmg: 30, r: 1.5 }, { d: .64, hit: .50, dmg: 18, r: .95 },
  { d: .58, hit: .44, dmg: 22, r: 1.25 }, { d: .64, hit: .46, dmg: 26, r: 1.2 }, { d: .44, hit: .36, dmg: 15, r: 1.18 }, { d: .66, hit: .44, dmg: 25, r: 1.5 }, { d: .62, hit: .46, dmg: 18, r: 1.2 }, { d: .60, hit: .34, dmg: 30, r: 1.6 },
  { d: .62, hit: .46, dmg: 38, r: 1.45 }, { d: .46, hit: .42, dmg: 55, r: 1.45 }, { d: .54, hit: .44, dmg: 55, r: 1.4 }]; // 12 병 내려치기, 13 깨진 병 찌르기, 14 깨진 병 휘두르기
// 0 잽, 1 스트레이트, 2 왼손 훅, 3 앞차기, 4 점프 주먹, 5 밟기, 6 오른손 훅, 7 어퍼컷, 8 몸통 치기, 9 돌려차기, 10 싸커킥, 11 날아차기
const FLOW = { 0: [1, 2, 2, 6], 1: [2, 2, 7, 0], 2: [6, 6, 7, 1], 6: [2, 7, 7, 0], 7: [2, 0, 9, 6], 8: [6, 7, 7], 3: [0, 1], 9: [0, 2] }; // 이어 치기: 잽 → 스트레이트·레프트 훅 → 라이트 훅 → 어퍼컷처럼 앞 주먹의 반대쪽이 따라 나온다
const WEIGHT = [[0, 20], [1, 18], [2, 14], [6, 13], [7, 11], [8, 10], [3, 7], [9, 7]], LEGS = { 3: 1, 5: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: 1 }, GROUND = { 5: 1, 10: 1 };
function pick(last) { let n = 0; for (const [k, w] of WEIGHT) if (k !== last) n += w; n *= R(); for (const [k, w] of WEIGHT) if (k !== last && (n -= w) <= 0) return k; return 0; } // 같은 동작이 연달아 나오지 않게 고른다
const LOWST = { toss: 1 /* 날아가는 중 */, fall: 1, down: 1, up: 1, dead: 1 }, STOMPS = 4; export const lying_ = p => p.f && (p.f.st === 'down' || p.f.st === 'dead');
const CALM = { flee: 1, won: 1, leave: 1 }; // 싸울 뜻이 없는 상태
const chest = p => [p.x - Math.sin(p.yaw) * 1.12 * p.h, p.z - Math.cos(p.yaw) * 1.12 * p.h]; // 누운 사람의 가슴
const go = (i, w, ...v) => { let x = v[0]; for (let n = 1; n < v.length; n += 2) x += (v[n + 1] - x) * v[n]; P[i] += (x - P[i]) * w; }; // 장전 → 타격 → 뒤따름
const beat = (u, h) => ({ hit: cl((u - h * .52) / (h * .48)) ** 1.5, thru: ss((u - h) / .16), w: ss(u / (h * .36)) * (1 - ss((u - h - .20) / (.80 - h))) });
function hook(u, h, i) { // 팔꿈치를 어깨 높이로 들고 팔뚝을 눕혀 옆에서 돌려 친다. i 0 오른손, 1 왼손
  const { hit, thru, w } = beat(u, h), s = i ? -1 : 1, o = 1 - i, f = i ? 9 : 8, b = i ? 8 : 9;
  go(i, w, -1.36, hit, -1.74, thru, -1.70); go(2 + i, w, -1.75, hit, -1.42, thru, -1.62); go(4 + i, w, -1.30 * s, hit, -.42 * s, thru, .12 * s); go(17 + i, w, 1.15 * s, hit, 1.52 * s, thru, 1.52 * s);
  go(o, w, -.98); go(2 + o, w, -2.15); go(4 + o, w, -.22 * s); go(7, w, -.72 * s, hit, .72 * s, thru, 1.0 * s); go(6, w, .24, hit, .16); go(16, w, -.20 * s, hit, .26 * s, thru, .36 * s);
  go(f, w, .02, hit, -.34); go(2 + f, w, .50, hit, .46); go(b, w, .42, hit, .30); go(2 + b, w, .62, hit, .36); }
function upper(u, h) { // 무릎을 굽혀 주먹을 허리까지 내렸다가, 다리를 펴며 턱으로 올려 친다
  const { hit, thru, w } = beat(u, h); go(0, w, .42, hit, -1.15, thru, -1.52); go(2, w, -1.62, hit, -1.45, thru, -1.28); go(4, w, -.18, hit, .42, thru, .50); go(17, w, .35, hit, 0);
  go(1, w, -.98); go(3, w, -2.12); go(5, w, .20); go(7, w, -.72, hit, .55, thru, .72); go(6, w, .50, hit, -.06, thru, -.16); go(16, w, -.18, hit, .22);
  go(8, w, .50, hit, -.22); go(9, w, .92, hit, .26); go(10, w, 1.25, hit, .30); go(11, w, 1.32, hit, .30); }
export const packQ = (a, o, q) => { for (let i = 0; i < 16; i++) a[o + i] = q[i]; for (let i = 0; i < 2; i++) if (Math.abs(q[17 + i]) > .008) a[o + 2 + i] += 8 * Math.round(q[17 + i] * 64); }; // 팔뚝 눕히기 각도는 팔꿈치 값에 함께 실어 보낸다
export function blow(k, u) { // u 0~1
  const h = BLOW[k].hit, e = u < h ? ss(u / h) ** 1.6 : 1 - ss((u - h - .10) / (.9 - h)), wind = u < h ? Math.sin(PI * cl(u / h)) : 0, L = (i, v, q = e) => { P[i] += (v - P[i]) * q; };
  if (k === 0) { L(1, -1.60); L(3, -.06); L(5, -.12); L(7, -.72); L(6, .20); P[1] += wind * .25; }
  if (k === 1) { L(0, -1.58); L(2, -.05); L(4, .16); L(7, .78); L(6, .28); P[7] -= wind * .45; P[0] += wind * .35; L(8, -.48); L(10, .62); }
  if (k === 4) { const w = u < h ? Math.sin(PI * cl(u / h * .55)) : 0; L(0, -1.72); L(2, -.04); L(4, .18); L(7, .85); L(6, .42); P[0] += w * .9 * (1 - e); P[7] -= w * .7 * (1 - e); }
  if (k === 5) { const up = u < h * .62 ? ss(u / h / .62) : 1, dn = u < h * .62 ? 0 : ss((u - h * .62) / (h * .38)), w = u < h ? up : 1 - ss((u - h - .15) / (.85 - h)); L(8, 1.62 - .84 * dn, w); L(10, 1.95 - 1.52 * dn, w); L(9, -.10, w); L(11, .22, w); L(6, .10 + .28 * dn, w); L(7, 0, w); L(0, -.35, w); L(1, -.45, w); L(2, -1.0, w); L(3, -1.1, w); }
  if (k === 2 || k === 6) hook(u, h, k === 2 ? 1 : 0); if (k === 7) upper(u, h); if (k === 14) hook(u, h, 0);
  if (k === 12) { const { hit, thru, w } = beat(u, h); go(0, w, -2.75, hit, -1.25, thru, -.70); go(2, w, -1.55, hit, -.20, thru, -.35); go(4, w, -.10, hit, .22, thru, .38); go(1, w, -.95); go(3, w, -1.7); go(6, w, -.20, hit, .38, thru, .46); go(7, w, -.55, hit, .55, thru, .78); go(8, w, .05, hit, -.42); go(10, w, .30, hit, .55); go(9, w, .20, hit, .36); go(11, w, .35, hit, .42); }
  if (k === 13) { const { hit, thru, w } = beat(u, h); go(0, w, -.30, hit, -1.42, thru, -1.38); go(2, w, -2.05, hit, -.14, thru, -.30); go(4, w, -.15, hit, .20); go(1, w, -1.0); go(3, w, -1.9); go(6, w, .12, hit, .36); go(7, w, -.70, hit, .80); go(8, w, .10, hit, -.48); go(10, w, .40, hit, .62); go(9, w, .25, hit, .34); go(11, w, .40, hit, .30); }
  if (k === 8) { L(1, -1.02); L(3, -.55); L(5, -.25); L(6, .56); L(7, -.85); L(8, .15); L(9, .85); L(10, 1.05); L(11, 1.20); L(0, -1.0); }
  if (k === 9) { const c = u < h * .55 ? ss(u / h / .55) : 1, o = u < h * .55 ? 0 : u < h ? ss((u - h * .55) / h / .45) : 1, w = u < h ? c : 1 - ss((u - h - .12) / (.92 - h)); L(8, 1.42, w); P[10] += (1.95 * (1 - o) + .12 - P[10]) * w; L(9, -.10, w); L(11, .20, w); L(6, -.34, w); L(7, -.45 * o, w); L(0, .55, w); L(2, -.7, w); L(1, -1.1, w); P[16] = (-.75 + 1.05 * (u < h ? o : 1 + cl((u - h) / .3) * .5)) * w; }
  if (k === 10) { const b = u < h * .5 ? ss(u / h / .5) : u < h ? 1 - ss((u / h - .5) / .5) : 0, f = u < h * .5 ? 0 : u < h ? ss((u / h - .5) / .5) : 1 - ss((u - h - .16) / (.84 - h)), w = u < h ? cl(u / h * 4) : cl((1 - u) * 5), fl = u > h ? Math.sin(PI * cl((u - h) / .4)) * .45 : 0; P[8] += ((-.85 * b + (.52 + fl) * f) - P[8]) * w; P[10] += ((1.45 * b + .10) - P[10]) * w; L(9, .12, w); L(11, .30, w); P[6] += (.24 * b - .16 * f - P[6]) * w; P[7] += (.45 * b - .40 * f - P[7]) * w; L(0, -.9 * b + .55 * f, w); L(1, .5 * b - 1.0 * f, w); L(2, -.55, w); L(3, -.55, w); }
  if (k === 11) { const w = u < h ? ss(u / h) : 1 - ss((u - h - .25) / (.75 - h)); L(8, 1.45, w); L(10, .06, w); L(9, .55, w); L(11, 1.85, w); L(6, -.30, w); L(0, .45, w); L(1, -.95, w); L(2, -.6, w); L(3, -1.1, w); }
  if (k === 3) { const c = u < h * .6 ? ss(u / h / .6) : 1, o = u < h * .6 ? 0 : u < h ? ss((u - h * .6) / h / .4) : e; const w = u < h ? c : e; L(8, 1.45, w); P[10] += (1.75 * (1 - o) + .10 - P[10]) * w; L(6, -.22, w); L(9, -.05, w); L(11, .16, w); L(0, .35, w); L(2, -.9, w); L(7, .3, w); } }
function hurtPose(u, s) { const e = 1 - ss(u); P[6] -= .62 * e; P[7] += s * .75 * e; P[0] += .45 * e; P[1] += .45 * e; P[2] += .8 * e; P[3] += .8 * e; P[8] -= .2 * e; P[11] += .3 * e; }
function lying(s) { P[0] = s > 0 ? -2.55 : -.05; P[1] = s > 0 ? .10 : -2.7; P[2] = s > 0 ? -.6 : -.25; P[3] = s > 0 ? -.35 : -.8; P[4] = P[5] = 0; P[6] = -.05; P[7] = s * .15; P[8] = s > 0 ? .55 : .05; P[9] = s > 0 ? .04 : .62; P[10] = s > 0 ? 1.0 : .06; P[11] = s > 0 ? .05 : 1.1; P[12] = P[15] = 1; P[13] = -1.5; P[14] = 0; }
function falling(u, s) { const e = u * u * (2.2 - 1.2 * u); lying(s); P[0] = -1.1 - (P[0] < -2 ? 1.4 : -.8) * e; P[1] = -1.1 - (P[1] < -2 ? 1.4 : -.8) * e; P[13] = -1.5 * e; P[6] = -.45 * Math.sin(PI * u); P[14] = .22 * Math.sin(PI * u); }
function rising(u, s) { const a = ss(u / .45), b = ss((u - .4) / .6); lying(s); const k = Math.sin(PI * cl(u * .95 + .02)); P[13] = -1.5 * (1 - a) - .25 * a * (1 - b); P[6] = 1.0 * k; for (const i of [0, 1]) { P[i] = P[i] * (1 - a) + (.35 - 1.1 * b) * a; P[2 + i] = P[2 + i] * (1 - a) + (-.4 - 1.4 * b) * a; P[8 + i] = P[8 + i] * (1 - a) + (i ? 1.75 : 1.35) * a * (1 - b); P[10 + i] = P[10 + i] * (1 - a) + (i ? 2.25 : 2.35) * a * (1 - b); } P[14] = drop() * a; }
const settle = (cur, dt, k = 26) => { const e = 1 - Math.exp(-dt * k); for (let i = 0; i < POSE; i++) cur[i] += (P[i] - cur[i]) * e; };
// ---------- 주인공 ----------
export const hero = { on: false, x: 0, y: 0, z: 0, yaw: 0, ph: 0, am: 0, h: 1, w: 1.10, fl: 0, J: [.62, .085, .045, .06], P: [.045, .055, .09, .25], K: [.80, .76, .66, 0], F: [0, 1.5, .2, .3], q: new Float32Array(POSE), hp: 100, st: '', t: 0, k: 0, combo: 0, last: 9, safe: 9, arm: 0 /* 1 술병, 2 깨진 술병, 3 경찰봉 */, club: false /* 주운 경찰봉이 있다 */, pick: 0 /* 고른 무기 칸: 0 맨손, 1 술병, 3 경찰봉 */, next: false, hitDone: false, side: 1, foes: 0, tgt: null, air: 0, land: 0, jt: 0 /* 뛰기 전 웅크림 */, hop: false /* 스스로 뛰었다 */, lead: 0 /* 앞서는 다리 */, vy: 0, imp: 0 /* 착지 세기 */, guard: 0, flash: 0, act: null /* 정해진 동작을 할 때 자세를 대신 정하는 함수(car.js) */ };
hero.fl = 1 << F.hero; hero.J = [...hex('#1d1a19'), 1.06 /* 가죽 */]; hero.P = [...hex('#2b3f58'), .12]; hero.F = [0, 1.5, .9, .9]; hero.w = 1; hero.h = 1.03; // 생김새는 hero.js
export const events = { hit: null, crime: null /* 시민을 때렸다 */, waste: null /* 경찰에게 맞아 쓰러졌다 */, unseat: null /* 자전거에서 떨어졌다 */, drag: null /* 경찰이 차에서 끌어낸다(car.js) */, thrown: null /* 내던져졌다 */ }; // 소리(main 이 채운다)
const fighters = [], heading = () => bike.tp ? bike.face : bike.yaw, canHit = p => p.on && p.h > .84 && p.F[2] !== .99;
function* around(x, z) { const i = Math.floor(x / 8), j = Math.floor(z / 8); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of hash.get((i + a) * 4096 + j + b) || []) yield p; }
export function jump() { if (!bike.walk || bike.hold || bike.air || hero.st === 'down' || hero.st === 'up' || hero.st === 'hurt' || hero.jt > 0) return; hero.jt = Math.hypot(bike.wx, bike.wz) > 2 ? .05 : .10; } // 먼저 무릎을 굽혔다가 뛰어오른다
function leap(dt) { if (!(hero.jt > 0)) return; if (bike.air || bike.hold || !bike.walk || hero.st === 'down' || hero.st === 'hurt') { hero.jt = 0; return; } if ((hero.jt -= dt) > 0) return; hero.jt = 0; hero.hop = true; hero.lead = Math.sin(bike.ph) > 0 ? 0 : 1; bike.air = true; bike.vy = 4.2; bike.y += .03; }
export function punch() { if (!bike.walk || bike.hold || bike.load) return; if (hero.st === 'blow') { if (hero.t > BLOW[hero.k].d * .35) hero.next = true; return; } if (!hero.st) swing(); }
function swing() {
  hero.st = 'blow'; hero.t = 0; hero.next = hero.hitDone = false; const y = heading(); let b = null, bs = 1e9, foe = false; // 서서 덤비는 상대가 먼저, 그중 가까운 쪽. 맞고 밀려난 상대도 놓치지 않게 3.4m 까지 본다
  for (const p of around(bike.x, bike.z)) { if (!canHit(p) || p.f && LOWST[p.f.st]) continue; const dx = p.x - bike.x, dz = p.z - bike.z, d = Math.hypot(dx, dz); const F = !!p.f && !CALM[p.f.st]; if (d > (F ? 3.4 : 2.6) || Math.abs((p.y ?? H(p.x, p.z)) - bike.y) > 1) continue; const a = Math.abs(wrap(Math.atan2(dx, dz) - y)); if (a > (bike.tp ? F ? 4 : 2 : .8)) continue; const s = F ? d + a * .2 - 100 : d + a * .7; if (s < bs) { bs = s; b = p; foe = F; } }
  // 서서 덤비는 상대가 없을 때만 발밑에 쓰러진 사람을 밟는다(E 는 언제나 밟기)
  let g = null, gs = 2.4; if (!bike.air) for (const p of fighters) if (p.f && p.f.st === 'down') { const [cx, cz] = chest(p), d = Math.min(Math.hypot(cx - bike.x, cz - bike.z), Math.hypot(p.x - bike.x, p.z - bike.z) + .35); if (d < gs && Math.abs(p.y - bike.y) < .8) { gs = d; g = p; } }
  if (g && (!foe || hero.low)) { hero.k = R() < .5 ? 5 : 10; hero.tgt = g; // 밟기와 싸커킥을 섞는다
    hero.last = 9; return; }
  hero.tgt = b; if (bike.air) { hero.k = hero.arm || R() < .6 ? 4 : 11; return; } if (hero.arm) { hero.k = hero.arm === 1 ? 12 : hero.arm === 3 ? hero.k === 12 ? 14 : 12 : hero.k === 13 ? 14 : 13; return; } { const F = hero.last < .9 && FLOW[hero.combo]; hero.k = hero.combo = F ? F[R() * F.length | 0] : R() < .55 && hero.combo !== 0 ? 0 : pick(hero.combo); } }
export function stomp() { hero.low = true; punch(); hero.low = false; } // E: 다른 상대가 있어도 쓰러진 사람을 밟는다
// 병이 닿는 거리에 벽·차·나무·기둥·가구가 있나 → [거리, 높이]
function solid(y) { const s = Math.sin(y), c = Math.cos(y), L = 1.15; let b = null; for (const [h0, h1] of [[1.35, 1.2], [1.3, .75]]) { const t = sweep(bike.x, bike.y + h0, bike.z, bike.x + s * L, bike.y + h1, bike.z + c * L, .08); if (t < 1 && (!b || t * L < b[0])) b = [Math.max(.3, t * L), h0 + (h1 - h0) * t]; }
  if (!b) { const X = bike.x + s * .72, Z = bike.z + c * .72; gather(X, Z, .6, bike.y + .55, bike.y + 1.5, null, null); if (deepest(X, Z, .24) > 0) b = [.75, 1.1]; } return b; } // 가는 기둥·난간
function land() { // 닿는 범위 안의 모두에게
  if (GROUND[hero.k]) { const p = hero.tgt; if (!p || !p.f || p.f.st !== 'down') return; const [cx, cz] = chest(p); if (Math.hypot(cx - bike.x, cz - bike.z) > 1.05) return; if (hero.k === 10) { const a = heading(); p.f.vx = Math.sin(a) * 2.6; p.f.vz = Math.cos(a) * 2.6; } trample(p, cx, cz); return; }
  const wp = hero.arm && (hero.k > 11 || hero.k === 4), B = wp ? { ...BLOW[hero.k], dmg: hero.arm === 2 ? 55 : 38 } : BLOW[hero.k], y = heading(); let n = 0; land.civ = false; for (const p of [...around(bike.x, bike.z)]) { if (!p.on) continue; const dx = p.x - bike.x, dz = p.z - bike.z, d = Math.hypot(dx, dz) || .01, a = Math.abs(wrap(Math.atan2(dx, dz) - y)); if (Math.abs((p.y ?? H(p.x, p.z)) - bike.y) > 1.1) continue; if (d < B.r && a < (hero.k === 2 || hero.k === 6 || hero.k === 9 ? 1.15 : .75) && canHit(p) && hurt(p, B, dx / d, dz / d)) { n++; if (!p.cop) land.civ = true; } }
  if (wp) { const o = n ? null : solid(y), d = o ? o[0] : .8, Y = bike.y + (o ? o[1] : 1.5), X = bike.x + Math.sin(y) * d, Z = bike.z + Math.cos(y) * d; if (o) { spark(X, Y, Z, 12); ch.shake = .35; events.hit?.(3); } events.armed?.(n || o ? 1 : 0, X, Y, Z); } if (n) { if (land.civ) events.crime?.('hit'); panic(9); // 헛주먹에는 아무도 놀라지 않는다. 정말 싸움이 났을 때만 피한다
    spark(bike.x + Math.sin(y) * .85, bike.y + ({ 3: 1.05, 8: 1.12, 9: 1.2, 11: 1.0 }[hero.k] ?? 1.45), bike.z + Math.cos(y) * .85, B.dmg); ch.shake = Math.min(1, B.dmg / 26); events.hit?.(B.dmg * .28); } }
const TOUGH = 2; // 주인공 맷집: 2 면 체력이 두 배인 것과 같다(체력 막대는 0~100 그대로)
export function heroHurt(p, dx, dz, dmg) { if (hero.dead) return; if (hero.st === 'down' || hero.st === 'up') { if (!p.cop) return; if (hero.st === 'down') { hero.hp = 0; hero.dead = true; events.waste?.(); return; } } hero.hp -= dmg / TOUGH; hero.safe = 0; hero.flash = 1; bike.wx += dx * 1.8; bike.wz += dz * 1.8; hero.side = R() < .5 ? 1 : -1; ch.shake = .7; events.hit?.(3.5); spark(bike.x - dx * .2, bike.y + 1.5, bike.z - dz * .2, 12);
  if (hero.hp <= 0) { if (p.cop) { hero.dead = true; events.waste?.(); } hero.hp = 0; hero.st = 'down'; hero.t = 0; if (bike.tp) bike.face = Math.atan2(-dx, -dz); for (const q of fighters) if (q.f && !q.cop && !LOWST[q.f.st]) { q.f.st = 'won'; q.f.t = -R() * .8; } } else if (hero.st !== 'blow' || dmg > (p.cop ? 13 : 9)) { hero.st = 'hurt'; hero.t = 0; } }
export function stepHero(dt) { // updateBike 다음에 부른다
  hero.t += dt; hero.last += dt; hero.safe += dt; hero.flash = Math.max(0, hero.flash - dt * 2.2); if (hero.safe > 5 && hero.st !== 'down') hero.hp = Math.min(100, hero.hp + dt * 14); let near = 0, foes = 0; for (const p of fighters) { if (!p.f || p.f.st === 'flee' || p.f.st === 'report' || p.f.st === 'toss' || bike.car && !p.cop || p.f.st === 'won' || p.f.st === 'dead' || inn.on && !p.inn || p.cop && Math.hypot(p.x - bike.x, p.z - bike.z) > 25) continue; foes++; if (Math.hypot(p.x - bike.x, p.z - bike.z) < 5) near++; } hero.foes = foes;
  if (!bike.walk) { hero.st = ''; bike.slow = 1; hero.jt = hero.land = 0; hero.hop = false; return; } leap(dt);
  const v = Math.hypot(bike.wx, bike.wz);
  if (hero.st === 'blow') { const B = BLOW[hero.k]; hero.last = 0; if (hero.tgt && hero.tgt.on) { const [tx, tz] = GROUND[hero.k] ? chest(hero.tgt) : [hero.tgt.x, hero.tgt.z], keep = hero.k === 5 ? .46 : hero.k === 10 ? .62 : .85, dx = tx - bike.x, dz = tz - bike.z, d = Math.hypot(dx, dz) || 1; if (bike.tp) bike.face += wrap(Math.atan2(dx, dz) - bike.face) * Math.min(1, dt * 22); if (!hero.hitDone && d > keep + .1) { const s = Math.min(GROUND[hero.k] ? 6 : 3.4, (d - keep) * 9); bike.wx = dx / d * s; bike.wz = dz / d * s; } } if (!hero.hitDone && hero.t >= B.d * B.hit) { hero.hitDone = true; land(); } if (hero.t >= B.d) { hero.st = ''; if (hero.next) swing(); } }
  else if (hero.st === 'hurt' && hero.t > .30) hero.st = ''; else if (hero.st === 'down' && hero.t > 3 && !hero.dead) { hero.st = 'up'; hero.t = 0; } else if (hero.st === 'up' && hero.t > 1.2) { hero.st = ''; hero.hp = 60; hero.safe = 4; }
  bike.slow = hero.st === 'down' || hero.st === 'up' ? 0 : hero.st === 'blow' ? bike.air ? 1 : .22 : hero.st === 'hurt' ? .4 : 1; bike.slow *= drunk.slow; bike.turn = hero.st !== 'blow' && hero.st !== 'down' && hero.st !== 'up';
  const gw = near || hero.last < 1.6 ? 1 : 0; hero.guard += (gw - hero.guard) * Math.min(1, dt * 8); if (gw && near && bike.tp && !hero.st && v < 2.4) { let b = null, bd = 5; for (const p of fighters) if (p.f && p.f.st !== 'flee' && p.f.st !== 'report' && !LOWST[p.f.st] && p.f.st !== 'won') { const d = Math.hypot(p.x - bike.x, p.z - bike.z); if (d < bd) { bd = d; b = p; } } if (b) { bike.turn = false; bike.face += wrap(Math.atan2(b.x - bike.x, b.z - bike.z) - bike.face) * Math.min(1, dt * 9); } }
  hero.air = bike.air ? hero.air + dt : 0; if (bike.air) { hero.vy = bike.vy; hero.land = 0; hero.fell = true; } else { if (hero.fell) { hero.fell = false; hero.imp = cl((-hero.vy - 1.6) / 4) * (hero.hop ? 1 : .8); hero.land = hero.imp > .05 ? 1 : 0; hero.hop = false; } hero.land = Math.max(0, hero.land - dt * 2.7); }
}
let clock = 0;
// 공중 자세: 차고 오르기(다리가 뒤에 남고 팔이 솟는다) → 꼭대기(무릎이 올라온다) → 내려오기(다리를 뻗어 땅을 찾는다). 달리면 다리를 앞뒤로 벌린다
//        앞팔  뒷팔  팔꿈치  숙임  앞다리 뒷다리 앞무릎 뒷무릎
const HOPS = [[-1.75, -1.55, -.55, .02, -.05, -.20, .22, .38], [-1.15, -.90, -.85, .20, .72, .40, 1.05, .95], [-.62, -.80, -.60, .10, .34, .12, .38, .42]], LEAPS = [[.55, -1.15, -.95, .16, .95, -.50, 1.00, .30], [.40, -.95, -.90, .20, .85, -.60, .62, .95], [.05, -.70, -.70, .14, .52, -.22, .16, .75]];
function midair(run, k) { const r = cl(hero.vy / 4.2, -1, 1), a = ss(r), c = ss(-r), b = 1 - a - c, l = hero.lead, o = 1 - l, g = i => { const f = A => A[0][i] * a + A[1][i] * b + A[2][i] * c; return f(HOPS) * (1 - run) + f(LEAPS) * run; }, to = (i, v) => { P[i] += (v - P[i]) * k; }; to(l, g(0)); to(o, g(1)); to(2, g(2)); to(3, g(2)); const out = .22 * (b + c) * (1 - run * .5); to(4, -out); to(5, out); to(6, g(3)); to(7, (l ? -.12 : .12) * run); to(8 + l, g(4)); to(8 + o, g(5)); to(10 + l, g(6)); to(10 + o, g(7)); to(12, 1); to(15, 1); to(14, 0); }
function squat(k, run, up, st) { // k 만큼 무릎을 굽힌다. 서 있으면 다리 전체를 맡아 발이 땅에 붙어 있게 한다
  const w = k * (1 - .5 * run), G = hero.guard >= .02, leg = (i, v) => { const b = G ? P[i] : 0; P[i] = b + (v - b) * w; }, arm = (i, v) => { P[i] = G ? P[i] + (v - P[i]) * k * .8 : v; }; leg(8, .78); leg(9, .70); leg(10, 1.42); leg(11, 1.34); P[15] = Math.max(P[15], w, st); P[6] += .34 * k; arm(0, up ? .62 : -.42); arm(1, up ? .55 : -.50); arm(2, -.55); arm(3, -.60); P[12] = Math.max(P[12], k * (up ? 1 : .8)); }
export function poseHero(dt) { // 화면에 그릴 자세
  clock += dt; zero(); const v = Math.hypot(bike.wx, bike.wz), run = cl((v - 1.9) / 1.6); hero.x = bike.x; hero.y = bike.y + .015; hero.z = bike.z; hero.yaw = heading() + hero.q[16]; hero.ph = bike.ph; hero.am += ((v > .1 ? .35 + cl(v / 1.5) * .55 + run * .75 : 0) - hero.am) * Math.min(1, dt * 9); hero.F[0] = hero.fl; hero.K[3] = 0;
  if (!bike.walk) return poseRider();
  guard(clock, hero.guard * (1 - run)); const st = 1 - cl(v / .7); P[15] = hero.guard * st; if (hero.guard < .02) { P[15] = 0; P[6] = P[7] = 0; if (!hero.st) { P[8] = P[9] = P[10] = P[11] = P[0] = P[1] = P[4] = P[5] = 0; P[2] = P[3] = -.26; } } else { P[6] *= hero.guard; P[7] *= hero.guard * (1 - run); } P[6] += run * .17;
  if (hero.st === 'blow') { P[12] = 1; blow(hero.k, hero.t / BLOW[hero.k].d); if (LEGS[hero.k]) P[15] = 1; else P[15] = Math.max(P[15], .8); } if (hero.st === 'hurt') { P[12] = 1; hurtPose(hero.t / .32, hero.side); }
  const hopK = bike.air ? hero.hop ? 1 : ss((hero.air - .12) / .25) : 0; /* 턱에서 잠깐 떨어질 때는 걷던 자세를 지킨다 */
  if (hopK > .01) { midair(run, hopK); if (hero.st === 'blow') blow(hero.k === 11 ? 11 : 4, hero.t / BLOW[hero.k].d); }
  else if (hero.jt > 0 && !hero.st) squat(run > .3 ? .55 : .9, run, 1, st);
  else if (hero.land > 0 && !hero.st) { const t = 1 - hero.land; squat(hero.imp * (t < .22 ? ss(t / .22) : 1 - ss((t - .22) / .78)) * (1 - .45 * run), run, 0, st); } // 닿으면서 무릎으로 받고 천천히 편다
  if (drunk.k && hero.st !== 'down' && hero.st !== 'up') { P[6] += drunk.lean; P[7] += drunk.twist; hero.K[3] = drunk.roll; }
  if (hero.act && hero.st !== 'down' && hero.st !== 'up') hero.act();
  if (P[15] > 0 && !bike.air) P[14] = drop() * P[15] + (hero.sink || 0);
  if (hero.st === 'down') hero.t < .5 ? falling(hero.t / .5, hero.side) : lying(hero.side); if (hero.st === 'up') rising(hero.t / 1.2, hero.side); settle(hero.q, dt, hero.jt > 0 ? 34 : bike.air && !hero.st ? 15 : hero.st === 'blow' ? 38 : hero.st === 'up' || hero.st === 'down' ? 30 : 18);
}
const ik = (dy, dz, a, b) => { const d = Math.min(a + b - .004, Math.hypot(dy, dz)), f = Math.atan2(dz, -dy); return [f, Math.acos(cl((a * a + d * d - b * b) / (2 * a * d), -1, 1)), PI - Math.acos(cl((a * a + b * b - d * d) / (2 * a * b), -1, 1))]; };
function poseRider() { // 자전거: 페달과 손잡이에 손발을 맞춘다. 오토바이는 발판과 핸들(moto.js 의 RIDE)
  const Q = bike.car?.ride, OY = Q ? Q.oy : .08, OZ = Q ? Q.oz : -.17, tuck = Q ? cl(Math.abs(bike.v) / 26) * .16 : 0, lean = Q ? Q.lean + tuck : .40, brk = Q ? bike.car.str || 0 : 0, t = -Math.atan(bike.pit) * .95, s = Math.sin(t), c = Math.cos(t), fx = Math.sin(bike.yaw), fz = Math.cos(bike.yaw), oz = s * OY + c * OZ, l = -bike.lean; hero.yaw = bike.yaw; const sx = -Math.sin(l) * OY; hero.x = bike.x + fx * oz + fz * sx; hero.z = bike.z + fz * oz - fx * sx; hero.y = bike.y + .02 + c * OY - s * OZ; hero.am = 0;
  for (let i = 0; i < 2; i++) { const a = bike.wheel * .42 + (i ? PI : 0), py = Q ? Q.foot[1] : .30 - Math.sin(a) * .17, pz = Q ? Q.foot[2] : -.03 + Math.cos(a) * .17, [f, al, k] = ik(py + .085 - .88 - OY, pz - .06 - OZ, .40, .39); P[8 + i] = f + al; P[10 + i] = k; const S = .93 + .415 * Math.cos(lean) + OY, Z = .415 * Math.sin(lean) + OZ, [g, be, el] = ik((Q ? Q.hand[1] : 1.075) - S, (Q ? Q.hand[2] + (i ? 1 : -1) * brk * .3 : .20) - Z, .245, .30); P[i] = -(g - be) - lean; P[2 + i] = -el; P[4 + i] = i ? .22 : -.22; } P[6] = lean; P[12] = P[15] = 1; P[13] = t; P[14] = 0; hero.K[3] = l; hero.q.set(P); }
// ---------- 행인 ----------
const CARRY = 1 << F.umb | 1 << F.phone | 1 << F.tote;
function join(p, st, t = 0) { if (p.f) return; p.f = { st, t, hp: 100, stomp: 0, downs: 0, jolt: 0, cd: .5 + R() * .9, k: 0, vx: 0, vz: 0, side: R() < .5 ? 1 : -1, fl: p.F[0], q: new Float32Array(POSE), v: 0, c: R() * 9, done: false }; p.y = p.y ?? H(p.x, p.z); p.F[0] &= ~CARRY; p.idle = 0; fighters.push(p); }
export function witness(p) { if (!p.f) join(p, 'report'); const f = p.f; f.st = 'report'; f.t = 0; f.rp = 0; f.said = 0; } // 물러나서 전화를 건다(report.js)
function scare(p) { if (R() < .75) { join(p, 'flee', -R() * .35); } else { p.idle = Math.max(p.idle, 4 + R() * 3); p.look = 5; } }
function hurt(p, B, dx, dz) { if (p.cop) return p.hurt(B, dx, dz);
  const first = !p.f || p.f.st === 'flee' || p.f.st === 'report' || p.f.st === 'won'; if (!p.f) join(p, 'guard'); const f = p.f; if (LOWST[f.st]) return false;
  if (first) { for (const q of ppl) if (q.on && !q.f && canHit(q) && q !== p && (q.lead === p || p.lead === q || q.lead && q.lead === p.lead) && Math.hypot(q.x - p.x, q.z - p.z) < 7) { join(q, 'guard', 0); q.f.cd = 1 + R(); } } // 일행도 가세한다
  f.hp -= B.dmg; f.vx = dx * (1.5 + B.dmg * .09); f.vz = dz * (1.5 + B.dmg * .09); p.yaw = Math.atan2(-dx, -dz); f.side = R() < .5 ? 1 : -1; f.t = 0; f.st = f.hp <= 0 ? 'fall' : 'hurt'; f.lay = null; f.still = false; if (f.hp <= 0) f.downs++; return true; }
function panic(r) { for (const p of [...around(bike.x, bike.z)]) if (p.on && !p.f && !p.led && !(p.look > 0) && Math.hypot(p.x - bike.x, p.z - bike.z) < r) scare(p); }
function trample(p, x, z) { const f = p.f; if (!p.cop) events.crime?.('hit'); f.stomp++; f.jolt = 1; f.t = Math.min(f.t, 1); ch.shake = .55; events.hit?.(5); spark(x, p.y + .3, z, 14); panic(10); if (!p.inn && f.stomp >= (p.cop ? 5 : STOMPS)) { f.st = 'dead'; f.t = 0; f.hp = 0; cash.drop(x, p.y, z); events.dead?.(); } }
// 벽 충돌: 서 있으면 몸통 원 하나, 쓰러지면 발끝에서 머리까지 원 넷. 벽을 등지고 쓰러지면 벽을 따라 눕게 방향을 고른다
const STAND = [[0, .27]], LAY = [[0, .2], [.55, .24], [1.1, .26], [1.62, .2]];
function room(p, yaw, parts) { let k = 0; for (const [d, r] of parts) { const x = p.x - Math.sin(yaw) * d * p.h, z = p.z - Math.cos(yaw) * d * p.h; k = Math.max(k, deepest(x, z, r), escape(x, z, p.y) ? 9 : 0); } return k; }
function layAt(p) { gather(p.x, p.z, 2.3, p.y + .30, p.y + .95, null, null); let b = p.yaw, bk = 1e9; for (const o of [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.2, -2.2, 2.7, -2.7, PI]) { const k = room(p, p.yaw + o, LAY); if (k < bk - .02) { bk = k; b = p.yaw + o; } if (k < .02) break; } return b; }
function walls(p, X, Z, dt) { // (p.x, p.z)에서 (X, Z)로 옮기되 벽에 닿으면 밀려 나온다
  const low = LOWST[p.f.st], parts = low ? LAY : STAND, dx = X - p.x, dz = Z - p.z, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / .1)), e = escape(p.x, p.z, p.y); if (e) { const a = e[0] - p.x, b = e[1] - p.z, l = Math.hypot(a, b) || 1, s = Math.min(l, dt * 5); return [p.x + a / l * s, p.z + b / l * s]; }
  if (low && L < 2e-4 && p.f.still) return [p.x, p.z]; gather(p.x, p.z, L + (low ? 2.3 : .6), p.y + (low ? .30 : .44), p.y + (low ? .95 : 1.7), null, null); let x = p.x, z = p.z, left = 0; const cap = low ? dt * 3.5 / n : 9;
  for (let q = 0; q < n; q++) { x += dx / n; z += dz / n; for (let it = 0; it < 4; it++) { left = 0; for (const [d, r] of parts) { const k = deepest(x - Math.sin(p.yaw) * d * p.h, z - Math.cos(p.yaw) * d * p.h, r); if (k <= .002) continue; left = Math.max(left, k); const [a, b] = exz(), s = Math.min(1, cap / k); x += a * s; z += b * s; } if (left < .004) break; } }
  p.f.still = left < .01; return [x, z]; }
// 끌려 나오고(held: car.js 가 자리를 정한다), 던져지거나 차에 치여 날아가 등으로 떨어진다
export function grip(p, x, y, z, yaw) { if (p.f) leave(p); p.back = 0; Object.assign(p, { on: true, x, y, z, yaw, ex: 0, ez: 0, v: 0, idle: 0, look: 0, push: 0, lead: null }); join(p, 'toss'); p.f.held = true; p.f.tilt = 0; p.f.downs = R() < .35 ? 1 : 2; /* 셋 중 하나는 일어나 덤빈다 */ return p; }
export function fling(p, vx, vy, vz) { if (!p.f) join(p, 'toss'); const f = p.f; f.st = 'toss'; f.t = 0; f.held = false; f.tilt ??= 0; f.vx = vx; f.vy = vy; f.vz = vz; f.lay = null; f.still = false; }
export function runOver(p, vx, vz, sp) { p.yaw = Math.atan2(-vx, -vz); p.y ??= H(p.x, p.z); if (p.f) p.f.downs++; fling(p, vx * .62, 1.6 + sp * .11, vz * .62); p.f.downs = 2; p.f.hp = 60; p.f.why = 'ran'; p.y += .05; events.crime?.('run'); events.hit?.(5); panic(12); spark(p.x, p.y + 1, p.z, 16); }
export const struckBy = (p, dmg, dx, dz) => p.hurt({ dmg }, dx, dz), alarm = panic;
function toss(p, dt) { const f = p.f; f.t += dt; f.c += dt; f.am = 0; f.v = 0; zero(); lying(f.side); const k = f.held ? 0 : ss(f.t / .42), a = Math.sin(f.c * 17), b = Math.cos(f.c * 14); // 팔다리를 허우적거린다
  const m = (i, v, w) => { P[i] = v * (1 - w) + P[i] * w; }; m(0, -1.9 + a * .55, k); m(1, -1.7 - b * .6, k); m(2, -.5, k); m(3, -.6, k); m(6, .32, k); m(7, a * .2, k); m(8, .55 + b * .35, k); m(9, .30 - a * .4, k); m(10, .9, k); m(11, .7, k); P[13] = f.tilt + (-1.5 - f.tilt) * k; P[12] = P[15] = 1; P[14] = 0;
  if (!f.held) { f.vy -= 11 * dt; const [x, z] = walls(p, p.x + f.vx * dt, p.z + f.vz * dt, dt); if (Math.hypot(x - p.x, z - p.z) < Math.hypot(f.vx, f.vz) * dt * .5) { f.vx *= .3; f.vz *= .3; } p.x = x; p.z = z; p.y += f.vy * dt; const g = support(x, z, p.y + .1, .3); if (p.y <= g && f.vy < 0) { p.y = g; f.st = 'down'; f.t = 0; f.jolt = .8; f.vx *= .55; f.vz *= .55; f.still = false; events.hit?.(4.5); if (Math.hypot(bike.x - x, bike.z - z) < 9) ch.shake = Math.max(ch.shake, .35); } }
  settle(f.q, dt, 20); }
export function npc(p, dt, dd) { // 싸움에 낀 행인의 한 프레임. 경로 대신 직접 움직인다
  if (p.f.st === 'toss') return toss(p, dt);
  const f = p.f; f.t += dt; f.c += dt; const ex = bike.x - p.x, ez = bike.z - p.z, d = Math.hypot(ex, ez) || .01, ux = ex / d, uz = ez / d, hit = hero.st === 'down' || hero.st === 'up'; let mx = 0, mz = 0, face = null, sp = 0; zero();
  if (f.st === 'guard') { const swinging = fighters.reduce((n, q) => n + (q.f && q.f.st === 'blow' ? 1 : 0), 0); f.cd -= dt; if (hit) { f.st = 'won'; f.t = 0; } else if (dd > 24 || !bike.walk && dd > 9 || !bike.walk && f.t > 6) { f.st = 'won'; f.t = 1.2; }
    face = Math.atan2(ux, uz); const want = 1.02; if (d > want + .12) { sp = d > 4 ? 3.7 : d > 2 ? 2.4 : 1.3; mx = ux; mz = uz; } else if (d < want - .2) { sp = .9; mx = -ux; mz = -uz; } else { sp = .35; mx = -uz * f.side; mz = ux * f.side; }
    if (d < 1.32 && f.cd <= 0 && swinging < 3 && bike.walk && Math.abs(p.y - bike.y) < .7) { f.st = 'blow'; f.t = -.12; f.k = pick(f.k); f.done = false; f.cd = .7 + R() * 1.3; }
    guard(f.c); P[15] = 1 - cl(f.v / .7); if (f.v > 2.2) { P[12] = .35; P[6] = .2; } }
  else if (f.st === 'blow') { const B = BLOW[f.k], u = f.t / (B.d * 1.15); face = Math.atan2(ux, uz); if (u < B.hit && d > .95) { mx = ux; mz = uz; sp = 1.6; } guard(f.c); if (u > 0) blow(f.k, u); P[15] = 1; if (!f.done && u >= B.hit) { f.done = true; if (d < B.r + .08 && bike.y - p.y < .45 && bike.walk) heroHurt(p, ux, uz, B.dmg * .5); } if (u >= 1) { f.st = 'guard'; f.t = 0; } }
  else if (f.st === 'hurt') { guard(f.c); hurtPose(f.t / .42, f.side); P[15] = 1; if (f.t > .42) { f.st = 'guard'; f.t = 0; f.cd = Math.min(f.cd, .15 + R() * .5); } }
  else if (f.st === 'fall') { if (f.lay === null) f.lay = layAt(p); p.yaw += wrap(f.lay - p.yaw) * Math.min(1, dt * 14); falling(cl(f.t / .5), f.side); if (f.t > .5) { f.st = 'down'; f.t = 0; } }
  else if (f.st === 'down') { lying(f.side); jolt(f, dt); P[6] += Math.sin(f.c * 2.2) * .02; if (f.t > 6) { f.st = 'up'; f.t = 0; } }
  else if (f.st === 'dead') { lying(f.side); jolt(f, dt); if (f.t > 22 || dd > 70) { leave(p); p.back = 0; p.y = undefined; p.on = false; return; } }
  else if (f.st === 'up') { rising(cl(f.t / 1.25), f.side); if (f.t > 1.25) { f.st = f.downs > 1 ? 'flee' : 'guard'; f.t = f.downs > 1 ? 1 : 0; f.hp = 50; f.stomp = 0; /* 한 번은 다시 덤비고, 두 번째는 달아난다 */ f.cd = .3 + R() * .5; if (f.st === 'flee') events.victim?.(p); } }
  else if (f.st === 'won') { guard(f.c, cl(1 - f.t)); P[6] *= P[12]; P[7] *= P[12]; if (f.t > 1.3) return leave(p); }
  else if (f.st === 'report') { // 112 신고: 거리를 벌린 뒤 서서 통화한다
    if (!f.rp) { mx = -ux; mz = -uz; sp = 3.6; P[6] = .16; if (f.t > .6 && d > 9 || f.t > 2.4) { f.rp = 1; f.t = 0; } } else { face = Math.atan2(ux, uz) + .5; if (d < 4) { mx = -ux; mz = -uz; sp = 1.1; } P[0] = -.95; P[2] = -2.42; P[4] = -.42; P[1] = -.15; P[3] = -.5; P[6] = .05; P[7] = Math.sin(f.c * 1.7) * .08; P[12] = .75; if (f.t > 12) { f.st = 'flee'; f.t = 1; events.called?.(p); } } }
  else if (f.st === 'flee') { if (f.t > 0) { mx = -ux; mz = -uz; sp = f.downs ? 2.2 : 3.5; P[6] = .16; } else { P[0] = P[1] = -1.2; P[2] = P[3] = -1.6; P[12] = 1; } if (f.t > 5.5 || dd > 26) return leave(p); }
  f.v += (sp - f.v) * Math.min(1, dt * 7); let vx = mx * f.v + f.vx, vz = mz * f.v + f.vz; f.vx *= Math.exp(-dt * 5.5); f.vz *= Math.exp(-dt * 5.5);
  if (!LOWST[f.st]) for (const q of fighters) if (q !== p && q.f && !LOWST[q.f.st]) { const a = p.x - q.x, b = p.z - q.z, l = Math.hypot(a, b) || .01; if (l < .95) { vx += a / l * (.95 - l) * 5; vz += b / l * (.95 - l) * 5; } } // 서로 겹치지 않고 빙 둘러선다
  if (d < .62 && !LOWST[f.st]) { vx -= ux * (.62 - d) * 8; vz -= uz * (.62 - d) * 8; }
  const X = p.x + vx * dt, Z = p.z + vz * dt; let nx = p.x, nz = p.z; if (!blocked(X, Z)) { nx = X; nz = Z; } else if (!blocked(X, p.z)) nx = X; else if (!blocked(p.x, Z)) nz = Z; else f.side = -f.side; [nx, nz] = walls(p, nx, nz, dt); const s = support(nx, nz, p.y, .45); if (s - p.y > .46 || H(nx, nz) - p.y > .6) { nx = p.x; nz = p.z; } p.ex += nx - p.x; p.ez += nz - p.z; p.x = nx; p.z = nz; const g = support(nx, nz, p.y, .45); p.y += (g - p.y) * Math.min(1, dt * 12);
  if (face === null && f.v > .4 && (mx || mz)) face = Math.atan2(mx, mz); if (face !== null) p.yaw += wrap(face - p.yaw) * Math.min(1, dt * 10); const w = f.v; p.v = w; p.ph += w * dt * (w > 2.4 ? 2.75 : 4.6) / p.h * (f.st === 'guard' && mx * ux + mz * uz < 0 ? -1 : 1); f.am = w > .15 ? .3 + cl(w / 1.5) * .55 + cl((w - 1.9) / 1.6) * .75 : 0;
  if (P[15] > 0 && !LOWST[f.st]) P[14] = drop() * P[15]; settle(f.q, dt, f.st === 'blow' ? 34 : 24); }
function jolt(f, dt) { f.jolt = Math.max(0, f.jolt - dt * 3.2); const j = Math.sin(f.jolt * PI) * f.jolt; P[6] += .55 * j; P[8] += .5 * j; P[9] += .35 * j; P[0] += .5 * j; P[1] += .5 * j; }
function leave(p) { p.back = 1; p.F[0] = p.f.fl; p.f = null; const i = fighters.indexOf(p); if (i >= 0) fighters.splice(i, 1); }
export const quit = p => { if (p.f) leave(p); p.back = 0; };
// ---------- 맞는 순간의 번쩍임 ----------
const sparks = []; let si = 0;
export function buildFight(scene) { for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { k: { value: 1 }, s: { value: 0 } }, vertexShader: 'varying vec2 q;uniform float k;void main(){q=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*(.30+.55*k);p.z+=.25;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 q;uniform float k,s;void main(){float r=length(q),a=atan(q.y,q.x)+s,ry=pow(abs(cos(a*3.5)),14.)*smoothstep(1.,.15,r)*smoothstep(k*.75-.1,k*.75+.12,r),c=smoothstep(.34*(1.-k),.0,r);gl_FragColor=vec4(vec3(1.,.93,.78)*(ry*.8+c*1.1)*(1.-k),1.);}' })); m.frustumCulled = false; m.renderOrder = 9; m.visible = false; scene.add(m); sparks.push({ m, t: 1 }); } }
function spark(x, y, z, k) { const s = sparks[si++ % 6]; if (!s) return; s.t = 0; s.d = k > 20 ? .24 : .17; s.m.position.set(x, y, z); s.m.updateMatrixWorld(true); s.m.material.uniforms.s.value = R() * 6; s.m.visible = true; }
export function stepSparks(dt) { for (const s of sparks) if (s.m.visible) { s.t += dt / s.d; s.m.material.uniforms.k.value = Math.min(1, s.t); if (s.t >= 1) s.m.visible = false; } }
export const canRise = (x, y, z) => sweep(x, y + 1.5, z, x, y + 1.95, z, .1) >= 1; // 머리 위가 막혔는지
export const foes = fighters;

export const kit = { P, POSE, zero, guard, hurtPose, lying, falling, rising, settle, drop, jolt, walls, layAt, LOWST, ss, cl, wrap, fighters, spark }; // 경찰(police.js)이 같은 동작을 쓴다
