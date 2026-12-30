// 600주년기념관(5122): 열 기둥과 층마다의 보·살 차양, 뚫린 천창이 이어진 날개 처마, 유리 차양 현관 셋, 앞뒤 화강석 탑, 둥근 지붕 유리 홀
// 높이는 네이버 값 그대로(y). 건물 좌표: X = 첫 기둥(북)에서 남쪽으로, s = 기둥 줄에서 광장 쪽으로. 거리뷰 열넉 자리의 방향을 함께 맞춰 읽은 값(tools/cache/skku2/m600_ba.py)
import * as T from 'three';
import { hex, rng } from './core.js';
import { H, addLight } from './world.js';
import { frame } from './campus.js';
import { pipe } from './campus5.js';
import { txt } from './daemyeong.js';
const OFF = 15.5, OX = -309.6, OZ = -326.9, RX = .4273, RZ = .9041, S0 = { sm: 0 };
const G = 7.18, LV = [84.8, 88.85, 92.9, 96.95, 101], LOW = [80.75, ...LV], A2 = -43.2, TOP = 104.95, WZ = -1.95, FL = 80.4; // 기둥 간격, 층 높이, 유리벽 위끝, 유리벽 자리, 보도 높이
const GR = '#d6d0c6', ST = '#cbc3b8', ML = '#b9c1c0', EV = '#c6c2b5', DKJ = '#6f6b61', WH = '#e4e6e3';
let W, Nf, Sf, Ef; // 서쪽 정면(x=X, z=s) / 북쪽(x=s, z=−X) / 남쪽(x=−s, z=X) / 동쪽(x=−X, z=−s)
const b = (f, x, y, w, h, z0, z1, c, o = {}) => f.box(x, y, w, h, z1 - z0, c, { z: z0, back: 1, ...o });
const S = (x0, x1, p, q, c, o) => W.quad([x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]], typeof c === 'string' ? hex(c) : c, o); // [s, 높이] 선 p 에서 q 로 훑은 면
const cap = (x, d, P, c) => { const q = P.map(p => [x, p[1], p[0]]); if (d < 0) q.reverse(); W.quad(...q, hex(c)); }; // 마구리: 바깥아래·안아래·안위·바깥위
const arc = x => 104.7 + 2.2 * (1 - ((Math.abs(x) - 32.25) / 10.95) ** 2);

// 유리벽: 층마다 바닥띠·낮은 창·큰 창, 세로 살, 맨 위층은 살이 더 튀어나온다
function glass(f, x0, x1, z, y0, o = {}) { const n = Math.max(1, Math.round((x1 - x0) / (o.p || .9))), w = (x1 - x0) / n, r = rng((x0 * 13 + x1 * 7 + y0) * 3 | 0), top = o.top || TOP, B = [y0, ...LOW.filter(v => v > y0 + .7 && v < top - .7), top], sp = hex(o.sp || '#4b7f80'), v1 = hex(o.v || '#265059'), v2 = hex('#31626b'), q = (a, c, y, Y, k, m) => f.quad([a, y, z], [c, y, z], [c, Y, z], [a, Y, z], k, m), hs = o.hs || (() => top);
  for (let j = 0; j < B.length - 1; j++) { const a = B[j], c = B[j + 1], y1 = j ? a + 1.1 : a + .56; if (j) q(x0, x1, a, a + .45, sp, { m: 9, e: .02 });
    for (let i = 0; i < n;) { const k = Math.min(n - i, 2 + (r() * 5 | 0)), A = x0 + i * w, C = A + k * w, lit = r() < .34; q(A, C, y1, c, v1, { m: 4, s: 1, e: lit ? .62 : .1 }); q(A, C, j ? a + .45 : a, y1, v2, { m: 4, s: 1, e: lit ? .36 : .06 }); i += k; }
    for (const y of j ? [a - .05, a + .41, a + 1.06] : [a, a + .52]) f.box(x0, y, x1 - x0, .08, .1, ML, { z, sm: 0 }); }
  if (o.arc) for (let i = 0; i < n; i++) { const a = x0 + i * w, c = a + w; f.quad([a, top, z], [c, top, z], [c, arc(c), z], [a, arc(a), z], i % 3 ? sp : v2, { m: 9, e: .03 }); }
  f.box(x0, top - .08, x1 - x0, .08, .1, ML, { z, sm: 0 }); for (let i = 0; i <= n; i++) { const x = x0 + i * w; f.box(x - .035, y0, .07, hs(x) - y0, .13, ML, { z, sm: 0 }); if (o.fin) f.box(x - .035, LV[4] - .1, .07, hs(x) - LV[4] + .1, o.fin, '#c6cccb', { z: z + .1, sm: 0 }); } }

// 기둥: 이음선, 문양 띠, 가는 목, 처마를 받치는 네 갈래 막대
function columns() { const ring = (x, y, r, h, c) => W.geo(new T.CylinderGeometry(r, r, h, 16, 1, true), c, { t: [x, y + h / 2, 0], all: 1, sm: 0 });
  for (let j = 0; j < 10; j++) { const x = j * G; W.cyl(x, 79.4, 0, .6, 23.35, GR, { n: 20 }); W.cyl(x, FL - .02, 0, .67, .13, '#bdb7ac', { n: 20 }); W.cyl(x, 102.75, 0, .6, .16, GR, { n: 20, r1: .45 }); W.cyl(x, 102.9, 0, .42, 1.06, '#cfcabf', { n: 16 }); for (let i = 1; i < 11; i++) ring(x, FL + i * 1.9, .603, .022, '#9d978c'); for (const y of [101.08, 101.86]) ring(x, y, .618, .035, '#b3ada2');
    W.geo(new T.CylinderGeometry(.29, .29, .06, 14).rotateX(Math.PI / 2), '#beb8ad', { t: [x, 101.48, .6], all: 1, sm: 0 }); W.geo(new T.CylinderGeometry(.19, .19, .06, 10).rotateX(Math.PI / 2), '#d9d4ca', { t: [x, 101.46, .625], all: 1, sm: 0 });
    for (const y of LV) b(W, x - .25, y - 1.2, .5, 1, WZ - .02, -.4, '#dcd7cd', S0);
    for (const d of [-1, 1]) { pipe(W, [[x + d * .12, 103.85, .1], [x + d * G / 4, 105.42, 2.55]], .11, '#c9c6bc', 8); pipe(W, [[x + d * .12, 103.85, -.1], [x + d * G / 4, 104.98, -1]], .1, '#d6d3c9', 8); } } }

// 살 차양: 칸마다 세로 살 위치에 받침, 얇은 판 넷, 앞막이
function louvers() { for (let j = 0; j < 9; j++) for (let k = 0; k < 5; k++) { if (!k && j > 2 && j < 6) continue; const a = j * G + G / 8, c = (j + 1) * G - G / 8, y = LV[k]; b(W, a - .05, y - .05, c - a + .1, .14, -1.06, -1, WH); for (let i = 0; i < 4; i++) b(W, a, y + .01, c - a, .03, -1.84 + i * .2, -1.74 + i * .2, '#d3d5d0', S0); for (let i = 1; i < 8; i++) b(W, j * G + i * G / 8 - .03, y - .17, .06, .17, WZ + .1, -1.02, '#cdd0cb', S0); } }

// 처마: 위로 벌어진 앞판(가로 살), 갈비 스무 줄 사이로 뚫린 천창, 지붕 위로 이어진 뒷날개
function eave() { const X0 = -2.95, X1 = 67.75, N = 20, xr = k => -G / 4 + k * G / 2, Ft = [4.9, 107], Fb = [4.9, 106.45], B1 = [2.7, 105.4], T1 = [2.7, 106.6], T2 = [.84, 106.4], B2 = [.84, 105.6], B3 = [-.65, 104.92], B4 = [-1.95, 105.2], B5 = [-4.8, 106.2], T5 = [-4.8, 106.6], T4 = [-1.5, 106.4], U = '#b5b1a4', m = t => [B1[0] + (Fb[0] - B1[0]) * t, B1[1] + (Fb[1] - B1[1]) * t], low = p => [p[0], p[1] - .008];
  S(X0, X1, Fb, Ft, EV); S(X0, X1, [4.915, 106.86], [4.915, 107.02], '#dad7cc'); S(X0, X1, Ft, T1, EV); S(X0, X1, T2, T4, EV); S(X0, X1, T4, T5, EV); S(X0, X1, T1, B1, '#a9a598'); S(X0, X1, B2, T2, '#b3afa2'); S(X0, X1, B3, B2, U); S(X0, X1, B4, B3, '#8f8b80'); S(X0, X1, B5, B4, U); S(X0, X1, T5, B5, EV);
  // 앞판 밑면: 갈비 자리는 매끈한 띠, 사이는 가로 살
  let x = X0; for (let k = 0; k <= N; k++) { const a = k < N ? xr(k) - .31 : X1; for (let i = 0; i < 6; i++) { S(x, a, m(i / 6), m((i + 1) / 6), i & 1 ? '#b9b5a8' : '#b1ada0'); if (i) S(x, a, low(m(i / 6)), low(m(i / 6 + .016)), DKJ, S0); } if (k === N) break; S(a, a + .62, m(0), m(1), '#c2beb1'); for (const u of [a, a + .6]) S(u, u + .02, low(m(0)), low(m(1)), DKJ, S0); x = a + .62; }
  for (let k = 0; k < N; k++) { const c = xr(k), f1 = [c, 105.4, 2.7], f2 = [c, 105.16, .84], f3 = [c, 104.92, -.65]; W.quad([c - .65, 106.6, 2.7], [c + .65, 106.6, 2.7], [c + .95, 106.4, .84], [c - .95, 106.4, .84], hex(EV));
    W.quad(f1, [c - .65, 106.6, 2.7], [c - .95, 106.4, .84], f2, hex('#c4c0b3')); W.quad(f1, f2, [c + .95, 106.4, .84], [c + .65, 106.6, 2.7], hex('#c4c0b3')); W.quad(f2, [c - .34, 105.6, .84], f3, f3, hex('#bcb8ab')); W.quad(f2, f3, [c + .34, 105.6, .84], [c + .34, 105.6, .84], hex('#bcb8ab'));
    if (k < N - 1 && k % 2) { const A = c + .7, B = xr(k + 1) - .7; pipe(W, [[A, 106.5, 2.65], [B - .25, 106.35, .88]], .016, '#d9d9d2', 4); pipe(W, [[B, 106.5, 2.65], [A + .25, 106.35, .88]], .016, '#d9d9d2', 4); } }
  for (const [X, d] of [[X0, -1], [X1, 1]]) { cap(X, d, [Fb, B1, T1, Ft], EV); cap(X, d, [B1, B2, T2, T1], EV); cap(X, d, [B2, B3, [-.65, 106.4], T2], EV); cap(X, d, [B3, B4, T4, [-.65, 106.4]], EV); cap(X, d, [B4, B5, T5, T4], EV); const e = d < 0 ? [X0, xr(0) - .65] : [xr(N - 1) + .65, X1]; S(e[0], e[1], B2, B1, U); S(e[0], e[1], T1, T2, EV); } }

// 현관 차양: 앞이 살짝 들린 쐐기판, 매입등 여섯, 기둥에서 내린 당김줄
function canopy(j) { const cl = j * G, cr = cl + G, a = cl + .66, c = cr - .66, B = z => 84.12 + (z + 1.9) * .055, P = [-1.9, 84.12], Q = [5, 84.5], T_ = [5, 84.82], K = [-1.9, 84.82], C = '#dfe1de', x2 = (a + c) / 2; S(a, c, P, Q, '#c3c4bf'); S(a, c, Q, T_, C); S(a, c, T_, K, C); S(a, c, K, P, C); cap(a, -1, [Q, P, K, T_], C); cap(c, 1, [Q, P, K, T_], C);
  S(x2 - .012, x2 + .012, [-1.9, 84.115], [5, 84.495], '#77766f', S0); for (const z of [-.2, 1.6, 3.4]) S(a, c, [z, B(z) - .005], [z + .024, B(z + .024) - .005], '#77766f', S0);
  for (const x of [a + 1.4, c - 1.4]) for (const z of [.4, 1.9, 3.6]) W.geo(new T.CircleGeometry(.1, 12).rotateX(Math.PI / 2), '#fff0d6', { t: [x, B(z) - .012, z], all: 1, e: 1.3, sm: 0 });
  for (const [x, e] of [[cl + .58, a + .75], [cr - .58, c - .75]]) { b(W, x - .07, 88.45, .14, .3, .1, .34, '#cfd2cf', S0); for (const z of [.5, 4.2]) { pipe(W, [[x, 88.6, .22], [e, 84.84, z]], .042, '#e3e5e2', 6); b(W, e - .08, 84.82, .16, .08, z - .1, z + .1, '#cfd2cf', S0); } }
  const p = W.w(x2, 0, 2); addLight(p[0], p[2], 9, [1, .9, .7], 1); }
// 방풍실: 흰 틀 유리상자와 미닫이문, 줄 세우는 기둥과 붉은 띠
function vestibule(x0, x1, board) { const z1 = 2.5, m = (x0 + x1) / 2 - (board ? .28 : 0), CH = '#aeb4b6', g = hex('#2f5f5a'); b(W, x0, 83.08, x1 - x0, .34, WZ, z1, WH, S0); for (const x of [x0, x1 - .28]) { b(W, x, FL, .28, 2.7, z1 - .28, z1, WH, S0); b(W, x + .08, FL, .12, 2.7, .25, .37, WH, S0); b(W, x, FL, .28, .1, WZ, z1, WH, S0); }
  W.quad([x0 + .1, FL, WZ], [x0 + .1, FL, z1], [x0 + .1, 83.1, z1], [x0 + .1, 83.1, WZ], g, { m: 9, e: .16 }); W.quad([x1 - .1, FL, z1], [x1 - .1, FL, WZ], [x1 - .1, 83.1, WZ], [x1 - .1, 83.1, z1], g, { m: 9, e: .16 }); W.quad([x0 + .28, FL, z1 - .12], [x1 - .28, FL, z1 - .12], [x1 - .28, 83.1, z1 - .12], [x0 + .28, 83.1, z1 - .12], hex('#2c4d4c'), { m: 4, s: 2, e: .75 });
  for (const x of [m - .95, m, m + .95]) b(W, x - .035, FL, .07, 2.7, z1 - .14, z1 - .04, x === m ? '#6f7678' : WH, S0); b(W, m - .95, 82.78, 1.9, .07, z1 - .14, z1 - .03, WH, S0); for (const d of [-.16, .11]) b(W, m + d, 81.05, .05, 1.15, z1 - .02, z1 + .04, CH, S0); b(W, x0 + .28, FL, x1 - x0 - .56, .08, z1 - .15, z1 - .02, CH, S0);
  if (board) W.sign(x1 - .98, 81.1, .66, 1.4, '#eff2ef', (c, k) => { c.save(); c.scale(1 / k, 1); c.strokeStyle = '#3c5a4c'; c.lineWidth = .012; c.beginPath(); c.arc(k * .74, .1, .045, 0, 7); c.stroke(); c.restore(); txt(c, k, '600주년기념관', .5, .23, .07, '#33413b'); c.fillStyle = '#8f9994'; for (let i = 0; i < 9; i++) c.fillRect(.12, .33 + i * .055, .3 + (i * 7 % 4) * .1, .014); c.fillStyle = '#4fa58a'; c.beginPath(); c.moveTo(0, .93); c.quadraticCurveTo(.5, .97, 1, .86); c.lineTo(1, 1); c.lineTo(0, 1); c.fill(); }, { z: z1, d: .02, e: .14 });
  for (const x of [m - .85, m + .85]) { W.cyl(x, FL, 3.25, .16, .03, CH, { n: 14 }); W.cyl(x, FL, 3.25, .03, .95, CH, { n: 10 }); } b(W, m - .85, 81.24, 1.7, .05, 3.24, 3.26, '#c2202c', S0); b(W, m - .15, 81.02, .3, .22, 3.25, 3.27, '#eceeea', S0); }
// 가운데 회전문
function revolve() { const x = 32.31, z = -.35, C = '#b4babb'; W.cyl(x, 83.06, z, 1.74, .4, C, { n: 28 }); W.geo(new T.CylinderGeometry(1.6, 1.6, 2.66, 28, 1, true), '#33605c', { t: [x, FL + 1.33, z], all: 1, m: 9, e: .3, sm: 0 }); W.cyl(x, FL, z, 1.66, .05, '#8b9192', { n: 28 });
  for (const a of [-1.25, -.72, -.24, .24, .72, 1.25]) { const X = x + Math.sin(a) * 1.61, Z = z + Math.cos(a) * 1.61; b(W, X - .04, FL, .08, 2.66, Z - .04, Z + .04, Math.abs(a) < .5 ? '#2b3032' : C, S0); } for (const d of [-1, 1]) { const X = x + d * 1.98; b(W, X - .22, FL, .44, 3.06, WZ, .1, '#c5cac9', S0); W.quad([X - .15, FL + .1, .11], [X + .15, FL + .1, .11], [X + .15, 83.2, .11], [X - .15, 83.2, .11], hex('#33605c'), { m: 9, e: .2, sm: 0 }); } }

function front() { glass(W, -.5, 65.1, WZ, 80.95, { p: G / 8, fin: .26 }); b(W, -.45, 78, 65.5, TOP - 78, -11.38, WZ - .04, '#4c6468'); b(W, -.52, 80.2, 65.64, .75, WZ - .02, WZ + .13, '#bab4a9'); b(W, -.52, TOP, 65.64, .24, WZ - .2, WZ + .24, '#cdd0cc'); b(W, -.52, TOP, 65.64, .5, -11.42, -11.2, '#cdd0cc'); columns(); louvers(); eave();
  // 보도: 화강석 판과 밝은 턱
  b(W, -1.4, 79, 69.2, FL - 79, WZ, 4, '#8f8b84', S0); b(W, -1.4, 79, 69.2, FL - 79.02, 4, 4.24, '#cbc7bd', S0); const y = FL + .012, j = hex('#6d6a64'); for (let x = -.2; x < 67.6; x += 1.2) W.quad([x, y, 4], [x + .018, y, 4], [x + .018, y, WZ + .14], [x, y, WZ + .14], j, S0); for (const z of [-.75, .45, 1.65, 2.85]) W.quad([-1.4, y, z + .018], [67.8, y, z + .018], [67.8, y, z], [-1.4, y, z], j, S0);
  for (const x of [24.6, 32.31, 39]) W.quad([x - 1.1, y + .004, 3.95], [x + 1.1, y + .004, 3.95], [x + 1.1, y + .004, 2.75], [x - 1.1, y + .004, 2.75], hex('#2f3133'), S0); for (const k of [3, 4, 5]) canopy(k); vestibule(23.36, 26.74); vestibule(37.66, 41.1, 1); revolve();
  // 첫 칸 1층 은행: 푸른 유리막
  for (let i = 0; i < 6; i++) W.quad([.06, 81.05 + i * .6, WZ + .02], [7.12, 81.05 + i * .6, WZ + .02], [7.12, 81.65 + i * .6, WZ + .02], [.06, 81.65 + i * .6, WZ + .02], hex(['#26384a', '#263e56', '#244464', '#224a72', '#205080', '#1f558a'][i]), { m: 7, e: .2, sm: 0 });
  for (let i = 0; i < 14; i++) { const R_ = .68, y0 = -R_ + i * R_ / 7, y1 = y0 + R_ / 7, h0 = Math.sqrt(Math.max(0, R_ * R_ - y0 * y0)), h1 = Math.sqrt(Math.max(0, R_ * R_ - y1 * y1)), z = WZ + .035; W.quad([1.02 - h0, 82.75 + y0, z], [1.02 + h0, 82.75 + y0, z], [1.02 + h1, 82.75 + y1, z], [1.02 - h1, 82.75 + y1, z], hex(i > 8 ? '#2f7fc4' : i > 5 ? '#dfeaf2' : '#3b93d6'), { e: .22, sm: 0 }); } W.text('우리은행', 2.2, 82.25, 4.6, 1, '#c3cdd6', { z: WZ + .025, d: .02, e: .2 });
  // 기둥 사이 흰 돌화분
  const L = [[.24, 0], [.3, .05], [.52, .2], [.68, .42], [.63, .44], [.56, .38]].map(p => new T.Vector2(...p)), r = rng(600); for (const k of [1, 2, 6, 7, 8]) { const x = (k + .5) * G; W.geo(new T.LatheGeometry(L, 20), '#dcdcd6', { t: [x, FL, .3], all: 1 }); W.geo(new T.CircleGeometry(.6, 16).rotateX(-Math.PI / 2), '#6a5a45', { t: [x, FL + .39, .3], all: 1 }); for (let i = 0; i < 9; i++) { const u = x + (r() - .5) * .8, z = .3 + (r() - .5) * .8, h = .12 + r() * .16; pipe(W, [[u, FL + .38, z], [u + (r() - .5) * .14, FL + .38 + h, z + (r() - .5) * .14]], .008, '#8a7350', 3); } } }

// 화강석 탑 둘: 작은 네모창 두 줄
function towers() { const r = rng(5122), hole = (f, x, y, z) => { b(f, x - .38, y - .4, .76, .8, z - .02, z + .05, '#55473f', S0); f.quad([x - .3, y - .32, z + .06], [x + .3, y - .32, z + .06], [x + .3, y + .3, z + .06], [x - .3, y + .3, z + .06], hex('#1b2930'), { m: 4, s: 1, e: r() < .3 ? .6 : .08, sm: 0 }); b(f, x - .3, y - .03, .6, .04, z + .05, z + .08, '#3d332d', S0); };
  b(W, -.62, 78, 6.8, 31.3, -18.95, -12.1, ST, { m: 2 }); b(W, -.67, 109.3, 6.9, .12, -19, -12.05, '#b9b1a6'); for (let i = 0; i < 5; i++) for (const x of [-16.7, -14.42]) hole(Nf, x, 102.85 - i * 4, .62);
  b(W, 58.5, 73, 9.1, 36.1, -17.6, -11.25, ST, { m: 2 }); b(W, 58.45, 109.1, 9.2, .12, -17.65, -11.2, '#b9b1a6'); for (let i = 0; i < 6; i++) for (const x of [13.37, 15.45]) hole(Sf, x, 102.45 - i * 3.75, 67.6);
  Sf.text('600주년기념관', 11.75, 106.35, 5.4, 1.05, '#34363b', { z: 67.6, d: .12, e: .12 }); Sf.text('600th Anniversary Hall', 12.1, 105.72, 4.7, .3, '#55585c', { z: 67.6, d: .04, e: .06, f: 'Helvetica', wt: 600 }); for (const p of [[1.2, 109.4, -13], [66, 109.2, -12.4], [60, TOP + .1, -9]]) pipe(W, [p, [p[0], p[1] + 1.7, p[2]]], .025, '#c3c7c8', 5);
  // 탑 옆 은색 덕트: 머리가 둥글다
  b(W, 3.4, 80, 1.5, 28.2, -20.1, -18.95, '#8d959a'); W.geo(new T.CylinderGeometry(.575, .575, 1.5, 16).rotateZ(Math.PI / 2), '#9aa2a7', { t: [4.15, 108.2, -19.525], all: 1 }); for (let y = 86.2; y < 108; y += .95) b(W, 3.385, y, 1.53, .025, -20.115, -18.95, '#5d6468', S0); }

// 앞 건물 양 끝과 뒤편 둥근 지붕 홀, 그 사이 낮은 지붕과 안마당
function hall() { const LT = { sp: '#7fb0a8', v: '#2c565a' }; b(W, -.06, 104.6, 6.2, .2, -12.12, -11.36, '#cdd0cc'); glass(Nf, -11.4, WZ, .5, 80.6, { p: .86, fin: .3 }); glass(Nf, -12.1, -11.4, .08, 80.6, { p: .7 }); glass(Sf, -WZ, 11.25, 65.1, 78.6, { p: .86, fin: .3, ...LT }); b(Nf, -11.5, TOP, 9.75, .26, .35, .8, '#cdd0cc'); b(Sf, 1.75, TOP, 9.5, .26, 64.95, 65.4, '#cdd0cc');
  const A = -43.2, C = -21.3; b(W, 5.56, 70, 55.78, 34.5, A + .06, C - .06, '#456266'); glass(Nf, A, C, -5.5, 85.9, { p: .98, top: 104, arc: 1, hs: arc, fin: .26, sp: '#477a84' }); glass(Sf, -C, -A, 61.4, 76.4, { p: .98, top: 104, arc: 1, hs: arc, fin: .26, ...LT }); glass(Ef, -61.4, -5.5, -A, 77.2, { p: 1.4, top: 104.65, sp: '#5f938f' }); W.quad([5.5, 100, C], [61.4, 100, C], [61.4, 104.65, C], [5.5, 104.65, C], hex('#5f8f8d'), { m: 9 });
  { const n = 14, a = -44.1, c = -20.4, X0 = 4.3, X1 = 62.6, t = .4, P = i => { const s = a + (c - a) * i / n; return [s, arc(s) + t]; }, dn = p => [p[0], p[1] - t], F = '#b3aaa0', FC = hex(F); for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1); S(X0, X1, q, p, '#7a857f'); S(X0, 5.6, dn(p), dn(q), '#a39a90'); S(61.3, X1, dn(p), dn(q), '#a39a90'); Nf.quad([p[0], p[1] - t, -X0], [q[0], q[1] - t, -X0], [q[0], q[1], -X0], [p[0], p[1], -X0], FC); Sf.quad([-q[0], q[1] - t, X1], [-p[0], p[1] - t, X1], [-p[0], p[1], X1], [-q[0], q[1], X1], FC); } const p = P(0), q = P(n); S(X0, X1, dn(q), q, F); S(X0, X1, p, dn(p), F); S(X0, X1, dn(p), [A, 104.68], '#a39a90'); S(X0, X1, [C, 104.68], dn(q), '#a39a90'); }
  b(W, 6.1, 78, 11.9, 23, C, -11.4, '#7f9d94'); b(W, 36, 74, 24.6, 27, C, -11.4, '#7f9d94'); b(W, 18, 78, 18, 8, C, -11.4, '#565f5c'); for (const [x, w] of [[6.6, 11], [36.6, 21.5]]) for (let i = 0; i < 5; i++) W.quad([x, 101.02, -12.2 - i * 1.8], [x + w, 101.02, -12.2 - i * 1.8], [x + w, 101.02, -13.6 - i * 1.8], [x, 101.02, -13.6 - i * 1.8], hex('#a4c4b8'), { m: 9 }); glass(Nf, C, -20.1, -6.04, 85.9, { p: .6, top: 101 }); glass(Sf, 17.6, -C, 60.66, 76.4, { p: .9, top: 101, ...LT }); }

// 북쪽 주차장 끝 콘크리트 담과 그 뒤 푸른 화분통
function north() { // 담은 주차장 바닥을 따라 90cm 남짓 올라온다(거리뷰에서 읽음)
  const top = s => { const p = W.w(-6.4, 0, Math.min(2, Math.max(-45, s))); return Math.max(86.2, H(p[0], p[2]) + OFF + .95); };
  const strip = (x0, x1, yb, dy, z0, z1, c) => { const n = Math.ceil((z1 - z0) / 4), C = hex(c); for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, e = z0 + (z1 - z0) * (i + 1) / n, p = top(a) + dy, q = top(e) + dy; W.quad([x0, yb ?? p - .09, a], [x0, yb ?? q - .09, e], [x0, q, e], [x0, p, a], C); W.quad([x1, yb ?? q - .09, e], [x1, yb ?? p - .09, a], [x1, p, a], [x1, q, e], C); W.quad([x0, q, e], [x1, q, e], [x1, p, a], [x0, p, a], C); } for (const [z, k] of [[z0, -1], [z1, 1]]) { const t = top(z) + dy, B = yb ?? t - .09; k > 0 ? W.quad([x0, B, z], [x1, B, z], [x1, t, z], [x0, t, z], C) : W.quad([x1, B, z], [x0, B, z], [x0, t, z], [x1, t, z], C); } };
  strip(-4.05, -3.75, 79.5, 0, -46, 2.7, '#a7a193'); strip(-4.09, -3.71, undefined, .08, -46, 2.7, '#8f897c'); for (let s = -43; s < 2; s += 4) b(W, -4.06, 80, .02, top(s) - 80.02, s, s + .03, '#7d776b', S0); strip(-3.75, 5.5, 79.5, -.5, A2, -19, '#8b857a');
  const r = rng(77); for (let i = 0; i < 10; i++) { const s = -36.6 + i * 1.78, t = top(s) - .52; W.cyl(-2.75, t, s, .84, 1.02, '#2f6c9b', { n: 18, r1: .87 }); W.cyl(-2.75, t + .98, s, .89, .06, '#23303a', { n: 18 }); W.geo(new T.CircleGeometry(.8, 14).rotateX(-Math.PI / 2), '#4a4034', { t: [-2.75, t + 1.05, s], all: 1 }); for (let k = 0; k < 6; k++) { const x = -2.75 + (r() - .5), z = s + (r() - .5); pipe(W, [[x, t + 1.02, z], [x + (r() - .5) * .3, t + 1.22 + r() * .25, z + (r() - .5) * .3]], .01, '#7d6a48', 3); } } }

export function memorial() { if (!H.patch) return; W = frame(OX, OZ, RX, RZ, -OFF); Nf = frame(OX, OZ, -RZ, RX, -OFF); Sf = frame(OX, OZ, RZ, -RX, -OFF); Ef = frame(OX, OZ, -RX, -RZ, -OFF); front(); towers(); hall(); north(); }
