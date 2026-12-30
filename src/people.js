// 보행자: 한 메시를 인스턴스별 옷·소품·체형·걸음으로 변주 (사람마다 다른 옷)
import * as T from 'three';
import { heroBody } from './hero.js';
import { mat, reg, rng, hex, clamp } from './core.js';
import { LOW } from './core.js';
import { F, body, VS, FS } from './body.js';
import { hero, npc, quit, POSE, packQ } from './fight.js';
import { H, D, roads, at, blocked } from './world.js';
import { buildWalk, latOf, nextWay, trim } from './walkway.js';
import { canCross } from './traffic.js';
const J = ['#08080a', '#0b0b0d', '#0a0a0c', '#0d0e12', '#101014', '#17181b', '#26282c', '#44474c', '#707378', '#a3a5a8', '#d9d6cf', '#e8e4da', '#efe9dc', '#0d1a33', '#12233f', '#1c2f52', '#2e3a22', '#434a2c', '#5a5a3a', '#6b4a2b', '#8a6339', '#b08a5a', '#c9ab7e', '#d8c4a4', '#5b0f14', '#8f1a1c', '#b7282a', '#b9522a', '#d08a2c', '#c9a0a8', '#dcb7bd', '#8fa5bf', '#5c7fa6', '#2d5c8f', '#8f86ad', '#54416e', '#274f45', '#3f7768', '#9db59a', '#4a1f2d'].map(hex);
const PT = ['#0a0a0c', '#0c0d10', '#131417', '#0f1626', '#1c2b47', '#2c4468', '#4d678a', '#7e93ab', '#35363a', '#66676a', '#8c8574', '#b9ac92', '#4b3d2b', '#2f3322', '#d2cdc2', '#3d2a22'].map(hex);
const AC = ['#c9c2b4', '#0d0d0f', '#8f1c1f', '#d9d4c8', '#1c2f52', '#c58a2b', '#4c5a34', '#7a7c80', '#d59aa5', '#2f6f73', '#5a2f63', '#b5482a', '#e6dfd0', '#3a2a20'].map(hex);
export const MAX = 460, ppl = [], hash = new Map(), extra = [] /* 경찰: 따로 움직이고 따로 그리지만 부딪히고 맞는다 */; let K, near = [], nt = 0, sumW = 0; const r = rng(1234), o = {};
const STR = 40, NEAR = LOW ? 15 : 24; export const wardrobe = new Set();
function dress(p) {
  const fem = r() < .5, kid = r() < .05, old = r() < .13, j = J[r() * J.length | 0], v = .85 + r() * .3, pat = r() < .26 ? 0 : r() < .35 ? 1 : r() < .45 ? 2 : r() < .3 ? 3 : r() < .5 ? 4 : r() < .3 ? 5 : r() < .5 ? 6 : 7;
  let fl = fem ? 1 << F.fem : 0; const on = (k, c) => { if (r() < c) fl |= 1 << F[k]; }; on('coat', fem ? .5 : .36); const hd = r(); if (hd < .24) fl |= 1 << F.beanie; else if (hd < .37) fl |= 1 << F.hood; else if (hd < .46) fl |= 1 << F.cap; if (fem && r() < .72) { fl |= 1 << F.long; } else { fl |= 1 << F.shorthair; if (fem && r() < .5) fl |= 1 << F.bun; } if (hd > .46) on('muff', fem ? .12 : .03);
  on('scarf', .36); on('pack', kid ? .7 : .24); on('tote', .26); on('mask', .14); const h = r(); if (h < .20) fl |= 1 << F.umb; else if (h < .36) fl |= 1 << F.phone; if (fem && !(fl & 1)) on('skirt', .3);
  p.fl = fl; p.J = [...j.map(q => clamp(q * v + (r() - .5) * .012, .006, .9)), (pat + .5) / 8]; const q = PT[r() * PT.length | 0]; p.P = [...q.map(c => clamp(c * (.8 + r() * .4), .005, .8)), r()]; const a = AC[r() * AC.length | 0]; p.K = [...a.map(c => clamp(c * (.8 + r() * .4), .005, .9)), 0]; p.F = [fl, r() * 100, old ? .99 : r(), r()];
  p.h = kid ? .68 + r() * .12 : (fem ? .915 : .975) + (r() - .5) * .10; p.w = .95 + r() * .22 + (pat < 4 ? .07 : 0); p.sp = kid ? 1.1 : old ? .8 : 1.1 + r() * .5; wardrobe.add([fl, ...p.J.map(c => c * 50 | 0), ...p.P.map(c => c * 50 | 0), ...p.K.map(c => c * 50 | 0)].join());
}
export function markPop() { // 실제 상가 밀도로 유동인구 가중치
  const SP = D.shops.map(s => D.bld[s[0]][5]);
  for (const e of roads) { e.pop = 0; at(e, e.L / 2, o); const R = e.L / 2 + 22; for (const q of SP) if (Math.abs(q[0] - o.x) < R && Math.abs(q[1] - o.z) < R) e.pop += .3; }
}
export function buildPeople(scene) { buildWalk();
  const base = [body(false), body(true), heroBody()], m = mat(VS, FS, { side: T.DoubleSide });
  K = base.map((g, i) => { const b = new T.InstancedInterleavedBuffer(new Float32Array((i === 2 ? 1 : MAX + 1) * STR), STR).setUsage(T.DynamicDrawUsage);['iA', 'iB', 'iJ', 'iP', 'iK', 'iF', 'iQ', 'iR', 'iS', 'iT'].forEach((k, q) => g.setAttribute(k, new T.InterleavedBufferAttribute(b, 4, q * 4))); const s = reg(new T.Mesh(g, m)); s.frustumCulled = false; s.layers.enable(1); scene.add(s); return { g, b, n: 0 }; });
  for (let i = 0; i < MAX; i++) { const p = { on: false, ph: r() * 6, x: 0, z: 0, ex: 0, ez: 0, yaw: r() * 6 }; dress(p); ppl.push(p); }
  const sg = new T.InstancedBufferGeometry(), pq = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); sg.index = pq.index; sg.setAttribute('position', pq.getAttribute('position')); K.sb = new T.InstancedBufferAttribute(new Float32Array((MAX + 32) * 4), 4).setUsage(T.DynamicDrawUsage); sg.setAttribute('iA', K.sb); K.sg = sg;
  const s = new T.Mesh(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: 'attribute vec4 iA;varying vec2 q;void main(){q=position.xz*2.;gl_Position=projectionMatrix*viewMatrix*vec4(position*.95+iA.xyz+vec3(0.,.05,0.),1.);}', fragmentShader: 'varying vec2 q;void main(){gl_FragColor=vec4(0.,0.,0.,.55*smoothstep(1.,.1,length(q)));}' })); s.frustumCulled = false; s.renderOrder = 3; scene.add(s);
}
// 옆자리: 찻길은 보도(없으면 길가), 걷는 길은 폭 안 아무 데나. want 는 바라는 쪽(±1)
const latFor = (e, want = 0) => { if (!e.car) return (r() * 2 - 1) * Math.max(.3, e.w / 2 - .55); const a = e.sd[1], b = e.sd[-1]; let sd = want && e.sd[want] ? want : !a ? -1 : !b ? 1 : a.walk !== b.walk ? a.walk ? 1 : -1 : r() < .5 ? 1 : -1; return latOf(e, sd, r); };
function spawn(p, first, cam) { let t = r() * sumW, e = null; for (const k of near) if ((t -= k[1]) <= 0) { e = k[0]; break; } if (!e) return; p.e = e; p.d = r() < .5 ? 1 : -1; p.lat = latFor(e); { const a = trim(e, 0, Math.sign(p.lat)), b = trim(e, 1, Math.sign(p.lat)); p.s = a + r() * Math.max(0, e.L - a - b); } p.cr = p.lc = p.last = null; p.ex = p.ez = 0; place(p); if (blocked(p.x, p.z) || (!first && Math.hypot(p.x - cam.x, p.z - cam.z) < 55)) return; p.on = true; p.v = p.sp; p.idle = r() < .13 ? 6 + r() * 30 : 0; p.push = 0;
  return p; }
function place(p) { at(p.e, p.s, o); p.dx = o.dx * p.d; p.dz = o.dz * p.d; p.x = o.x - o.dz * p.lat + p.ex; p.z = o.z + o.dx * p.lat + p.ez; }
const put = p => { const k = Math.floor(p.x / 8) * 4096 + Math.floor(p.z / 8), a = hash.get(k); if (a) a.push(p); else hash.set(k, [p]); };
function rejoin(p) { // 싸움이 끝나면 가장 가까운 길로 돌아간다
  const X = p.x, Z = p.z; let b = null, bd = 1e9, bs = 0; for (const [e] of near) for (let s = 0; s <= e.L; s += 3) { at(e, s, o); const d = Math.hypot(o.x - X, o.z - Z); if (d < bd) { bd = d; b = e; bs = s; } } if (bd > 30) { p.on = false; return; } p.cr = p.lc = p.last = null; if (b) { p.e = b; p.s = bs; at(b, bs, o); p.lat = latFor(b, (X - o.x) * -o.dz + (Z - o.z) * o.dx > 0 ? 1 : -1); } p.ex = p.ez = 0; place(p); p.ex = X - p.x; p.ez = Z - p.z; p.x = X; p.z = Z; p.v = 0; }
export const clearPeople = () => { updatePeople.f = 0; for (const p of ppl) { quit(p); p.on = false; } };
export function updatePeople(dt, t, cam, bike, fr, high) {
  if (high) { for (const k of K) k.g.instanceCount = 0; K.sg.instanceCount = 0; }
  if ((nt -= dt) < 0) { nt = 1; near = []; sumW = 0; for (const e of roads) { if (e.tun || e.nw || e.L < 5) continue; at(e, e.L / 2, o); const d = Math.hypot(o.x - bike.x, o.z - bike.z); if (d > 150 + e.L / 2) continue; const w = e.L * (.05 + Math.min(e.pop, 16) * .11 + (e.maj === 3 ? .30 : 0)) * (d < 85 ? 2.4 : 1) * (e.car && !e.maj && !e.sd[1]?.walk && !e.sd[-1]?.walk ? .55 : 1); near.push([e, w]); sumW += w; } }
  const want = clamp(sumW * .16, 50, MAX) | 0; let act = 0; hash.clear(); const first = updatePeople.f !== 1;
  for (let i = 0; i < MAX; i++) { const p = ppl[i];
    if (!p.on) { if (i < want && (first || r() < .15)) { const q = spawn(p, first, bike); if (q && r() < .42 && i + 1 < want && !ppl[i + 1].on) { const c = ppl[++i], nar = p.e.car && !p.e.sd[Math.sign(p.lat)]?.walk, sg = nar ? 0 : r() < .5 ? -.62 : .62; /* 보도가 없는 길가에서는 나란히 말고 앞뒤로 걷는다 */ Object.assign(c, { on: true, e: p.e, s: p.s + (nar ? .8 : 0), d: p.d, lat: p.lat + sg, pre: null, ex: 0, ez: 0, idle: p.idle, sp: p.sp, v: p.v, push: 0, lead: p, cr: null, lc: null, last: null }); place(c); } } continue; }
    const dd = Math.hypot(p.x - bike.x, p.z - bike.z); if (p.f) { npc(p, dt, dd); if (p.f) { act++; put(p); continue; } if (!p.on) { dress(p); continue; } } if (p.back) { rejoin(p); p.back = 0; if (!p.on) continue; } if (dd > 190 || i >= want + 20) { quit(p); p.on = false; p.lead = null; continue; }
    let v = p.sp; if (p.idle > 0) { p.idle -= dt; v = 0; } if (p.look > 0) { p.look -= dt; if (p.idle > 0) { const q = Math.atan2(bike.x - p.x, bike.z - p.z) - p.yaw; p.yaw += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 6); } }
    const vb = bike.car ? Math.abs(bike.v) : bike.v, soft = p.h <= .84 || p.F[2] === .99, rng_ = bike.car ? soft || p.F[3] > .3 ? 7 + vb * 1.1 : 5 + vb * .35 : 6; // 차가 오면 멀리서부터 피한다. 아이와 노인은 늘 먼저 피한다
    if (dd < rng_ && vb > .5) { const dir = (bike.tp ? bike.face : bike.yaw) + (bike.car && bike.v < 0 ? Math.PI : 0), fx = Math.sin(dir), fz = Math.cos(dir), a = p.x - bike.x, b = p.z - bike.z, f = a * fx + b * fz, l = -a * fz + b * fx; if (f > (bike.car ? -2.6 : -.5) && Math.abs(l) < (bike.car ? 1.75 : 1.15)) { const s = (l >= 0 ? 1 : -1) * dt * (bike.car ? 2.4 + Math.min(vb, 14) * .17 : 2.4), nx = p.x - fz * s, nz = p.z + fx * s; if (!blocked(nx, nz)) { p.ex -= fz * s; p.ez += fx * s; } } }
    const E = p.e, mate = p.lead && p.lead.on && p.lead.e === E && !p.lead.f ? p.lead : null;
    if (p.cr) { const q = p.cr; if (!q.go) { v = 0; q.t += dt; if ((q.w -= dt) < 0) { q.w = .3; if (canCross(E, q.s, t)) q.go = 1; else if (q.t > 45) p.cr = null; } } } // 횡단보도 앞에서 신호나 차를 기다린다
    if (p.cr?.go) { const q = p.cr, m = p.sp * 1.15, g = q.to - p.lat; p.lat += clamp(g, -m * dt, m * dt); p.s += clamp(q.s - p.s, -dt * .5, dt * .5); p.v = m; p.ph += m * dt * 5 / p.h; if (Math.abs(g) < .05) { p.cr = null; p.d = r() < .5 ? 1 : -1; if (mate && !mate.cr) p.d = mate.d; } }
    else { p.v += (v - p.v) * Math.min(1, dt * 4); const s0 = p.s; p.s += p.v * p.d * dt; p.ph += p.v * dt * 5.0 / p.h;
      if (E.car && E.cw.length && !p.cr) for (const c of E.cw) if (p.lc !== c && (Math.abs(p.s - c.s) < .3 || (s0 - c.s) * (p.s - c.s) < 0)) { p.lc = c; const sd = Math.sign(p.lat); if (E.sd[-sd] && (mate && mate.lc === c ? mate.cr && !mate.cr.go : r() < .4)) { p.cr = { s: c.s + (r() - .5) * 2, to: latFor(E, -sd), t: 0, w: r() * .5 }; const L = E.w / 2 + .35; if (Math.abs(p.lat) < L && E.sd[sd].walk) p.lat = sd * L; } break; }
      const q = p.d > 0 ? 1 : 0, sd = Math.sign(p.lat), T_ = trim(E, q, sd); if (!p.cr && (q ? E.L - p.s : p.s) <= T_ + .01) { const ox = p.x, oz = p.z, w = p.pre?.[0] === E && p.pre[1] === q ? p.pre[2] : mate && mate.last?.[0] === E && mate.last[1] === q ? mate.last[2] : p.lead?.on && p.lead.last?.[0] === E && p.lead.last[1] === q ? p.lead.last[2] : nextWay(E, q, sd, r); p.last = [E, q, w]; p.pre = null; if (mate && mate.d === p.d) mate.pre = p.last; // 먼저 닿은 쪽이 고른 길로 함께 간다
        if (!w) { p.d = -p.d; p.s = clamp(p.s, trim(E, 0, sd), E.L - trim(E, 1, sd)); p.s = q ? Math.min(p.s, E.L - T_ - .05) : Math.max(p.s, T_ + .05); }
        else { const [e, k, s1] = w; p.lat = e.car ? latFor(e, s1) : latFor(e); const T1 = trim(e, k, Math.sign(p.lat)) + .05; p.e = e; p.d = k ? -1 : 1; p.s = k ? Math.max(0, e.L - T1) : Math.min(e.L, T1); p.lc = null; p.ex = p.ez = 0; place(p); p.ex = ox - p.x; p.ez = oz - p.z; if (Math.hypot(p.ex, p.ez) > 30) { p.on = false; continue; } } } }
    const el = Math.hypot(p.ex, p.ez); if (el > .001) { const k = Math.max(0, 1 - dt * Math.max(.35, 1.1 / Math.max(el, .4))); p.ex *= k; p.ez *= k; }
    const ox = p.x, oz = p.z; place(p); if (blocked(p.x, p.z)) { const lo = p.e.car ? p.e.w / 2 - .5 : .2; p.lat = Math.sign(p.lat) * Math.max(lo, Math.abs(p.lat) * (1 - Math.min(.5, dt * 2.5))); if (Math.abs(p.lat) <= lo) p.on = dd < 40; } // 찻길 옆 보도가 막히면 길가까지만 비킨다
    const mx = p.x - ox, mz = p.z - oz, ml = Math.hypot(mx, mz); if (ml > .003) { const y = Math.atan2(mx, mz); let q = y - p.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); p.yaw += q * Math.min(1, dt * 7); }
    p.y = undefined; act++; put(p);
  }
  for (const p of extra) if (p.on && !p.ghost /* 끌려가는 사람은 끄는 사람과 부딪히지 않는다 */) put(p);
  updatePeople.f = 1; if (high) return act; for (const k of K) k.n = 0; let n = 0;
  for (const p of ppl) { if (!p.on) continue; const d = Math.hypot(p.x - cam.x, p.z - cam.z); if (d > 210) continue; const y = p.y ?? H(p.x, p.z); S.center.set(p.x, y + 1, p.z); if (!fr.intersectsSphere(S)) continue; const k = K[d < NEAR || p.f && d < 40 ? 0 : 1], w = k.n++ * STR, a = k.b.array; a[w] = p.x; a[w + 1] = y + .015; a[w + 2] = p.z; a[w + 3] = p.yaw + (p.f ? p.f.q[16] : 0); a[w + 4] = p.ph; a[w + 5] = p.f ? p.f.am : clamp(p.v / 1.25, 0, 1.15); a[w + 6] = p.h; a[w + 7] = p.w; for (let i = 0; i < 4; i++) { a[w + 8 + i] = p.J[i]; a[w + 12 + i] = p.P[i]; a[w + 16 + i] = p.K[i]; a[w + 20 + i] = p.F[i]; } if (p.f) packQ(a, w + 24, p.f.q); else a.fill(0, w + 24, w + 40); if (d < 70) { K.sb.array.set([p.x, y, p.z, 0], n++ * 4); } }
  if (hero.on) { const k = K[2], a = k.b.array, w = k.n++ * STR, h = hero; a.set([h.x, h.y, h.z, h.yaw, h.ph, h.am, h.h, h.w, ...h.J, ...h.P, ...h.K, ...h.F], w); packQ(a, w + 24, h.q); K.sb.array.set([h.x, h.blob, h.z, 0], n++ * 4); }
  for (const p of extra) if (p.on) K.sb.array.set([p.x, p.y, p.z, 0], n++ * 4);
  for (const k of K) { k.g.instanceCount = k.n; k.b.clearUpdateRanges(); k.b.addUpdateRange(0, k.n * STR); k.b.needsUpdate = true; } K.sg.instanceCount = n; K.sb.needsUpdate = true; return act;
}
const S = new T.Sphere(new T.Vector3(), 3);
