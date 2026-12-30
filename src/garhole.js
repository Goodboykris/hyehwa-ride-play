// 국제관 지하주차장 진입로가 광장 바닥을 잘라낸 자리: 화면(셰이더)과 충돌이 함께 쓴다
export const GAR = { x: -253.24, z: -245.68, rx: .459, rz: .889, W: 7.6, L: 17, y0: 60.7, y1: 62.0,
  A0: -26.6, A1: 29.4, D: 16.6 /* 왼쪽 날개 깊이 */, A2: -13.6, D2: 33.2 /* A2 오른쪽은 국제관 건물 밑까지 들어간다 */, A3: 21.6, B3: 5.4 /* A3 오른쪽은 위쪽 땅이 낮아져 앞줄이 없다 */ };
export const M1 = -8.5, M2 = -24.7 /* 두 통로 가운데 */, CROSS = [-11, 5.3, 26.8] /* 두 통로를 잇는 곳. 가운데는 사람만 지나는 샛길 */, ST = 2.6 /* 칸 너비 */;
// 주차 칸 줄: [왼쪽 끝 a, 칸 수, b 안쪽 끝, b 입구 쪽 끝, 바퀴 멈춤턱 b]
export const ROWS = [[-26.6, 10, -5.4, -.5, -1.1], [8.6, 5, -5.4, -.5, -1.1], [-26.6, 5, -16.5, -11.6, -16.05], [-8.4, 5, -16.5, -11.6, -16.05], [6, 7, -16.5, -11.6, -16.05], [-8.4, 5, -21.4, -16.5, -17.05], [6, 7, -21.4, -16.5, -17.05], [-11, 6, -33.1, -28.1, -32.75], [6, 9, -33.1, -28.1, -32.75]];
export const PIL = [...[-18.8, -11, -3.2, 8.6, 16.4].map(a => [a, -5.05]), [-18.8, -11.95], ...[-8.4, -3.2, 8.6, 16.4, 24.2].flatMap(a => [[a, -11.95], [a, -21.05]]), ...[-11, -3.2, 8.6, 16.4].map(a => [a, -28.45])]; // 기둥 가운데(.55 정사각)
export const LAMP0 = -24.65, LAMPD = 3.9, LAMPN = 14, LAMP2 = 3 /* 안쪽 통로 등은 여기서부터 */, DEAD = [[3, 9], [5, 10]] /* 통로마다 꺼진 등: 그 아래는 어둡다 */, SPOTS = [[25.5, -30.2], [-11, -17.6], [26.8, -16.5]] /* 맨 안쪽 칸, 승강기 앞, 오른쪽 이음길 */, EXIT = [-13.2, -20.1] /* 비상구 등 */;
// 왼쪽 통로 끝 벽 뒤의 기계실(퀘스트 3, 가상의 방): A 왼쪽 끝, A1 문 안쪽 면, B0~B1, D 문 가운데 b, LA·LB·LY 매달린 전등
export const ROOM = { A: -32.4, A1: -26.75, B0: -11.4, B1: -5.6, D: -8.5, H: 2.05, LA: -29.45, LB: -8.2, LY: 62.55 };
export const garRoom = (a, b, pad = 0) => a > ROOM.A - pad && a < GAR.A0 + pad && b > ROOM.B0 - pad && b < ROOM.B1 + pad;
export const garIn = (a, b, pad = 0) => garRoom(a, b, pad) || a > GAR.A0 - pad && a < GAR.A1 + pad && (a < GAR.A3 + pad || b < pad - GAR.B3) && b > -(a < GAR.A2 ? GAR.D : GAR.D2) - pad;
export const garFloor = b => GAR.y0 + (GAR.y1 - GAR.y0) * Math.max(0, Math.min(1, b / GAR.L));
// 이 자리의 주차장 바닥 높이(없으면 null). 입구 안쪽(광장 밑)은 지금 발 높이가 광장보다 낮을 때만
export function garAt(x, z, y = -1e9, pad = 0) { const dx = x - GAR.x, dz = z - GAR.z; if (dx * dx + dz * dz > 2100) return null; const a = dx * GAR.rx + dz * GAR.rz, b = -dx * GAR.rz + dz * GAR.rx; if (b >= 0) return a > -pad && a < GAR.W + pad && b < GAR.L + pad ? garFloor(b) : null; return garIn(a, b, pad) && y < 62.55 /* 보·배관 바로 밑: 카메라 천장도 여기다 */ ? GAR.y0 : null; }
// 경찰 길 찾기용 1m 칸: 진입로 양옆 벽. 0 상관없는 곳, 1 지나갈 수 있음, 2 벽
export function garCell(x, z) { const dx = x - GAR.x, dz = z - GAR.z, a = dx * GAR.rx + dz * GAR.rz, b = -dx * GAR.rz + dz * GAR.rx; return b > -.4 && b < GAR.L && a > -1.2 && a < GAR.W + 1.2 ? a > .2 && a < GAR.W - .2 ? 1 : 2 : 0; }
// 광장보다 낮은 주차장 안에 있는가(위쪽 땅·건물 외벽과 부딪히지 않는다)
export const garDeep = (x, z, y) => { if (!(y < 62.55) || y < 59) return false; const dx = x - GAR.x, dz = z - GAR.z; if (dx * dx + dz * dz > 2100) return false; const b = -dx * GAR.rz + dz * GAR.rx; return b < -1.2 && garIn(dx * GAR.rx + dz * GAR.rz, b, .5); };
export const GAR_GLSL = `if(uGar>.5&&gin(vW))discard;if(p.x>-275.&&p.x<-245.&&p.y>-250.&&p.y<-225.){vec2 g_=p-vec2(${GAR.x},${GAR.z});float ga=dot(g_,vec2(${GAR.rx},${GAR.rz})),gb=dot(g_,vec2(-${GAR.rz},${GAR.rx}));if(ga>0.&&ga<${GAR.W.toFixed(1)}&&gb>-.2&&gb<${GAR.L.toFixed(1)})discard;}`;
export const camBox = []; // 카메라만 막는 상자(비닐 노점 등): [x, z, 가로축 x·z, 반폭, 반깊이, 높이]

// 지하 조명(모든 셰이더가 함께 쓴다): 천장 형광등만 비춘다. 하늘빛과 거리 등은 입구 쪽에서만 조금 들어온다. uGar 는 카메라가 가까울 때만 1
const f1 = v => { const s = String(+v.toFixed(3)); return s.includes('.') ? s : s + '.'; };
export const GAR_LIT = `uniform float uGar,uGarL;uniform vec3 uGarS;
vec2 gq(vec3 p){vec2 d=p.xz-vec2(${f1(GAR.x)},${f1(GAR.z)});return vec2(dot(d,vec2(${f1(GAR.rx)},${f1(GAR.rz)})),dot(d,vec2(${f1(-GAR.rz)},${f1(GAR.rx)})));}
float gw(vec3 p){if(uGar<.5||p.y>62.97||p.y<60.3)return 0.;vec2 g=gq(p);if(g.x<=${f1(GAR.A0)}&&g.x>${f1(ROOM.A - .2)}&&g.y>${f1(ROOM.B0 - .2)}&&g.y<${f1(ROOM.B1 + .2)})return 1.;if(g.x<${f1(GAR.A0 - .2)}||g.x>${f1(GAR.A1 + .2)}||g.y<(g.x<${f1(GAR.A2 - .2)}?${f1(-GAR.D - .2)}:${f1(-GAR.D2 - .2)})||g.x>${f1(GAR.A3 + .2)}&&g.y>${f1(.2 - GAR.B3)})return 0.;return g.y<0.?1.:g.x>-.2&&g.x<${f1(GAR.W + .2)}&&g.y<9.?exp(-g.y*.5):0.;}
bool gin(vec3 p){if(p.y>62.94||p.y<60.3)return false;vec2 g=gq(p);if(g.x<=${f1(GAR.A0)}&&g.x>${f1(ROOM.A)}&&g.y>${f1(ROOM.B0)}&&g.y<${f1(ROOM.B1)})return true;return g.x>${f1(GAR.A0)}&&g.x<${f1(GAR.A1)}&&g.y<(g.x>${f1(GAR.A3)}?${f1(-GAR.B3)}:-.6)&&g.y>(g.x<${f1(GAR.A2)}?${f1(-GAR.D)}:${f1(-GAR.D2)});} // 넓어진 안쪽으로 튀어나온 땅·건물 기초를 지울 자리
float gl1(vec3 d,vec3 n,float k){float q=dot(d,d);return (.30+.70*max(dot(d,n)/sqrt(q+.01),0.))/(1.+k*q);}
vec3 glit(vec3 p,vec3 n){vec2 g=gq(p);n=vec3(dot(n.xz,vec2(${f1(GAR.rx)},${f1(GAR.rz)})),n.y,dot(n.xz,vec2(${f1(-GAR.rz)},${f1(GAR.rx)})));
 if(g.x<${f1(GAR.A0 - .05)})return vec3(1.,.78,.50)*(gl1(vec3(${f1(ROOM.LA)}+uGarS.x-g.x,${f1(ROOM.LY)}-p.y,${f1(ROOM.LB)}+uGarS.y-g.y),n,.17)*1.15*uGarS.z+.02); // 기계실: 매달린 전구 하나
 float i=floor((g.x-(${f1(LAMP0)}))/${f1(LAMPD)}+.5),L=.05,R=g.y<-16.5&&g.x>${f1(GAR.A2)}?1.:0.;
 for(int k=-1;k<2;k++){float j=i+float(k);if(j<R*${f1(LAMP2)}||j>${f1(LAMPN - 1)}||${[0, 1].map(k => `abs(j-mix(${f1(DEAD[0][k])},${f1(DEAD[1][k])},R))<.1`).join('||')})continue;L+=gl1(vec3(j*${f1(LAMPD)}+${f1(LAMP0)}-g.x,62.86-p.y,mix(${f1(M1)},${f1(M2)},R)-g.y),n,.15);}
 ${SPOTS.map(q => `L+=.85*gl1(vec3(${f1(q[0])}-g.x,62.86-p.y,${f1(q[1])}-g.y),n,.22);`).join('')}return vec3(.90,1.,.95)*(L*.66*uGarL+.016)+vec3(.05,.24,.12)*gl1(vec3(${f1(EXIT[0])}-g.x,62.8-p.y,${f1(EXIT[1])}-g.y),n,.2);}
`;
