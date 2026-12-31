// 경찰관(2016~2025년 근무복, 겨울 형광 점퍼)과 순찰차의 모양. 몸의 관절·셰이더는 body.js 를 함께 쓰고 옷만 COP 로 덧칠한다
import * as T from 'three';
import { G, INSTI, mat, reg } from './core.js';
import { surf, skin, sm, pw, hd, headAt, HEAD, dense, face, hand, F, VS, FS } from './body.js';
import { badge } from './rotary.js';
const PI = Math.PI, C = Math.cos, S = Math.sin;
export const CF = { hero: 1 << F.hero, hip: 1 << 3, held: 1 << 4, ball: 1 << 11, peak: 1 << 14 }; // 허리에 찬 봉, 손에 쥔 봉, 야구모자형, 정모
// ---------- 글자·마크 ----------
function sheet() { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'), P = g.createLinearGradient(0, 0, 0, 256); g.textAlign = 'center'; g.textBaseline = 'middle';
  // 방패 마크(0~256)
  P.addColorStop(0, '#2d62c4'); P.addColorStop(1, '#16397f'); const sh = (k, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(128, 14 + k); g.quadraticCurveTo(190, 34 + k, 236 - k, 30 + k); g.quadraticCurveTo(244 - k, 170, 128, 246 - k); g.quadraticCurveTo(12 + k, 170, 20 + k, 30 + k); g.quadraticCurveTo(66, 34 + k, 128, 14 + k); g.fill(); }; sh(0, '#f2f3ee'); sh(9, P); badge(g, 1, 128, 112, 66); g.fillStyle = '#fff'; g.font = '800 34px Arial,sans-serif'; g.fillText('POLICE', 128, 192);
  g.fillStyle = '#fff'; g.font = '800 176px "Apple SD Gothic Neo","Noto Sans KR",sans-serif'; g.fillText('경찰', 448, 134, 350); g.font = '700 118px Georgia,"Times New Roman",serif'; g.fillText('POLICE', 832, 134, 368);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
let TX; const tex = () => TX ||= sheet();
// ---------- 경찰관 ----------
export function copBody(more) { // more(g): 이 사람만 드는 물건
  dense(1); const g = new G(), t = (p, m, f = -1) => { g.tag = [p, m, f, 0]; return g; };
  // 점퍼: 허리띠에서 한 번 조이고 밑단이 골반을 덮는다
  const JK = [[.846, .150, .116], [.826, .176, .136, 0, -.002], [.842, .188, .147, 0, -.002], [.90, .188, .147, 0, -.001], [.95, .181, .141], [.985, .174, .135, 0, .001], [1.02, .178, .139, 0, .002], [1.08, .187, .146, 0, .004], [1.17, .194, .148, 0, .006], [1.25, .200, .146, 0, .006], [1.31, .200, .137, 0, .003], [1.352, .189, .117, 0, 0], [1.383, .163, .098, 0, -.004], [1.406, .125, .086, 0, -.006], [1.424, .094, .079, 0, -.005], [1.436, .080, .076, 0, -.004]];
  const wr = (p, a) => { const y = p[1], k = Math.exp(-(((y - 1.06) / .07) ** 2)) + .5 * Math.exp(-(((y - .93) / .05) ** 2)) + .25, w = (S(y * 74 + S(a * 3) * 2) * .0026 + S(a * 9 + y * 14) * .0022) * k * sm(1.40, 1.32, y); return [p[0] * (1 + w * 6), y, p[2] * (1 + w * 7)]; };
  t(0, 15); skin(g, JK, 48, 46, .86, wr);
  t(0, 22); skin(g, [[1.405, .086, .082, 0, -.004], [1.44, .083, .081, 0, -.003], [1.478, .081, .080, 0, 0], [1.487, .078, .077, 0, 0], [1.484, .070, .069, 0, 0], [1.43, .062, .060, 0, 0]], 30, 10); // 세운 깃
  t(0, 0); skin(g, [[1.40, .058, .058, 0, -.010], [1.46, .055, .057, 0, -.005], [1.535, .055, .059, 0, .005]], 18, 4);
  // 견장, 허리띠와 주머니, 무전기
  t(0, 17); for (const q of [-1, 1]) surf(g, 8, 8, (u, v) => { const x = .098 + v * .078, w = (u - .5) * .040; return [q * x, 1.424 - (v ** 1.6) * .046 + .004 * S(u * PI), -.004 + w * (1 - .25 * sm(.8, 1, v))]; }, false);
  g.tag[1] = 17; skin(g, [[.952, .178, .138, 0, .001], [.950, .186, .146, 0, .001], [.968, .188, .148, 0, .001], [.992, .187, .147, 0, .001], [1.000, .184, .144, 0, .001], [.998, .176, .136, 0, .001]], 44, 8, .86);
  const lump = (x, y, z, w, h, d, m, nu = 12, nv = 6) => { t(0, m); surf(g, nu, nv, (u, v) => { const a = u * PI * 2, b = (v - .5) * PI, r = pw(C(b), .35); return [x + pw(C(a), .4) * w * r, y + pw(S(b), .5) * h, z + pw(S(a), .4) * d * r]; }); };
  lump(0, .976, .150, .026, .019, .006, 19); lump(.118, .962, .118, .026, .036, .018, 17); lump(.176, .955, .035, .016, .042, .030, 17); lump(-.115, .965, .120, .022, .030, .016, 17); lump(.060, .962, -.146, .034, .028, .014, 17);
  lump(.104, 1.292, .128, .021, .036, .013, 17); t(0, 17).tube([.112, 1.32, .130], [.114, 1.385, .118], .0042, .0032, 6, [1, 1, 1], 0, true); lump(.052, 1.372, .098, .015, .018, .010, 17); // 가슴 무전기, 어깨 마이크
  { t(0, 17); surf(g, 5, 16, (u, v) => { const a = u * PI * 2, y = 1.300 + v * .062, x = .090 - v * .036 + S(v * PI) * .012; return [x + C(a) * .0026, y, .134 - v * .030 + S(v * PI) * .012 + S(a) * .0026]; }); }
  // 허리에 찬 봉
  t(0, 20, 3); surf(g, 10, 14, (u, v) => { const a = u * PI * 2, y = 1.05 - v * .56, r = .0135 + .002 * (v < .3 ? S(v * 120) * .4 + .3 : 0) - .002 * v; return [-.194 - .012 * v + C(a) * r, y, -.030 - .055 * v + S(a) * r]; });
  t(0, 2); skin(g, [[.78, .146, .106], [.85, .160, .116], [.94, .156, .112]], 26, 3, .9);
  for (const q of [-1, 1]) { const i = q < 0 ? 0 : 1;
    t(1 + i, 15); skin(g, [[1.372, .010, .014, q * .150, -.003], [1.366, .038, .047, q * .162, -.002], [1.340, .056, .065, q * .180, -.001], [1.29, .063, .071, q * .198], [1.21, .061, .067, q * .212], [1.13, .058, .063, q * .222], [1.06, .056, .061, q * .228], [.99, .054, .057, q * .235], [.93, .051, .053, q * .239, .001], [.880, .047, .049, q * .241, .002], [.862, .041, .043, q * .242, .002], [.870, .033, .035, q * .242, .002]], 24, 48, 1, (p, a) => { const y = p[1], k = Math.exp(-(((y - 1.10) / .08) ** 2)) + .6 * Math.exp(-(((y - .92) / .04) ** 2)) + .2, w = S(y * 130 + S(a + q) * 2.2) * .0030 * k, cx = q * (.242 - .046 * sm(.95, 1.38, y)); return [p[0] + (p[0] - cx) * w * 17, y, p[2] * (1 + w * 17)]; });
    hand(g, false, q, i);
    t(5 + i, 2); skin(g, [[.93, .070, .090, q * .077, -.004], [.87, .083, .102, q * .084, -.006], [.80, .083, .100, q * .088, -.003], [.70, .078, .088, q * .091, .003], [.60, .070, .077, q * .092, .006], [.50, .064, .070, q * .093, .008], [.40, .061, .068, q * .093, -.003], [.29, .058, .066, q * .093, -.011], [.18, .055, .062, q * .093, -.009], [.11, .056, .064, q * .093, -.004], [.072, .057, .066, q * .093, -.002], [.070, .046, .054, q * .093, -.002]], 24, 46, 1, (p, a) => { const y = p[1], k = Math.exp(-(((y - .50) / .06) ** 2)) + .9 * sm(.20, .10, y) + .5 * Math.exp(-(((y - .83) / .05) ** 2)), w = S(y * 118 + S(a + q) * 2) * .0026 * k; return [p[0] + (p[0] - q * .093) * w * 14, y, p[2] * (1 + w * 14)]; });
    t(7 + i, 3); surf(g, 20, 16, (u, v) => { const z = -.090 + v * .276, a = u * PI * 2, w = .0465 * Math.pow(Math.max(.02, sm(-.02, .15, v)), .4) * (1 + .14 * sm(.35, .72, v)) * Math.pow(Math.max(.02, 1 - sm(.80, 1.02, v)), .5), top = .070 + .070 * (1 - sm(.20, .60, v)) - .022 * sm(.82, 1, v), s = S(a), c = C(a); return [q * .094 + pw(c, .72) * w + q * .008 * sm(.4, 1, v), s > 0 ? .026 + pw(s, .75) * (top - .026) : .001 + .025 * (1 + s) * .3, z]; }); }
  // 손에 쥔 봉: 손 안에서 앞으로 뻗는다. 손목 꺾임은 셰이더의 iK.x
  t(3, 20, 4); surf(g, 12, 26, (u, v) => { const a = u * PI * 2, z = -.105 + v * .64, grip = z < .10, r = (v < .02 || v > .98 ? .006 : grip ? .0150 + .0012 * S(z * 420) : .0128 + .0022 * sm(.2, .52, z)); return [-.240 + C(a) * r, .800 + S(a) * r, .018 + z]; }); surf(g, 14, 4, (u, v) => { const a = u * PI * 2, b = v * PI, r = .013 + .012 * S(b); return [-.240 + C(a) * r, .800 + S(a) * r, .118 + v * .012]; });
  // 머리
  const HD = HEAD.map(r => [...r]); HD[1][1] = .034; HD[2][1] = .054; HD[2][2] = .052; HD[3][1] = .0675; face(g, false, HD, .84);
  t(9, 4); surf(g, 40, 14, (u, v) => { const a = u * PI * 2, c = C(a), s = S(a), f = sm(.30, .72, s), b = sm(.05, -.5, s), L = 1.618 - b * .088 + f * .060, y = 1.752 - (1.752 - L) * Math.pow(v, 1.75), [rx, rz, cz] = headAt(Math.max(1.585, y)), w = .008 * Math.min(1, v * 5) * (1 - .6 * v); return hd([c * (rx + w), y, cz + s * (rz + w)]); });
  const hp = p => hd(p), ring = (R, nu, nv, fl, m) => { t(9, m, fl); surf(g, nu, nv, (u, v) => { const n = R.length - 1, k = Math.min(n - 1e-6, v * n), i = k | 0, q = k - i, e = q * q * (3 - 2 * q), A = R[i], B = R[i + 1], mix = j => A[j] + (B[j] - A[j]) * (j ? e * .5 + q * .5 : q), a = u * PI * 2, x = C(a) * mix(1), z = S(a) * mix(2) + mix(3); return hp([x, mix(0) + z * mix(4), z]); }); };
  // 정모: 검은 띠, 은빛 턱끈, 앞이 들린 넓은 윗판, 광택 챙
  ring([[1.650, .090, .106, -.005, .02], [1.650, .0945, .1105, -.005, .02], [1.672, .0955, .1115, -.005, .03], [1.690, .0965, .1125, -.005, .05]], 44, 6, 14, 23);
  ring([[1.690, .0965, .1125, -.005, .05], [1.700, .106, .123, -.005, .10], [1.713, .118, .135, -.006, .15], [1.722, .1205, .1385, -.007, .17], [1.731, .115, .133, -.008, .17], [1.741, .092, .108, -.009, .16], [1.748, .055, .066, -.009, .15], [1.750, .002, .002, -.009, .15]], 48, 20, 14, 18);
  t(9, 19, 14); surf(g, 30, 4, (u, v) => { const a = .25 + u * (PI - .5), b = v * PI * 2, r = .0032; return hp([C(a) * (.0985 + C(b) * r), 1.664 + S(b) * r * 1.4 + S(a) * .004, -.005 + S(a) * (.1145 + C(b) * r)]); });
  t(9, 21, 14); surf(g, 26, 7, (u, v) => { const a = .30 + u * (PI - .60), r = v * .062 * Math.pow(S((a - .30) / (PI - .60) * PI), .6); return hp([C(a) * (.0955 + r * .35), 1.655 - r * .62, -.005 + S(a) * (.1115 + r * .95)]); }, false);
  // 근무모(야구모자형)
  ring([[1.656, .092, .108, -.006, .02], [1.656, .0965, .1125, -.006, .02], [1.690, .098, .114, -.006, .03], [1.728, .092, .108, -.007, .05], [1.758, .071, .084, -.010, .06], [1.776, .036, .044, -.012, .06], [1.780, .002, .002, -.012, .06]], 40, 20, 11, 18);
  t(9, 18, 11); surf(g, 22, 6, (u, v) => { const a = (u - .5) * 2.2, r = v * .074 * Math.pow(Math.max(0, C(a * 1.35)), .35); return hp([S(a) * (.0955 + r * .30), 1.660 - r * .20 - .012 * S(a) ** 2 * v, -.006 + C(a) * (.1115 + r)]); }, false);
  more?.(g); return g.geo(true);
}
const cv = VS.replace('float yw=(sd', 'if(id==3.&&m==20.)p=rx(p,.80,.018,iK.x);float yw=(sd').replace('float g=2.1*sd*wu', 'float g=2.1*sd*max(wu,id==3.&&has(4.)?1.:0.)').replace('vHr=hair;', 'vHr=hair;if(m==0.&&(id==3.||id==4.))vC=vec3(iK.y);');
const cf = FS.replace('void main(){', 'uniform sampler2D uT;vec4 ink(vec2 q,float x0,float w){q=clamp(q,0.,1.);return texture2D(uT,vec2(x0+q.x*w,q.y));}\nvoid main(){').replace('if(m==0.', 'if(m==0.&&(vQ.x<1.||vQ.x>8.)').replace(' vec3 L=amb(n)*1.3', ` float rfx=0.;
 if(m==0.&&vQ.x>2.&&vQ.x<5.){a=vC*(.85+.25*ns(vL.xy*220.));}
 if(m==2.){float z=vL.z-mix(-.004,.004,smoothstep(.2,.7,vL.y)),x=abs(vL.x);a=vC*(.8+.35*ns(vL.xy*vec2(150.,40.)+vL.z*60.));if(vQ.w>.45)a=mix(a,vec3(.62,.63,.60),smoothstep(.0085,.0065,abs(z))*step(.128,x)*step(.10,vL.y));}
 if(m==3.)a=vec3(.014)+.012*ns(vL.xz*90.);
 if(m==15.){vec3 Y=vec3(.50,.70,.010),N=vec3(.010,.013,.030),R=vec3(.42,.44,.46);float y=vL.y,x=abs(vL.x),nvy=0.;a=Y*(.80+.26*ns(vec2(vL.x*30.+vL.z*26.,y*34.))+.06*ns(vL.xy*160.+vL.z*120.));
  if(vQ.x<.5){nvy=max(step(y,.892),smoothstep(.034,.030,abs(vL.z-.002)+max(0.,y-1.20)*.25)*step(y,1.30));float b1=step(1.222,y)*step(y,1.286),b2=step(1.062,y)*step(y,1.112);rfx=max(b1,b2)*(1.-nvy);
   a=mix(a,N,nvy);a=mix(a,R*.8,rfx);if(vL.z<0.){vec4 t=ink(vec2(.5-vL.x/.232,(y-1.222)/.064*1.25-.125),.632,.36);a=mix(a,vec3(.012),t.a*b1*step(x,.114));rfx*=1.-t.a*b1*step(x,.114);}
   else{vec4 t=ink(vec2((vL.x+.128)/.078,(y-1.302)/.042),.262,.36);a=mix(a,vec3(.012,.016,.04),t.a*step(vL.x,-.050)*step(-.128,vL.x)*step(1.302,y)*step(y,1.344));
    float zz=x;a*=1.-.75*smoothstep(.0050,.0030,zz);a*=1.-.35*smoothstep(.0020,.0008,abs(zz-.024))*nr;a*=1.-.5*smoothstep(.0022,.0008,abs(x-.075-.10*(1.18-y)))*step(1.12,y)*step(y,1.215)*nr;}
   a*=1.-.35*smoothstep(.0020,.0007,min(abs(y-.892),min(abs(y-1.222),abs(y-1.112))))*nr;}
  else{float sd=vL.x>0.?1.:-1.,cx=.242-.046*smoothstep(.95,1.38,y),in_=step(x,cx-.012)*step(y,1.30);nvy=max(in_,step(y,.930));float b=max(step(1.168,y)*step(y,1.206),step(.962,y)*step(y,.998));rfx=b*(1.-in_);a=mix(a,N,nvy);a=mix(a,R,rfx);vec4 t=ink(vec2(.5-sd*vL.z/.062,(y-1.232)/.070),0.,.25);a=mix(a,t.rgb,t.a*step(cx+.02,x)*step(1.232,y)*step(y,1.302)*step(abs(vL.z),.031));}
  sp=.35+rfx;n=normalize(n+vec3(ns(vL.xy*38.)-.5,(ns(vec2(vL.x*24.+vL.z*24.,y*40.))-.5)*1.2,ns(vL.zy*38.)-.5)*.22*nr);}
 if(m==17.){a=vec3(.012)+.010*ns(vL.xy*190.+vL.z*120.);sp=.9;}
 if(m==18.||m==22.||m==23.){a=(m==23.?vec3(.008):vec3(.013,.017,.036))*(.75+.5*ns(vL.xy*170.+vL.z*130.));if(m==18.&&vL.z>.07){vec2 q=vec2(.5+vL.x/.058,(vL.y-(vQ.z>13.?1.684:1.692))/.052);vec4 t=ink(vec2(.17+q.x*.66,.30+q.y*.62),0.,.25);float k=step(abs(q.x-.5),.5)*step(abs(q.y-.5),.5)*step(.35,t.r-t.b*.35);a=mix(a,t.rgb*1.1,k);sp=k;}}
 if(m==19.){a=vec3(.46,.46,.45);sp=2.;}if(m==20.){a=vec3(.010)*(vL.z>.13||vQ.x<.5?1.:.6+.8*step(.5,fract(vL.z*70.)));sp=1.6;}if(m==21.){a=vec3(.006);sp=2.4;}
 vec3 L=amb(n)*1.3`).replace(' if(m==9.)c=a*2.6;', ' if(m==15.)c+=a*(.10+.9*rfx*pow(max(dot(n,V),0.),2.));if(m==21.||m==20.){vec3 r=reflect(-V,n);c+=L*(.03+.5*rim)*smoothstep(-.1,.5,r.y);}\n if(m==9.)c=a*2.6;');
export const CAP = 16, STR = 40;
const look = () => mat(cv, cf, { side: T.DoubleSide, uniforms: { uT: { value: tex() } } }); let one = null;
export function copKit(more) { one ||= copBody(more); const g = new T.InstancedBufferGeometry(); g.setIndex(one.index); for (const k in one.attributes) g.setAttribute(k, one.attributes[k]); return { g, m: look() }; } // 순찰 경찰 둘이 같은 모양을 나눠 쓴다
export function copMesh(scene) { const g = copBody(), b = new T.InstancedInterleavedBuffer(new Float32Array(CAP * STR), STR).setUsage(T.DynamicDrawUsage);['iA', 'iB', 'iJ', 'iP', 'iK', 'iF', 'iQ', 'iR', 'iS', 'iT'].forEach((k, q) => g.setAttribute(k, new T.InterleavedBufferAttribute(b, 4, q * 4))); const m = reg(new T.Mesh(g, look())); m.frustumCulled = false; m.userData.mv = 1; m.layers.enable(1); g.instanceCount = 0; scene.add(m); return { g, b }; }
// ---------- 순찰차: 흰 차체, 어깨선 위 파란 띠와 노란 줄, 문짝의 마크, 지붕 경광등(왼쪽 빨강·오른쪽 파랑) ----------
const BODY = 1, GLASS = 2, HEAD_ = 3, TAIL = 4, DARK = 5, METAL = 6, BAR = 9, W3 = [1, 1, 1];
function carGeo() { dense(2); const g = new G(), as = (id, c, fn) => { const k = g.c.length; fn(); for (let i = k; i < g.c.length; i += 4) { g.c[i] = c[0]; g.c[i + 1] = c[1]; g.c[i + 2] = c[2]; g.c[i + 3] = id; } };
  const lerpR = (R, z) => { let i = 0; while (i < R.length - 2 && R[i + 1][0] > z) i++; const A = R[i], B = R[i + 1], t = Math.max(0, Math.min(1, (A[0] - z) / (A[0] - B[0]))), e = t; return A.map((a, k) => a + (B[k] - a) * e); };
  const R = [[2.38, .36, .60, .62], [2.34, .27, .66, .74], [2.22, .22, .735, .845], [2.0, .20, .79, .895], [1.6, .19, .85, .918], [1.05, .19, .925, .925], [.3, .19, .945, .930], [-.7, .19, .962, .930], [-1.5, .20, .985, .922], [-1.95, .22, .995, .900], [-2.22, .27, .985, .850], [-2.36, .36, .93, .760], [-2.40, .42, .86, .66]], Z = [2.38, 2.38, 2.365, 2.34, 2.29, 2.22, 2.1, 1.9, 1.7, 1.5, 1.25, 1.05, .8, .5, .2, -.1, -.4, -.7, -1, -1.3, -1.55, -1.75, -1.95, -2.1, -2.22, -2.30, -2.36, -2.39, -2.40, -2.40];
  as(BODY, W3, () => surf(g, 44, Z.length - 1, (u, v) => { const j = Math.round(v * (Z.length - 1)), z = Z[j], q = lerpR(R, z), end = j === 0 || j === Z.length - 1 ? .01 : 1, a = u * PI * 2, s = S(a), c = C(a), m = (q[1] + q[2]) / 2, h = (q[2] - q[1]) / 2, y = m + pw(s, .42) * h * end, tuck = 1 - .10 * sm(.45, .19, y) - .055 * sm(.60, 1.0, y); return [pw(c, .36) * q[3] * tuck * end, y + (s > 0 ? .022 * (1 - (c * c)) * sm(2.4, 1.6, Math.abs(z)) : 0), z]; }));
  const GH = [[1.20, .90, .70], [1.02, 1.03, .685], [.80, 1.17, .665], [.58, 1.295, .64], [.38, 1.385, .62], [.18, 1.43, .61], [-.15, 1.452, .605], [-.55, 1.450, .605], [-.85, 1.425, .61], [-1.08, 1.375, .62], [-1.35, 1.26, .64], [-1.62, 1.12, .66], [-1.88, .97, .68]];
  as(GLASS, W3, () => surf(g, 36, 30, (u, v) => { const z = 1.20 - v * 3.08, q = lerpR(GH, z), a = u * PI, s = Math.max(0, S(a)), c = C(a), k = pw(s, .55), y = .90 + (q[1] - .90) * k; return [pw(c, .42) * (.845 - (.845 - q[2]) * Math.min(1, (y - .90) / .55)) , y + .012 * (1 - c * c) * sm(1.2, .4, Math.abs(z)), z]; }, false));
  const lump = (id, c, x, y, z, w, h, d, e = .45, nu = 14, nv = 8) => as(id, c, () => surf(g, nu, nv, (u, v) => { const a = u * PI * 2, b = (v - .5) * PI, r = pw(C(b), e); return [x + pw(C(a), e) * w * r, y + pw(S(b), e) * h, z + pw(S(a), e) * d * r]; }));
  for (const s of [-1, 1]) { lump(BODY, W3, s * 1.00, 1.005, .80, .095, .062, .055, .7); lump(DARK, [.02, .02, .022], s * .90, .95, .82, .05, .025, .03, .8);
    for (const z of [1.42, -1.40]) { as(DARK, [.015, .015, .017], () => g.tube([s * .70, .335, z], [s * .925, .335, z], .335, .335, 30, W3, 0, true)); as(METAL, [.40, .41, .43], () => { g.tube([s * .925, .335, z], [s * .932, .335, z], .225, .218, 26, W3, 0, true); }); as(DARK, [.02, .02, .022], () => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .63, a2 = a - .30, a3 = a + .30, p = (b, r) => [s * .9335, .335 + S(b) * r, z + C(b) * r]; g.quad(p(a2, .19), p(a3, .19), p(a + .16, .075), p(a - .16, .075), W3); } }); } }
  lump(DARK, [.016, .016, .018], 0, .345, -2.33, .60, .075, .06, .4); lump(METAL, [.62, .62, .60], 0, .40, 2.384, .235, .050, .010, .3); lump(METAL, [.62, .62, .60], 0, .66, -2.405, .235, .050, .012, .3); lump(METAL, [.5, .5, .5], 0, .80, -2.40, .30, .008, .02, .4);
  // 경광등
  lump(DARK, [.02, .02, .022], 0, 1.480, -.16, .50, .022, .09, .4); as(BAR, W3, () => surf(g, 20, 26, (u, v) => { const a = u * PI * 2, x = (v - .5) * 1.18, e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / .59, 6)), .5) || .02; return [x, 1.546 + pw(S(a), .55) * .052 * e, -.16 + pw(C(a), .55) * .125 * e]; }));
  as(DARK, [.02, .02, .022], () => g.tube([.42, .99, -1.95], [.42, 1.42, -2.12], .006, .003, 6, W3));
  return g.geo(true); }
export const CARS = 7;
export function carMesh(scene) {
  const g = carGeo(), b = new T.InstancedInterleavedBuffer(new Float32Array(CARS * 8), 8).setUsage(T.DynamicDrawUsage), set = q => { q.setAttribute('iA', new T.InterleavedBufferAttribute(b, 4, 0)); q.setAttribute('iB', new T.InterleavedBufferAttribute(b, 4, 4)); q.instanceCount = 0; };
  set(g); const FL = `float fl(float t,float s){float k=fract(t*1.9+s*.5);return step(k,.46)*step(.35,fract(k*6.6));}`; // 빨강·파랑이 번갈아 두세 번씩 번쩍인다
  const m = reg(new T.Mesh(g, mat(INSTI + `attribute vec4 aCol;varying vec4 vC;varying vec3 vN,vP;varying vec4 vI;void main(){vec3 p=position;vP=p;vC=aCol;vI=iB;p.y+=position.z*iB.x+position.x*iB.w;p=rotY(p,iA.w)+iA.xyz;vN=rotY(normal,iA.w);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, FL + `uniform sampler2D uT;varying vec4 vC;varying vec3 vN,vP;varying vec4 vI;
vec4 ink(vec2 q,float x0,float w){vec4 t=texture2D(uT,vec2(x0+clamp(q.x,0.,1.)*w,clamp(q.y,0.,1.)));return t*step(abs(q.x-.5),.5)*step(abs(q.y-.5),.5);}
void main(){vec3 n=normalize(vN),V=normalize(vW-cameraPosition);if(dot(n,V)>0.)n=-n;float id=floor(vC.a+.5),x=abs(vP.x),y=vP.y,z=vP.z,sd=vP.x>0.?1.:-1.,on=vI.z,br=vI.y;vec3 W=vec3(.68,.69,.70),B=vec3(.018,.085,.44),Y=vec3(.80,.50,.015),a=vC.rgb;float hl=0.,tl=0.,gl=id==2.?1.:0.,side=step(.70,x);
 if(id==1.||id==2.)a=W;
 if(id==1.){float k=.775+.030*smoothstep(1.,-2.,z),hd=smoothstep(.60,.74,x);float bl=smoothstep(k-.003,k+.003,y)*step(.70,x);float top=step(.8,abs(normalize(cross(dFdx(vP),dFdy(vP))).y));if(z>1.10||z<-1.75){float e=.50+.16*smoothstep(2.3,1.1,abs(z));bl=max(bl*step(.70,x),step(e,x)*step(k,y));a=mix(a,Y,step(e-.035,x)*step(x,e)*step(k,y));}
  a=mix(a,B,bl);a=mix(a,Y,smoothstep(k-.045,k-.042,y)*smoothstep(k+.001,k-.002,y)*step(.62,x));
  float zz=-sd*z;vec4 t=ink(vec2((zz+sd*.62)/.42+.5,(y-.50)/.42),0.,.25);t*=side;vec4 h=ink(vec2((zz-sd*.42)/.80+.5,(y-.42)/.30),.262,.36)*side;a=mix(a,vec3(.018,.085,.44),h.a);a=mix(a,t.rgb,t.a);
  float sm_=min(min(abs(z-.93+.10*smoothstep(.5,.2,y)),abs(z+.20)),abs(z+1.20-.0));sm_=mix(1.,sm_,side*step(.30,y));sm_=min(sm_,mix(1.,abs(y-.30),side*step(-1.2,z)*step(z,.93)));if(z>1.15&&z<2.2)sm_=min(sm_,mix(1.,abs(x-.70+.05*(z-1.1)),step(.8,y+.1)*(1.-side)));if(z<-1.9)sm_=min(sm_,mix(1.,abs(x-.64),1.-side));a*=1.-.75*smoothstep(.0065,.0025,sm_);
  for(int i=0;i<2;i++){float c=i==0?.02:-1.02;a=mix(a,vec3(.42),step(length(vec2((z-c)/.095,(y-.835)/.016)),1.)*side);}
  for(int i=0;i<2;i++){float r=length(vec2(z-(i==0?1.42:-1.40),y-.335));a=mix(a,vec3(.006),smoothstep(.392,.385,r)*step(.62,x));}
  if(x>.94)a=W;if(y<.30)a=mix(a,vec3(.02),.85*side);
  if(z>1.72){float wx=clamp((x-.40)/.46,0.,1.),lo=mix(.565,.600,wx),hi=mix(.625,.705,wx),k=smoothstep(.392,.402,x)*smoothstep(1.72,1.76,z+.0*x)*smoothstep(lo-.004,lo+.004,y)*smoothstep(hi+.004,hi-.004,y);if(k>.5){a=vec3(.05);float l1=length(vec2((x-.58)/.062,(y-.632)/.034)),l2=length(vec2((x-.75)/.062,(y-.652)/.036));hl=max(smoothstep(1.,.75,l1),smoothstep(1.,.75,l2))+.35*smoothstep(.010,.004,abs(y-lo-.010));}
   float g=max(x-.37-.10*(y-.5),abs(y-.525)-.080);if(z>2.0){a=mix(a,vec3(.42),smoothstep(.014,.010,g));a=mix(a,vec3(.010)+.05*step(.62,fract(y*26.)),smoothstep(.001,-.003,g));float e=length(vec2(x/.062,(y-.545)/.030));a=mix(a,vec3(.55),smoothstep(1.,.9,e)*(.35+.65*step(.62,e)));g=max(x-.62,abs(y-.325)-.036);a=mix(a,vec3(.012),smoothstep(.002,-.002,g));a=mix(a,vec3(.010),smoothstep(1.05,.95,length(vec2((x-.72)/.075,(y-.41)/.050))));hl+=.5*smoothstep(1.,.6,length(vec2((x-.72)/.036,(y-.41)/.030)));}}
  if(z<-1.98){float wx=clamp((x-.38)/.5,0.,1.),lo=mix(.80,.755,wx),hi=mix(.865,.905,wx);if(x>.38&&y>lo&&y<hi){tl=1.;a=vec3(.42,.012,.010);if(abs(y-(lo+hi)*.5)<.012&&x<.72)a=vec3(.6);}a=mix(a,vec3(.02),step(y,.40)*step(x,.70));}}
 if(id==2.){float u=clamp((y-.90)/.55,0.,1.),hw=mix(.845,.64,u),zf=1.20-max(0.,y-.90)*1.62,zr=-1.88+max(0.,y-.97)*1.72;float sg=step(hw-.075,x);gl=0.;
  if(z>zf-.13||z<zr+.17){if(x<hw-.085&&y<1.36&&y>.93)gl=1.;}else if(sg>.5&&y>.955&&y<1.365&&z<zf-.20&&z>zr+.28&&abs(z+.22)>.035)gl=1.;if(y>1.36)gl=0.;if(gl>.5)a=vec3(.012,.015,.018);}
 float sn=smoothstep(.72,.95,n.y)*(1.-gl)*smoothstep(.56,.72,fbm(vP.xz*2.4+3.))*step(id,1.5)*.8;a=mix(a,vec3(.64,.68,.76),sn);a*=mix(.45,1.,smoothstep(.12,.55,y));
 vec3 c=a*(amb(n)*1.25+loc(vW,n,y)*1.3),r=reflect(V,n);float gs=(id<2.5||id==6.?1.:.2)*(1.-sn);
#ifdef FX
 {float df;c+=gloss(n,n,V,sn>.4?.7:id==1.?.22:gl>.5?.12:.5,.05,y,df)*1.4;}
#endif
 float f=(.04+.96*pow(1.-clamp(dot(-V,n),0.,1.),5.))*gs;c+=(sky(r)*smoothstep(-.15,.2,r.y)+lmap(vW+r*5.).rgb*uNight*.35)*f*1.1;
 c+=vec3(1.,.95,.86)*hl*mix(.22,mix(2.4,3.8,uNight),min(1.,on));c+=vec3(1.,.030,.018)*tl*(.10+min(1.,on)*(.7+br*4.));
 float fr=fl(uTime,0.)*step(1.5,on),fb=fl(uTime,1.)*step(1.5,on);
 if(id==9.){vec3 k=x<.13?vec3(.30,.31,.33):vP.x>0.?vec3(.75,.012,.012):vec3(.012,.05,.80);c=k*(amb(n)+loc(vW,n,1.6))*.9+f*.4;c*=.75+.25*step(.12,fract(vP.x*9.));if(x>=.13)c+=k*(vP.x>0.?fr:fb)*8.;else c+=vec3(1.)*(fr*fb)*2.;}
 else{c+=a*max(0.,n.y)*step(.9,y)*(vec3(1.,.05,.04)*fr*smoothstep(-.3,.5,vP.x)+vec3(.05,.15,1.)*fb*smoothstep(.3,-.5,vP.x))*.7;}
 c=fog(c,vW,cameraPosition);WIREOUT(.8)gl_FragColor=vec4(c,1.);}`, { side: T.DoubleSide, uniforms: { uT: { value: tex() } } })));
  // 바닥: 그림자, 전조등, 경광등 빛
  const q = new T.InstancedBufferGeometry(), pg = new T.PlaneGeometry(26, 34, 8, 10).rotateX(-PI / 2).translate(0, 0, 4); q.index = pg.index; q.setAttribute('position', pg.getAttribute('position')); set(q);
  const d = reg(new T.Mesh(q, mat(INSTI + `varying vec3 vP;varying vec4 vI;void main(){vec3 p=position;vP=p;vI=iB;vec3 w=rotY(p,iA.w);w.y+=p.z*iB.x+p.x*iB.w+.09;vW=w+iA.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, FL + `varying vec3 vP;varying vec4 vI;void main(){vec3 c=vec3(0.);vec2 u=vP.xz;float on=min(1.,vI.z),si=step(1.5,vI.z),a=.75*smoothstep(1.25,.70,abs(u.x))*smoothstep(2.75,1.9,abs(u.y));float k=(u.y-2.2)/14.;if(k>0.&&k<1.){float w=(.28+.72*k)*3.4,s=max(smoothstep(1.,0.,abs(abs(u.x)-.75)/w),0.);c+=vec3(1.,.90,.72)*s*s*smoothstep(0.,.1,k)*pow(1.-k,1.6)*.20*(.3+.7*uNight)*on;}
 c+=vec3(1.,.05,.02)*pow(max(0.,1.-length(vec2(u.x/1.7,(u.y+3.4)/1.8))),2.)*(.14+vI.y*.5)*on;float r=length(u),fo=pow(max(0.,1.-r/12.5),2.)*(.35+.65*smoothstep(.9,1.5,abs(u.x)+step(2.4,abs(u.y))));c+=si*fo*(.10+.30*uNight)*(vec3(1.,.04,.03)*fl(uTime,0.)*smoothstep(-4.,4.,u.x)+vec3(.04,.12,1.)*fl(uTime,1.)*smoothstep(4.,-4.,u.x));
 c*=exp(-distance(vW,cameraPosition)*uFog*1.5);WIREOUT(.05)gl_FragColor=vec4(c,a);}`, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })));
  for (const k of [m, d]) { k.frustumCulled = false; k.userData.mv = 1; scene.add(k); } m.layers.enable(1); d.renderOrder = 3; return { g, q, b };
}
