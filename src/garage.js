// 국제관 지하주차장: 광장 바닥을 반듯하게 잘라낸 두 차로 진입로와 그 안쪽. 거리뷰(정면 두 지점)에서 잰 치수
// 틀: x=입구를 바라볼 때 왼쪽→오른쪽(0~7.6m), z=입구에서 도로 쪽(0~17m), 높이는 게임 절대 높이
import * as T from 'three';
import { hex } from './core.js';
import { H, addLight } from './world.js';
import { GAR, garFloor as fy } from './garhole.js';
import { frame } from './campus.js';
const P = 63.3, W = GAR.W, TOP = 64.2;
const h1 = a => { const s = Math.sin(a * 127.1 + 311.7) * 43758.5; return s - Math.floor(s); };
export function garage() {
  const f = frame(GAR.x, GAR.z, GAR.rx, GAR.rz, 0), w = '#d2d2ce', g = '#b9b7b0', gnd = (x, z) => { const p = f.w(x, 0, z); return H(p[0], p[2]); };
  const q = (a, b, c, d, col, o) => f.quad(a, b, c, d, hex(col), o);
  // 바닥: 경사로와 안쪽
  const N = 10; for (let i = 0; i < N; i++) { const a = GAR.L * i / N, b = GAR.L * (i + 1) / N; q([0, fy(b), b], [W, fy(b), b], [W, fy(a), a], [0, fy(a), a], '#3b3b3d', { s: 3 }); }
  { const b = GAR.L, y = fy(b); for (let i = 0; i < 6; i++) { const u = W * i / 6, v = W * (i + 1) / 6; q([u, gnd(u, b + 1.4) + .02, b + 1.4], [v, gnd(v, b + 1.4) + .02, b + 1.4], [v, y, b], [u, y, b], '#3b3b3d', { s: 3 }); } }
  const IX = [-3.2, W + 3.2], D = GAR.D, F0 = fy(0); q([IX[0], F0, 0], [IX[1], F0, 0], [IX[1], F0, -D], [IX[0], F0, -D], '#4d4f50', { s: 3 });
  const line = (x, a, b, c, d = .06) => { for (let i = 0; i < 6; i++) { const u = a + (b - a) * i / 6, v = a + (b - a) * (i + 1) / 6; q([x - d, fy(v) + .012, v], [x + d, fy(v) + .012, v], [x + d, fy(u) + .012, u], [x - d, fy(u) + .012, u], c, { s: 3 }); } }; line(.45, .2, GAR.L, '#c9c9c4'); line(W - .45, .2, GAR.L, '#c9c9c4'); line(W / 2, .2, 6.6, '#b98a1c'); for (const z of [1, 2.4, 3.8, 5.2]) q([.5, fy(z + .3) + .01, z + .3], [W - .5, fy(z + .3) + .01, z + .3], [W - .5, fy(z) + .01, z], [.5, fy(z) + .01, z], '#2e2e30', { s: 3 }); // 미끄럼막이 홈
  // 옆벽: 입구 위 높이에서 땅 높이로 비스듬히 낮아진 뒤 연석이 된다
  const side = (x0, x1, inner, end) => { const top = z => Math.max(gnd(inner ? x1 + .5 : x0 - .5, z) + .16, z < end ? TOP - (TOP - (gnd(inner ? x1 + .5 : x0 - .5, end) + .16)) * Math.max(0, z) / end : 0); const n = 16; for (let i = 0; i < n; i++) { const a = GAR.L * i / n, b = GAR.L * (i + 1) / n, A = top(a), B = top(b), lo = z => fy(z) - .2, xi = inner ? x0 : x1, xo = inner ? x1 : x0, face = (x, right) => right ? q([x, lo(b), b], [x, lo(a), a], [x, A, a], [x, B, b], w, { m: 2, s: 0 }) : q([x, lo(a), a], [x, lo(b), b], [x, B, b], [x, A, a], w, { m: 2, s: 0 }); face(xi, !!inner === false); face(xo, !!inner); q([x0, B, b], [x1, B, b], [x1, A, a], [x0, A, a], '#dcdcd8'); }
    const e = GAR.L; q([x0, fy(e) - .2, e], [x1, fy(e) - .2, e], [x1, top(e), e], [x0, top(e), e], w); };
  side(-.35, 0, 0, 6.6); side(W, W + .35, 1, 11.5);
  for (const x of [-.35, W]) f.box(x, F0 - .2, .35, 62.95 - F0 + .2, .55, w, { z: -.5, m: 2, back: 1 });
  // 입구 보와 글씨
  f.box(-.35, 62.95, W + .7, TOP - 62.95, .45, '#d8d8d4', { z: -.45, back: 1 }); f.box(-.35, TOP, W + .7, .07, .55, '#c3c2bc', { z: -.5, back: 1 });
  const HV = 'Helvetica'; for (const [x, s, k] of [[1.0, 'OUT', 0], [5.3, 'IN', 1]]) { f.text(s, x + .75, 63.36, s === 'IN' ? .62 : 1.25, .42, '#2a2c2e', { z: .02, d: .03, e: .3, f: HV }); f.geo(new T.TorusGeometry(.2, .035, 6, 20), k ? '#2f8a58' : '#3a6f5a', { t: [x + .4, 63.57, .03], all: 1, e: .35 }); f.box(x + .28, 63.545, .24, .05, .02, '#2f7a58', { z: .02, e: .35 }); } f.text('높이제한 2.3m', 3.3, 63.47, 1.6, .22, '#c0302a', { z: .02, d: .02, e: .5 });
  f.box(0, 62.86, W, .1, .06, '#c9a024', { z: .06, back: 1, e: .1 }); for (let i = 0; i < 13; i++) f.box(i * .6 + .02, 62.862, .28, .096, .07, '#232323', { z: .055, back: 1 });
  // 안쪽: 벽·천장·기둥·형광등
  const iw = '#a9a9a2', c = 62.95; q([IX[0], F0, -D], [IX[1], F0, -D], [IX[1], c, -D], [IX[0], c, -D], iw, { e: .22 }); q([IX[0], F0, 0], [IX[0], F0, -D], [IX[0], c, -D], [IX[0], c, 0], iw, { e: .16 }); q([IX[1], F0, -D], [IX[1], F0, 0], [IX[1], c, 0], [IX[1], c, -D], iw, { e: .16 }); q([IX[0], c, -D], [IX[1], c, -D], [IX[1], c, 0], [IX[0], c, 0], '#7d7d78', { e: .08 });
  for (const [a, b] of [[IX[0], -.35], [W + .35, IX[1]]]) q([b, F0, -.45], [a, F0, -.45], [a, c, -.45], [b, c, -.45], iw, { e: .1 });
  q([IX[0], F0, -D + .02], [IX[1], F0, -D + .02], [IX[1], F0 + .5, -D + .02], [IX[0], F0 + .5, -D + .02], '#3f7f72', { e: .16 }); f.text('B1', W / 2 - .8, 61.6, 1.6, .8, '#2f6f62', { z: -D + .03, d: .02, e: .5, f: HV }); f.text('국제관 · 600주년기념관', W / 2 + 1.4, 61.75, 3.2, .34, '#2f6f62', { z: -D + .03, d: .02, e: .45 });
  for (const x of [-.6, W + .05]) for (const z of [-4.6, -9.2]) { f.box(x, F0, .55, c - F0, .55, '#c5c4bd', { z, back: 1, e: .1 }); for (let i = 0; i < 4; i++) f.box(x - .01, F0 + i * .26, .57, .13, .57, i % 2 ? '#26262a' : '#c9a024', { z: z - .01, back: 1, e: .08 }); }
  for (const z of [-2.6, -6, -9.6]) for (const x of [1.1, 5.1]) f.box(x, c - .07, 1.5, .05, .14, '#f4f6f0', { z, back: 1, e: 2.2 }); for (const x of [-3, W + .8]) for (let i = 0; i < 4; i++) q([x, F0 + .012, -.9 - i * 2.6], [x + 2.4, F0 + .012, -.9 - i * 2.6], [x + 2.4, F0 + .012, -1 - i * 2.6], [x, F0 + .012, -1 - i * 2.6], '#d6d6d0', { s: 3 });
  f.box(W / 2 - .75, 62.62, 1.5, .24, .06, '#1d6b45', { z: -5.2, back: 1, e: .6 }); f.text('비상구', W / 2 - .5, 62.67, 1, .14, '#eafff2', { z: -5.13, d: .01, e: 1.4 });
  // 입구 위 화단(흙과 관목)과 뒤쪽 낮은 철망
  f.box(-.35, P - .2, W + .7, TOP - P + .1, 3.6, g, { z: -4.1, back: 1, m: 2 }); q([-.15, TOP - .08, -.6], [W + .15, TOP - .08, -.6], [W + .15, TOP - .08, -3.95], [-.15, TOP - .08, -3.95], '#4a3a2a');
  const bush = (x, y, z, r, k, sy = .8) => { for (let i = 0; i < 5; i++) { const a = i * 2.4 + x, d = i ? r * .55 : 0; f.geo(new T.IcosahedronGeometry(r * (i ? .62 : .8), 1), ['#2b4a2c', '#345434', '#4a4a2c', '#5a4a38'][(k + i) % (k > 1 ? 4 : 2)], { t: [x + Math.cos(a) * d, y + r * .35 + h1(i + x) * .12, z + Math.sin(a) * d], s: [1, sy, 1], all: 1, m: 11 }); } };
  for (let i = 0; i < 6; i++) bush(.6 + i * 1.3, TOP, -1.5 - (i % 2) * 1.2, .5 + h1(i) * .2, i % 2 ? 2 : 0); for (let i = 0; i < 9; i++) f.cyl(-.25 + i * 1.01, TOP - .05, -4.0, .025, 1.15, '#3f4a47', { n: 6 }); for (const y of [.2, .62, 1.05]) f.box(-.25, TOP + y, W + .5, .035, .035, '#3f4a47', { z: -4.02, back: 1 });
  // 왼쪽 모서리 돌화단과 소나무
  { const y = Math.max(gnd(-3.5, 1), gnd(-3.5, 6)); f.box(-4.2, y - .7, 3.8, 1.25, 6.4, g, { z: .1, back: 1, m: 2 }); f.box(-4.3, y + .5, 4.0, .1, 6.6, '#cfcdc6', { z: 0, back: 1 }); q([-4.05, y + .61, 6.35], [-.55, y + .61, 6.35], [-.55, y + .61, .25], [-4.05, y + .61, .25], '#4a3a2a'); const pine = (x, z, s) => { f.cyl(x, y + .5, z, .13 * s, 1.5 * s, '#5a4434', { n: 7 }); for (const [dx, Y, dz, r] of [[0, 2.1, 0, 1.15], [-.9, 1.55, .4, .8], [.85, 1.65, -.4, .85], [.2, 1.45, 1, .75], [-.3, 1.5, -1, .75]]) { f.geo(new T.IcosahedronGeometry(1, 1), h1(dx * 9 + z) > .5 ? '#33502c' : '#3d5a30', { t: [x + dx * s, y + .5 + Y * s, z + dz * s], s: [r * s, r * .45 * s, r * s], all: 1 }); f.geo(new T.IcosahedronGeometry(1, 1), '#dfe6ec', { t: [x + dx * s, y + .5 + Y * s + .13 * s, z + dz * s], s: [r * .8 * s, r * .36 * s, r * .8 * s], all: 1 }); } }; pine(-2.4, 2, 1.05); pine(-2.2, 4.8, .9); bush(-1.1, y + .55, 3.3, .42, 1); bush(-3.5, y + .55, 5.7, .36, 0); }
  // 가운데 섬: 정산기·차단기·카메라 기둥
  const m = W / 2 + .1, y = z => fy(z); for (let i = 0; i < 6; i++) f.box(m - .32, y(8 + i * .95) - .15, .64, .32, .95, i === 0 || i === 5 ? '#c9a024' : '#c9c8c2', { z: 7.6 + i * .95, back: 1 });
  f.box(m - .24, y(8.6) + .15, .48, 1.55, .5, '#e6e8e8', { z: 8.4, back: 1 }); f.box(m - .2, y(8.6) + 1.05, .4, .36, .02, '#1c2a33', { z: 8.9, e: .7 }); f.box(m - .26, y(11.8) + .15, .5, 1.15, .5, '#e6e8e8', { z: 11.6, back: 1 }); f.cyl(m, y(10.2) + .1, 10.2, .075, 3.3, '#1f2123', { n: 8 }); f.box(m - .06, y(10.2) + 3.3, .12, .12, 1.7, '#1f2123', { z: 9.4, back: 1 }); f.box(m - .12, y(10.2) + 3.12, .24, .18, .34, '#2a2c2e', { z: 9.3, back: 1 });
  for (const [x, z, d] of [[m - .3, 11.8, -1], [m + .3, 8.7, 1]]) { const L = 3.0, Y = y(z) + 1.12; for (let i = 0; i < 6; i++) f.box(d < 0 ? x - (i + 1) * L / 6 : x, d < 0 ? Y : Y + i * L / 6, d < 0 ? L / 6 : .085, d < 0 ? .085 : L / 6, .05, i % 2 ? '#c8433a' : '#ececea', { z, back: 1 }); if (d < 0) { f.box(x - 2.2, Y - .22, 1.5, .34, .02, '#4d4f9a', { z: z + .06, back: 1, e: .3 }); f.text('진입금지(출구)', x - 2.12, Y - .13, 1.34, .18, '#ffffff', { z: z + .08, d: .008, e: .6 }); } }
  { const p = f.w(m, 0, 4), r = f.w(m, 0, 11); addLight(p[0], p[2], 10, [1, .95, .8], .9); addLight(r[0], r[2], 10, [1, .95, .8], .7); }
}
