// 의뢰 연출: 바닥의 의뢰 원, 짧은 컷신(검은 띠·자막·컷마다 바뀌는 카메라), 의뢰 시작·완료 화면
import * as T from 'three';
import { U, TOUCH } from './core.js';
import { uPx } from './props.js';
import { bike } from './bike.js';
import { ch } from './chase.js';
import { hero } from './fight.js';
import { sound } from './sound.js';
import { bar, MEET, roomW, roomA, ownerHead, nod } from './pubowner.js';
const $ = s => document.querySelector(s), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, B = document.body.classList;
const calm = matchMedia('(prefers-reduced-motion:reduce)'), GAP = .4 /* 시작 직후 누름은 무시 */, LONG = .65 /* 이만큼 누르고 있으면 전체 건너뛰기 */;
export const scene = { on: false, i: 0, build, ring, play, step, skip, card };
// ---------- 의뢰 원 ----------
let mk = null, mt = null, vis = 0, at = null, clock = 0;
function build(s) {
  const V = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', M = fs => new T.ShaderMaterial({ uniforms: mt, vertexShader: V, fragmentShader: 'varying vec2 v;uniform float a,t;' + fs, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
  mt = { a: { value: 0 }, t: { value: 0 } }; const g = new T.PlaneGeometry(2.4, 2.4); g.rotateX(-Math.PI / 2); const c = new T.CylinderGeometry(1, 1, 1, 48, 1, true); c.translate(0, .5, 0);
  const fl = new T.Mesh(g, M('void main(){float r=length(v-.5)*2.4,w=fwidth(r)*1.2;float k=smoothstep(.055+w,.02,abs(r-.95))+.16*smoothstep(1.,.25,r)*step(r,1.)+.22*smoothstep(1.2,.95,r)*step(.95,r);gl_FragColor=vec4(vec3(1.,.50,.12)*k*a*(.85+.15*sin(t*2.6)),1.);}'));
  const cy = new T.Mesh(c, M('void main(){float k=pow(1.-v.y,2.2)*.30;gl_FragColor=vec4(vec3(1.,.46,.10)*k*a*(.85+.15*sin(t*2.6)),1.);}'));
  mk = new T.Group(); mk.add(fl, cy); mk.visible = false; for (const m of [mk, fl, cy]) { m.userData.mv = 1; m.frustumCulled = false; m.renderOrder = 9; } s.add(mk);
}
// p 는 세계좌표 바닥점. 실내에서는 사람 하나 크기, 밖에서는 차로 들어설 수 있는 크기
function ring(p, dt = 0, r = U.uIn.value ? .40 : 1.7) {
  if (!mk) return; if (p) at = [p[0], p[1], p[2], r]; if (!at) return; vis += ((p ? 1 : 0) - vis) * Math.min(1, dt * 7); if (!p && vis < .02 || scene.on) { mk.visible = false; if (!p) { vis = 0; at = null; } return; }
  clock += calm.matches ? 0 : dt; mk.visible = true; mk.position.set(at[0], at[1] + .025, at[2]); mk.scale.set(at[3], at[3] > 1 ? .9 : .34, at[3]); mt.a.value = vis; mt.t.value = clock; mk.updateMatrixWorld(true);
}
// ---------- 컷신 ----------
let S = [], fin = null, t = 0, T0 = 0, end = 0, f0 = 0, held = 0, press = false, wasHold = false;
const pA = new T.Vector3(), pB = new T.Vector3(), m4 = new T.Matrix4(), up = new T.Vector3(0, 1, 0);
const len = q => q.dur || Math.max(3, 2 + (q.text || '').length * .1);
// ---------- 걸어 들어가기: shots[0].walk = 세계좌표 점들. 지금 자리에서 그 길을 걸어 마지막 점(shots.stand)에 선다 ----------
const PACE = 1.25, WAIT = .7 /* 부르는 소리를 듣고 발을 떼기까지 */; let wk = null;
function stand() { const p = S.stand; wk = null; if (p) Object.assign(bike, { x: p[0], y: p[1], z: p[2], yaw: p[3], face: p[3], wx: 0, wz: 0, vy: 0, v: 0 }); }
function setWalk(q) { const P = [[bike.x, bike.y, bike.z], ...q.walk], D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2])); wk = { P, D, L: D[D.length - 1], s: 0, v: 0, ph: bike.ph, x: bike.x, z: bike.z }; end = WAIT + wk.L / PACE + 1.5; }
function walk(dt) { // 모서리는 조금 앞의 점을 보고 걸어 둥글게 돈다
  const w = wk, at_ = s => { let i = 1; while (i < w.D.length - 1 && w.D[i] < s) i++; const k = cl((s - w.D[i - 1]) / (w.D[i] - w.D[i - 1] || 1)), a = w.P[i - 1], b = w.P[i]; return a.map((v, n) => v + (b[n] - v) * k); }, rem = w.L - w.s;
  w.v += ((t < WAIT || rem < .02 ? 0 : Math.min(PACE, .25 + rem * 2)) - w.v) * Math.min(1, dt * 6); w.s = Math.min(w.L, w.s + w.v * dt); const p = at_(w.s), e = 1 - Math.exp(-dt * 7), ox = w.x, oz = w.z; w.x += (p[0] - w.x) * e; w.z += (p[2] - w.z) * e; const vx = (w.x - ox) / Math.max(dt, 1e-3), vz = (w.z - oz) / Math.max(dt, 1e-3), v = Math.hypot(vx, vz); w.ph += v * dt * 4.6;
  const last = rem < .25 && v < .5, a = last ? S.stand[3] : v > .15 ? Math.atan2(vx, vz) : bike.face; bike.face += Math.atan2(Math.sin(a - bike.face), Math.cos(a - bike.face)) * Math.min(1, dt * (last ? 5 : 8)); Object.assign(bike, { x: w.x, y: p[1], z: w.z, wx: v > .1 ? vx : 0, wz: v > .1 ? vz : 0, vy: 0, v: 0, ph: w.ph, yaw: bike.face }); }
function line() { const q = S[scene.i], e = $('#cut p'); t = 0; end = len(q); if (q.walk) setWalk(q); else if (scene.i === 0 || wk) stand(); e.children[0].textContent = q.who || ''; e.children[1].textContent = q.text || ''; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); if (q.text) nod(); }
// shots.stand = [x,y,z,방향] 이 있으면 주인공을 그 자리에 세운다(ownerShots 가 넣어 준다)
function play({ shots, done }) {
  if (scene.on || !shots?.length) return; S = shots; fin = done || null; scene.on = true; scene.i = 0; T0 = 0; f0 = 0; held = 0; press = false; wasHold = bike.hold; bike.hold = true; bike.v = 0; bike.run = false;
  cd = 0; $('#card').hidden = true; B.add('cut'); $('#cut').hidden = false; $('#cut i').textContent = TOUCH ? '누르면 다음 · 길게 누르면 건너뛰기' : 'F 다음 · Esc 건너뛰기'; bar.cut = shots[0].walk ? 0 : 1; line();
}
function close(ok) { if (wk) ok ? stand() : wk = null; bike.wx = bike.wz = 0; scene.on = false; B.remove('cut'); $('#cut').hidden = true; bar.cut = 0; bike.hold = ok ? wasHold : false; ch.snap = true; S = []; const f = fin; fin = null; if (ok) f?.(); }
function next() { if (++scene.i >= S.length) close(true); else line(); }
function skip(all) { if (!scene.on || T0 < GAP) return; if (all) close(true); else next(); }
function step(dt, cam) {
  cardStep(dt); if (!scene.on) { if (f0) { fovTo(cam, f0); f0 = 0; } return; } if (hero.dead) { close(false); return; }
  f0 ||= cam.fov; T0 += dt; t += dt; if (press && (held += dt) > LONG) { press = false; skip(true); if (!scene.on) return; } if (t > end) { next(); if (!scene.on) return; }
  if (wk) walk(dt); const q0 = S[scene.i], q = wk && q0.cams ? { ...q0, ...q0.cams[wk.s < q0.turn ? 0 : 1], at: wk.s < q0.turn ? [bike.x, bike.y + 1.25, bike.z] : q0.cams[1].at } : q0, k = calm.matches || !q.to ? 0 : ss(t / end * .9 + .05); bar.cut = wk ? 0 /* 이리 오라고 손짓 */ : q.text && t < end - .7 ? 2 : 1; pA.set(...q.cam); if (k) pA.lerp(pB.set(...q.to), k); cam.position.copy(pA); m4.lookAt(pA, pB.set(...q.at), up); cam.quaternion.setFromRotationMatrix(m4); const h = Math.tan((q.fov || 38) * Math.PI / 360) * Math.max(1, .8 / cam.aspect); fovTo(cam, Math.min(78, Math.atan(h) * 360 / Math.PI)); // 세로 화면은 넓게
}
function fovTo(cam, f) { if (Math.abs(cam.fov - f) < .01) return; uPx.value *= Math.tan(cam.fov * Math.PI / 360) / Math.tan(f * Math.PI / 360); cam.fov = f; cam.updateProjectionMatrix(); }
const GO = /^(KeyF|Space|Enter|NumpadEnter)$/;
addEventListener('keydown', e => { if (!scene.on || e.metaKey || e.ctrlKey || e.code === 'KeyM') return; e.stopImmediatePropagation(); if (GO.test(e.code) || e.code === 'Escape') e.preventDefault(); if (e.repeat) return; if (e.code === 'Escape') skip(true); else if (GO.test(e.code)) { held = 0; press = true; skip(false); } }, true);
addEventListener('keyup', e => { if (GO.test(e.code)) press = false; }, true); addEventListener('blur', () => { press = false; });
{ const o = $('#cut'); for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click', 'touchstart']) o.addEventListener(k, e => { e.stopPropagation(); if (k === 'pointerdown') { held = 0; press = true; skip(false); } else if (k === 'pointerup' || k === 'pointercancel') press = false; }, { passive: k === 'touchstart' }); }
// ---------- 시작·완료 화면 ----------
let cd = 0; const CARD = 3.5;
function card(title, sub = '', money = '') { const e = $('#card'); e.children[0].textContent = money ? '' : '새 의뢰'; e.children[1].textContent = title; e.children[2].textContent = sub; e.children[3].textContent = money; e.classList.toggle('win', !!money); e.hidden = false; e.classList.remove('off'); cd = CARD; if (money) { sound.clink(1.4); setTimeout(() => sound.clink(.8), 170); } else sound.door(.6); }
function cardStep(dt) { if (cd <= 0) return; cd -= dt; const e = $('#card'); if (cd < .45) e.classList.add('off'); if (cd <= 0) e.hidden = true; }
// ---------- 사장님과 이야기하는 카메라 자리(방 좌표 → 세계좌표) ----------
const V = { // cam, to, at, fov
  wide: [[3.05, 1.78, -5.55], [2.75, 1.70, -5.20], [1.38, 1.22, -3.45], 36], over: [[2.62, 1.76, -3.92], [2.50, 1.74, -3.86], [1.02, 1.42, -3.32], 34],
  face: [[1.82, 1.60, -3.98], [1.72, 1.59, -3.90], [.98, 1.51, -3.34], 35], side: [[1.27, 1.62, -5.45], [1.27, 1.60, -5.15], [1.47, 1.36, -3.33], 34], hero: [[.42, 1.68, -3.86], [.48, 1.67, -3.80], [1.90, 1.46, -3.30], 34] };
const WALK = [[1.5, -7.55], [2.5, -7.2], [2.62, -6.3], [2.6, -4.2], [2.3, -3.55]]; // 유리문 안쪽 → 바 모서리를 돌아 → 의자 뒤 통로 → 바 끝
export function ownerShots(lines) { // 첫 줄은 부르는 말: 주인공이 문에서 바 끝까지 걸어가는 동안 나온다. 나머지는 마주 서서
  const mid = ['over', 'side', 'face', 'hero'], n = lines.length, r = lines.map((text, i) => { const v = V[i === 1 && n > 2 ? 'wide' : i === n - 1 ? 'face' : mid[(i + 2) % 4]]; return { who: '사장님', text, cam: roomW(...v[0]), to: roomW(...v[1]), at: roomW(...v[2]), fov: v[3] }; });
  r.stand = [...roomW(MEET.x, 0, MEET.z), MEET.yaw + roomA()]; const a = roomW(2.95, 1.62, -5.0), b = roomW(2.95, 1.75, -7.7); // 앞에서 들어오는 모습 → 뒤에서 사장님께 다가가는 모습
  Object.assign(r[0], { walk: [...WALK.map(p => roomW(p[0], 0, p[1])), r.stand.slice(0, 3)], turn: 2.8, cams: [{ cam: a, to: a, fov: 40 }, { cam: b, to: roomW(2.85, 1.7, -7.1), at: roomW(1.55, 1.25, -3.5), fov: 40 }] }); return r;
}
