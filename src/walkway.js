// 사람이 걷는 길: 찻길에서는 보도(없으면 길가)로만 걷고, 모퉁이에서는 같은 쪽 보도로 돌고, 건너는 것은 횡단보도에서만 한다
import { D, H, M, roads, nodes, at, blocked, crossings, fillPoly } from './world.js';
import { clamp } from './core.js';
import { fix } from './paint.js';
const o = {}, hyp = Math.hypot, PI2 = Math.PI * 2, wrap = a => ((a % PI2) + PI2) % PI2;
const FREE = /^대명/; // 걷는 사람이 차지하는 거리: 길 전체로 다닌다
const carRoad = e => !e.tun && (e.maj > 0 || ['residential', 'service', 'living_street', 'unclassified'].includes(e.k) && e.w >= 4.4 && !FREE.test(e.name || ''));
let W, Hh, rd, wk, G0;
const onRoad = (x, z) => { const i = x - M.x0 | 0, j = z - M.z0 | 0; return i < 0 || j < 0 || i >= W || j >= Hh ? 0 : rd[j * W + i]; };
const paved = (x, z) => { const i = (x - G0.x) * 2 | 0, j = (z - G0.z) * 2 | 0; return i < 0 || j < 0 || i >= G0.w || j >= G0.h ? 0 : wk[j * G0.w + i]; };
const CW = []; // [x, z, 길 방향 dx, dz, 길 폭]
const onCross = (x, z) => CW.some(c => { const a = x - c[0], b = z - c[1]; return Math.abs(a * c[2] + b * c[3]) < 2.8 && Math.abs(-a * c[3] + b * c[2]) < c[4] / 2 + 1.6; });
function paint() { // 바닥 그림(성균관대)에서 걷는 바닥을 읽는다: 1 보도, 2 찻길, 3 잔디·운동장
  G0 = { x: -760, z: -640, w: 1120, h: 960 }; wk = new Uint8Array(G0.w * G0.h); const K = { 11: 1, 12: 1, 13: 1, 14: 1, 16: 1, 17: 1, 15: 2, 2: 2, 9: 3, 10: 3, 19: 3, 20: 3 }, put = (p, v) => fillPoly(p, G0.w, G0.h, G0.x, G0.z, .5, k => { wk[k] = v; });
  for (const [t, w, p] of fix.pads || []) if (t === 2) for (let i = 2; i < p.length; i += 2) { const a = p[i] - p[i - 2], b = p[i + 1] - p[i - 1], l = hyp(a, b) || 1, nx = -b / l * w / 2, nz = a / l * w / 2; put([p[i - 2] + nx, p[i - 1] + nz, p[i] + nx, p[i + 1] + nz, p[i] - nx, p[i + 1] - nz, p[i - 2] - nx, p[i - 1] - nz], 1); }
  for (const s of fix.sheet || []) if (K[s[0]]) put(s[1], K[s[0]]); }
// 한쪽 옆(sd)에서 걸을 수 있는 폭: 길 가장자리에서 바깥으로 [lo, hi]. 보도가 없으면 길가(안쪽), 그것도 안 되면 null
function side(e, sd) { const hw = e.w / 2, S = [], m = Math.min(8, e.L * .25); for (let s = m; s <= e.L - m + .01; s += 3) { at(e, s, o); S.push([o.x, o.z, -o.dz * sd, o.dx * sd]); } if (!S.length) { at(e, e.L / 2, o); S.push([o.x, o.z, -o.dz * sd, o.dx * sd]); }
  const rate = d => { let n = 0; for (const [x, z, a, b] of S) { const X = x + a * (hw + d), Z = z + b * (hw + d), k = paved(X, Z); if (blocked(X, Z) || onRoad(X, Z) || k > 1 || !e.maj && k !== 1) continue; const h0 = H(x + a * (hw - .4), z + b * (hw - .4)); if (Math.abs(H(X, Z) - h0) > .3 + d * .18) continue; n++; } return n / S.length; };
  let lo = null, hi = null; for (let d = e.maj ? .9 : .5; d < 3.4; d += .3) { if (rate(d) >= .7) { lo ??= d; hi = d; } else if (lo !== null) break; } if (lo !== null) return { lo, hi: Math.min(hi, lo + 1.9), walk: true };
  if (e.k === 'busway') return null; let bad = 0; for (const [x, z, a, b] of S) { const X = x + a * (hw + .5), Z = z + b * (hw + .5); if (e.maj && onRoad(X, Z) || blocked(x + a * (hw - .5), z + b * (hw - .5))) bad++; } return bad > S.length * .4 ? null : { lo: e.w > 5 ? -.75 : -.6, hi: -.3, walk: false }; } // 옆이 바로 다른 찻길(중앙분리대 쪽)이면 못 걷는다
const mid = q => (q.lo + q.hi) / 2;
export const latOf = (e, sd, r) => { const q = e.sd[sd] || { lo: -.7, hi: -.4 }; return sd * (e.w / 2 + q.lo + r() * (q.hi - q.lo)); };
export function buildWalk() {
  W = Math.ceil(M.x1 - M.x0); Hh = Math.ceil(M.z1 - M.z0); rd = new Uint8Array(W * Hh); paint();
  for (const e of roads) { e.car = carRoad(e) ? 1 : 0; e.cw = []; if (!e.car) continue; const h = e.w / 2 - .5; for (let s = 0; s <= e.L; s += .6) { at(e, s, o); for (let l = -h; l <= h; l += .6) { const i = o.x - o.dz * l - M.x0 | 0, j = o.z + o.dx * l - M.z0 | 0; if (i >= 0 && j >= 0 && i < W && j < Hh) rd[j * W + i] = 1; } } }
  // 횡단보도: 큰길은 world.js 가 그린 것, 교내는 바닥 그림의 것(sk.cw)
  const near = (x, z, R) => { let b = null, bd = R; for (const e of roads) { if (!e.car) continue; for (let i = 3; i < e.p.length; i += 3) { const ax = e.p[i - 3], az = e.p[i - 2], a = e.p[i] - ax, c = e.p[i + 1] - az, t = clamp(((x - ax) * a + (z - az) * c) / (a * a + c * c || 1), 0, 1), d = hyp(ax + a * t - x, az + c * t - z); if (d < bd) { bd = d; b = [e, e.p[i - 1] + (e.p[i + 2] - e.p[i - 1]) * t]; } } } return b; };
  for (const [x, z, R] of [...crossings.map(c => [c.x, c.z, 2]), ...(fix.sk?.cw || []).map(c => [c[0], c[1], 4.5])]) { const b = near(x, z, R); if (!b) continue; const [e, s] = b; at(e, s, o); CW.push([o.x, o.z, o.dx, o.dz, e.w]); e.cw.push({ s }); }
  for (const e of roads) { e.nw = 0; if (e.car) { e.sd = { 1: side(e, 1), [-1]: side(e, -1) }; if (!e.sd[1] && !e.sd[-1]) e.nw = 1; continue; }
    // 걷는 길이 찻길과 겹치는 토막: 횡단보도가 아니면 거기서 멈춰 보도로 옮긴다
    if (e.tun) continue; const n = Math.max(2, Math.ceil(e.L / .8)), B = []; for (let i = 0; i <= n; i++) { at(e, e.L * i / n, o); B.push(onRoad(o.x, o.z) && !onCross(o.x, o.z) ? 1 : 0); } let a = 0, b = 0, m = 0; while (a <= n && B[a]) a++; while (b <= n - a && B[n - b]) b++; for (let i = a; i <= n - b; i++) m += B[i]; const u = e.L / n; e.t0 = a * u; e.t1 = b * u; if (a > n || e.L - e.t0 - e.t1 < 1.2 || m * u > 3) e.nw = 1; }
  // 갈림길: 찻길을 각도 순서로 놓고, 이웃한 두 찻길 사이(한 모퉁이)에서만 옮겨 다닌다
  for (const n of nodes.values()) { n.C = []; n.F = []; for (const e of new Set(n.e)) for (const q of [0, 1]) { if ((q ? e.b : e.a) !== n.id || e.tun) continue; at(e, q ? Math.max(0, e.L - 5) : Math.min(e.L, 5), o); const an = Math.atan2(o.z - n.z, o.x - n.x); if (e.car) { n.C.push({ e, q, an }); (e.tr ||= [[0, 0], [0, 0]]); } else if (!e.nw) n.F.push({ e, q, an }); }
    n.x0 = onCross(n.x, n.z); const C = n.C; if (!C.length) continue; C.sort((a, b) => a.an - b.an); const N = C.length;
    for (let i = 0; i < N; i++) { const u = C[i], v = C[(i + 1) % N], su = u.q ? -1 : 1, sv = v.q ? 1 : -1, f = N === 1 ? PI2 : wrap(v.an - u.an), a = u.e.w / 2 + (u.e.sd[su] ? mid(u.e.sd[su]) : 1), b = v.e.w / 2 + (v.e.sd[sv] ? mid(v.e.sd[sv]) : 1); if (f > .2 && f < 2.95) { const s = Math.sin(f), c = Math.cos(f); u.e.tr[u.q][su > 0 ? 1 : 0] = clamp((b + a * c) / s, 0, Math.min(24, u.e.L * .46)); v.e.tr[v.q][sv > 0 ? 1 : 0] = clamp((a + b * c) / s, 0, Math.min(24, v.e.L * .46)); }
      for (const g of n.F) { const w = N === 1 ? 1 : wrap(g.an - u.an); if (N === 1 || w < f) g.k = i; } } }
}
export const trim = (e, q, sd) => e.car ? e.tr[q][sd > 0 ? 1 : 0] : q ? e.t1 : e.t0; // 그 끝에서 이만큼 못 미쳐 길을 옮긴다
// 끝에 다다른 사람이 고를 다음 길: [길, 끝, 옆(찻길이면 ±1)]
export function nextWay(e, q, sd, r) { const n = nodes.get(q ? e.b : e.a), L = [], C = n.C, N = C.length;
  if (!N) { for (const f of n.F) if (f.e !== e) L.push([f.e, f.q, 0]); return L.length && r() < .95 ? L[r() * L.length | 0] : null; }
  let k = -1; if (e.car) { const i = C.findIndex(c => c.e === e && c.q === q); k = (sd > 0) === (q === 0) ? i : (i + N - 1) % N; } else { const g = n.F.find(f => f.e === e && f.q === q); k = g ? g.k ?? 0 : 0; if (n.x0) { for (const f of n.F) if (f.e !== e) L.push([f.e, f.q, 0]); if (L.length) return L[r() * L.length | 0]; } }
  const u = C[k], v = C[(k + 1) % N], su = u.q ? -1 : 1, sv = v.q ? 1 : -1; for (const [c, s] of [[u, su], [v, sv]]) if (c.e.sd[s] && !(c.e === e && s === sd)) { L.push([c.e, c.q, s]); if (c.e.sd[s].walk) L.push([c.e, c.q, s]); } for (const f of n.F) if (f.k === k && f.e !== e) L.push([f.e, f.q, 0]);
  return L.length ? L[r() * L.length | 0] : null; }
