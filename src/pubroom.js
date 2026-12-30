// 싸코스 2층 홀의 골조(바닥·벽·창·보·기둥·등)와 좌석(소파·의자·테이블·상차림). 사진을 보고 잰 비례로 만든 모형
import { rng } from './core.js';
import { X0, X1, ZB, ZD, CE, DOOR, WIN, WY, M, sol, lamp, zp, zm, xp, xm, yp, ym, box, soft, cyl, ball, lathe, tube, poster } from './pubkit.js';
const RED = '#7a2b20', DARK = '#521a16', BLK = '#0d0c0d', FRM = '#4a2a1a', OAK = '#6e4426', TOP = '#1b1311';

// ---------- 골조 ----------
export function buildShell() {
  yp(X0, X1, ZB, ZD, 0, '#7d4530', M.tile); sol(X0, -.4, ZB, X1 - X0, .4, ZD - ZB);
  ym(X0, X1, ZB, ZD, CE, BLK, M.ceil); sol(X0, CE, ZB, X1 - X0, .5, ZD - ZB);
  beam(2.1, -2.7, X1 - 2.1, .3); beam(5.1, ZB, .3, ZD - ZB);
  wallD(); wallA();
  zp(X0, X1, 0, CE, ZB, DARK, M.plaster); sol(X0 - .1, -.4, ZB - .02, X1 - X0 + .5, CE + .6, .02);
  xm(ZB, ZD, 0, CE, X1, RED, M.plaster); sol(X1, -.4, ZB - .4, .4, CE + .6, ZD - ZB + .8);
  // 창가 쪽 토막벽(뒤는 주방)
  xp(-2.15, ZD, 0, CE, 2.1, RED, M.plaster); zm(2, 2.1, 0, CE, -2.15, RED, M.plaster); xm(-2.15, ZD, 0, CE, 2, DARK, M.plaster); sol(2, 0, -2.15, .1, CE, 1.75);
  // 천장 몰딩과 걸레받이
  const t = CE - .07, h = .07, e = .035;
  box(2.1, t, ZD - e, X1 - 2.1, h, e, BLK); box(X0, t, ZB, X1 - X0, h, e, BLK); box(X0, t, ZB, e, h, ZD - ZB, BLK); box(X0, t, ZD - e, 2 - X0, h, e, BLK); box(X1 - e, t, ZB, e, h, ZD - ZB, BLK); box(2.1, t, -2.15, e, h, 1.75, BLK);
  box(2.1, 0, ZD - .018, X1 - 2.1, .09, .018, '#1a0f0c'); box(X0, 0, ZB, X1 - X0, .09, .018, '#1a0f0c'); box(X1 - .018, 0, ZB, .018, .09, ZD - ZB, '#1a0f0c');
  // 기둥: 달력 / 스페이드 / 눈 포스터 / 하트
  for (const [x, z, w, d] of [[5, -2.8, .5, .5], [3.9, ZB, .55, .55], [8.85, -3.15, .45, .55], [8.95, ZB, .35, .4]]) { pillar(x, z, w, d); }
  // 펜던트
  for (const [x, z] of [[8.7, -1.15], [6.35, -1.15], [3.9, -1.15], [8.5, -4.3], [8.5, -6.1], [8.5, -7.9]]) pendant(x, z);
  // 매입등(켜진 것 셋, 꺼진 것 넷)
  for (const [x, z, on] of [[3.6, -4.3, 1], [6.2, -4.3, 1], [4.4, -6.9, 1], [7, -6.9, 0], [1.2, -7.6, 1], [2.7, -5.7, 0], [7.4, -3.5, 0]]) {
    cyl(x, CE - .012, z, .062, .012, '#d8d2c6', M.plain, .056, 24); cyl(x, CE - .014, z, .042, .004, on ? '#ffd9a0' : '#5b564e', on ? M.glow : M.metal, .042, 20, on ? 2.6 : 0);
    if (on) lamp(x, CE - .05, z, [2, 1.24, .64], [.93, .75]);
  }
  for (const [x, z, s] of [[6.6, -2, .3], [3.1, -6.6, .3], [7.6, -5.4, .34], [1.6, -8.6, .28]]) vent(x, z, s);
  for (const [x, z] of [[4.1, -3.4], [6.9, -8.3], [7.6, -1.7]]) { cyl(x, CE - .02, z, .055, .02, '#ddd8cc', M.plain, .055, 20); cyl(x, CE - .042, z, .026, .024, '#ddd8cc', M.plain, .04, 18); }
}
function beam(x, z, w, d) { const y = 2.2, h = CE - y; xm(z, z + d, y, CE, x, BLK, M.ceil); xp(z, z + d, y, CE, x + w, BLK, M.ceil); zm(x, x + w, y, CE, z, BLK, M.ceil); zp(x, x + w, y, CE, z + d, BLK, M.ceil); ym(x, x + w, z, z + d, y - (w > d ? .003 : 0), BLK, M.ceil); sol(x, y, z, w, h, d); }
function pillar(x, z, w, d) { xm(z, z + d, 0, CE, x, BLK, M.ceil); xp(z, z + d, 0, CE, x + w, BLK, M.ceil); zm(x, x + w, 0, CE, z, BLK, M.ceil); zp(x, x + w, 0, CE, z + d, BLK, M.ceil); box(x - .025, 2.08, z - .025, w + .05, .05, d + .05, BLK, M.ceil); box(x - .012, 0, z - .012, w + .024, .1, d + .024, '#151110'); sol(x, 0, z, w, CE, d); }
function vent(x, z, s) { box(x - s / 2, CE - .018, z - s / 2, s, .018, s, '#b9b3a4', M.plain); for (const [r, c] of [[.4, '#6d685e'], [.32, '#aaa496'], [.24, '#5c574e'], [.15, '#aaa496'], [.08, '#4c4841']]) cyl(x, CE - .02 - (.4 - r) * .012, z, s * r, .004, c, M.plain, s * r, 16); }
function pendant(x, z) {
  cyl(x, CE - .03, z, .066, .03, '#a98a55', M.metal, .058, 24); cyl(x, CE - .05, z, .03, .02, '#a98a55', M.metal, .04, 18);
  for (const [a, y] of [[.4, 2.12], [2.5, 2.03], [4.6, 1.95]]) { const X = x + Math.cos(a) * .034, Z = z + Math.sin(a) * .034; tube([x + Math.cos(a) * .012, CE - .045, z + Math.sin(a) * .012], [X, y + .1, Z], .0032, '#7a5c36', M.plain, 5); cyl(X, y + .045, Z, .0165, .06, '#d9d3c2', M.plain, .014, 14); lathe(X, y - .034, Z, [[.001, 0], [.014, .003], [.024, .014], [.0275, .03], [.0245, .048], [.017, .066], [.0135, .08]], '#ffcf8a', M.glow, 14, 3.2); }
  lamp(x, 1.96, z, [.75, .41, .18]);
}
function wallD() {
  const [[a, b], [c, d]] = WIN, [lo, hi] = WY, z = ZD, W = [[X0, a], [b, c], [d, X1]];
  for (const [p, q] of W) { zm(p, q, 0, CE, z, RED, M.plaster); }
  sol(X0 - .4, -.4, z, X1 - X0 + .8, .4 + lo, .4); sol(X0 - .4, hi, z, X1 - X0 + .8, CE - hi + .2, .4); for (const [p, q] of W) sol(p, lo, z, q - p, hi - lo, .4);
  WIN.forEach(([p, q], i) => {
    zm(p, q, 0, lo, z, RED, M.plaster); zm(p, q, hi, CE, z, RED, M.plaster); sol(p, lo, z, q - p, hi - lo, .4, 2);
    // 창틀: 안쪽으로 살짝 튀어나온 붉은 나무 테와 벽 두께만큼의 안쪽 면
    const f = .055, zi = z - .022, dz = .072, col = '#6d2417';
    box(p - f, lo - f, zi, q - p + 2 * f, f, dz, col, M.wood); box(p - f, hi, zi, q - p + 2 * f, f, dz, col, M.wood); box(p - f, lo, zi, f, hi - lo, dz, col, M.wood); box(q, lo, zi, f, hi - lo, dz, col, M.wood);
    box(p, lo, z + .018, q - p, .028, .026, '#23201f', M.metal); box(p, hi - .028, z + .018, q - p, .028, .026, '#23201f', M.metal); box(p, lo, z + .018, .028, hi - lo, .026, '#23201f', M.metal); box(q - .028, lo, z + .018, .028, hi - lo, .026, '#23201f', M.metal);
    zm(p + .02, q - .02, lo + .02, hi - .02, z + .03, '#9fb4c4', M.glass);
    const r = rng(31 + i * 7); // 칠이 벗겨져 드러난 흰 나무 자국
    for (let k = 0; k < 20; k++) { const v = r(), n = .02 + r() * .13, t = .006 + r() * .02, s = r() * (f - t), C = ['#cdbfa6', '#b7a78c', '#d9cfba'][k % 3], e = .0016; if (k % 4 < 2) { const y = k % 4 ? hi + s : lo - f + s, x = p + v * (q - p - n); zm(x, x + n, y, y + t, zi - e, C, M.wood); zm(x + n * .2, x + n * .75, y + t, y + t + .004, zi - e, C, M.wood); } else { const x = k % 4 === 2 ? p - f + s : q + s, y = lo + v * (hi - lo - n); zm(x, x + t, y, y + n, zi - e, C, M.wood); zm(x + t, x + t + .004, y + n * .2, y + n * .7, zi - e, C, M.wood); } }
    // 바깥을 향해 붙은 SOCKOS 간판 두 장의 뒷모습
    for (let k = 0; k < 2; k++) poster('zm', p + .12 + k * (q - p) * .48, lo + .035, (q - p) * .43, .16, z + .044, 'sign', 0);
  });
}
const HATCH = [-3.6, -2.5, 2.1]; // 주방 창구: z 범위, 높이
function wallA() { // 바와 문이 있는 벽. 두께 12cm
  const [a, b, h] = DOOR, x = X0, k = .12, [c, d, H] = HATCH;
  for (const [p, q] of [[ZB, a], [b, c], [d, ZD]]) { xp(p, q, 0, CE, x, DARK, M.plaster); xm(p, q, 0, CE, x - k, '#dac58b', M.plain); sol(x - k, 0, p, k, CE, q - p); }
  xp(a, b, h, CE, x, DARK, M.plaster); xm(a, b, h, CE, x - k, '#dac58b', M.plain); sol(x - k, h, a, k, CE - h, b - a);
  // 주방 창구: 위쪽 벽과 두께 마구리
  xp(c, d, H, CE, x, DARK, M.plaster); xm(c, d, H, CE, x - k, DARK, M.plaster); zp(x - k, x, 0, H, c, DARK, M.plaster); zm(x - k, x, 0, H, d, DARK, M.plaster); ym(x - k, x, c, d, H, DARK, M.plaster); sol(x - k, H, c, k, CE - H, d - c);
  // 문틀(문짝은 따로 움직인다). 통로를 좁히지 않게 구멍 바깥쪽에 댄다
  const f = .075, X = x - k - .015, D = k + .045, C = '#33180f';
  box(X, 0, a - f, D, h + f, f, C, M.wood); box(X, 0, b, D, h + f, f, C, M.wood); box(X, h, a, D, f, b - a, C, M.wood); box(X + .01, 0, a, D - .02, .012, b - a, '#4b4642', M.metal);
}

// ---------- 좌석 ----------
export function buildSeats() {
  // 1열: 마주 보는 소파와 긴 상, 그 뒤 등을 맞댄 소파 줄. 양끝(x 2.35~3.1, 6.5~7.3)은 통로
  for (const x of [3.1, 4.84]) { sofa(x, -3.2, 1.66, -1, 2); sofa(x, -5.35, 1.66, 1, 2); sofa(x, -5.4, 1.66, -1, 2); }
  for (const x of [3.2, 4.3, 5.4]) table(x, -4.6, 1.06, .65, TOP);
  for (const x of [3.25, 4.35, 5.45]) table(x, -6.75, 1.0, .6, TOP); for (const x of [3.5, 4.05, 4.85, 5.7, 6.2]) stool(x, -6.7);
  // B벽 가죽 벤치(오른쪽 x 7.3부터는 에어컨 자리)
  for (const x of [4.6, 5.9]) { bench(x, ZB, 1.3, .65, 'z'); table(x + .05, -8.8, 1.2, .6, TOP); chair(x + .34, -7.95, -1); chair(x + .92, -7.95, -1); } rail(4.5, -8.85, .07, .85);
  // B벽 왼쪽 구석: 밝은 나무 상과 금속 의자
  for (const x of [1.05, 2.34]) table(x, -9.3, 1.25, .7, '#a9733f', M.wood, '#3a2a20'); for (const x of [1.35, 2.0, 2.65, 3.3]) steel(x, -8.42);
  // C벽: 하트 기둥 앞에서 눈 기둥 앞까지 한 줄로 이어진 벤치와 상(상판 다섯 장을 맞대 이음새가 보인다)
  for (let i = 0; i < 5; i++) { bench(8.65, -9.18 + i * 1.156, .65, 1.156, 'x'); const z = ZB + i * 1.24; table(7.85, z + .002, .6, 1.236, TOP); if (i) for (const q of [.33, .91]) chair(7.5, z + q, 1, 'x'); }
  // 창가: 2인용 가죽 의자|상|2인용 가죽 의자 세 벌이 벽 끝에서 끝까지 빈틈없이
  for (let i = 0; i < 3; i++) { const x = 2.12 + i * BW; booth(x, 1); booth(x + BW - BD, -1); table(x + BD, -1.7, BW - 2 * BD, 1.295, TOP, M.table, FRM); }
  // 상차림: 세 상만 한창이고 나머지는 휴지통·물통 정도
  const y = .74; feast(4.83, y, -4.28, 5); feast(3.72, y, -4.28, 9); feast(8.08, y, -.95, 14);
  for (const [x, z, s] of [[5.95, -4.2, 1], [3.7, -6.4, 0], [5.9, -6.45, 1], [5.2, -8.5, 0], [6.4, -8.5, 1], [8.12, -7.6, 0], [8.15, -5.7, 1], [8.12, -4.2, 0], [3.2, -.62, 1], [5.6, -.62, 0], [1.7, -9.1, 0], [3, -9.1, 1]]) { tissue(x, y, z); jug(x + (x > 8 ? 0 : .22), y, z + (x > 8 ? .22 : .05), s); }
  for (const [x, z] of [[3.2, -1.1], [5.75, -1.2], [6.2, -8.55], [2.7, -9.05], [8.2, -6.5]]) { cup(x, y, z); cup(x + .09, y, z - .03); plate(x - .02, y, z - .2, .085); shot(x + .13, y, z + .09); } soju(5.42, y, -1.0, 0); beer(5.95, y, -.95); soju(3.42, y, -.95, 1); pint(3.05, y, -1.25, .5);
}
// 창가 2인용 가죽 의자: 높은 등판이 옆 세트의 등판과 맞닿는다. dir 1 은 +x, -1 은 -x 를 본다
const BW = 7.16 / 3, BD = .6;
function booth(x, dir) {
  const z = -1.72, d = 1.3, L = '#121112', bx = dir > 0 ? x : x + BD - .16, sx = dir > 0 ? x + .1 : x;
  box(dir > 0 ? x : x + .04, 0, z + .015, BD - .04, .3, d - .03, '#0e0b0a', M.wood);
  for (let i = 0; i < 2; i++) { const Z = z + i * d / 2; soft(sx, .27, Z, BD - .1, .18, d / 2, .05, L, M.leather, 2); soft(bx, .06, Z, .16, 1.06, d / 2, .05, L, M.leather, 3); }
  sol(x, 0, z, BD, .44, d); sol(bx, .44, z, .16, .68, d);
}
// 등판이 z 에 있고 dir 쪽(±z)을 보는 소파. 커버를 씌운 등받이·방석·팔걸이
function sofa(x, z, w, dir, n) {
  const D = .65, z0 = dir > 0 ? z : z - D, bz = dir > 0 ? z : z - .17, sz = dir > 0 ? z + .15 : z - D, a = .1, k = (w - 2 * a) / n;
  soft(x, .06, z0, w, .24, D, .03, '#14110f', M.dash, 2); for (const q of [x + .06, x + w - .11]) for (const v of [z0 + .05, z0 + D - .1]) box(q, 0, v, .05, .07, .05, '#17100c', M.wood);
  for (let i = 0; i < n; i++) { const X = x + a + i * k; soft(X + .004, .27, sz, k - .008, .17, .5, .055, '#14110f', M.dash, 2); soft(X + .003, .3, bz, k - .006, .66, .17, .06, '#14110f', M.dash, 2); }
  for (const X of [x, x + w - a]) soft(X, .1, z0 + (dir > 0 ? .02 : 0), a, .48, D - .02, .045, '#14110f', M.dash, 2);
  sol(x, 0, z0, w, .43, D); sol(x, .43, bz, w, .53, .17); for (const X of [x, x + w - a]) sol(X, .43, z0, a, .15, D);
}
// 벽 쪽 붙박이 벤치. ax='z' 면 등판이 z 최소쪽(+z 를 봄), 'x' 면 등판이 x 최대쪽(-x 를 봄)
function bench(x, z, w, d, ax) {
  const L = '#121112';
  if (ax === 'z') { box(x, 0, z, w, .3, d - .05, '#0e0b0a', M.wood); soft(x + .003, .28, z + .1, w - .006, .16, d - .1, .05, L, M.leather, 2); for (let i = 0; i < 2; i++) soft(x + i * w / 2 + .003, .4, z + .01, w / 2 - .006, .65, .13, .045, L, M.leather, 2); sol(x, 0, z, w, .43, d); sol(x, .43, z, w, .62, .14); }
  else { box(x + .05, 0, z, w - .05, .3, d, '#0e0b0a', M.wood); soft(x, .28, z + .003, w - .1, .16, d - .006, .05, L, M.leather, 2); for (let i = 0; i < 2; i++) soft(x + w - .14, .4, z + i * d / 2 + .003, .13, .65, d / 2 - .006, .045, L, M.leather, 2); sol(x, 0, z, w, .43, d); sol(x + w - .14, .43, z, .14, .62, d); }
}
function table(x, z, w, d, c, m = M.table, leg = '#1a1210') {
  soft(x, .69, z, w, .05, d, .008, c, m, 1); box(x + .05, .62, z + .05, w - .1, .07, d - .1, leg, M.wood); box(x + .004, .7, z + d - .002, w - .008, .03, .003, OAK, M.wood); box(x + .004, .7, z - .001, w - .008, .03, .003, OAK, M.wood);
  for (const X of [x + .06, x + w - .12]) for (const Z of [z + .06, z + d - .12]) box(X, 0, Z, .06, .62, .06, leg, M.wood);
  sol(x, .6, z, w, .14, d); sol(x + .06, 0, z + .06, w - .12, .6, d - .12, 2);
}
// 가운데 (x,z), 보는 방향 dir(±) 축 ax. 검은 가죽 높은 등 의자
function chair(x, z, dir, ax = 'z') {
  const s = .4, L = '#131213', q = (a, b, y, w, h, d, r) => { if (ax === 'z') { const Z = dir > 0 ? z + a : z - a - w; soft(x + b, y, Z, d, h, w, r, L, M.leather, 2); } else { const X = dir > 0 ? x + a : x - a - w; soft(X, y, z + b, w, h, d, r, L, M.leather, 2); } };
  q(-.2, -s / 2, .39, .4, .075, s, .03); q(-.2, -s / 2 + .005, .43, .055, .56, s - .01, .026);
  for (const a of [-.165, .165]) for (const b of [-.165, .165]) tube([x + a, 0, z + b], [x + a * .97, .4, z + b * .97], .0125, '#1a1918', M.metal, 8); for (const b of [-.165, .165]) { tube([x - .165, .16, z + b], [x + .165, .16, z + b], .008, '#1a1918', M.metal, 6); tube([x + b, .22, z - .165], [x + b, .22, z + .165], .008, '#1a1918', M.metal, 6); }
  sol(x - .2, 0, z - .2, .4, .465, .4); if (ax === 'z') sol(x - .2, .465, dir > 0 ? z - .2 : z + .145, .4, .52, .055); else sol(dir > 0 ? x - .2 : x + .145, .465, z - .2, .055, .52, .4);
}
function stool(x, z) { lathe(x, .4, z, [[.001, 0], [.14, 0], [.16, .015], [.165, .035], [.155, .055], [.11, .066], [.001, .07]], '#131213', M.leather, 22); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785, c = Math.cos(a), s = Math.sin(a); tube([x + c * .165, 0, z + s * .165], [x + c * .12, .41, z + s * .12], .011, '#b9b7b2', M.metal, 8); const b = a + 1.571; tube([x + c * .148, .15, z + s * .148], [x + Math.cos(b) * .148, .15, z + Math.sin(b) * .148], .007, '#b9b7b2', M.metal, 6); } sol(x - .15, 0, z - .15, .3, .465, .3); }
function steel(x, z) { // 금속 등받이 의자. 벽(-z)을 본다
  const C = '#a9adb0'; soft(x - .19, .43, z - .19, .38, .022, .38, .01, C, M.metal, 1); for (const a of [-1, 1]) { tube([x + a * .2, 0, z - .2], [x + a * .165, .435, z - .165], .012, C, M.metal, 8); tube([x + a * .2, 0, z + .21], [x + a * .165, .435, z + .17], .012, C, M.metal, 8); tube([x + a * .165, .435, z + .17], [x + a * .165, .72, z + .2], .012, C, M.metal, 8); }
  let p = null; for (let i = 0; i <= 8; i++) { const t = Math.PI * i / 8, q = [x - Math.cos(t) * .165, .72 + Math.sin(t) * .1, z + .2]; if (p) tube(p, q, .012, C, M.metal, 8); p = q; } soft(x - .055, .45, z + .178, .11, .35, .008, .003, C, M.metal, 1);
  sol(x - .19, 0, z - .19, .38, .455, .38); sol(x - .18, .455, z + .16, .36, .36, .05);
}
// 나무 살 칸막이: 아래는 판, 위는 세로 살
function rail(x, z, w, d) {
  const lx = w > d, L = lx ? w : d, t = lx ? d : w, b = (a, y, l, h, k = 1) => lx ? box(x + a, y, z + t * (1 - k) / 2, l, h, t * k, FRM, M.wood) : box(x + t * (1 - k) / 2, y, z + a, t * k, h, l, FRM, M.wood);
  b(0, 0, .07, .9); b(L - .07, 0, .07, .9); b(.07, .06, L - .14, .44, .35); b(.07, .5, L - .14, .05, .8); if (lx) soft(x - .01, .9, z - .01, w + .02, .045, d + .02, .012, OAK, M.wood, 1); else soft(x - .01, .9, z - .01, w + .02, .045, d + .02, .012, OAK, M.wood, 1);
  const n = Math.max(2, Math.round((L - .14) / .17)); for (let i = 1; i < n; i++) b(.07 + (L - .14) * i / n - .02, .55, .04, .35, .6); sol(x, 0, z, w, .945, d);
}

// ---------- 상 위의 물건 ----------
const soju = (x, y, z, full) => { lathe(x, y, z, [[.001, 0], [.03, 0], [.033, .006], [.033, .118], [.0305, .135], [.02, .158], [.0135, .176], [.012, .2], [.0145, .203], [.0145, .212], [.001, .213]], full ? '#1f7a3a' : '#2f8f4a', M.bottle, 14); cyl(x, y + .035, z, .0336, .065, '#e9eee6', M.plain, .0336, 14); cyl(x, y + .052, z, .0339, .024, '#3a86c0', M.plain, .0339, 14); if (full) cyl(x, y + .202, z, .0155, .014, '#c9b04a', M.metal, .0155, 12); };
const beer = (x, y, z, c = '#1f5a2c') => { lathe(x, y, z, [[.001, 0], [.034, 0], [.0375, .007], [.0375, .15], [.034, .175], [.02, .205], [.0145, .235], [.0135, .268], [.016, .271], [.016, .281], [.001, .282]], c, M.bottle, 14); cyl(x, y + .05, z, .0381, .075, '#efe9d6', M.plain, .0381, 14); cyl(x, y + .066, z, .0384, .036, '#143d28', M.plain, .0384, 14); };
const cup = (x, y, z) => lathe(x, y, z, [[.001, .002], [.026, 0], [.0275, .004], [.034, .078], [.0355, .08], [.0335, .079], [.026, .008], [.001, .007]], '#c4c5c4', M.metal, 18);
const shot = (x, y, z) => lathe(x, y, z, [[.001, 0], [.018, 0], [.0195, .003], [.0245, .052], [.0235, .052], [.018, .012], [.001, .012]], '#cfdadd', M.glass, 14);
const pint = (x, y, z, fill) => { lathe(x, y, z, [[.001, 0], [.027, 0], [.0285, .004], [.037, .13], [.0358, .13], [.027, .01], [.001, .01]], '#cfdadd', M.glass, 16); if (fill) lathe(x, y + .011, z, [[.001, 0], [.0262, 0], [.0262 + .0085 * fill, .11 * fill], [.001, .11 * fill]], '#d99a2a', M.bottle, 16); };
const plate = (x, y, z, r) => lathe(x, y, z, [[.001, .004], [r * .6, 0], [r * .7, .004], [r, .022], [r * .97, .025], [r * .68, .01], [.001, .008]], '#161514', M.leather, 18);
function jug(x, y, z, mint) { lathe(x, y, z, [[.001, 0], [.05, 0], [.055, .008], [.055, .045], [.052, .052], [.055, .06], [.055, .16], [.05, .185], [.043, .195]], '#cfe2ea', M.glass, 18); lathe(x, y + .004, z, [[.001, 0], [.05, .001], [.05, .1], [.001, .101]], '#a9c6d2', M.glass, 16); lathe(x, y + .188, z, [[.046, 0], [.049, .003], [.049, .026], [.042, .034], [.001, .036]], mint ? '#3fb79a' : '#1c3fa8', M.plain, 20); soft(x - .012, y + .222, z - .035, .024, .014, .05, .005, mint ? '#3fb79a' : '#1c3fa8', M.plain, 1); }
function tissue(x, y, z) { const w = .19, h = .1, d = .13; soft(x - w / 2, y, z - d / 2, w, h, d, .012, '#17348c', M.plain, 2); poster('zp', x - .078, y + .015, .156, .07, z + d / 2 - .002, 'tissue'); poster('zm', x - .078, y + .015, .156, .07, z - d / 2 + .002, 'tissue'); soft(x - .045, y + h - .002, z - .012, .09, .006, .024, .003, '#0c1a4a', M.plain, 1);
  lathe(x, y + h - .004, z, [[.012, 0], [.02, .02], [.031, .042], [.022, .05], [.012, .043]], '#f1efe9', M.plain, 7); }
const napkin = (x, y, z, s) => { const r = rng(s); for (let i = 0; i < 3; i++) ball(x + (r() - .5) * .03, y + .012, z + (r() - .5) * .03, .014 + r() * .008, '#e9e6de', M.plain, 0, [1.2, .7, 1], 6); };
const chop = (x, y, z, a) => { for (const o of [0, .011]) { const c = Math.cos(a), s = Math.sin(a); tube([x - c * .11 - s * o, y + .004, z - s * .11 + c * o], [x + c * .11 - s * o, y + .004, z + s * .11 + c * o], .0028, '#c0c0bd', M.metal, 6); } };
function hotpot(x, y, z, s) { lathe(x, y, z, [[.001, 0], [.1, 0], [.13, .012], [.15, .055], [.156, .058], [.146, .057], [.126, .03], [.001, .03]], '#1b1a1a', M.metal, 22); cyl(x, y + .034, z, .13, .006, '#a5240f', M.bottle, .136, 28); const r = rng(s); for (let i = 0; i < 12; i++) { const a = r() * 6.28, q = r() * .1; soft(x + Math.cos(a) * q - .016, y + .036, z + Math.sin(a) * q - .01, .032, .012, .02, .005, ['#d8602a', '#e8b98a', '#5f7a2c'][i % 3], M.plain, 1); } for (const a of [-1, 1]) { tube([x + a * .15, y + .05, z - .03], [x + a * .18, y + .054, z - .02], .005, '#222', M.metal, 6); tube([x + a * .18, y + .054, z - .02], [x + a * .18, y + .054, z + .02], .005, '#222', M.metal, 6); tube([x + a * .18, y + .054, z + .02], [x + a * .15, y + .05, z + .03], .005, '#222', M.metal, 6); } tube([x + .02, y + .042, z + .02], [x + .2, y + .13, z - .06], .005, '#c0c0bd', M.metal, 6); }
function feast(x, y, z, seed) { // 사진처럼 병이 몰려 있고 접시·컵이 흩어진 상. 1.0 × 0.55m 안
  const r = rng(seed), j = () => (r() - .5) * .02;
  if (seed % 2) hotpot(x - .24, y, z + .02, seed); else { plate(x - .24, y, z, .15); for (let i = 0; i < 6; i++) ball(x - .24 + (r() - .5) * .16, y + .022, z + (r() - .5) * .14, .017 + r() * .009, '#b03a16', M.leather, 0, [1.3, .8, 1], 8); }
  const B = [[.12, .13], [.2, .15], [.28, .12], [.16, .05], [.25, .04], [.33, .06]]; B.forEach(([a, b], i) => i % 3 === 2 ? beer(x + a + j(), y, z + b + j(), i % 2 ? '#4a2a12' : '#1f5a2c') : soju(x + a + j(), y, z + b + j(), i === 1));
  jug(x + .4, y, z + .17, seed % 3); tissue(x + .36, y, z - .16); for (const [a, b] of [[-.03, .22], [-.42, -.21], [.06, -.22]]) cup(x + a + j(), y, z + b + j()); for (const [a, b] of [[.03, .16], [-.44, .2], [.13, -.12], [-.05, -.2]]) shot(x + a, y, z + b); pint(x + .22, y, z - .2, .6); pint(x + .02, y, z - .07, 0);
  plate(x - .08, y, z - .2 + j(), .062); plate(x - .43, y, z + .08, .055); chop(x - .3, y, z - .23, .15 + j()); chop(x - .16, y, z + .24, -.1); napkin(x + .1, y, z - .02, seed);
}
