// 훔치는 나무 간판(동학 민속주점 기둥): 걸린 모습, 떼는 중, 들고 뛰기, 두 바퀴는 등에 메기, 네 바퀴는 지붕에 세워 묶기, 싸코스 벽. 상태는 quest.js 가 정하고 여기서는 그리기만 한다
import * as T from 'three';
import { mat } from './core.js';
import { F } from './daemyeong.js';
import { frame } from './campus.js';
import { H } from './world.js';
import { bike } from './bike.js';
import { hero, kit } from './fight.js';
import { arm, into } from './pubowner.js';
import { veh } from './car.js';
import { VS, FS, toWorld, rx } from './bottle.js';
const { ss } = kit, W = .4, L = 1.25, D = .05, v3 = p => new T.Vector3(...p);
export const SPOT = { x: 0, z: 0, y: 0, yaw: 0, sign: [0, 0, 0], door: [0, 0, 0] };
let me = null, belt = null, room = null, clock = 0, wt = 0, g = null; const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), O = new T.Vector3();
function board() { // 왼쪽 90% 가 앞면, 오른쪽 10% 는 옆·뒷면에 쓰는 나뭇결
  const c = document.createElement('canvas'); c.width = 360; c.height = 1000; const q = c.getContext('2d'); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  q.fillStyle = '#a08a68'; q.fillRect(0, 0, 360, 1000); for (let i = 0; i < 170; i++) { const x = r() * 360, k = r() * 14; q.strokeStyle = ['#6f5a3e', '#b9a27c', '#86704f'][r() * 3 | 0]; q.globalAlpha = .12 + r() * .3; q.lineWidth = .6 + r() * 2.2; q.beginPath(); q.moveTo(x, 0); q.bezierCurveTo(x + k, 330, x - k, 660, x + k * .5, 1000); q.stroke(); }
  q.globalAlpha = .5; for (const [x, y] of [[70, 480], [262, 905], [40, 130]]) for (let i = 4; i--;) { q.strokeStyle = '#5a452d'; q.lineWidth = 1.6; q.beginPath(); q.ellipse(x, y, 4 + i * 5, 9 + i * 9, 0, 0, 7); q.stroke(); }
  q.globalAlpha = 1; const e = q.createLinearGradient(0, 0, 324, 0); for (const [k, a] of [[0, .5], [.07, 0], [.93, 0], [1, .5]]) e.addColorStop(k, `rgba(48,34,20,${a})`); q.fillStyle = e; q.fillRect(0, 0, 324, 1000);
  q.textAlign = 'center'; q.textBaseline = 'middle'; for (const [t, y] of [['동', 300], ['학', 690]]) { q.font = '900 300px GungSeo, Gungsuh, "Nanum Myeongjo", "Noto Serif KR", AppleMyungjo, serif'; q.lineJoin = 'round'; q.strokeStyle = '#d5c19a'; q.lineWidth = 16; q.globalAlpha = .55; q.strokeText(t, 165, y + 4); q.globalAlpha = 1; q.strokeStyle = q.fillStyle = '#1f150d'; q.lineWidth = 9; q.strokeText(t, 162, y); q.fillText(t, 162, y); }
  for (const x of [34, 290]) for (const y of [40, 960]) { q.fillStyle = '#2a2420'; q.beginPath(); q.arc(x, y, 10, 0, 7); q.fill(); q.fillStyle = '#8d857a'; q.beginPath(); q.arc(x - 3, y - 3, 3.5, 0, 7); q.fill(); } // 못
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
export function buildSign(scene, pub) {
  if (me) return; room = pub; const f = new F(3930, 1), p = f.w(7.86, 0, .97); g = frame(p[0], p[2], ...f.r, f.y); SPOT.sign = g.w(0, 1.625, D / 2); SPOT.door = f.w(9.2, 2.1, .6); const s = g.w(0, 0, .58); Object.assign(SPOT, { x: s[0], z: s[2], y: H(s[0], s[2]), yaw: Math.atan2(-g.n[0], -g.n[1]) });
  const b = new T.BoxGeometry(W, L, D), u = b.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, i >> 2 === 4 ? u.getX(i) * .9 : .91 + u.getX(i) * .08); const uT = board(); // 다섯째 면이 +z(앞)
  me = new T.Mesh(b, mat(VS, FS, { uniforms: { uC: { value: new T.Vector3(.35, .26, .16) }, uT: { value: uT }, uL: { value: 1 } }, side: T.DoubleSide, noShadow: 1 })); me.matrixAutoUpdate = false; me.frustumCulled = false; me.visible = false; me.userData.mv = 1; scene.add(me); belt = straps(); scene.add(belt);
  const none = me.material.uniforms.uT.value, part = c => { const m = new T.Mesh(rackOf(0).wood, mat(VS, FS, { uniforms: { uC: { value: new T.Vector3(...c) }, uT: { value: none }, uL: { value: 0 } }, side: T.DoubleSide, noShadow: 1 })); m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; m.userData.mv = 1; scene.add(m); return m; }; rack = part([.20, .13, .07]); rope = part([.50, .20, .03]); }
// 등에 멜 때 몸통에 감는 끈(몸 좌표): 왼 어깨에서 오른 허리로 비스듬히 한 줄, 가슴 아래로 한 줄. 재킷 단면(hero.js JK)을 조금 띄워 따른다
const JK = [[.92, .166, .125, .001], [1, .163, .121, .002], [1.08, .166, .122, .004], [1.17, .181, .131, .007], [1.25, .195, .137, .008], [1.31, .198, .131, .005], [1.352, .188, .113, 0], [1.382, .162, .094, -.005], [1.404, .124, .082, -.007], [1.43, .08, .073, -.004]];
function straps() { const P = [], N = [], I = [], cut = y => { let i = 0; while (i < JK.length - 2 && JK[i + 1][0] < y) i++; const a = JK[i], b = JK[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return a.map((v, k) => v + (b[k] - v) * t); }, pw = v => Math.sign(v) * Math.abs(v) ** .88;
  for (const [y0, k] of [[1.215, 1.55], [1.09, .10]]) { const M = 56, b0 = P.length / 3; for (let i = 0; i <= M; i++) { const a = i / M * 2 * Math.PI, c = pw(Math.cos(a)), s = pw(Math.sin(a)); let y = y0; for (let n = 0; n < 40; n++) y += (Math.max(.93, Math.min(1.425, y0 + k * c * cut(y)[1])) - y) * .4; const r = cut(y), w = .021, top = Math.max(0, (y - 1.33) / .09); for (const [d, o] of [[-w, .010], [-w * .7, .019], [w * .7, .019], [w, .010]]) { const yy = y + d * (1 - top * .7), q = cut(yy); P.push(c * (r[1] + o + (q[1] - r[1]) * .5) + d * top * .8, yy + top * .014, q[3] + s * (q[2] + o + .012 * (s > 0 ? 1 : 0))); N.push(c, .2, s); } } for (let i = 0; i < M; i++) for (let j = 0; j < 3; j++) { const q = b0 + i * 4 + j; I.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); const m = new T.Mesh(g, mat(VS, FS, { uniforms: { uC: { value: new T.Vector3(.36, .27, .13) }, uT: { value: me.material.uniforms.uT.value }, uL: { value: 0 } }, side: T.DoubleSide, noShadow: 1 })); m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; m.userData.mv = 1; return m; }
const BACK = { c: [.02, 1.36, -.215], tilt: .46, rake: .05 }; // 등짐 자리(몸 좌표): 가운데, 옆으로 눕힌 각, 뒤로 젖힌 각
function onBack() { if (!hero.on) { me.visible = false; return; } // 몸이 안 보일 때(1인칭)는 숨긴다
  const P = p => v3(toWorld(rx(p, .93, hero.q[6]))), o = P(BACK.c), s = Math.sin(BACK.tilt), k = Math.cos(BACK.tilt), y = P([BACK.c[0] + s, BACK.c[1] + k, BACK.c[2] - BACK.rake]).sub(o), z = P([BACK.c[0], BACK.c[1], BACK.c[2] - 1]).sub(o); set(y, z, o);
  const O0 = P([0, 0, 0]); belt.matrix.makeBasis(P([1, 0, 0]).sub(O0), P([0, 1, 0]).sub(O0), P([0, 0, 1]).sub(O0)).setPosition(O0); belt.updateMatrixWorld(true); belt.visible = true; }
const set = (y, z, o) => { Y.copy(y).normalize(); Z.copy(z).addScaledVector(Y, -Y.dot(z)).normalize(); X.crossVectors(Y, Z); me.matrix.makeBasis(X, Y, Z).setPosition(o); me.updateMatrixWorld(true); };
// ---------- 네 바퀴 차: 지붕 가로대 두 개 위에 세우고, 뒤에서 버팀목 둘로 받친 다음 끈 두 줄로 묶는다. 앞면은 차 뒤쪽·인도 쪽을 본다 ----------
// 차종(traffic.js 의 kinds 순서)별 지붕: 뒤 가로대 z, 그 자리 지붕 높이, 앞으로 갈 때의 높이 변화, 지붕 반폭
const ROOF = { 0: [-.68, 1.417, -.036, .60], 1: [-1.05, 1.669, -.018, .68], 3: [.86, 1.948, -.029, .72], 4: [-3.6, 3.05, 0, 1.12], 6: [-2.7, 2.806, 0, 1.008] }; ROOF[2] = ROOF[0];
const FB = .92 /* 두 가로대 사이 */, BAR = .045, LEAN = .56 /* 뒤로 젖힌 각 */, TURN = .42 /* 인도 쪽으로 튼 각 */, racks = {}; let rack = null, rope = null, on4 = null, kb = 1, seen = false, wobA = 0, wobV = 0, rolA = 0, rolV = 0, pv = 0, py = 0, pw = 0; const M4 = new T.Matrix4(), B4 = new T.Matrix4(), P0 = new T.Vector3(), Q0 = new T.Quaternion(), P1 = new T.Vector3(), Q1 = new T.Quaternion(), S1 = new T.Vector3(), LP = new T.Vector3(), LQ = new T.Quaternion();
const roofCar = () => { const c = bike.car; if (c) return c.tk || !ROOF[c.k] ? null : c; const j = veh.job; return j && j.ph === 'in' && !j.c.tk && ROOF[j.c.k] ? j.c : null; };
export const signOnRoof = () => !!on4;
function stand4(R, a, b) { // 차 좌표에서 간판이 서는 행렬(a: 앞뒤 흔들림, b: 옆 흔들림)
  const n = new T.Vector3(-Math.sin(TURN), 0, -Math.cos(TURN)), l = LEAN + a, y = up.clone().multiplyScalar(Math.cos(l)).addScaledVector(n, -Math.sin(l)), z = n.clone().multiplyScalar(Math.cos(l)).addScaledVector(up, Math.sin(l)), x = new T.Vector3().crossVectors(y, z), y2 = y.clone().multiplyScalar(Math.cos(b)).addScaledVector(x, Math.sin(b)); x.crossVectors(y2, z);
  return B4.makeBasis(x, y2, z).setPosition(new T.Vector3(0, R[1] + BAR + .012, R[0]).addScaledVector(y2, L / 2)); }
function strip(P, N, I, a, b, w, t, side) { // a→b 로 가는 네모 막대·띠. w 폭(side 방향), t 두께
  const d = b.clone().sub(a).normalize(), s = side.clone().addScaledVector(d, -side.dot(d)).normalize(), u = new T.Vector3().crossVectors(d, s), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (p, [i, j]) => p.clone().addScaledVector(s, i * w / 2).addScaledVector(u, j * t / 2);
  const face = (q, n) => { const k = P.length / 3; for (const p of q) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (let i = 0; i < 4; i++) { const e = c[i], f = c[(i + 1) % 4]; face([at(a, e), at(a, f), at(b, f), at(b, e)], s.clone().multiplyScalar(e[0] + f[0]).addScaledVector(u, e[1] + f[1]).normalize()); } face(c.map(e => at(a, e)), d.clone().negate()); face(c.map(e => at(b, e)), d); }
function rackOf(k) { return racks[k] ||= (() => { const R = ROOF[k], hw = R[3] - .02, V = (x, y, z) => new T.Vector3(x, y, z), roof = z => R[1] + (z - R[0]) * R[2], geo = f => { const P = [], N = [], I = []; f((...a) => strip(P, N, I, ...a)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); return g; };
  const m = stand4(R, 0, 0).clone(), on = (x, y, z) => V(x, y, z).applyMatrix4(m), zf = R[0] + FB, ZX = V(0, 0, 1);
  const wood = geo(q => { for (const z of [R[0], zf]) q(V(-hw, roof(z) + BAR / 2 - .004, z), V(hw, roof(z) + BAR / 2 - .004, z), .06, BAR + .008, ZX); for (const s of [-1, 1]) q(on(s * .15, L * .16, -D / 2 - .006), V(s * -.30, roof(zf) + BAR + .012, zf), .036, .036, V(1, 0, 0)); }); // 간판의 +x 는 차의 -x 쪽
  const tape = geo(q => { for (const [y, z] of [[-L * .41, R[0]], [0, zf]]) { const e = W / 2 + .004, f = D / 2 + .004, a = on(-e, y, f), b = on(e, y, f), a2 = on(-e, y, -f), b2 = on(e, y, -f), Y = V(0, 1, 0).transformDirection(m), sa = a.x > b.x ? 1 : -1; q(a, b, .035, .004, Y); q(a, a2, .035, .004, Y); q(b, b2, .035, .004, Y); q(a2, V(sa * hw, roof(z) + BAR, z), .035, .004, Y); q(b2, V(-sa * hw, roof(z) + BAR, z), .035, .004, Y); for (const s of [-1, 1]) q(V(s * hw, roof(z) + BAR + .004, z), V(s * (hw + .012), roof(z) - .03, z), .035, .006, ZX); } });
  return { wood, tape }; })(); }
const lie = (c, hx = Math.sin(c.yaw), hz = Math.cos(c.yaw)) => { const x = c.cx, z = c.cz, q = c.half * .8; return [H(x, z) + .02, (H(x + hx * q, z + hz * q) - H(x - hx * q, z - hz * q)) / (2 * q) + (c.pt || 0), (H(x + hz * .8, z - hx * .8) - H(x - hz * .8, z + hx * .8)) / 1.6 + (c.rl || 0)]; }; // 차체를 그리는 값(traffic.js put 과 같은 식): 높이, 앞뒤·좌우 기울기
function onRoof(c, dt) { const R = ROOF[c.k], hx = Math.sin(c.yaw), hz = Math.cos(c.yaw), h = 1 / Math.max(dt, .004), t = lie(c, hx, hz);
  // 가속·회전·노면 요철에 살짝 덜컹거린다
  const ac = (c.v - pv) * h, vy = (t[0] - py) * h, jy = vy - pw; pv = c.v; py = t[0]; pw = vy; const v = Math.abs(c.v), lim = (x, m) => Math.max(-m, Math.min(m, x)), e = Math.min(dt, .033), buzz = Math.min(1, v / 12) * (Math.sin(clock * 41) + Math.sin(clock * 27 + 1)) * .12;
  wobV += (-190 * wobA - 9 * wobV + lim(-ac * .10, .9) + lim(jy * .5, 1.6) + buzz * 4) * e; wobA = lim(wobA + wobV * e, .035); rolV += (-160 * rolA - 8 * rolV + lim(c.v * c.w * .12, 1.4) + buzz * 3) * e; rolA = lim(rolA + rolV * e, .035);
  M4.set(hz, 0, hx, c.cx, t[2], 1, t[1], t[0], -hx, 0, hz, c.cz, 0, 0, 0, 1); me.matrix.multiplyMatrices(M4, stand4(R, wobA, rolA)); me.updateMatrixWorld(true); // 차체와 똑같이 기울인다(traffic.js vmat)
  const g = rackOf(c.k === 2 ? 0 : c.k); for (const [m, q] of [[rack, g.wood], [rope, g.tape]]) { m.geometry = q; m.matrix.copy(M4); m.updateMatrixWorld(true); m.visible = m === rack || kb > .85; } }
function glide(dt) { // 들고 있던 자리와 지붕 사이를 .4초 동안 들어 옮긴다
  if (kb < 1) { kb = Math.min(1, kb + dt / .4); me.matrix.decompose(P1, Q1, S1); const k = ss(kb); P1.lerpVectors(P0, P1, k); P1.y += Math.sin(Math.PI * k) * .35; Q1.copy(Q0.clone().slerp(Q1, k)); me.matrix.compose(P1, Q1, S1.set(1, 1, 1)); me.updateMatrixWorld(true); }
  me.matrix.decompose(LP, LQ, S1); seen = me.visible; }
const up = new T.Vector3(0, 1, 0), nail = p => (p > .25) + (p > .5) + (p > .75);
function pull(dt, o) {
  const n = nail(o.p), t = clock, j = o.hold ? .006 + .012 * (o.noise || 0) : 0, a = [0, -.035, .06, .13][n] + (Math.sin(t * 47) + Math.sin(t * 31)) * j, out = n * .012 + (o.hold ? .012 + Math.sin(t * 9) * .008 : 0) + ss((o.p - .85) / .15) * .05;
  const N = new T.Vector3(g.n[0], 0, g.n[1]), S = new T.Vector3(g.r[0], 0, g.r[1]), y = up.clone().multiplyScalar(Math.cos(a)).addScaledVector(S, Math.sin(a)).addScaledVector(N, n * .012); set(y, N, O.set(...SPOT.sign).addScaledVector(N, out).addScaledVector(up, -n * .008));
  wt += ((o.hold ? 1 : 0) - wt) * Math.min(1, dt * 10); if (wt < .01 || !bike.walk) return; const q = hero.q, r = { x: hero.x, y: hero.y, z: hero.z, a: hero.yaw, h: hero.h, q: new Float32Array(17) }; q[6] += (.06 + Math.sin(t * 9) * .035 - q[6]) * wt; r.q[6] = q[6]; r.q[14] = q[14];
  const C = me.matrix.elements, at = (x, y, z) => [C[0] * x + C[4] * y + C[8] * z + C[12], C[1] * x + C[5] * y + C[9] * z + C[13], C[2] * x + C[6] * y + C[10] * z + C[14]];
  for (const sd of [1, -1]) { const i = sd > 0 ? 0 : 1; arm(r, sd, into(r, at(sd * (W / 2 + .035), sd > 0 ? -.10 : -.34, .03))); for (const k of [i, 2 + i, 4 + i]) q[k] += (r.q[k] - q[k]) * wt; } q[12] += (1 - q[12]) * wt; q[7] *= 1 - wt; q[17] *= 1 - wt; q[18] *= 1 - wt; }
function carry(dt, cam) {
  const c4 = roofCar(); if (!c4 !== !on4) { if (seen) { P0.copy(LP); Q0.copy(LQ); kb = 0; if (Math.hypot(LP.x - bike.x, LP.z - bike.z) > 8) kb = 1; } else kb = 1; if (c4) { wobA = wobV = rolA = rolV = pw = 0; pv = c4.v || 0; py = lie(c4)[0]; } } on4 = c4;
  if (c4) { wt = 0; me.visible = true; onRoof(c4, dt); glide(dt); return; }
  hold(dt, cam); if (me.visible) glide(dt); else { kb = 1; seen = false; } }
function hold(dt, cam) {
  if (!bike.walk) { wt = 0; onBack(); return; }
  const low = hero.st === 'down' || hero.st === 'up', q = hero.q; wt += ((low ? 0 : 1) - wt) * Math.min(1, dt * 9); if (!low) { const A = hero.am, S = Math.sin(hero.ph), y = { q: new Float32Array(17) }, to = (i, v) => { q[i] += (v - q[i]) * wt; }; y.q[6] = q[6]; arm(y, 1, [-.33, .86, .13]); to(12, 1); to(0, y.q[0]); to(2, y.q[2]); to(4, y.q[4]); to(17, 0); to(1, S * .52 * A); to(3, -.24 - .27 * A); to(5, 0); to(18, 0); }
  if (cam && hero.guard < .05 && Math.hypot(cam.position.x - hero.x, cam.position.z - hero.z) < .45) { const c = cam.matrixWorld.elements, k = (x, y, z) => new T.Vector3(c[0] * x + c[4] * y + c[8] * z, c[1] * x + c[5] * y + c[9] * z, c[2] * x + c[6] * y + c[10] * z); set(k(-.10, .10, -1), k(-.80, .60, 0), k(.40, -.40 + Math.sin(hero.ph * 2) * .010 * hero.am, -.62).add(cam.position)); return; } // 1인칭: 오른쪽 아래. 글자가 보이게 앞면을 안쪽 위로
  const P = p => v3(toWorld(rx(p, .93, q[6]))), c = [-.285, 1.03, .05], o = P(c), y = P([c[0], c[1] + .05, c[2] + 1]).sub(o), z = P([c[0] - 1, c[1], c[2]]).sub(o); set(y, z, o); }
// 싸코스 벽(방 좌표): 가운데, 벽에서 밖으로 보는 방향
export const WALL = { p: [-.41, 1.42, -8.44], n: [-1, 0, 0] }; // 계단참, 가게 유리문 바로 왼쪽: 들어갈 때마다 보인다
function wall() { const b = room.W(0, 0, 0), p = room.W(...WALL.p), n = room.W(...WALL.n).map((v, i) => v - b[i]); set(up, v3(n), O.set(...p)); }
export function drawSign(mode, dt, cam, o = {}) {
  if (!me) return; clock += dt; belt.visible = rack.visible = rope.visible = false; if (mode !== 'carry') { on4 = null; kb = 1; seen = false; } let on = mode !== 'none'; if (mode === 'wall') on = !!room?.in; else if (mode === 'hang') on = !room?.in && (!cam || Math.hypot(cam.position.x - SPOT.sign[0], cam.position.z - SPOT.sign[2]) < 60); me.visible = on; if (!on) { wt = 0; return; }
  if (mode === 'hang') { wt = 0; set(up, Z.set(g.n[0], 0, g.n[1]).clone(), O.set(...SPOT.sign)); } else if (mode === 'pull') pull(dt, o); else if (mode === 'carry') carry(dt, cam); else wall(); }
