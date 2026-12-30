// 국제관 지하주차장 진입로가 광장 바닥을 잘라낸 자리: 화면(셰이더)과 충돌이 함께 쓴다
export const GAR = { x: -253.24, z: -245.68, rx: .459, rz: .889, W: 7.6, L: 17, y0: 60.7, y1: 62.0,
  A0: -24, A1: 16.4, D: 16.6 /* 안쪽 깊이 */, A2: 2, D2: 14.6 /* A2 오른쪽은 건물 기초 때문에 얕다 */ };
export const PIL = [-18.8, -11, -3.2, 8.6].flatMap(a => [[a, -5.05], [a, -11.65]]); // 기둥 가운데(.55 정사각)
export const LAMP0 = -22.05, LAMPD = 3.9, LAMPB = -8.3, DEAD = [2, 5] /* 꺼진 등: 그 아래는 어둡다 */, SPOTS = [[-22.7, -12.2], [11.6, -13.2]] /* 맨 안쪽 칸, 승강기 앞 */;
export const garIn = (a, b, pad = 0) => a > GAR.A0 - pad && a < GAR.A1 + pad && b > -(a < GAR.A2 ? GAR.D : GAR.D2) - pad;
export const garFloor = b => GAR.y0 + (GAR.y1 - GAR.y0) * Math.max(0, Math.min(1, b / GAR.L));
// 이 자리의 주차장 바닥 높이(없으면 null). 입구 안쪽(광장 밑)은 지금 발 높이가 광장보다 낮을 때만
export function garAt(x, z, y = -1e9, pad = 0) { const dx = x - GAR.x, dz = z - GAR.z; if (dx * dx + dz * dz > 1000) return null; const a = dx * GAR.rx + dz * GAR.rz, b = -dx * GAR.rz + dz * GAR.rx; if (b >= 0) return a > -pad && a < GAR.W + pad && b < GAR.L + pad ? garFloor(b) : null; return garIn(a, b, pad) && y < 62.55 /* 보·배관 바로 밑: 카메라 천장도 여기다 */ ? GAR.y0 : null; }
export const GAR_GLSL = `if(p.x>-275.&&p.x<-245.&&p.y>-250.&&p.y<-225.){vec2 g_=p-vec2(${GAR.x},${GAR.z});float ga=dot(g_,vec2(${GAR.rx},${GAR.rz})),gb=dot(g_,vec2(-${GAR.rz},${GAR.rx}));if(ga>0.&&ga<${GAR.W.toFixed(1)}&&gb>-.2&&gb<${GAR.L.toFixed(1)})discard;}`;
export const camBox = []; // 카메라만 막는 상자(비닐 노점 등): [x, z, 가로축 x·z, 반폭, 반깊이, 높이]

// 지하 조명(모든 셰이더가 함께 쓴다): 천장 형광등만 비춘다. 하늘빛과 거리 등은 입구 쪽에서만 조금 들어온다. uGar 는 카메라가 가까울 때만 1
const f1 = v => { const s = String(+v.toFixed(3)); return s.includes('.') ? s : s + '.'; };
export const GAR_LIT = `uniform float uGar,uGarL;
vec2 gq(vec3 p){vec2 d=p.xz-vec2(${f1(GAR.x)},${f1(GAR.z)});return vec2(dot(d,vec2(${f1(GAR.rx)},${f1(GAR.rz)})),dot(d,vec2(${f1(-GAR.rz)},${f1(GAR.rx)})));}
float gw(vec3 p){if(uGar<.5||p.y>62.97||p.y<60.3)return 0.;vec2 g=gq(p);if(g.x<${f1(GAR.A0 - .2)}||g.x>${f1(GAR.A1 + .2)}||g.y<${f1(-GAR.D - .2)})return 0.;return g.y<0.?1.:g.x>-.2&&g.x<${f1(GAR.W + .2)}&&g.y<9.?exp(-g.y*.5):0.;}
float gl1(vec3 d,vec3 n,float k){float q=dot(d,d);return (.30+.70*max(dot(d,n)/sqrt(q+.01),0.))/(1.+k*q);}
vec3 glit(vec3 p,vec3 n){vec2 g=gq(p);n=vec3(dot(n.xz,vec2(${f1(GAR.rx)},${f1(GAR.rz)})),n.y,dot(n.xz,vec2(${f1(-GAR.rz)},${f1(GAR.rx)})));float i=floor((g.x-(${f1(LAMP0)}))/${f1(LAMPD)}+.5),L=.05;
 for(int k=-1;k<2;k++){float j=i+float(k);if(j<0.||j>9.||${DEAD.map(d => `abs(j-${f1(d)})<.1`).join('||')})continue;L+=gl1(vec3(j*${f1(LAMPD)}+${f1(LAMP0)}-g.x,62.86-p.y,${f1(LAMPB)}-g.y),n,.15);}
 ${SPOTS.map(q => `L+=.85*gl1(vec3(${f1(q[0])}-g.x,62.86-p.y,${f1(q[1])}-g.y),n,.22);`).join('')}return vec3(.90,1.,.95)*(L*.66*uGarL+.016)+vec3(.05,.24,.12)*gl1(vec3(8.4-g.x,62.8-p.y,-14.2-g.y),n,.2);}
`;
