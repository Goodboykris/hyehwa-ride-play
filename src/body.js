// 사람 몸: 매끈한 곡면으로 빚고, 관절은 셰이더에서 부드럽게 굽힌다. 행인·주인공·자전거 탄 모습이 모두 이 몸을 쓴다
import { G, INSTI, LOW, PS2 } from './core.js';
export const F = { coat: 0, beanie: 1, hood: 2, scarf: 3, pack: 4, tote: 5, umb: 6, long: 7, phone: 8, muff: 9, skirt: 10, cap: 11, shorthair: 12, bun: 13, mask: 14, fem: 15, shade: 17 /* 선글라스 */, hero: 18 /* 주인공 몸 */, only: 16 /* 팔만(1인칭 싸움) */ };
const W = [1, 1, 1], PI = Math.PI;
export const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, pw = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);
// 곡면 하나: fn(u, v) → [x, y, z]. 법선은 이웃 점에서 구한다
let DT = 1; // 면 촘촘함(2 = PS2 느낌에서도 줄이지 않는다)
export function surf(g, nu, nv, fn, closed = true) { if (PS2 && DT < 2 && nu > 9) { nu = nu > 35 ? 24 : nu > 19 ? 16 : nu > 13 ? 12 : 8; /* 4의 배수라야 네모난 단면의 모서리가 산다 */ nv = Math.max(Math.min(nv, 4), Math.round(nv * .62)); } else if (DT < 1) { nu = Math.max(5, Math.round(nu * DT)); nv = Math.max(2, Math.round(nv * DT)); }
  const P = [], k = g.p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(fn(i / nu, j / nv)); const at = (i, j) => P[j * (nu + 1) + (closed ? (i + nu) % nu : Math.max(0, Math.min(nu, i)))];
  let mx = 0, mz = 0; for (const p of P) { mx += p[0] / P.length; mz += p[2] / P.length; }
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P[j * (nu + 1) + i], a = at(i - 1, j), b = at(i + 1, j), c = at(i, Math.max(0, j - 1)), d = at(i, Math.min(nv, j + 1)), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); if (l < 1e-9) { x = 0; y = j ? 1 : -1; z = 0; l = 1; } else if (closed && x * (p[0] - mx) + z * (p[2] - mz) < 0 && Math.abs(y) < l * .9) l = -l; g.v(p[0], p[1], p[2], x / l, y / l, z / l, W); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = k + j * (nu + 1) + i; g.i.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } return g; }
// 단면 목록 [y, 반폭, 반깊이, cx, cz] 사이를 부드럽게 잇는 몸통·팔·다리
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export const row = (R, v) => { const n = R.length - 1, f = Math.min(n - 1e-6, Math.max(0, v * n)), i = Math.floor(f), t = f - i, q = k => R[Math.max(0, Math.min(n, k))], o = []; for (let k = 0; k < 5; k++) o.push(k === 0 ? q(i)[0] + (q(i + 1)[0] - q(i)[0]) * t : cr(q(i - 1)[k] || 0, q(i)[k] || 0, q(i + 1)[k] || 0, q(i + 2)[k] || 0, t)); o[1] = Math.max(.001, o[1]); o[2] = Math.max(.001, o[2]); return o; };
export const skin = (g, R, nu, nv, e = 1, mod) => surf(g, nu, nv, (u, v) => { const [y, rx, rz, cx, cz] = row(R, v), t = u * PI * 2, p = [cx + pw(Math.cos(t), e) * rx, y, cz + pw(Math.sin(t), e) * rz]; return mod ? mod(p, t, v) : p; });
// 머리는 살짝 크게(1.08배) 빚는다
export const K = 1.08, hy = y => 1.49 + (y - 1.49) * K, hd = p => [p[0] * K, hy(p[1]), p[2] * K];
export const HEAD = [[1.486, .004, .004, 0, .060], [1.492, .030, .026, 0, .055], [1.507, .050, .050, 0, .038], [1.530, .0645, .073, 0, .019], [1.560, .073, .086, 0, .008], [1.595, .0785, .092, 0, .004], [1.630, .0815, .096, 0, 0], [1.665, .081, .097, 0, -.004], [1.700, .0745, .090, 0, -.008], [1.728, .058, .072, 0, -.010], [1.745, .034, .044, 0, -.010], [1.752, .002, .002, 0, -.010]];
export const headAt = y => { let i = 0; while (i < HEAD.length - 2 && HEAD[i + 1][0] < y) i++; const a = HEAD[i], b = HEAD[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[4] + (b[4] - a[4]) * t]; };
// 머리카락: 정수리에서 이마선·옆선·뒷선까지 내려오는 껍질. low(앞쪽 정도 s, 좌우 c) = 끝 높이
const hair = (g, nu, nv, low, th, fl = 0) => surf(g, nu, nv, (u, v) => { const t = u * PI * 2, c = Math.cos(t), s = Math.sin(t), L = low(s, c), y = 1.7515 + th - (1.7515 + th - L) * Math.pow(v, 1.75), [rx, rz, cz] = headAt(Math.max(1.585, Math.min(1.7515, y - th * sm(1.66, 1.75, y)))), k = Math.min(1, v * 5), cl = Math.sin(t * 9 + Math.sin(t * 4) * 1.7) * .0035 * sm(.35, 1, v), w = th * k + cl + fl * sm(1.56, 1.34, y); return hd([c * (rx + w), y, cz + s * (rz + w) - fl * .35 * sm(1.56, 1.34, y)]); });
export const dense = k => { DT = k; };
export function hand(g, lo, q, i) { g.tag = [3 + i, 0, -1, 0];
    skin(g, [[.885, .022, .026, q * .242, .002], [.862, .023, .030, q * .243, .004], [.835, .021, .040, q * .245, .006], [.805, .021, .042, q * .245, .008], [.782, .023, .038, q * .240, .014], [.764, .020, .030, q * .232, .020], [.756, .006, .010, q * .228, .022]], lo ? 5 : 10, lo ? 4 : 9, .9);
    if (!lo) skin(g, [[.848, .010, .010, q * .238, .034], [.825, .012, .012, q * .234, .048], [.802, .011, .011, q * .228, .053], [.786, .003, .003, q * .224, .052]], 6, 5);
}
export function face(g, lo, HEAD, jw) { g.tag = [9, 0, -1, 0];
  surf(g, lo ? 9 : 22, lo ? 8 : 20, (u, v) => { const [y, rx, rz, cx, cz] = row(HEAD, v), a = u * PI * 2, c = Math.cos(a), s = Math.sin(a), jaw = 1 - (1 - jw) * sm(.55, 1, s) * sm(1.56, 1.52, y); let z = cz + s * rz; if (s > 0) z -= .0055 * Math.exp(-(((Math.abs(c * rx) - .031) / .016) ** 2) - ((y - 1.616) / .011) ** 2); return hd([c * rx * jaw, y, z]); });
  if (!lo) { surf(g, 10, 8, (u, v) => { const a = u * PI * 2, y = 1.583 + v * .046, w = .0125 * (1 - v * .62) * Math.sqrt(Math.min(1, v * 7 + .02)), d = (.024 * (1 - sm(.12, 1, v) * .82)) * Math.sqrt(Math.min(1, v * 7 + .02)); return hd([Math.cos(a) * w, y, .089 + Math.max(-.2, Math.sin(a)) * d]); }); // 코
    for (const q of [-1, 1]) surf(g, 8, 6, (u, v) => { const a = u * PI * 2, b = v * PI, r = Math.sin(b); return hd([q * (.080 + .006 * r * Math.cos(a) + .004), 1.603 - Math.cos(b) * .026, -.006 + r * Math.sin(a) * .015]); }); } // 귀
}
// 선글라스
export function shades(g) { g.tag = [9, 12, -1, 0];
  const zf = x => .1085 - x * x * 5.2; for (const q of [-1, 1]) { for (const [w, h, d] of [[.0285, .0195, 0], [.0305, .0215, -.003]]) surf(g, 20, 4, (u, v) => { const a = u * PI * 2, x = pw(Math.cos(a), .72) * w * v, y = pw(Math.sin(a), .78) * h * v , X = q * .0345 + x; return hd([X, 1.6150 + y - .10 * (Math.abs(X) - .034) * (y < 0 ? -.4 : .2), zf(X) + d]); });
      surf(g, 5, 8, (u, v) => { const a = u * PI * 2, z = zf(.064) - .001 - v * .094; return hd([q * (.0655 + .0215 * sm(0, .35, v)) + Math.cos(a) * .0018, 1.622 - .004 * v + Math.sin(a) * .0034, z]); }); } // 다리
    surf(g, 6, 6, (u, v) => { const a = u * PI * 2, x = (v - .5) * .020; return hd([x, 1.6215 + .003 * Math.cos(x * 150) + Math.cos(a) * .0024, zf(x) + Math.sin(a) * .0024]); });
}
export function body(lo, more) { // more(g): 이 사람만 드는 물건·안경을 같은 몸에 붙인다
  DT = lo ? 1 : LOW ? .62 : .86; const g = new G(), n = lo ? 7 : 16, m = lo ? 5 : 11, t = (p, mt, f = -1) => { g.tag = [p, mt, f, 0]; return g; }, q2 = lo ? 1 : 2;
  // 상의: 어깨는 넓고 둥글게, 밑단은 안으로 말린다
  t(0, 1); skin(g, [[.835, .150, .110], [.822, .176, .134], [.86, .186, .142], [.95, .183, .139], [1.04, .180, .136, 0, .002], [1.15, .190, .142, 0, .005], [1.26, .196, .139, 0, .005], [1.325, .184, .124, 0, .002], [1.368, .148, .104, 0, -.002], [1.402, .104, .088, 0, -.004], [1.43, .078, .076, 0, -.002]], n, lo ? 9 : 26, .86);
  skin(g, [[1.40, .088, .082, 0, -.002], [1.45, .080, .078, 0, -.002], [1.488, .079, .077, 0, 0], [1.490, .070, .068, 0, 0], [1.44, .060, .058]], n, lo ? 2 : 6); // 세운 깃
  t(0, 2); skin(g, [[.79, .150, .108], [.86, .164, .116], [.95, .160, .112]], n, 2, .9); // 골반
  t(0, 0); skin(g, [[1.40, .056, .056, 0, -.010], [1.46, .050, .052, 0, -.006], [1.53, .050, .054, 0, .002]], m, 2); // 목
  // 긴 코트 자락·치마: 아래로 갈수록 주름
  const fold = (a, b) => (p, th) => { const k = sm(a, b, p[1]), f = 1 + k * .055 * Math.sin(th * 7 + 1); return [p[0] * f, p[1], p[2] * f]; };
  t(10, 1, F.coat); skin(g, [[.43, .232, .196], [.60, .222, .186], [.78, .202, .164], [.93, .186, .144]], lo ? 8 : 24, lo ? 3 : 8, .9, fold(.9, .45)); t(10, 7, F.skirt); skin(g, [[.50, .226, .190], [.70, .206, .168], [.90, .176, .138]], lo ? 8 : 24, lo ? 2 : 6, 1, fold(.88, .5));
  for (const q of [-1, 1]) { const i = q < 0 ? 0 : 1;
    t(1 + i, 1); skin(g, [[1.378, .010, .012, q * .158], [1.366, .040, .048, q * .166], [1.332, .059, .067, q * .185], [1.27, .066, .071, q * .209], [1.18, .061, .065, q * .220], [1.10, .058, .061, q * .228], [1.02, .057, .059, q * .234], [.93, .054, .055, q * .239], [.885, .050, .051, q * .241], [.862, .043, .044, q * .242], [.868, .034, .035, q * .242]], m, lo ? 8 : 20);
    // 손: 손바닥, 살짝 말아 쥔 네 손가락, 엄지
    hand(g, lo, q, i);
    // 바지: 허벅지 → 무릎 → 종아리 → 밑단
    t(5 + i, 2); skin(g, [[.93, .070, .090, q * .078, -.004], [.86, .086, .104, q * .086, -.006], [.74, .082, .094, q * .090], [.60, .071, .078, q * .092, .005], [.49, .063, .069, q * .093, .008], [.40, .061, .068, q * .093, -.004], [.29, .058, .066, q * .093, -.013], [.17, .053, .060, q * .093, -.010], [.085, .054, .062, q * .093, -.004], [.080, .044, .050, q * .093, -.004]], m, lo ? 8 : 20);
    // 신발: 뒤꿈치에서 앞코까지
    t(7 + i, 3); surf(g, lo ? 6 : 12, lo ? 4 : 10, (u, v) => { const z = -.088 + v * .262, a = u * PI * 2, w = .043 * Math.pow(Math.max(.02, sm(-.02, .16, v)), .4) * (1 + .16 * sm(.35, .72, v)) * Math.pow(Math.max(.02, 1 - sm(.78, 1.02, v)), .5), top = .062 + .060 * (1 - sm(.18, .62, v)) - .030 * sm(.80, 1, v), s = Math.sin(a), c = Math.cos(a); return [q * .094 + pw(c, .75) * w + q * .008 * sm(.4, 1, v), s > 0 ? .022 + pw(s, .8) * (top - .022) : .022 + pw(s, .35) * .022, z]; }); }
  // 얼굴
  face(g, lo, HEAD, .90);
  const HU = lo ? 10 : 36, HV = lo ? 5 : 14;
  t(9, 4, F.shorthair); hair(g, HU, HV, (s, c) => { const f = sm(.30, .72, s), b = sm(.05, -.5, s); return 1.612 - b * .088 + f * (.062 + .010 * Math.sin(c * 13 + 1) + .012 * c); }, .017);
  t(9, 4, F.long); hair(g, HU, HV + (lo ? 1 : 6), (s, c) => { const f = sm(.42, .74, s); return (1.335 - .045 * sm(.1, -.8, s)) * (1 - f) + f * (1.668 + .030 * Math.pow(Math.abs(c + .18), .8) * -1 + .012); }, .019, .016);
  if (!lo) { t(9, 4, F.bun); surf(g, 12, 9, (u, v) => { const a = u * PI * 2, b = v * PI, r = Math.sin(b) * (1 + .06 * Math.sin(a * 3 + v * 9)); return hd([r * Math.cos(a) * .042, 1.757 - Math.cos(b) * .038, -.062 + r * Math.sin(a) * .042]); }); }
  // 모자·후드
  const hat = R => R.map(([y, a, b, , z]) => { const p = hd([a, y, z || 0]); return [p[1], p[0], b * K, 0, p[2]]; });
  t(9, 5, F.beanie); skin(g, hat([[1.652, .094, .110, 0, -.005], [1.648, .104, .120, 0, -.005], [1.672, .107, .123, 0, -.006], [1.690, .104, .120, 0, -.007], [1.694, .099, .115, 0, -.007], [1.735, .096, .110, 0, -.010], [1.775, .076, .088, 0, -.013], [1.800, .042, .050, 0, -.016], [1.808, .002, .002, 0, -.016]]), n, lo ? 6 : 18); if (!lo) surf(g, 10, 7, (u, v) => { const a = u * PI * 2, b = v * PI, r = Math.sin(b) * (1 + .10 * Math.sin(a * 5 + v * 14)); return hd([r * Math.cos(a) * .029, 1.826 - Math.cos(b) * .029, -.016 + r * Math.sin(a) * .029]); });
  t(9, 5, F.cap); skin(g, hat([[1.660, .096, .111, 0, -.006], [1.70, .098, .113, 0, -.007], [1.745, .084, .098, 0, -.010], [1.775, .052, .062, 0, -.012], [1.785, .002, .002, 0, -.012]]), n, lo ? 4 : 10); surf(g, lo ? 4 : 10, 2, (u, v) => { const a = (u - .5) * 2.1, r = v * .072; return hd([Math.sin(a) * (.093 + r * .25), 1.668 - r * .22 - .010 * Math.pow(Math.abs(Math.sin(a)), 2) * 2, -.004 + Math.cos(a) * (.106 + r)]); }, false); // 챙
  t(9, 1, F.hood); surf(g, lo ? 8 : 22, lo ? 4 : 10, (u, v) => { const a = -.62 + u * (PI + 1.24), k = Math.sin(v * PI / 2), z = .062 - v * .190, c = Math.cos(a), s = Math.sin(a), r = Math.sqrt(Math.max(0, 1 - Math.pow(v, 3))); return hd([c * .118 * r, 1.605 + s * (s > 0 ? .172 : .15) * (r * .92 + .08) - (1 - k) * 0, z]); }, false);
  if (!lo) { t(9, 10, F.hood); surf(g, 30, 7, (u, v) => { const a = -.62 + u * (PI + 1.24), b = v * PI * 2, c = Math.cos(a), s = Math.sin(a), r = .021 * (1 + .28 * Math.sin(u * 70 + v * 9)); return hd([c * (.119 + Math.cos(b) * r), 1.605 + s * ((s > 0 ? .172 : .15) + Math.cos(b) * r), .066 + Math.sin(b) * r]); }, false); }
  // 목도리: 두 겹으로 감고 한쪽 끝을 늘어뜨린다
  t(0, 6, F.scarf); skin(g, [[1.392, .098, .092], [1.402, .118, .114, 0, .002], [1.432, .124, .122, 0, .004], [1.452, .110, .108, 0, .004], [1.468, .116, .116, 0, .004], [1.500, .110, .112, 0, .004], [1.518, .086, .088, 0, .004]], n, lo ? 4 : 14, 1, (p, a) => { const w = .008 * Math.sin(a * 2 + 1); return [p[0], p[1] + w * 1.6, p[2] + (Math.sin(a) > .6 ? .010 : 0)]; });
  if (!lo) surf(g, 8, 8, (u, v) => { const a = u * PI * 2, y = 1.425 - v * .33; return [.055 + Math.cos(a) * (.040 + .010 * v) + Math.sin(v * 5) * .004, y, .128 + .018 * Math.sin(v * 2.4) + Math.sin(a) * .013]; });
  // 가방: 모서리를 둥글린 배낭과 어깨끈, 에코백
  t(0, 7, F.pack); skin(g, [[.955, .02, .02, 0, -.215], [.960, .118, .062, 0, -.215], [1.00, .138, .080, 0, -.222], [1.15, .140, .082, 0, -.222], [1.28, .130, .072, 0, -.215], [1.345, .092, .050, 0, -.205], [1.36, .01, .01, 0, -.200]], lo ? 8 : 18, lo ? 5 : 14, .55); if (!lo) { skin(g, [[1.00, .02, .01, 0, -.300], [1.01, .096, .030, 0, -.298], [1.13, .098, .032, 0, -.300], [1.15, .02, .01, 0, -.298]], 14, 6, .55); for (const q of [-1, 1]) surf(g, 6, 12, (u, v) => { const a = u * PI * 2, b = v * PI, w = Math.cos(a) * .020, d = Math.sin(a) * .006; return [q * (.118 + .010 * Math.sin(b)) + w, 1.02 + Math.sin(b) * .375 * Math.min(1, 1), -.155 + (1 - Math.cos(b)) * .162 + d + .016 * Math.sin(b)]; }); }
  t(3, 7, F.tote); skin(g, [[.40, .02, .10, -.262], [.41, .045, .150, -.262], [.55, .050, .158, -.262], [.70, .030, .150, -.258], [.705, .024, .146, -.258]], lo ? 6 : 14, lo ? 3 : 7, .5); if (!lo) surf(g, 5, 10, (u, v) => { const a = u * PI * 2, b = v * PI; return [-.252 + Math.cos(a) * .006, .70 + Math.sin(b) * .10, Math.cos(b) * .075 + Math.sin(a) * .010]; });
  if (!lo) { t(4, 9, F.phone).box(.262, .748, .052, .010, .135, .070, W);
    t(9, 5, F.muff); for (const q of [-1, 1]) surf(g, 10, 7, (u, v) => { const a = u * PI * 2, b = v * PI, r = Math.sin(b); return hd([q * (.094 + (1 - Math.cos(b)) * .012), 1.603 + r * Math.sin(a) * .036, -.006 + r * Math.cos(a) * .036]); }); surf(g, 5, 14, (u, v) => { const a = u * PI * 2, b = v * PI; return hd([Math.cos(b) * .104, 1.61 + Math.sin(b) * .168 + Math.cos(a) * .005, -.008 + Math.sin(a) * .010]); });
    t(9, 11, F.mask); surf(g, 16, 8, (u, v) => { const a = .18 + u * (PI - .36), y = 1.505 + v * .083, [rx, rz, cz] = headAt(y), k = .006 + .010 * Math.exp(-(((Math.cos(a)) / .35) ** 2)) * sm(0, .5, v); return hd([Math.cos(a) * (rx + k), y, cz + Math.sin(a) * (rz + k)]); }, false); }
  // 우산: 살마다 천이 처진다
  const R = lo ? 8 : 32; t(12, 8, F.umb); surf(g, R, lo ? 3 : 7, (u, v) => { const a = u * PI * 2, r = Math.sin((1 - v) * 1.12) / Math.sin(1.12), sc = 1 - .075 * (1 - Math.abs(Math.cos(a * 4))) * (1 - v); return [.20 + Math.cos(a) * .56 * r * sc, 2.07 - .25 * Math.pow(r, 2.1) - .012 * (1 - Math.abs(Math.cos(a * 4))) * r, .20 + Math.sin(a) * .56 * r * sc]; }); if (!lo) { t(12, 3, F.umb).tube([.20, 1.12, .20], [.20, 2.12, .20], .007, .006, 6, W); g.tube([.20, 1.10, .20], [.20, 1.20, .20], .013, .013, 7, W, 0, true); }
  more?.(g);
  return g.geo(true);
}
// iQ 어깨·팔꿈치(오른팔 .x/.z, 왼팔 .y/.w), iR 어깨 안쪽 돌림·허리 숙임·비틀기, iS 허벅지·무릎, iT 상체 비중·넘어짐·낮춤·하체 비중, iK.w 좌우 기울기
export const VS = INSTI + /* glsl */`attribute vec4 aX,iJ,iP,iK,iF,iQ,iR,iS,iT;varying vec3 vN,vC,vL,vHr;varying vec4 vQ;varying float vPat,vHt;
bool has(float b){return mod(floor(iF.x/floor(exp2(b)+.5)),2.)>.5;}
vec3 rx(vec3 p,float y,float z,float a){float c=cos(a),s=sin(a);p.y-=y;p.z-=z;p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);p.y+=y;p.z+=z;return p;}
void main(){vec3 p=position,n=normal;vL=p;float id=aX.x,m=aX.y,f=aX.z,ph=iB.x,am=iB.y,y0=p.y;bool vis=f<0.||has(f);
 if(f==13.&&has(2.))vis=false;if((f==13.||f==9.)&&has(1.))vis=false;
 bool arm=id>0.&&id<5.,leg=id>4.&&id<9.;if(has(16.)&&!arm&&!leg&&!(id==0.&&m==2.))vis=false;
 float puff=1.+(iB.w-1.)*.55,pt=floor(iJ.w*7.99),sd=mod(id,2.)>.5?1.:-1.;
 if(m==1.&&pt<4.&&(id<5.||id==10.)){float fr=pt<1.5?9.:13.;float q=abs(fract(p.y*fr+.15*sin(p.x*20.)*step(2.5,pt))-.5)*2.;p+=n*(pt<1.5?.014:.008)*sqrt(max(0.,1.-q*q))*(arm?smoothstep(1.38,1.26,p.y):1.);}
 if(has(18.)&&id==9.){p=(p-vec3(0.,1.492,0.))*vec3(.925,.955,.945)+vec3(0.,1.478,0.);}/* 주인공은 머리 비례를 작게 */
 if(m==4.&&has(11.)){float k=smoothstep(1.645,1.685,y0);p.xz*=1.-.15*k;p.y-=.014*k;}/* 모자 속 머리카락은 눌러 넣는다 */
 if(has(15.)){if(id==0.)p.x*=mix(.93,.86,smoothstep(.12,.0,abs(p.y-1.05)));if(arm)p.x+=sd*.014;if(leg)p.x*=.95;}
 if(m==1.&&id==0.)p.xz*=puff;if(arm)p.x-=sd*(puff-1.)*.2;
 float L=sin(ph),wu=iT.x,wl=iT.w;float hold=(id==2.||id==4.)&&(has(6.)||has(8.))?1.:0.;
 float th=L*sd*.37*am,kn=max(0.,sin(ph+(sd>0.?1.9:5.0416)))*.72*am;th=mix(th,sd>0.?iS.x:iS.y,wl);kn=mix(kn,sd>0.?iS.z:iS.w,wl);
 if(arm){if(id>2.&&m==0.){float g=2.1*sd*wu*smoothstep(.826,.790,y0),c=cos(g),s=sin(g);vec2 o=vec2(-sd*.243,.812),q=p.xy-o;p.xy=o+vec2(c*q.x-s*q.y,s*q.x+c*q.y);n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);}/* 주먹 쥐기 */float a=-L*sd*.52*am,b=-.24-.27*am;if(hold>.5){a=-.42;b=-1.65+(has(8.)?.25:0.);}else if(mod(iF.y,3.)<1.&&am>0.&&am<1.2){a*=.3;b=-.5;}
  a=mix(a,sd>0.?iQ.x:iQ.y,wu);float be=sd>0.?iQ.z:iQ.w,ro=floor((be+4.)/8.);be-=ro*8.;ro*=.015625*wu;b=mix(b,be,wu);float yw=(sd>0.?iR.x:iR.y)*wu,k=smoothstep(1.165,1.035,y0);
  p=rx(p,1.10,0.,b*k);n=rx(n,0.,0.,b*k);if(ro!=0.){p.x+=sd*.22;p=rotY(p,ro*k);p.x-=sd*.22;n=rotY(n,ro*k);}float ks=smoothstep(1.405,1.33,y0);p=rx(p,1.345,0.,a*ks);n=rx(n,0.,0.,a*ks);p.x+=sd*.195;p=rotY(p,yw*ks);n=rotY(n,yw*ks);p.x-=sd*.195;}
 if(leg){float k=smoothstep(.55,.41,y0);p=rx(p,.48,0.,kn*k);n=rx(n,0.,0.,kn*k);float ks=smoothstep(.95,.80,y0);p=rx(p,.88,0.,-th*ks);n=rx(n,0.,0.,-th*ks);}
 if(id==10.){float w=smoothstep(.92,.42,y0),t0=mix(L*.37*am,iS.x,wl),t1=mix(-L*.37*am,iS.y,wl);p.z+=w*(p.z>0.?max(0.,max(t0,t1)):min(0.,min(t0,t1)))*.42;p.xz*=1.+w*.08*min(am,1.2);p.z+=sin(ph+p.x*6.)*w*.02*am;}
 if(id==9.){float nd=(has(8.)?.38*(1.-wu):0.)-iR.z*.65;p=rx(p,1.48,0.,nd);n=rx(n,0.,0.,nd);p=rotY(p,-iR.w*.75);n=rotY(n,-iR.w*.75);}
 {float w=id==0.?smoothstep(.90,1.30,y0):arm||id==9.||id==12.?1.:0.;float sw=w*-.07*L*am*(1.-wu);p=rotY(p,iR.w*w+sw*(id==9.?0.:1.));n=rotY(n,iR.w*w);p=rx(p,.93,0.,iR.z*w);n=rx(n,0.,0.,iR.z*w);}
 p.y+=(abs(cos(ph))*.032*am-.012*am)*(1.-wl)-iT.z;p.x+=sin(ph)*.010*am*(1.-wl);
 if(iK.w!=0.){float c=cos(iK.w),s=sin(iK.w);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);}
 if(iT.y!=0.){p=rx(p,.15,0.,iT.y);n=rx(n,0.,0.,iT.y);}
 p*=iB.z;if(!vis)p=vec3(0.,-9.,0.);
 vec3 skin=mix(vec3(.66,.42,.30),vec3(.50,.30,.20),iP.w),hair=iF.z<.7?vec3(.020,.016,.014):iF.z<.86?vec3(.09,.045,.022):iF.z<.95?vec3(.22,.13,.06):iF.z<.985?vec3(.30,.10,.12):vec3(.42,.42,.43);
 vC=m==0.?skin:m==1.?iJ.rgb:m==2.?iP.rgb:m==3.?(iF.w<.4?vec3(.55):iF.w<.8?vec3(.03):vec3(.16,.08,.04)):m==4.?hair:m==5.?iK.rgb:m==6.?mix(iK.gbr,vec3(.5,.45,.38),step(.5,iF.w)):m==7.?mix(vec3(.05,.05,.06),iK.brg,step(.55,iF.z)):m==8.?(iF.w<.35?vec3(.52,.56,.60):iF.w<.7?vec3(.03,.035,.05):iK.rgb):m==9.?vec3(.55,.75,1.):m==10.?vec3(.42,.33,.24):m==12.?vec3(.012,.012,.014):m==13.?vec3(.60,.59,.57):m==14.?vec3(.50,.50,.52):vec3(.7);
 vHr=hair;vQ=vec4(id,m,f,iF.w);vPat=iJ.w*7.99;vHt=(has(15.)?2.:0.)+(iT.y<-.9?0.:1.);vN=rotY(n,iA.w);vW=rotY(p,iA.w)+iA.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
export const FS = /* glsl */`varying vec3 vN,vC,vL,vHr;varying vec4 vQ;varying float vPat,vHt;
void main(){vec3 n=normalize(vN),a=vC,V=normalize(cameraPosition-vW);if(dot(n,V)<0.)n=-n;float m=floor(vQ.y+.5),d=distance(vW,cameraPosition),nr=1.-smoothstep(14.,34.,d),pt=floor(vPat),sp=0.;
 if(m==1.){ // 0-3 숏/롱패딩 퀼팅, 4 코트, 5 체크, 6 플리스, 7 배색
  if(pt<4.){float fr=pt<1.5?9.:13.,h=fract(vL.y*fr+.15*sin(vL.x*20.)*step(2.5,pt)),q=abs(h-.5)*2.;a*=mix(1.,.45+.65*sqrt(max(0.,1.-q*q*q*.95)),max(nr,.25));n.y+=(h-.5)*.8*nr;n.y+=(ns(vec2(vL.x*46.+vL.z*46.,vL.y*24.))-.5)*.32*nr*q;n=normalize(n);sp=.20;}
  if(pt==4.)a*=.90+.20*ns(vL.xy*140.+vL.z*90.);
  if(pt==5.){vec2 g=abs(fract(vL.xy*vec2(8.,8.))-.5);a*=1.-.45*step(.32,g.x);a*=1.-.35*step(.32,g.y);a+=vec3(.10,.03,.02)*step(.46,max(g.x,g.y));}
  if(pt==6.)a*=.70+.55*ns(vL.xy*85.+vL.z*60.);
  if(pt==7.&&vL.y>1.22&&vQ.x<8.)a=mix(vec3(.03),vec3(.7),step(.5,vQ.w));
  if(pt==8.){ // 검은 가죽: 잔주름, 접힌 자리의 윤, 재봉선
   float w1=ns(vec2(vL.x*22.+vL.z*18.,vL.y*28.)),w2=ns(vec2(vL.x*85.+vL.z*78.,vL.y*96.)),w3=ns(vec2(vL.x*9.-vL.z*11.,vL.y*13.+4.));a*=.70+.40*w1+.25*w2;n=normalize(n+vec3(w1-.5+(w3-.5)*.7,(w2-.5)*.45+(w1-.5)*.8,(w1-.5)-(w3-.5)*.5)*.40*nr);sp=1.4+.8*w1;
   if(vQ.x<.5){float x=abs(vL.x),op=clamp((vL.y-1.205)*.235,0.,.050);if(vL.y>1.205&&vL.y<1.445&&vL.z>.012&&x<op)discard;
    float s=min(abs(vL.y-.948),vL.z<0.?min(abs(vL.y-1.318),vL.y<1.318?abs(x-.088-.02*(vL.y-1.1)):1.):1.);a*=1.-.6*smoothstep(.0030,.0008,s)*nr;a*=1.+.7*smoothstep(.0016,.0006,abs(s-.0055))*step(.5,fract((vL.x+vL.y+vL.z)*170.))*nr;
    a*=mix(.55,1.,smoothstep(.0,.05,vL.y-.895));}
   else{float s=min(abs(vL.y-.892),abs(vL.z+.012)+step(1.33,vL.y)+step(0.,vL.x*(mod(vQ.x,2.)>.5?-1.:1.)-.0)*0.+step(abs(vL.x),.232));a*=1.-.5*smoothstep(.0028,.0008,s)*nr;}}
  if(vQ.x<.5&&pt!=8.){float rib=.72+.28*step(.5,fract(vL.x*70.+vL.z*70.));if(vL.y<.852)a*=mix(1.,rib*.85,nr);
   if(vL.z>.05){float z_=abs(vL.x);a*=1.-.6*smoothstep(.007,.004,z_)*nr;a=mix(a,vec3(.5),smoothstep(.0022,.0012,z_)*nr*.7*step(.86,vL.y));float pk=abs(vL.x-sign(vL.x)*(.098+(vL.y-.95)*.28));a*=1.-.6*smoothstep(.0045,.002,pk)*step(.90,vL.y)*step(vL.y,1.01)*nr;
    if(pt==4.||pt==5.){float b=length(vec2(z_-.045,fract(vL.y*6.)/6.-.08));a*=1.-.7*step(b,.011)*nr*step(vL.y,1.3);float lp=smoothstep(.006,.002,abs(z_-.02-(1.43-vL.y)*-.0-(vL.y-1.16)*.30))*step(1.16,vL.y);a*=1.-.5*lp*nr;}
    if(vQ.w>.72&&pt<4.)a=mix(a,vec3(.75),step(length(vec2(vL.x-.09,(vL.y-1.27)*1.6)),.018)*nr);}
   a*=mix(.72,1.,smoothstep(1.47,1.40,vL.y)+step(1.47,vL.y));}
  else if(vQ.x<5.&&vL.y<.905&&pt!=8.)a*=mix(1.,.70+.25*step(.5,fract(vL.z*90.+vL.x*60.)),nr);
 }
 if(m==2.){a*=.84+.24*ns(vL.xy*vec2(110.,34.)+vL.z*40.);float fo=exp(-pow((vL.y-.50)/.07,2.))+exp(-pow((vL.y-.13)/.06,2.));n.y+=sin(vL.y*150.+vL.x*36.+vL.z*22.)*.24*fo*nr;n=normalize(n);a*=mix(.62,1.,smoothstep(.0,.055,abs(vL.x)))*mix(.75,1.,smoothstep(.88,.78,vL.y));a*=1.-.22*smoothstep(.0035,.001,abs(abs(vL.x)-.160+.03*(0.9-vL.y)))*nr;}
 if(m==2.&&vC.b>vC.r*1.7&&vC.b>.05){float fd=exp(-pow((vL.y-.70)/.13,2.))*smoothstep(.02,.09,vL.z)+.6*exp(-pow((vL.y-.47)/.05,2.))*smoothstep(.02,.07,vL.z);a=mix(a,a*1.7+.02,fd*.6);a*=.88+.24*step(.5,fract((vL.x+vL.y*.9+vL.z)*210.))*nr;a=mix(a,vec3(.42,.24,.09),smoothstep(.0022,.0008,abs(abs(vL.z+.002)-.004))*step(.12,abs(vL.x))*.55*nr);a=mix(a,a*1.5,smoothstep(.115,.105,vL.y));a=mix(a,vec3(.40,.23,.09),smoothstep(.0022,.0008,abs(vL.y-.112))*.6*nr);} // 청바지
 if(m==2.&&pt==8.){float k=ns(vec2(vL.x*30.,vL.y*18.)+vL.z*9.),fr=smoothstep(-.005,.075,vL.z),x=abs(vL.x),w=exp(-pow((vL.y-.690)/.120,2.))*fr*(.55+.6*k)+.75*exp(-pow((vL.y-.485)/.055,2.))*fr*(.4+.8*k);w+=.35*exp(-pow((vL.y-.66)/.14,2.))*smoothstep(-.03,-.09,vL.z)*k; // 허벅지·무릎이 하얗게 바랜 물빠짐
  w+=.20*k*fr*smoothstep(.02,.07,x)*exp(-pow((vL.y-.830)/.030,2.))*pow(.5+.5*sin((vL.y-.22*x+.02*k)*190.),3.);a=mix(a,vec3(.42,.47,.53)*(.85+.3*k),clamp(w,0.,.82));a*=mix(1.,.62,smoothstep(.30,.12,vL.y)*.6);
  float st=1.;if(vL.z>.02)st=min(st,abs(length(vec2(x-.158,vL.y-.945))-.082));if(vL.z<-.02&&vL.y<.862&&vL.y>.735){float bx=min(min(abs(x-.044),abs(x-.134)),min(abs(vL.y-.858),abs(vL.y-.742-.012*abs(x-.089)/.045)));if(x>.042&&x<.136)st=min(st,bx);}a*=1.-.45*smoothstep(.0045,.002,st)*nr;a=mix(a,vec3(.36,.22,.09),smoothstep(.0016,.0006,abs(st-.0045))*step(.4,fract((vL.x+vL.y)*150.))*.8*nr);}
 if(m==3.&&pt==8.){float k=ns(vL.xy*150.+vL.z*130.),k2=ns(vL.xz*34.+vL.y*20.);if(vL.y<.0268){a=vec3(.030,.020,.014)*(.8+.4*step(.5,fract((vL.z+vL.x)*60.)));}else{a*=.72+.40*k+.12*k2;a*=1.-.5*smoothstep(.003,.001,abs(vL.z-.028-.35*(vL.y-.07)))*step(.045,vL.y)*nr;a*=1.-.4*smoothstep(.0025,.001,abs(vL.y-.034))*nr;}} // 스웨이드 부츠
 if(m==13.){a*=.86+.16*ns(vL.xy*60.)+.04*step(.5,fract(vL.x*160.));a*=1.-.25*smoothstep(.003,.001,abs(vL.y-1.403));a*=mix(.50,1.,smoothstep(0.,.016,clamp((vL.y-1.205)*.235,0.,.05)-abs(vL.x)+.006));}
 if(m==3.&&vQ.x<9.&&pt!=8.){a=mix(vec3(.62,.61,.58)*(vQ.w<.8?1.:.35),a,smoothstep(.021,.027,vL.y));if(vL.z>.02&&vL.y>.05)a*=1.-.35*step(.6,fract(vL.z*42.))*step(abs(abs(vL.x)-.095),.018)*nr;sp=.10;}
 if(m==0.){float bl=dot(n,V);a*=vec3(1.)+vec3(.10,.0,-.03)*(1.-bl);
  if(vQ.x>8.5&&vL.z>.025){float px=max(fwidth(vL.y),fwidth(vL.x))*.9+.0002,fem=step(1.5,vHt),op=mod(vHt,2.),x=abs(vL.x),ex=x-.0335,ey=vL.y-1.6255;
   a=mix(a,a*vec3(1.12,.80,.74),.55*exp(-pow(length(vec2(ex-.012,(ey+.036)*1.1))/.020,2.)));a*=1.-.22*exp(-pow(length(vec2(ex*.8,ey-.003))/.020,2.))*(1.-.4*fem);
   float hh=mix(.0010,.0074+.0014*fem,op),up=hh*sqrt(max(0.,1.-pow(ex/.0172,2.)))+.0011*ex/.017,lw=-hh*.72*sqrt(max(0.,1.-pow(ex/.0172,2.))),in_=smoothstep(-px,px,min(up-ey,ey-lw))*step(abs(ex),.0172);
   vec3 eye=mix(vec3(.74,.72,.70),vec3(.045,.024,.014),smoothstep(.0088+px,.0088-px,length(vec2(vL.x-sign(vL.x)*.0332,ey-.0002))));eye=mix(eye,vec3(.006),smoothstep(.0042+px,.0042-px,length(vec2(ex,ey))));eye+=.8*smoothstep(.0021+px,.0021-px,length(vec2(vL.x-sign(vL.x)*.0332-.0028,ey-.0034)));eye*=mix(.55,1.,smoothstep(up,up-.004,ey));
   a=mix(a,eye,in_);float lid=smoothstep(.0013+.0007*fem+px,.0002,abs(ey-up))*smoothstep(.0195,.0165,abs(ex-.0012*fem));a=mix(a,vec3(.016,.010,.009),lid*.92);a*=1.-.28*smoothstep(.0011+px,.0002,abs(ey-up-.0048))*step(abs(ex),.015);
   float by=.0205-.9*pow(max(0.,abs(ex+.002)-.003),2.)*22.*.5,bw=(.0030-.0010*fem)*smoothstep(.0225,.012,abs(ex));a=mix(a,vHr*.8+a*.08,.85*smoothstep(bw+px,bw-px*.5,abs(ey-by))*smoothstep(.0225,.0185,abs(ex)));
   float my=vL.y-1.5535+.0022*cos(vL.x*165.)*.6,mx=smoothstep(.0215,.0150,x),lip=smoothstep(.0062+px,.0040,abs(my+.0010))*mx;a=mix(a,mix(a*vec3(.95,.62,.58),vec3(.50,.13,.13),fem*.65),lip*.8);a*=1.-.62*smoothstep(.0011+px,.0002,abs(my))*mx;
   a*=1.-.35*smoothstep(.0035+px,.0015,length(vec2(x-.0066,(vL.y-1.5915)*1.3)));a*=mix(.80,1.,smoothstep(1.492,1.52,vL.y));if(pt==8.){float b=smoothstep(1.572,1.545,vL.y+.55*max(0.,.03-x)*step(1.545,vL.y)-.35*max(0.,x-.045))*(1.-lip);a=mix(a,a*vec3(.72,.70,.70),b*(.55+.35*ns(vL.xy*420.)));a*=1.-.16*smoothstep(.040,.062,x)*smoothstep(1.60,1.56,vL.y);}}
  else if(vQ.x<5.&&vQ.x>0.&&vL.y<.80){a*=1.-.30*smoothstep(.0022,.0006,abs(fract((vL.z+.03)*48.)-.5)/48.)*nr;}
  if(vQ.x<.5)a*=pt==8.?.80:.72;}
 if(m==4.){float an=atan(vL.x,vL.z+.004),st=ns(vec2(an*26.,vL.y*7.))*.6+ns(vec2(an*70.,vL.y*11.))*.4;a*=mix(1.,.55+.95*st,nr);a*=mix(.55,1.,smoothstep(1.34,1.60,vL.y));n=normalize(n+vec3(cos(an),0.,-sin(an))*(st-.5)*.5*nr);sp=.55*smoothstep(.055,.0,abs(vL.y-1.705+.02*st))*(.4+st)+.08;}
 if(m==5.||m==6.){a*=.70+.40*abs(sin(vL.x*110.+vL.z*60.))*nr+.1;if(m==5.&&vL.y<1.70&&vQ.x>8.)a*=.9;}
 if(m==7.){a*=.88+.2*ns(vL.xy*120.);sp=.08;}
 if(m==10.)a*=.55+.8*ns(vL.xy*190.+vL.z*90.);
 if(m==11.)a*=1.-.10*step(.7,fract(vL.y*58.))*nr;
 vec3 L=amb(n)*1.3+loc(vW,n,1.)*1.45;vec3 c=a*L;float fr_=1.-clamp(dot(n,V),0.,1.),rim=fr_*fr_*fr_;c+=lmap(vW+(vW-cameraPosition)*.12).rgb*uNight*rim*.10;c+=L*rim*.05;
 if(sp>0.){vec3 h=normalize(V+vec3(-.35,.8,.3));c+=L*sp*.35*pow(max(dot(n,h),0.),m==4.?26.:18.);}
 if(m==1.&&pt==8.){vec3 r=reflect(-V,n);c+=L*(.035+.50*rim)*(smoothstep(.05,.55,r.y)*.75+.25*smoothstep(-.6,.1,r.y))+L*.10*pow(max(r.y*.8+r.x*.35,0.),9.);}
 if(m==14.){vec3 r=reflect(-V,n);c=a*L*.45+L*mix(.10,1.0,smoothstep(-.1,.7,r.y))*.75;}
 if(m==12.){vec3 r=reflect(-V,n);float hz=smoothstep(-.15,.55,r.y);c=a*L+L*(.10+.75*fr_*fr_)*mix(vec3(.05),vec3(.62,.66,.78),hz)+L*1.6*pow(max(dot(n,normalize(V+vec3(-.35,.8,.3))),0.),60.);}
 if(m==8.){c=a*(L+lmap(vW).rgb*uNight*.4);c=mix(c,vec3(.6,.64,.7)*L,(1.-uIn)*smoothstep(.5,.95,n.y)*.5);}else if(m!=9.&&m!=0.&&m<11.5&&!(pt==8.&&(m==1.||m==3.)))c=mix(c,vec3(.6,.64,.7)*L,(1.-uIn)*smoothstep(.75,1.,n.y)*.35*ns(vL.xz*60.));
 if(m==9.)c=a*2.6;c=fog(c,vW,cameraPosition);WIREOUT(.8)gl_FragColor=vec4(c,1.);}`;
