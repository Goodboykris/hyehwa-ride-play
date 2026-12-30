// 지하 기계실에서 움직이는 것들: 철문, 매달려 흔들리는 전구, 접이식 의자, 노트북 화면(모형은 garage.js 의 boilerRoom)
import * as T from 'three';
import { G, propMat, reg, U } from './core.js';
import { GAR, ROOM } from './garhole.js';
import { garXZ } from './garcars.js';
import { phys } from './phys.js';
import { sound } from './sound.js';
const F0 = GAR.y0, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), HA = GAR.A0 - .09 /* 문짝이 달린 줄 */, WIRE = 62.93 - ROOM.LY;
export const CHAIR = [-29.55, -8.3], DESK = [-29.55, -7.42] /* 책상 앞에 당겨 앉은 자리 */, DOORF = garXZ(GAR.A0 + .85, ROOM.D) /* 문 앞 */;
const YA = Math.atan2(GAR.rx, GAR.rz) /* +a 를 보는 방향 */;
export const yawA = YA, yawB = Math.atan2(-GAR.rz, GAR.rx) /* +b(책상 쪽)를 보는 방향 */;
export const boiler = { k: 0 /* 0 닫힘, 1 열림 */, open: false, sway: 0, build, step, kick, chair, screen };
let door = null, lamp = null, seat = null, scr = null, cx = null, tex = null, seen = '', ax = 0, ab = 0, va = 0, vb = 0, blink = 0, clk = 0; const [x0, z0] = garXZ(HA, ROOM.D - .5), [x1, z1] = garXZ(HA, ROOM.D + .5), bar = { x0, z0, x1, z1, y: F0 };
const add = (scene, m, reg_ = true) => { if (reg_) reg(m); m.frustumCulled = false; m.userData.mv = 1; m.visible = false; scene.add(m); return m; };
function build(scene) {
  if (door) return; phys.bars.push(bar); const mt = propMat({ side: T.DoubleSide });
  { const g = new G(), c = [.20, .27, .25], d = [.16, .22, .20]; g.box(.5, .012, 0, .985, 2.02, .045, c); for (const z of [-.026, .026]) { g.box(.5, .22, z, .72, .62, .008, d); g.box(.5, 1.08, z, .72, .72, .008, d); g.box(.90, .96, z * 1.5, .05, .16, .018, [.62, .63, .60]); g.tube([.90, 1.06, z], [.90, 1.06, z * 3], .013, .013, 8, [.66, .67, .64], 0, true); g.tube([.90, 1.06, z * 3], [.79, 1.06, z * 3], .012, .010, 8, [.66, .67, .64], 0, true); } for (const y of [.25, 1.0, 1.75]) g.tube([0, y, 0], [0, y + .1, 0], .018, .018, 8, [.45, .46, .44], 0, true); door = add(scene, new T.Mesh(g.geo(), mt)); }
  { const g = new G(); g.tube([0, 0, 0], [0, -WIRE + .10, 0], .006, .006, 6, [.03, .03, .03]); g.tube([0, -WIRE + .16, 0], [0, -WIRE + .06, 0], .030, .034, 12, [.05, .05, .055], 0, true); g.tube([0, -WIRE + .10, 0], [0, -WIRE - .02, 0], .05, .19, 20, [.10, .16, .13]); g.tube([0, -WIRE + .05, 0], [0, -WIRE - .015, 0], .028, .034, 12, [1, .74, .40], -3.2, true); lamp = add(scene, new T.Mesh(g.geo(), mt)); lamp.matrixAutoUpdate = false; }
  { const g = new G(), s = [.42, .44, .46], p = [.13, .16, .20]; g.box(0, .435, .01, .42, .03, .40, p); g.box(0, .66, -.215, .40, .20, .022, p); for (const q of [-1, 1]) { g.tube([q * .205, 0, .20], [q * .205, .88, -.225], .011, .011, 7, s, 0, true); g.tube([q * .185, 0, -.22], [q * .185, .45, .16], .011, .011, 7, s, 0, true); } g.tube([-.205, .06, .172], [.205, .06, .172], .009, .009, 6, s); g.tube([-.185, .06, -.17], [.185, .06, -.17], .009, .009, 6, s); g.tube([-.205, .88, -.225], [.205, .88, -.225], .011, .011, 7, s); seat = add(scene, new T.Mesh(g.geo(), mt)); chair(...CHAIR, YA, 0); }
  { const c = document.createElement('canvas'); c.width = 320; c.height = 200; cx = c.getContext('2d'); tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const g = new G().box(0, -.10, -.008, .34, .225, .012, [.20, .21, .22]).geo(), [x, z] = garXZ(-29.55, -6.76), lid = add(scene, new T.Mesh(g, mt)); // 노트북 뚜껑과 화면
    scr = add(scene, new T.Mesh(new T.PlaneGeometry(.31, .195), new T.ShaderMaterial({ uniforms: { m: { value: tex }, k: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D m;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(m,v).rgb*k+vec3(.006),1.);}' })), false); scr.lid = lid;
    for (const [m, d] of [[lid, 0], [scr, .003]]) { m.position.set(x + GAR.rz * d, F0 + .866, z - GAR.rx * d); m.rotation.set(-.26, yawB + Math.PI, 0, 'YXZ'); m.updateMatrixWorld(true); } }
}
function chair(a, b, yaw, tilt = 0) { if (!seat) return; const [x, z] = garXZ(a, b); seat.position.set(x, F0, z); seat.rotation.set(0, yaw, tilt, 'YXZ'); seat.updateMatrixWorld(true); }
function kick(da, db) { va += da; vb += db; if (Math.random() < .35) blink = .22; } // 때릴 때마다 전구가 흔들린다
// 성적 입력 화면. 학교 이름도 학생 이름도 적지 않는다
function screen(mode, p = 0) {
  const key = mode + Math.floor(p * 25); if (!cx || key === seen) return; seen = key; scr.material.uniforms.k.value = mode === 'off' ? 0 : .85; const c = cx, t = (s, x, y, h, col, al = 'left', w = 700) => { c.font = `${w} ${h}px "Apple SD Gothic Neo","Noto Sans KR",sans-serif`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  c.fillStyle = mode === 'low' ? '#ffe3df' : '#f2f5f3'; c.fillRect(0, 0, 320, 200); c.fillStyle = '#2f6f62'; c.fillRect(0, 0, 320, 34); t('성적 입력', 14, 18, 18, '#ffffff'); c.fillStyle = '#d5dbd8'; c.fillRect(14, 48, 292, 26); t('학생', 24, 62, 14, '#30383a'); t('기존', 150, 62, 14, '#30383a', 'center'); t('변경', 256, 62, 14, '#30383a', 'center');
  t('○○○', 24, 104, 20, '#22282a'); t('C+', 150, 104, 26, '#8b9391', 'center'); t('→', 203, 104, 22, '#8b9391', 'center'); t(mode === 'low' ? 'C+' : 'A+', 256, 104, 34, mode === 'low' ? '#c8342a' : '#1f8a5a', 'center');
  if (mode === 'done') { c.fillStyle = '#1f8a5a'; c.fillRect(60, 146, 200, 36); t('저장되었습니다', 160, 165, 18, '#ffffff', 'center'); } else { c.fillStyle = '#d5dbd8'; c.fillRect(24, 158, 272, 14); c.fillStyle = mode === 'low' ? '#c8342a' : '#1f8a5a'; c.fillRect(24, 158, 272 * cl(p), 14); }
  tex.needsUpdate = true; }
function step(dt, cam) {
  if (!door) return; const C = cam.position || cam, on = Math.hypot(C.x - GAR.x, C.z - GAR.z) < 62 && C.y < F0 + 9, k0 = boiler.k; boiler.k = cl(boiler.k + dt * (boiler.open ? 2.2 : -2.6)); if (k0 !== boiler.k && (k0 === 0 || boiler.k === 0)) sound.door(boiler.k === 0 ? 1.1 : .5); bar.y = boiler.k > .45 ? 99 : F0;
  va += (-ax * 27 - va * .8) * dt; vb += (-ab * 27 - vb * .8) * dt; ax = cl(ax + va * dt, -.5, .5); ab = cl(ab + vb * dt, -.5, .5); blink -= dt; clk += dt; const lit = U.uGarL.value * (blink > 0 ? (Math.floor(clk * 34) % 2 ? .35 : .8) : 1); U.uGarS.value.set(ax * WIRE, ab * WIRE, lit);
  for (const m of [door, lamp, seat, scr, scr.lid]) m.visible = on; if (!on) return;
  { const e = boiler.k * boiler.k * (3 - 2 * boiler.k) * 1.72, c = Math.cos(e), s = Math.sin(e), dx = -GAR.rz * c - GAR.rx * s, dz = GAR.rx * c - GAR.rz * s; door.position.set(x0, F0, z0); door.rotation.set(0, Math.atan2(-dz, dx), 0); door.updateMatrixWorld(true); } // 방 안쪽으로 열린다
  { const [x, z] = garXZ(ROOM.LA, ROOM.LB), d = v1.set(GAR.rx * ax - GAR.rz * ab, -1, GAR.rz * ax + GAR.rx * ab).normalize(); lamp.matrix.makeRotationFromQuaternion(qt.setFromUnitVectors(dn, d)); lamp.matrix.setPosition(x, 62.93, z); lamp.matrixWorld.copy(lamp.matrix); } }
const v1 = new T.Vector3(), dn = new T.Vector3(0, -1, 0), qt = new T.Quaternion();
