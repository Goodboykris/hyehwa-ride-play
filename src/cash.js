// 쓰러진 상대가 떨어뜨린 돈: 흩어져 떨어지고, 걸어가 닿으면 주워져 잔고가 오른다(브라우저에 저장)
import * as T from 'three';
import { U } from './core.js';
import { bike } from './bike.js';
import { support } from './phys.js';
const KEY = 'ride-cash', N = 60, pool = []; let mesh, at = 0; const d = new T.Object3D();
export const cash = { won: 0, onPick: null, drop, step, build, pool };
try { cash.won = Math.max(0, Math.min(1e12, Math.floor(+localStorage.getItem(KEY)) || 0)); } catch { /* 저장 불가 */ }
function note() { // 게임용 가상 지폐(실제 지폐 도안이 아님)
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#7fae7c'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#e9f2df'; g.lineWidth = 7; g.strokeRect(9, 9, 238, 110); g.fillStyle = '#5b8f60'; g.beginPath(); g.ellipse(128, 64, 46, 40, 0, 0, 7); g.fill(); g.fillStyle = '#f1f6e8'; g.font = '700 58px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('₩', 128, 67); g.font = '700 20px sans-serif'; g.fillText('혜화', 42, 32); g.fillText('혜화', 214, 98); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function build(scene) {
  const g = new T.PlaneGeometry(.30, .15, 6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 16) * .010); g.rotateX(-Math.PI / 2);
  mesh = new T.InstancedMesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t: { value: note() }, uNight: U.uNight }, vertexShader: 'varying vec2 q;varying float h;void main(){q=uv;h=position.y;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;varying float h;uniform sampler2D t;uniform float uNight;void main(){gl_FragColor=vec4(texture2D(t,q).rgb*mix(.62,.40,uNight)*(1.+h*14.),1.);}' }), N); mesh.frustumCulled = false; mesh.count = 0; mesh.renderOrder = 4; scene.add(mesh);
  for (let i = 0; i < N; i++) pool.push({ on: false }); }
function drop(x, y, z) { const total = 10000 + Math.floor(Math.random() * 8) * 5000, n = 5; let left = total; for (let i = 0; i < n; i++) { const v = i === n - 1 ? left : Math.round(total / n / 1000) * 1000; left -= v; const a = i / n * 6.283 + Math.random(), s = .5 + Math.random() * .9, q = pool[at++ % N]; if (q.on) save(q.v); Object.assign(q, { on: true, x, y: y + .35, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 1.6 + Math.random(), r: Math.random() * 6, w: (Math.random() - .5) * 9, tl: Math.random() * 2, v, t: 0, pick: 0 }); } return total; }
function save(v) { cash.won += v; try { localStorage.setItem(KEY, cash.won); } catch { /* 저장 불가 */ } }
cash.spend = v => save(-v); let got = 0, quiet = 0;
function step(dt, able) {
  let n = 0; for (const q of pool) { if (!q.on) continue; q.t += dt;
    if (q.pick) { q.pick += dt * 4.5; const k = Math.min(1, q.pick - 1); q.x += (bike.x - q.x) * k * .5; q.z += (bike.z - q.z) * k * .5; q.y += (bike.y + .95 - q.y) * k * .5; if (k >= 1) { q.on = false; save(q.v); got += q.v; quiet = 0; continue; } }
    else { const g = support(q.x, q.z, q.y, .25) + .025; if (q.y > g + .002 || q.vy > 0) { q.vy = Math.max(-1.7, q.vy - 6 * dt); q.x += q.vx * dt; q.z += q.vz * dt; q.y = Math.max(g, q.y + q.vy * dt); q.r += q.w * dt; q.tl += dt * 5; q.vx *= Math.exp(-dt * 1.4); q.vz *= Math.exp(-dt * 1.4); } else { q.y = g; q.vy = 0; q.tl *= Math.exp(-dt * 12); } if (able && q.t > .7 && Math.hypot(q.x - bike.x, q.z - bike.z) < 1.15 && Math.abs(q.y - bike.y) < 1.2) q.pick = 1; if (q.t > 180) { q.on = false; continue; } }
    d.position.set(q.x, q.y + (Math.abs(q.tl) > .05 ? .03 : 0), q.z); d.rotation.set(Math.sin(q.tl) * .7 * Math.min(1, Math.abs(q.tl) * 4), q.r, 0, 'YXZ'); d.scale.setScalar(q.pick ? Math.max(.2, 1.9 - q.pick * .85) : 1); d.updateMatrix(); mesh.setMatrixAt(n++, d.matrix); }
  mesh.count = n; if (n) mesh.instanceMatrix.needsUpdate = true; if (got && (quiet += dt) > .22) { cash.onPick?.(got); got = 0; } }
