// 건물: OSM 외곽선 압출 + 창문 셰이더, 한옥 지붕, 옥상 설비, 간판, 성곽
import { cpHas } from './campus.js';
import * as T from 'three';
import { mat, reg, G, propMat, rng, Field, hex, clamp } from './core.js';
import { D, M, H, roads, addLight, blocked, at } from './world.js';
import { photo, photoWall, buildPhotos } from './photo.js';
import { dmHas, buildDM } from './daemyeong.js';
import { zone, zHas, zkey, zoneSigns } from './zone.js';

const wallMat = far => mat(/* glsl */`
attribute vec2 aUV;attribute vec4 aI,aC;varying vec2 vU;varying vec4 vI,vC;varying vec3 vN;
void main(){vU=aUV;vI=aI;vC=aC;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, /* glsl */`
varying vec2 vU;varying vec4 vI,vC;varying vec3 vN;
vec3 pal(float t,float s){float k=floor(s*8.);
 if(t<.5)return k<2.?vec3(.27,.115,.075):k<3.?vec3(.34,.16,.10):k<4.?vec3(.40,.34,.27):k<5.?vec3(.30,.27,.24):k<6.?vec3(.42,.39,.35):k<7.?vec3(.22,.10,.08):vec3(.36,.30,.22);
 if(t<1.5)return k<2.?vec3(.33,.33,.34):k<3.?vec3(.12,.13,.15):k<4.?vec3(.44,.40,.34):k<5.?vec3(.28,.13,.09):k<6.?vec3(.20,.21,.23):k<7.?vec3(.46,.45,.43):vec3(.16,.19,.22);
 if(t<2.5)return k<4.?vec3(.50,.48,.44):vec3(.44,.42,.42);
 if(t<3.5)return k<4.?vec3(.29,.13,.09):k<6.?vec3(.42,.38,.32):vec3(.36,.36,.36);
 return vec3(.55,.52,.46);}
vec3 room(vec2 g,vec2 cs,vec3 vd,float r,vec3 lc){ // 가짜 방 내부(인테리어 매핑)
 vec3 b=vec3(cs*.5,2.8),o=vec3((g-.5)*cs,0.),d=vd;d.z=max(d.z,.05);
 vec3 t=vec3((d.x>0.?b.x-o.x:-b.x-o.x)/d.x,(d.y>0.?b.y-o.y:-b.y-o.y)/d.y,b.z/d.z);float m=min(t.x,min(t.y,t.z));vec3 h=o+d*m;
 vec3 c=m==t.z?vec3(.62,.56,.48):m==t.x?vec3(.50,.45,.39):d.y>0.?vec3(.85):vec3(.30,.20,.13);
 if(m==t.z){vec2 q=h.xy+vec2(r*7.,0.);float sh=step(.5,h21(vec2(floor(q.x*.7),r*9.)));vec2 b=vec2(q.x*5.,q.y*2.6);float it=h21(floor(b*vec2(1.+floor(h11(floor(b.y)+r)*2.),1.)));c*=mix(1.,.42+.55*it*step(.12,fract(b.y)),sh*step(h.y,cs.y*.22));if(h.y<-cs.y*.20)c*=.5;}
 if(m==t.y&&d.y>0.)c+=2.2*step(length((h.xz-vec2(0.,1.4))),.42);
 return c*lc*(1.15-.18*h.z);}
void main(){if(uGar>1.5&&gin(vW))discard; /* 골목 지하실 자리의 건물 기초 */ float t=mod(floor(vI.w+.5),10.),FL=max(1.,floor((vI.w+.5)/10.)),sd=vI.z,L=vI.x,Ht=vI.y,u=vU.x,v=vU.y;vec3 n=normalize(vN);vec3 V=vW-cameraPosition;float dist=length(V);V/=dist;if(dot(n,V)>0.)n=-n;
 vec3 c,gs=vec3(0.);float line=0.;
 if(abs(vN.y)>.3){ // 지붕
  float s1=fbm(vW.xz*.5+sd*30.);vec3 a;
  if(t>5.5){float w=fract(u/.36);a=vec3(.075,.08,.09)*(.6+.7*smoothstep(.0,.35,w)*smoothstep(1.,.65,w));a=mix(a,vec3(.66,.70,.78),smoothstep(.42,.62,s1+.10-.18*smoothstep(.3,.5,abs(w-.5)))*.9);a*=.8+.2*smoothstep(0.,.35,v);}
  else{float k=fract(sd*7.7);a=k<.38?vec3(.07,.21,.13):k<.6?vec3(.26,.25,.24):vec3(.33,.32,.31);a=mix(a,vec3(.64,.68,.77),smoothstep(.36,.56,s1)*.92);}
  c=a*(amb(n)*1.25+loc(vW,n,t>5.5?3.:9.));line=t>5.5?smoothstep(1.5,.4,min(abs(u),abs(L-u))/max(fwidth(u),.001))*.7:.0;
 }else{
  float fh=(Ht-(t<3.5?.8:0.))/FL,cw=t<.5?3.1:t<1.5?3.3:t<2.5?4.:t<3.5?3.:2.4;
  float nf=FL,nc=max(1.,floor(L/cw));vec2 cs=vec2(L/nc,fh),g=vec2(u/cs.x,v/fh),id=floor(g),f=fract(g),fw=max(fwidth(g),vec2(.0005));
  vec3 a=mix(pal(t,sd)*(.88+.2*h11(sd*77.)),vC.rgb,vC.a);float gl=0.,r=h21(id+floor(vec2(sd*911.,n.x*13.+n.z*37.)));
  bool shop=t>.5&&t<1.5&&id.y<.5&&L>2.6;
  bool gate=t>3.5&&t<4.5&&Ht>7.5&&Ht<8.5&&v<4.4;vec4 w=t<.5?vec4(.22,.78,.30,.78):t<1.5?(sd<.5?vec4(.06,.94,.24,.84):vec4(.16,.84,.26,.80)):t<2.5?vec4(.10,.90,.16,.82):t<3.5?vec4(.18,.82,.28,.82):vec4(.14,.86,.18,.74);
  if(shop)w=vec4(.03,.97,.04,.80);
  float inW=step(1.5,L)*step(0.,id.y)*step(id.y,nf-.5);if(t<.5&&r<.14)inW=0.;if(t>4.5||gate)inW=0.;
  vec2 lo=smoothstep(w.xz-fw,w.xz+fw,f),hi=smoothstep(w.yw+fw,w.yw-fw,f);gl=lo.x*lo.y*hi.x*hi.y*inW;
  float blurA=smoothstep(.35,.9,max(fw.x,fw.y));gl=mix(gl,(w.y-w.x)*(w.w-w.z)*inW,blurA);
#ifndef FAR
  float nr=1.-smoothstep(25.,60.,dist);
  // 벽돌·타일·줄눈
  if(nr>0.&&t<3.5){vec2 b=t<.5||(t>2.5&&sd<.5)||(t>.5&&t<1.5&&sd>.375&&sd<.5)?vec2(u*4.6,v*13.):vec2(u*1.1,v*1.7);b.x+=step(1.,mod(b.y,2.))*.5;vec2 e=abs(fract(b)-.5);float j=smoothstep(.5,.43,e.x)*smoothstep(.5,.40,e.y);a*=mix(1.,(.62+.38*j)*(.86+.28*h21(floor(b))),nr);}
  if(t>3.5&&t<4.5){float cx=abs(fract(g.x+.5)-.5)*cs.x;a=mix(a,vec3(.13,.065,.035),max(step(cx,.10),max(step(abs(v-2.75),.10),step(v,.45)*.0)));if(v<.5)a=vec3(.27,.27,.26);}
  if(gate){vec2 b=vec2(u*.9,v*1.5);b.x+=step(1.,mod(b.y,2.))*.5;vec2 e=abs(fract(b)-.5);a=vec3(.36,.34,.31)*(.6+.4*smoothstep(.5,.44,max(e.x,e.y)))*(.8+.3*h21(floor(b)));float ar=abs(u-L*.5);if(L>7.&&(v<2.?ar<1.7:length(vec2(ar,v-2.))<1.7))a=vec3(.02);}
  a*=.80+.28*fbm(vec2(u*.6+sd*50.,v*.25));a*=1.-.25*smoothstep(.75,.98,ns(vec2(u*2.3+sd*9.,v*.12)))*step(t,3.5); // 물때
#endif
  a*=mix(.55,1.,smoothstep(-.3,1.6,v)); // 바닥 근처 AO
  if(v>nf*fh+.05&&t<3.5)a*=.86;
  float hh=max(v,0.);vec3 nb=n;float df=1.;
#if defined(FX)&&!defined(FAR)
  if(dist<90.){bool bk=t<.5||(t>2.5&&sd<.5&&t<3.5)||(t>.5&&t<1.5&&sd>.375&&sd<.5);float l_=bk?1.:t<3.5&&!gate?2.:0.,k=1.-smoothstep(35.,85.,dist);vec4 q=dtex(bk?vec2(u*1.15,v*1.625):vec2(u*.5,v*.5),bk?1.:0.);nb=nmap(n,vec2(u,v),q.xy*k);a*=mix(1.,.86+.24*q.a,k);gs=gloss(n,nb,V,l_==2.?.42:q.b,.04,hh,df)*(1.-gl);}
#endif
  vec3 lit=amb(nb)*1.25+loc(vW,nb,hh)*1.35*df;
  // 창틀, 창턱 눈
  vec2 q=(f-w.xz)/(w.yw-w.xz);float sill=step(w.x-.03,f.x)*step(f.x,w.y+.03)*step(w.z-.035,f.y)*step(f.y,w.z)*inW*(1.-blurA);a=mix(a,vec3(.62,.66,.74),sill*(shop?0.:.8));
  c=a*lit;
  if(gl>.01){
   float p=t<.5?mix(.16,.56,uNight):t<1.5?mix(.42,.60,uNight):t<2.5?mix(.18,.66,uNight):t<3.5?mix(.42,.30,uNight):mix(.25,.62,uNight);
   float ph=h11(r*331.);float on=smoothstep(r-.012,r+.012,p);
   on*=1.-step(.985,h21(vec2(r*77.,floor(uTime*.05+ph*10.))));if(shop)on=step(r,.86);
   vec3 lc=ph<.52?vec3(1.,.66,.34):ph<.80?vec3(1.,.86,.66):vec3(.74,.90,1.);if(t>1.5&&t<3.5&&t>2.5)lc=vec3(.88,.96,1.);if(t>3.5)lc=vec3(1.,.60,.27);
   if(ph>.965)lc=vec3(.35,.50,1.)*(.7+.5*ns(vec2(uTime*3.,r*9.)));
   float inten=(shop?1.55:.85)*(.55+.75*h11(ph*91.));
   vec3 g2;
#ifndef FAR
   if(dist<70.){vec3 tx=normalize(vec3(-n.z,0.,n.x));vec3 vd=vec3(dot(V,tx)*sign(dot(tx,dFdx(vW)*dFdx(u)+dFdy(vW)*dFdy(u))),V.y,-dot(V,n));
    vec2 rg=vec2(shop?fract(g.x*.5):f.x,f.y);vec2 rc=vec2(shop?cs.x*2.:cs.x,cs.y);g2=room(rg,rc,vd,r,lc);
    float cu=h11(ph*17.);if(!shop&&cu<.62){float o=cu*.9;float side=min(q.x,1.-q.x);float cv=cu<.22?1.:step(side,o*.5);vec3 cc=mix(vec3(.75,.66,.52),vec3(.62,.60,.66),h11(cu*9.))*(.75+.25*sin(q.x*70.));g2=mix(g2,cc*lc*.62,cv);}
    if(t>3.5){vec2 lt=abs(fract(q*vec2(5.,7.))-.5);g2=lc*.75*(.35+.65*step(max(lt.x,lt.y),.42));}
    g2=mix(vec3(.62)*lc*.7,g2,smoothstep(70.,45.,dist));
   }else
#endif
   g2=vec3(.60)*lc*.75;
   // 유리: 꺼진 창은 하늘을 비춘다
   vec3 rf=reflect(V,n);float fr=.06+.94*pow(1.-min(abs(dot(V,n)),1.),5.);vec3 refc=sky(rf)*(.55+.45*smoothstep(-.1,.3,rf.y));
   vec3 off=vec3(.012,.014,.018)+a*0.02;vec3 G_=mix(off,g2*inten*mix(.55,1.,uNight),on)+refc*(fr*.9+.10);
   float mull=t>3.5?0.:max(smoothstep(.016,.008,abs(fract(q.x*(shop?1.:2.)+(shop?.0:0.))-.5)*.5*(w.y-w.x)*cs.x*.5-.0),max(step(q.x,.025),max(step(.975,q.x),max(step(q.y,.03),step(.97,q.y)))));
   if(shop&&q.x>.36&&q.x<.64&&r>.5)mull=max(mull,smoothstep(.02,.01,abs(abs(q.x-.5)-.13)));
   G_=mix(G_,vec3(.20,.20,.21)*lit,mull*(1.-blurA)*(1.-smoothstep(40.,90.,dist)));
   c=mix(c,G_,gl);
  }
#ifdef WIRE
  vec2 e=vec2(min(u,L-u)/max(fwidth(u),.001),min(abs(v-Ht),abs(v))/max(fwidth(v),.001));float fl=abs(fract(g.y+.5)-.5)/fw.y,dg=abs(u/L-clamp(v/Ht,0.,1.))/max(fwidth(u/L-v/Ht),.001);
  line=max(max(smoothstep(1.6,.4,min(e.x,e.y)),smoothstep(1.2,.2,fl)*.22*step(v,Ht)),smoothstep(1.2,.2,dg)*.28);
#endif
 }
 c+=gs;c=fog(c,vW,cameraPosition);WIREOUT(line)gl_FragColor=vec4(c,1.);}`, { side: T.DoubleSide, defines: far ? { FAR: 1 } : {} });

export const CH = [];               // LOD 청크
const S = 200, chunks = new Map(), roofItems = { tank: [], ac: [], stair: [] };
class B {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; this.f = []; this.c = []; this.col = [0, 0, 0, 0]; }
  v(x, y, z, n, u, v, I) { this.p.push(x, y, z); this.n.push(n[0], n[1], n[2]); this.u.push(u, v); this.f.push(...I); this.c.push(...this.col); return this.p.length / 3 - 1; }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  geo() { const g = new T.BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); A('position', this.p, 3); A('normal', this.n, 3); A('aUV', this.u, 2); A('aI', this.f, 4); A('aC', this.c, 4); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
export const walls4signs = [];
function addBuilding(type, h, y0, y1, P, seed, detail, fl) {
  const tw = type + 10 * fl;
  const n = P.length / 2; let cx = 0, cz = 0, A = 0; for (let i = 0; i < n; i++) { cx += P[i * 2] / n; cz += P[i * 2 + 1] / n; const j = (i + 1) % n; A += (P[i * 2] * P[j * 2 + 1] - P[j * 2] * P[i * 2 + 1]) / 2; }
  const zz = detail && zHas(detail - 1), key = zz ? (type === 4 ? 'h' : '') + zkey(detail - 1) : (detail ? 'a' : 'f') + Math.floor(cx / (detail ? S : 500)) + ',' + Math.floor(cz / (detail ? S : 500)); let c = chunks.get(key); if (!c) { chunks.set(key, c = new B()); c.detail = detail; if (zz && type !== 4) c.zk = key; }
  const id = detail - 1, av = detail && photo.avg[id]; c.col = av ? [...av, 1] : [0, 0, 0, 0];
  const base = y0 + (y1 - y0) * .5, top = base + h, par = type === 4 || type === 5 ? 0 : .8, bot = type === 5 ? top - .35 : y0 - 1.2, r = rng(seed * 1e6 + cx * 31 | 0);
  const E = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, x = P[i * 2], z = P[i * 2 + 1], X = P[j * 2], Z = P[j * 2 + 1], L = Math.hypot(X - x, Z - z); if (L < .05) continue; const N = [(Z - z) / L, 0, -(X - x) / L]; const ph = detail && photo.on && photoWall(id, i, x, z, X, Z, L, N, base, bot, top + par, seed, h / fl); E.push({ x, z, X, Z, L, N, ph, k: i }); if (ph) continue;
    const I = [L, h + par, seed, tw], a = c.v(x, bot, z, N, 0, bot - base, I), b = c.v(X, bot, Z, N, L, bot - base, I), d = c.v(X, top + par, Z, N, L, h + par, I), e = c.v(x, top + par, z, N, 0, h + par, I); c.q(a, b, d, e); }
  const ct = []; for (let i = 0; i < n; i++) ct.push(new T.Vector2(P[i * 2], P[i * 2 + 1]));
  if (type === 4) { // 기와지붕
    let bl = 0, ax = 1, az = 0; for (const e of E) if (e.L > bl) { bl = e.L; ax = (e.X - e.x) / e.L; az = (e.Z - e.z) / e.L; }
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of ct) { const s = (p.x - cx) * ax + (p.y - cz) * az, t = -(p.x - cx) * az + (p.y - cz) * ax; a0 = Math.min(a0, s); a1 = Math.max(a1, s); b0 = Math.min(b0, t); b1 = Math.max(b1, t); }
    const conv = Math.abs(A) / ((a1 - a0) * (b1 - b0)) > .62, hw = (b1 - b0) / 2, bm = (b0 + b1) / 2, rl = Math.max(0, (a1 - a0) / 2 - hw * .72), am = (a0 + a1) / 2, ev = clamp(hw * .3, .6, 1.8), m = E.length;
    const out = E.map((e, i) => { const q = E[(i + m - 1) % m], x = e.N[0] + q.N[0], z = e.N[2] + q.N[2], l = Math.max(.8, x * x + z * z) / 2; return [e.x + x / l * ev * .5 * 1.0, e.z + z / l * ev * .5]; });
    const rg = E.map((e, i) => { if (conv) { const s = clamp((e.x - cx) * ax + (e.z - cz) * az - am, -rl, rl) + am; return [cx + ax * s - az * bm, cz + az * s + ax * bm, hw * .62]; } const q = E[(i + m - 1) % m], x = e.N[0] + q.N[0], z = e.N[2] + q.N[2], l = Math.max(.8, x * x + z * z) / 2; return [e.x - x / l * 1.4, e.z - z / l * 1.4, 1.7]; });
    const I = [bl, h, seed, 6]; for (let i = 0; i < m; i++) { const j = (i + 1) % m, a = out[i], b = out[j], d = rg[j], e = rg[i], yy = top - .15; const ux = b[0] - a[0], uz = b[1] - a[1], L = Math.hypot(ux, uz) || 1, N = E[i].N, sl = [N[0] * .5, .86, N[2] * .5]; const pr = q => ((q[0] - a[0]) * ux + (q[1] - a[1]) * uz) / L;
      const J = [L, h, seed, 6], k = [c.v(a[0], yy, a[1], sl, 0, 0, J), c.v(b[0], yy, b[1], sl, L, 0, J), c.v(d[0], yy + d[2], d[1], sl, pr(d), 3, J), c.v(e[0], yy + e[2], e[1], sl, pr(e), 3, J)]; c.q(...k); }
    if (!conv) cap(rg.map(q => new T.Vector2(q[0], q[1])), top + 1.55, I);
  } else cap(ct, top, [1, h, seed, tw]);
  function cap(v, y, I) { try { const t = T.ShapeUtils.triangulateShape(v, []), k = c.p.length / 3; v.forEach(q => c.v(q.x, y, q.y, [0, 1, 0], q.x, q.y, I)); for (const q of t) c.i.push(k + q[0], k + q[1], k + q[2]); } catch { } }
  if (!detail) return;
  const area = Math.abs(A);
  if (type < 4 && area > 45) { // 옥상 설비(인스턴스)
    const e = E.reduce((a, b) => a.L > b.L ? a : b), yaw = Math.atan2(-(e.Z - e.z), e.X - e.x), pt = () => { for (let k = 0; k < 8; k++) { const x = cx + (r() - .5) * Math.sqrt(area) * .8, z = cz + (r() - .5) * Math.sqrt(area) * .8; if (inside(ct, x, z, 1.6)) return [x, z]; } };
    let p = pt(); if (p && h > 6) roofItems.stair.push([p[0], top, p[1], yaw, 1, r(), .8 + r() * .5, 0]);
    if (r() < .55 && (p = pt())) roofItems.tank.push([p[0], top, p[1], r() * 6, .8 + r() * .5, r(), 1, 0]);
    for (let k = 0; k < (type === 1 ? 4 : 1); k++) if (r() < .7 && (p = pt())) roofItems.ac.push([p[0], top, p[1], yaw, 1, r(), 1, 0]);
  }
  for (const e of E) if (e.L > 3) walls4signs.push({ e, type, base, h, seed, cx, cz, fl, id: detail - 1 });
}
function inside(p, x, z, m) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a.y > z) !== (b.y > z) && x < (b.x - a.x) * (z - a.y) / (b.y - a.y) + a.x) c = !c; const ux = b.x - a.x, uz = b.y - a.y, t = clamp(((x - a.x) * ux + (z - a.y) * uz) / (ux * ux + uz * uz || 1), 0, 1); if (Math.hypot(a.x + ux * t - x, a.y + uz * t - z) < m) return false; } return c; }
export let roofField = [];
export function buildBuildings(scene) {
  D.bld.forEach((b, i) => dmHas(i) || cpHas(i) || addBuilding(b[0], b[1], b[2], b[3], b[5], b[7], i + 1, b[6]));
  // bbox 밖 원경도 실제 건물(GIS건물통합정보)
  let far = 0; for (const [t, h, sd, p] of D.farb) { const y = H(p[0], p[1]); addBuilding(t, h, y - 2, y, p, sd, 0, Math.max(1, Math.round(h / 3.1))); far++; }
  if (photo.on) buildPhotos(scene); buildDM(scene);
  const a = wallMat(false), f = wallMat(true);
  for (const c of chunks.values()) { const g = c.geo(), m = reg(new T.Mesh(g, c.detail ? a : f)); m.layers.enable(1); if (!c.detail) m.layers.disable(1); scene.add(m); if (c.detail) { const m2 = reg(new T.Mesh(g, f)); m2.visible = false; m2.layers.enable(1); scene.add(m2); const q = { near: m, far: m2, s: g.boundingSphere }; CH.push(q); if (c.zk) zone.cells.get(c.zk).old = q; } }
  chunks.clear();
  const mt = propMat({ defines: { INST: 1, ROOF: 1, SNOW: '.9' } }), W = [.42, .40, .38];
  const st = new G(); st.box(0, 0, 0, 3.4, 2.6, 2.8, W); st.box(0, 2.6, 0, 3.8, .15, 3.2, [.3, .3, .3]); st.box(.6, .1, 1.42, .9, 1.9, .05, [.12, .2, .3]);
  const tk = new G(); tk.loft([[.5, .9, .9], [.7, 1, 1], [1.9, 1, 1], [2.15, .6, .6], [2.2, .01, .01]], 10, [.55, .36, .05]); for (const [x, z] of [[-.6, -.6], [.6, -.6], [.6, .6], [-.6, .6]]) tk.box(x, 0, z, .1, .6, .1, [.2, .2, .2]);
  const ac = new G(); ac.box(0, .1, 0, .95, 1.5, .4, [.55, .55, .54]); ac.tube([0, 1.15, .2], [0, 1.15, .23], .3, .3, 10, [.06, .06, .06], 0, true); ac.tube([0, .5, .2], [0, .5, .23], .3, .3, 10, [.06, .06, .06], 0, true);
  roofField = [new Field(scene, roofItems.stair, [{ geo: st.geo(true), mat: mt, max: 700 }]), new Field(scene, roofItems.tank, [{ geo: tk.geo(true), mat: mt, max: 450 }]), new Field(scene, roofItems.ac, [{ geo: ac.geo(true), mat: mt, max: 200 }])];
  return far;
}
export function lodBuildings(cam) { let n = 0; for (const c of CH) { const d = Math.hypot(c.s.center.x - cam.x, c.s.center.y - cam.y, c.s.center.z - cam.z) - c.s.radius, near = d < 60; if (near) n++; c.near.visible = near && !c.hide; c.far.visible = !near && !c.hide; } return n; }

// ---- 간판: 실제 상호를 해당 건물·층에. 글자는 R8 텍스처 배열, 색은 인스턴스 속성 ----
const COL = { bar: ['#b3140f', '#1a1a1a', '#3b2030', '#c05a00', '#101a2c'], food: ['#c81f16', '#e8a400', '#f4efe2', '#1f1a17', '#0f5c3a', '#7a1410', '#2b2b2b'], cafe: ['#2a211c', '#f2ece0', '#1e4d3a', '#3a3f45', '#d8c8a8'], art: ['#6a1330', '#101a3c', '#f0c419', '#1b1b1b'], shop: ['#f5f5f5', '#0a5fb4', '#d84c80', '#0b7a4b', '#262626', '#e8e2d4'], etc: ['#0b4ea2', '#5a2f86', '#f3f3f3', '#b8285b', '#00707c', '#2a2f38'], med: ['#ffffff', '#0a8f4e', '#0d6fb8', '#e9f3ee'] };
const FONT = ['"Apple SD Gothic Neo"', '"Apple SD Gothic Neo"', 'AppleMyungjo,serif', '"Nanum Gothic","Apple SD Gothic Neo"', '"Nanum Pen Script","Apple SD Gothic Neo"'];
export let signCount = 0, poiSigns = 0;
const CW = 341, CHH = 64, NC = 12, NR = 64, PER = NC * NR;
export function buildSigns(scene) {
  const r = rng(5), cells = new Map(), draws = [], lum = c => { const [a, b, d] = hex(c); return a * .3 + b * .6 + d * .1; };
  const cell = (txt, vert) => { const k = (vert ? 'v' : 'h') + txt; let c = cells.get(k); if (c === undefined) { c = draws.length; cells.set(k, c); draws.push([txt, vert, FONT[r() * FONT.length | 0]]); } return c; };
  // 도로를 바라보는 벽
  const o = {}, rc = new Map(), byB = new Map(), near = []; for (const e of roads) if (!e.tun && e.w > 1.5) for (let s = 1; s < e.L; s += 4) { at(e, s, o); const k = Math.floor(o.x / 20) + ',' + Math.floor(o.z / 20); if (!rc.has(k)) rc.set(k, []); rc.get(k).push([o.x, o.z, e.w / 2, e.maj]); }
  for (const w of walls4signs) { const e = w.e; w.mx = (e.x + e.X) / 2; w.mz = (e.z + e.Z) / 2; w.rd = 30; w.maj = 0; const a = Math.floor(w.mx / 20), b = Math.floor(w.mz / 20); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of rc.get((a + i) + ',' + (b + j)) || []) { const dx = q[0] - w.mx, dz = q[1] - w.mz, l = Math.hypot(dx, dz); if (l < 20 && (dx * e.N[0] + dz * e.N[2]) / l > .5 && l - q[2] < w.rd) { w.rd = l - q[2]; w.maj = q[3]; } }
    w.open = !blocked(w.mx + e.N[0] * 1.6, w.mz + e.N[2] * 1.6); w.score = (w.open ? 20 : 0) + Math.min(e.L, 14) - Math.min(w.rd, 30) * 1.2 + w.maj * 4; if (!byB.has(w.id)) byB.set(w.id, []); byB.get(w.id).push(w); if (w.open && w.rd < 11) near.push(w); }
  const I = []; const put = (w, s, y, sw, sh, th, txt, cat, proj) => { const e = w.e, ux = (e.X - e.x) / e.L, uz = (e.Z - e.z) / e.L, d = proj ? .15 + sw / 2 : th / 2 + .02, X = e.x + ux * s + e.N[0] * d, Z = e.z + uz * s + e.N[2] * d, cs = COL[cat] || COL.etc, bg = cs[r() * cs.length | 0], lt = lum(bg) > .35, fg = lt ? (r() < .6 ? '#141414' : '#a01215') : (r() < .62 ? '#ffffff' : r() < .5 ? '#ffe37a' : '#ffd0b0'), B1 = hex(bg), F1 = hex(fg), st = proj ? 0 : r() < .42 ? 1 : 0; // 1 = 채널레터(글자만 발광)
    I.push(X, y, Z, proj ? Math.atan2(ux, uz) : Math.atan2(e.N[0], e.N[2]), sw, sh, th, r(), cell(txt, proj), st, r() < .25 ? 1 : 0, proj ? 1 : 0, ...B1, 0, ...F1, 0); if (y - w.base < 9) addLight(X + e.N[0] * 1.6, Z + e.N[2] * 1.6, 9, st ? F1.map(v => v * .5) : B1.map((v, i) => v * .7 + F1[i] * .3), proj ? .35 : .55); signCount++; };
  const groups = new Map(); for (const q of D.shops) { if (!groups.has(q[0])) groups.set(q[0], []); groups.get(q[0]).push(q); }
  for (const id of zone.sb || []) for (const [k, x, y, sw, sh, bg, fg, t] of zoneSigns(id)) { const w = (byB.get(id) || []).find(w => w.e.k === k); if (!w || !t) continue; const e = w.e, l = e.L, f = zone.flip(id) ? x + sw / 2 : l - x - sw / 2, X = e.x + (e.X - e.x) / l * f + e.N[0] * .1, Z = e.z + (e.Z - e.z) / l * f + e.N[2] * .1, y0 = Math.min(H(e.x + e.N[0], e.z + e.N[2]), H(e.X + e.N[0], e.Z + e.N[2])), B1 = hex(bg), F1 = hex(fg); I.push(X, y0 + y + sh / 2, Z, Math.atan2(e.N[0], e.N[2]), sw, sh, .14, r(), cell(t.replace(/\//g, ' '), false), 0, 0, 0, ...B1, 0, ...F1, 0); signCount++; if (y < 6) addLight(X + e.N[0] * 1.5, Z + e.N[2] * 1.5, 9, B1.map((v, i) => v * .38 + F1[i] * .2 + [.40, .33, .24][i]), y < 4.5 ? .95 : .5); }
  for (const [k, L] of groups) { if (zone.sb && zone.sb.has(k)) continue; const W = (byB.get(k) || []).filter(w => w.open).sort((a, b) => b.score - a.score).slice(0, 3); if (!W.length) continue; const b = D.bld[k], fl = b[6], han = b[0] === 4, fh = (b[1]) / fl;
    // 층 정보가 없는 업소: 음식·소매는 1층 우선, 나머지는 비어 있는 층
    const cap = Math.max(1, Math.floor(W[0].e.L / 3)) + (W[1] && W[1].rd < 9 ? Math.floor(W[1].e.L / 3) : 0), F = Array.from({ length: fl + 2 }, () => []); for (const q of L) if (q[1]) F[q[1] < 0 ? 0 : Math.min(q[1], fl)].push(q);
    for (const q of L) if (!q[1]) { let f = 1; if (F[1].length >= cap || !['food', 'cafe', 'shop', 'bar'].includes(q[3])) { let m = 1e9; for (let i = fl > 1 ? 2 : 1; i <= fl; i++) if (F[i].length < m) { m = F[i].length; f = i; } } F[f].push(q); }
    F.forEach((A, f) => { let wi = 0, sl = 0; const lim = f === 1 ? 3 : 2.6; let w = W[0], n = Math.min(A.length, Math.max(1, Math.floor(w.e.L / lim))); if (!f || f > fl) n = Math.min(n, 1);
      if (w.e.ph) { for (const q of A) q.done = 1; return; } for (const q of A) { if (sl >= n) { wi++; w = W[wi]; if (!w || w.rd > 10 || !f) break; sl = 0; n = Math.max(1, Math.floor(w.e.L / lim)); } const sw = Math.min(han ? 2.2 : f === 1 ? 4.4 : 3.4, w.e.L / n * .9), y = !f ? w.base + 1.25 : w.base + f * fh - (f === 1 ? .32 : .42); put(w, (sl + .5) / n * w.e.L, Math.max(w.base + 1, y), sw * (f ? 1 : .5), sw * .188 * (f ? 1 : .5), .14, q[2], q[3]); sl++; q.done = 1; poiSigns++; } });
    if (han || fl < 2) continue; let y = [0, 0]; // 돌출간판: 실제 입주 업소만
    for (const q of L) { const n = q[2].replace(/\s.*$/, ''); if (n.length > 7 || r() < .35) continue; const w = W[0], c = y[0] <= y[1] ? 0 : 1, y0 = w.base + fh + 1.45 + y[c] * 2.3; if (y0 + 1.1 > w.base + b[1]) break; put(w, c ? w.e.L - .35 : .35, y0, .62, 2.15, .2, n, q[3], true); y[c]++; } }
  // 텍스처 배열
  const N = Math.ceil(draws.length / PER), cv = document.createElement('canvas'); cv.width = cv.height = 4096; const x = cv.getContext('2d', { willReadFrequently: true }), data = new Uint8Array(4096 * 4096 * N); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let l = 0; l < N; l++) { x.fillStyle = '#000'; x.fillRect(0, 0, 4096, 4096); x.fillStyle = '#fff';
    for (let i = l * PER; i < Math.min(draws.length, (l + 1) * PER); i++) { const [t, v, ft] = draws[i], X = (i % NC) * CW + CW / 2, Y = ((i % PER) / NC | 0) * CHH + CHH / 2; x.save(); x.beginPath(); x.rect(X - CW / 2 + 2, Y - 30, CW - 4, 60); x.clip();
      if (v) { const c = [...t], st = Math.min(58, (CW - 30) / c.length); x.translate(X, Y); x.rotate(-Math.PI / 2); x.font = `900 ${Math.min(50, st * .96)}px ${ft}`; c.forEach((q, j) => x.fillText(q, 0, (j - (c.length - 1) / 2) * st)); }
      else { let s = 47; x.font = `900 ${s}px ${ft}`; const w = x.measureText(t).width; if (w > CW - 26) { const k = (CW - 26) / w; x.translate(X, Y + 2); x.scale(k, Math.min(1, k * 1.25)); x.fillText(t, 0, 0); } else x.fillText(t, X, Y + 2); } x.restore(); }
    const im = x.getImageData(0, 0, 4096, 4096).data, of = l * 16777216; for (let i = 0; i < 16777216; i++) data[of + i] = im[i * 4]; }
  const tx = new T.DataArrayTexture(data, 4096, 4096, N); tx.format = T.RedFormat; tx.minFilter = T.LinearMipmapLinearFilter; tx.magFilter = T.LinearFilter; tx.generateMipmaps = true; tx.anisotropy = 8; tx.needsUpdate = true; tx.onUpdate = () => { tx.image.data = null; tx.onUpdate = null; };
  const g = new T.InstancedBufferGeometry(), bx = new T.BoxGeometry(1, 1, 1); g.index = bx.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, bx.getAttribute(k));
  const bf = new T.InstancedInterleavedBuffer(new Float32Array(I), 20);['iA', 'iB', 'iU', 'iC', 'iG'].forEach((k, i) => g.setAttribute(k, new T.InterleavedBufferAttribute(bf, 4, i * 4))); g.instanceCount = I.length / 20;
  const m = mat(/* glsl */`attribute vec4 iA,iB,iU,iC,iG;varying vec2 vT,vQ;varying vec3 vN,vB,vG;varying float vF,vS;flat varying vec3 vK;
void main(){vec3 p=position*iB.xyz;float c=cos(iA.w),s=sin(iA.w);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz;vN=vec3(c*normal.x+s*normal.z,normal.y,-s*normal.x+c*normal.z);vW=p;vF=abs(normal.z);vS=iB.w;vQ=uv;vB=iC.rgb;vG=iG.rgb;
 float i=mod(iU.x,${PER}.);vec2 o=vec2(mod(i,${NC}.)*${CW}.,floor(i/${NC}.)*${CHH}.);vec2 q=iU.w>.5?vec2(1.-uv.y,1.-uv.x):vec2(uv.x,1.-uv.y);q=q*.98+.01;vT=(o+q*vec2(${CW}.,${CHH}.))/4096.;vK=vec3(floor(iU.x/${PER}.),iU.y,iU.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, /* glsl */`
precision highp sampler2DArray;varying vec2 vT,vQ;varying vec3 vN,vB,vG;varying float vF,vS;flat varying vec3 vK;uniform sampler2DArray uT;void main(){float k=vF>.5?smoothstep(.28,.62,texture(uT,vec3(vT,vK.x)).r):0.;vec3 bg=vF>.5?vB:vec3(.08);if(vK.y>.5)bg*=.45;if(vK.z>.5&&vF>.5&&vK.y<.5&&abs(vQ.y-.5)>.44)bg=vG*.8;
 vec3 t=mix(bg,vG,k);vec3 c=t*(amb(vN)+loc(vW,vN,3.)*.6);float on=step(vS,.95);if(vS>.93&&vS<.95)on*=step(.12,ns(vec2(uTime*7.,vS*900.)));
 c+=(vK.y>.5?vG*k*1.35:t)*vF*on*mix(.36,1.05,uNight);
 c=mix(c,vec3(.6,.64,.72)*(amb(vN)+loc(vW,vN,3.)),smoothstep(.5,.9,vN.y)*.9);c=fog(c,vW,cameraPosition);WIREOUT(.35)gl_FragColor=vec4(c,1.);}`, { uniforms: { uT: { value: tx } } });
  const ms = reg(new T.Mesh(g, m)); ms.frustumCulled = false; ms.layers.enable(1); scene.add(ms); buildSigns.layers = N; return near;
}
// ---- 담장·한양도성 ----
export function buildWalls(scene) {
  const g = new G(); for (const [city, h, p] of D.walls) { const w = city ? 1.6 : .3, c = city ? [.33, .30, .26] : [.30, .28, .26]; let s = 0;
    for (let i = 2; i < p.length; i += 2) { const L = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]), n = Math.max(1, Math.ceil(L / 4)); for (let k = 0; k < n; k++) { const f = k / n, e = (k + 1) / n, x = p[i - 2] + (p[i] - p[i - 2]) * f, z = p[i - 1] + (p[i + 1] - p[i - 1]) * f, X = p[i - 2] + (p[i] - p[i - 2]) * e, Z = p[i - 1] + (p[i + 1] - p[i - 1]) * e; if (x < M.x0 || x > M.x1 || z < M.z0 || z > M.z1) continue; if (city && H.patch && x < -389.2 && x > -597 && z < -236.9 && z > -275) continue; /* campus16.js */ const l = Math.hypot(X - x, Z - z) || 1, nx = -(Z - z) / l * w / 2, nz = (X - x) / l * w / 2, y = H(x, z), Y = H(X, Z), t = city ? h + (k & 1 ? .5 : 0) : h;
      const a = [x + nx, y - 1, z + nz], b = [X + nx, Y - 1, Z + nz], d = [X - nx, Y - 1, Z - nz], q = [x - nx, y - 1, z - nz], up = (v, u) => [v[0], v[1] + 1 + u, v[2]]; g.quad(a, b, up(b, t), up(a, t), c); g.quad(d, q, up(q, t), up(d, t), c); g.quad(up(a, t), up(b, t), up(d, t), up(q, t), c); if (city) g.quad(b, d, up(d, t), up(b, t), c).quad(q, a, up(a, t), up(q, t), c);
      if (city && (s++ % 3) === 0) { addLight(x + nx * 2.5, z + nz * 2.5, 10, [1, .62, .28], .9); addLight(x - nx * 2.5, z - nz * 2.5, 10, [1, .62, .28], .9); } } } }
  const m = mat(`attribute vec4 aCol;varying vec4 vC;varying vec3 vN;void main(){vC=aCol;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, /* glsl */`varying vec4 vC;varying vec3 vN;void main(){vec3 n=normalize(vN);float u=abs(n.x)>abs(n.z)?vW.z:vW.x;vec2 b=vec2(u*1.1,vW.y*1.9);b.x+=step(1.,mod(b.y,2.))*.5;vec2 e=abs(fract(b)-.5);vec3 a=vC.rgb*(.55+.45*smoothstep(.5,.42,max(e.x,e.y)))*(.7+.5*h21(floor(b)));a=mix(a,vec3(.64,.68,.76),smoothstep(.4,.8,n.y)*.9);vec3 c=a*(amb(n)*1.25+loc(vW,n,1.5)*1.6);c=fog(c,vW,cameraPosition);WIREOUT(step(.7,fract(vW.y*1.5))*.6)gl_FragColor=vec4(c,1.);}`, { side: T.DoubleSide });
  const o = reg(new T.Mesh(g.geo(), m)); o.layers.enable(1); o.userData.solid = 1; scene.add(o);
}
