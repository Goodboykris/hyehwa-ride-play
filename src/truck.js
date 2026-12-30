// 약속 장소의 1톤 탑차와 기사: 의뢰마다 큰 도로 옆 어딘가에 서 있다가, 간판을 받으면 짐칸을 닫고 떠난다
import * as T from 'three';
import { G, mat, reg, hex, clamp } from './core.js';
import { D, H, M, roads, nodes, at, blocked, crossings } from './world.js';
import { body, VS, FS, F } from './body.js';
import { packQ } from './fight.js';
import { extra, hash } from './people.js';
import { list as cars, guests, own, allParked, vmat, skin, wheels, lights } from './traffic.js';
import { gather, deepest, sweep, room } from './phys.js';
import { arm } from './pubowner.js';
import { bike } from './bike.js';
import { sound } from './sound.js';
import { ROUTE } from './police.js';
const R = Math.random, PI = Math.PI, hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ss = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const HALF = 2.6, WB = HALF * 1.35, OUT = .45 /* 길 끝에서 인도 쪽으로 걸친 만큼 */, SEED = .1 /* 흰색 */, HINGE = [-.86, -2.62], OPEN = 1.95, STAND = [.72, -HALF - .75], DROP = [-.1, -HALF - 2.2];
const HOME = { donghak: [126, 108], bar: [31, 70], cop: [329, -150] };
export const truck = { on: false, x: 0, z: 0, y: 0, yaw: 0, drop: null, door: [0, 0, 0], mouth: () => [man.x, man.y + 2.05, man.z], build, pick, show, leave, step };
const car = { id: -9, cop: true /* 받혀도 밀리지 않는 차 */, e: null, half: HALF, x: 0, z: 0, rx: 0, rz: 0, hx: 0, hz: 1, v: 0, br: 0 }, man = { on: false, x: 0, y: 0, z: 0, ex: 0, ez: 0, yaw: 0, h: .99, w: 1.12, ph: 0, v: 0, idle: 1, push: 0, F: [1 << F.cap | 1 << F.shorthair, 41, .99 /* 때리거나 치이지 않는 사람 */, .4], J: [...hex('#2e3a22'), .06], P: [...hex('#1c2b47'), .4], K: [...hex('#8f1c1f'), 0] };
const POSE = 19 /* fight.js 의 자세 칸 수 */, q = new Float32Array(19), want = new Float32Array(19), o = {}; let V = null, last = null, clock = 0, st = 'wait' /* wait 기다림, shut 문 닫기, walk 운전석으로, go 떠남 */, t = 0, leaf = OPEN, wave = 0, way = [], off = 0, ex = 0, ez = 0, dir = 1, pos = 0, stuck = 0, sT = 0, saw = true, end = false;
// ---------- 모형 (앞이 +z, 왼쪽이 +x) ----------
function shape() {
  const g = new G(), W = [1, 1, 1], dk = [.03, .032, .036], wall = [.60, .60, .57], rib = [.36, .37, .37], inn = [.16, .15, .13], card = [.36, .24, .13], Z0 = -HALF, Z1 = .86, L = Z1 - Z0, m = (Z0 + Z1) / 2;
  skin(g, [[2.60, .42, .9, 1.08, .82, .80], [2.45, .36, 1, 1.16, .85, .83], [1.0, .36, 1, 1.16, .85, .83]], W, 1); skin(g, [[2.50, 1.12, 1.2, 1.25, .83, .81], [2.12, 1.12, 1.5, 1.93, .83, .73], [1.02, 1.12, 1.5, 1.97, .83, .75]], [.02, .025, .03], 2, W, 1); g.box(0, .40, 2.62, 1.62, .24, .06, dk); g.box(0, .86, 2.555, .9, .10, .04, dk); g.box(0, 1.0, .98, 1.5, .85, .06, wall); // 운전석
  for (const s of [-1, 1]) { g.box(s * .845, 1.12, 1.12, .03, .72, .14, W, 1); g.box(s * .852, 1.0, 1.35, .02, .035, .16, dk); g.tube([s * .82, 1.35, 2.22], [s * 1.02, 1.42, 2.28], .014, .014, 6, dk); g.box(s * 1.05, 1.22, 2.28, .13, .32, .07, dk); } // 문턱 기둥·손잡이·거울
  g.box(0, .52, -.6, .82, .16, 4.0, dk); g.box(0, .72, m, 1.70, .08, L, dk); // 뼈대
  g.box(0, .80, m, 1.74, .08, L, inn); g.box(0, 2.56, m, 1.78, .06, L + .02, wall); g.box(0, .84, Z1 - .03, 1.74, 1.74, .06, wall); // 바닥·지붕·앞벽
  for (const s of [-1, 1]) { g.box(s * .862, .84, m, .05, 1.74, L, wall); g.box(s * .83, .88, m, .012, 1.66, L - .12, inn); g.box(s * .890, .82, m, .02, .07, L, rib); g.box(s * .890, 2.52, m, .02, .06, L, rib); g.box(s * .8885, 1.30, m, .006, .13, L - .06, [.05, .10, .20]); for (let i = 0; i < 5; i++) g.box(s * .889, .88, Z0 + .04 + i * (L - .08) / 4, .010, 1.64, .035, rib); }
  g.box(0, 2.48, Z0 + .03, 1.74, .09, .06, rib); g.box(.425, .86, Z0 + .01, .84, 1.63, .05, wall); for (const y of [1.05, 2.15]) g.box(.80, y, Z0 - .02, .14, .05, .03, rib); g.tube([.08, .90, Z0 - .04], [.08, 2.42, Z0 - .04], .014, .014, 8, rib); g.box(.08, 1.5, Z0 - .06, .04, .22, .03, dk); // 닫힌 왼쪽 문
  g.box(-.42, .88, .35, .62, .52, .66, card); g.box(.34, .88, .30, .72, .70, .8, card); g.box(-.45, 1.40, .38, .5, .36, .5, [.42, .30, .17]); g.box(.36, .88, -.75, .6, .42, .55, card); // 짐 상자
  g.box(0, .44, Z0 - .03, 1.66, .10, .07, dk); for (const z of [1.8, -1.5]) for (const s of [-1, 1]) g.box(s * .80, .34, z - .42, .24, .30, .02, dk); // 범퍼·흙받이
  wheels(g, [1.8, -1.5], .84, .33); lights(g, 2.58, .64, .56, Z0 - .07, .52); return g; }
function hazard() { const g = new G(), A = [1, .36, .03]; for (const s of [-1, 1]) { g.box(s * .80, .66, 2.575, .10, .10, .06, A, 5); g.box(s * .28, .53, -HALF - .075, .12, .11, .06, A, 5); g.box(s * .858, .92, 2.2, .02, .05, .09, A, 5); } return g; }
function flap() { const g = new G(), c = [.60, .60, .57], rib = [.36, .37, .37]; g.box(.42, .86, 0, .84, 1.63, .045, c); g.tube([.76, .90, -.035], [.76, 2.42, -.035], .014, .014, 8, rib); g.box(.76, 1.5, -.05, .04, .22, .03, [.03, .032, .036]); g.box(.42, 1.30, -.0245, .82, .13, .004, [.05, .10, .20]); for (const y of [1.05, 2.15]) g.box(.07, y, -.035, .14, .05, .03, rib); return g; } // 경첩이 원점, 닫히면 +x 로 뻗는다
function build(scene) {
  if (V) return; V = {}; const one = (g, m) => { const b = new T.InstancedInterleavedBuffer(new Float32Array(8), 8).setUsage(T.DynamicDrawUsage), e = g.geo(true); e.setAttribute('iA', new T.InterleavedBufferAttribute(b, 4, 0)); e.setAttribute('iB', new T.InterleavedBufferAttribute(b, 4, 4)); e.instanceCount = 1; const s = reg(new T.Mesh(e, m)); s.frustumCulled = false; s.visible = false; s.layers.enable(1); scene.add(s); return { s, b, a: b.array }; };
  const m = vmat(); V.body = one(shape(), m); V.lamp = one(hazard(), m); V.leaf = one(flap(), m);
  const g = body(false), b = new T.InstancedInterleavedBuffer(new Float32Array(40), 40).setUsage(T.DynamicDrawUsage); ['iA', 'iB', 'iJ', 'iP', 'iK', 'iF', 'iQ', 'iR', 'iS', 'iT'].forEach((k, i) => g.setAttribute(k, new T.InterleavedBufferAttribute(b, 4, i * 4))); g.instanceCount = 1; const s = reg(new T.Mesh(g, mat(VS, FS, { side: T.DoubleSide }))); s.frustumCulled = false; s.visible = false; s.layers.enable(1); scene.add(s); V.man = { s, b, a: b.array };
  const p = new T.PlaneGeometry(2.3, 5.9).rotateX(-PI / 2), sh = new T.Mesh(p, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: 'varying vec2 u;void main(){u=abs(uv*2.-1.);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(0.,0.,0.,.72*smoothstep(1.,.62,u.x)*smoothstep(1.,.82,u.y));}' })); sh.matrixAutoUpdate = false; sh.frustumCulled = false; sh.visible = false; sh.renderOrder = 3; scene.add(sh); V.sh = sh; }
// ---------- 자리 고르기 ----------
const drivable = e => e.maj && !e.tun && !e.nc && e.k !== 'busway'; let NET = null;
function net() { if (NET) return NET; const S = new Set(), seen = new Set(); let b = null, bd = 1e9; for (const e of roads) if (drivable(e)) { at(e, e.L / 2, o); const d = hyp(o.x - 340, o.z - 100); if (d < bd) { bd = d; b = e; } } const Q = b ? [b.a, b.b] : []; for (const i of Q) seen.add(i); while (Q.length) for (const e of nodes.get(Q.pop()).e) if (drivable(e)) { S.add(e); for (const i of [e.a, e.b]) if (!seen.has(i)) { seen.add(i); Q.push(i); } } return NET = S; } // 대학로와 이어진 찻길
export const loc = (c, f) => [c.x + f[1] * c.hx + f[0] * c.hz, c.z + f[1] * c.hz - f[0] * c.hx]; // [왼쪽 x, 앞 z] → 세계좌표
function fits(e, s, d, lv) { // 이 자리에 세울 수 있나 → {x,z,hx,hz}
  at(e, s, o); const hx = o.dx * d, hz = o.dz * d, f = e.w / 2 + OUT, c = { x: o.x - hz * f, z: o.z + hx * f, hx, hz }, far = (p, r) => hyp(c.x - p[0], c.z - p[1]) > r, m = hyp(c.x - HOME.donghak[0], c.z - HOME.donghak[1]);
  if (c.x < M.x0 + 110 || c.x > M.x1 - 110 || c.z < M.z0 + 110 || c.z > M.z1 - 110 || m < (lv < 2 ? 350 : 300) || m > (lv < 2 ? 750 : 850) || !far(HOME.bar, lv < 2 ? 250 : 200) || !far(HOME.cop, 150) || lv < 3 && last && !far(last, 150)) return null;
  at(e, clamp(s + d * 6, 0, e.L), o); if ((o.dx * hx + o.dz * hz) * d < .985) return null; at(e, clamp(s - d * 6, 0, e.L), o); if ((o.dx * hx + o.dz * hz) * d < .985) return null; // 곧은 길
  for (const x of [-.95, 0, .95]) for (const z of [-HALF - 3, -HALF - 1.5, -HALF, 0, HALF, HALF + 1]) { const w = loc(c, [x, z]); if (blocked(...w)) return null; }
  if (Math.abs(H(...loc(c, [0, HALF])) - H(...loc(c, [0, -HALF]))) > (lv < 2 ? .4 : .55) || Math.abs(H(...loc(c, [.9, 0])) - H(...loc(c, [-.9, 0]))) > .3) return null;
  let wall = false; for (let k = 3; k < 22 && !wall; k += 1.5) wall = !!blocked(...loc(c, [-k, 0])); if (!wall && lv < 2) return null; // 오른쪽에 건물이 있는 거리
  const gap = lv < 2 ? 14 : 11; for (const n of nodes.values()) if (Math.abs(n.x - c.x) < gap && Math.abs(n.z - c.z) < gap && n.e.length > 2 && hyp(n.x - c.x, n.z - c.z) < gap) return null; for (const k of crossings) if (hyp(k.x - c.x, k.z - c.z) < 14.6) return null; for (const k of D.stops) if (hyp(k[0] - c.x, k[1] - c.z) < (lv < 2 ? 22 : 16)) return null;
  for (const k of allParked()) if (hyp(k.x - c.x, k.z - c.z) < HALF + (k.half || 2.4) + 1.2) return null; for (const k of own) if (hyp(k.cx - c.x, k.cz - c.z) < 8) return null;
  for (const u of roads) if (u !== e && u.maj && !u.tun && u.k !== 'busway') { const n = u.p.length; if (Math.min(Math.abs(u.p[0] - c.x), Math.abs(u.p[n - 3] - c.x)) > u.L + 12) continue; for (let i = 0; i <= u.L; i += 3) { at(u, i, o); if (hyp(o.x - c.x, o.z - c.z) < u.w / 2 + 1.4) return null; } } // 다른 찻길 위
  const y = H(c.x, c.z); gather(c.x, c.z, 5.4, y + .4, y + 2.4, null, null); for (const z of [-1.7, 0, 1.7]) if (deepest(...loc(c, [0, z]), .98) > .02) return null; if (deepest(...loc(c, STAND), .32) > .02 || deepest(...loc(c, DROP), .55) > .02) return null; return c; } // 가로수·전봇대·시설물
// 큰 도로 옆 빈자리 하나: { c: {x,z,hx,hz}, E: [도로, 방향] }. 매번 다르고, 바로 전 자리에서 150m 넘게 떨어진다
export function seek() {
  const was = room.on; room.on = false; let c = null, E = null; try {
    for (let lv = 0; lv < 4 && !c; lv++) { const L = [...net()].filter(e => e.L > 12 && (lv ? e.w > 6 : e.w > 9)), W = L.reduce((a, e) => a + e.L, 0); if (!L.length) continue; for (let i = 0; i < 260 && !c; i++) { let k = R() * W, e = L[0]; for (const f of L) if ((k -= f.L) <= 0) { e = f; break; } const d = e.one || (R() < .5 ? 1 : -1); c = fits(e, 5 + R() * Math.max(0, e.L - 10), d, lv); if (c) E = [e, d]; } }
    if (!c) { let b = null, bd = 1e9; const P = ROUTE.drop; for (const e of net()) for (let s = 0; s <= e.L; s += 2) { at(e, s, o); const l = hyp(o.x - P[0], o.z - P[1]); if (l < bd) { bd = l; b = [e, s]; } } at(b[0], b[1], o); const d = b[0].one || (((P[0] - o.x) * -o.dz + (P[1] - o.z) * o.dx) >= 0 ? 1 : -1), f = b[0].w / 2 + OUT, hx = o.dx * d, hz = o.dz * d; c = { x: o.x - hz * f, z: o.z + hx * f, hx, hz }; E = [b[0], d]; }
  } finally { room.on = was; }
  last = [c.x, c.z]; return { c, E }; }
function pick() {
  const { c, E } = seek(); [car.e0, dir] = E; Object.assign(car, { hx: c.hx, hz: c.hz, x: c.x + c.hx * HALF * .67, z: c.z + c.hz * HALF * .67, v: 0, br: 0 }); car.rx = car.x - c.hx * WB; car.rz = car.z - c.hz * WB; st = 'wait'; t = 0; leaf = OPEN; wave = 0; end = false; off = 0; q.fill(0); Object.assign(truck, { x: c.x, z: c.z, y: H(c.x, c.z), yaw: Math.atan2(c.hx, c.hz) });
  const w = loc(c, DROP); truck.door = [w[0], H(...w), w[1]]; truck.drop = [w[0], w[1], truck.yaw]; [man.x, man.z] = loc(c, STAND); man.y = H(man.x, man.z); man.yaw = truck.yaw + PI; man.v = 0; man.on = true; truck.on = true; return truck.drop; }
function show(on) { truck.on = !!on; if (!on) { man.on = false; hide(); } }
function hide() { if (V) for (const k of [V.body.s, V.lamp.s, V.leaf.s, V.man.s, V.sh]) k.visible = false; const i = extra.indexOf(man); if (i >= 0) extra.splice(i, 1); }
function leave() { if (!truck.on || st !== 'wait') return; st = 'shut'; t = 0; }
// ---------- 떠나기 ----------
const lane = e => Math.max(.6, e.one ? e.w / 2 - 1.8 : e.w / 2 - 1.85);
function start() { // 서 있던 자리에서 길 위의 진행 거리를 잡는다
  const e = car.e0; let bd = 1e9; for (let s = 0; s <= e.L; s += .5) { at(e, s, o); const l = hyp(o.x - car.x, o.z - car.z); if (l < bd) { bd = l; pos = s; } } if (dir < 0) pos = e.L - pos; off = e.w / 2 + OUT; way = [e, dir]; const p = spot(); ex = car.x - p[0]; ez = car.z - p[1]; st = 'go'; t = 0; stuck = 0; saw = true; man.on = false; sound.door(1); }
function spot() { const [e, d] = way; at(e, d > 0 ? pos : e.L - pos, o); const x = o.dx * d, z = o.dz * d; return [o.x - z * off, o.z + x * off]; }
function next() { const [e, d] = way, n = nodes.get(d > 0 ? e.b : e.a); at(e, d > 0 ? e.L : 0, o); const hx = o.dx * d, hz = o.dz * d; let b = null, bs = -.3; for (const f of n.e) { if (f === e || !drivable(f)) continue; const g = f.a === n.id ? 1 : -1; if (f.one && f.one !== g) continue; at(f, g > 0 ? Math.min(5, f.L) : Math.max(0, f.L - 5), o); const k = (o.dx * hx + o.dz * hz) * g; if (k > bs) { bs = k; b = [f, g, k]; } } return b; }
function drive(dt) {
  const [e] = way, hx = car.hx, hz = car.hz; let top = 9.5, room_ = 1e3; const see = (x, z, w, v) => { const a = x - car.x, b = z - car.z, f = a * hx + b * hz, l = Math.abs(a * hz - b * hx); if (f > -.6 && f < 26 && l < w) room_ = Math.min(room_, Math.max(0, f - 2.6) + v * .8); };
  { const v = Math.max(0, (bike.wx || 0) * hx + (bike.wz || 0) * hz), m = bike.car; see(bike.x, bike.z, 1.9, v); if (m) { see(m.x, m.z, 2, v); see(m.rx, m.rz, 2, v); } if (hyp(bike.x - truck.x, bike.z - truck.z) < 3.4) room_ = 0; /* 옆에 붙어 있으면 움직이지 않는다 */ }
  for (const L of [cars, own]) for (const c of L) if (c.hx !== undefined && Math.abs(c.x - car.x) < 30 && Math.abs(c.z - car.z) < 30) { if (c.hx * hx + c.hz * hz < -.6 || c === bike.car) continue; if (stuck < 9) for (const [x, z] of [[c.x, c.z], [c.rx, c.rz]]) see(x, z, 1.7, c.v || 0); if (t < 9 && off > lane(e) + .5) { const a = c.x - car.x, b = c.z - car.z, f = a * hx + b * hz, l = a * hz - b * hx; if (f > -17 && f < 1 && l > 0 && l < 4 && c.v > 1) room_ = Math.min(room_, .3); } } // 끼어들기 전에 뒤차를 보낸다
  const n = next(); if (n && n[2] < .8 && e.L - pos < 14) top = 4; if (!n) { top = Math.min(top, Math.sqrt(8 * Math.max(0, e.L - pos - 1))); end ||= e.L - pos < 3; } top = Math.min(top, Math.sqrt(2 * 5 * Math.max(0, room_ - .5)));
  const a = clamp((top - car.v) * 3, -8, 1.7); car.v = Math.max(0, car.v + a * dt); car.br += ((a < -.6 ? 1 : 0) - car.br) * Math.min(1, dt * 8); stuck = car.v < .2 ? stuck + dt : 0; if (car.v < .002) return;
  const step_ = car.v * dt, L0 = lane(e); off += clamp(L0 - off, -step_ * .24, step_ * .24); pos += step_; while (pos >= way[0].L) { const m = next(); if (!m) { pos = way[0].L; car.v = 0; end = true; break; } const p = spot(); pos -= way[0].L; way = [m[0], m[1]]; off = lane(m[0]) + clamp(off - L0, 0, 1); const r = pos; pos = Math.min(pos, m[0].L); const w = spot(); ex += p[0] - w[0]; ez += p[1] - w[1]; pos = r; }
  const k = Math.exp(-step_ * .22); ex *= k; ez *= k; const p = spot(); car.x = p[0] + ex; car.z = p[1] + ez; let x = car.x - car.rx, z = car.z - car.rz; const l = hyp(x, z) || 1; x /= l; z /= l; car.hx = x; car.hz = z; car.rx = car.x - x * WB; car.rz = car.z - z * WB;
  truck.x = car.x - x * HALF * .67; truck.z = car.z - z * HALF * .67; truck.y = H(truck.x, truck.z); truck.yaw = Math.atan2(x, z); }
// ---------- 기사 ----------
function walk(X, Z, dt, v = 1.5) { const a = X - man.x, b = Z - man.z, l = hyp(a, b), m = Math.min(l, v * dt); if (l > .001) { man.x += a / l * m; man.z += b / l * m; } man.v += (v - man.v) * Math.min(1, dt * 8); man.yaw += wrap(Math.atan2(a, b) - man.yaw) * Math.min(1, dt * 9); man.ph += man.v * dt * 4.6 / man.h; return l < .12; }
function driver(dt) {
  const c = { x: truck.x, z: truck.z, hx: car.hx, hz: car.hz }, d = hyp(bike.x - man.x, bike.z - man.z), back = truck.yaw + PI; want.fill(0); let face = null; man.ex = man.ez = 0;
  if (st === 'wait') { man.v *= Math.exp(-dt * 8); const near = d < 15 && !room.on; wave += ((near && d > 3 ? 1 : 0) - wave) * Math.min(1, dt * 5); face = near ? Math.atan2(bike.x - man.x, bike.z - man.z) : back + Math.sin(clock * .55) * .75 + Math.sin(clock * .23 + 1) * .35;
    want[12] = 1; const r = { q: want }; arm(r, -1, [.27, .93, .10]); arm(r, 1, [-.27 - .16 * wave + Math.sin(clock * 8.5) * .13 * wave, .93 + .86 * wave, .10 + .10 * wave]); want[6] = .02; } // 한 손을 들어 크게 흔든다
  else if (st === 'shut') { man.v *= Math.exp(-dt * 8); face = truck.yaw + .55; leaf = OPEN * (1 - ss((t - .35) / .75)); want[12] = 1; const r = { q: want }, k = ss(t / .4) * (1 - ss((t - 1.15) / .3)); arm(r, 1, [-.27 + .10 * k, .93 + .42 * k, .10 + .36 * k]); arm(r, -1, [.27 - .06 * k, .93 + .38 * k, .10 + .34 * k]); want[6] = .12 * k; if (t - dt < 1.1 && t >= 1.1) sound.door(1); if (t > 1.5) { st = 'walk'; t = 0; way = [loc(c, [1.32, -HALF - .45]), loc(c, [1.32, 1.35])]; } } // 짐칸을 닫고
  else if (st === 'walk') { if (walk(...way[0], dt, 1.9)) { way.shift(); if (!way.length) { start(); return; } } if (t > 9) { start(); return; } } // 운전석으로
  man.y += (H(man.x, man.z) - man.y) * Math.min(1, dt * 12); if (face !== null) man.yaw += wrap(face - man.yaw) * Math.min(1, dt * 5); const e = 1 - Math.exp(-dt * 12); for (let i = 0; i < POSE; i++) q[i] += (want[i] - q[i]) * e; }
// ---------- 매 프레임: law.step 다음에 부른다(guests 를 거기서 새로 채운다) ----------
function step(dt, cam) {
  if (!truck.on || !V) return; const C = cam.position || cam, d = hyp(C.x - truck.x, C.z - truck.z); if (st === 'wait' && (d > 250 || room.on)) { hide(); return; } clock += dt; t += dt;
  if (st === 'go') { drive(dt); if ((sT -= dt) < 0) { sT = .25; const x = truck.x - bike.x, z = truck.z - bike.z, l = hyp(x, z); saw = l < 25 || sweep(bike.x, bike.y + 1.5, bike.z, truck.x, truck.y + 1.6, truck.z, .05) * l > l - 4; } const l = hyp(truck.x - bike.x, truck.z - bike.z); if (l > 240 || l > 55 && !saw || end && l > 45 && !saw || t > 150 && l > 80) return show(false); } else driver(dt);
  guests.push(car); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of hash.get((Math.floor(truck.x / 8) + i) * 4096 + Math.floor(truck.z / 8) + j) || []) { if (p.cop || p.f || p === man) continue; const a = p.x - truck.x, b = p.z - truck.z, f = a * car.hx + b * car.hz, s = a * car.hz - b * car.hx; if (Math.abs(f) < HALF + 1.4 && Math.abs(s) < 1.25) { const k = (st === 'go' ? s >= 0 ? 1 : -1 : -1) * dt * 2.6; p.ex += car.hz * k; p.ez -= car.hx * k; } } // 행인은 차를 돌아 지나간다(서 있을 때는 인도 쪽으로)
  const vis = d < 260, y = truck.y, h = HALF * .8, pit = (H(truck.x + car.hx * h, truck.z + car.hz * h) - H(truck.x - car.hx * h, truck.z - car.hz * h)) / (2 * h), rol = (H(truck.x + car.hz * .8, truck.z - car.hx * .8) - H(truck.x - car.hz * .8, truck.z + car.hx * .8)) / 1.6, set = (k, x, Y, z, a, p, r) => { k.a.set([x, Y, z, a, p, SEED, car.br * .49, r]); k.b.needsUpdate = true; k.s.visible = vis; };
  set(V.body, truck.x, y + .02, truck.z, truck.yaw, pit, rol); set(V.lamp, truck.x, y + .02, truck.z, truck.yaw, pit, rol); V.lamp.s.visible = vis && (st !== 'go' || t < 5) && clock % .82 < .43; const [X, Z] = loc({ x: truck.x, z: truck.z, hx: car.hx, hz: car.hz }, HINGE), ca = Math.cos(leaf), sa = Math.sin(leaf); set(V.leaf, X, y + .02 + HINGE[1] * pit + HINGE[0] * rol, Z, truck.yaw + leaf, pit * ca + rol * sa, rol * ca - pit * sa);
  V.sh.visible = vis; V.sh.matrix.set(car.hz, 0, car.hx, truck.x, rol, 1, pit, y + .05, -car.hx, 0, car.hz, truck.z, 0, 0, 0, 1); V.sh.matrixWorldNeedsUpdate = true;
  const on = man.on && d < 210, i = extra.indexOf(man); V.man.s.visible = on; if (on && i < 0) extra.push(man); else if (!on && i >= 0) extra.splice(i, 1); if (!on) return; const a = V.man.a; a.set([man.x, man.y + .015, man.z, man.yaw, man.ph, clamp(man.v / 1.25, 0, 1.15) * (st === 'walk' ? 1 : 0), man.h, man.w, ...man.J, ...man.P, ...man.K, ...man.F]); packQ(a, 24, q); V.man.b.needsUpdate = true; }
