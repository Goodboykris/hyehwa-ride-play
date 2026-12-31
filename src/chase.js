// GTA 식 3인칭 카메라
// - 걷기: 카메라 방향은 마우스가 정하고, 사람은 카메라 기준으로 움직이며 가는 쪽으로 몸을 돌린다. 어깨 너머로 살짝 비켜 본다
// - 자전거: 진행 방향을 조금 늦게 따라 돌고, 빠를수록 멀어진다. 둘러보다 손을 떼고 달리면 뒤로 돌아온다
// - 막히면 즉시 당기고, 트이면 잠깐 기다렸다 천천히 멀어진다
import { bike } from './bike.js';
import { sweep, room, phys } from './phys.js';
import { GAR, garAt } from './garhole.js'; import { CEL } from './cell.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), cl = (v, a, b) => Math.max(a, Math.min(b, v)), E = (dt, k) => 1 - Math.exp(-dt * k);
export const ch = { yaw: 0, pitch: -.12, zoom: 1, idle: 99, drag: false, dist: 3, D: 3, open: 0, side: .36, hgt: 1.55, x: 0, y: 0, z: 0, by: 0, near: false, snap: true, shake: 0, wide: null /* 곧 탈 차: 카메라가 미리 물러난다 */ };
export function orbit(dx, dy) { ch.idle = 0; if (bike.walk) bike.yaw -= dx; else ch.yaw -= dx; ch.pitch = cl(ch.pitch - dy, -1.15, .75); }
export function chase(dt, out, q, eul) {
  const flr = garAt(bike.x, bike.z, bike.y), low = flr === GAR.y0 || flr === CEL.y0 /* 천장이 낮은 지하주차장과 골목 지하실 */, w = bike.walk, C = bike.car, V = C || ch.wide, v = Math.abs(bike.v), dy = wrap(bike.yaw - ch.by); ch.by = bike.yaw; ch.idle = ch.drag ? 0 : ch.idle + dt;
  if (ch.snap) { ch.yaw = bike.yaw; ch.pitch = -.12; ch.idle = 99; }
  if (w) { // 옆으로 계속 걸으면 카메라가 천천히 등 뒤로 돈다. 카메라 쪽으로 걸어올 때는 그대로 둔다
    if (ch.idle > 1.6 && v > .5) { const d = wrap(bike.face - bike.yaw); if (Math.abs(d) < 2.5) bike.yaw += Math.sin(d) * .5 * Math.min(1.5, v / 1.7) * dt; } ch.yaw = ch.by = bike.yaw;
  } else if (ch.idle > 1.2) { if (v > .5) { ch.yaw += wrap(bike.yaw - ch.yaw) * E(dt, 1.8 + v * .2); ch.pitch += (cl(-.15 + Math.atan(bike.slope) * .6, -.5, .3) - ch.pitch) * E(dt, 1.6); } }
  else ch.yaw += dy; // 둘러보는 동안에는 자전거가 도는 만큼 함께 돈다
  const k = ch.snap ? 1 : 0, mix = (a, b, r) => a + (b - a) * (k || E(dt, r));
  ch.side = mix(ch.side, w ? .36 : 0, 4); ch.hgt = mix(ch.hgt, low ? w ? 1.42 : 1.3 : w ? 1.55 : C && !C.tk ? C.k === 3 ? 2.4 : 1.85 : 1.45, 4); ch.dist = mix(ch.dist, (w && !V ? 2.7 + cl((v - 1.9) / 2, 0, 1) * .6 : V ? (V.k === 3 ? 7.4 : V.tk ? 4.2 : 6.1) + Math.min(v, 24) * .09 : 3.9 + Math.min(v, 14) * .17) * ch.zoom * (room.on ? .74 : 1), 2.4);
  if (k || Math.hypot(bike.x - ch.x, bike.z - ch.z) > 4 || Math.abs(bike.y - ch.y) > 4) { ch.x = bike.x; ch.y = bike.y; ch.z = bike.z; }
  ch.x += (bike.x - ch.x) * E(dt, w ? 16 : 13); ch.z += (bike.z - ch.z) * E(dt, w ? 16 : 13); ch.y += (bike.y - ch.y) * E(dt, 8); // 계단·턱의 흔들림은 거른다
  const s = Math.sin(ch.yaw), c = Math.cos(ch.yaw), P = low && C ? Math.max(ch.pitch, -Math.asin(cl((bike.y + 1.74 - ch.y - ch.hgt) / ch.dist, .01, .5))) : ch.pitch /* 차 뒤 카메라가 천장에 닿아 바짝 붙지 않게 눕힌다 */, cp = Math.cos(P), sp = Math.sin(P);
  phys.skip = C; // 내가 탄 차는 시야를 막지 않는다
  // 머리 → 어깨 너머 중심 → 카메라 순서로, 벽을 건너뛰지 않게 훑는다
  const hx = bike.x, hy = bike.y + ch.hgt, hz = bike.z; let px = ch.x - c * ch.side, py = ch.y + ch.hgt, pz = ch.z + s * ch.side; const t = sweep(hx, hy, hz, px, py, pz, .14); px = hx + (px - hx) * t; py = hy + (py - hy) * t; pz = hz + (pz - hz) * t;
  const L = ch.dist; let free = L * sweep(px, py, pz, px - s * cp * L, py - sp * L, pz - c * cp * L, .2);
  if (w) free *= sweep(hx, hy, hz, px - s * cp * free, py - sp * free, pz - c * cp * free, .1); // 어깨 너머로는 트였어도 사람이 나무·모서리에 가리면 당긴다
  phys.skip = null; free = Math.max(.3, free);
  if (free < ch.D || k) { if (free < ch.D - .02) ch.open = .3; ch.D = free; } else if ((ch.open -= dt) <= 0) ch.D += (free - ch.D) * E(dt, 3.2);
  ch.near = ch.D < .8; ch.snap = false; out.set(px - s * cp * ch.D, py - sp * ch.D, pz - c * cp * ch.D); ch.shake *= Math.exp(-dt * 9); const n = ch.shake * .022, T_ = performance.now() * .001; eul.set(P + Math.sin(T_ * 71) * n, ch.yaw + Math.PI + Math.sin(T_ * 83 + 1) * n, Math.sin(T_ * 59) * n * .6); q.setFromEuler(eul);
}
