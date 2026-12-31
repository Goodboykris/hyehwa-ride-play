// 대명길 직접 모델링: 지도·건물 외곽선(OSM/GIS) 위에 거리뷰를 '보고' 만든 3D. 사진 텍스처는 쓰지 않는다. ?dm 으로 켠다
import * as T from 'three';
import { mat, reg, hex, rng } from './core.js';
import { D, H, addLight } from './world.js';
export const dm = { on: new URLSearchParams(location.search).has('dm'), ids: new Set([3764, 4063, 4062]) };
export const dmHas = id => dm.on && dm.ids.has(id);
// 표면 무늬: 0 무지 1 벽돌 2 석재패널 3 세로골판 4 유리(실내) 5 그림판 6 녹슨 철판 7 불투명 유리 8 홀로그램 9 청록 유리
const P = [], N = [], C = [], M = [], A = [], I = [];
const MK = [], ML = []; let nest = 0; // 부품 경계: [인덱스 시작], 부품 굵기(m, -1이면 크기에서 계산)
const mark = (l = -1) => { if (!nest) { MK.push(I.length); ML.push(l); } };
const mid = (a, b, c) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));
export const tag = { s: null /* 지하주차장·골목 지하실처럼 따로 표시할 면 */ };
const vtx = (p, n, c, e, u, v, m, s, a, b) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(c[0], c[1], c[2], e); M.push(u, v, m, tag.s ?? s); A.push(a, b); return P.length / 3 - 1; };
export const AW = 4096; const AQ = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches ? .5 : 1; let cv, cx, sx = 4, sy = 4, sh = 0, shelf = [];
export const rec = { list: null, play: false, i: 0 };
export function art(w, h, f) { if (rec.play) return rec.list[rec.i++] || [0, 0, 1, 1]; const s = 126 * (dm.as || 1), W = Math.min(1000, w * s | 0), Hh = Math.min(1000, h * s | 0); let v = null; for (const q of shelf) if (q.h >= Hh && q.h <= Hh * 1.3 + 8 && q.x + W + 6 <= AW && (!v || q.h < v.h)) v = q; if (!v) { v = { y: shelf.length ? shelf[shelf.length - 1].y + shelf[shelf.length - 1].h + 6 : 4, h: Hh, x: 4 }; shelf.push(v); } sx = v.x; sy = v.y; const r = [sx, sy, W, Hh]; cx.save(); cx.translate(sx, sy); cx.beginPath(); cx.rect(0, 0, W, Hh); cx.clip(); cx.scale(W, Hh); f(cx, W / Hh); cx.restore(); v.x += W + 6; if (sy + Hh > AW) console.warn('dm atlas full ' + (sy + Hh) + ' ' + W + 'x' + Hh); dm.used = shelf[shelf.length - 1].y + shelf[shelf.length - 1].h; if (rec.list) rec.list.push(r); return r; }
export const txt = (c, k, s, x, y, h, col, o = {}) => { c.save(); c.translate(x, y); c.scale(h / k / 100, h / 100); c.fillStyle = col; c.font = `${o.w || 900} 100px ${o.f || '"Apple SD Gothic Neo"'}`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; const w = c.measureText(s).width * h / k / 100, m = o.max || .94; if (w > m) c.scale(m / w, 1); c.fillText(s, 0, 4); c.restore(); };
// 글자 윤곽 → 입체 글자
const glyph = new Map();
export function letters(s, font, wt) { // 글자마다 한 번만 만들어 이어 붙인다
  const c = [...s]; if (c.length < 2) return letter(s, font, wt); let x = 0; const p = [], n = []; for (const q of c) { if (q === ' ') { x += .3; continue; } const g = letter(q, font, wt), a = g.attributes.position.array, b = g.attributes.normal.array; for (let i = 0; i < a.length; i += 3) p.push(a[i] + x, a[i + 1], a[i + 2]); for (const v of b) n.push(v); x += g.adv; }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p.length ? p : [0, 0, 0], 3)); G.setAttribute('normal', new T.Float32BufferAttribute(n.length ? n : [0, 0, 1], 3)); G.computeBoundingBox(); return G;
}
function letter(s, font, wt) {
  const key = s + font + wt; if (glyph.has(key)) return glyph.get(key);
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), S = 80, f = `${wt} ${S}px ${font}`; x.font = f; const adv = x.measureText(s).width / S, w = c.width = Math.ceil(adv * S) + 12, h = c.height = 110; x.font = f; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(s, 6, 55);
  const d = x.getImageData(0, 0, w, h).data, g = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : d[(j * w + i) * 4 + 3] / 255, nx = new Map(), id = p => p[0].toFixed(3) + ',' + p[1].toFixed(3);
  for (let j = -1; j < h; j++) for (let i = -1; i < w; i++) { const a = g(i, j), b = g(i + 1, j), e = g(i + 1, j + 1), q = g(i, j + 1), k = (a > .5) | (b > .5) << 1 | (e > .5) << 2 | (q > .5) << 3; if (!k || k === 15) continue; const t = (m, n) => (.5 - m) / (n - m), U = [i + t(a, b), j], R = [i + 1, j + t(b, e)], B = [i + t(q, e), j + 1], L = [i, j + t(a, q)];
    const sg = { 1: [[L, U]], 2: [[U, R]], 3: [[L, R]], 4: [[R, B]], 5: [[L, U], [R, B]], 6: [[U, B]], 7: [[L, B]], 8: [[B, L]], 9: [[B, U]], 10: [[U, R], [B, L]], 11: [[B, R]], 12: [[R, L]], 13: [[R, U]], 14: [[U, L]] }[k]; for (const [p, r] of sg) nx.set(id(p), [p, r]); }
  const loops = []; while (nx.size) { let [k, v] = nx.entries().next().value; const l = []; while (v) { nx.delete(k); l.push(v[0]); k = id(v[1]); v = nx.get(k); } if (l.length > 6) loops.push(l); }
  const rdp = (p, e) => { if (p.length < 3) return p; const a = p[0], b = p[p.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const q = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L; if (q > m) { m = q; k = i; } } return m > e ? [...rdp(p.slice(0, k + 1), e).slice(0, -1), ...rdp(p.slice(k), e)] : [a, b]; };
  const pl = loops.map(l => { const m = l.length >> 1; return [...rdp(l.slice(0, m + 1), .42).slice(0, -1), ...rdp([...l.slice(m), l[0]], .42).slice(0, -1)]; }).filter(l => l.length > 2).map(l => l.map(p => new T.Vector2(p[0] / 80, -p[1] / 80))), ar = pl.map(l => T.ShapeUtils.area(l)), big = ar.reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a, 0);
  const inp = (q, l) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i].y > q.y) !== (l[j].y > q.y) && q.x < (l[j].x - l[i].x) * (q.y - l[i].y) / (l[j].y - l[i].y) + l[i].x) r = !r; return r; };
  const out = pl.map((l, i) => [l, ar[i]]).filter(q => q[1] * big > 0).map(q => { const s = new T.Shape(q[0]); s.A = Math.abs(q[1]); s.l = q[0]; return s; }); pl.forEach((l, i) => { if (ar[i] * big < 0) { const o = out.filter(s => inp(l[0], s.l)).sort((a, b) => a.A - b.A)[0]; if (o) o.holes.push(new T.Path(l)); } });
  let G = out.length ? new T.ExtrudeGeometry(out, { depth: 1, bevelEnabled: false, curveSegments: 1 }) : new T.PlaneGeometry(.001, .001); if (G.index) G = G.toNonIndexed(); G.computeBoundingBox(); G.adv = adv; glyph.set(key, G); return G;
}
export class F { // 건물 한 면: x 오른쪽(밖에서 볼 때), y 위, z 바깥
  constructor(id, k) { const p = D.bld[id][5], n = p.length / 2, j = (k + 1) % n, a = [p[k * 2], p[k * 2 + 1]], b = [p[j * 2], p[j * 2 + 1]]; this.W = Math.hypot(a[0] - b[0], a[1] - b[1]); this.o = b; this.r = [(a[0] - b[0]) / this.W, (a[1] - b[1]) / this.W]; this.n = [-this.r[1], this.r[0]]; this.y = Math.min(H(a[0] + this.n[0], a[1] + this.n[1]), H(b[0] + this.n[0], b[1] + this.n[1])); this.holes = []; }
  w(x, y, z) { return [this.o[0] + this.r[0] * x + this.n[0] * z, this.y + y, this.o[1] + this.r[1] * x + this.n[1] * z]; }
  d(x, y, z) { return [this.r[0] * x + this.n[0] * z, y, this.r[1] * x + this.n[1] * z]; }
  quad(a, b, c, d, col, o = {}) { mark(); const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], L = Math.hypot(...u), K = Math.hypot(...v), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, N_ = this.d(n[0] / l, n[1] / l, n[2] / l), t = o.art, m = t ? 5 : o.m || 0, s = o.s || 0, U0 = o.uv ? o.uv[0] : 0, V0 = o.uv ? o.uv[1] : 0;
    const k = [[a, 0, 0], [b, 1, 0], [c, 1, 1], [d, 0, 1]].map(([p, i, j]) => vtx(this.w(...p), N_, col, o.e || 0, m === 4 || m === 7 ? i : U0 + i * L, m === 4 || m === 7 ? j : V0 + j * K, m, m === 4 ? s + Math.min(.99, L / 20) : s, t ? (t[0] + i * t[2]) / AW : 0, t ? (t[1] + (1 - j) * t[3]) / AW : 0)); I.push(k[0], k[1], k[2], k[0], k[2], k[3]); }
  box(x, y, w, h, d, col, o = {}) { mark(mid(Math.abs(w), Math.abs(h), Math.abs(d))); nest++; col = typeof col === 'string' ? hex(col) : col; if (!o.m && !o.art && w * h < 9) o = { ...o, s: 2 }; const z = o.z || 0, X = x + w, Y = y + h, Z = z + d, q = { ...o, art: 0, e: o.side ?? o.e, m: o.m === 4 ? 0 : o.m }; this.quad([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z], col, { ...o, uv: [x, y] }); this.quad([X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z], col, q); this.quad([x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z], col, q); this.quad([x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z], col, { ...q, m: 0 }); this.quad([x, y, z], [X, y, z], [X, y, Z], [x, y, Z], col, q); if (o.back) this.quad([X, y, z], [x, y, z], [x, Y, z], [X, Y, z], col, { ...o, uv: [x, y] }); nest--; }
  geo(g, col, o = {}) { col = typeof col === 'string' ? hex(col) : col; const p = g.attributes.position, n = g.attributes.normal, s = o.s || [1, 1, 1], t = o.t || [0, 0, 0], k = P.length / 3; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * s[0] + t[0], y = p.getY(i) * s[1] + t[1], z = p.getZ(i) * s[2] + t[2]; vtx(this.w(x, y, z), this.d(n.getX(i), n.getY(i), n.getZ(i)), col, n.getZ(i) > .5 || o.all ? o.e || 0 : (o.e || 0) * .25, x, y, o.m || 0, o.sm ?? (o.m ? 0 : 2), 0, 0); } if (o.tx && !g.index) { mark(); const sd = []; for (let i = 0; i < p.count; i += 3) if (n.getZ(i) > .5) I.push(k + i, k + i + 1, k + i + 2); else sd.push(k + i, k + i + 1, k + i + 2); mark(.07); for (const i of sd) I.push(i); return; } // 글자 옆면은 가까이서만
    mark(); if (g.index) for (const i of g.index.array) I.push(k + i); else for (let i = 0; i < p.count; i++) I.push(k + i); }
  text(s, x, y, w, h, col, o = {}) { const g = letters(s, o.f || '"Apple SD Gothic Neo"', o.wt || 900), b = g.boundingBox, bw = b.max.x - b.min.x, bh = b.max.y - b.min.y, k = h / bh, kx = Math.min(k * 1.15, w / bw), W = kx * bw; this.geo(g, col, { s: [kx, k, o.d || .09], t: [x + (o.l ? 0 : (w - W) / 2) - b.min.x * kx, y - b.min.y * k, o.z || 0], e: o.e ?? .9, tx: 1 }); }
  cyl(x, y, z, r, h, col, o = {}) { this.geo(new T.CylinderGeometry(o.r1 ?? r, r, h, o.n || 14), col, { t: [x, y + h / 2, z], all: 1, ...o }); }
  ball(x, y, z, r, col, e = 0) { this.geo(new T.SphereGeometry(r, 8, 6), col, { t: [x, y, z], e, all: 1 }); }
  hole(x, y, w, h, d, col = '#1a1715', o = {}) { this.holes.push([x, y, x + w, y + h]); col = hex(col); const X = x + w, Y = y + h; this.quad([x, y, 0], [x, y, -d], [x, Y, -d], [x, Y, 0], col, o); this.quad([X, y, -d], [X, y, 0], [X, Y, 0], [X, Y, -d], col, o); this.quad([x, y, 0], [X, y, 0], [X, y, -d], [x, y, -d], col); this.quad([x, Y, -d], [X, Y, -d], [X, Y, 0], [x, Y, 0], col, { e: o.ceil || 0 }); if (!o.open) this.quad([x, y, -d], [X, y, -d], [X, Y, -d], [x, Y, -d], col, o); }
  win(x, y, w, h, o = {}) { const d = o.d ?? .16, f = o.f || '#3a3c40', t = o.t || .06, c = hex(f); if (!o.z) { this.hole(x, y, w, h, d, f, { open: 1 }); } const z = o.z ? o.z : -d; this.quad([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], hex(o.c || '#2b3a44'), { m: o.m || 4, s: o.s || 0, e: o.lit ?? .6 });
    const b = (X, Y, w, h) => this.box(X, Y, w, h, .07, c, { z }); b(x, y, w, t); b(x, y + h - t, w, t); for (let i = 0; i <= (o.nx || 1); i++) b(x + (w - t) * i / (o.nx || 1), y, t, h); for (let j = 1; j < (o.ny || 1); j++) b(x, y + h * j / o.ny, w, t); if (o.sill) this.box(x - .06, y - .09, w + .12, .09, .12, o.sill); }
  sign(x, y, w, h, bg, f, o = {}) { const a = art(w, h, (c, k) => { c.fillStyle = bg; c.fillRect(0, 0, 1, 1); f(c, k); }); this.box(x, y, w, h, o.d || .12, bg, { z: o.z || .02, art: a, e: o.e ?? .55, side: .1, back: o.back }); }
  blade(x, y, w, h, bg, f, o = {}) { // 돌출간판(양면)
    const z = o.z || .15, a = art(w, h, (c, k) => { c.fillStyle = bg; c.fillRect(0, 0, 1, 1); f(c, k); }), t = .09, col = hex(bg), q = { art: a, e: o.e ?? .6 }; this.quad([x + t, y, z + w], [x + t, y, z], [x + t, y + h, z], [x + t, y + h, z + w], col, q); this.quad([x - t, y, z], [x - t, y, z + w], [x - t, y + h, z + w], [x - t, y + h, z], col, q); this.quad([x - t, y, z + w], [x + t, y, z + w], [x + t, y + h, z + w], [x - t, y + h, z + w], col); this.quad([x - t, y + h, z + w], [x + t, y + h, z + w], [x + t, y + h, z], [x - t, y + h, z], col); for (const Y of [y + .15, y + h - .2]) this.box(x - .02, Y, .04, .04, z, '#333'); }
  awning(x, y, w, h, d, col, o = {}) { const c = hex(col), v = o.v ?? .18, X = x + w, n = o.n || 1; for (let i = 0; i < n; i++) { const a = x + w * i / n, b = x + w * (i + 1) / n, k = i % 2 && o.c2 ? hex(o.c2) : c; this.quad([a, y + v, d], [b, y + v, d], [b, y + v + h, 0], [a, y + v + h, 0], k, { s: 1 }); this.quad([a, y, d], [b, y, d], [b, y + v, d], [a, y + v, d], k, { e: .12 }); this.quad([b, y + v, d - .02], [a, y + v, d - .02], [a, y + v + h - .03, 0], [b, y + v + h - .03, 0], k.map(q => q * .7), { e: .25 }); } for (const q of [x, X]) { const s = q === x ? -1 : 1, A_ = [q, y + v, 0], B_ = [q, y + v, d], T_ = [q, y + v + h, 0]; s < 0 ? this.quad(A_, B_, T_, T_, c) : this.quad(B_, A_, T_, T_, c); } }
  wall(bands, top) { // [y0, 색, 무늬] 를 쌓고 개구부를 뺀다
    const hs = this.holes, U = a => [...new Set(a.map(v => +v.toFixed(3)))].sort((a, b) => a - b), xs = U([0, this.W, ...hs.flatMap(h => [h[0], h[2]])]).filter(v => v >= 0 && v <= this.W + .001), ys = U([-1, top, ...bands.map(b => b[0]), ...hs.flatMap(h => [h[1], h[3]])]).filter(v => v >= -3 && v <= top + .002);
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) { const x = (xs[i] + xs[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2; if (hs.some(h => x > h[0] && x < h[2] && y > h[1] && y < h[3])) continue; const b = bands.filter(b => b[0] <= y && (!b[3] || x > b[3][0] && x < b[3][1])).pop(); if (!b) continue; this.quad([xs[i], ys[j], 0], [xs[i + 1], ys[j], 0], [xs[i + 1], ys[j + 1], 0], [xs[i], ys[j + 1], 0], hex(b[1]), { m: b[2], uv: [xs[i], ys[j]] }); } }
  light(x, c, k = .6) { if (rec.play) return; const p = this.w(x, 0, 1.7); addLight(p[0], p[2], 9, hex(c), k); }
}
function shell(id, top, front, col, m, y) { // 옆·뒷면과 지붕
  const p = D.bld[id][5], n = p.length / 2; for (let k = 0; k < n; k++) if (k !== front) { const f = new F(id, k); f.y = y; if (f.W > 4 && top > 8) for (let j = 1; j < top / 3.1 - 1; j++) for (let x = 1.2; x < f.W - 1.8; x += 3.2) f.win(x, j * 3.1 + 1, 1.3, 1.1, { nx: 2, f: '#c9ccd0', lit: .5, s: 0 }); f.wall([[-1, col, m]], top); }
  const v = []; for (let i = 0; i < n; i++) v.push(new T.Vector2(p[i * 2], p[i * 2 + 1])); mark(); const k = P.length / 3; v.forEach(q => vtx([q.x, y + top - .45, q.y], [0, 1, 0], [.3, .3, .3], 0, q.x, q.y, 0, 0, 0, 0)); for (const t of T.ShapeUtils.triangulateShape(v, [])) I.push(k + t[0], k + t[1], k + t[2]);
}
export const dish = (c, k, x, y, r, a, b) => { c.save(); c.translate(x, y); c.scale(1 / k, 1); c.fillStyle = '#e9e4da'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); const q = rng(x * 99 | 0); for (let i = 0; i < 26; i++) { c.fillStyle = q() < .6 ? a : b; c.beginPath(); c.arc((q() - .5) * r * 1.2, (q() - .5) * r * 1.2, r * .22, 0, 7); c.fill(); } c.restore(); };
function arcade() { // 대빵오락실 건물(3764)
  const f = new F(3764, 3), o = '#e8641c', W = f.W;
  // 위층
  f.win(1.85, 13.95, 5.7, 1.35, { nx: 4, f: '#d5d8d9', c: '#4d7f95', lit: .5 }); f.box(1.7, 13.15, 6, .75, .22, '#e0a21c', { e: .15 }); f.text('보드게임', 2.6, 13.25, 4.3, .75, '#4b3566', { z: .24, d: .14, e: .5 });
  f.sign(1.7, 10.55, 6, 1.75, '#33343c', (c, k) => { txt(c, k, '| 눈썹왁싱 | 바디왁싱 | 속눈썹펌', .5, .34, .30, '#fff'); txt(c, k, '바이이연 대학로점', .5, .72, .26, '#e8e4da', { w: 700 }); }, { d: .2, e: .5 });
  f.text('BYLEYEON', 1.9, 9.45, 5.6, .5, '#17181c', { f: 'Helvetica', d: .12, z: .02, e: 0 }); f.win(1.85, 7.65, 5.7, 1.6, { nx: 3, f: '#9aa0a3', c: '#8fa0a6', m: 7, lit: .5 }); f.box(1.8, 6.95, 5.9, .62, .15, '#6f7274'); f.text('스시마따', 2.9, 7.02, 3.2, .45, '#f4f4f4', { z: .16 }); f.text('3F', 6.6, 7.08, .6, .3, '#f4f4f4', { z: .16 });
  // 청록 유리 기둥과 계단실 창
  f.cyl(8.62, 1.9, .12, .56, 13.9, '#5fa6a8', { m: 9, n: 24 }); for (const y of [1.9, 5.95, 6.12, 9.35, 9.55, 12.45, 15.7]) f.cyl(8.62, y, .12, .6, .07, '#34595c', { n: 24 });
  for (let j = 0; j < 4; j++) { f.win(10.1, 4.75 + j * 2.75, 1.15, 2.4, { nx: 2, ny: 2, f: '#5d6a6e', c: '#2f5a63', lit: .45 }); f.box(10.1, 5.45 + j * 2.75, 1.15, .05, .05, '#b9c2c4'); for (let i = 0; i < 7; i++) f.box(10.16 + i * .17, 4.8 + j * 2.75, .025, .66, .04, '#b9c2c4'); }
  // 주황 아치 간판
  const rr = (p, x, y, X, Y, r) => { p.moveTo(x, y); p.lineTo(X, y); p.lineTo(X, Y - r); p.absarc(X - r, Y - r, r, 0, Math.PI / 2); p.lineTo(x + r, Y); p.absarc(x + r, Y - r, r, Math.PI / 2, Math.PI); p.lineTo(x, y); };
  const s = new T.Shape(), h = new T.Path(); rr(s, 1.15, 2.1, 8, 6.75, 1.0); rr(h, 1.8, 4.2, 7.45, 6.05, .95); s.holes.push(h); f.geo(new T.ExtrudeGeometry(s, { depth: .55, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, curveSegments: 10 }), o, { e: .16 });
  f.win(1.8, 4.2, 5.65, 1.85, { nx: 9, z: .12, f: '#b5521a', c: '#33424a', lit: .9 }); f.box(2.6, 5.0, 4.1, .06, .1, '#b5521a', { z: .14 });
  const bulb = new T.Path(); rr(bulb, 1.3, 2.9, 7.86, 6.62, .95); for (const q of bulb.getSpacedPoints(74)) if (q.y > 3) f.ball(q.x, q.y, .64, .055, '#ffd9a0', 2.2);
  f.box(2.2, 3.02, 1.42, .92, .16, '#1b1512', { z: .59 }); f.text('대빵', 2.28, 3.14, 1.26, .7, '#ff8a2a', { z: .75, e: 1.3 }); f.box(5.0, 3.02, 2.05, .92, .16, '#1b1512', { z: .59 }); f.text('오락실', 5.08, 3.14, 1.9, .7, '#fff4e6', { z: .75, e: 1.3 });
  const star = (x, y, r, z, col, e) => { const p = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, R = i % 2 ? r * .45 : r; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R, y + Math.sin(a) * R); } f.geo(new T.ExtrudeGeometry(p, { depth: .1, bevelEnabled: false }), col, { t: [0, 0, z], e }); }; star(4.3, 3.45, .42, .6, '#1b1512', 0); star(4.3, 3.45, .26, .7, '#ffffff', 1.2); for (const [y, r] of [[4.75, .16], [3.95, .3], [3.2, .17], [2.75, .14]]) star(7.72, y, r, .6, '#e9e6df', .8);
  f.awning(1.0, 2.12, 7.1, .42, 1.25, o, { v: .2 });
  // 1층: 뽑기 기계, 출입문
  f.hole(1.3, 0, 6.5, 2.3, 2.2, '#5a2016', { e: .25, ceil: .5 }); for (let i = 0; i < 3; i++) { const x = 1.45 + i * 1.2, z = -.75; f.box(x, 0, 1.08, .78, .85, '#f1eee8', { z }); f.box(x + .1, .28, .4, .3, .02, '#e2447a', { z: z + .85, e: .8 }); f.box(x + .62, .5, .32, .1, .1, '#ffcf3a', { z: z + .85, e: 1 }); f.box(x, 1.72, 1.08, .24, .85, ['#ff5fa0', '#ffd23f', '#58c7ff'][i], { z, e: 1.1 }); for (const X of [x, x + 1.03]) f.box(X, .78, .05, .94, .85, '#f1eee8', { z }); f.box(x + .05, .78, .98, .94, .02, '#ffe9f2', { z: z + .02, e: .9 }); const r = rng(i + 3); for (let k = 0; k < 16; k++) f.ball(x + .15 + r() * .8, .84 + r() * .26, z + .15 + r() * .55, .1, ['#ff9ec4', '#ffe07a', '#9ad8ff', '#fff', '#c9a3ff', '#ff7a5a'][r() * 6 | 0], .5); }
  f.box(5.05, 0, .1, 2.2, .1, '#2a120c'); f.win(5.2, .02, 1.45, 2.1, { z: -.5, nx: 2, f: '#3a1a12', c: '#7a1a14', lit: 1.1 }); f.box(6.9, 0, .9, 2.2, .35, o, { e: .1 });
  f.sign(6.98, .5, .72, 1.3, '#1c1210', (c, k) => { txt(c, k, '게임', .5, .25, .2, '#ff8a2a'); txt(c, k, '천국', .5, .5, .2, '#fff'); txt(c, k, '환영', .5, .78, .13, '#ffd76a'); }, { z: .36, d: .03 });
  // 오른쪽 식당 간판과 입구
  f.sign(9.2, 3.02, 3.05, 1.35, '#57554c', (c, k) => { dish(c, k, .25, .45, .36, '#d9a45a', '#f1dcae'); dish(c, k, .74, .45, .38, '#a9271a', '#e8a13a'); txt(c, k, '치즈돈까스', .25, .91, .1, '#fff', { max: .4 }); txt(c, k, '매운제육', .74, .91, .1, '#fff', { max: .4 }); }, { d: .18, e: .5 }); f.sign(9.2, 2.38, 3.05, .6, '#27251f', (c, k) => { txt(c, k, '혼가츠', .22, .5, .66, '#f0e7cf', { max: .36 }); txt(c, k, '수제돈까스 전문점', .69, .5, .34, '#d8c998', { max: .55 }); }, { d: .2, e: .6 });
  f.hole(10.3, 0, 1.85, 2.25, 2.4, '#1d1a18', { e: .1, ceil: .7 }); for (let i = 0; i < 5; i++) f.box(10.4, i * .18, 1.6, .18, .3, '#4a4642', { z: -1 - i * .3 });
  f.sign(9.3, .1, .75, 2.0, '#a3231c', (c, k) => { txt(c, k, '치즈돈까스', .5, .12, .1, '#fff'); txt(c, k, '1인분', .5, .28, .1, '#ffe07a'); txt(c, k, '900g', .5, .42, .14, '#fff'); dish(c, k, .5, .72, .17, '#d9a45a', '#f1dcae'); }, { z: .3, d: .05, back: 1 });
  f.box(.35, 0, .14, 13, .14, '#8d9092'); f.box(.62, 0, .1, 13, .1, '#77797b'); for (const y of [3.4, 5]) f.box(.2, y, .7, .6, .35, '#cfd1cf');
  f.blade(12.2, 5.1, .75, 3.1, '#f2efe6', (c, k) => { c.fillStyle = '#c8452a'; c.fillRect(0, 0, 1, .28); [...'혼가츠'].forEach((q, i) => txt(c, k, q, .5, .42 + i * .19, .17, '#2a211c')); txt(c, k, '2F', .5, .14, .15, '#fff'); });
  f.wall([[-1, '#d9dad6', 2], [-1, '#8f9391', 0, [9.1, 99]], [4.4, '#cfd1cd', 2, [9.1, 99]]], 15.7); f.box(0, 15.6, W, .2, .12, '#c5c6c2'); f.light(3, '#ff9a4a', 1.1); f.light(6, '#ff8a3a', .9); f.light(10.5, '#ffe0b0', .7); shell(3764, 15.7, 3, '#b9bab6', 2, f.y);
}
function shabu() { // 샤브토랑 · 전자담배(4063)
  const f = new F(4063, 3), W = f.W; // 왼쪽 0~1.3 은 떡볶이집이 이어짐
  f.box(0, 2.55, 1.3, 1.55, .1, '#4a2b1f', { m: 6 }); f.text('떡볶이', .08, 3.0, 1.12, .45, '#f3ead8', { z: .11, f: '"Nanum Pen Script","Apple SD Gothic Neo"' }); f.win(.1, .1, 1.1, 2.3, { nx: 2, f: '#2a1a14', lit: .9 });
  f.box(1.32, 0, .14, 4.25, .3, '#c9cfe6', { m: 8 }); f.box(1.32, 2.35, 2.1, 1.9, .3, '#c9cfe6', { m: 8, e: .25 }); f.text('전자담배', 1.42, 3.47, 1.1, .36, '#16161c', { z: .31, e: 0 }); f.text('24시', 2.62, 3.35, .72, .58, '#f7b51c', { z: .31, d: .14, e: 1.4 }); f.sign(1.5, 2.95, 1.75, .26, '#dfe3f2', (c, k) => txt(c, k, '새벽에도 무인 영업', .5, .5, .7, '#333'), { z: .3, d: .02, e: .2 });
  f.box(1.46, 0, 1.35, 2.35, .28, '#c9cfe6', { m: 8 }); f.box(1.75, .1, .8, 1.55, .05, '#4b4d55', { z: .28 }); f.box(1.9, 1.6, .5, .38, .2, '#e5b82a', { z: .28, e: .6 }); f.sign(2.84, .15, .56, 2.05, '#14291c', (c, k) => { txt(c, k, 'VAPE', .5, .14, .1, '#8dff7a'); c.fillStyle = '#7ad06a'; c.save(); c.translate(.5, .52); c.rotate(.5); c.fillRect(-.12, -.24, .24, .48); c.restore(); txt(c, k, '전담', .5, .87, .1, '#fff'); }, { z: .2, d: .06, e: .9 });
  f.box(3.45, 2.6, 4.5, 1.8, .42, '#eadfca'); const g = '#3f6b4c'; f.cyl(4.05, 3.55, .42, .001, .001, g); f.geo(new T.TorusGeometry(.2, .045, 6, 20), g, { t: [4.05, 3.68, .46], e: .5, all: 1 }); f.geo(new T.TorusGeometry(.1, .035, 6, 16), g, { t: [4.05, 3.68, .46], e: .5, all: 1 }); f.text('샤브토랑', 4.4, 3.38, 2.8, .62, g, { z: .43, d: .12, e: .7 }); f.sign(5.2, 2.78, 2.5, .3, '#eadfca', (c, k) => txt(c, k, '샤브토랑 대학로와의 맛남', .5, .5, .72, '#3f6b4c'), { z: .42, d: .012, e: .25 });
  f.awning(3.3, 2.12, 4.75, .36, 1.15, '#f0a90f', { v: .16 });
  f.win(3.6, .15, 1.0, 2.0, { d: .3, f: '#2c2622', lit: 1 }); f.win(4.68, .02, 1.05, 2.15, { d: .3, f: '#2c2622', lit: 1.1 }); f.win(5.8, .15, 1.7, 2.0, { d: .3, nx: 2, f: '#2c2622', lit: 1 });
  f.sign(6.62, .75, .8, 1.3, '#201a16', (c, k) => { txt(c, k, '맛있으면', .5, .2, .16, '#f7b51c'); txt(c, k, '말이', .5, .5, .24, '#f7b51c'); txt(c, k, '없다!', .5, .8, .2, '#f7b51c'); }, { z: -.2, d: .02, e: .7 });
  f.box(7.55, 0, .45, 2.6, .3, '#efe9dd'); f.box(7.62, 1.75, .3, .22, .03, '#27408f', { z: .3 }); f.text('23', 7.66, 1.79, .22, .13, '#fff', { z: .33, d: .01 });
  // 벤치, 메뉴판, 세로 배너
  f.box(5.9, .38, 1.6, .06, .42, '#7a4c30', { z: .75 }); for (const x of [6.0, 7.3]) f.box(x, 0, .07, .38, .4, '#2d2a28', { z: .76 }); f.box(5.2, 0, .05, 1.0, .05, '#222', { z: 1.0 }); f.sign(4.9, .95, .7, .5, '#f6f2e8', (c, k) => { dish(c, k, .27, .5, .33, '#c2432a', '#7c9a4a'); dish(c, k, .73, .5, .33, '#d9a45a', '#a3231c'); }, { z: 1.0, d: .03, back: 1, e: .3 });
  f.sign(7.45, .18, .82, 2.15, '#f3b81d', (c, k) => { txt(c, k, '샤브샤브', .5, .07, .06, '#5a1d10'); dish(c, k, .5, .22, .1, '#c2432a', '#8aa04a'); txt(c, k, '샤브샤브와', .5, .42, .075, '#2a1a10'); txt(c, k, '맛남', .5, .54, .14, '#c2261a'); txt(c, k, '레스토랑의', .5, .66, .075, '#2a1a10'); dish(c, k, .32, .82, .085, '#e08a3a', '#f4d9a0'); dish(c, k, .72, .85, .08, '#7a3a20', '#d8a050'); }, { z: 1.35, d: .05, back: 1, e: .5 }); f.box(7.45, 0, .82, .16, .4, '#191919', { z: 1.2 });
  // 옥상 실외기, 기둥간판
  f.box(6.2, 4.4, .95, 1.5, .5, '#d5d6d2', { z: -.9 }); for (const y of [4.8, 5.5]) f.geo(new T.CylinderGeometry(.3, .3, .03, 16).rotateX(Math.PI / 2), '#2a2c2e', { t: [6.68, y, -.38] }); f.cyl(7.6, 4.2, .1, .05, 3.6, '#c7c8c6'); f.blade(7.6, 6.1, .85, 1.7, '#dcb287', (c, k) => { [...'샤브토랑'].forEach((q, i) => txt(c, k, q, .5, .15 + i * .235, .19, '#3f6b4c')); }, { z: .15 }); f.blade(2.0, 4.4, .7, 1.4, '#14203a', (c, k) => { txt(c, k, '전자', .5, .2, .2, '#fff'); txt(c, k, '담배', .5, .45, .2, '#fff'); txt(c, k, '24시', .5, .76, .22, '#ffcf3a'); });
  f.wall([[-1, '#8a8378', 0]], 4.3); f.light(2, '#d8dcff', .7); f.light(5.5, '#ffd9a0', 1); shell(4063, 4.3, 3, '#8a8378', 1, f.y);
}
function pharmacy() { // 행운약국 · 석관동떡볶이(4062)
  const f = new F(4062, 1), W = f.W; f.box(0, 2.62, 1.95, 1.35, .25, '#efe9da'); f.text('행운약국', .08, 3.05, 1.8, .5, '#2f7d52', { z: .26, e: .8 }); f.awning(0, 2.2, 1.95, .3, .9, '#1d6b4b', { v: .16 }); f.win(.1, .1, 1.75, 2.1, { nx: 2, d: .2, f: '#d9dcd8', lit: 1.2 });
  f.box(2.0, 2.35, 2.05, 1.75, .22, '#4a2b1f', { m: 6 }); f.text('석관동', 2.12, 3.05, 1.8, .55, '#f6ecd9', { z: .23, d: .12, e: .9, f: '"Nanum Pen Script","Apple SD Gothic Neo"' }); const a = new T.CylinderGeometry(.62, .62, 1.55, 12, 1, false, 0, Math.PI / 2).rotateZ(Math.PI / 2); f.awning(2.4, 1.95, 1.6, .5, .7, '#7d1f26', { v: .12 });
  f.win(2.45, .95, 1.5, .95, { nx: 2, d: .2, f: '#1d1512', lit: 1.1 }); f.sign(2.45, .1, 1.5, .8, '#f4f0e6', (c, k) => { for (let i = 0; i < 4; i++) dish(c, k, .15 + i * .235, .62, .2, '#c2261a', '#e8803a'); txt(c, k, '떡볶이 튀김 순대', .5, .22, .22, '#a3231c'); }, { z: .02, d: .05, e: .4 });
  f.sign(1.9, .12, .5, 1.85, '#b3201d', (c, k) => [...'떡볶이'].forEach((q, i) => txt(c, k, q, .5, .2 + i * .3, .2, '#fff')), { z: .7, d: .06, back: 1, e: .6 });
  f.blade(1.75, 4.2, 1.15, 1.75, '#f7f5f0', (c, k) => { c.fillStyle = '#d8232a'; const u = .13; c.fillRect(.5 - u / k, .1, 2 * u / k, .5); c.fillRect(.5 - .25 / k, .35 - u, .5 / k, 2 * u); txt(c, k, '약국', .5, .8, .26, '#d8232a'); }, { e: .9 }); f.blade(2.2, 4.3, .8, 2.0, '#8c1f2b', (c, k) => [...'석관동'].forEach((q, i) => txt(c, k, q, .5, .2 + i * .3, .24, '#f6ecd9')));
  f.wall([[-1, '#7b746a', 0]], 4.1); f.light(1, '#e8fff0', .7); f.light(3, '#ffb48a', .8); shell(4062, 4.1, 1, '#7b746a', 1, f.y);
}
function lanterns() { // 길을 가로지르는 전깃줄과 유리병 등
  const f = new F(3764, 3); for (const [x0, x1, y] of [[1.5, 3.2, 6.9], [6.2, 5.0, 6.7], [11, 9.6, 7]]) { const a = [x0, y, .7], b = [x1 + .6, y - 1.6, 9.0], pt = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * .55, a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < 14; i++) { const p = pt(i / 14), q = pt((i + 1) / 14); f.quad([p[0] - .012, p[1], p[2]], [p[0] + .012, p[1], p[2]], [q[0] + .012, q[1], q[2]], [q[0] - .012, q[1], q[2]], [.02, .02, .02]); f.quad([p[0], p[1] - .012, p[2]], [q[0], q[1] - .012, q[2]], [q[0], q[1] + .012, q[2]], [p[0], p[1] + .012, p[2]], [.02, .02, .02]); }
    for (let i = 1; i < 6; i++) { const p = pt(i / 6), c = ['#e0705a', '#6fd3a0', '#ffd9a0'][i % 3]; f.cyl(p[0], p[1] - .62, p[2], .13, .46, c, { e: .9, m: 0 }); f.cyl(p[0], p[1] - .16, p[2], .13, .12, '#4a4a48', { r1: .03 }); } }
  f.cyl(9.9, -.2, 1.25, .13, 9.5, '#8a5a34', { r1: .1 }); f.box(9.75, 1.0, .3, .5, .02, '#c9c2a8', { z: 1.39 }); f.cyl(9.9, 6.6, 1.25, .02, 1.2, '#444'); const c = ['#1d6fb0', '#1f7a4c', '#25429a']; for (let i = 0; i < 6; i++) { const x = 8.55 + (i % 2) * .5, y = (i / 2 | 0) * .3; f.box(x, y, .46, .28, .34, c[i % 3], { z: .7 }); }
}
export function buildDM(scene) {
  if (!dm.on) return; atlas(); if (dm.pre) dm.pre(); arcade(); shabu(); pharmacy(); lanterns();
  if (!dm.mat) dm.mat = mkMat(); dm.tri = emit(scene);
}
const clear = () => { for (const a of [P, N, C, M, A, I, MK, ML]) a.length = 0; };
export const take = clear;
// 실내처럼 따로 쓰는 그림판과 모형: 그림판을 잠시 바꿔 끼우고, 쌓인 부품을 통째로 꺼낸다
export function swapAtlas(n) { const s = [cv, cx, sx, sy, shelf, dm.used, dm.as, rec.play, rec.list]; cv = document.createElement('canvas'); cv.width = cv.height = n; cx = cv.getContext('2d'); cx.scale(n / AW, n / AW); sx = sy = 4; shelf = []; rec.play = false; rec.list = null; return () => { const r = cv; [cv, cx, sx, sy, shelf, dm.used, dm.as, rec.play, rec.list] = s; return r; }; }
export const busy = () => P.length > 0;
export function grab() { const r = { P: Float32Array.from(P), N: Float32Array.from(N), C: Float32Array.from(C), M: Float32Array.from(M), A: Float32Array.from(A), I: Uint32Array.from(I) }; clear(); return r; }
// 지금까지 쌓은 부품을 격자(cell m)와 굵기 단계로 나눠 담는다. 가는 부품은 멀리서 1픽셀도 안 되므로 따로 묶어 가까울 때만 그린다
export const CUT = [0, 75, 34, 15]; const F16 = globalThis.Float16Array;
export function split(B, cell = 16) {
  if (I.length && MK[0] !== 0) { MK.unshift(0); ML.unshift(-1); }
  for (let c = 0; c < MK.length; c++) { const i0 = MK[c], i1 = c + 1 < MK.length ? MK[c + 1] : I.length; if (i1 <= i0) continue; let v0 = 1e9, v1 = -1; for (let i = i0; i < i1; i++) { const v = I[i]; if (v < v0) v0 = v; if (v > v1) v1 = v; }
    let ax = 1e9, ay = 1e9, az = 1e9, bx = -1e9, by = -1e9, bz = -1e9; for (let v = v0 * 3; v <= v1 * 3; v += 3) { const x = P[v], y = P[v + 1], z = P[v + 2]; if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; if (z < az) az = z; if (z > bz) bz = z; }
    const w = ML[c] >= 0 ? ML[c] : mid(Math.hypot(bx - ax, bz - az), by - ay, Math.min(bx - ax, bz - az)), big = Math.hypot(bx - ax, bz - az) > cell * 1.5, l = big ? 0 : w < .03 ? 3 : w < .08 ? 2 : w < .2 ? 1 : 0, k = big ? 'big' : Math.floor((ax + bx) / 2 / cell) + ',' + Math.floor((az + bz) / 2 / cell) + ',' + l;
    let q = B.get(k); if (!q) B.set(k, q = { l, s: [], nv: 0, ni: 0, b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }); const e = q.b; e[0] = Math.min(e[0], ax); e[1] = Math.min(e[1], ay); e[2] = Math.min(e[2], az); e[3] = Math.max(e[3], bx); e[4] = Math.max(e[4], by); e[5] = Math.max(e[5], bz);
    let t = q.s[q.s.length - 1]; if (!t || t.done) q.s.push(t = { P: [], N: [], C: [], M: [], A: [], I: [], v: q.nv }); const n = v1 - v0 + 1, off = q.nv - v0; for (let i = v0 * 3; i < v1 * 3 + 3; i++) { t.P.push(P[i]); t.N.push(N[i]); } for (let i = v0 * 4; i < v1 * 4 + 4; i++) { t.C.push(C[i]); t.M.push(M[i]); } for (let i = v0 * 2; i < v1 * 2 + 2; i++) t.A.push(A[i]); for (let i = i0; i < i1; i++) t.I.push(I[i] + off); q.nv += n; q.ni += i1 - i0; }
  for (const q of B.values()) { const t = q.s[q.s.length - 1]; if (t.done) continue; t.done = true; t.P = Float32Array.from(t.P); const nn = new Int8Array(t.N.length / 3 * 4); for (let i = 0, j = 0; i < t.N.length; i += 3, j += 4) { nn[j] = Math.round(t.N[i] * 127); nn[j + 1] = Math.round(t.N[i + 1] * 127); nn[j + 2] = Math.round(t.N[i + 2] * 127); } t.N = nn; t.C = F16 ? F16.from(t.C) : Float32Array.from(t.C); t.M = Float32Array.from(t.M); t.A = Float32Array.from(t.A); }
  clear();
}
export function* finish(B, out) { for (const q of B.values()) { const g = new T.BufferGeometry(), J = (k, Y, n) => { const a = new Y(q.nv * n); let o = 0; for (const t of q.s) { a.set(t[k], o); o += t[k].length; } return a; };
    g.setAttribute('position', new T.BufferAttribute(J('P', Float32Array, 3), 3)); g.setAttribute('normal', new T.BufferAttribute(J('N', Int8Array, 4), 4, true)); g.setAttribute('aC', new T.BufferAttribute(J('C', F16 || Float32Array, 4), 4)); g.setAttribute('aM', new T.BufferAttribute(J('M', Float32Array, 4), 4)); g.setAttribute('aA', new T.BufferAttribute(J('A', Float32Array, 2), 2));
    const ix = new (q.nv < 65536 ? Uint16Array : Uint32Array)(q.ni); let o = 0; for (const t of q.s) { ix.set(t.I, o); o += t.I.length; } g.setIndex(new T.BufferAttribute(ix, 1)); const b = q.b, c = new T.Vector3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2); g.boundingSphere = new T.Sphere(c, Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2);
    const m = new T.Mesh(g, dm.mat); m.layers.enable(1); m.userData.cut = CUT[q.l]; m.userData.solid = 1; m.matrixAutoUpdate = false; q.s = null; out.push(m); yield; } }
export function emit(scene, cell) { const B = new Map(), L = []; split(B, cell); for (const _ of finish(B, L)); let n = 0; for (const m of L) { scene.add(reg(m)); n += m.geometry.index.count / 3; } return n; }
export function atlas() { if (cv) return; cv = document.createElement('canvas'); cv.width = cv.height = AW * AQ; cx = cv.getContext('2d'); cx.scale(AQ, AQ); }
function mkMat() {
  const tx = new T.CanvasTexture(cv); tx.flipY = false; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 12; dm.tx = tx;
  return mat(/* glsl */`attribute vec4 aC,aM;attribute vec2 aA;varying vec4 vC,vM;varying vec2 vA;varying vec3 vN;void main(){vC=aC;vM=aM;vA=aA;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, /* glsl */`
varying vec4 vC,vM;varying vec2 vA;varying vec3 vN;uniform sampler2D uA;
void main(){if(uGar>.5&&(vM.w<2.9||vM.w>3.1)&&gin(vW))discard;if(uIn>.5){vec3 q=rq(vW);if(q.x>-2.95&&q.x<9.42&&q.y>-3.45&&q.y<2.75&&q.z>-11.35&&(q.z<-.345||vM.z>3.5&&vM.z<4.5&&q.z<-.2))discard;}
 vec3 n=normalize(vN),V=vW-cameraPosition;float dist=length(V);V/=dist;if(dot(n,V)>0.)n=-n;vec3 a=vC.rgb,E=vec3(0.);float m=floor(vM.z+.5),u=vM.x,v=vM.y,nr=1.-smoothstep(25.,70.,dist),gl=0.;
 if(m==5.)a=texture2D(uA,vA).rgb;
 if(m==1.){vec2 b=vec2(u*4.6,v*13.);b.x+=step(1.,mod(b.y,2.))*.5;vec2 e=abs(fract(b)-.5);a*=mix(1.,(.55+.45*smoothstep(.5,.42,e.x)*smoothstep(.5,.38,e.y))*(.8+.4*h21(floor(b))),nr);}
 if(m==2.){vec2 b=vec2(u/1.15,v/.62);vec2 e=abs(fract(b)-.5);a*=mix(1.,(.68+.32*smoothstep(.5,.485,e.x)*smoothstep(.5,.475,e.y))*(.93+.12*h21(floor(b))),nr);}
 if(m==3.)a*=.7+.3*sin(u*40.);
 if(m==6.)a*=.45+1.1*fbm(vec2(u*9.,v*1.6))+.25*ns(vec2(u*40.,v*4.));
 if(m==8.){float t=v*1.3+u*.6+dot(V,vec3(1.,.6,1.))*1.5+fbm(vec2(u*2.,v*2.))*1.2;vec3 h=.5+.5*cos(6.283*(t*.35+vec3(0.,.33,.67)));a=mix(vec3(.55,.58,.72),h,.45);}
 if(m<4.){a*=.86+.22*fbm(vec2(u*.8,v*.35));float st=ns(vec2(u*2.1+ns(vec2(u*.7,v*.5))*1.5,v*.30+7.))*.6+ns(vec2(u*11.,v*.6))*.4;a*=1.-.17*smoothstep(.50,.85,st)*nr*step(abs(n.y),.4);}
 if(m==11.){vec3 q=vW;float c1=ns(q.xz*2.1+q.y*1.7),tp=step(.6,abs(n.y));vec2 w2=mix(vec2(q.x+q.z,q.y*1.3),q.xz,tp);float c2=ns(w2*15.),c3=ns(w2*34.+7.);float lf=mix(.62,c2*.55+c3*.6,nr);a*=(.42+1.25*lf)*(.72+.5*c1);a+=vec3(.030,.034,.008)*smoothstep(.62,.85,c3)*nr;a=mix(a,vec3(.72,.76,.84),smoothstep(.40,.62,ns(q.xz*2.3)*.5+c2*.3)*smoothstep(.75,.97,vN.y)*.7);}
 else if(vN.y>.45&&gw(vW)<.99)a=mix(a,vec3(.72,.76,.84),smoothstep(.42,.6,ns(vW.xz*2.7)*.35+n.y*.45+.02)*(vM.w>2.5?.12:vM.w>.5&&vM.w<1.5?.55:.85));
 float hh=max(vW.y-uLMo.y*0.-37.5,0.);vec3 nb=n,gs=vec3(0.);float df=1.;
#ifdef FX
 if(m!=4.&&m!=7.){float sn=step(.45,vN.y)*smoothstep(.3,.5,min(a.r,min(a.g,a.b))),l=m==1.?1.:m==2.?2.:m==3.||m==6.||m==9.?3.:0.,k=1.-smoothstep(30.,80.,dist);vec2 uv=m==1.?vec2(u*1.15,v*1.625):m==2.?vec2(u/2.3,v/1.24):vec2(u,v)*(l==3.?1.:.5);if(sn>.5){l=5.;uv=vW.xz*.5;}
  vec4 t=dtex(uv,l);vec2 mm=t.xy*k*(m==5.||vC.a>.25?.35:1.);if(m==3.)mm.x-=cos(u*40.)*.55*k;if(m==6.)mm+=t.xy*1.5;nb=nmap(n,vec2(u,v),mm);if(sn>.5)nb=normalize(n+vec3(mm.x,0.,mm.y));
  bool sl=m==0.&&vM.w>1.5&&sn<.5;if(sl){nb=normalize(mix(n,nb,.10));t.a=.6;}float ro=sl?.36+.12*t.b:m==5.?.42:m==6.?.92:m==8.?.25:m==9.?.12:t.b;a*=mix(1.,m==1.?.80+.32*t.a:.90+.18*t.a,k);gs=gloss(n,nb,V,ro,m==9.||m==8.?.10:.04,hh*.8,df);}
#endif
 vec3 lit=amb(nb)*1.35+loc(vW,nb,hh*.8)*1.5*df+vec3(.05,.045,.042)*uNight;vec3 c=a*lit;
 float day=mix(.35,1.05,uNight);
 if(m==4.){ // 유리 안쪽: 뒷벽·선반·천장등을 시차로
  vec3 tx=normalize(vec3(n.z,0.,-n.x));vec3 d=vec3(dot(V,tx),V.y,max(-dot(V,n),.08));float W=fract(vM.w)*20.;vec3 o=vec3((u-.5)*W,(v-.5)*2.2,0.),q=o+d/d.z*2.4;float r=h21(floor(vec2(vW.x+vW.z,vW.y)*.0)+floor(vM.w)+W);
  vec3 bk=mix(vec3(.30,.20,.12),vec3(.26,.25,.24),r);float shf=smoothstep(.06,.0,abs(fract(q.y*2.2)-.5)-.44);vec2 s=vec2(q.x*9.,floor(q.y*2.2));float it=h21(vec2(floor(s.x),s.y)+r*7.),hgt=.35+.5*h21(vec2(floor(s.x),s.y+9.));vec3 gd=.5+.5*cos(6.283*(it+vec3(0.,.33,.67)));float on=step(floor(vM.w),.5)*step(q.y,.25)*step(-1.05,q.y)*step(.25,it)*step(fract(q.y*2.2),hgt)*step(.1,fract(s.x));bk=mix(bk,mix(vec3(dot(gd,vec3(.33))),gd,.45)*.55,on*(1.-smoothstep(8.,22.,dist)));float kd=floor(vM.w);if(kd>1.5){vec2 g=vec2(fract(q.x*.62+r)-.5,q.y);float cell=h21(vec2(floor(q.x*.62+r),kd+3.));
   if(kd<2.5){bk=mix(vec3(.42,.27,.15),vec3(.52,.40,.27),step(-.25,q.y))*(.85+.15*step(.08,fract(q.x*3.)));bk=mix(bk,vec3(.16,.09,.05),step(abs(g.x),.34)*step(abs(q.y+.52),.035)+step(abs(g.x),.03)*step(q.y,-.52));float pp=step(cell,.6)*max(smoothstep(.02,.0,length(vec2(g.x-.12,(q.y+.02)*.62))-.055),step(abs(g.x-.12),.10-.1*max(q.y+.22,0.))*step(q.y,-.12)*step(-.5,q.y));bk=mix(bk,vec3(.09,.08,.10)+.25*vec3(cell,.2,1.-cell)*step(q.y,-.12),pp);bk=mix(bk,vec3(.62,.52,.36),step(abs(g.x+.25),.14)*step(abs(q.y-.42),.16)*step(.45,cell));}
   else if(kd<3.5){bk=vec3(.74,.77,.80);bk=mix(bk,vec3(.93),step(q.y,-.38));bk=mix(bk,vec3(.45,.47,.5),step(abs(q.y+.38),.025));vec3 pc=.5+.5*cos(6.283*(cell+vec3(0.,.33,.67)));bk=mix(bk,mix(vec3(.8),pc,.55),step(abs(g.x),.3)*step(abs(q.y-.32),.3));bk=mix(bk,vec3(.2),step(abs(g.x),.12)*step(abs(q.y+.28),.07));}
   else{bk=vec3(.13,.085,.06);float sy=fract(q.y*2.6),bt=h21(vec2(floor(q.x*11.),floor(q.y*2.6)));bk+=vec3(.55,.32,.12)*step(-.15,q.y)*step(q.y,.75)*(.35+.65*exp(-sy*3.));bk=mix(bk,mix(vec3(.05,.16,.07),vec3(.30,.12,.04),bt),step(-.15,q.y)*step(q.y,.75)*step(sy,.45+.3*bt)*step(abs(fract(q.x*11.)-.5),.28));bk=mix(bk,vec3(.22,.13,.08),step(q.y,-.35)*step(-.95,q.y));}
   shf=1.;}
  bk*=.55+.45*shf;bk*=.35+.65*smoothstep(-1.3,.6,q.y);
  vec2 lp=vec2(fract(q.x*.55)-.5,(q.y-.95)*.9);bk+=vec3(1.,.78,.48)*(1.6*smoothstep(.09,.05,length(lp))+.35*exp(-length(lp)*5.));E=bk*vC.a*mix(.45,1.,uNight);c=a*.25*lit;gl=1.;}
 else if(m==7.){E=vec3(.9,.93,.9)*vC.a*.55*day*(.6+.4*v);c=a*lit;gl=.5;}
 else if(m==9.){c=a*(.45+.35*abs(dot(n,V)))*lit;c+=a*.12*uNight;gl=1.;}
 else E=a*vC.a*day;
 if(gl>0.){vec3 rf=reflect(V,n);float fr=.06+.8*pow(1.-min(abs(dot(V,n)),1.),4.);c+=sky(rf)*fr*gl;}
 if(uGarL<.99&&gw(vW)>.99&&E.g<E.r*1.6)E*=.02+.98*uGarL; /* 정전: 비상구 등만 남는다 */ c+=E+gs;c=fog(c,vW,cameraPosition);WIREOUT(step(.7,fract(vW.y*3.))*.6)gl_FragColor=vec4(c,1.);}`, { side: T.DoubleSide, uniforms: { uA: { value: tx } } });
}
