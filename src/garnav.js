// 지하주차장 안 길 찾기: 두 통로와 그 사이를 잇는 세 곳(왼쪽·가운데 샛길·오른쪽)만 따라간다. 경비원과 경찰이 함께 쓴다
import { GAR, ROOM, garAt, garIn, garRoom, M1, M2, CROSS } from './garhole.js';
import { garXZ, garAB } from './garcars.js';
const L = [M1, M2], hyp = Math.hypot, lane = (a, b) => a > GAR.A2 && b < -16.5 ? 1 : 0, row = (b, l) => Math.abs(b - L[l]) > 2.6;
function inner(ga, gb, ta, tb) { // 안에서 안으로: 다음에 갈 곳 [a, b]
  const l = lane(ga, gb), k = lane(ta, tb); if (l === k) return Math.abs(ga - ta) < 1.6 ? [ta, tb] : row(gb, l) ? [ga, L[l]] : row(tb, k) ? [ta, L[k]] : [ta, tb];
  let X = 0, m = 1e9; for (const x of CROSS) { const d = Math.abs(ga - x) + Math.abs(ta - x); if (d < m) { m = d; X = x; } } return Math.abs(ga - X) < .35 ? [X, L[k]] : row(gb, l) ? [ga, L[l]] : [X, L[l]]; }
// 0 안쪽, 1 진입로, 2 바깥
export function garZone(x, z, y) { const [a, b] = garAB(x, z); return b < .4 && garIn(a, b, 1) && Math.abs(y - GAR.y0) < 2.2 ? 0 : b >= .4 && b < 16.6 && a > -.4 && a < 8 && garAt(x, z, y) !== null ? 1 : 2; }
export function garNext(x, z, y, T, low) { // T = [x, z], low: 목표가 주차장 높이에 있다
  const [ga, gb] = garAB(x, z), [ta, tb] = garAB(T[0], T[1]), g = garZone(x, z, y), t = low && tb < .4 ? 0 : tb >= .4 && tb < 16.6 && ta > -.4 && ta < 8 ? 1 : 2;
  if (g === 0) { const F = GAR.A0 + .9, N = GAR.A0 - .9, R = garRoom(ga, gb, .1), Q = t === 0 && garRoom(ta, tb, .05); // 기계실 문을 지난다
    if (R) return Q && ga < N + .5 ? T : Math.abs(gb - ROOM.D) < .3 ? garXZ(Q ? N : F, ROOM.D) : garXZ(N, ROOM.D);
    if (Q) return hyp(ga - F, gb - ROOM.D) < .5 || ga < F && Math.abs(gb - ROOM.D) < .4 ? garXZ(N, ROOM.D) : garXZ(...inner(ga, gb, F, ROOM.D)); }
  if (g === 2) return t === 2 ? T : hyp(ga - 5.9, gb - 17.2) > 1 && gb > 16.6 ? garXZ(5.9, 16.9) : garXZ(5.9, 15.4); // 밖에서 진입로로
  if (g === 1) return t === 1 ? T : t === 0 ? garXZ(5.2, -1) : garXZ(5.9, 17.6);
  const mouth = ga > .4 && ga < 7.2 && gb > M1 - .3; if (t !== 0) return mouth ? garXZ(5.9, 1.4) : garXZ(...inner(ga, gb, 4.6, M1 + .8)); // 안에서 밖으로
  return mouth && gb > M1 + 1 && Math.abs(ga - ta) > 1.6 ? garXZ(ga, M1 + .6) : garXZ(...inner(ga, gb, ta, tb)); }
