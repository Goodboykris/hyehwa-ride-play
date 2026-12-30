// 국제관 지하주차장에 세워 둔 차들. 맨 안쪽 빨간 쿠페가 교수의 부탁(quest2.js)에 나오는 차다
// 칸은 garage.js 의 바닥 선에 맞췄다. a = 입구를 바라볼 때 왼쪽→오른쪽, b = 입구에서 안쪽으로 음수
import { GAR } from './garhole.js';
export const COUPE = 7 /* traffic.js 의 차종 번호 */, INDOOR = 3 /* 불 꺼짐 + 눈 안 쌓임 */;
export const garXZ = (a, b) => [GAR.x + a * GAR.rx - b * GAR.rz, GAR.z + a * GAR.rz + b * GAR.rx];
export const garAB = (x, z) => { const dx = x - GAR.x, dz = z - GAR.z; return [dx * GAR.rx + dz * GAR.rz, -dx * GAR.rz + dz * GAR.rx]; };
const car = (t, a, b, s /* 1 = 코가 입구 쪽(+b) */, seed, half) => { const [x, z] = garXZ(a, b); return { x, z, dx: -GAR.rz * s, dz: GAR.rx * s, seed, half, t, fy: GAR.y0, st: INDOOR }; };
export const coupe = Object.assign(car(COUPE, -22.7, -13.95, 1, 2, 2.3), { lock: true }); // 뒷줄 맨 끝. 옆 칸은 비어 있어 몸을 숨길 데가 없다
// 뒷줄(b -14 근처)과 앞줄(b -3 근처). 빈칸은 숨을 틈이자 도망갈 틈이다
export const garCars = [coupe, car(0, -17.45, -14.0, 1, .55, 2.35), car(1, -12.25, -13.9, -1, .30, 2.3), car(0, -9.65, -14.0, 1, .12, 2.35), car(1, -4.4, -13.95, 1, .70, 2.3),
  car(1, -20.1, -3.15, -1, .80, 2.3), car(0, -14.85, -3.1, -1, .40, 2.35), car(0, -9.65, -3.15, 1, .93, 2.35), car(1, -7.05, -3.1, -1, .05, 2.3), car(0, 12.55, -3.1, -1, .60, 2.35)];
