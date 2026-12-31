// 지형(DEM), 도로 SDF, 조명맵, 하늘, 눈, 도로 그래프
import { GAR_GLSL } from './garhole.js';
import * as T from 'three';
import { U, mat, reg, clamp, G, propMat, rng } from './core.js';
export let D, H, M, B;            // 데이터, 고도함수, 건물 마스크
export const roads = [], nodes = new Map();
export async function load() {
  D = await (await fetch('data/hyehwa.json')).json(); await loadFix(D); M = D.meta; B = { x0: M.x0 + 3, x1: M.x1 - 5, z0: M.z0 + 3, z1: M.z1 - 5 };
  const { w, h, s, d } = D.dem, F = D.far, e = Float32Array.from(d, v => v / 100);
  const far = (x, z) => { const u = clamp(x / F.s + (F.n - 1) / 2, 0, F.n - 1.001), v = clamp(z / F.s + (F.n - 1) / 2, 0, F.n - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * F.n + i; return (F.d[k] * (1 - f) + F.d[k + 1] * f) * (1 - g) + (F.d[k + F.n] * (1 - f) + F.d[k + F.n + 1] * f) * g; };
  H = (x, z) => { // 지형 메시의 삼각형과 정확히 일치하는 보간
    const u = (x - M.x0) / s, v = (z - M.z0) / s; if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) return far(x, z);
    const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * w + i, a = e[k], b = e[k + 1], c = e[k + w], q = e[k + w + 1];
    return f + g < 1 ? a + (b - a) * f + (c - a) * g : q + (c - q) * (1 - f) + (b - q) * (1 - g); };
  H.far = far; H.grid = e;
  if (new URLSearchParams(location.search).has('dm')) try { // 성균관대 2m 정밀 지형(거리뷰 측량)
    const r = await fetch('data/campus.json'); if (r.ok) { const c = await r.json(), b = atob(c.d), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const g = Float32Array.from(new Int16Array(u.buffer), v => v / 100), H0 = H, W = c.w, q = 1 / c.s;
      let fi = null, fd = null; if (c.fine) { const b2 = atob(c.fine.d), u2 = new Uint8Array(b2.length); for (let i = 0; i < b2.length; i++) u2[i] = b2.charCodeAt(i); fd = Float32Array.from(new Int16Array(u2.buffer), v => v / 100); fi = new Int32Array(W * c.h); c.fine.c.forEach((k, i) => fi[k] = i + 1); } // 비탈·계단 칸은 0.5m
      H = (x, z) => { const u = (x - c.x0) * q, v = (z - c.z0) * q; if (u < 0 || v < 0 || u >= W - 1 || v >= c.h - 1) return H0(x, z); const i = u | 0, j = v | 0, f = u - i, y = v - j, k = j * W + i; if (fi && fi[k]) { const a = Math.min(3, f * 4 | 0), b = Math.min(3, y * 4 | 0), F = f * 4 - a, Y = y * 4 - b, o = (fi[k] - 1) * 25 + b * 5 + a; return F + Y < 1 ? fd[o] + (fd[o + 1] - fd[o]) * F + (fd[o + 5] - fd[o]) * Y : fd[o + 6] + (fd[o + 5] - fd[o + 6]) * (1 - F) + (fd[o + 1] - fd[o + 6]) * (1 - Y); } return f + y < 1 ? g[k] + (g[k + 1] - g[k]) * f + (g[k + W] - g[k]) * y : g[k + W + 1] + (g[k + W] - g[k + W + 1]) * (1 - f) + (g[k + 1] - g[k + W + 1]) * (1 - y); };
      H.far = far; H.grid = e; H.patch = { ...c, g, fi, fd }; const inP = (x, z) => x > c.x0 && z > c.z0 && x < c.x0 + (W - 1) * c.s && z < c.z0 + (c.h - 1) * c.s;
      for (const b of D.bld) { const p = b[5]; if (!inP(p[0], p[1])) continue; let lo = 1e9, hi = -1e9; for (let i = 0; i < p.length; i += 2) { const y = H(p[i], p[i + 1]); lo = Math.min(lo, y); hi = Math.max(hi, y); } b[2] = lo; b[3] = hi; } } } catch (e) { console.warn(e); }
  // 도로: bbox 밖 구간은 잘라내고 노드 그래프로 정리
  const inb = (x, z) => x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1;
  for (const r of D.roads) {
    let run = []; const flush = () => { if (run.length > 1) add(r, run); run = []; };
    for (let i = 0; i < r.nd.length; i++) { const x = r.p[i * 2], z = r.p[i * 2 + 1]; if (inb(x, z)) run.push([x, z, r.nd[i]]); else flush(); } flush();
  }
  // 교차 노드에서 분할
  const cnt = new Map(); for (const r of raw) r.pts.forEach((p, i) => cnt.set(p[2], (cnt.get(p[2]) || 0) + (i && i < r.pts.length - 1 ? 2 : 1)));
  for (const r of raw) { let s0 = 0; for (let i = 1; i < r.pts.length; i++) if (i === r.pts.length - 1 || cnt.get(r.pts[i][2]) > 2) { mkRoad(r, r.pts.slice(s0, i + 1)); s0 = i; } }
}
const raw = []; function add(r, pts) { raw.push({ ...r, pts }); }
const MAJ = { primary: 3, secondary: 3, tertiary: 2, primary_link: 2, secondary_link: 2, busway: 2 };
function mkRoad(r, pts) {
  const p = new Float32Array(pts.length * 3); let L = 0; pts.forEach((q, i) => { if (i) L += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); p[i * 3] = q[0]; p[i * 3 + 1] = q[1]; p[i * 3 + 2] = L; });
  if (L < .3) return; const e = { id: roads.length, k: r.k, name: r.n, w: r.w, one: r.o, lanes: r.l, maj: MAJ[r.k] || 0, tun: r.t, np: r.np, p, L, a: pts[0][2], b: pts[pts.length - 1][2] };
  roads.push(e); for (const [id, q] of [[e.a, pts[0]], [e.b, pts[pts.length - 1]]]) { let n = nodes.get(id); if (!n) nodes.set(id, n = { id, x: q[0], z: q[1], e: [] }); n.e.push(e); }
}
export function at(e, s, o) { // 거리 s 의 위치·방향
  const p = e.p, n = p.length / 3; s = clamp(s, 0, e.L); let i = 1; while (i < n - 1 && p[i * 3 + 2] < s) i++;
  const a = i * 3 - 3, b = i * 3, l = p[b + 2] - p[a + 2] || 1, t = (s - p[a + 2]) / l; o.dx = (p[b] - p[a]) / l; o.dz = (p[b + 1] - p[a + 1]) / l; o.x = p[a] + (p[b] - p[a]) * t; o.z = p[a + 1] + (p[b + 1] - p[a + 1]) * t; return o;
}
// ---- 1m 건물 마스크 ----
export let mask, MW, MH;
export function buildMask() {
  MW = Math.ceil(M.x1 - M.x0); MH = Math.ceil(M.z1 - M.z0); mask = new Uint8Array(MW * MH);
  for (const b of D.bld) if (b[0] !== 5) fillPoly(b[5], MW, MH, M.x0, M.z0, 1, (k) => { mask[k] = 1; });
}
export const blocked = (x, z) => { const i = x - M.x0 | 0, j = z - M.z0 | 0; return i < 0 || j < 0 || i >= MW || j >= MH ? 1 : mask[j * MW + i]; };
export function fillPoly(p, W, Hh, x0, z0, s, f) {
  let a = 1e9, b = -1e9; const n = p.length / 2; for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2 + 1]); b = Math.max(b, p[i * 2 + 1]); }
  for (let y = Math.max(0, (a - z0) / s | 0); y <= Math.min(Hh - 1, (b - z0) / s | 0); y++) { const X = [], zz = z0 + (y + .5) * s;
    for (let i = 0, j = n - 1; i < n; j = i++) { const az = p[i * 2 + 1], bz = p[j * 2 + 1]; if ((az > zz) !== (bz > zz)) X.push(p[i * 2] + (zz - az) / (bz - az) * (p[j * 2] - p[i * 2])); }
    X.sort((q, w) => q - w); for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.max(0, Math.ceil((X[k] - x0) / s - .5)); x <= Math.min(W - 1, (X[k + 1] - x0) / s - .5); x++) f(y * W + x); }
}
// ---- 조명맵: 가로등·간판 빛을 바닥 텍스처에 누적, A=지면고도 ----
const LW = 1272, LH = 794; let lb = new Float32Array(LW * LH * 3);
export function addLight(x, z, r, c, k = 1) {
  const sx = (M.x1 - M.x0) / LW, sz = (M.z1 - M.z0) / LH, cx = (x - M.x0) / sx, cz = (z - M.z0) / sz, R = r / sx;
  for (let j = Math.max(0, cz - R | 0); j <= Math.min(LH - 1, cz + R | 0); j++) for (let i = Math.max(0, cx - R | 0); i <= Math.min(LW - 1, cx + R | 0); i++) {
    const d = ((i + .5 - cx) ** 2 + (j + .5 - cz) ** 2) / (R * R); if (d < 1) { const f = k * (1 - d) * (1 - d) / (1 + d * 6), o = (j * LW + i) * 3; lb[o] += c[0] * f; lb[o + 1] += c[1] * f; lb[o + 2] += c[2] * f; } }
}
export function bakeLight() {
  const o = new Uint8Array(LW * LH * 4); for (let i = 0; i < LW * LH; i++) { for (let k = 0; k < 3; k++) { const v = lb[i * 3 + k]; o[i * 4 + k] = 255 * Math.sqrt(Math.min(1, v / (1 + v * .12) / 5)); }
    o[i * 4 + 3] = 255; }
  const t = new T.DataTexture(o, LW, LH); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; U.uLM.value = t; U.uLMo.value.set(M.x0, M.z0, 1 / (M.x1 - M.x0), 1 / (M.z1 - M.z0)); lb = null;
}
// ---- 지면: 도로를 거리장(SDF)으로 그려 겹침(z-fighting) 없이 선명하게 ----
export const refl = { uRefl: { value: null }, uReflM: { value: new T.Matrix4() }, uReflA: { value: 0 }, uPl: { value: new T.Vector4(0, 1, 0, 0) } };
export function buildGround(scene) {
  const W = 4096, Hh = 2560, sx = (M.x1 - M.x0) / W, sz = (M.z1 - M.z0) / Hh, d = new Uint8Array(W * Hh * 4); for (let i = 0; i < d.length; i++) d[i] = (i & 3) === 3 ? 0 : 255;
  const padE = (fix.pads || []).map(([ch, w, q]) => { const p = []; for (let i = 0; i < q.length; i += 2) p.push(q[i], q[i + 1], 0); return { p, w, ch }; });
  for (const e of [...roads, ...padE]) { if (e.tun) continue; const ch = e.ch ?? (e.maj ? 0 : ['footway', 'path', 'steps', 'pedestrian'].includes(e.k) ? 2 : 1), hw = e.w / 2, R = hw + 7.5;
    for (let q = 3; q < e.p.length; q += 3) { const ax = e.p[q - 3], az = e.p[q - 2], bx = e.p[q], bz = e.p[q + 1], ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz || 1;
      const i0 = Math.max(0, (Math.min(ax, bx) - R - M.x0) / sx | 0), i1 = Math.min(W - 1, (Math.max(ax, bx) + R - M.x0) / sx | 0), j0 = Math.max(0, (Math.min(az, bz) - R - M.z0) / sz | 0), j1 = Math.min(Hh - 1, (Math.max(az, bz) + R - M.z0) / sz | 0);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = M.x0 + (i + .5) * sx - ax, z = M.z0 + (j + .5) * sz - az, t = clamp((x * ux + z * uz) / l2, 0, 1), D2 = Math.hypot(x - ux * t, z - uz * t) - hw;
        if (D2 < 8) { const v = clamp(127.5 + D2 * 15.9375, 0, 255) | 0, o = (j * W + i) * 4 + ch; if (v < d[o]) d[o] = v; } } } }
  for (const [k, p] of D.green) fillPoly(p, W, Hh, M.x0, M.z0, sx, i => { d[i * 4 + 3] = Math.max(d[i * 4 + 3], k === 2 ? 255 : k === 1 ? 170 : 90); });
  const tx = new T.DataTexture(d, W, Hh); tx.magFilter = T.LinearFilter; tx.minFilter = T.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.anisotropy = 8; tx.needsUpdate = true;
  const m = mat(/* glsl */`varying vec3 vN;varying float vF;attribute float aF;void main(){vW=position;vN=normal;vF=aF;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, /* glsl */`
varying vec3 vN;varying float vF;uniform sampler2D uSD,uRefl;uniform vec4 uO,uPl;uniform mat4 uReflM;uniform float uReflA;
void main(){vec3 n=normalize(vN),v=vW-cameraPosition;float dist=length(v);v/=dist;vec2 p=vW.xz;
 vec4 s=vF>.5?vec4(1.,1.,1.,0.):texture2D(uSD,(p-uO.xy)*uO.zw);vec3 sd=(s.rgb-.5)*16.;
 float aa=max(fwidth(sd.x)*.7,.03),near=1.-smoothstep(60.,220.,dist);
 float road=smoothstep(aa,-aa,sd.x),aa2=max(fwidth(sd.y)*.7,.05),alley=smoothstep(aa2,-aa2,sd.y),foot=smoothstep(aa2,-aa2,sd.z);
 float walk=smoothstep(3.3+aa,3.3-aa,sd.x)*(1.-road);
 float n1=fbm(p*.35),n2=near>0.?ns(p*7.):.5,n3=ns(p*.06+4.);
 // 재질
 vec3 snow=vec3(.60,.64,.73)*(.88+.12*n2),dirt=vec3(.17,.155,.14)*(.7+.6*n1);
 float gr=s.a;vec2 cj=abs(fract(p/3.2)-.5);float jo=mix(1.,.80+.20*smoothstep(.5,.488,max(cj.x,cj.y)),near);vec3 base=mix(vec3(.155,.152,.148)*(.72+.45*n1)*(.86+.28*n2)*jo,dirt,step(.2,gr));
 float urb=1.-step(.2,gr);float sn=smoothstep(.34,.66,n1+gr*.30-.10*urb*(1.-step(.5,vF)));sn*=mix(1.,.80,urb);vec3 a=mix(base,snow,sn*.92);float wet=mix(.10,.13,urb)*(1.-sn);
 vec2 tb=abs(fract(p*vec2(1.7,3.4)+vec2(floor(p.y*3.4)*.5,0.))-.5);float tile=mix(1.,.72+.28*smoothstep(.5,.44,max(tb.x,tb.y)),near);
 vec3 pave=mix(vec3(.23,.215,.205),vec3(.25,.19,.165),step(.55,n3))*tile*(.8+.3*n2);
 float ps=smoothstep(.60,.80,n1+.05)*.75;
 a=mix(a,mix(pave,snow,ps),max(foot,walk));wet=mix(wet,.55*(1.-ps),max(foot,walk));
 vec3 asp=vec3(.050,.052,.057)*(.75+.5*n2)*(.8+.4*n1);
 // 골목: 가장자리에 쓸어둔 눈, 콘크리트 이음매
 float edge=smoothstep(-1.15,-.05,sd.y+(n1-.5)*1.3)*(1.-walk)*(1.-road)*smoothstep(.36,.58,fbm(p*.9+3.)+.04);
 vec3 alc=mix(asp*1.15,vec3(.13,.128,.125)*(.8+.3*n2),step(.62,n3));
 float al=alley*(1.-walk*.75)*(1.-road);a=mix(a,mix(alc,snow,edge*.85),al);wet=mix(wet,.85*(1.-edge*.8),al);
 
${GAR_GLSL}
#ifdef DMG
 if(p.x>22.&&p.x<36.&&p.y>70.&&p.y<83.){vec2 e=p-vec2(45.6,65.04);float ea=dot(e,vec2(-.784,.621)),eb=dot(e,vec2(-.621,-.784));if(ea>16.85&&ea<22.98&&eb>.08&&eb<1.85)discard;}
 if(p.x>314.&&p.x<340.&&p.y>108.&&p.y<134.){vec2 e=p-vec2(321.,121.7);float ea=dot(e,vec2(.76,.65)),eb=dot(e,vec2(-.65,.76));if(ea>1.45&&ea<9.6&&abs(eb)<1.35)discard;
  float pz=smoothstep(-.12,.12,p.x-316.6-.036*(p.y-118.)*(p.y-118.))*smoothstep(130.6,130.4,p.y)*smoothstep(109.5,109.8,p.y);if(pz>0.){vec2 q=mat2(.97,.24,-.24,.97)*p/vec2(.6,.3);q.x+=step(1.,mod(q.y,2.))*.5;vec2 f_=abs(fract(q)-.5);float j=smoothstep(.5,.478,f_.x)*smoothstep(.5,.455,f_.y);vec3 sl=vec3(.105,.116,.135)*(.8+.45*h21(floor(q)))*mix(1.,.5+.5*j,near)*(.85+.3*n1);float sw=smoothstep(.62,.82,fbm(p*.8+3.)+.02);float bd_=p.x-316.6-.036*(p.y-118.)*(p.y-118.);sl=mix(sl,vec3(.075,.08,.09)*(.85+.3*n1),step(bd_,.32));a=mix(a,mix(sl,snow,sw*.75),pz);wet=mix(wet,.04,pz);}}
 if(p.x>212.&&p.x<262.&&p.y>132.&&p.y<170.){vec2 A=vec2(205.43,163.24),B=vec2(224.47,156.06),C_=vec2(246.53,146.45),D_=vec2(259.33,140.14);vec2 e=B-A,w=p-A;float k=length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.));e=C_-B;w=p-B;k=min(k,length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.)));e=D_-C_;w=p-C_;k=min(k,length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.)));
  float dw=smoothstep(7.2,6.6,k)*smoothstep(212.,212.3,p.x);if(dw>0.){vec2 q=mat2(.92,.38,-.38,.92)*p;q=mat2(.7071,.7071,-.7071,.7071)*q/.115;vec2 i=floor(q);float t=mod(i.x+i.y,4.);vec2 f=fract(q);vec4 E_=vec4(f.x,1.-f.x,f.y,1.-f.y);vec2 id=i;if(t<.5){E_.y=1.;}else if(t<1.5){E_.x=1.;id.x-=1.;}else if(t<2.5){E_.w=1.;}else{E_.z=1.;id.y-=1.;}
   float j=mix(1.,.5+.5*smoothstep(.03,.12,min(min(E_.x,E_.y),min(E_.z,E_.w))),near);vec3 br=mix(vec3(.36,.135,.10),vec3(.25,.085,.07),h21(id))*mix(vec3(1.),vec3(.35,.4,.42),step(.985,h21(id+9.)))*j*(.8+.35*n1);float sw=smoothstep(.62,.8,fbm(p*.8+3.)+smoothstep(3.6,5.6,k)*.22);a=mix(a,mix(br,snow,sw*.8),dw);wet=mix(wet,.5*(1.-sw),dw);}}
#endif
 a=mix(a,asp,road);float gut=smoothstep(-.8,0.,sd.x)*road;a=mix(a,snow*.55,gut*.5*smoothstep(.45,.7,n1));wet=mix(wet,1.,road);
 float curb=smoothstep(.22+aa,.18,sd.x)*smoothstep(-.02-aa,.02,sd.x)*step(-1.,-vF);a=mix(a,vec3(.33,.33,.34),curb*.9);
 a*=1.-.45*smoothstep(-.25-aa,0.,sd.x)*road;
 // 점자블록
 float bl=smoothstep(.17,.13,abs(sd.x-1.45))*walk;a=mix(a,vec3(.42,.30,.05)*(.8+.3*n2),bl*.85*(1.-ps*.7)*near);
 vec3 L=lmap(vW).rgb*(.12+.88*uNight);vec3 q=vW-uBeamP;float bd=length(q);q/=bd+.001;
 L+=vec3(1.,.93,.8)*uBeam*smoothstep(.70,.985,dot(q,uBeamD))*7./(bd*bd*.25+4.)*BSH(vW);
 vec3 nb=n;float ro=.9,df=1.;vec3 gs=vec3(0.);
#ifdef FX
 float kd=1.-smoothstep(25.,75.,dist),sw=smoothstep(.22,.46,min(a.r,min(a.g,a.b)));
 if(vF<.5){float ra=clamp(max(road,al),0.,1.);vec4 t0=mix(dtex(p*.3333,6.),dtex(p*.6667,4.),ra),t1=dtex(p*.5,5.);vec4 t=mix(t0,t1,sw);float pv=max(foot,walk)*(1.-ra)*(1.-sw);
  nb=normalize(n+vec3(t.x,0.,t.y)*kd*mix(1.,1.7,sw));nb=normalize(mix(nb,hmap(nb,tile*.010*pv+sw*.045),kd*(1.-smoothstep(12.,30.,dist))));ro=mix(t.b,.72,sw);a*=mix(1.,mix(.74+.5*t.a,.86+.2*t.a,sw),kd);}
#endif
 vec3 c=a*(amb(nb)*1.25+L*1.55);
 // 젖은 노면 반사: 물웅덩이일수록 선명, 아스팔트 결만큼 세로로 번짐
 float pud=smoothstep(.58,.71,fbm(p*.30+11.)+.07*smoothstep(-1.6,-.1,sd.x)*road)*wet*smoothstep(.3,.5,wet);
 vec2 rip=vec2(ns(p*17.),ns(p*17.+31.))-.5;rip=mix(rip,vec2(ns(p*3.+uTime*.3),ns(p*3.+31.-uTime*.2))-.5,pud*.8);rip*=1.-smoothstep(30.,110.,dist)*.7;
 vec3 rn=normalize(n+vec3(rip.x,0.,rip.y)*mix(.10,.015,pud));vec3 r=reflect(v,rn);r.y=abs(r.y);
 float fr=.035+.965*pow(1.-clamp(dot(-v,n),0.,1.),5.);
 vec3 rc=sky(r)*.85;
#ifdef FX
 rip=mix(rip,(nb.xz-n.xz)*1.6,(1.-pud)*.75);rn=normalize(n+vec3(rip.x,0.,rip.y)*mix(.12,.015,pud));r=reflect(v,rn);r.y=abs(r.y);
 ro=mix(mix(ro,.38,wet*.7),.07,pud);gs=gloss(n,mix(nb,rn,pud),v,ro,.03,0.,df)*(1.-.4*pud);c*=mix(1.,df,.8);gs+=spk(p,v,dist)*sw*(L*3.+uSunC*1.6+.05);
#endif
 if(uReflA>0.&&wet>.05){float off=dot(uPl.xyz,vW)+uPl.w;vec4 rp=uReflM*vec4(vW-uPl.xyz*off,1.);vec2 uv=rp.xy/rp.w;
  float sp=mix(.034,.004,pud);uv+=rip*vec2(.30,1.)*mix(.030,.007,pud);uv.y+=(n2-.5)*.012*(1.-pud);
#ifdef FX
  float lo=clamp(ro*4.2-1.1,0.,2.2),jt=(ign()-.5)*sp;uv.y+=jt;
  vec3 t=textureLod(uRefl,uv,lo).rgb*.34+textureLod(uRefl,uv+vec2(0.,sp),lo).rgb*.24+textureLod(uRefl,uv-vec2(0.,sp),lo).rgb*.24+textureLod(uRefl,uv+vec2(0.,sp*2.4),lo+.6).rgb*.18;
#else
  vec3 t=texture2D(uRefl,uv).rgb*.34+texture2D(uRefl,uv+vec2(0.,sp)).rgb*.24+texture2D(uRefl,uv-vec2(0.,sp)).rgb*.24+texture2D(uRefl,uv+vec2(0.,sp*2.4)).rgb*.18;
#endif
  t/=1.+.55*max(t.r,max(t.g,t.b));
  float k=uReflA*smoothstep(2.2,.5,abs(off))*(1.-smoothstep(90.,170.,dist));rc=mix(rc,t,k);}
 c*=1.-.30*pud;c+=gs;c+=rc*mix(clamp(fr*1.0+.025,0.,.40)*(.62+.6*n2),clamp(fr*1.6+.06,0.,.70),pud)*wet;
 c+=L*wet*(.012+.03*pud)*pow(1.-clamp(dot(-v,n),0.,1.),2.);
 if(vF>.5){float d2=distance(vW,cameraPosition);c=mix(vec3(.045,.05,.05),snow*.5,.35+.3*n1)*amb(n)*1.3;}
 c=fog(c,vW,cameraPosition);
#ifdef WIRE
 vec2 g=abs(fract(p/16.+.5)-.5)*16./max(fwidth(p),vec2(.001));float ct=abs(fract(vW.y/4.+.5)-.5)*4./max(fwidth(vW.y),.001);
 float w_=max(smoothstep(1.4,.4,min(g.x,g.y))*.10,smoothstep(1.3,.3,ct)*.22);
 float e1=min(min(abs(sd.x)/max(fwidth(sd.x),.001),abs(sd.y)/max(fwidth(sd.y),.001)),abs(sd.z)/max(fwidth(sd.z),.001)*1.5);w_=max(w_,smoothstep(1.6,.5,e1)*.8);
 WIREOUT(w_)
#endif
 gl_FragColor=vec4(c,1.);}`, { noShadow: 1, defines: new URLSearchParams(location.search).has('dm') ? { DMG: 1 } : {}, uniforms: { uSD: { value: tx }, uO: { value: new T.Vector4(M.x0, M.z0, 1 / (M.x1 - M.x0), 1 / (M.z1 - M.z0)) }, ...refl } });
  lineMat = buildPaint(scene, H, refl);
  // 내부 지형: 16x10 청크로 나눠 컬링
  const { w, h, s } = D.dem, e = H.grid, N = 24, pt = H.patch;
  const nrm = (i, j) => { const a = e[j * w + Math.max(0, i - 1)], b = e[j * w + Math.min(w - 1, i + 1)], c = e[Math.max(0, j - 1) * w + i], f = e[Math.min(h - 1, j + 1) * w + i]; const x = (a - b) / (2 * s), z = (c - f) / (2 * s), l = Math.hypot(x, 1, z); return [x / l, 1 / l, z / l]; };
  for (let cj = 0; cj < h - 1; cj += N) for (let ci = 0; ci < w - 1; ci += N) { const nx = Math.min(N, w - 1 - ci), nz = Math.min(N, h - 1 - cj), P = [], Q = [], I = [], F = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const a = ci + i, b = cj + j; P.push(M.x0 + a * s, e[b * w + a], M.z0 + b * s); Q.push(...nrm(a, b)); F.push(0); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (pt && ci + i >= pt.i0 && ci + i < pt.i1 && cj + j >= pt.j0 && cj + j < pt.j1) continue; const k = j * (nx + 1) + i; I.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
    if (I.length) scene.add(reg(new T.Mesh(bg(P, Q, F, I), m))); }
  if (pt) for (let cj = 0; cj < pt.h - 1; cj += 32) for (let ci = 0; ci < pt.w - 1; ci += 32) { const g = pt.g, W = pt.w, nx = Math.min(32, W - 1 - ci), nz = Math.min(32, pt.h - 1 - cj), P = [], Q = [], I = [], F = [], y = (i, j) => g[clamp(j, 0, pt.h - 1) * W + clamp(i, 0, W - 1)];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const a = ci + i, b = cj + j, x = (y(a - 1, b) - y(a + 1, b)) / (2 * pt.s), z = (y(a, b - 1) - y(a, b + 1)) / (2 * pt.s), l = Math.hypot(x, 1, z); P.push(pt.x0 + a * pt.s, y(a, b), pt.z0 + b * pt.s); Q.push(x / l, 1 / l, z / l); F.push(0); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, fk = pt.fi ? pt.fi[(cj + j) * W + ci + i] : 0; if (!fk) { I.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); continue; }
      const n0 = P.length / 3, X = pt.x0 + (ci + i) * pt.s, Z = pt.z0 + (cj + j) * pt.s, d = pt.s / 4; for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) { const x = X + a * d, z = Z + b * d, u = (H(x - .5, z) - H(x + .5, z)), v = (H(x, z - .5) - H(x, z + .5)), l = Math.hypot(u, 1, v); P.push(x, pt.fd[(fk - 1) * 25 + b * 5 + a], z); Q.push(u / l, 1 / l, v / l); F.push(0); }
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const q = n0 + b * 5 + a; I.push(q, q + 5, q + 1, q + 1, q + 5, q + 6); } } scene.add(reg(new T.Mesh(bg(P, Q, F, I), m))); }
  // 외곽 원경 지형(북악산·북한산 자락)
  { const F = D.far, P = [], Q = [], I = [], X = []; const n = F.n, x1 = M.x0 + (w - 1) * s, z1 = M.z0 + (h - 1) * s; const ins = (x, z, m) => x > M.x0 + m && x < x1 - m && z > M.z0 + m && z < z1 - m;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * F.s, z = (j - (n - 1) / 2) * F.s, k = j * n + i, a = F.d[k]; P.push(x, ins(x, z, 0) ? a - 30 : a - 1, z);
      const gx = (F.d[k - (i > 0)] - F.d[k + (i < n - 1)]) / (2 * F.s), gz = (F.d[k - (j > 0) * n] - F.d[k + (j < n - 1) * n]) / (2 * F.s), l = Math.hypot(gx, 1, gz); Q.push(gx / l, 1 / l, gz / l); X.push(1); }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = j * n + i; if (ins((i - (n - 1) / 2) * F.s, (j - (n - 1) / 2) * F.s, 0) && ins((i + 1 - (n - 1) / 2) * F.s, (j + 1 - (n - 1) / 2) * F.s, 0)) continue; I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
    scene.add(reg(new T.Mesh(bg(P, Q, X, I), m))); }
  function bg(P, Q, F, I) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('aF', new T.Float32BufferAttribute(F, 1)); g.setIndex(I); g.computeBoundingSphere(); return g; }
  // 연못(언 수면)
  const g = new G(); for (const p of D.water) { const v = []; let y = 1e9; for (let i = 0; i < p.length; i += 2) { v.push(new T.Vector2(p[i], p[i + 1])); y = Math.min(y, H(p[i], p[i + 1])); } const k = g.p.length / 3; v.forEach(q => g.v(q.x, y + .25, q.y, 0, 1, 0, [.16, .2, .25])); for (const t of T.ShapeUtils.triangulateShape(v, [])) g.i.push(k + t[0], k + t[1], k + t[2]); }
  if (g.i.length) scene.add(reg(new T.Mesh(g.geo(), propMat({ side: T.DoubleSide }))));
  marks(scene);
}
// ---- 차선·횡단보도 데칼 ----
export const crossings = [];
let lineMat;
function marks(scene) {
  const g = new G(), Wt = [.62, .63, .62], Y = [.75, .46, .06], o = {}, q = (x, z) => [x, H(x, z) + .035, z];
  const strip = (e, off, a, b, w, c) => { for (let s = a; s < b; s += 2.5) { const t = Math.min(b, s + 2.5); at(e, s + .01, o); if (fix.on && (fix.nomark || []).some(q => Math.hypot(q[0] - o.x, q[1] - o.z) < q[2])) continue; if (fix.on && D.cross.some(q => Math.hypot(q[0] - o.x, q[1] - o.z) < (q[2] || 4) / 2 + 2.6 + Math.abs(off) * .5 && Math.abs((q[0] - o.x) * o.dx + (q[1] - o.z) * o.dz) < (q[2] || 4) / 2 + 2.6)) continue; const x = o.x - o.dz * off, z = o.z + o.dx * off, nx = -o.dz * w / 2, nz = o.dx * w / 2; at(e, t - .01, o); const x2 = o.x - o.dz * off, z2 = o.z + o.dx * off, mx = -o.dz * w / 2, mz = o.dx * w / 2; g.quad(q(x + nx, z + nz), q(x2 + mx, z2 + mz), q(x2 - mx, z2 - mz), q(x - nx, z - nz), c); } };
  const big = id => nodes.get(id).e.filter(x => x.maj).length > 2;
  for (const e of roads) { if (!e.maj || e.tun) continue; const a = big(e.a) ? 7 : 0, b = e.L - (big(e.b) ? 7 : 0); if (b - a < 3) continue;
    const n = Math.max(e.lanes || (e.one ? 1 : 2), 1), lw = (e.w - .6) / n;
    if (e.one) { strip(e, -e.w / 2 + .25, a, b, .13, Y); for (let i = 1; i < n; i++) for (let s = a + (a ? 0 : 1); s < b - 2; s += 8) strip(e, -e.w / 2 + .3 + i * lw, s, Math.min(b, s + 3), .13, Wt); }
    else { strip(e, -.12, a, b, .11, Y); strip(e, .12, a, b, .11, Y); for (let i = 1; i < n / 2; i++) for (let s = a + 1; s < b - 2; s += 8) for (const sg of [-1, 1]) strip(e, sg * i * lw, s, Math.min(b, s + 3), .13, Wt); } }
  for (const [x, z, len = 4, own] of D.cross) { let best, bd = 30; for (const e of roads) if (e.maj && !e.tun) for (let i = 0; i < e.p.length; i += 3) { const d = Math.hypot(e.p[i] - x, e.p[i + 1] - z); if (d < bd) { bd = d; best = [e, e.p[i + 2]]; } }
    if (!best || bd > 6) continue; const [e, s0] = best, s = clamp(s0, 2.2, Math.max(2.2, e.L - 2.2)); at(e, s, o); const { x: X, z: Z, dx, dz } = o; crossings.push({ x: X, z: Z, dx, dz, w: e.w });
    if (own) continue; for (let u = -e.w / 2 + .5; u < e.w / 2 - .3; u += .95) { const f = (a, b) => q(X - dz * a + dx * b, Z + dx * a + dz * b); for (let k = 0; k < len; k += 2) { const a = -len / 2 + k, b = Math.min(len / 2, a + 2); g.quad(f(u, a), f(u, b), f(u + .5, b), f(u + .5, a), Wt); } } }
  const gm = g.geo(), n = gm.attributes.position.count, C = new Float32Array(n * 4); for (let i = 0; i < n; i++) C.set(g.c[i * 4 + 2] < .2 ? [.60, .36, .035, 1] : [.62, .62, .60, 0], i * 4); gm.setAttribute('aC', new T.BufferAttribute(C, 4));
  const m = new T.Mesh(gm, lineMat || propMat({ side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); m.renderOrder = 1; scene.add(reg(m));
}
// ---- 하늘 ----
export function buildSky(scene) {
  const g = new T.SphereGeometry(5000, 48, 24), m = mat(`varying vec3 vD;void main(){vD=position;vW=position+cameraPosition;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`, /* glsl */`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=sky(d);
 float k=smoothstep(0.,1.,uNight),h=max(d.y,0.);vec2 p=d.xz/(h+.22);float f=fbm(p*1.3+uTime*.006),f2=fbm(p*3.1-uTime*.01+9.);float cl=smoothstep(.34,.74,f*.75+f2*.3);
 float s=dot(normalize(d.xz+1e-4),vec2(-.82,.57))*.5+.5;vec3 lit=mix(vec3(.24,.26,.36),vec3(1.15,.42,.24),pow(s,4.)*exp(-h*2.4));
 c=mix(c,mix(lit,vec3(.050,.043,.057),k),cl*.62*smoothstep(0.,.10,h));
 float st=step(.9975,h21(floor(d.xy*420.)+floor(d.z*90.)))*k*(1.-cl)*smoothstep(.15,.5,h);c+=st*.35;
 c*=1.+(h21(gl_FragCoord.xy)-.5)*.03;WIREOUT(0.06)gl_FragColor=vec4(c,1.);}`, { side: T.BackSide, depthWrite: false, noShadow: 1 });
  // 하늘은 와이어 변형이 필요 없다(어둡게만)
  m.userData.wire = null; m.uniforms.uDim = { value: 0 }; m.fragmentShader = m.fragmentShader.replace('WIREOUT(0.06)', 'c*=1.-uDim*.93;c+=vec3(.0,.006,.018)*uDim;').replace('void main', 'uniform float uDim;void main');
  const s = new T.Mesh(g, m); s.frustumCulled = false; s.renderOrder = 5; s.layers.enable(1); scene.add(s); return m.uniforms.uDim;
}
// ---- 눈 ----
export function buildSnow(scene) {
  const n = 19000, r = rng(3), p = new Float32Array(n * 3), a = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = r(); p[i * 3 + 1] = r(); p[i * 3 + 2] = r(); a[i] = r(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aR', new T.BufferAttribute(a, 1));
  const m = new T.ShaderMaterial({ uniforms: { ...U, uPx: { value: 800 }, uAmt: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: `
attribute float aR;varying float vA;varying vec3 vL;uniform float uPx,uAmt;` + vGL() + `void main(){vec3 B=vec3(38.,20.,38.);vec3 p=position*B;
 p.y-=uTime*(1.1+aR*.9);p.x+=uTime*.55+sin(uTime*(.6+aR)+aR*60.)*.6;p.z+=uTime*.2+cos(uTime*(.5+aR*.8)+aR*40.)*.6;
 vec3 o=cameraPosition-B*.5;p=mod(p-o,B)+o;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;gl_Position=projectionMatrix*v;
 float s=(.026+aR*.030)*uPx/max(d,.1);gl_PointSize=clamp(s,1.5,26.);vA=min(1.,s/1.5)*smoothstep(.3,2.6,d)*smoothstep(21.,13.,d)*step(aR,uAmt)*(.55+.45*aR);if(uIn>.5&&rin(rq(p))||uGar>.5&&gw(p)>.6)vA=0.; // 술집·지하주차장·지하실 안에는 눈이 오지 않는다
 vL=amb(vec3(0.,1.,0.))*2.3+vec3(.05,.05,.06)*uNight+lmap(p).rgb*uNight*.55;}`, fragmentShader: `varying float vA;varying vec3 vL;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vL,smoothstep(.5,.15,d)*vA*.85);}` });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 20; scene.add(o); return m.uniforms;
}
import { GLSL } from './core.js'; const vGL = () => GLSL;
import { fix, loadFix, buildPaint } from './paint.js';
