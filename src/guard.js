// 국제관 지하주차장 경비원: 손전등을 들고 안팎을 돈다. 바닥에 비친 불빛이 곧 보는 범위다
import * as T from 'three';
import { hex } from './core.js';
import { F } from './body.js';
import { solo, person } from './solo.js';
import { arm } from './pubowner.js';
import { bike } from './bike.js';
import { floorAt } from './floor.js';
import { garXZ, garAB } from './garcars.js'; import { GAR } from './garhole.js';
import { gather, deepest, exz, sweep, phys, room } from './phys.js';
import { hash } from './people.js';
const PI = Math.PI, hyp = Math.hypot, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// 도는 길 [a, b, 멈춰 둘러보는 초]: 맨 안쪽 → 통로 → 진입로 → 광장 → 승강기 앞 → 통로
const MID = -8.4, LAP = [[-21.6, MID, 4], [-12.6, MID, 1.6], [-1, MID], [4.6, -7.2], [5.9, .8], [5.9, 15.5], [5.2, 18.8], [-2, 19.2, 3.5], [5.2, 18.8], [5.9, 15.5], [5.9, .8], [6.4, -7], [12.6, MID, 3], [4, MID], [-6.8, MID, 1.6], [-14, MID]];
const PACE = 1.35, RUN = 3.8, R0 = 10 /* 불빛이 닿는 거리 */, HALF = .47 /* 보는 각의 절반 */, NR = 13, NJ = 7;
const me = person({ h: 1.0, w: 1.10, F: [1 << F.cap | 1 << F.shorthair, 41, .99, .5], J: [...hex('#141d33'), .06], P: [...hex('#11151f'), .5], K: [...hex('#10182b'), 0] });
let S = null, cone = null, pool = null, gl = null, clock = 0, st = 'lap', i = 0, hold = 0, stop = 0, rT = 0, aim = null, way = null; const ray = new Float32Array(NR).fill(R0);
export const guard = { get on() { return me.on; }, get x() { return me.x; }, get z() { return me.z; }, sees: false, low: false /* 주인공이 숨어 몸을 낮췄다 */, radio: false, mouth: () => [me.x, me.y + 2.0, me.z], build, reset, halt, chase, calm, step };
function torch(g) { const W = [1, 1, 1], x = -.243; g.tag = [3, 12, -1, 0]; g.tube([x, .84, .036], [x, .66, .036], .015, .015, 10, W, 0, true); g.tube([x, .665, .036], [x, .625, .036], .016, .025, 12, W, 0, true); g.tag = [3, 13, -1, 0]; g.tube([x, .626, .036], [x, .622, .036], .021, .021, 12, W, 0, true); // 손전등
  g.tag = [0, 12, -1, 0]; g.box(.105, 1.245, .150, .045, .105, .028, W); g.tube([.118, 1.345, .150], [.118, 1.43, .148], .004, .003, 6, W); g.tag = [0, 13, -1, 0]; g.box(-.095, 1.285, .146, .075, .030, .008, W); } // 어깨 무전기와 이름표 자리(글자 없음)
function build(scene) {
  if (S) return; S = solo(scene, me, torch);
  const V = 'attribute float k;varying float q;varying vec3 n,e;void main(){q=k;vec4 m=modelMatrix*vec4(position,1.);n=mat3(modelMatrix)*normal;e=cameraPosition-m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}', M = (f, o) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying float q;varying vec3 n,e;void main(){' + f + '}', transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, ...o });
  const add = m => { m.userData.mv = 1; m.frustumCulled = false; m.visible = false; m.renderOrder = 8; m.matrixAutoUpdate = false; scene.add(m); return m; };
  const c = new T.CylinderGeometry(1.25, .022, 5.4, 28, 6, true).translate(0, 2.7, 0).rotateX(PI / 2), p = c.attributes.position, kk = new Float32Array(p.count); for (let j = 0; j < p.count; j++) kk[j] = 1 - p.getZ(j) / 5.4; c.setAttribute('k', new T.BufferAttribute(kk, 1));
  cone = add(new T.Mesh(c, M('float f=pow(abs(dot(normalize(n),normalize(e))),1.6);gl_FragColor=vec4(vec3(1.,.95,.82)*.085*q*q*f,1.);')));
  const g = new T.BufferGeometry(), ix = []; for (let a = 0; a < NR - 1; a++) for (let b = 0; b < NJ - 1; b++) { const o = a * NJ + b; ix.push(o, o + 1, o + NJ, o + NJ, o + 1, o + NJ + 1); } g.setIndex(ix); g.setAttribute('position', new T.BufferAttribute(new Float32Array(NR * NJ * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('k', new T.BufferAttribute(new Float32Array(NR * NJ), 1).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(NR * NJ * 3).fill(.577), 3));
  pool = add(new T.Mesh(g, M('gl_FragColor=vec4(vec3(1.,.94,.80)*q,1.);', { polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 })));
  gl = add(new T.Mesh(new T.PlaneGeometry(.34, .34), new T.ShaderMaterial({ vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;vec4 p=viewMatrix*vec4(modelMatrix[3].xyz,1.);p.xy+=position.xy;p.z+=.05;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v;void main(){float r=length(v);gl_FragColor=vec4(vec3(1.,.95,.84)*(pow(max(0.,1.-r),3.)*1.6),1.);}', transparent: true, depthWrite: false, blending: T.AdditiveBlending }))); }
function put(a, b) { [me.x, me.z] = garXZ(a, b); me.y = floorAt(me.x, me.z, b > 0 ? 1e9 : 60.7); }
function reset() { st = 'lap'; i = 1; hold = 0; stop = 0; aim = way = null; guard.sees = guard.radio = false; put(LAP[0][0], LAP[0][1]); me.yaw = 0; me.v = 0; } // 안쪽에서 나가려는 참에 시작한다
function halt(t) { if (st === 'run') return; st = 'halt'; stop = t; }
function chase(fn, radio = true) { st = 'run'; aim = fn; guard.radio = radio; way = null; }
function calm() { if (st === 'lap') return; st = 'lap'; aim = null; guard.radio = false; let b = 1e9; LAP.forEach((p, n) => { const [x, z] = garXZ(p[0], p[1]), d = hyp(x - me.x, z - me.z); if (d < b) { b = d; i = n; } }); }
function hide() { S.hide(); cone.visible = pool.visible = gl.visible = false; guard.sees = false; }
function go(x, z, v, dt) { const a = x - me.x, b = z - me.z, l = hyp(a, b), m = Math.min(l, v * dt); me.v += (v - me.v) * Math.min(1, dt * 7); if (l > .001) { me.x += a / l * m; me.z += b / l * m; me.yaw += wrap(Math.atan2(a, b) - me.yaw) * Math.min(1, dt * (v > 2 ? 10 : 5)); } me.ph += me.v * dt * (me.v > 2.4 ? 2.75 : 4.6) / me.h; return l < .25; }
const rest = dt => { me.v *= Math.exp(-dt * 9); };
function next(T_) { // 쫓아갈 때 거쳐 갈 곳: 진입로 벽과 세워 둔 차 줄을 가로지르지 않는다
  const [ga, gb] = garAB(me.x, me.z), [ta, tb] = garAB(T_[0], T_[1]), zone = (a, b) => b < .4 && b > -17 && a > -25 && a < 17 && Math.abs(me.y - 60.7) < 2.2 ? 0 : b >= .4 && b < 16.6 && a > -.4 && a < 8 ? 1 : 2, g = zone(ga, gb), t = tb < .4 && Math.abs(floorAt(T_[0], T_[1], bike.y) - 60.7) > 1 ? 2 : zone(ta, tb), row = b => Math.abs(b - MID) > 2.8, mouth = ga > .4 && ga < 7.2 && gb > MID;
  if (g === 2) return t === 2 ? T_ : hyp(ga - 5.9, gb - 17.2) > 1 && gb > 16.6 ? garXZ(5.9, 16.9) : garXZ(5.9, 15.4); // 밖에서 진입로로
  if (g === 1) return t === 1 ? T_ : t === 0 ? garXZ(5.2, -1) : garXZ(5.9, 17.6);
  if (t !== 0) return mouth ? garXZ(5.9, 1.4) : row(gb) ? garXZ(ga, MID) : garXZ(4.6, MID + .8); // 안에서 밖으로
  if (Math.abs(ga - ta) < 1.6) return T_; return row(gb) ? garXZ(ga, mouth ? MID + 1 : MID) : row(tb) ? garXZ(ta, MID) : T_; }
const heroFloor = () => bike.car ? 1.0 : guard.low ? .62 : 1.25;
function look() { // 불빛 끝을 벽과 차에 맞춰 자르고, 그 안에 주인공이 있는지 본다
  const y = me.y + 1.55; for (let n = 0; n < NR; n++) { const a = me.yaw + (n / (NR - 1) - .5) * 2 * HALF, x = me.x + Math.sin(a) * R0, z = me.z + Math.cos(a) * R0; ray[n] = Math.max(.9, R0 * sweep(me.x, y, me.z, x, floorAt(x, z, me.y) + .45, z, .04)); }
  const dx = bike.x - me.x, dz = bike.z - me.z, d = hyp(dx, dz); guard.sees = false; if (d > (bike.car ? 15 : R0 + .5) || room.on || Math.abs(bike.y - me.y) > 3.2) return; if (d > 1.7 && Math.abs(wrap(Math.atan2(dx, dz) - me.yaw)) > HALF + .03) return;
  phys.skip = bike.car; const t = sweep(me.x, me.y + 1.62, me.z, bike.x, bike.y + heroFloor(), bike.z, .04); phys.skip = null; guard.sees = t * d > d - .45; }
function step(dt, cam) {
  if (!S) return; const C = cam.position || cam, [gx, gz] = garXZ(4, 4), far = hyp(bike.x - gx, bike.z - gz) > 150 || room.on; if (far) { if (me.on) { me.on = false; hide(); } return; } if (!me.on) { me.on = true; reset(); }
  clock += dt; me.ex = me.ez = 0; const w = S.want, r = { q: w }; w.fill(0); w[12] = 1; let yaw = null;
  if (st === 'lap') { if (hold > 0) { hold -= dt; rest(dt); yaw = me.base + Math.sin(clock * 1.05) * .75; } else { const p = LAP[i], [x, z] = garXZ(p[0], p[1]); if (go(x, z, PACE, dt)) { if (p[2]) { hold = p[2]; me.base = me.yaw; } i = (i + 1) % LAP.length; } } }
  else if (st === 'halt') { rest(dt); yaw = Math.atan2(bike.x - me.x, bike.z - me.z); if ((stop -= dt) < 0) calm(); }
  else { const T_ = aim(), d = hyp(T_[0] - me.x, T_[1] - me.z); if (d < 2.5) { rest(dt); yaw = Math.atan2(T_[0] - me.x, T_[1] - me.z); } else { const [x, z] = next(T_); go(x, z, RUN, dt); } }
  if (yaw !== null) me.yaw += wrap(yaw - me.yaw) * Math.min(1, dt * 4.5);
  if (st !== 'lap') { gather(me.x, me.z, .8, me.y + .35, me.y + 1.6, null, null); for (let k = 0; k < 2; k++) { if (deepest(me.x, me.z, .28) < .002) break; const [x, z] = exz(); me.x += x; me.z += z; } } // 기둥과 차를 돌아간다
  me.y += (floorAt(me.x, me.z, me.y) - me.y) * Math.min(1, dt * 12); if ((rT -= dt) < 0) { rT = .1; look(); }
  const sw = Math.sin(me.ph) * .13 * cl(me.v / 1.4); arm(r, 1, [-.20, 1.10 + .012 * Math.sin(me.ph * 2), .36]); if (guard.radio && st === 'run') arm(r, -1, [.13, 1.44, .17]); else arm(r, -1, [.28, .90, .06 - sw]); w[6] = me.v > 2 ? .15 : .03;
  if (hyp(C.x - me.x, C.z - me.z) > 170) return hide(); S.draw(dt);
  // 손전등 불빛
  const s = Math.sin(me.yaw), c = Math.cos(me.yaw), hx = me.x - c * .20 + s * .58, hz = me.z + s * .20 + c * .58, hy = me.y + 1.10, pt = -.17, cp = Math.cos(pt), sp = Math.sin(pt), E = cone.matrix.elements, L = cl(ray[NR >> 1] / 5.4, .2, 1); // 가까운 벽에 막히면 짧아진다
  E.set([c * L, 0, -s * L, 0, -s * sp * L, cp * L, -c * sp * L, 0, s * cp * L, sp * L, c * cp * L, 0, hx, hy, hz, 1]); gl.matrix.elements.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, hx, hy, hz, 1]);
  const P = pool.geometry.attributes.position, K = pool.geometry.attributes.k; let o = 0; for (let n = 0; n < NR; n++) { const u = (n / (NR - 1) - .5) * 2, a = me.yaw + u * HALF, S1 = Math.sin(a), C1 = Math.cos(a), D = ray[n]; for (let j = 0; j < NJ; j++) { const q = 1.0 + (D - 1.0) * j / (NJ - 1), x = me.x + S1 * q, z = me.z + C1 * q; P.array[o * 3] = x; P.array[o * 3 + 1] = floorAt(x, z, me.y) + .035; P.array[o * 3 + 2] = z; const t = q / R0; K.array[o++] = .15 * cl((t - .10) * 6) * (1 - t) ** .8 * (1 - Math.abs(u) ** 3); } } P.needsUpdate = K.needsUpdate = true;
  for (const m of [cone, pool, gl]) { m.visible = true; m.matrixWorld.copy(m.matrix); } }
