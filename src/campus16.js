// 성균관로5길(운동장 남쪽 아랫길). 거리뷰 스무 자리와 위성사진으로 확인한 모습:
// 북쪽은 베이지색 블록 옹벽(운동장 높이까지 약 5m)이고 그 위에 낮은 붉은 벽돌담과 높은 철망이 선다. 남쪽은 서쪽이 기와 얹은 사괴석 담, 동쪽이 점점 높아지는 블록 옹벽이고 그 뒤에 둘째 기와 담이 있다
// 벽 선은 roadfix.json 의 wall(꼴 'r5'), 윗선 높이는 거리뷰에서 잰 네이버 값(OFF 를 빼면 게임 높이)
import * as T from 'three';
import { hex, rng } from './core.js';
import { H, addLight } from './world.js';
import { frame } from './campus.js';
import { scan } from './campus2.js';
import { pipe, along, seg } from './campus5.js';
import { mesh } from './campus6.js';
import { fix } from './paint.js';
const OFF = 15.5, S0 = { sm: 0 }, DIRT = [.23, .20, .165];
const tab = (Q, x) => { if (x <= Q[0][0]) return Q[0][1]; for (let i = 1; i < Q.length; i++) if (x <= Q[i][0]) { const [a, u] = Q[i - 1], [b, v] = Q[i]; return u + (v - u) * (x - a) / (b - a); } return Q[Q.length - 1][1]; };
const pairs = p => { const q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]); return q; };

// ── 블록 옹벽 ── o: scan() 결과(낮은 쪽에서 볼 때 왼→오), top(c): 윗선 높이. 조각마다 [틀, 길이, 윗선0, 윗선1, a, b] 를 돌려준다
const BK = ['#a8977a', '#b2a285', '#9b8a6f', '#ab9c82', '#a18f73', '#b7a88e'];
function blocks(o, top) {
  const R = [], bh = .4, bw = .92; let run = 0;
  for (let i = 0; i + 1 < o.length; i++) {
    const a = o[i], b = o[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z); if (L < .05) continue;
    const f = frame(a.x, a.z, (b.x - a.x) / L, (b.z - a.z) / L, 0), t0 = top(a), t1 = top(b), l0 = a.lo - .7, l1 = b.lo - .7, Y = x => t0 + (t1 - t0) * x / L, r = rng(i * 97 + 11);
    f.quad([0, l0, .06], [L, l1, .06], [L, t1, .06], [0, t0, .06], hex('#6d614e'), S0);
    for (let v = Math.floor((Math.min(l0, l1) + .15) / bh); v * bh < Math.max(t0, t1); v++) { const y = v * bh, off = (((v % 2) + 2) % 2) * bw * .5;
      for (let u = Math.floor((run - off) / bw); u * bw + off < run + L; u++) { const s = u * bw + off - run, x0 = Math.max(0, s + .012), x1 = Math.min(L, s + bw - .012); if (x1 - x0 < .06) continue; const y1 = Math.min(y + bh - .025, Math.min(Y(x0), Y(x1)) - .02); if (y1 - y < .08) continue;
        const d = Y(x0) - y, k = (.86 + r() * .26) * (d < 1.1 ? .74 + d * .2 : 1), c = hex(BK[Math.abs(u * 5 + v * 7) % BK.length]).map(q => q * k), z = .10 + r() * .045; f.quad([x0, y, z], [x1, y, z], [x1, y1, z], [x0, y1, z], c, S0); } }
    // 갓돌
    const cap = hex('#948973'); f.quad([0, t0, .19], [L, t1, .19], [L, t1, -.3], [0, t0, -.3], cap); f.quad([0, t0 - .16, .19], [L, t1 - .16, .19], [L, t1, .19], [0, t0, .19], cap, S0); f.quad([0, t0 - .16, .06], [L, t1 - .16, .06], [L, t1 - .16, .19], [0, t0 - .16, .19], cap, S0); f.quad([L, t1 - 1, -.3], [0, t0 - 1, -.3], [0, t0, -.3], [L, t1, -.3], cap, S0);
    R.push([f, L, t0, t1, a, b]); run += L; }
  return R;
}
// 벽 뒤 흙: 윗선에서 d 만큼 뒤의 땅까지 덮는다
const fill = ([f, L, t0, t1], d) => { const g = x => { const w = f.w(x, 0, -d); return H(w[0], w[2]) + .04; }; f.quad([0, t0 - .03, -.3], [L, t1 - .03, -.3], [L, g(L), -d], [0, g(0), -d], DIRT); };
// 짧은 철망(담 위): 기둥, 가로대 둘, 엇갈린 철선
function link([f, L, t0, t1], h, last) {
  const c = '#b9beb8', w = hex('#7d8781'), Y = x => t0 + (t1 - t0) * x / L, z = -.12, ln = (x0, y0, x1, y1) => { const q = .006, a = [x0, Y(x0) + y0 - q, z], b = [x1, Y(x1) + y1 - q, z], e = [x1, Y(x1) + y1 + q, z], d = [x0, Y(x0) + y0 + q, z]; f.quad(a, b, e, d, w, S0); f.quad(b, a, d, e, w, S0); };
  f.cyl(0, t0 - .1, z, .035, h + .15, c, { n: 7, sm: 0 }); if (last) f.cyl(L, t1 - .1, z, .035, h + .15, c, { n: 7, sm: 0 }); for (const y of [.06, h]) pipe(f, [[0, t0 + y, z], [L, t1 + y, z]], .018, c, 5);
  for (let s = -h; s < L; s += .42) { const x0 = Math.max(0, s), x1 = Math.min(L, s + h), a = x0 - s, b = x1 - s; if (x1 - x0 < .08) continue; ln(x0, a, x1, b); ln(x0, h - a, x1, h - b); }
}

// ── 기와 얹은 사괴석 담 ── P: [{x,z,b 밑,t 몸통 윗선}], 길 쪽이 z+ 가 되게 동→서 차례로
const SG = ['#8f8a85', '#9a948d', '#837e7a', '#a39c94', '#8d8582'];
function tiled(P, o = {}) {
  const r = rng(o.s || 5), bh = o.bh || .36, bw = o.bw || .44, M = hex('#b3ab9d'), DK = hex('#33363b');
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], b = P[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z); if (L < .05) continue;
    const f = frame(a.x, a.z, (b.x - a.x) / L, (b.z - a.z) / L, 0), B = x => a.b + (b.b - a.b) * x / L, Y = x => a.t + (b.t - a.t) * x / L, q = (y0, z0, y1, z1, c, s) => f.quad([0, a.t + y0, z0], [L, b.t + y0, z0], [L, b.t + y1, z1], [0, a.t + y1, z1], c, s);
    f.quad([0, a.b, .25], [L, b.b, .25], [L, b.t, .25], [0, a.t, .25], M, S0); f.quad([L, b.b, -.25], [0, a.b, -.25], [0, a.t, -.25], [L, b.t, -.25], hex('#8f8981'), S0);
    for (let v = 0; v < 24; v++) { const yt = -.04 - v * bh; if (Math.max(a.t + yt - a.b, b.t + yt - b.b) < .08) break;
      for (let x = (v % 2) * bw * -.5; x < L; x += bw) { const x0 = Math.max(.015, x + .028), x1 = Math.min(L - .015, x + bw - .028); if (x1 - x0 < .08) continue; const lo = s => Math.max(Y(s) + yt - bh + .05, B(s)); if (Y(x0) + yt - lo(x0) < .05 || Y(x1) + yt - lo(x1) < .05) continue; const k = .84 + r() * .28, z = .265 + r() * .02; f.quad([x0, lo(x0), z], [x1, lo(x1), z], [x1, Y(x1) + yt, z], [x0, Y(x0) + yt, z], hex(SG[r() * SG.length | 0]).map(c => c * k), S0); } }
    // 지붕: 양쪽 기와 면, 처마 밑, 기왓골, 용마루
    q(.04, .55, .36, .06, DK); f.quad([L, b.t + .04, -.55], [0, a.t + .04, -.55], [0, a.t + .36, -.06], [L, b.t + .36, -.06], DK); f.quad([0, a.t + .04, .25], [L, b.t + .04, .25], [L, b.t + .04, .55], [0, a.t + .04, .55], hex('#6e675c'), S0); f.quad([L, b.t + .04, -.25], [0, a.t + .04, -.25], [0, a.t + .04, -.55], [L, b.t + .04, -.55], hex('#6e675c'), S0);
    for (let x = .15; x < L; x += .3) { const y = Y(x) + .04, y2 = Y(x) + .36, w = .072; f.quad([x - w, y, .57], [x, y + .085, .57], [x, y2 + .085, .06], [x - w, y2, .06], hex('#4a4d51')); f.quad([x, y + .085, .57], [x + w, y, .57], [x + w, y2, .06], [x, y2 + .085, .06], hex('#3c3f43')); if (!o.far) f.geo(new T.CircleGeometry(.08, 8), '#c9c4b8', { t: [x, y + .015, .582], all: 1, sm: 0 }); }
    q(.30, .09, .48, .09, hex('#2b2e33'), S0); f.quad([L, b.t + .30, -.09], [0, a.t + .30, -.09], [0, a.t + .48, -.09], [L, b.t + .48, -.09], hex('#2b2e33'), S0); q(.48, .09, .48, -.09, hex('#3a3d42'));
    // 끝막이
    if (!i) { f.quad([0, a.b, -.25], [0, a.b, .25], [0, a.t, .25], [0, a.t, -.25], M, S0); f.quad([0, a.t + .04, -.55], [0, a.t + .04, .55], [0, a.t + .48, .09], [0, a.t + .48, -.09], DK, S0); for (let v = 0; v < 9; v++) { const y = a.t - .04 - v * bh; if (y - bh < a.b) break; f.quad([-.012, y - bh + .05, -.22], [-.012, y - bh + .05, .22], [-.012, y, .22], [-.012, y, -.22], hex(SG[v % 5]), S0); } }
    if (i === P.length - 2) { f.quad([L, b.b, .25], [L, b.b, -.25], [L, b.t, -.25], [L, b.t, .25], M, S0); f.quad([L, b.t + .04, .55], [L, b.t + .04, -.55], [L, b.t + .48, -.09], [L, b.t + .48, .09], DK, S0); } }
}
// 꺾은선 [[x,z]…] 을 2.64m 쯤으로 나눈다(돌 여섯 장)
const cut = (Q, st = 2.64) => { const o = [Q[0]]; for (let i = 1; i < Q.length; i++) { const [a, b] = Q[i - 1], [c, d] = Q[i], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / st)); for (let k = 1; k <= n; k++) o.push([a + (c - a) * k / n, b + (d - b) * k / n]); } return o; };

// 남쪽 블록 옹벽 윗선(네이버 높이). 동쪽 끝은 길 위 높이로 잰다
const TS = [[-495.2, 91.7], [-488.9, 92.03], [-484.1, 92.11], [-474.9, 92.23], [-465.3, 92.7], [-455.6, 92.6], [-447, 93.0], [-437.5, 91.93], [-427.5, 90.8]], TE = [[-427.5, 8.6], [-416.5, 5.3], [-412.6, 4.1], [-409, 3.4], [-405.3, 2.6]];
// 길가 기와 담: [x0, x1, 몸통 윗선 x0, x1]. 층이 지는 자리는 거리뷰에서 잰 값
const RT = [[-572.07, -570.4, 97.75, 97.7], [-570.4, -566, 97.4, 97.35], [-566, -551.3, 96.85, 95.8], [-551.3, -541.4, 95.5, 94.85], [-541.4, -521.8, 94.5, 94.06], [-521.8, -502.5, 94.06, 93.79], [-502.5, -495.2, 93.79, 93.6]];
// 둘째 기와 담(블록 옹벽 뒤): 자리는 위성사진, 윗선은 주차장 쪽 거리뷰
const IN = [[-505, -250.5], [-495, -254], [-480, -264], [-465.5, -270.6], [-450, -266.8], [-435.1, -262.7], [-412, -252.5], [-389.3, -242.4]], TI = [[-505, 95.9], [-495, 95.6], [-480, 95.7], [-471, 95.9], [-462, 97.0], [-450, 97.0], [-436, 95.4]];
// 주차장 남쪽 끝의 청록 둥근 가드레일
const GL = [-465.6, -282.4, -460, -282.4, -453, -282, -450.5, -281.5, -448.5, -281.15, -446.3, -280.8, -443.9, -280.65, -441.6, -280.8, -437.6, -281.05, -433, -281.6, -430.8, -282.3, -428.6, -283.1];
const LAMPS = [-536, -520.5, -505, -490, -474.5, -457.5, -442, -427, -411];

export function roadFive() {
  if (!H.patch) return; const W = (fix.wall || []).filter(w => w[4] === 'r5'), N = W.find(w => w[2][0] < -567 && w[2][1] < -258), S = W.find(w => w[2][0] < -567 && w[2][1] > -254); if (!N || !S) return;
  // ── 북쪽 옹벽 ──
  const no = scan(N[2]), nt = c => Math.max(c.hi, c.lo + 1.1) + .14, np = blocks(no, nt); for (const p of np) fill(p, 1.15);
  for (const x of LAMPS) { const p = np.find(q => x >= q[4].x && x < q[5].x); if (!p) continue; const [f, L, t0, , a, b] = p, u = (x - a.x) / (b.x - a.x) * L, y = Math.min(a.lo + 3.2, t0 - 1), K = '#17191b'; pipe(f, [[u, t0 - .05, .18], [u, y - 1.25, .18]], .022, K, 5); f.box(u - .1, y - 1.45, .2, .26, .14, K, { z: .15, sm: 0 }); f.box(u - .17, y, .34, .5, .28, K, { z: .2, sm: 0 }); f.box(u - .13, y + .06, .26, .34, .015, '#ffe3a6', { z: .48, e: 1.5, sm: 0 }); f.quad([u - .13, y - .004, .24], [u + .13, y - .004, .24], [u + .13, y - .004, .46], [u - .13, y - .004, .46], hex('#ffe3a6'), { e: 1.3, sm: 0 }); const w = f.w(u, 0, 1.2); addLight(w[0], w[2], 9, [1, .84, .58], .6); }
  // 옹벽 위: 낮은 붉은 벽돌담 + 안쪽으로 꺾인 높은 철망(운동장 바깥 찻길의 난간)
  const fl = no.filter(c => c.x < -466.8).flatMap(c => [c.x - c.n[0] * .95, c.z - c.n[1] * .95]);
  along(fl, 2.7, (ax, az, bx, bz, i, n) => { const [f, L, e] = seg(ax, az, bx, bz), br = hex('#7a3b30'), cp = hex('#a59c8c'), PO = '#b3b8b0';
    f.quad([0, -.3, .1], [L, e - .3, .1], [L, e + .5, .1], [0, .5, .1], br, { m: 1 }); f.quad([L, e - .3, -.1], [0, -.3, -.1], [0, .5, -.1], [L, e + .5, -.1], br, { m: 1 }); f.quad([0, .56, .14], [L, e + .56, .14], [L, e + .56, -.14], [0, .56, -.14], cp); f.quad([0, .48, .14], [L, e + .48, .14], [L, e + .56, .14], [0, .56, .14], cp, S0); f.quad([L, e + .48, -.14], [0, .48, -.14], [0, .56, -.14], [L, e + .56, -.14], cp, S0);
    const post = (x, y) => { f.box(x - .13, y - .3, .26, .92, .3, '#9b9384', { z: -.15, back: 1 }); pipe(f, [[x, y + 3.4, 0], [x, y + 3.6, -.05], [x, y + 4.15, -.5]], .042, PO, 7); }; post(0, 0); if (i === n - 1) post(L, e); for (const [y, z] of [[3.62, -.06], [3.88, -.28], [4.12, -.48]]) pipe(f, [[0, y, z], [L, y + e, z]], .011, '#8b9391', 4); });
  mesh(fl, 2.9, { y: .56, step: 2.7, d: .55, c: '#b3b8b0', bars: [.08, 1.45, 2.9] });
  // 주차장 남쪽 끝: 연두 철망 울타리와 청록 가드레일
  mesh(GL.map((v, i) => i % 2 ? v + .85 : v), 1.9, { step: 2.2, d: .32, c: '#8fbf8a', bars: [.08, 1.0, 1.9] });
  along(GL, 2, (ax, az, bx, bz, i, n) => { const [f, L, e] = seg(ax, az, bx, bz), c = '#2f8577'; f.cyl(0, -.2, 0, .055, .62, c, { n: 8 }); if (i === n - 1) f.cyl(L, e - .2, 0, .055, .62, c, { n: 8 }); pipe(f, [[0, .46, 0], [L, .46 + e, 0]], .085, c, 9); });
  // 운동장 찻길 어귀 차단기(막대는 올려 둔다)
  { const a = Math.atan2(.18, -.98), f = frame(-473.4, -283.9, Math.cos(a), Math.sin(a), H(-473.4, -283.9)); f.box(-1.9, -.2, 3.8, .34, .62, '#b3a681', { z: -.31, back: 1 }); f.box(.5, .14, .32, 1.15, .34, '#e6e8e7', { z: -.17, back: 1, sm: 0 }); f.box(.56, .85, .2, .3, .012, '#15171a', { z: .172, sm: 0 }); f.box(-.7, .14, .13, 2.1, .13, '#26282a', { z: -.06, back: 1 }); pipe(f, [[.66, 1.05, .22], [.76, 2.2, .3], [.96, 4.2, .42]], .035, '#c24238', 7); }

  // ── 남쪽 ── 길가 기와 담: 서쪽 끝에서 언덕으로 꺾여 올라간다
  const sp = pairs(S[2]), sz = x => tab(sp, x), low = (x, z) => Math.min(H(x, z), H(x, z - .8)) - .4;
  for (const [x0, x1, t0, t1] of RT) tiled(cut([[x1, sz(x1)], ...sp.filter(q => q[0] > x0 + .4 && q[0] < x1 - .4).reverse().filter((_, i) => i % 3 === 1), [x0, sz(x0)]]).map(([x, z]) => ({ x, z, b: low(x, z), t: t0 + (t1 - t0) * (x - x0) / (x1 - x0) - OFF })), { s: 7 - x0 | 0 });
  tiled(cut([[-572.07, sz(-572.07)], [-573.6, -249.9], [-581, -240.7], [-597.1, -237]]).map(([x, z]) => ({ x, z, b: low(x, z), t: Math.max(H(x, z) + 2.7, x > -573 ? 97.75 - OFF : -99) })), { s: 31, far: 1 });
  // 둘째 기와 담
  const it = (x, z) => { const k = Math.max(0, Math.min(1, (x + 436) / 18)); return (tab(TI, x) - OFF) * (1 - k) + (H(x, z) + 2.8) * k; }; tiled(cut(IN.slice().reverse(), 3).map(([x, z]) => ({ x, z, b: H(x, z) - .4, t: it(x, z) })), { s: 47, bh: .46, bw: .6, far: 1 });
  // 블록 옹벽(동쪽으로 갈수록 높다), 위에 짧은 철망, 뒤는 둘째 담까지 흙 비탈
  const so = scan(S[2]).filter(c => c.x > -495), ts = c => c.x <= -427.5 ? tab(TS, c.x) - OFF : c.lo + tab(TE, c.x), bp = blocks(so, ts), g = frame(0, 0, 1, 0, 0);
  bp.forEach((p, i) => { const [f, , t0, t1, a, b] = p; if (a.x < -438 && a.x > -494) link(p, 1.2, b.x <= -494 || i === bp.length - 1);
    if (a.x > -437) return fill(p, 4.6); const A = [a.x - a.n[0] * .3, t0 - .03, a.z - a.n[1] * .3], B = [b.x - b.n[0] * .3, t1 - .03, b.z - b.n[1] * .3], up = q => { const z = tab(IN, q[0]); return [q[0], Math.max(H(q[0], z) + .05, tab(TI, q[0]) - OFF - 2.7), z - .2]; }; g.quad(up(B), up(A), A, B, DIRT); });
}
