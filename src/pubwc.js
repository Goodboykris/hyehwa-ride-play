// 싸코스 화장실: 2층 계단참 정면 벽 뒤. 폭 2.4 × 깊이 1.4m, 변기 하나와 세면대 하나. 실제 화장실을 본 적이 없어 모양은 모두 추정이다
import * as T from 'three';
import { R, boxes, lights, M, CE, SX0, WC, sol, lamp, zp, zm, xp, xm, yp, ym, box, geo, soft, cyl, ball, lathe, tube, poster } from './pubkit.js';
const { x0, z0, z1, d: [a, b], h, t } = WC, x1 = SX0 - t, W = '#ece8dc', TL = '#d8d6ca', PO = '#cbc9c2', CH = '#b9bdc0', FR = '#3a1c10', HI = 1.25;
export function buildWc() { // 자체 좌표로 만들고 90도 돌려 정면 벽 뒤에 놓는다
  const K = [R.o, R.r, R.n], i = boxes.length, j = lights.length, [p, q] = WC.o; Object.assign(R, { o: WC.o, r: [0, 1], n: [-1, 0] }); try { room(); } finally { [R.o, R.r, R.n] = K; }
  for (const b of boxes.slice(i)) [b[0], b[2], b[3], b[5]] = [p - b[5], q + b[0], p - b[2], q + b[3]]; for (const l of lights.slice(j)) l.p = [p - l.p[2], l.p[1], q + l.p[0]];
}
function room() {
  // 벽: 아래는 흰 타일, 위는 살짝 누런 흰 벽
  const low = (f, u, v, at) => { f(u, v, 0, HI, at, TL, M.tile); f(u, v, HI, CE, at, W, M.plaster); };
  yp(x0, SX0, z0, z1, 0, '#8b877c', M.tile); ym(x0, x1, z0, z1, CE, '#cfc9ba', M.plaster); low(xp, z0, z1, x0); low(zp, x0, x1, z0); low(zm, x0, x1, z1); low(xm, z0, a, x1); low(xm, b, z1, x1); xm(a, b, h, CE, x1, W, M.plaster);
  box(x0, HI - .012, z0, .012, .024, z1 - z0, '#bdb9ab'); box(x0, HI - .012, z0, x1 - x0, .024, .012, '#bdb9ab'); box(x0, HI - .012, z1 - .012, x1 - x0, .024, .012, '#bdb9ab');
  for (const [z, w] of [[a - .06, .06], [b, .06]]) box(x1 - .015, 0, z, t + .03, h + .06, w, FR, M.wood); box(x1 - .015, h, a, t + .03, .06, b - a, FR, M.wood); box(x1, 0, a, t, .012, b - a, '#6b675e', M.metal);
  // 변기: 뒷벽에 물통, 거리 쪽을 본다
  { const x = -3.42, z = z0, q = z + .50, S = [1, 1, 1.22], L = p => new T.LatheGeometry(p.map(v => new T.Vector2(...v)), 32);
    soft(x - .2, .40, z + .01, .40, .34, .17, .03, PO, M.bottle, 3); soft(x - .21, .74, z + .004, .42, .035, .185, .014, PO, M.bottle, 2); tube([x - .15, .68, z + .18], [x - .15, .68, z + .205], .012, CH, M.metal, 10); tube([x - .15, .68, z + .205], [x - .07, .665, z + .21], .008, CH, M.metal, 8);
    geo(L([[.001, 0], [.112, 0], [.118, .02], [.102, .10], [.118, .22], [.172, .33], [.19, .375], [.186, .392], [.15, .392], [.135, .34], [.085, .24], [.001, .215]]), x, 0, q, PO, M.bottle, 0, S); soft(x - .10, 0, z + .12, .20, .37, .22, .04, PO, M.bottle, 2); geo(new T.CylinderGeometry(.095, .09, .004, 24), x, .262, q, '#8fa6ac', M.bottle, 0, S);
    { const g = new T.TorusGeometry(.163, .023, 10, 36); g.rotateX(Math.PI / 2); g.scale(1, .55, 1.2); geo(g, x, .405, q, '#d6d4cc', M.bottle); } { const g = new T.CylinderGeometry(.185, .185, .018, 32); g.scale(1, 1, 1.2); g.rotateX(Math.PI / 2 - .10); geo(g, x, .63, z + .235, '#d6d4cc', M.bottle); }
    tube([x - .30, .22, z], [x - .30, .22, z + .05], .009, CH, M.metal, 8); tube([x - .30, .22, z + .05], [x - .16, .42, z + .06], .007, CH, M.metal, 8); sol(x - .2, 0, z, .4, .76, .19); sol(x - .19, 0, z + .19, .38, .41, .54); }
  // 두루마리 휴지, 휴지통, 뚫어뻥
  tube([x0 + .075, .74, -9.06], [x0 + .075, .74, -8.94], .055, '#e9e6dc', M.plain, 20); tube([x0 + .075, .74, -9.09], [x0 + .075, .74, -8.91], .010, CH, M.metal, 8); for (const z of [-9.09, -8.91]) tube([x0, .77, z], [x0 + .075, .74, z], .007, CH, M.metal, 6); box(x0 + .128, .60, -9.055, .002, .14, .11, '#e9e6dc');
  lathe(-2.74, 0, -9.30, [[.001, .004], [.10, 0], [.105, .01], [.125, .27], [.13, .275], [.12, .272], [.1, .02]], '#4a6a86', M.plain, 26); for (const [p, q, u] of [[-.04, .25, .02], [.03, .26, -.03], [0, .27, .05]]) ball(-2.74 + p, q, -9.30 + u, .042, '#e4e1d8', M.plain, 0, [1.2, .7, 1], 9); sol(-2.87, 0, -9.43, .26, .27, .26);
  tube([x0 + .12, .10, -9.38], [x0 + .10, .52, -9.40], .010, '#b98a52', M.wood, 10); lathe(x0 + .12, 0, -9.38, [[.062, 0], [.066, .01], [.055, .05], [.03, .09], [.012, .11]], '#7a201c', M.leather, 20);
  // 세면대와 거울
  { const z = -7.72, X = x0 + .235; { const g = new T.LatheGeometry([[.001, 0], [.09, .006], [.165, .06], [.2, .145], [.207, .155], [.2, .162], [.183, .158], [.15, .075], [.08, .028], [.001, .022]].map(v => new T.Vector2(...v)), 36); geo(g, X, .69, z, PO, M.bottle, 0, [1, 1, 1.2]); } soft(x0, .79, z - .21, .11, .06, .42, .02, PO, M.bottle, 2); cyl(X - .06, 0, z, .062, .70, PO, M.bottle, .075, 22); cyl(X, .713, z, .018, .004, '#55585a', M.metal, .018, 14);
    tube([x0 + .06, .84, z], [x0 + .06, .97, z], .012, CH, M.metal, 10); tube([x0 + .06, .97, z], [x0 + .17, .955, z], .011, CH, M.metal, 10); tube([x0 + .17, .955, z], [x0 + .17, .92, z], .011, CH, M.metal, 10); for (const s of [-1, 1]) { cyl(x0 + .06, .85, z + s * .10, .017, .035, CH, M.metal, .014, 12); ball(x0 + .06, .892, z + s * .10, .016, s > 0 ? '#2f62b8' : '#b8302a', M.plain, 0, undefined, 10); }
    soft(x0 + .02, .855, z + .13, .055, .13, .055, .012, '#dfeae2', M.plain, 2); tube([x0 + .047, .985, z + .157], [x0 + .047, 1.02, z + .157], .006, '#e8e6e0', M.plain, 8); tube([x0 + .047, 1.02, z + .157], [x0 + .09, 1.015, z + .157], .006, '#e8e6e0', M.plain, 8); // 물비누
    box(x0, 1.18, z - .27, .018, .72, .54, '#77797a', M.metal); xp(z - .255, z + .255, 1.195, 1.885, x0 + .0195, '#c6d2d4', M.metal); sol(x0, 0, z - .24, .43, .86, .48); }
  soft(x0, 1.36, -8.42, .10, .28, .26, .02, '#e4e2da', M.plain, 2); box(x0 + .035, 1.345, -8.36, .05, .018, .14, '#3a3c3e'); box(x0 + .055, 1.27, -8.34, .003, .085, .10, '#e6dcc4'); // 손 닦는 종이
  // 위쪽 작은 불투명 창, 환풍기, 바닥 배수구, 전구
  box(x0, 1.66, -9.22, .02, .46, .56, '#77797a', M.metal); xp(-9.19, -8.69, 1.69, 2.09, x0 + .022, '#31486e', M.glow, { e: .32 }); box(x0 + .02, 1.69, -8.95, .012, .40, .02, '#77797a', M.metal);
  soft(-2.95, CE - .02, -9.32, .26, .02, .26, .006, '#dcd8cc', M.plain, 1); for (let i = 0; i < 6; i++) box(-2.92, CE - .024, -9.285 + i * .036, .20, .006, .014, '#5c5a54'); cyl(-3.0, .001, -8.35, .055, .004, '#8d9092', M.metal, .055, 24); for (let i = -2; i < 3; i++) box(-3.04, .0052, -8.354 + i * .018, .08, .0012, .007, '#2c2e30');
  tube([-3.2, 2.2, -8.25], [-3.2, CE, -8.25], .005, '#2a211a', M.plain, 5); cyl(-3.2, 2.17, -8.25, .024, .07, '#c9c2b2', M.metal); lathe(-3.2, 2.06, -8.25, [[.001, 0], [.024, .008], [.036, .035], [.032, .065], [.018, .1], [.016, .115]], '#ffe6c0', M.glow, 16, 2); cyl(-3.2, CE - .025, -8.25, .05, .025, '#3a2a1e', M.metal); lamp(-3.2, 2.02, -8.25, [.40, .37, .30]);
  poster('zm', -3.35, 1.42, .32, .44, z1, 'flyer', 0); poster('xm', -9.22, 1.42, .34, .46, x1, 'live', 3); poster('xp', (a + b) / 2 - .13, 2.09, .26, .26, SX0, 'wc', 0);
  // ---- 충돌·그림자
  sol(x0 - .2, -.3, z0 - .2, .2, 2.95, z1 - z0 + .4); sol(x0, -.3, z0 - .2, x1 - x0 + .02, 2.95, .2); sol(x0, -.3, z1, x1 - x0 + .02, 2.95, .2); sol(x0, CE, z0, x1 - x0 + .1, .2, z1 - z0); sol(x0, -.3, z0, x1 - x0 + .1, .3, z1 - z0);
}
// 문짝(경첩이 원점, -z 로 .8m). 안쪽(-x)으로 열린다
export function buildWcDoor() {
  const w = b - a - .01, c = '#d9d3c2', k = .02; box(-k, .015, -w, 2 * k, h - .025, w, c, M.plain); for (const s of [-1, 1]) for (const [y, H] of [[.16, .72], [1.02, .80]]) { const X = s > 0 ? k : -k - .006; box(X, y, -w + .11, .006, .02, w - .22, '#bdb6a3'); box(X, y + H, -w + .11, .006, .02, w - .22, '#bdb6a3'); box(X, y, -w + .11, .006, H, .02, '#bdb6a3'); box(X, y, -.13, .006, H + .02, .02, '#bdb6a3'); }
  for (const s of [-1, 1]) { const X = s * (k + .045); tube([s * k, .98, -w + .06], [X, .98, -w + .06], .010, CH, M.metal, 10); ball(X, .98, -w + .06, .027, CH, M.metal, 0, undefined, 16); cyl(s * (k + .003), .965, -w + .06, .022, .03, CH, M.metal, .022, 14); }
  poster('xp', -w / 2 - .11, 1.46, .22, .22, k, 'wc', 0); for (const y of [.2, 1.0, 1.75]) cyl(0, y, .004, .010, .09, '#a89060', M.metal, .010, 10);
}
