// 공용 유니폼, GLSL, 지오메트리 빌더, 인스턴싱+LOD 필드
import * as T from 'three';
import { GAR_LIT } from './garhole.js';
const Qy = new URLSearchParams(location.search);
// 손가락 조작 기기. 갤럭시 일부는 '마우스를 올려둘 수 있다(hover)'고 답하므로 hover 는 묻지 않는다. 데스크톱 모드로 연 휴대폰은 pointer 로 잡힌다
const NV = navigator, TP = NV.maxTouchPoints || 0;
export const TOUCH = Qy.has('touch') || matchMedia('(pointer:coarse)').matches || TP > 0 && /Android|iPhone|iPad|iPod|Mobile|SamsungBrowser/i.test(NV.userAgent) || TP > 1 && /Mac/.test(NV.platform);
export const LOW = !Qy.has('high') && (TOUCH || Qy.has('low'));                             // 휴대폰용 화질
// PS2 느낌: 640줄 화면·15비트 색 디더링·성긴 표면 무늬·각진 모델. 빛 계산은 그대로다. ?hd 로 열면 예전 화질
export const PS2 = !Qy.has('hd');
export const FX = new URLSearchParams(location.search).has('dm') && !new URLSearchParams(location.search).has('nofx');
export const U = {
  uDT: { value: null }, uSM: { value: null }, uBM: { value: null }, uSMm: { value: new T.Matrix4() }, uBMm: { value: new T.Matrix4() }, uSunD: { value: new T.Vector3(-.7, .5, .5) }, uSunC: { value: new T.Vector3() }, uShA: { value: 0 }, uBmA: { value: 0 },
  uTime: { value: 0 }, uNight: { value: 0 }, uWireR: { value: -1 }, uWireI: { value: -1 }, uWireC: { value: new T.Vector3() },
  uLM: { value: null }, uLMo: { value: new T.Vector4() }, uBeamP: { value: new T.Vector3() }, uBeamD: { value: new T.Vector3(0, 0, -1) }, uBeam: { value: 0 },
  uFog: { value: .00062 }, uIn: { value: 0 }, uRo: { value: new T.Vector3() }, uRr: { value: new T.Vector2(1, 0) }, uRV: { value: null }, uGar: { value: 0 } /* 1 국제관 지하주차장 근처, 2 골목 지하실 근처 */, uGarL: { value: 1 } /* 그곳 전기: 0 이면 정전 */, uGarS: { value: new T.Vector3(0, 0, 1) } /* 골목 지하실 전구가 흔들린 만큼(a, b)과 밝기 */, // 실내(싸코스): 켜짐, 바닥 원점, 가로축, 구워 둔 빛 부피
};
export const GLSL = /* glsl */`
precision highp float;precision highp sampler3D;
uniform float uIn;uniform vec3 uRo;uniform vec2 uRr;uniform sampler3D uRV;
uniform float uTime,uNight,uWireR,uWireI,uBeam,uFog; uniform vec3 uWireC,uBeamP,uBeamD; uniform sampler2D uLM; uniform vec4 uLMo;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.2;}
vec3 sky(vec3 d){
  float h=max(d.y,0.),s=dot(d.xz,vec2(-.82,.57))/max(length(d.xz),.001)*.5+.5;s*=s*s;
  float n=smoothstep(0.,1.,uNight);
  vec3 hor=mix(mix(vec3(.27,.32,.45),vec3(.86,.45,.31),s*(1.-n)),vec3(.066,.054,.07),n);
  vec3 zen=mix(vec3(.10,.15,.29),vec3(.012,.016,.034),n);
  return mix(zen,hor,exp(-h*mix(3.4,2.6,n)));
}
vec3 amb(vec3 n){float k=smoothstep(0.,1.,uNight);
  vec3 up=mix(vec3(.21,.27,.42),vec3(.034,.038,.062),k),dn=mix(vec3(.10,.11,.15),vec3(.020,.019,.025),k);
  vec3 c=mix(dn,up,n.y*.5+.5);c+=vec3(.55,.24,.11)*(1.-k)*max(dot(n,normalize(vec3(-.82,.25,.57))),0.);return c;}
// 실내 좌표(x 오른쪽, y 2층 바닥에서 위, z 거리 쪽)와 그 자리의 구운 빛
vec3 rq(vec3 p){p-=uRo;return vec3(dot(p.xz,uRr),p.y,dot(p.xz,vec2(-uRr.y,uRr.x)));}
bool rin(vec3 q){return q.x>-2.9&&q.x<9.35&&q.y>-3.4&&q.y<2.6&&q.z>-11.3&&q.z<-.35;}
vec3 rlit(vec3 q){vec3 v=texture(uRV,(q-vec3(-3.,-3.4,-11.4))/vec3(12.6,6.,11.2)).rgb;v*=v*8.;return v/(1.+.55*max(v.r,max(v.g,v.b)));}
${GAR_LIT}vec4 lmap(vec3 p){if(uGar>.5&&gw(p)>.99)return vec4(glit(p,vec3(0.))/(.12+.88*uNight),0.);if(uIn>.5){vec3 q=rq(p);if(rin(q))return vec4(rlit(q)*.55/(.12+.88*uNight),0.);}vec4 t=texture2D(uLM,(p.xz-uLMo.xy)*uLMo.zw);t.rgb*=t.rgb*3.1;return t;}
#ifdef FXS
float bsh(vec3 p);
#define BSH(p) bsh(p)
#else
#define BSH(p) 1.
#endif
vec3 loc(vec3 p,vec3 n,float hh){ // 베이크한 가로등·간판 빛 + 자전거 전조등
  vec3 c=lmap(p+n*mix(1.6,.28,uIn)).rgb*(.12+.88*uNight)*exp(-max(hh-2.5,0.)*.20)*(.62+.38*abs(n.y));if(uGar>.5){float w=gw(p);if(w>0.)c=c*step(w,.99)+glit(p,n)*w;}
  vec3 q=p-uBeamP;float d=length(q);q/=d+.001;
  c+=vec3(1.,.93,.8)*uBeam*smoothstep(.70,.985,dot(q,uBeamD))*max(.25,-dot(q,n))*9./(d*d*.35+3.)*BSH(p);
  return c;}
vec3 fog(vec3 c,vec3 p,vec3 cam){vec3 v=p-cam;float d=length(v);v/=d;
  float f=1.-exp(-d*uFog-pow(d*.00042,3.));return mix(c,sky(vec3(v.x,max(v.y,0.)*.5+.02,v.z)),f);}
`;
// 표면 효과(조각 셰이더 전용): 노멀·거칠기 지도와 빛 방향을 살린 음영
export const FXFN = /* glsl */`
#ifdef FX
uniform highp sampler2DArray uDT;uniform highp sampler2D uSM,uBM;uniform mat4 uSMm,uBMm;uniform vec3 uSunD,uSunC;uniform float uShA,uBmA;
float ign(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
vec2 vog(int i,float n,float r){float a=float(i)*2.39996+r*6.2832;return sqrt((float(i)+.5)/n)*vec2(cos(a),sin(a));}
// 해·달빛 그림자: 가리는 물체까지의 거리만큼 가장자리가 퍼진다(PCSS)
float shd(vec3 p,vec3 n){if(uShA<.01)return 1.;vec3 q=(uSMm*vec4(p+n*.07,1.)).xyz;vec2 b=abs(q.xy-.5);float ed=max(b.x,b.y);if(ed>.495||q.z>1.)return 1.;
 
#ifdef LOW
#define NB 4
#define SB .0011
#define NP 6
#else
#define NB 9
#define SB .0005
#define NP 16
#endif
 float r=ign(),zb=0.,k=0.;for(int i=0;i<NB;i++){float z=texture2D(uSM,q.xy+vog(i,float(NB),r)*.0085).r;if(z<q.z-.0006){zb+=z;k+=1.;}}if(k<.5)return 1.;
 float w=clamp((q.z-zb/k)*.16,.0004,.012),s=0.;for(int i=0;i<NP;i++)s+=step(q.z-SB-w*.035,texture2D(uSM,q.xy+vog(i,float(NP),r)*w).r);
 return mix(1.,s/float(NP),uShA*smoothstep(.495,.42,ed));}
// 자전거 전조등 그림자
float bsh(vec3 p){if(uBmA<.01)return 1.;vec4 q=uBMm*vec4(p,1.);if(q.w<.6)return 1.;q.xyz/=q.w;if(max(abs(q.x-.5),abs(q.y-.5))>.495||q.z>1.)return 1.;float r=ign(),s=0.,bi=.0009+.0004/q.w;for(int i=0;i<8;i++)s+=step(q.z-bi,texture2D(uBM,q.xy+vog(i,8.,r)*.0035).r);return s*.125;}
vec3 ambS(vec3 n){if(uIn>.5&&rin(rq(vW)))return vec3(.030,.020,.016)+rlit(rq(vW))*.12;if(uGar>.5&&gw(vW)>.99){vec2 g=gq(vW);return mix(vec3(.030,.033,.034),amb(n)*.6,smoothstep(-7.,.5,g.y)*smoothstep(-2.5,.5,g.x)*smoothstep(10.1,7.1,g.x));}float k=smoothstep(0.,1.,uNight),d=max(dot(n,uSunD),0.);vec3 c=amb(n)-vec3(.55,.24,.11)*(1.-k)*max(dot(n,normalize(vec3(-.82,.25,.57))),0.);c*=.86;return d>0.?c+uSunC*d*mix(.2,1.,shd(vW,n)):c;}
#define amb(n) ambS(n)
float spk(vec2 p,vec3 V,float d){if(d>13.)return 0.;p*=34.;float h=h21(floor(p));return step(.965,h)*smoothstep(.5,.1,length(fract(p)-.5))*pow(max(sin(h*6283.+dot(V,vec3(37.,23.,41.))*3.),0.),7.)*(1.-smoothstep(4.,13.,d));}
vec4 dtex(vec2 uv,float l){vec4 t=texture(uDT,vec3(uv,l));t.xy=t.xy*2.-1.;return t;}
vec3 nmap(vec3 n,vec2 uv,vec2 m){vec3 a=dFdx(vW),b=dFdy(vW);vec2 s=dFdx(uv),t=dFdy(uv);vec3 p=cross(b,n),q=cross(n,a);vec3 X=p*s.x+q*t.x,Y=p*s.y+q*t.y;float k=max(dot(X,X),dot(Y,Y));return k<1e-20?n:normalize(n+(X*m.x+Y*m.y)*inversesqrt(k));}
vec3 hmap(vec3 n,float h){vec3 a=dFdx(vW),b=dFdy(vW),r=cross(b,n),q=cross(n,a);float d=dot(a,r);vec3 g=(r*dFdx(h)+q*dFdy(h))/(abs(d)<1e-9?1e-9:d);float l=length(g);return normalize(n-g*min(1.,1.2/max(l,.001)));}
float lml(vec2 p){return dot(texture2D(uLM,(p-uLMo.xy)*uLMo.zw).rgb,vec3(.4));}
vec3 ldir(vec3 p,vec3 n){vec2 q=p.xz+n.xz*1.6;vec2 g=vec2(lml(q+vec2(1.8,0.))-lml(q-vec2(1.8,0.)),lml(q+vec2(0.,1.8))-lml(q-vec2(0.,1.8)));return normalize(vec3(g.x*5.,.55,g.y*5.)+n*.25);}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=max(r*r,.012),a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.05),d=nh*nh*(a2-1.)+1.,k=(r+1.)*(r+1.)*.125;return min(a2/(3.1416*d*d)/(4.*mix(nv,1.,k)*mix(max(nl,.05),1.,k)),24.)*nl*3.1416;}
// 확산광 배율과 거칠기에 따른 반짝임. nb: 요철을 준 법선, V: 카메라→표면
vec3 gloss(vec3 n,vec3 nb,vec3 V,float ro,float f0,float hh,out float df){vec3 l=ldir(vW,n);df=clamp(1.+1.35*dot(nb-n,l),.25,2.);
 vec3 L=lmap(vW+n*1.6).rgb*(.12+.88*uNight)*exp(-max(hh-2.5,0.)*.20);float fr=f0+(1.-f0)*pow(1.-clamp(-dot(V,nb),0.,1.),5.)*(1.-ro);vec3 s=L*ggx(nb,-V,l,ro)*fr;
 vec3 q=uBeamP-vW;float d=length(q);q/=d+.001;s+=vec3(1.,.93,.8)*uBeam*bsh(vW)*smoothstep(.70,.985,-dot(q,uBeamD))*9./(d*d*.35+3.)*ggx(nb,-V,q,ro)*fr;
 vec3 r=reflect(V,nb);return s+sky(r)*fr*(1.-ro)*(1.-ro)*smoothstep(-.25,.2,r.y);}
#ifdef PS2
// 작은 그림을 표면에 붙인 느낌: 얼룩·알갱이를 색에 곱한다(빛은 이미 계산된 뒤). 스스로 빛나는 곳에는 옅게
vec3 pst(vec3 c,vec3 p,float s,float k){vec3 w=abs(cross(dFdx(p),dFdy(p)));w/=max(w.x,max(w.y,w.z))+1e-12;w*=w;w*=w;w/=w.x+w.y+w.z+1e-5;p*=s;
 float g=dtex(p.zy,8.).a*w.x+dtex(p.xz,8.).a*w.y+dtex(p.xy,8.).a*w.z;return c*mix(1.,.34+1.32*g,k*(1.-smoothstep(.9,2.4,max(c.r,max(c.g,c.b)))));}
#endif
#endif
#if !defined(FX)||!defined(PS2)
#define pst(c,p,s,k) (c)
#endif
`;
export const WIREFN = /* glsl */`
#ifdef WIRE
#define WIREOUT(L) {float r_=length(vW.xz-uWireC.xz);float in_=min(uWireR-r_,r_-uWireI);\
 if(in_>0.){float l_=L;if(l_<.04)discard;c=mix(vec3(.05,.42,.95),vec3(.35,.95,1.),clamp((vW.y-30.)/90.,0.,1.))*l_*1.15*exp(-distance(vW,cameraPosition)*.0006);}\
 c+=vec3(.25,.9,1.5)*exp(-abs(in_)*.22)*1.1;}
#else
#define WIREOUT(L)
#endif
`;
export const mats = [];           // {mesh, a, b} : 와이어프레임 변형 교체 대상
export function mat(vs, fs, o = {}) {
  // PS2: 안개를 섞기 직전에 표면 얼룩을 입힌다. 움직이는 것은 제 몸에 붙은 좌표(vL·vP·vO)를 써야 무늬가 흐르지 않는다
  if (PS2 && FX && !fs.includes('/*PLAIN*/')) { const q = /varying[^;]*\bvO\b/.test(vs) ? 'vO,.25,.62' : /\bvL\b/.test(fs) ? 'vL,.5,.50' : /\bvP\b/.test(fs) ? 'vP,.25,.34' : /uRefl/.test(fs) ? 'vW,.125,.45' : 'vW,.125,.80'; fs = fs.replace('c=fog(c,vW,cameraPosition)', `c=fog(pst(c,${q}),vW,cameraPosition)`); }
  const { uniforms = {}, defines = {}, noShadow, ...r } = o;
  const f = w => new T.ShaderMaterial({ uniforms: { ...U, ...uniforms }, defines: { ...defines, ...(FX ? { FX: 1 } : {}), ...(PS2 ? { PS2: 1 } : {}), ...(LOW ? { LOW: 1 } : {}), ...(w ? { WIRE: 1 } : {}) },
    vertexShader: GLSL + 'varying vec3 vW;\n' + vs, fragmentShader: (FX ? '#define FXS\n' : '') + GLSL + 'varying vec3 vW;\n' + FXFN + WIREFN + fs, ...r });
  const a = f(false); a.userData.wire = f(true); if (FX && !r.transparent && !noShadow) { const d = f(false); d.fragmentShader = 'void main(){gl_FragColor=vec4(1.);}'; d.side = T.DoubleSide; d.polygonOffset = true; d.polygonOffsetFactor = 1.5; d.polygonOffsetUnits = 3; a.userData.dep = d; } return a;
}
export function reg(mesh) { if (mesh.material.userData.wire) mats.push({ mesh, a: mesh.material, b: mesh.material.userData.wire }); return mesh; }
let wireOn = false;
export function setWire(on) { if (on === wireOn) return; wireOn = on; for (const m of mats) m.mesh.material = on ? m.b : m.a; }
// 그림자용 깊이 재질로 잠깐 바꿔 그린다(레이어 2)
export function withDepth(fn, c, Rr) { const S = []; for (const m of mats) { const d = m.a.userData.dep; if (d && m.mesh.visible) { const g = m.mesh.geometry, s = g.boundingSphere; if (c && s && m.mesh.frustumCulled && !g.isInstancedBufferGeometry && s.center.distanceTo(c) - s.radius > Rr) continue; S.push(m.mesh, m.mesh.material); m.mesh.material = d; m.mesh.layers.enable(2); } } fn(); for (let i = 0; i < S.length; i += 2) { S[i].material = S[i + 1]; S[i].layers.disable(2); } }
// 휴대폰: 그래픽 메모리에 올린 뒤 원본 배열을 버려 메모리를 줄인다(움직이지 않는 것만)
const drop = function () { this.array = null; };
export function slim(root) { if (LOW) root.traverse(o => { const g = o.geometry; if (!g || g.isInstancedBufferGeometry || g.userData.slim) return; g.userData.slim = 1; if (!g.boundingSphere) g.computeBoundingSphere(); for (const a of [...Object.values(g.attributes), g.index]) if (a && a.isBufferAttribute && a.usage === T.StaticDrawUsage) a.onUpload(drop); }); }
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const hex = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };

// 지오메트리 빌더: 정점색 + 발광(a)
const few = s => PS2 && s > 7 ? Math.max(6, Math.round(s * .6)) : s; // 둥근 것의 옆면 수
export class G {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.x = []; this.tag = null; }
  v(x, y, z, nx, ny, nz, c, e = 0) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2], e); if (this.tag) this.x.push(...this.tag); return this.p.length / 3 - 1; }
  quad(a, b, c, d, col, e = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const k = [a, b, c, d].map(q => this.v(q[0], q[1], q[2], nx, ny, nz, col, e)); this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); return this;
  }
  box(x, y, z, sx, sy, sz, c, e = 0) { // 중심 x,z / 바닥 y
    const a = x - sx / 2, b = x + sx / 2, d = y + sy, f = z - sz / 2, g = z + sz / 2;
    this.quad([a, y, g], [b, y, g], [b, d, g], [a, d, g], c, e).quad([b, y, f], [a, y, f], [a, d, f], [b, d, f], c, e)
      .quad([b, y, g], [b, y, f], [b, d, f], [b, d, g], c, e).quad([a, y, f], [a, y, g], [a, d, g], [a, d, f], c, e)
      .quad([a, d, g], [b, d, g], [b, d, f], [a, d, f], c, e); return this.quad([a, y, f], [b, y, f], [b, y, g], [a, y, g], c, e);
  }
  tube(a, b, r0, r1, s, c, e = 0, cap = false) { s = few(s);
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new T.Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), w = d.clone().cross(u), k = this.p.length / 3;
    for (let i = 0; i <= s; i++) { const t = i / s * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), x = u.x * C + w.x * S, y = u.y * C + w.y * S, z = u.z * C + w.z * S;
      this.v(a[0] + x * r0, a[1] + y * r0, a[2] + z * r0, x, y, z, c, e); this.v(b[0] + x * r1, b[1] + y * r1, b[2] + z * r1, x, y, z, c, e); }
    for (let i = 0; i < s; i++) { const q = k + i * 2; this.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    if (cap) for (const [P, r, g] of [[a, r0, -1], [b, r1, 1]]) { const m = this.v(P[0], P[1], P[2], d.x * g, d.y * g, d.z * g, c, e);
      for (let i = 0; i <= s; i++) { const t = i / s * Math.PI * 2, C = Math.cos(t) * r, S = Math.sin(t) * r; this.v(P[0] + u.x * C + w.x * S, P[1] + u.y * C + w.y * S, P[2] + u.z * C + w.z * S, d.x * g, d.y * g, d.z * g, c, e); }
      for (let i = 0; i < s; i++) g > 0 ? this.i.push(m, m + 1 + i, m + 2 + i) : this.i.push(m, m + 2 + i, m + 1 + i); }
    return this;
  }
  loft(rings, s, c, e = 0) { s = few(s); // rings: [y, rx, rz, cx, cz]
    const k = this.p.length / 3, m = rings.length;
    for (let j = 0; j < m; j++) { const r = rings[j], A = rings[Math.max(0, j - 1)], B = rings[Math.min(m - 1, j + 1)], dy = B[0] - A[0], dr = (B[1] - A[1] + B[2] - A[2]) / 2, L = Math.hypot(dy, dr) || 1;
      for (let i = 0; i <= s; i++) { const t = i / s * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), g = dy < 0 ? -1 : 1; this.v((r[3] || 0) + C * r[1], r[0], (r[4] || 0) + S * r[2], C * Math.abs(dy) / L, -dr / L * g, S * Math.abs(dy) / L, c, e); } }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < s; i++) { const q = k + j * (s + 1) + i; this.i.push(q, q + s + 1, q + 1, q + 1, q + s + 1, q + s + 2); }
    return this;
  }
  ball(x, y, z, rx, ry, rz, s, c, e = 0) { const R = []; const h = Math.max(3, s >> 1); for (let j = 0; j <= h; j++) { const t = -Math.PI / 2 + j / h * Math.PI; R.push([y + Math.sin(t) * ry, Math.max(.001, Math.cos(t) * rx), Math.max(.001, Math.cos(t) * rz), x, z]); } return this.loft(R, s, c, e); }
  geo(inst = false) {
    const g = inst ? new T.InstancedBufferGeometry() : new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('aCol', new T.Float32BufferAttribute(this.c, 4));
    if (this.x.length) g.setAttribute('aX', new T.Float32BufferAttribute(this.x, 4));
    g.setIndex(this.i); return g;
  }
}
export const INSTV = /* glsl */`
#ifdef INST
attribute vec4 iA,iB;
vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
#endif
`;
// 범용 소품 머티리얼 (정점색, 발광, 쌓인 눈)
export const propMat = (o = {}) => mat(INSTV + /* glsl */`
attribute vec4 aCol;varying vec4 vC;varying vec3 vN,vO;varying float vS,vH;
void main(){vec3 p=position,n=normal;vO=position;vC=aCol;vS=0.;vH=clamp(position.y,0.,1.5);
#ifdef INST
 vS=iB.y;p*=vec3(iB.x,iB.x*iB.z,iB.x);vH=p.y;
 #ifdef SWAY
 p.xz+=sin(uTime*1.1+iB.y*40.+position.y*.5)*.0035*position.y*position.y*.35;
 #endif
 p=rotY(p,iA.w)+iA.xyz;n=rotY(n,iA.w);
 #ifdef ROOF
 vH+=12.;
 #endif
#endif
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`, /* glsl */`
varying vec4 vC;varying vec3 vN,vO;varying float vS,vH;
void main(){vec3 n=normalize(vN);if(dot(n,vW-cameraPosition)>0.)n=-n;vec3 a=vC.rgb;
#ifdef TINT
 if(a.r>.98&&a.b>.98)a=TINT;
#endif
#ifdef SNOW
 a=mix(a,vec3(.72,.76,.84),smoothstep(.35,.75,n.y+ns(vW.xz*3.)*.3-.1)*SNOW);
#endif
 vec3 c;
#ifdef FX
 {float fd=1.-smoothstep(18.,45.,distance(vW,cameraPosition)),df;vec3 nb=n,V=normalize(vW-cameraPosition);float ro=.6;
 #ifdef SWAY
 vec2 uv=vec2(atan(n.x,n.z)*.32,vW.y*.7);vec4 t=dtex(uv,7.);fd*=step(vC.g*1.15,vC.r);nb=normalize(mix(n,normalize(n+vec3(n.z,0.,-n.x)*t.x+vec3(0.,t.y,0.)),fd));a*=mix(1.,.6+.65*t.a,fd);ro=.88;
 #endif
 vec3 g=gloss(n,nb,V,ro,.04,vH,df);c=a*(amb(nb)*1.25+loc(vW,nb,vH)*1.5*df)+g*.8;}
#else
 c=a*(amb(n)*1.25+loc(vW,n,vH)*1.5);
#endif
 float e=vC.a;c+=vC.rgb*abs(e)*(e>0.?.08+uNight*smoothstep(.0,.25,uNight-h11(vS*91.)*.15):1.);
 c=fog(c,vW,cameraPosition);WIREOUT(step(.6,fract(vW.y*3.))*.55)gl_FragColor=vec4(c,1.);}`, o);

// 인스턴싱 + LOD: 64m 셀 단위 절두체 컬링 후 거리별 메시로 분배
const _s = new T.Sphere(), C = 64;
export class Field {
  constructor(scene, items, lods, layer = 1) { // items: [x,y,z,yaw, scale,seed,ys,extra]
    this.cells = new Map(); this.n = items.length;
    for (const it of items) { const k = Math.floor(it[0] / C) * 4096 + Math.floor(it[2] / C); let c = this.cells.get(k); if (!c) this.cells.set(k, c = { a: [], x: 0, y: 0, z: 0 }); c.a.push(it); c.y += it[1]; }
    this.cells = [...this.cells.values()]; for (const c of this.cells) { c.x = (Math.floor(c.a[0][0] / C) + .5) * C; c.z = (Math.floor(c.a[0][2] / C) + .5) * C; c.y /= c.a.length; c.d = new Float32Array(c.a.length * 8); c.a.forEach((v, i) => c.d.set(v, i * 8)); c.m = c.a.length; c.a = null; }
    this.lods = lods.map(l => { const g = l.geo, cap = Math.min(items.length, l.cap || 1e9) || 1, buf = new T.InstancedInterleavedBuffer(new Float32Array(cap * 8), 8).setUsage(T.DynamicDrawUsage);
      g.setAttribute('iA', new T.InterleavedBufferAttribute(buf, 4, 0)); g.setAttribute('iB', new T.InterleavedBufferAttribute(buf, 4, 4)); g.instanceCount = 0;
      const m = reg(l.points ? new T.Points(g, l.mat) : new T.Mesh(g, l.mat)); m.frustumCulled = false; if (layer) m.layers.enable(layer); if (l.noRefl) m.layers.disable(1); scene.add(m); return { ...l, g, buf, cap, k: 0, m }; });
  }
  update(cam, fr, mul = 1) {
    const L = this.lods, far = Math.max(...L.map(l => l.max)) * mul; for (const l of L) l.k = 0;
    for (const c of this.cells) {
      const dx = c.x - cam.x, dy = c.y - cam.y, dz = c.z - cam.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d - 50 > far) continue;
      _s.center.set(c.x, c.y + 5, c.z); _s.radius = 62; if (!fr.intersectsSphere(_s)) continue;
      const near = d < 220;
      for (let i = 0; i < c.m; i++) { const o = i * 8; let e = d; if (near) e = Math.hypot(c.d[o] - cam.x, c.d[o + 1] - cam.y, c.d[o + 2] - cam.z);
        for (const l of L) if (e >= (l.min || 0) && e < l.max * mul && l.k < l.cap) { const q = l.buf.array, w = l.k++ * 8; for (let j = 0; j < 8; j++) q[w + j] = c.d[o + j]; if (!l.both) break; } }
    }
    for (const l of L) { l.g.instanceCount = l.k; l.m.visible = l.k > 0; if (l.k) { l.buf.clearUpdateRanges(); l.buf.addUpdateRange(0, l.k * 8); l.buf.needsUpdate = true; } }
  }
}
export const INSTI = '#define INST\n' + INSTV;
