// 지하주차장 입구 방범 셔터: 시동 소리가 나면 내려온다. 전기가 나가면 멈춘다
import * as T from 'three';
import { G, propMat, reg } from './core.js';
import { GAR } from './garhole.js';
import { garXZ } from './garcars.js';
import { phys } from './phys.js';
import { sound } from './sound.js';
const B = -.62, TOP = 62.93, HT = 2.2; let M = null, clk = 0; const [x0, z0] = garXZ(-.1, B), [x1, z1] = garXZ(GAR.W + .1, B), bar = { x0, z0, x1, z1, y: 99 };
export const shutter = { k: 0 /* 0 열림, 1 닫힘 */, dir: 0 /* 1 내려오는 중, -1 올라가는 중 */, T: 27, build, step, reset() { shutter.k = shutter.dir = 0; } };
function build(scene) { const g = new G(); for (let i = 0; i < 15; i++) g.box(GAR.W / 2 + .1, -(i + 1) / 15, 0, GAR.W + .2, 1 / 15 * .93, .045, i % 2 ? [.40, .42, .43] : [.46, .48, .49]); g.box(GAR.W / 2 + .1, -1.0, 0, GAR.W + .2, .035, .075, [.62, .45, .06]); M = reg(new T.Mesh(g.geo(), propMat({ side: T.DoubleSide }))); M.frustumCulled = false; M.visible = false; M.userData.mv = 1; M.matrixAutoUpdate = false; scene.add(M); phys.bars.push(bar); }
function step(dt, power) { const s = shutter; if (s.dir && power) { const k = s.k; s.k = Math.max(0, Math.min(1, s.k + dt * (s.dir > 0 ? 1 / s.T : -1 / 5))); if ((clk -= dt) < 0) { clk = .22; sound.tick(.1); } if (s.k !== k && (s.k === 0 || s.k === 1)) { s.dir = 0; sound.door(1.2); } } bar.y = s.k > .01 ? TOP - HT * s.k : 99; if (!M) return; M.visible = s.k > .01; if (M.visible) { M.matrix.set(GAR.rx, 0, -GAR.rz, x0, 0, HT * s.k, 0, TOP, GAR.rz, 0, GAR.rx, z0, 0, 0, 0, 1); M.matrixWorld.copy(M.matrix); } }
