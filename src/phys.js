// 충돌: 화면에 보이는 모형의 삼각형을 그대로 쓴다. 윗면에는 올라서고 옆면에는 부딪힌다
// 건물은 실제 외곽선, 나무·기둥은 원통, 차는 상자, 사람은 원
import { D, H, M, mask, MW } from './world.js';
import { GAR, garAt, garDeep, camBox } from './garhole.js'; import { CEL, celPart } from './cell.js';
import { list as cars, guests, own, parkedOf, signals } from './traffic.js';
const C = 4, K = (i, j) => i * 65536 + j, tiles = new Map(), cyls = new Map(), segs = new Map(), under = new Map() /* 지하주차장 안쪽 모형: 그 안에서는 이것만 본다 */, NONE = new Map();
const garB = (x, z) => -(x - GAR.x) * GAR.rz + (z - GAR.z) * GAR.rx;
const cellMask = (x, z) => { const i = x - M.x0 | 0, j = z - M.z0 | 0; return i < 0 || j < 0 || i >= MW ? 0 : mask[j * MW + i] || 0; };
const push = (map, k, v) => { const a = map.get(k); if (a) a.push(v); else map.set(k, [v]); };
export const phys = { n: 0, ms: 0, contact: 0, hit: 0, skip: null /* 카메라가 지나쳐 볼 차 */, solo: false /* 몰고 있는 차가 부딪힐 것: 다른 차와 나무는 빼고 모은다 */, bars: [] /* 오르내리는 셔터 {x0,z0,x1,z1,y 아래 끝 높이} */ };
// (땅에서 높이 뜬 국제관 남쪽 계단은 예외로 전부 넣는다)
// 경영관 회랑 양 끝 계단실(campus5 colonnade)
const tower = (x, z) => { if (x < -464 || x > -400 || z > -380 || z < -424) return false; const a = (x + 448.4) * .858 - (z + 387.7) * .5135, b = (x + 448.4) * .5135 + (z + 387.7) * .858; return b > -8.9 && b < -.6 && (a > -7.6 && a < -.8 || a > 42.8 && a < 49.7); };
// 절벽 끝의 난간·갓돌은 1.6m 안의 윗땅을 기준으로 잰다
const rim = (x, z, y, h) => y > h + 14 || !H.patch ? h : Math.max(h, H(x + 1.6, z), H(x - 1.6, z), H(x, z + 1.6), H(x, z - 1.6));
// 모형 하나를 충돌 자료로 옮긴다. 땅에서 2.3m 안쪽만, 건물 속과 아주 작은 조각은 뺀다. own 이 있으면 나중에 뺄 수 있다
export function addSolid(mesh, own) {
  const g = mesh.geometry, p = g.attributes.position?.array, ix = g.index?.array, am = g.attributes.aM?.array; if (!p || !ix || mesh.userData.cut === 15) return; const t0 = performance.now(), loc = new Map(), loc2 = new Map(), loc3 = new Map() /* 잎·덤불·버팀목 */;
  const n = g.index.count; for (let q = 0; q < n; q += 3) { const a = ix[q] * 3, b = ix[q + 1] * 3, c = ix[q + 2] * 3, ay = p[a + 1], by = p[b + 1], cy = p[c + 1], y0 = Math.min(ay, by, cy), y1 = Math.max(ay, by, cy), ax = p[a], bx = p[b], cx = p[c], az = p[a + 2], bz = p[b + 2], cz = p[c + 2];
    const x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz); if (x1 - x0 < .05 && z1 - z0 < .05 && y1 - y0 < .12 || x1 - x0 + z1 - z0 < .004) continue;
    const gx = (ax + bx + cx) / 3, gz = (az + bz + cz) / 3, cp = am && am[ix[q] * 4 + 3] === 3 ? celPart(gx, gz) : 0; if (cp) { if (y0 > CEL.y0 + 1.85 && y1 < CEL.top + .1) continue; /* 천장·보: 높이는 celAt 이 막는다 */ phys.n++; for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) for (const m of cp === 1 ? [loc, loc2] : [loc2]) { const k = K(i, j); let l = m.get(k); if (!l) m.set(k, l = []); l.push(ax, ay, az, bx, by, bz, cx, cy, cz); } continue; } // 골목 지하실
    const h = H(gx, gz), gg = garAt(gx, gz, 0, .6) !== null && gx < 0, gs = gg && am && am[ix[q] * 4 + 3] === 3, gb = gg ? garB(gx, gz) : 0, gr = gs || gg && gb > -.55; if (gr ? y0 > 65 || y0 > 62.5 && y1 < 63 /* 지하 천장·보·배관: 높이는 garAt 이 막는다 */ : gx > -232 && gx < -221 && gz > -221.5 && gz < -203 ? y0 > 66 : tower(gx, gz) ? y0 > 86 : y0 > h + 2.3 && (x1 - x0 < 6 && z1 - z0 < 6 || y0 > Math.max(h, H(ax, az), H(bx, bz), H(cx, cz)) + 2.3) && y0 > rim(gx, gz, y0, h) + 2.3 || y1 < h - .3 && y1 < H(ax, az) - .3) continue;
    if (am && am[ix[q] * 4 + 2] === 11 && y0 > h + .7) continue; // 잎은 울타리처럼 땅에 붙은 것만
    if (!gs && cellMask(ax, az) === 1 && cellMask(bx, bz) === 1 && cellMask(cx, cz) === 1) continue;
    const soft = am && (am[ix[q] * 4 + 2] === 11 || am[ix[q] * 4 + 2] !== 4 && am[ix[q] * 4 + 3] === 2.25), i0 = Math.floor(x0 / C), i1 = Math.floor(x1 / C), j0 = Math.floor(z0 / C), j1 = Math.floor(z1 / C); if ((i1 - i0) * (j1 - j0) > 400) continue; phys.n++;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const m of [!gs || gb > -8 ? soft ? loc3 : loc : null, gr && gb < 4 && y0 < 62.9 ? loc2 : null]) { if (!m) continue; const k = K(i, j); let l = m.get(k); if (!l) m.set(k, l = []); l.push(ax, ay, az, bx, by, bz, cx, cy, cz); } }
  for (const [k, l] of loc) push(tiles, k, { own, t: Float32Array.from(l) }); for (const [k, l] of loc3) push(tiles, k, { own, soft: true, t: Float32Array.from(l) }); for (const [k, l] of loc2) push(under, k, { own, t: Float32Array.from(l) }); phys.ms += performance.now() - t0;
}
export function dropSolid(own) { for (const [k, l] of tiles) { const m = l.filter(q => q.own !== own); if (m.length !== l.length) m.length ? tiles.set(k, m) : tiles.delete(k); } }
export const addCyl = (x, z, r, h, tree = 0 /* 나무·덤불: 차는 그냥 지나간다 */) => push(cyls, K(Math.floor(x / C), Math.floor(z / C)), [x, z, r, H(x, z) - .3, H(x, z) + h, null, tree]);
export function initPhys(scene) {
  for (const s of signals) addCyl(s.x, s.z, .11, 6);
  scene.traverse(o => { if (o.userData.solid) addSolid(o); });
  for (const b of D.bld) { if (b[0] === 5) continue; const p = b[5], n = p.length; let s = 0; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; s += p[i] * p[j + 1] - p[j] * p[i + 1]; } if (Math.abs(s) < .4) continue; const top = b[3] + b[1];
    for (let i = 0; i < n; i += 2) { const j = (i + 2) % n, e = [p[i], p[i + 1], p[j], p[j + 1], b, b[2] - 3, top]; const i0 = Math.floor(Math.min(e[0], e[2]) / C), i1 = Math.floor(Math.max(e[0], e[2]) / C), j0 = Math.floor(Math.min(e[1], e[3]) / C), j1 = Math.floor(Math.max(e[1], e[3]) / C); for (let u = i0; u <= i1; u++) for (let v = j0; v <= j1; v++) push(segs, K(u, v), e); } }
  cliffs();
}
// 낭떠러지 턱: 캠퍼스 정밀 지형에서 반 걸음 사이에 1.1m(한 걸음 사이에 1.7m) 넘게 꺼지는 윗자리를 허리 높이로 막는다(뛰어넘을 수는 있다).
// 윗자리는 땅과 담 갓돌 가운데 높은 면. 계단·데크가 이어 주는 자리는 뺀다
function cliffs() { const Q = H.patch; if (!Q) return; const { x0, z0, s, w, h, g, fi, fd } = Q, N = 4, q = s / N, D8 = [[q, 0], [-q, 0], [0, q], [0, -q], [q, q], [-q, q], [q, -q], [-q, -q]], near = new Set(), done = new Set();
  for (let j = 1; j < h - 2; j++) for (let i = 1; i < w - 2; i++) { const k = j * w + i; let lo = 1e9, hi = -1e9; if (fi && fi[k]) { const o = (fi[k] - 1) * 25; for (let a = 0; a < 25; a++) { const v = fd[o + a]; if (v < lo) lo = v; if (v > hi) hi = v; } } else for (const a of [k, k + 1, k + w, k + w + 1]) { lo = Math.min(lo, g[a]); hi = Math.max(hi, g[a]); }
    if (hi - lo > 1.1) for (let b = -4; b <= N + 4; b++) for (let a = -4; a <= N + 4; a++) near.add((j * N + b) * 65536 + i * N + a); }
  for (const c of near) { const x = x0 + (c & 65535) * q, z = z0 + (c >> 16) * q; if (cellMask(x, z) === 1) continue; const g0 = H(x, z); let y = g0; for (const [u, v] of D8) y = Math.max(y, H(x + u * 3, z + v * 3), H(x + u * 6, z + v * 6)); if (y - g0 > .5) y = support(x, z, y, .3); else y = g0; const cap = y > g0 + .3;
    for (const [u, v] of D8) { if (!cap && (y - H(x + u, z + v) < .7 || H(x - u, z - v) - y > 1.1)) continue; const d = y - support(x + u, z + v, y, .42); if (!(d > 1.1 || d > .7 && y - support(x + u * 2, z + v * 2, y, .42) > 1.7) && (cap || y - H(x + u, z + v) < 1.1)) continue;
      for (const m of cap ? [1] : [1, 1.6, 2.2, 2.8]) if (support(x + u * m, z + v * m, y, .42) < y - .65 * m) { const X = x + u * (m - .6), Z = z + v * (m - .6), e = Math.round(X * 4) * 65536 + Math.round(Z * 4); if (!done.has(e)) { done.add(e); push(cyls, K(Math.floor(X / C), Math.floor(Z / C)), [X, Z, .12, y + .3, y + 1.2]); } break; } } } }
const inside = (p, x, z) => { let r = false; for (let i = 0, n = p.length, j = n - 2; i < n; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; };
// 발밑 높이: 지금 발 높이 + 올라설 수 있는 턱(step) 아래에서 가장 높은 윗면
export function support(x, z, y, step) {
  if (room.on) return roomSupport(x, z, y, step);
  let s = garAt(x, z, y) ?? H(x, z); const l = (garDeep(x, z, y) ? under : tiles).get(K(Math.floor(x / C), Math.floor(z / C))); if (!l) return s; const lim = y + step;
  for (const { t } of l) for (let i = 0; i < t.length; i += 9) { const ax = t[i] - x, bx = t[i + 3] - x, cx = t[i + 6] - x; if (ax > 0 && bx > 0 && cx > 0 || ax < 0 && bx < 0 && cx < 0) continue; const az = t[i + 2] - z, bz = t[i + 5] - z, cz = t[i + 8] - z; if (az > 0 && bz > 0 && cz > 0 || az < 0 && bz < 0 && cz < 0) continue;
    const u = bx * cz - cx * bz, v = cx * az - ax * cz, w = ax * bz - bx * az, a = u + v + w; if (Math.abs(a) < 1e-5 || !(u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0)) continue;
    const h = (t[i + 1] * u + t[i + 4] * v + t[i + 7] * w) / a; if (h <= s || h > lim) continue; const ex = bx - ax, ey = t[i + 4] - t[i + 1], ez = bz - az, fx = cx - ax, fy = t[i + 7] - t[i + 1], fz = cz - az, ny = ez * fx - ex * fz, nx = ey * fz - ez * fy, nz = ex * fy - ey * fx; if (Math.abs(ny) < .62 * Math.hypot(nx, ny, nz)) continue; s = h; }
  return s; }
// 이 근처에서 부딪힐 수 있는 것들을 한 번 모은다. 높이 띠 [lo, hi] 안에 걸리는 부분만
const S = [], O = []; let sn = 0, ex, ez;
// 실내(싸코스)에 있을 때는 도시 대신 방의 상자들과 바닥 함수만 쓴다. 상자: 방 좌표 [x0,y0,z0,x1,y1,z1,종류]
export const room = { on: false, o: null, r: null, n: null, y: 0, box: [], floor: null };
const lx = (x, z) => (x - room.o[0]) * room.r[0] + (z - room.o[1]) * room.r[1], lz = (x, z) => (x - room.o[0]) * room.n[0] + (z - room.o[1]) * room.n[1];
function roomGather(x, z, R, lo, hi) { sn = 0; O.length = 0; const a = lx(x, z), c = lz(x, z), { o, r, n } = room, P = (u, v) => [o[0] + r[0] * u + n[0] * v, o[1] + r[1] * u + n[1] * v]; lo -= room.y; hi -= room.y; for (const b of room.box) { if (b[6] === 1 || b[1] >= hi || b[4] <= lo || a < b[0] - R || a > b[3] + R || c < b[2] - R || c > b[5] + R) continue; const q = [P(b[0], b[2]), P(b[3], b[2]), P(b[3], b[5]), P(b[0], b[5])]; for (let i = 0; i < 4; i++) seg(...q[i], ...q[(i + 1) & 3]); } }
function roomSupport(x, z, y, step) { const a = lx(x, z), c = lz(x, z), Y = y - room.y; let s = room.floor(a, c); for (const b of room.box) if (b[6] !== 1 && b[4] > s && b[4] <= Y + step && a > b[0] && a < b[3] && c > b[2] && c < b[5]) s = b[4]; return room.y + s; }
function roomSweep(ax, ay, az, bx, by, bz, r) { const o = [lx(ax, az), ay - room.y, lz(ax, az)], e = [lx(bx, bz), by - room.y, lz(bx, bz)], d = [e[0] - o[0], e[1] - o[1], e[2] - o[2]], L = Math.hypot(...d); if (L < .02) return 1; let best = 1; for (const b of room.box) { if (b[6] === 1) continue; let t0 = 0, t1 = best, ins = true; for (let i = 0; i < 3; i++) { const lo = b[i] - r, hi = b[i + 3] + r; if (o[i] <= lo || o[i] >= hi) ins = false; if (Math.abs(d[i]) < 1e-8) { if (o[i] <= lo || o[i] >= hi) { t0 = 2; break; } continue; } const u = (lo - o[i]) / d[i], v = (hi - o[i]) / d[i]; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (!ins && t0 < t1) best = t0; }
  const n = Math.ceil(L / .15); for (let i = 1; i <= n; i++) { const t = i / n; if (t >= best) break; if (o[1] + d[1] * t < room.floor(o[0] + d[0] * t, o[2] + d[2] * t) + .15) { best = (i - 1) / n; break; } } return best < 1 ? Math.max(0, best - .03 / L) : 1; }
function seg(a, b, c, d) { const s = S[sn] || (S[sn] = [0, 0, 0, 0]); s[0] = a; s[1] = b; s[2] = c; s[3] = d; sn++; }
export function gather(x, z, R, lo, hi, ppl, pk) {
  if (room.on) return roomGather(x, z, R, lo, hi);
  sn = 0; O.length = 0; const x0 = x - R, x1 = x + R, z0 = z - R, z1 = z + R, dp = garDeep(x, z, lo), TL = dp ? under : tiles, SG = dp ? NONE : segs, CY = dp ? NONE : cyls;
  for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = K(i, j);
    for (const { t, soft } of TL.get(k) || []) for (let q = soft && phys.solo ? 1e9 : 0; q < t.length; q += 9) { const ax = t[q], ay = t[q + 1], az = t[q + 2], bx = t[q + 3], by = t[q + 4], bz = t[q + 5], cx = t[q + 6], cy = t[q + 7], cz = t[q + 8];
      if (ax < x0 && bx < x0 && cx < x0 || ax > x1 && bx > x1 && cx > x1 || az < z0 && bz < z0 && cz < z0 || az > z1 && bz > z1 && cz > z1 || ay <= lo && by <= lo && cy <= lo || ay >= hi && by >= hi && cy >= hi) continue;
      const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay), ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az), nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ny) > .72 * Math.hypot(nx, ny, nz)) continue;
      // 띠로 자른 뒤 위에서 본 가장 긴 선분으로 줄인다
      const P = clip(ax, ay, az, bx, by, bz, cx, cy, cz, lo, hi); let bd = -1, u = 0, v = 0; for (let a = 0; a < P; a++) for (let b = a + 1; b < P; b++) { const d = (Px[a] - Px[b]) ** 2 + (Pz[a] - Pz[b]) ** 2; if (d > bd) { bd = d; u = a; v = b; } } if (bd >= 0) seg(Px[u], Pz[u], Px[v], Pz[v]); }
    for (const e of SG.get(k) || []) if (e[6] > lo && e[5] < hi) seg(e[0], e[1], e[2], e[3]);
    for (const c of CY.get(k) || []) if (!(c[6] && phys.solo) && c[4] > lo && c[3] < hi) O.push(c); }
  // 지하로 내려가는 구멍 등 모형만으로 막히지 않는 자리(1m 격자)
  for (let i = Math.floor(x0 - M.x0); i <= x1 - M.x0; i++) for (let j = Math.floor(z0 - M.z0); j <= z1 - M.z0; j++) if (mask[j * MW + i] === 3) O.push([i + .5 + M.x0, j + .5 + M.z0, .5, 0, 0]);
  const car = (cx, cz, hx, hz, half, w, fy) => { if (Math.abs(cx - x) > half + R + 1 || Math.abs(cz - z) > half + R + 1) return; const y = fy ?? H(cx, cz); if (y > hi || y + 1.5 < lo) return; const a = half, P = [[a, w], [a, -w], [-a, -w], [-a, w]].map(([f, s]) => [cx + hx * f - hz * s, cz + hz * f + hx * s]); for (let i = 0; i < 4; i++) seg(P[i][0], P[i][1], P[(i + 1) & 3][0], P[(i + 1) & 3][1]); };
  if (!phys.solo) for (const L of [cars, guests, own]) for (const c of L) if (c.hx !== undefined && Math.abs(c.x - x) < 14 && Math.abs(c.z - z) < 14) car(c.x - c.hx * c.half * .67, c.z - c.hz * c.half * .67, c.hx, c.hz, c.half, c.half > 3.5 ? 1.22 : c.half < 1.4 ? .35 : .88, c.fy);
  if (!phys.solo) for (const c of parkedOf(x, z)) car(c.x, c.z, c.dx, c.dz, c.half, c.half < 1.4 ? .35 : .88, c.fy);
  for (const b of phys.bars) if (b.y < lo + .85 && lo < 62.5 && Math.max(b.x0, b.x1) > x0 && Math.min(b.x0, b.x1) < x1 && Math.max(b.z0, b.z1) > z0 && Math.min(b.z0, b.z1) < z1) seg(b.x0, b.z0, b.x1, b.z1);
  if (pk) car(pk.x, pk.z, Math.sin(pk.yaw), Math.cos(pk.yaw), .85, .16);
  if (ppl) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of ppl.get((Math.floor(x / 8) + i) * 4096 + Math.floor(z / 8) + j) || []) if (!(p.f && (p.f.st === 'down' || p.f.st === 'fall' || p.f.st === 'dead' || p.f.st === 'toss')) && !(lo > H(p.x, p.z) + 1.7) && Math.abs(p.x - x) < R + .3 && Math.abs(p.z - z) < R + .3) O.push([p.x, p.z, .2, 0, 0, p]);
}
const Px = new Float64Array(12), Pz = new Float64Array(12), Qx = new Float64Array(12), Qy = new Float64Array(12), Qz = new Float64Array(12);
function clip(ax, ay, az, bx, by, bz, cx, cy, cz, lo, hi) { let n = 0; const X = [ax, bx, cx], Y = [ay, by, cy], Z = [az, bz, cz]; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, a = Y[i] - lo, b = Y[j] - lo; if (a >= 0) { Qx[n] = X[i]; Qy[n] = Y[i]; Qz[n++] = Z[i]; } if (a > 0 && b < 0 || a < 0 && b > 0) { const t = a / (a - b); Qx[n] = X[i] + (X[j] - X[i]) * t; Qy[n] = lo; Qz[n++] = Z[i] + (Z[j] - Z[i]) * t; } }
  let m = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = hi - Qy[i], b = hi - Qy[j]; if (a >= 0) { Px[m] = Qx[i]; Pz[m++] = Qz[i]; } if (a > 0 && b < 0 || a < 0 && b > 0) { const t = a / (a - b); Px[m] = Qx[i] + (Qx[j] - Qx[i]) * t; Pz[m++] = Qz[i] + (Qz[j] - Qz[i]) * t; } } return m; }
// 원(x, z, r)이 가장 깊이 파고든 것에서 빠져나오는 벡터 → ex, ez. 닿지 않으면 0
export function deepest(x, z, r) {
  let best = 0; ex = ez = 0; deepest.p = null;
  for (let i = 0; i < sn; i++) { const s = S[i], dx = s[2] - s[0], dz = s[3] - s[1], l = dx * dx + dz * dz; let t = l ? ((x - s[0]) * dx + (z - s[1]) * dz) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = x - s[0] - dx * t, b = z - s[1] - dz * t, d = Math.hypot(a, b), k = r - d; if (k > best) { best = k; if (d > 1e-4) { ex = a / d * k; ez = b / d * k; } else { const q = Math.sqrt(l) || 1; ex = -dz / q * k; ez = dx / q * k; } } }
  for (const c of O) { const a = x - c[0], b = z - c[1], d = Math.hypot(a, b) || 1e-3, k = r + c[2] - d; if (k > best) { best = k; ex = a / d * k; ez = b / d * k; deepest.p = c[5] || null; } }
  return best; }
export const exz = () => [ex, ez];
// 건물 속에 들어가 있으면(자동 주행이 건물 밑을 지난 뒤 등) 가장 가까운 바깥으로
export function escape(x, z, y = 1e9) {
  if (room.on || garDeep(x, z, y)) return null;
  if (cellMask(x, z) !== 1) return null; for (const b of D.bld) { const p = b[5]; if (b[0] === 5 || Math.abs(p[0] - x) > 90 || Math.abs(p[1] - z) > 90 || !inside(p, x, z)) continue; let bd = 1e9, o = null; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / l)), a = p[i] + dx * t - x, c = p[i + 1] + dz * t - z, d = Math.hypot(a, c) || 1e-3; if (d < bd) { bd = d; o = [x + a / d * (d + .45), z + c / d * (d + .45)]; } } return o; } return null; }
// 카메라가 지나갈 길을 훑는다: a→b 를 굵기 r 로 밀었을 때 막히기 전까지의 비율(0~1). 가는 기둥·난간·사람·잎은 무시한다
const OF = [[0, 0], [1, .35], [-.35, 1], [-1, -.35], [.35, -1]];
export function sweep(ax, ay, az, bx, by, bz, r) {
  if (room.on) return roomSweep(ax, ay, az, bx, by, bz, r);
  const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < .02) return 1; const h = Math.hypot(dx, dz) || 1e-6, rx = dz / h, rz = -dx / h, ux = -dy * dx / (h * L), uy = h / L, uz = -dy * dz / (h * L); let best = 1;
  const x0 = Math.min(ax, bx) - r, x1 = Math.max(ax, bx) + r, y0 = Math.min(ay, by) - r, y1 = Math.max(ay, by) + r, z0 = Math.min(az, bz) - r, z1 = Math.max(az, bz) + r, thin = [1, 1, 1, 1, 1], R = OF.map(([a, b]) => [ax + (rx * a + ux * b) * r, ay + uy * b * r, az + (rz * a + uz * b) * r]), dp = garDeep(ax, az, ay), TL = dp ? under : tiles, CY = dp ? NONE : cyls, out = !dp && cellMask(ax, az) !== 1;
  for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = K(i, j);
    for (const { t, soft } of TL.get(k) || []) for (let q = soft && phys.skip ? 1e9 : 0; q < t.length; q += 9) { const Ax = t[q], Bx = t[q + 3], Cx = t[q + 6]; if (Ax < x0 && Bx < x0 && Cx < x0 || Ax > x1 && Bx > x1 && Cx > x1) continue; const Az = t[q + 2], Bz = t[q + 5], Cz = t[q + 8]; if (Az < z0 && Bz < z0 && Cz < z0 || Az > z1 && Bz > z1 && Cz > z1) continue; const Ay = t[q + 1], By = t[q + 4], Cy = t[q + 7]; if (Ay < y0 && By < y0 && Cy < y0 || Ay > y1 && By > y1 && Cy > y1) continue;
      const ex = Bx - Ax, ey = By - Ay, ez = Bz - Az, fx = Cx - Ax, fy = Cy - Ay, fz = Cz - Az, nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx, den = nx * dx + ny * dy + nz * dz; if (Math.abs(den) < 1e-7) continue;
      const slim = Math.hypot(nx, ny, nz) < .25 * Math.max(Math.hypot(ex, ey, ez), Math.hypot(fx, fy, fz), Math.hypot(ex - fx, ey - fy, ez - fz));
      for (let n = 0; n < 5; n++) { const o = R[n], sx = o[0] - Ax, sy = o[1] - Ay, sz = o[2] - Az, T = -(nx * sx + ny * sy + nz * sz) / den; if (T < 0 || T > 1 || T >= (slim ? thin[n] : best)) continue;
        const cx = dy * sz - dz * sy, cy = dz * sx - dx * sz, cz = dx * sy - dy * sx, u = (fx * cx + fy * cy + fz * cz) / den, v = -(ex * cx + ey * cy + ez * cz) / den; if (u < 0 || v < 0 || u + v > 1) continue; if (slim) thin[n] = T; else best = T; } }
    if (out) for (const e of segs.get(k) || []) for (const o of R) { const ex = e[2] - e[0], ez = e[3] - e[1], d = dx * ez - dz * ex; if (Math.abs(d) < 1e-9) continue; const px = e[0] - o[0], pz = e[1] - o[2], T = (px * ez - pz * ex) / d, w = (px * dz - pz * dx) / d; if (T < 0 || T >= best || w < 0 || w > 1) continue; const y = o[1] + dy * T; if (y > e[5] && y < e[6]) best = T; }
    for (const c of CY.get(k) || []) { if (c[2] < .13 || c[6] && phys.skip /* 차를 따라가는 카메라는 지나온 나무에 걸리지 않는다 */) continue; const q = c[2] + .1, px = ax - c[0], pz = az - c[1], A = dx * dx + dz * dz, B = px * dx + pz * dz, G = px * px + pz * pz - q * q, D2 = B * B - A * G; if (G <= 0 || D2 < 0 || A < 1e-9) continue; const T = (-B - Math.sqrt(D2)) / A; if (T < 0 || T >= best) continue; const y = ay + dy * T; if (y > c[3] && y < c[4]) best = T; } }
  if (thin.filter(t => t < 1).length > 3) best = Math.min(best, ...thin);
  const car = (cx, cz, hx, hz, half, w, top, fy) => { if (Math.abs(cx - ax) > half + L + 1 || Math.abs(cz - az) > half + L + 1) return; const g = fy ?? H(cx, cz), a = [[(ax - cx) * hx + (az - cz) * hz, dx * hx + dz * hz, half + .1], [(az - cz) * hx - (ax - cx) * hz, dz * hx - dx * hz, w + .1], [ay - g - top / 2, dy, top / 2 + .1]]; let t0 = 0, t1 = 1, ins = true; for (const [p, d, e] of a) { if (Math.abs(p) > e) ins = false; if (Math.abs(d) < 1e-7) { if (Math.abs(p) > e) return; continue; } const u = (-e - p) / d, v = (e - p) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (!ins && t0 < t1 && t0 < best) best = t0; };
  for (const V of [cars, guests, own]) for (const c of V) if (c !== phys.skip && c.hx !== undefined && c.half > 1.4 && Math.abs(c.x - ax) < 18 && Math.abs(c.z - az) < 18) car(c.x - c.hx * c.half * .67, c.z - c.hz * c.half * .67, c.hx, c.hz, c.half, c.half > 3.5 ? 1.22 : .88, c.half > 3.5 ? 3.1 : 1.5, c.fy);
  for (const c of parkedOf(ax, az)) if (c.half > 1.4) car(c.x, c.z, c.dx, c.dz, c.half, .88, 1.5, c.fy);
  for (const b of camBox) car(...b); for (const b of phys.bars) { if (b.y > 90) continue; const ex = b.x1 - b.x0, ez = b.z1 - b.z0, d = dx * ez - dz * ex; if (Math.abs(d) < 1e-9) continue; const px = b.x0 - ax, pz = b.z0 - az, T = (px * ez - pz * ex) / d, w = (px * dz - pz * dx) / d; if (T > 0 && T < best && w > 0 && w < 1 && ay + dy * T > b.y && ay + dy * T < b.y + 2.3) best = T; }
  const n = Math.ceil(L / .25); for (let i = 1; i <= n; i++) { const T = i / n; if (T >= best) break; const x = ax + dx * T, y = ay + dy * T, z = az + dz * T; if (y < (garAt(x, z, y) ?? H(x, z)) + .22) { best = (i - 1) / n; break; } }
  return best < 1 ? Math.max(0, best - .12 / L) : 1; }
export const trunks = (x, z, R) => [...cyls.values()].flat().filter(c => c[2] >= .13 && c[2] < .4 && Math.hypot(c[0] - x, c[1] - z) < R); // 시험용
