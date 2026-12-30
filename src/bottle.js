// 손에 드는 것. 술병: 걸으며 마시고, 거꾸로 쥐고 휘두르고, 맞히면 깨진다. 경찰봉(hero.club): 쓰러진 경찰에게서 줍고 안 부서진다. 병 자리는 주인공 오른손을 그대로 계산해 붙인다(body.js 의 팔 변형과 같은 순서)
import * as T from 'three';
import { mat } from './core.js';
import { bike } from './bike.js';
import { hero, events, BLOW, kit } from './fight.js';
import { drunk } from './drunk.js';
import { sound } from './sound.js';
import { support } from './phys.js';
import { bar, DRINKS, arm, gulp } from './pubowner.js';
import { LABEL } from './pubbar.js';
const { cl, ss } = kit, PI = Math.PI, R = Math.random, mix = (a, b, k) => a + (b - a) * k, UP = -1.45;
// 옆모습 [반지름, 높이], 쥐는 높이(바로/거꾸로), 색, 라벨 [반지름, 아래, 높이]
const SH = { soju: { p: [[.001, 0], [.029, 0], [.0325, .006], [.033, .118], [.029, .142], [.0165, .17], [.0128, .2], [.015, .203], [.015, .214], [.011, .214]], H: .214, g: .085, n: .178, c: [.012, .19, .045], l: [.0334, .03, .075] }, beer: { p: [[.001, 0], [.028, 0], [.031, .006], [.0315, .135], [.027, .16], [.0155, .195], [.0125, .235], [.0145, .238], [.0145, .25], [.011, .25]], H: .25, g: .10, n: .212, c: [.012, .10, .032], l: [.0319, .035, .085] } };
export const VS = `varying vec2 vU;varying vec3 vN;void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
vU=uv;vec4 w=m*vec4(position,1.);vW=w.xyz;vN=mat3(m)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const FS = `/*PLAIN*/varying vec2 vU;varying vec3 vN;uniform vec3 uC;uniform sampler2D uT;uniform float uL;void main(){vec3 V=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,V)<0.)n=-n;vec3 a=uL>.5?texture2D(uT,vU).rgb:uC,L=amb(n)*1.3+loc(vW,n,1.)*1.45;float f=pow(1.-clamp(dot(n,V),0.,1.),4.);vec3 c=a*L*(uL>.5?.9:1.);
 if(uL<.5){vec3 r=reflect(-V,n);c+=a*lmap(vW-V*.15).rgb*.35;c+=L*(.05+.55*f)*(.35+.65*smoothstep(-.1,.6,r.y))+L*1.5*pow(max(dot(n,normalize(V+vec3(-.35,.8,.3))),0.),70.);}
 c=fog(c,vW,cameraPosition);WIREOUT(.8)gl_FragColor=vec4(c,1.);}`;
let scene, grp = null, set = {}, bits, bit = [], bt = 9, floor = 0, sip = -1, cw = 0, flip = 0, rod = -1.2, cool = 0;
export const has = () => !!bar.kind && (bar.seat < 0 || bar.up);
export const initBottle = s => { scene = s; };
function make() {
  grp = new T.Group(); grp.matrixAutoUpdate = false; grp.userData.mv = 1; const none = { value: null }, M = (c, t) => mat(VS, FS, { uniforms: { uC: { value: new T.Vector3(...c) }, uT: t ? { value: t } : none, uL: { value: t ? 1 : 0 } }, side: T.DoubleSide, noShadow: 1 }), add = (g, m, k) => { const o = new T.Mesh(g, m); o.frustumCulled = false; o.visible = false; grp.add(o); (set[k] ||= []).push(o); };
  for (const k in SH) { const s = SH[k], m = M(s.c), V = p => p.map(q => new T.Vector2(...q)); add(new T.LatheGeometry(V(s.p), 28), m, k + 1);
    const cv = document.createElement('canvas'), w = s.l[0] * 2.62, W = 320, H = Math.round(W * s.l[2] / w); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.scale(W, H); LABEL[k](c, W / H); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const lg = new T.CylinderGeometry(s.l[0], s.l[0], s.l[2], 20, 1, true, PI / 2 - 1.31, 2.62); lg.translate(0, s.l[1] + s.l[2] / 2, 0); add(lg, M([1, 1, 1], t), k + 1);
    // 깨진 병: 목과 어깨만 남고 끝이 들쭉날쭉하다
    const cut = s.H * .47, up = s.p.filter(q => q[1] > cut + .03), N = 28, g = new T.LatheGeometry(V([[s.p[3][0] - .003, cut + .012], [s.p[3][0], cut], ...up]), N), p = g.attributes.position, n = up.length + 2, J = Array.from({ length: N }, (_, i) => i % 2 ? .018 + R() * .010 : i % 4 ? -.004 - R() * .012 : -.028 - R() * .024 /* 길고 뾰족한 이빨 */); for (let i = 0; i <= N; i++) for (const q of [0, 1]) p.setY(i * n + q, p.getY(i * n + q) + J[i % N]); g.computeVertexNormals(); add(g, m, k + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.012, -.008, 0, .014, -.006, .002, .001, .016, -.002], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(6, 2)); bits = new T.InstancedMesh(g, M(SH.soju.c), 18); bits.frustumCulled = false; bits.visible = false; bits.userData.mv = 1; bits.matrixAutoUpdate = false; scene.add(grp, bits); }
// ---------- 오른손 위치 ----------
export const rx = (p, y, a) => { const c = Math.cos(a), s = Math.sin(a), Y = p[1] - y; return [p[0], y + c * Y - s * p[2], s * Y + c * p[2]]; }, ry = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]]; };
const angles = () => { const q = hero.q, L = Math.sin(hero.ph); return [mix(-L * .52 * hero.am, q[0], q[12]), mix(-.24 - .27 * hero.am, q[2], q[12])]; };
function toHand(p) { const q = hero.q, wu = q[12], [a, b] = angles(); p = rx(p, 1.10, b); p[0] += .22; p = ry(p, q[17] * wu); p[0] -= .22; p = rx(p, 1.345, a); p[0] += .195; p = ry(p, q[4] * wu); p[0] -= .195; return rx(ry(p, q[7] - .07 * Math.sin(hero.ph) * hero.am * (1 - wu)), .93, q[6]); }
export function toWorld(p) { const q = hero.q, fr = 1 - q[15], r = hero.K[3], c = Math.cos(r), s = Math.sin(r), x = p[0] + Math.sin(hero.ph) * .010 * hero.am * fr, y = p[1] + (Math.abs(Math.cos(hero.ph)) * .032 - .012) * hero.am * fr - q[14]; let v = rx([c * x - s * y, s * x + c * y, p[2]], .15, q[13]); v = ry(v.map(k => k * hero.h), hero.yaw); return [v[0] + hero.x, v[1] + hero.y, v[2] + hero.z]; }
const FIST = [-.238, .79, 0], ma = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), O = new T.Vector3();
// ---------- 마시기 ----------
export const canSip = () => has() && !bar.broken && bar.left > 0 && !hero.dead, label = () => `${DRINKS[bar.kind].name} 병째로 마시기 · 남은 ${bar.left}${bar.kind === 'soju' ? '잔' : '모금'}`;
export function swig() { if (!canSip() || sip >= 0 || hero.st || bike.air || !bike.walk || bike.hold) return; hero.pick = 1; sip = 0; } // 다른 것을 들고 있어도 병을 꺼내 마신다
// ---------- 고른 무기(화면은 arms.js): hero.pick 0 맨손, 1 술병, 3 경찰봉 ----------
export const own = k => k === 0 || k === 1 && !!bar.kind || k === 3 && hero.club;
export function choose(k) { if (!own(k) || k === hero.pick || hero.st === 'blow' || hero.dead) return; hero.pick = k; sip = -1; if (k === 1) sound.clink(.35); }
// 병을 휘둘렀다(n 사람이든 사물이든 맞혔으면 1): 처음 맞히면 깨지고, 헛손질까지 합쳐 WEAR 번 휘두르면 산산조각 나서 맨손이 된다
const WEAR = 20;
events.armed = (n, x, y, z) => { if (!bar.kind || hero.arm === 3) return; const kind = bar.kind, gone = ++bar.uses >= WEAR; if (!gone && (!n || bar.broken)) { if (n) sound.clink(.4); return; } bar.left = 0; bar.broken = !gone; hero.arm = gone ? 0 : 2; if (gone) { bar.kind = ''; bar.uses = 0; sip = -1; hero.pick = 0; } sound.smash(); if (!bits) return; floor = support(bike.x, bike.z, bike.y, .2); bt = 0; bits.visible = true; bits.material.uniforms.uC.value.set(...SH[kind].c); bit = Array.from({ length: 18 }, () => ({ p: [x, y, z], v: [(R() - .5) * 3.4, .4 + R() * 2.4, (R() - .5) * 3.4], r: [R() * 6, R() * 6, R() * 6], w: 6 + R() * 14, s: .6 + R() * 1.1 })); };
const qu = new T.Quaternion(), eu = new T.Euler(), sc = new T.Vector3();
function shards(dt) { if (!bits?.visible) return; bt += dt; if (bt > 6) { bits.visible = false; return; } bit.forEach((b, i) => { if (b.p[1] > floor + .012) { b.v[1] -= 9.8 * dt; for (let k = 0; k < 3; k++) b.p[k] += b.v[k] * dt; b.r[0] += b.w * dt; b.r[1] += b.w * .6 * dt; if (b.p[1] <= floor + .012) { b.p[1] = floor + .012; b.r[0] = PI / 2; b.r[2] = 0; } } ma.compose(O.set(...b.p), qu.setFromEuler(eu.set(...b.r)), sc.setScalar(b.s * Math.min(1, (6 - bt) * 2))); bits.setMatrixAt(i, ma); }); bits.instanceMatrix.needsUpdate = true; }
// ---------- 경찰봉 ----------
const fighting = () => hero.guard > .2 || hero.st === 'blow'; let cg = null;
function makeClub() { // 원점이 쥐는 자리, +y 가 끝
  cg = new T.Group(); cg.matrixAutoUpdate = false; cg.userData.mv = 1; const p = [[.001, -.105], [.012, -.104], [.0152, -.098]]; for (let i = 0; i <= 16; i++) p.push([.0144 + (i % 2) * .0014, -.092 + i * .0115]); p.push([.0135, .096], [.013, .100], [.024, .101], [.025, .106], [.024, .111], [.0128, .113], [.0128, .24], [.0148, .40], [.0150, .515], [.0125, .530], [.001, .534]);
  const o = new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 22), mat(VS, FS, { uniforms: { uC: { value: new T.Vector3(.016, .016, .018) }, uT: { value: null }, uL: { value: 0 } }, side: T.DoubleSide, noShadow: 1 })); o.frustumCulled = false; cg.add(o); scene.add(cg); }
function club(hand, war, low, cam) { let P0, P1, P2; const [a, b] = angles(), fp = cam && Math.hypot(cam.position.x - hero.x, cam.position.z - hero.z) < .45 && hero.guard < .05; cg.visible = hand || !fp; if (!cg.visible) return;
  if (hand) { const wr = war && !low ? rod - a - b : low ? 0 : .5; P0 = toWorld(toHand(FIST)); P1 = toWorld(toHand([FIST[0], FIST[1] - Math.sin(wr), Math.cos(wr)])); P2 = toWorld(toHand([FIST[0] - 1, FIST[1], 0])); }
  else { const q = p => toWorld(rx(ry(p, hero.q[7] * .2), .93, hero.q[6] * .3)); P0 = q([.200, 1.00, -.02]); P1 = q([.250, .03, -.22]); P2 = q([1.2, 1.00, -.02]); } // 왼쪽 허리춤
  Y.set(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]).normalize(); X.set(P2[0] - P0[0], P2[1] - P0[1], P2[2] - P0[2]); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y); O.set(...P0);
  if (fp) { const c = cam.matrixWorld.elements, k = (x, y, z) => new T.Vector3(c[0] * x + c[4] * y + c[8] * z, c[1] * x + c[5] * y + c[9] * z, c[2] * x + c[6] * y + c[10] * z); Y.copy(k(-.22, .86, -.45)).normalize(); X.copy(k(1, 0, 0)); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y); O.copy(cam.position).add(k(.27, -.36 + Math.sin(hero.ph * 2) * .006 * hero.am, -.50)); }
  cg.matrix.makeBasis(X, Y, Z).setPosition(O); cg.updateMatrixWorld(true); }
// ---------- 매 프레임: 주인공 자세가 정해진 다음 ----------
export function pose(dt, cam, intro) {
  shards(dt); if (!own(hero.pick)) hero.pick = 0; const on = has() && !intro && hero.pick === 1, s = hero.q; if (on && !grp && scene) make(); const war = fighting(), low = hero.st === 'down' || hero.st === 'up', stick = hero.club && !intro && bike.walk; if (stick && !cg && scene) makeClub(); hero.arm = !bike.walk || bar.seat >= 0 ? 0 : stick && hero.pick === 3 ? 3 : on ? bar.broken ? 2 : 1 : 0;
  { let r = hero.arm === 2 ? -.7 : -1.2; if (hero.st === 'blow') { const B = BLOW[hero.k], u = hero.t / B.d, h = B.hit, w = ss(u / (h * .5)), t = cl((u - h * .52) / (h * .48)), e = ss((u - h - .2) / (.8 - h)); if (hero.k === 12 || hero.k === 4) r = mix(mix(mix(r, -2.7, w), .40, t), r, e); else if (hero.k >= 13) r = mix(mix(r, -.05, w), r, e); } rod += (r - rod) * Math.min(1, dt * 40); }
  if (cg) { cg.visible = !!stick; if (stick) club(hero.arm === 3, war, low, cam); }
  if (grp) for (const k in set) for (const o of set[k]) o.visible = on && bike.walk && k === bar.kind + (bar.broken ? 2 : 1); if (!on || !bike.walk || !grp) { cw = 0; sip = -1; return; }
  const S = SH[bar.kind], calm = !hero.st && !bike.air && !war && bar.seat < 0; if (!calm) sip = -1; cw += ((calm && !bar.broken ? 1 : 0) - cw) * Math.min(1, dt * 9); if (cw < .003) cw = 0;
  flip += ((war || bar.broken ? 1 : 0) - flip) * Math.min(1, dt * 16); let m = 0;
  if (sip >= 0) { sip += dt; m = ss(sip / .5) * (1 - ss((sip - 1.45) / .5)); if (sip > 1 && cool <= 0) { cool = 1.2; gulp(); } if (sip > 2) sip = -1; } cool -= dt;
  if (cw) { const L = Math.sin(hero.ph), A = hero.am, y = { q: new Float32Array(17) }, to = (i, v) => { s[i] += (v - s[i]) * cw; }; if (m) { s[7] *= 1 - m; s[6] -= .10 * m; }
    to(12, 1); to(0, -.16 - .10 * L * A); to(2, -1.28); to(4, .04); to(17, 0); to(1, L * .52 * A); to(3, -.24 - .27 * A); to(5, 0); to(18, 0);
    if (m) { const h0 = toHand(FIST), M = rx(rx([0, 1.537, .098], 1.48, -s[6] * .65), .93, s[6]), k = S.H - S.g; y.q[6] = s[6]; arm(y, 1, [mix(h0[0], M[0], m), mix(h0[1], M[1] + .30 * k, m), mix(h0[2], M[2] + .012 + .95 * k, m) + Math.sin(PI * m) * .03]); s[0] = mix(s[0], y.q[0], m); s[2] = mix(s[2], y.q[2], m); s[4] = mix(s[4], y.q[4], m); } }
  // 손목: 바로 들면 병이 서고, 거꾸로 쥐면 병 몸통이 휘두르는 쪽을 향한다
  const [a, b] = angles();
  let th = mix(mix(UP, -3.44, m) - s[6], rod + PI, flip); if (bar.broken && !war) th = a + b + .55 + PI; if (low) th = a + b + flip * PI; const wr = th - a - b, g = mix(S.g, S.n, flip), P0 = toWorld(toHand(FIST)), P1 = toWorld(toHand([FIST[0], FIST[1] - Math.sin(wr), Math.cos(wr)])), P2 = toWorld(toHand([FIST[0] - 1, FIST[1], 0]));
  Y.set(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]).normalize(); X.set(P2[0] - P0[0], P2[1] - P0[1], P2[2] - P0[2]); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y); O.set(...P0).addScaledVector(Y, -g);
  if (cam && Math.hypot(cam.position.x - hero.x, cam.position.z - hero.z) < .45 && hero.guard < .05) { const c = cam.matrixWorld.elements, k = (x, y, z) => new T.Vector3(c[0] * x + c[4] * y + c[8] * z, c[1] * x + c[5] * y + c[9] * z, c[2] * x + c[6] * y + c[10] * z), t = m * 1.5; Y.copy(k(-.10 * (1 - m), Math.cos(t), Math.sin(t))).normalize(); X.copy(k(-.5, 0, .86)); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y); if (bar.broken) { Y.negate(); Z.negate(); } O.copy(cam.position).add(k(mix(.20, .01, m), mix(-.27, -.13, m) + (bar.broken ? .22 : 0) + Math.sin(hero.ph * 2) * .006 * hero.am, mix(-.46, -.30, m))); } // 1인칭: 화면 오른쪽 아래
  grp.matrix.makeBasis(X, Y, Z).setPosition(O); grp.updateMatrixWorld(true);
}
