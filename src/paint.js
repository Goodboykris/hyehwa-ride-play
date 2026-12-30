// 도로 보정(data/roadfix.json): 거리뷰 바닥에서 잰 중심·폭, 보도, 노면표시(지형에 붙인 얇은 면)
import * as T from 'three';
import { mat, reg, U } from './core.js';
import { GAR_GLSL } from './garhole.js';
export const fix = { on: false, pads: [], paint: [], trees: [], hedge: [], wall: [] };
// 승강장·분리 난간·궁궐 담 옆에는 가로수와 가로등을 세우지 않는다
export function noProp(x, z) { if (!fix.on) return false; for (const p of fix.bare || []) for (let i = 2; i < p.length; i += 2) { const a = p[i - 2], b = p[i - 1], dx = p[i] - a, dz = p[i + 1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - a - dx * t, z - b - dz * t) < 3) return true; } return false; }
export const noLamp = (x, z) => fix.on && (fix.nolamp || []).some(p => { for (let i = 2; i < p.length; i += 2) if (Math.hypot((p[i] + p[i - 2]) / 2 - x, (p[i + 1] + p[i - 1]) / 2 - z) < 9) return true; return false; });
export async function loadFix(D) {
  if (!new URLSearchParams(location.search).has('dm')) return; try { const r = await fetch('data/roadfix.json'); if (!r.ok) return; Object.assign(fix, await r.json()); } catch { return; }
  fix.on = true; const np = new Set(fix.np), out = [];
  D.roads.forEach((r, i) => { const w = fix.w[i] || r.w; if (fix.lanes?.[i]) r.l = fix.lanes[i]; if (fix.rep[i]) { for (const s of fix.rep[i]) out.push({ ...r, ...s, np: np.has(i) }); return; } const p = r.p.slice(); r.nd.forEach((n, k) => { const q = fix.mv[n]; if (q) { p[k * 2] = q[0]; p[k * 2 + 1] = q[1]; } }); out.push({ ...r, w, p, np: np.has(i) }); });
  for (const k in fix.bfix || {}) D.bld[k][5] = fix.bfix[k];
  D.roads = out; D.cross = D.cross.filter(c => !fix.xw.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < 13)).concat(fix.xw); for (const t of fix.trees) D.trees.push(t); if (fix.degreen) D.green = D.green.filter(([, p]) => !fix.degreen.some(([x, z]) => { let r = false; for (let i = 0, n = p.length, j = n - 2; i < n; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; })); for (const g of fix.green || []) D.green.push(g);
}
// 다각형을 지형 격자(2m 삼각형)로 잘라 땅에 딱 붙인다
function drape(R, pt, tri) {
  const S0 = pt.s, n = R.length; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of R) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const ins = (x, z) => { let r = false; for (let i = 0, j = n - 1; i < n; j = i++) if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) r = !r; return r; };
  const cut = (q, a, b) => { const o = [], d = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); for (let i = 0; i < q.length; i++) { const A = q[i], B = q[(i + 1) % q.length], u = d(A), v = d(B); if (u >= 0) o.push(A); if (u > 0 && v < 0 || u < 0 && v > 0) { const t = u / (u - v); o.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } } return o; };
  for (let j = Math.floor((z0 - pt.z0) / S0); j <= (z1 - pt.z0) / S0; j++) for (let i = Math.floor((x0 - pt.x0) / S0); i <= (x1 - pt.x0) / S0; i++) { const X = pt.x0 + i * S0, Z = pt.z0 + j * S0; if (pt.fi && pt.fi[j * pt.w + i]) { for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) cell(X + u * S0 / 4, Z + v * S0 / 4, S0 / 4); } else cell(X, Z, S0); }
  function cell(a, c, S) { const b = a + S, d = c + S; let hit = false; if (b < x0 || a > x1 || d < z0 || c > z1) return;
    for (let k = 0; k < n && !hit; k++) { const A = R[k], B = R[(k + 1) % n]; if (Math.max(A[0], B[0]) < a || Math.min(A[0], B[0]) > b || Math.max(A[1], B[1]) < c || Math.min(A[1], B[1]) > d) continue; const f = (x, z) => (B[0] - A[0]) * (z - A[1]) - (B[1] - A[1]) * (x - A[0]), q = [f(a, c), f(b, c), f(a, d), f(b, d)]; hit = Math.min(...q) <= 0 && Math.max(...q) >= 0; }
    if (!hit) { if (ins(a + S / 2, c + S / 2)) { tri([a, c], [b, c], [a, d]); tri([b, c], [b, d], [a, d]); } return; }
    for (const T_ of [[[a, c], [b, c], [a, d]], [[b, c], [b, d], [a, d]]]) { let q = R; for (let k = 0; k < 3 && q.length > 2; k++) q = cut(q, T_[k], T_[(k + 1) % 3]); if (q.length < 3) continue; const v = q.map(p => new T.Vector2(p[0], p[1])); for (const [A, B, C] of T.ShapeUtils.triangulateShape(v, [])) tri(q[A], q[B], q[C]); } }
}
export function buildPaint(scene, H, refl) {
  if (!fix.on) return; const P = [], C = [], I = [], UV = [], col = [[.62, .62, .60], [.60, .36, .035], [.27, .062, .05], [.05, .20, .42], [.30, .115, .085], [.36, .355, .34], [.50, .42, .31], [.215, .135, .118], [.43, .42, .395], [.105, .115, .048]];
  // 캠퍼스 바닥 도면(tools/streetview/skku.py): [종류, 외곽선, 색, 무늬 각도]. 0 흰 선 1 노란 선 2 붉은 도로 10 금잔디 11 보도블록 12 투수 포장 13 돌판 14 물고기뼈 블록 15 아스팔트 16 타일 17 콘크리트 18 칠한 바닥
  const sheet = f => { if (H.patch) for (const [t, p, c0, ang = 0] of fix.sheet || []) { if (!f(t)) continue; const R = []; for (let i = 0; i < p.length; i += 2) R.push([p[i], p[i + 1]]); const c = c0 || col[t] || [.062, .064, .068], y = t < 2 || t === 18 ? .022 : t === 2 ? .014 : .009, ca = Math.cos(ang), sa = Math.sin(ang), K = new Map(), V = q => { const k = q[0].toFixed(3) + ',' + q[1].toFixed(3); let i = K.get(k); if (i === undefined) { i = P.length / 3; K.set(k, i); P.push(q[0], H(q[0], q[1]) + y, q[1]); C.push(...c, t); const u = q[0] - R[0][0], v = q[1] - R[0][1]; UV.push(u * ca + v * sa, v * ca - u * sa); } return i; }; drape(R, H.patch, (a, b, d) => I.push(V(a), V(d), V(b))); } };
  sheet(t => t > 8 && t < 18 || t > 18);
  for (const q of fix.paint.slice().sort((a, b) => (b[0] >= 4) - (a[0] >= 4))) { const c = col[q[0]], A = [q[1], q[2]], B = [q[3], q[4]], E = [q[5], q[6]], F = [q[7], q[8]], n = Math.max(1, Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1]) / 1.5)), m = Math.max(1, Math.ceil(Math.hypot(A[0] - F[0], A[1] - F[1]) / 1.5)), k = P.length / 3, y = q[0] >= 4 ? .006 : q[0] === 2 ? .012 : .022;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, v = j / m, x = (A[0] * (1 - u) + B[0] * u) * (1 - v) + (F[0] * (1 - u) + E[0] * u) * v, z = (A[1] * (1 - u) + B[1] * u) * (1 - v) + (F[1] * (1 - u) + E[1] * u) * v; P.push(x, H(x, z) + y, z); C.push(...c, q[0]); UV.push(x, z); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = k + i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } }
  sheet(t => t === 2 || t === 18); sheet(t => t < 2);
  const g = new T.BufferGeometry(); g.setAttribute('aU', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(C, 4)); g.setIndex(I);
  const m = mat(`attribute vec4 aC;attribute vec2 aU;varying vec4 vC;varying vec2 vU;void main(){vC=aC;vU=aU;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, `varying vec4 vC;varying vec2 vU;uniform sampler2D uRefl;uniform mat4 uReflM;uniform float uReflA;uniform vec4 uPl;
 // 블록: x 줄눈 어둡기, y 블록마다 다른 값
 vec2 pv(vec2 q,vec2 s,float g,float nr){q/=s;float r=floor(q.y);q.x+=mod(r,2.)*.5;vec2 f=fract(q);float e=min(min(f.x,1.-f.x)*s.x,min(f.y,1.-f.y)*s.y);return vec2(mix(.93,.42+.58*smoothstep(g*.3,g,e),nr),mix(.5,h21(vec2(floor(q.x),r)),nr));}
 vec2 hb(vec2 p,float s,float nr){vec2 q=mat2(.7071,.7071,-.7071,.7071)*p/s,i=floor(q),f=fract(q),id=i;float t=mod(i.x+i.y,4.);vec4 e=vec4(f.x,1.-f.x,f.y,1.-f.y);if(t<.5)e.y=1.;else if(t<1.5){e.x=1.;id.x-=1.;}else if(t<2.5)e.w=1.;else{e.z=1.;id.y-=1.;}return vec2(mix(.9,.5+.5*smoothstep(.04,.13,min(min(e.x,e.y),min(e.z,e.w))),nr),mix(.5,h21(id),nr));}
 void main(){vec2 p=vW.xz;float n1=fbm(p*.35),n2=ns(p*7.);float wear=smoothstep(.18,.5,ns(p*2.3)*.6+n2*.5),sn=smoothstep(.55,.8,fbm(p*.9+3.));if(vC.a>3.5)sn=smoothstep(.52,.72,n1+.06)*1.7;
 ${GAR_GLSL}vec3 n=vec3(0.,1.,0.),v=normalize(vW-cameraPosition);vec3 a=vC.rgb*(.75+.35*n2);float jh=0.;float gd=step(4.5,vC.a),br=step(3.5,vC.a)-gd;if(br>.5&&p.x>316.5&&p.x<343.&&p.y>109.6&&p.y<130.6&&p.x-316.6-.036*(p.y-118.)*(p.y-118.)>0.)discard;if(br>.5){float dist=distance(vW,cameraPosition),nr=1.-smoothstep(18.,60.,dist);vec2 q2=mat2(.383,.924,-.924,.383)*p/vec2(.105,.105);vec2 i=floor(q2),f=fract(q2);float t=mod(i.x+i.y,4.);vec4 e=vec4(f.x,1.-f.x,f.y,1.-f.y);vec2 id=i;if(t<.5)e.y=1.;else if(t<1.5){e.x=1.;id.x-=1.;}else if(t<2.5)e.w=1.;else{e.z=1.;id.y-=1.;}float j=mix(.9,.55+.45*smoothstep(.04,.13,min(min(e.x,e.y),min(e.z,e.w))),nr);a=mix(vec3(.36,.145,.108),vec3(.25,.092,.075),mix(.5,h21(id),nr))*j*(.75+.4*n1);jh=j;}if(gd>.5){float dist=distance(vW,cameraPosition),nr=1.-smoothstep(22.,75.,dist),id=floor(vC.a+.5);a=vC.rgb;sn=smoothstep(.56,.76,n1+.03)*(id>8.5?1.7:id<5.5?.55:id<6.5?.8:.9);
  if(id>9.5){vec2 b;sn=smoothstep(.62,.80,n1+.02)*.75;
   if(id<10.5){float g1=fbm(p*.21+2.),g2=ns(p*vec2(1.9,2.7)),g3=ns(p*15.),g4=ns(vec2(p.x*53.+p.y*11.,p.y*59.-p.x*13.)),nn=1.-smoothstep(9.,40.,dist);a*=.66+.40*g1+.18*g2;a=mix(a,a*vec3(.74,.70,.62),smoothstep(.50,.74,g1*.55+g2*.45)*.75);a=mix(a,vec3(.36,.33,.12),smoothstep(.66,.86,fbm(p*.33+31.))*.30);a*=mix(1.,.55+.62*g3+.28*g4,nr*.55+nn*.35);sn=smoothstep(.71,.86,n1+.02)*.55*smoothstep(.35,.7,g3+.25);}
   else if(id<11.5){b=pv(vU,vec2(.21,.105),.007,nr);a*=b.x*(.84+.32*b.y)*(.88+.22*n1);}
   else if(id<12.5){a*=.74+.22*n1+.34*ns(p*31.)*nr+.10;}
   else if(id<13.5){b=pv(vU,vec2(.80,.40),.012,nr);a*=b.x*(.90+.17*b.y)*(.86+.22*n1);sn*=.8;}
   else if(id<14.5){b=hb(vU,.118,nr);a*=b.x*(.80+.40*b.y)*(.82+.32*n1);}
   else if(id<15.5){a*=(.75+.5*n2)*(.8+.4*n1);sn*=1.2;}
   else if(id<16.5){vec2 f=abs(fract(vU/.2)-.5);a*=mix(1.,.62+.38*smoothstep(.5,.46,max(f.x,f.y)),nr)*(.84+.3*h21(floor(vU/.2)))*(.85+.25*n1);}
   else if(id<17.5){vec2 f=abs(fract(vU/2.4)-.5)*2.4;a*=mix(1.,.6+.4*smoothstep(1.2,1.18,max(f.x,f.y)),nr)*(.80+.24*n1+.10*n2);}
   else if(id>19.5){a*=.84+.18*n1+.08*n2;sn=smoothstep(.70,.86,n1+.02)*.35;}
   else if(id>18.5){float st=step(.5,fract(vU.x/10.4));a*=(.86+.16*st)*mix(1.,.62+.72*ns(p*43.),nr)*(.88+.2*n1);sn=smoothstep(.70,.86,n1+.02)*.40;}
   else{a*=.80+.26*n1+.10*n2;a=mix(a,vec3(.075),smoothstep(.62,.80,ns(p*3.1)*.55+n2*.45)*.35);sn*=.8;}}
  else 
  if(id<5.5||id>7.5&&id<8.5){vec2 s=id<6.?vec2(1.,.5):vec2(.6,.6),q=mat2(.995,.0998,-.0998,.995)*p/s;float r=floor(q.y);q.x+=mod(r,2.)*.5;vec2 f=fract(q);float e=min(min(f.x,1.-f.x)*s.x,min(f.y,1.-f.y)*s.y);a*=mix(1.,.82+.32*h21(vec2(floor(q.x),r)),nr)*mix(1.,.5+.5*smoothstep(.006,.022,e),nr)*(.86+.26*n1);}
  else if(id<6.5)a*=.84+.22*n1+.12*n2;else if(id<7.5)a*=.78+.2*n1+.3*ns(p*23.);else a=mix(a,vec3(.17,.135,.07),smoothstep(.35,.7,ns(p*1.7)*.5+n2*.4))*(.7+.55*ns(p*19.));}
 a=mix(a,vec3(.60,.64,.73),min(sn*.5,.88));vec3 nb=n,gs=vec3(0.);
#ifdef FX
{float dist=distance(vW,cameraPosition),k=1.-smoothstep(20.,60.,dist),s_=min(sn*.5,.88),df;vec4 t=mix(dtex(p*.6667,4.),dtex(p*.5,5.),s_);nb=normalize(n+vec3(t.x,0.,t.y)*k);nb=normalize(mix(nb,hmap(nb,jh*.007+s_*.02),k*(1.-smoothstep(10.,24.,dist))));a*=mix(1.,.8+.36*t.a,vC.a>9.5?k*.5:k);gs=spk(p,v,dist)*smoothstep(.3,.8,s_)*(uSunC*1.6+lmap(vW).rgb*uNight*3.);gs+=gloss(n,nb,v,br>.5?mix(.55,.8,s_):.42,.04,0.,df);a*=mix(1.,df,.7);}
#endif
vec3 L=lmap(vW).rgb*(.12+.88*uNight);vec3 q=vW-uBeamP;float bd=length(q);q/=bd+.001;L+=vec3(1.,.93,.8)*uBeam*smoothstep(.70,.985,dot(q,uBeamD))*7./(bd*bd*.25+4.)*BSH(vW);
 vec3 c=a*(amb(nb)*1.25+L*1.55)+gs;float fr=.035+.965*pow(1.-clamp(dot(-v,n),0.,1.),5.);vec3 rc=sky(reflect(v,n));
#ifdef FX
 {float dry=clamp(sn*.8,0.,1.),pud=smoothstep(.55,.68,fbm(p*.30+11.))*(1.-dry)*(1.-step(3.5,vC.a)),off=dot(uPl.xyz,vW)+uPl.w,wt=vC.a>9.5?(vC.a<10.5||vC.a>18.5&&vC.a<19.5?0.:vC.a>19.5?.10:vC.a>14.5&&vC.a<15.5?.5:.22):vC.a>3.5?.42:.85;
 if(uReflA>0.){vec4 rp=uReflM*vec4(vW-uPl.xyz*off,1.);vec2 uv=rp.xy/rp.w+(nb.xz+(vec2(n2,ns(p*7.+31.))-.5)*.10)*mix(.10,.02,pud);float sp=mix(.03,.005,pud),lo=mix(1.6,.3,pud);uv.y+=(ign()-.5)*sp;
  vec3 t=textureLod(uRefl,uv,lo).rgb*.5+textureLod(uRefl,uv+vec2(0.,sp),lo).rgb*.25+textureLod(uRefl,uv-vec2(0.,sp),lo).rgb*.25;t/=1.+.55*max(t.r,max(t.g,t.b));rc=mix(rc,t,uReflA*smoothstep(2.2,.5,abs(off))*(1.-smoothstep(90.,170.,distance(vW,cameraPosition))));}
 c+=rc*mix(clamp(fr*.9+.025,0.,.35),clamp(fr*1.5+.05,0.,.65),pud)*(1.-dry)*wt;}
#else
 c+=rc*.05;
#endif
 c=fog(c,vW,cameraPosition);WIREOUT(.3)gl_FragColor=vec4(c,vC.a>3.5?.96:mix(.35,.93,wear));}`, { uniforms: refl, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: T.DoubleSide });
  const o = reg(new T.Mesh(g, m)); o.renderOrder = 1; scene.add(o); return m;
}
