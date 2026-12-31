// 대학로11길 뒤편, 건물 사이 막힌 구석의 지하실(퀘스트 3, 지어낸 곳): 벽을 따라 내려가는 바깥 계단과 그 끝 철문 안의 방. 화면(셰이더)·충돌·길 찾기가 함께 쓴다
// 틀: a = 건물 벽에서 바깥으로(+), 방 안은 −26.6 보다 작다. b = 벽을 따라 북쪽으로(+). 방 안 치수는 방을 처음 만들 때 쓰던 숫자 그대로다
const S0 = [234.49, 253.37], S1 = [233.71, 246.15], L = Math.hypot(S1[0] - S0[0], S1[1] - S0[1]), ux = (S1[0] - S0[0]) / L, uz = (S1[1] - S0[1]) / L, AT = 3.9 /* 남쪽 모서리에서 문 가운데까지 */;
export const ROOM = { A0: -26.6, A: -32.4, A1: -26.75, B0: -11.4, B1: -5.6, D: -8.5, H: 2.05, CE: 2.25, LA: -29.45, LB: -8.2, LY: 1.85 }; // A0 건물 벽, A1 문 안쪽 면, D 문 가운데, CE 천장, LA·LB·LY 매달린 전등
export const PIT = { a1: -25.2, b1: -7.8, bl: -9.25 /* 층계참이 끝나고 계단이 시작하는 곳 */, bt: -12.75 /* 골목 바닥 */, n: 15, run: 3.5 / 15 }; // 한 단이 17cm 를 넘으면 발이 걸린다
const rx = uz, rz = -ux, X = S0[0] + ux * AT, Z = S0[1] + uz * AT;
export const CEL = { rx, rz, X, Z /* 문 자리 */, x: X - ROOM.A0 * rx + ROOM.D * rz, z: Z - ROOM.A0 * rz - ROOM.D * rx, top: 39.1 /* 골목 높이 */, y0: 36.44, on: false };
export const celXZ = (a, b) => [CEL.x + a * rx - b * rz, CEL.z + a * rz + b * rx], celAB = (x, z) => { const dx = x - CEL.x, dz = z - CEL.z; return [dx * rx + dz * rz, -dx * rz + dz * rx]; };
const near = (x, z) => { const dx = x - X, dz = z - Z; return dx * dx + dz * dz < 144; }, RISE = (CEL.top - CEL.y0) / (PIT.n + 1), inRoom = (a, b, p) => a > ROOM.A - p && a <= ROOM.A0 && b > ROOM.B0 - p && b < ROOM.B1 + p, inPit = (a, b, p) => a > ROOM.A0 && a < PIT.a1 + p && b > PIT.bt - p && b < PIT.b1 + p;
const stair = b => b >= PIT.bl ? CEL.y0 : CEL.y0 + Math.min(PIT.n + 1, Math.floor((PIT.bl - b) / PIT.run) + 1) * RISE;
// 이 자리의 지하실·계단 바닥 높이(없으면 null). 방 안은 지금 발 높이가 골목보다 낮을 때만
export function celAt(x, z, y = -1e9, pad = 0) { if (!CEL.on || !near(x, z)) return null; const [a, b] = celAB(x, z); return inPit(a, b, pad) ? stair(b) : inRoom(a, b, pad) && y < CEL.y0 + 1.85 ? CEL.y0 : null; }
export const celPart = (x, z, pad = .6) => { if (!CEL.on || !near(x, z)) return 0; const [a, b] = celAB(x, z); return inRoom(a, b, pad) && a < ROOM.A0 - .1 ? 2 : inPit(a, b, pad) || Math.abs(a - ROOM.A0) < .11 && b > PIT.bt - pad && b < PIT.b1 + pad ? 1 : 0; }; // 2 방, 1 계단
// 골목보다 낮은 곳에 있는가(건물 외벽·땅과 부딪히지 않는다)
export function celDeep(x, z, y) { if (!CEL.on || y < CEL.y0 - 2 || !near(x, z)) return false; const [a, b] = celAB(x, z); return inRoom(a, b, .5) && y < CEL.y0 + 1.9 || inPit(a, b, .05) && y < CEL.top - .9; }
// 0 방, 1 층계참, 2 계단, 3 바깥
export function celZone(x, z, y) { if (!CEL.on || !near(x, z)) return 3; const [a, b] = celAB(x, z); return inRoom(a, b, .1) && a < ROOM.A0 - .1 && y < CEL.y0 + 1.5 ? 0 : a > ROOM.A0 - .11 && a < PIT.a1 + .1 && b > PIT.bt && b < PIT.b1 + .1 ? b > PIT.bl ? 1 : 2 : 3; }
const MA = (ROOM.A0 + PIT.a1) / 2; export const TOP = celXZ(MA, PIT.bt - .85), FOOT = celXZ(MA, ROOM.D), DOORIN = celXZ(ROOM.A0 - .95, ROOM.D); // 계단 위, 문 앞, 문 안
export function celNext(x, z, y, T, t) { // 계단과 문을 지나는 길: 다음에 갈 곳. t = 목표가 있는 곳(celZone)
  const f = celZone(x, z, y), [a, b] = celAB(x, z); if (f === 0) return t === 0 ? T : Math.abs(b - ROOM.D) < .3 ? FOOT : a > ROOM.A0 - .7 ? celXZ(a, ROOM.D) : DOORIN; if (f === 3) return t === 3 ? T : Math.hypot(x - TOP[0], z - TOP[1]) < .9 ? FOOT : TOP;
  return t === 3 ? Math.abs(a - MA) < .3 ? TOP : celXZ(MA, Math.min(b, PIT.bl)) : t === 0 && Math.abs(b - ROOM.D) < .3 ? DOORIN : t === 0 || f === 2 ? FOOT : T; }
const f1 = v => { const s = String(+v.toFixed(4)); return s.includes('.') ? s : s + '.'; };
export const CEL_CUT = `if(uGar>1.5&&p.x>${f1(X - 6)}&&p.x<${f1(X + 6)}&&p.y>${f1(Z - 6)}&&p.y<${f1(Z + 7)}){vec2 e_=p-vec2(${f1(CEL.x)},${f1(CEL.z)});float ea_=dot(e_,vec2(${f1(rx)},${f1(rz)})),eb_=dot(e_,vec2(${f1(-rz)},${f1(rx)}));if(ea_>${f1(ROOM.A0 - .02)}&&ea_<${f1(PIT.a1 + .02)}&&eb_>${f1(PIT.bt)}&&eb_<${f1(PIT.b1 + .02)})discard;}`; // 계단 위의 땅
export const CEL_LIT = `vec2 cq(vec3 p){vec2 d=p.xz-vec2(${f1(CEL.x)},${f1(CEL.z)});return vec2(dot(d,vec2(${f1(rx)},${f1(rz)})),dot(d,vec2(${f1(-rz)},${f1(rx)})));}
float cw(vec3 p){if(p.y>${f1(CEL.y0 + ROOM.CE + .02)}||p.y<${f1(CEL.y0 - .5)})return 0.;vec2 g=cq(p);return g.x>${f1(ROOM.A - .2)}&&g.x<=${f1(ROOM.A0 - .02)}&&g.y>${f1(ROOM.B0 - .2)}&&g.y<${f1(ROOM.B1 + .2)}?1.:0.;}
bool cin(vec3 p){if(p.y>${f1(CEL.top - .03)}||p.y<${f1(CEL.y0 - .6)})return false;vec2 g=cq(p);return g.x>${f1(ROOM.A)}&&g.x<${f1(ROOM.A0 + .04)}&&g.y>${f1(ROOM.B0)}&&g.y<${f1(ROOM.B1)}||g.x>${f1(ROOM.A0 - .1)}&&g.x<${f1(PIT.a1)}&&g.y>${f1(PIT.bt)}&&g.y<${f1(PIT.b1)};} // 방과 계단으로 튀어나온 건물 기초를 지울 자리
`, CEL_GLIT = `if(uGar>1.5){vec2 g=cq(p);vec3 m=vec3(dot(n.xz,vec2(${f1(rx)},${f1(rz)})),n.y,dot(n.xz,vec2(${f1(-rz)},${f1(rx)})));return vec3(1.,.78,.50)*(gl1(vec3(${f1(ROOM.LA)}+uGarS.x-g.x,${f1(CEL.y0 + ROOM.LY)}-p.y,${f1(ROOM.LB)}+uGarS.y-g.y),m,.17)*1.15*uGarS.z+.02);}`; // 매달린 전구 하나만 비춘다
