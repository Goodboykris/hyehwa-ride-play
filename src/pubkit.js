// 싸코스 실내 공용 도구. 좌표는 전부 "방 좌표": x 오른쪽(거리에서 건물을 볼 때), y 는 2층 바닥에서 위, z 거리 쪽(건물 벽면이 0). 미터
// 방: x -.3~9.3, z -9.6~-.4, 천장 2.42 | A벽 x=-.3(바·문) B벽 z=-9.6(TV) C벽 x=9.3(액자) D벽 z=-.4(창) | 계단실: x -2.4~-.95, 바닥 -3.26 | 화장실: 계단참 정면 벽 뒤, x -1.69~.71, z -11.05~-9.62(오른쪽은 방 B벽 뒤로 들어간다)
import * as T from 'three';
import { hex } from './core.js';
import { frame } from './campus.js';
import { art } from './daemyeong.js';
import { ART } from './pubart.js';
export const X0 = -.3, X1 = 9.3, ZB = -9.6, ZD = -.4, CE = 2.42, SX0 = -2.4, SX1 = -.95, SY = -3.26, SZ0 = -2.6, SZ1 = -7.1; // 계단은 z -2.6(아래)→-7.1(위)
export const WC = { x0: -3.95, z0: -9.5, z1: -7.1, d: [-8.35, -7.55], h: 2.0, t: .12, X: [-1.24, -.44], o: [-8.79, -7.1] }; // 화장실: pubwc.js 안에서 쓰는 자체 좌표(바깥벽, 문 z 범위, 문 높이, 칸막이벽 두께). X 는 방 좌표로 본 문 x 범위, o 는 돌려 놓는 자리: 방 x = o0 - z, 방 z = o1 + x
export const DOOR = [-8.05, -7.15, 2.02]; // A벽 유리문: z 범위, 높이
export const WIN = [[2.45, 4.9], [6.4, 8.85]], WY = [.72, 2.0]; // D벽 창 두 개: x 범위, 높이 범위
// 재질 번호(m)
export const M = { plain: 0, plaster: 1, tile: 2, table: 3, ceil: 4, art: 5, dash: 6, leather: 7, metal: 8, bottle: 9, wood: 10, glow: 11, glass: 12, foil: 13, plaid: 14 };
export const R = frame(0, 0, 1, 0, 0);
export const boxes = [];  // 충돌·그림자: [x0,y0,z0,x1,y1,z1, 그림자만(1)/충돌만(2)/둘 다(0)]
export const lights = []; // {p:[x,y,z], c:[r,g,b](세기 포함), s:0 전구 | [안쪽cos,바깥cos] 아래로 비추는 매입등, w:1 이면 반짝임 계산에서 뺀다}
export const sol = (x, y, z, w, h, d, k = 0) => boxes.push([x, y, z, x + w, y + h, z + d, k]);
export const lamp = (x, y, z, c, s = 0, w = 0) => lights.push({ p: [x, y, z], c, s, w });
const C = c => typeof c === 'string' ? hex(c) : c;
// 면: 방향이 이름에 있다. zp=+z를 보는 면, xm=-x를 보는 면, yp=윗면, ym=아랫면
export const zp = (x0, x1, y0, y1, z, c, m = 0, o = {}) => R.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], C(c), { m, ...o });
export const zm = (x0, x1, y0, y1, z, c, m = 0, o = {}) => R.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], C(c), { m, ...o });
export const xp = (z0, z1, y0, y1, x, c, m = 0, o = {}) => R.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], C(c), { m, ...o });
export const xm = (z0, z1, y0, y1, x, c, m = 0, o = {}) => R.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], C(c), { m, ...o });
export const yp = (x0, x1, z0, z1, y, c, m = 0, o = {}) => R.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], C(c), { m, ...o });
export const ym = (x0, x1, z0, z1, y, c, m = 0, o = {}) => R.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], C(c), { m, ...o });
export const box = (x, y, z, w, h, d, c, m = 0, e = 0) => { zp(x, x + w, y, y + h, z + d, c, m, { e }); zm(x, x + w, y, y + h, z, c, m, { e }); xp(z, z + d, y, y + h, x + w, c, m, { e }); xm(z, z + d, y, y + h, x, c, m, { e }); yp(x, x + w, z, z + d, y + h, c, m, { e }); ym(x, x + w, z, z + d, y, c, m, { e }); };
// 임의 지오메트리(원점 기준으로 만든 뒤 옮긴다). 회전은 미리 g.rotateY() 등으로
export const geo = (g, x, y, z, c, m = 0, e = 0, s) => R.geo(g, c, { t: [x, y, z], s, all: 1, m, e, sm: 0 });
// 모서리가 둥근 상자(가운데 원점). r 둥글기, n 분할 1~3
export function rbox(w, h, d, r, n = 2) { r = Math.min(r, w / 2, h / 2, d / 2); const k = 2 * n + 1, g = new T.BoxGeometry(w, h, d, k, k, k), p = g.attributes.position, q = g.attributes.normal, H = [w / 2 - r, h / 2 - r, d / 2 - r], F = [w, h, d]; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], u = v.map((a, j) => { const t = Math.round((a / F[j] + .5) * k); return t <= n ? -H[j] - r * Math.tan((n - t) / n * Math.PI / 4) : H[j] + r * Math.tan((t - n - 1) / n * Math.PI / 4); }), c = u.map((a, j) => Math.max(-H[j], Math.min(H[j], a))), o = u.map((a, j) => a - c[j]), L = Math.hypot(...o) || 1; p.setXYZ(i, ...c.map((a, j) => a + o[j] / L * r)); q.setXYZ(i, ...o.map(a => a / L)); } return g; }
export const soft = (x, y, z, w, h, d, r, c, m = 0, n = 2) => geo(rbox(w, h, d, r, n), x + w / 2, y + h / 2, z + d / 2, c, m); // 최소 모서리 기준
export const cyl = (x, y, z, r, h, c, m = 0, r1 = r, n = 14, e = 0) => geo(new T.CylinderGeometry(r1, r, h, n), x, y + h / 2, z, c, m, e);
export const ball = (x, y, z, r, c, m = 0, e = 0, s, n = 14) => geo(new T.SphereGeometry(r, n, Math.round(n * .7)), x, y, z, c, m, e, s);
export const lathe = (x, y, z, pts, c, m = 0, n = 12, e = 0) => geo(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n), x, y, z, c, m, e); // pts [[반지름, 높이]...] 아래→위
export function tube(a, b, r, c, m = 0, n = 6, e = 0) { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), g = new T.CylinderGeometry(r, r, L, n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); geo(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, c, m, e); }
// 그림 한 장. side: 'zp','zm','xp','xm','yp','ym'. u0 = 벽을 따라가는 축의 최소값(zp/zm 은 x, xp/xm 은 z), at = 벽 위치. name 은 ART 이름, i 는 변형 번호(live 0~7, frame 0~5)
const F = { zp, zm, xp, xm }, cache = new Map();
export const pic = (name, w, h, i = 0) => { const k = name + i + (w > .3 ? 1 : 0); if (!cache.has(k)) cache.set(k, art(w, h, (c, q) => ART[name](c, q, i))); return cache.get(k); };
export function poster(side, u0, y, w, h, at, name, i = 0, o = {}) { const s = side[1] === 'p' ? 1 : -1; if (o.fr) { const f = .028, D = .022, b = (a, y_, W, H) => side[0] === 'z' ? box(a, y_, s > 0 ? at : at - D, W, H, D, o.fr, M.wood) : box(s > 0 ? at : at - D, y_, a, D, H, W, o.fr, M.wood); b(u0 - f, y - f, w + 2 * f, f); b(u0 - f, y + h, w + 2 * f, f); b(u0 - f, y, f, h); b(u0 + w, y, f, h); } F[side](u0, u0 + w, y, y + h, at + s * (o.fr ? .008 : .004 + .002 * (i % 3)), '#ffffff', M.art, { art: pic(name, w, h, i), e: o.e || 0 }); }
export const clearKit = () => { cache.clear(); };
