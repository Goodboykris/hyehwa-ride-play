// 시각 효과: 1 절차적 노이즈 → 2 노멀 맵 → 3 거칠기 맵 (표면 지도 8종을 시작할 때 노이즈로 직접 만든다)
import * as T from 'three';
import { U, FX, LOW, PS2, GLSL, withDepth } from './core.js';
const N = PS2 ? 256 : LOW ? 256 : 512, fl = Math.floor, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const h2 = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const md = (a, p) => ((a % p) + p) % p;
function vn(x, y, px, py, s) { const i = fl(x), j = fl(y), f = x - i, g = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10), a = md(i, px), b = md(i + 1, px), c = md(j, py), d = md(j + 1, py); return (h2(a, c, s) * (1 - u) + h2(b, c, s) * u) * (1 - v) + (h2(a, d, s) * (1 - u) + h2(b, d, s) * u) * v; }
// 이어 붙는 다중 옥타브 노이즈: x,y는 0..1
const fb = (x, y, px, py, o, s) => { let r = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { r += a * vn(x * px, y * py, px, py, s + i); t += a; a *= .5; px *= 2; py *= 2; } return r / t; };
function wor(x, y, p, s) { x *= p; y *= p; const i = fl(x), j = fl(y); let a = 9, b = 9, id = 0; for (let m = -1; m < 2; m++) for (let n = -1; n < 2; n++) { const u = md(i + m, p), v = md(j + n, p), d = Math.hypot(i + m + h2(u, v, s) - x, j + n + h2(u, v, s + 1) - y); if (d < a) { b = a; a = d; id = h2(u, v, s + 2); } else if (d < b) b = d; } return [a, b, id]; }
const joint = (f, w, r) => sm(w, w + r, Math.min(f, 1 - f));
// [가로 m, 세로 m, (x,y)→[높이 m, 거칠기]]
const LAY = [
  [2, 2, (x, y) => { const w = fb(x, y, 4, 4, 3, 21) * .22, g = fb(x, y, 60, 60, 3, 11), t = fb(x + w, y + w * .6, 4, 11, 5, 25), [c, , id] = wor(x, y, 46, 31), p = id > .8 ? 1 - sm(.08, .26, c) : 0; return [g * .0022 + t * .008 - p * .0011, .78 + .14 * g + .10 * t]; }], // 0 미장
  [4 / 4.6, 8 / 13, (x, y) => { const j = fl(y * 8), X = x * 4 + (j & 1) * .5, i = md(fl(X), 4), m = Math.min(joint(X - fl(X), .02, .035), joint(y * 8 - j, .055, .10)), q = h2(i, j, 5), g = fb(x, y, 40, 28, 4, 41); return [m * (.0075 + q * .002) + ((X - fl(X)) - .5) * (q - .5) * .004 * m + g * .0028, m > .5 ? .66 + .22 * g + .08 * q : .96]; }], // 1 벽돌
  [2.3, 1.24, (x, y) => { const i = fl(x * 2), j = fl(y * 2), m = Math.min(joint(x * 2 - i, .004, .006), joint(y * 2 - j, .008, .010)), q = h2(i, j, 7), g = fb(x, y, 120, 64, 2, 51); return [m * .005 + g * .0007 + ((x * 2 - i) - .5) * (q - .5) * .004, m > .5 ? .30 + .16 * q + .12 * g : .95]; }], // 2 석재
  [1, 1, (x, y) => { const s = fb(x, y, 90, 5, 3, 61), d = fb(x, y, 3, 3, 3, 71); return [s * .0006 + d * .006, .34 + .22 * s + .14 * d]; }], // 3 금속
  [1.5, 1.5, (x, y) => { const [a, b, id] = wor(x, y, 90, 81), c = wor(x + .013, y + .37, 38, 91), g = fb(x, y, 6, 6, 4, 95); return [sm(0, .5, b - a) * .003 * (.5 + id) + (1 - sm(.1, .5, c[0])) * .002 * c[2] + g * .006, .62 + .28 * id + .08 * g]; }], // 4 아스팔트
  [2, 2, (x, y) => { const g = fb(x, y, 5, 5, 6, 101), k = fb(x, y, 120, 120, 2, 111), r = 1 - Math.abs(fb(x, y, 9, 9, 3, 121) * 2 - 1); const w = fb(x + g * .08, y, 4, 13, 4, 125); return [g * .075 + r * .010 + w * .016 + k * .0035, .50 + .35 * k]; }], // 5 눈
  [3, 3, (x, y) => { const g = fb(x, y, 60, 60, 3, 131), w = fb(x, y, 4, 4, 5, 141), c = Math.abs(fb(x, y, 5, 5, 5, 151) - .5), k = 1 - sm(.0, .008, c) * 1; return [g * .003 + w * .006 - k * .004 * sm(.5, .6, w), .74 + .2 * g]; }], // 6 콘크리트 바닥
  [1, 1.4, (x, y) => { const w = fb(x, y, 4, 3, 3, 161) * .12, r = Math.abs(fb(x + w, y, 14, 3, 4, 171) * 2 - 1); return [sm(0, .35, r) * .012 + fb(x, y, 50, 30, 2, 181) * .003, .88]; }], // 7 나무껍질
  ...(PS2 ? [[8, 8, (x, y) => { const g = h2(fl(x * N), fl(y * N), 191), h = h2(fl(x * N / 2), fl(y * N / 2), 192), b = fb(x, y, 24, 24, 3, 193), s = fb(x, y, 6, 6, 4, 194), k = sm(.62, .74, fb(x + b * .05, y, 11, 11, 3, 195)); return [.5 + (g - .5) * .34 + (h - .5) * .26 + (b - .5) * .75 + (s - .5) * .80 - k * .22, .9]; }]] : []), // 8 사진을 줄여 붙인 듯한 얼룩: 알갱이 + 때
];
export function buildDetail(R) {
  if (!FX) return; const d = new Uint8Array(N * N * 4 * LAY.length), H = new Float32Array(N * N), Q = new Float32Array(N * N);
  LAY.forEach(([w, h, f], l) => { let lo = 9, hi = -9; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [a, r] = f((i + .5) / N, (j + .5) / N), k = j * N + i; H[k] = a; Q[k] = r; if (a < lo) lo = a; if (a > hi) hi = a; }
    const sx = N / w / 2, sy = N / h / 2, at = (i, j) => H[(j & N - 1) * N + (i & N - 1)]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let x = (at(i - 1, j) - at(i + 1, j)) * sx, y = (at(i, j - 1) - at(i, j + 1)) * sy; const L = 1 / Math.hypot(x, y, 1), o = ((l * N + j) * N + i) * 4; d[o] = 127.5 + 127.5 * x * L; d[o + 1] = 127.5 + 127.5 * y * L; d[o + 2] = 255 * Math.min(1, Q[j * N + i]); d[o + 3] = 255 * (at(i, j) - lo) / (hi - lo || 1); } });
  const t = new T.DataArrayTexture(d, N, N, LAY.length); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = PS2 ? 4 : 8; t.needsUpdate = true; U.uDT.value = t;
}

let lo = null; const lv = new T.Vector3(1e9, 0, 0), vis = m => m.visible && m.material.userData.dep && !m.userData.mv && !(m.userData.cut < 40);
function lowShadow(R, scene, cam, over) {
  const N = 1024; if (!lo) { lo = { a: dt(N), b: dt(N), q: null, i: 0, t: 0, m: new T.Matrix4() }; sr = lo.a; br = dt(4); U.uBM.value = br.depthTexture; }
  if (!lo.q) { cam.getWorldDirection(f3); f3.y = 0; f3.normalize(); v.copy(cam.position).addScaledVector(f3, 30); v.y -= Math.min(over, 40); if (v.distanceTo(lv) < 6 && ++lo.t < 240) return; lo.first = lv.x > 1e8; lv.copy(v); lo.t = 0; const q = 140 / N * 4; v.x = Math.round(v.x / q) * q; v.y = Math.round(v.y / q) * q; v.z = Math.round(v.z / q) * q;
    sc.position.copy(v).addScaledVector(U.uSunD.value, 150); sc.lookAt(v); sc.updateMatrixWorld(); lo.m.copy(BI).multiply(sc.projectionMatrix).multiply(sc.matrixWorldInverse); sc.layers.enableAll(); const L = []; let tot = 0;
    for (const m of scene.children) { const g = m.geometry; if (!g || !m.isMesh || !vis(m)) continue; const s = g.boundingSphere, ins = g.isInstancedBufferGeometry; if (!ins && m.frustumCulled && s && s.center.distanceTo(v) - s.radius > 62) continue; const n = (g.index ? g.index.count : g.attributes.position.count) * (ins ? g.instanceCount : 1); L.push([m, n]); tot += n; } lo.q = [[], [], []]; let c = 0; for (const [m, n] of L) { lo.q[Math.min(2, c * 3 / (tot || 1) | 0)].push(m); c += n; } lo.i = 0; }
  do { const L = lo.q[lo.i].filter(m => m.parent) /* 나눠 그리는 사이에 지워진 구역은 뺀다 */, o = L.map(m => m.material), k = scene.children; L.forEach(m => { m.material = m.material.userData.dep || m.material; }); const sm = U.uSM.value; U.uSM.value = null; scene.children = L; R.setRenderTarget(lo.b); if (!lo.i) { R.setClearColor(0xffffff, 1); R.clear(); } R.render(scene, sc); scene.children = k; L.forEach((m, i) => { m.material = o[i]; }); U.uSM.value = sm; } while (++lo.i < 3 && lo.first);
  if (lo.i > 2) { [lo.a, lo.b] = [lo.b, lo.a]; sr = lo.a; U.uSM.value = lo.a.depthTexture; U.uSMm.value.copy(lo.m); lo.q = null; }
}

// 4 부드러운 그림자: 해·달빛(직교 2048) + 자전거 전조등(원근 1024)
const dt = n => { const t = new T.WebGLRenderTarget(n, n, { depthTexture: new T.DepthTexture(n, n, T.UnsignedIntType), minFilter: T.NearestFilter, magFilter: T.NearestFilter }); return t; };
let sr, br, tick = 0; const sc = new T.OrthographicCamera(-70, 70, 70, -70, 1, 300), bc = new T.PerspectiveCamera(76, 1, .7, 48), v = new T.Vector3(), f3 = new T.Vector3(), BI = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
export function shadows(R, scene, cam, over, on, hide) {
  if (!FX) return; const k = U.uNight.value, e = k * k * (3 - 2 * k); U.uSunD.value.set(-.82 + .30 * e, .50 + .55 * e, .57 - .1 * e).normalize(); U.uSunC.value.set(.80 * (1 - e) + .040 * e, .36 * (1 - e) + .048 * e, .19 * (1 - e) + .075 * e);
  if (U.uShOff) on = false; const A = U.uShA.value = on ? Math.max(0, Math.min(1, (75 - over) / 25)) : 0; U.uBmA.value = on && U.uBeam.value > .05 && over < 40 ? 1 : 0; if (!A) return; if (LOW) { U.uBmA.value = 0; return lowShadow(R, scene, cam, over); } const RS = LOW ? 1024 : 2048;
  if (!sr) { sr = dt(RS); br = dt(LOW ? 4 : 1024); }
  cam.getWorldDirection(f3); f3.y = 0; f3.normalize(); v.copy(cam.position).addScaledVector(f3, 38); v.y -= Math.min(over, 40); const q = 140 / RS * 4; v.x = Math.round(v.x / q) * q; v.y = Math.round(v.y / q) * q; v.z = Math.round(v.z / q) * q;
  sc.position.copy(v).addScaledVector(U.uSunD.value, 150); sc.lookAt(v); sc.updateMatrixWorld(); U.uSMm.value.copy(BI).multiply(sc.projectionMatrix).multiply(sc.matrixWorldInverse); sc.layers.set(2);
  bc.position.copy(U.uBeamP.value); bc.lookAt(v.copy(U.uBeamP.value).add(U.uBeamD.value)); bc.updateMatrixWorld(); U.uBMm.value.copy(BI).multiply(bc.projectionMatrix).multiply(bc.matrixWorldInverse); bc.layers.set(2);
  const h = hide.map(o => o.visible); U.uSM.value = U.uBM.value = null; R.setClearColor(0xffffff, 1); v.copy(sc.position).addScaledVector(U.uSunD.value, -150);
  withDepth(() => { R.setRenderTarget(sr); R.clear(); R.render(scene, sc); hide.forEach(o => { o.visible = false; }); if (U.uBmA.value) { R.setRenderTarget(br); R.clear(); R.render(scene, bc); } }, v, LOW ? 80 : 130); hide.forEach((o, i) => { o.visible = h[i]; });
  U.uSM.value = sr.depthTexture; U.uBM.value = br.depthTexture;
}

// 6 입체 안개(가로등·간판 빛과 그림자를 따라 적분) / 7 발광 블룸 / 8 ACES 필름 톤(Hill의 RRT+ODT 근사)
const fv = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', pm = (fs, u, o) => new T.ShaderMaterial({ uniforms: u, vertexShader: fv, fragmentShader: fs, depthTest: false, depthWrite: false, ...o });
const V = { tD: { value: null }, uIP: { value: new T.Matrix4() }, uIV: { value: new T.Matrix4() }, uGP: { value: new T.Vector4(0, 1, 0, 0) }, uAm: { value: 1 }, uEye: { value: new T.Vector3() } };
export const mFog = pm(GLSL + `#define ST ${LOW ? 8 : 16}
#define NA ${LOW ? 5 : 9}
varying vec2 v;uniform highp sampler2D tD,uSM;uniform mat4 uIP,uIV,uSMm;uniform vec4 uGP;uniform vec3 uSunD,uSunC,uEye;uniform float uAm,uShA;
vec3 vp(vec2 u){vec4 q=uIP*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.);return q.xyz/q.w;}
void main(){vec3 e=vp(v);float D=length(e),D0=D,ao=1.;vec3 nn=normalize(cross(dFdx(e),dFdy(e)));vec3 d=(uIV*vec4(e/D,0.)).xyz;D=min(D,95.);
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),T_=1.,pv=0.;vec3 S=vec3(0.);float cs=dot(d,uSunD),ph=.35+.9*pow(max(cs*.5+.5,0.),5.),bc=dot(d,uBeamD);
 if(D0<60.&&uAm>.01){vec2 sc=min(vec2(.45/-e.z)/vec2(uIP[0][0],uIP[1][1]),vec2(.16));float s=0.;for(int i=0;i<NA;i++){float a=float(i)*2.39996+j*6.2832;vec3 w=vp(v+sc*sqrt((float(i)+.5)/float(NA))*vec2(cos(a),sin(a)))-e;float d2=dot(w,w);s+=max(dot(w,nn)-.012-.0022*D0,0.)/(d2+.05)*smoothstep(1.8,.5,d2);}ao=mix(1.,1./(1.+1.5*s/float(NA)),uAm*(1.-smoothstep(28.,60.,D0)));}
 for(int i=0;i<ST;i++){float t=(float(i)+j)/float(ST);t=D*t*t;float dt=max(t-pv,.0)+.02;pv=t;vec3 p=uEye+d*t;float h=dot(uGP.xyz,p)+uGP.w;if(h>26.||gw(p)>.5)continue;
  vec2 w=p.xz*.10+vec2(uTime*.05,uTime*.03);float n=ns(w+h*.17)*.6+ns(w*2.7-uTime*.06+h*.4)*.4;float de=.0052*exp(-max(h,0.)*.16)*smoothstep(.28,.80,n)*(2.2+.7*uNight)*uAm;
  vec3 L=lmap(p).rgb*(.12+.88*uNight)*exp(-max(h-5.,0.)*.42)*.62;float sh=1.;if(uShA>.01){vec3 s=(uSMm*vec4(p,1.)).xyz;if(max(abs(s.x-.5),abs(s.y-.5))<.49&&s.z<1.)sh=mix(1.,step(s.z-.002,texture2D(uSM,s.xy).r),uShA);}
  L+=uSunC*sh*ph*.55+sky(vec3(d.x,.25,d.z))*.35;vec3 b=p-uBeamP;float bd=length(b)+.01;L+=vec3(1.,.93,.8)*uBeam*smoothstep(.80,.99,dot(b/bd,uBeamD))*2.2/(bd*bd*.12+3.);
  float a=1.-exp(-de*dt);S+=L*a*T_;T_*=1.-a;}
 gl_FragColor=vec4(S,T_*ao);}`, { ...U, ...V });
export const mCo = pm(`varying vec2 v;uniform sampler2D t,f;uniform highp sampler2D tD;uniform vec2 p,nf;float ld(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
void main(){float z=ld(texture2D(tD,v).r),W=0.;vec4 a=vec4(0.);for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*p*1.2;float q=ld(texture2D(tD,v+o).r),w=1./(.04+abs(q-z)/max(z,.5));a+=texture2D(f,v+o)*w;W+=w;}a/=W;vec3 c=max(texture2D(t,v).rgb,0.);a.a=mix(a.a,max(a.a,.94),smoothstep(.7,1.8,max(c.r,max(c.g,c.b))));gl_FragColor=vec4(c*a.a+a.rgb,1.);}`, { t: { value: null }, f: { value: null }, tD: V.tD, p: { value: new T.Vector2() }, nf: { value: new T.Vector2() } });
export function fogPass(pass, rt, fr, out, cam, W, on) {
  V.tD.value = rt.depthTexture; V.uIP.value.copy(cam.projectionMatrixInverse); V.uIV.value.copy(cam.matrixWorld); V.uEye.value.copy(cam.position); V.uAm.value = on;
  const x = cam.position.x, z = cam.position.z, s = 12, H = W.H; v.set((H(x - s, z) - H(x + s, z)) / (2 * s), 1, (H(x, z - s) - H(x, z + s)) / (2 * s)).normalize(); V.uGP.value.set(v.x, v.y, v.z, -(v.x * x + v.y * H(x, z) + v.z * z));
  pass(mFog, fr); const u = mCo.uniforms; u.t.value = rt.texture; u.f.value = fr.texture; u.p.value.set(1 / fr.width, 1 / fr.height); u.nf.value.set(cam.near, cam.far); pass(mCo, out);
}
export const ACES = `vec3 ac(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}`;
