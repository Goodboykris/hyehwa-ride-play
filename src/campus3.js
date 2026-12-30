// 성균관대 위쪽 건물: 거리뷰를 보고 만든 교수회관·다산경제관. 지붕 높이는 양쪽 길에서 본 각도로 잰 값
import * as T from 'three';
import { hex, rng } from './core.js';
import { D, H, M, mask, MW, addLight } from './world.js';
import { frame, edges, roof } from './campus.js';
import { txt } from './daemyeong.js';
import { pipe } from './campus5.js';
const lamp = (f, x, y, z, c = [1, .82, .55], r = 11, k = .8) => { const p = f.w(x, y, z); addLight(p[0], p[2], r, c, k); };
const glass = (f, x, y, w, h, z, o = {}) => f.quad([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], hex(o.c || '#2b3f48'), { m: 4, s: o.s ?? 1, e: o.e ?? .3 });
// 처마: 밖으로 나온 두꺼운 흰 판(아랫면까지)
const eave = (f, y, d, t, c, e0 = 0, e1 = 0) => { const a = -e0, b = f.W + e1; f.quad([a, y, d], [b, y, d], [b, y + t, d], [a, y + t, d], hex(c)); f.quad([a, y + t, d], [b, y + t, d], [b, y + t, -.6], [a, y + t, -.6], hex(c)); f.quad([b, y, d], [a, y, d], [a, y - .25, 0], [b, y - .25, 0], hex('#b9bbb6')); f.quad([a, y, 0], [a, y, d], [a, y + t, d], [a, y + t, 0], hex(c)); f.quad([b, y, d], [b, y, 0], [b, y + t, 0], [b, y + t, d], hex(c)); };
// 다산경제관: 붉은 벽돌, 깊이 들어간 큰 창, 길 쪽 계단 현관, 뒤쪽 샛길은 벽돌 벽과 흰 발코니
const GR = '#b7b0a4', GR2 = '#a39c90', SS = '#c3c9cc';
// 앞뒤로 기운 낮은 담(z0 → z1 로 윗면이 y0 → y1)
const slope = (f, x0, x1, z0, z1, yb, y0, y1, c, o = {}) => { const C = hex(c); f.quad([x0, yb, z0], [x0, yb, z1], [x0, y1, z1], [x0, y0, z0], C, o); f.quad([x1, yb, z1], [x1, yb, z0], [x1, y0, z0], [x1, y1, z1], C, o); f.quad([x0, yb, z1], [x1, yb, z1], [x1, y1, z1], [x0, y1, z1], C, o); f.quad([x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0], C, o); };
// 큰길 쪽 현관 면: 칸 자리·층높이·계단 단수는 거리뷰(2024-04) 두 자리에서 읽음
function entrance(f, h, W, { bwin, BR, DK, FH }) {
  const g = (x, z) => { const p = f.w(x, 0, z); return H(p[0], p[2]) - f.y; }, L = 91.15 - f.y, lit = [.7, .14, .14, .6, .14, .75, .14];
  for (let j = 0; j < 4; j++) { const y = h - 3.55 - j * FH; for (const [x, w, k] of [[1.0, 1.5, 1], [3.1, 2.35, 2], [6.9, 1.45, 0], [9.1, 1.45, 0], [12.2, 2.2, 2], [16.2, 1.5, 0]]) {
    if (k === 2) { f.hole(x, y, w, 1.9, .12, BR, { m: 1 }); for (const [q, u] of [[.1, .03], [.2, .07]]) f.box(x, y + 1.9 - q, w, .1, .12 - u, '#6a4d44', { m: 1, z: -.12, sm: 0 }); f.box(x - .05, y - .09, w + .1, .09, .06, '#94766a'); f.box(x + w / 2 - .11, y + 2.55, .22, .22, .06, '#d9d6cf'); }
    else if (k === 1 && !j) { f.box(x + .15, y + .5, 1.0, .9, .02, '#8b7468', { m: 1 }); f.box(x + .5, y + .8, .3, .3, .05, '#6f7376'); }
    else bwin(f, x, y, w, 1.9, { e: lit[(j * 3 + (x | 0)) % 7] }); } }
  for (const x of [7.6, 10.0, 12.6]) bwin(f, x, h - 3.55 - 4 * FH, 1.8, 1.9, { e: .2, c: '#1d2a2e', lat: 1 });
  // 옥상에서 내려온 은색 덕트, 난간에 붙은 안테나
  f.box(8.45, h - 5.7, .5, 6.1, .36, '#c9d0d4'); for (const y of [.4, 2.6, 4.8]) f.box(8.4, h - y, .6, .07, .4, '#a9b1b5', { sm: 0 }); for (const [x, t] of [[.7, .9], [1.7, 1.7], [2.7, 1.2], [11.4, 1.3], [12.6, 1.6], [13.8, 1.4], [15.0, 1.7], [16.2, 1.5]]) { f.cyl(x, h + .1, -.3, .03, t + .6, '#a5abae', { n: 6 }); f.box(x - .14, h + .5, .28, t, .13, '#e4e7e8', { z: -.24, back: 1 }); } for (const x of [.5, 11.2]) f.box(x, h + .75, x < 1 ? 2.6 : 5.4, .05, .05, '#a5abae', { z: -.32, back: 1, sm: 0 });
  // 안으로 들어간 현관: 흰 인방, 유리문 네 짝, 안내판
  const T1 = 93.75 - f.y, dp = 2.6; f.hole(1.25, L, 4.55, T1 - L, dp, '#5d463f', { m: 1 }); f.box(1.0, T1 - .02, 5.05, .44, .95, '#dedad0'); glass(f, 1.3, L + .02, 4.45, T1 - L - .1, -dp + .05, { s: 3, e: 1, c: '#2c4a46' }); for (let i = 0; i <= 5; i++) f.box(1.3 + i * .88, L, .06, T1 - L - .1, .06, '#7b8588', { z: -dp + .06, sm: 0 }); f.box(1.3, L + 2.05, 4.45, .07, .06, '#7b8588', { z: -dp + .06, sm: 0 }); f.sign(2.7, L + 2.12, 1.6, .32, '#d8d6cf', (q, k) => txt(q, k, '다산경제관', .5, .5, .55, '#3b3f42', { w: 700 }), { z: -dp + .14, d: .04, e: .3 });
  for (const x of [2.5, 4.5]) f.box(x, T1 - .05, .22, .03, .22, '#fff3dc', { z: -1.3, back: 1, e: 1.4, sm: 0 }); lamp(f, 3.5, 0, -.6, [1, .92, .78], 11, 1);
  f.sign(5.92, L + .55, .62, 1.75, '#f3f4f1', (q, k) => { q.fillStyle = '#6fae3e'; q.fillRect(0, .95 , 1, .05); txt(q, k, '다산경제관', .5, .16, .1, '#2c2f33', { w: 700 }); }, { z: .03, d: .04, e: .15 }); f.sign(6.75, L + 1.0, 1.05, .52, '#f1f3f0', (q, k) => { q.fillStyle = '#7fbf3f'; q.fillRect(0, .84, 1, .16); txt(q, k, '다산경제관', .42, .26, .2, '#2c2f33', { w: 700 }); txt(q, k, 'Dasan Hall of Economics', .42, .56, .1, '#666', { w: 500 }); }, { z: .03, d: .03, e: .15 });
  // 화강석 계단 여덟 단, 왼쪽은 벽돌 옆면의 난간벽, 오른쪽은 짧은 화강석 담
  const rs = .165, tr = .29, z0 = .3; f.box(.6, L - 1.9, 5.2, 1.9, z0, GR, { m: 2 }); for (let i = 1; i <= 8; i++) { const w = i < 5 ? 4.5 : 5.9, y = L - i * rs; f.box(.6, y - .7, w, .7, tr, i % 2 ? GR : '#aea79b', { z: z0 + (i - 1) * tr }); f.box(.6, y - .035, w, .035, .03, '#8d867b', { z: z0 + i * tr - .01, sm: 0 }); }
  const zE = z0 + 8 * tr; slope(f, .04, .56, 0, zE, g(0, 1) - .8, L + .82, L - .62, BR, { m: 1 }); slope(f, 0, .6, 0, zE, L - .74, L + .98, L - .46, GR, { m: 2 }); f.box(-.02, g(0, zE) - .5, .64, L - .4 - g(0, zE) + .5, .42, GR2, { z: zE - .02, back: 1, m: 2 }); f.quad([.03, L - 1.05, .9], [.03, L - 1.05, 1.3], [.03, L - .75, 1.3], [.03, L - .75, .9], hex('#3a3230'));
  slope(f, 6.5, 6.98, 1.3, 2.9, g(7, 2.8) - .5, L + .12, L - .42, GR, { m: 2 }); f.box(6.46, g(7, 3) - .4, .56, L - .3 - g(7, 3) + .4, .4, GR2, { z: 2.72, back: 1, m: 2 });
  for (let i = 0; i < 5; i++) { const x = .9 + i * .92, a = g(x, zE + .3) + .02, b = g(x + .9, zE + .3) + .02; f.quad([x, a, zE + .45], [x + .9, b, zE + .45], [x + .9, b, zE + .12], [x, a, zE + .12], hex('#c79a2b'), { sm: 0 }); }
  // 흰 옹벽 경사로와 스테인리스 난간
  const X0 = 5.1, X1 = 15.6, zR = 1.45, ry = x => x < 6.7 ? L : L + (g(X1, 1) + .06 - L) * (x - 6.7) / (X1 - 6.7), P = [X0, 6.7, 8.2, 9.7, 11.2, 12.7, 14.2, X1];
  for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], A = ry(a), B = ry(b); f.quad([a, A, zR], [b, B, zR], [b, B, 0], [a, A, 0], hex('#b9b7b0')); f.quad([a, g(a, zR) - .5, zR], [b, g(b, zR) - .5, zR], [b, B + .1, zR], [a, A + .1, zR], hex('#dfded9')); f.quad([a, A + .1, zR], [b, B + .1, zR], [b, B + .1, zR - .14], [a, A + .1, zR - .14], hex('#e8e7e2')); f.quad([b, B - .02, zR - .14], [a, A - .02, zR - .14], [a, A + .1, zR - .14], [b, B + .1, zR - .14], hex('#cfcec9')); for (const q of [.34, .6, .92]) pipe(f, [[a, A + q, zR - .07], [b, B + q, zR - .07]], q > .8 ? .026 : .016, SS, 6); pipe(f, [[a, A, zR - .07], [a, A + .94, zR - .07]], .024, SS, 6); if (i) for (const q of [.55, .85]) pipe(f, [[a, A + q, .12], [b, B + q, .12]], .02, SS, 6); }
  f.quad([X0, L - 1.6, .3], [X0, L - 1.6, zR], [X0, L + .1, zR], [X0, L + .1, .3], hex('#dfded9')); for (const q of [.34, .6, .92]) pipe(f, [[X0, L + q, .35], [X0, L + q, zR - .07]], q > .8 ? .026 : .016, SS, 6); pipe(f, [[X0, L, .35], [X0, L + .94, .35]], .024, SS, 6);
  // 경사로 앞 화단: 낮은 풀과 관목, 경계석, 검은 큰 화분, 모서리의 소화전
  const r = rng(518); for (let x = 7.4; x < 15.4; x += .42) { const z = 1.78 + r() * .4, k = .2 + r() * .2, y = g(x, z); f.geo(new T.IcosahedronGeometry(k, 1), ['#5f6a35', '#77743c', '#4f5f33', '#8a7a45'][(r() * 4) | 0], { t: [x, y + k * .45, z], s: [1.25, .8, 1], m: 11 }); } f.geo(new T.SphereGeometry(.52, 16, 10), '#486133', { t: [16.3, g(16.3, 1.7) + .4, 1.75], s: [1, .85, 1], all: 1, m: 11 }); for (let x = 7.1; x < 17; x += 1.1) { const a = g(x, 2.45), b = g(x + 1.08, 2.45); f.quad([x, a - .2, 2.52], [x + 1.08, b - .2, 2.52], [x + 1.08, b + .14, 2.52], [x, a + .14, 2.52], hex('#a9a69d')); f.quad([x, a + .14, 2.52], [x + 1.08, b + .14, 2.52], [x + 1.08, b + .14, 2.36], [x, a + .14, 2.36], hex('#bbb8ae')); }
  { const x = 5.75, z = 2.98, y = g(x, z); f.geo(new T.SphereGeometry(.5, 20, 10, 0, 6.29, 1.57, 1.2), '#2a2a2b', { t: [x, y + .5, z], all: 1 }); f.geo(new T.TorusGeometry(.49, .04, 6, 22).rotateX(Math.PI / 2), '#39393a', { t: [x, y + .5, z], all: 1 }); f.geo(new T.CircleGeometry(.47, 20).rotateX(-Math.PI / 2), '#4a3a2b', { t: [x, y + .47, z] }); }
  { const x = -.75, z = .7, y = g(x, z); f.cyl(x, y, z, .13, .08, '#8f1f1b', { n: 12 }); f.cyl(x, y + .08, z, .085, .5, '#b92a23', { n: 12 }); f.geo(new T.SphereGeometry(.11, 12, 8), '#b92a23', { t: [x, y + .6, z], all: 1 }); f.box(x - .17, y + .4, .34, .1, .1, '#9c231e', { z: z - .05, back: 1 }); } }
export function dasanHall() {
  const id = 5134, E = edges(id), top = 109.6, up = 116.5, BR = '#7c655e', DK = '#4a332c', FH = 3.45; // 지붕 모서리는 세 자리에서 재서 네이버 125.1m, 층높이 3.45m
  const bwin = (f, x, y, w, h, o = {}) => { f.hole(x, y, w, h, .5, '#6f5047'); glass(f, x, y, w, h, -.48, { e: o.e, c: o.c }); f.box(x, y + h * .62, w, .06, .05, '#9aa0a2', { z: -.46 }); for (const q of [0, .5, 1]) f.box(x + (w - .06) * q, y, .06, h, .05, '#5b5450', { z: -.46 }); for (const [q, u] of [[.13, .08], [.26, .2], [.39, .32]]) f.box(x, y + h - q, w, .14, .5 - u, q > .3 ? DK : '#6a4d44', { m: 1, z: -.5, sm: 0 }); f.box(x - .06, y - .1, w + .12, .1, .1, '#94766a'); if (o.lat) { for (let a = 0; a < 8; a++) for (let b = 0; b < 4; b++) f.geo(new T.RingGeometry(.078, .118, 8), '#8f8c86', { t: [x + (a + .5) * w / 8, y + (b + .5) * (h - .15) / 4, -.41], s: [w / 1.9, 1.7, 1] }); for (let b = 0; b < 5; b++) f.box(x, y + b * (h - .15) / 4 - .03, w, .06, .05, '#5b4a42', { z: -.43, sm: 0 }); } };
  const face = (f, W, hT, o = {}) => { const n = Math.max(1, Math.round(W / (o.cw || 3.3))), cw = W / n; for (let j = 0; ; j++) { const y = hT - 1.65 - 1.9 - j * FH; if (y < .9) break; const bot = y - FH < .9; for (let i = 0; i < n; i++) { if (o.skip && o.skip(i, j, bot)) continue; bwin(f, cw * (i + .5) - .98, y, 1.96, 1.9, { e: (i * 7 + j * 3 + n) % 5 < 2 ? .75 : .14, lat: bot && (typeof o.lat === 'function' ? o.lat(i) : o.lat) }); } if (o.vent) for (let i = 0; i < n; i++) f.box(cw * (i + .5) - .11, y + 2.6, .22, .22, .06, '#d9d6cf'); } };
  E.forEach((f, k) => { if (!f) return; const h = top - f.y, W = f.W, back = k === 20 || k === 21;
    if (k === 18) entrance(f, h, W, { bwin, BR, DK, FH });
    else if (k === 19) { const s = W - 34; face(f, W, h, { cw: 3.13, vent: 1, lat: i => i === 0 }); f.text('다산경제관', W - 5.0, h - 1.0, 4.25, .74, '#eef0ee', { z: .03, d: .1, e: .7 }); f.text('Dasan Hall of Economics', W - 5.0, h - 1.36, 4.25, .24, '#eef0ee', { z: .03, d: .05, e: .5, f: 'Helvetica', wt: 600 }); f.cyl(s, 0, .12, .09, h, '#4d4a48', { n: 8 }); }
    else if (back) { for (let y = 3.2; y < up - f.y - 1; y += FH) f.box(0, y, W, .16, .04, '#d8d2c6'); }
    else if (k === 22) { face(f, W, h, { cw: 3.35, lat: 1, vent: 0 }); for (let x = 6.7; x < W; x += 13.4) f.cyl(x, 0, .12, .09, h, '#3a3736', { n: 8 }); }
    else if (W > 6) face(f, W, h, { cw: 3.6 });
    if (k === 19) { for (const x of [4, 13]) f.box(W - x, h, .9, .9, .5, '#cfd3d4', { z: -1.4, back: 1 }); }
    f.wall([[-3, BR, 1]], h); f.box(-.05, h - .02, W + .1, .22, .5, '#a79a8c', { z: -.42 }); });
  roof(id, top - .3);
  // 샛길 쪽 높은 부분(사진에서 아래 2층 + 6층 창) — 큰길 쪽보다 두 층 높다. 깊이는 추정
  const p = D.bld[id][5], P = i => [p[i * 2], p[i * 2 + 1]], a = P(20), b = P(21), u = P(19), l = Math.hypot(u[0] - a[0], u[1] - a[1]), dx = (u[0] - a[0]) / l, dz = (u[1] - a[1]) / l, Lw = 34, q = [a, [a[0] + dx * Lw, a[1] + dz * Lw], [b[0] + dx * Lw, b[1] + dz * Lw], b];
  for (let i = 0; i < 4; i++) { const m = q[i], n = q[(i + 1) % 4], L = Math.hypot(n[0] - m[0], n[1] - m[1]); let f = frame(m[0], m[1], (n[0] - m[0]) / L, (n[1] - m[1]) / L, top - .3); const c = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; if (f.n[0] * (m[0] - c[0]) + f.n[1] * (m[1] - c[1]) < 0) f = frame(n[0], n[1], (m[0] - n[0]) / L, (m[1] - n[1]) / L, top - .3); f.W = L; const h = up - top + .3; if (i % 2 === 0) face(f, L, h, { cw: 3.4 }); f.wall([[-.2, BR, 1]], h); f.box(-.05, h - .02, L + .1, .22, .5, '#a79a8c', { z: -.42 }); }
  const z = frame(0, 0, 1, 0, 0), Q = q.map(c => [c[0], up - .2, c[1]]); z.quad(Q[0], Q[1], Q[2], Q[3], [.33, .33, .33]); { const q = [3, 2, 1, 0].map(i => [Q[i][0], up - .35, Q[i][2]]); z.quad(...q, [.33, .33, .33]); }
  // 모서리의 둥근 흰 발코니
  const f = E[20], y0 = 2.2; for (let y = y0 + 1; y < up - f.y - 3; y += FH) { const g = new T.CylinderGeometry(2.3, 2.3, 1.35, 18, 1, false, -Math.PI / 2, Math.PI); f.geo(g, '#d9d4c8', { t: [.6, y + .6, 0], all: 1 }); f.box(-1.4, y + 1.35, 3.6, 2.2, .05, '#2c211d', { z: .01 }); }
  for (const x of [8, 30, 52]) lamp(E[22], x, 0, 4); lamp(E[19], 12, 0, 5); lamp(E[19], 40, 0, 5);
}
// 안으로 들어간 현관과 기둥 공간: 건물 외곽선이 앞 기둥 면이라 유리문 앞까지 못 들어갔다. 충돌용 외곽선만 안쪽 벽까지 파 준다
// (모형을 다 세운 뒤, 충돌 자료를 만들기 전에 부른다). [건물, 변, 왼쪽, 오른쪽, 깊이]
const PORCH = [[5131, 3, 11.05, 33.65, 6.15], [5127, 10, .1, 18.3, 3.15], [5127, 7, 1.3, 56.8, 4.35], [5127, 4, 3.15, 18.45, 5.15], [5127, 0, 6.36, 16.35, 4.55], [5130, 4, 14.5, 21, 3.1], [5130, 3, 8.85, 19.7, 3.9], [5134, 18, 1.3, 5.75, 2.5], [5128, 5, 18.75, 23.85, 2.15], [5132, 0, 27.11, 29.41, 1.6]];
export function openPorches() {
  for (const [id, k, x0, x1, d] of PORCH) { const f = edges(id)[k], p = D.bld[id][5]; if (!f || f.W < x1) continue; const at = (x, z) => { const q = f.w(x, 0, z); return [q[0], q[2]]; }, a = f.w(0, 0, 0), q = [at(x0, 0), at(x0, -d), at(x1, -d), at(x1, 0)]; if (Math.hypot(p[k * 2] - a[0], p[k * 2 + 1] - a[2]) > .3) q.reverse();
    D.bld[id][5] = [...p.slice(0, k * 2 + 2), ...q.flat(), ...p.slice(k * 2 + 2)];
    for (let x = x0; x <= x1; x += .25) for (let z = -d; z <= 0; z += .25) { const [u, v] = at(x, z), i = Math.floor(v - M.z0) * MW + Math.floor(u - M.x0); if (mask[i] === 1) mask[i] = 2; } } }
