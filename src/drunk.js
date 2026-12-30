// 취기: 마신 만큼 몇 초에 걸쳐 오르고 4분쯤에 걸쳐 깬다. 걸음·자세·카메라·화면이 이 값을 함께 쓴다
const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, CALM = matchMedia('(prefers-reduced-motion:reduce)').matches ? .3 : 1;
export const drunk = { a: 0, goal: 0, k: 0, see: 0, slow: 1, yaw: 0, push: 0, roll: 0, lean: 0, twist: 0, cam: [0, 0, 0], fov: 0, add, step, sober };
let t = 0, wait = 2, lt = 9, dir = 1, amp = 0;
function add(v) { drunk.goal = Math.min(1.15, drunk.goal + v); }
function sober() { drunk.goal = drunk.a = 0; }
function step(dt) {
  const d = drunk; t += dt; d.goal = Math.max(0, d.goal - dt / 240); d.a += (d.goal - d.a) * (1 - Math.exp(-dt / 4)); if (d.a < .004 && !d.goal) d.a = 0;
  const k = d.k = ss((d.a - .10) / .72), n = Math.sin(t * .83) + .55 * Math.sin(t * 1.61 + 1) + .3 * Math.sin(t * 2.9 + 2), m = Math.sin(t * 1.07 + 2) + .5 * Math.sin(t * 2.13);
  if (k > .15 && (wait -= dt) < 0) { wait = 1 + Math.random() * 2.6; lt = 0; dir = Math.random() < .5 ? -1 : 1; amp = .6 + Math.random() * .6; } lt += dt; const L = lt < .9 ? Math.sin(Math.PI * lt / .9) * dir * amp : 0; // 한 번씩 옆으로 크게 휘청
  d.slow = 1 - .52 * k; d.yaw = k * (.30 * n + .30 * L); d.push = k * L * 1.15; d.roll = k * (.075 * n + .22 * L); d.lean = k * (.10 + .07 * m + .10 * Math.abs(L)); d.twist = k * .16 * m;
  d.see = ss((d.a - .06) / .98) * CALM; d.cam[0] = d.see * .030 * m; d.cam[1] = d.see * .040 * n; d.cam[2] = d.see * (.055 * Math.sin(t * .71) + .035 * L); d.fov = d.see * 5 * Math.sin(t * .9);
}
