// 국제관 지하주차장 진입로가 광장 바닥을 잘라낸 자리: 화면(셰이더)과 충돌이 함께 쓴다
export const GAR = { x: -253.24, z: -245.68, rx: .459, rz: .889, W: 7.6, L: 17, D: 11, y0: 60.7, y1: 62.0 };
export const garFloor = b => GAR.y0 + (GAR.y1 - GAR.y0) * Math.max(0, Math.min(1, b / GAR.L));
// 이 자리의 주차장 바닥 높이(없으면 null). 입구 안쪽(광장 밑)은 지금 발 높이가 광장보다 낮을 때만
export function garAt(x, z, y = -1e9, pad = 0) { const dx = x - GAR.x, dz = z - GAR.z; if (dx * dx + dz * dz > 700) return null; const a = dx * GAR.rx + dz * GAR.rz, b = -dx * GAR.rz + dz * GAR.rx; if (b >= 0) return a > -pad && a < GAR.W + pad && b < GAR.L + pad ? garFloor(b) : null; return b > -GAR.D - pad && a > -3.2 - pad && a < GAR.W + 3.2 + pad && y < 62.4 ? GAR.y0 : null; }
export const GAR_GLSL = `if(p.x>-275.&&p.x<-245.&&p.y>-250.&&p.y<-225.){vec2 g_=p-vec2(${GAR.x},${GAR.z});float ga=dot(g_,vec2(${GAR.rx},${GAR.rz})),gb=dot(g_,vec2(-${GAR.rz},${GAR.rx}));if(ga>0.&&ga<${GAR.W.toFixed(1)}&&gb>-.2&&gb<${GAR.L.toFixed(1)})discard;}`;
export const camBox = []; // 카메라만 막는 상자(비닐 노점 등): [x, z, 가로축 x·z, 반폭, 반깊이, 높이]
