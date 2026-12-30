// 싸코스 2층 실내: 입구에서 F 로 들어가고 나온다. 진짜 건물 자리에 지어 창밖으로 실제 거리가 보인다
// 빛은 등마다 가구 그림자까지 계산해 3차원 격자에 한 번 구워 두고, 주인공도 같은 빛을 받는다
import * as T from 'three';
import { U, mat, LOW } from './core.js';
import { H } from './world.js';
import { F, dm, swapAtlas, busy, grab } from './daemyeong.js';
import { bike, keys } from './bike.js';
import { room } from './phys.js';
import { ch } from './chase.js';
import { hero, kit } from './fight.js';
import { law } from './police.js'; import { cash } from './cash.js'; import * as OW from './pubowner.js'; import * as GU from './pubguests.js'; import * as BT from './bottle.js'; import * as AR from './arms.js'; import { talk } from './talk.js'; import { veh } from './car.js'; import { sound } from './sound.js'; import { report } from './report.js'; import { quest } from './quest.js'; import { heist } from './quest2.js'; import { grade } from './quest3.js'; import { scene as cut } from './scene.js';
import { boxes, lights, clearKit, DOOR, WC, X0, X1, ZB, ZD, CE, SX0, SX1, SY, SZ0, SZ1, WIN, WY } from './pubkit.js';
const FL = 4, NL = LOW ? 12 : 28, $ = s => document.querySelector(s);
export const pub = { in: false, ready: false, near: '', tri: 0, bake: 0 };
let scene, warm, onSwap, e, y0, grp, door, wdoor, da = 0, wa = 0, building = null, back = false, uEye = { value: new T.Vector3() }, uL, uLc, uLs, uNL = { value: 0 };
const W = (x, y, z) => [e.o[0] + e.r[0] * x + e.n[0] * z, y0 + FL + y, e.o[1] + e.r[1] * x + e.n[1] * z];
const loc = () => { const a = bike.x - e.o[0], b = bike.z - e.o[1]; return [a * e.r[0] + b * e.r[1], bike.y - y0 - FL, a * e.n[0] + b * e.n[1]]; };
export function initPub(s, w, swap) {
  if (!dm.on) return; scene = s; warm = w; onSwap = swap; e = new F(3901, 0); y0 = H(31.4, 69.6); U.uRo.value.set(e.o[0], y0 + FL, e.o[1]); U.uRr.value.set(e.r[0], e.r[1]);
  Object.assign(room, { o: e.o, r: e.r, n: e.n, y: y0 + FL, box: boxes, floor: (x, z) => x < X0 && (z > SZ1 || x < SX1 && z > SZ1) ? z > SZ0 ? SY : SY + (SZ0 - z) / (SZ0 - SZ1) * -SY : 0 }); pub.on = true; pub.W = W; pub.loc = loc; OW.bindLoc(loc); BT.initBottle(s); pub.bar = OW.bar;
}
// ---------- 재질 ----------
const VS = `attribute vec4 aC,aM;attribute vec2 aA;varying vec4 vC,vM;varying vec2 vA;varying vec3 vN,vP;void main(){vC=aC;vM=aM;vA=aA;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vP=rq(vW);vec3 n=mat3(modelMatrix)*normal;vN=vec3(dot(n.xz,uRr),n.y,dot(n.xz,vec2(-uRr.y,uRr.x)));gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS = g => `varying vec4 vC,vM;varying vec2 vA;varying vec3 vN,vP;uniform sampler2D uA;uniform sampler3D uRD;uniform vec3 uEye;uniform vec4 uL[${NL}],uLs[${NL}];uniform vec3 uLc[${NL}];uniform int uNL;
vec3 bump(vec3 n,vec2 g){vec3 a=abs(n);return normalize(a.y>.6?n+vec3(g.x,0.,g.y):a.x>.6?n+vec3(0.,g.y,g.x):n+vec3(g.x,g.y,0.));}
float hN(vec2 p){return ns(p)+.5*ns(p*2.3+5.);}
vec2 gr(vec2 p,float s){p*=s;float h=hN(p);return vec2(h-hN(p+vec2(.08,0.)),h-hN(p+vec2(0.,.08)))/.08;}
float gx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=max(r*r,.012),a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.05),d=nh*nh*(a2-1.)+1.,k=(r+1.)*(r+1.)*.125;return min(a2/(3.1416*d*d)/(4.*mix(nv,1.,k)*mix(max(nl,.05),1.,k)),24.)*nl*3.1416;}
void main(){vec3 V=vP-uEye;float D=length(V);V/=D;vec3 n=normalize(vN);if(dot(n,V)>0.)n=-n;vec3 A=abs(n),a=vC.rgb,E=vec3(0.);float m=floor(vM.z+.5),ro=.6,f0=.04,al=1.,nr=1./(1.+D*.22);vec2 u=A.y>.6?vP.xz:A.x>.6?vP.zy:vP.xy;vec3 nb=n;
 if(m==1.){float q=fbm(u*1.3),c=ns(u*7.+3.)*.65+ns(u*23.)*.35;a*=.78+.42*q;a=mix(a,vec3(.30,.25,.21),smoothstep(.90,.915,c)*step(.62,ns(u*.9+vP.zx*.3)));nb=bump(n,gr(u,14.)*.05*nr);ro=.42;}
 else if(m==2.){vec2 b=u/.33,f=fract(b);vec2 j=min(f,1.-f);float g=smoothstep(.012,.026,min(j.x,j.y)),h=h21(floor(b));a*=(.72+.42*h)*(.8+.35*fbm(u*3.));a=mix(vec3(.035,.026,.022),a,g);ro=mix(.85,.34+.2*fbm(u*5.),g);nb=bump(n,gr(u,9.)*.02*nr);f0=.045;}
 else if(m==3.){float g=ns(vec2(u.x*3.+ns(u*2.)*1.5,u.y*60.));a*=.75+.5*g;float s=smoothstep(.93,.96,ns(vec2(u.x*9.+u.y*4.,u.y*110.)));a+=s*.03;ro=.30+.18*fbm(u*6.);nb=bump(n,gr(u,40.)*.012*nr);}
 else if(m==4.){float q=fbm(u*.9);a*=.7+.6*q;nb=bump(n,(gr(u,16.)*.17+gr(u,41.)*.12)*nr*(.6+.6*q));ro=.27;f0=.07;}
 else if(m==5.){a=texture2D(uA,vA).rgb;E=a*vC.a*2.;ro=.34;nb=bump(n,gr(u,5.)*.02);}
 else if(m==6.){vec2 b=u/.034;vec2 c=floor(b);float d=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 k=c+vec2(i,j);float h=h21(k),t=h*6.283,l;vec2 o=b-k-.5-(vec2(h21(k+9.),h21(k+17.))-.5)*.55;vec2 q=vec2(cos(t),sin(t));l=clamp(dot(o,q),-.30,.30);d=max(d,smoothstep(.10,.05,length(o-q*l)));}float w=1.-smoothstep(4.,11.,D);d=mix(.10,d,w);a=mix(a,vec3(.60,.52,.27),d);ro=.8;nb=bump(n,gr(u,60.)*.03*nr);}
 else if(m==7.){a*=.8+.4*fbm(u*4.);nb=bump(n,(gr(u,7.)*.05+gr(u,55.)*.03)*nr);ro=.38;}
 else if(m==8.){ro=.24;f0=.55;a*=.45;}
 else if(m==9.){ro=.10;f0=.07;}
 else if(m==10.){float g=ns(vec2(u.x*50.,u.y*2.6))*.6+ns(vec2(u.x*3.,u.y*44.))*.4;a*=.62+.7*g;ro=.5;}
 else if(m==11.){E=a*max(vC.a,.6)*2.2;}
 else if(m==13.){vec2 c=floor(vP.xy*42.+vP.z*31.);nb=normalize(n+(vec3(h21(c),h21(c+3.),h21(c+8.))-.5)*1.3);ro=.22;f0=.6;}
 else if(m==14.){vec2 b=fract(u/.15);float s=step(b.x,.32)+step(b.y,.32),t=step(abs(b.x-.66),.025)+step(abs(b.y-.66),.025);a=mix(vec3(.30,.035,.03),vec3(.035,.03,.03),s*.42);a=mix(a,vec3(.55,.40,.20),min(t,1.)*.6);ro=.9;}
 vec3 qp=(vP+n*.13-vec3(-3.,-3.4,-11.4))/vec3(12.6,6.,11.2);vec3 L=texture(uRV,qp).rgb;L=L*L*8.;vec3 dr=texture(uRD,qp).rgb*2.-1.;float dl=length(dr);dr/=max(dl,.001);
 float nd=clamp(dot(nb,dr),-1.,1.);vec3 df=L*mix(1.,max(.16+1.05*nd,.10),smoothstep(0.,.8,dl)*.92),c=a*df;
 float lu=dot(L,vec3(.3,.6,.1)),fr0=pow(1.-clamp(-dot(V,nb),0.,1.),5.);vec3 s=vec3(0.),Us=vec3(0.);
 for(int i=0;i<${NL};i++){if(i>=uNL)break;vec3 l=uL[i].xyz-vP;float d2=dot(l,l);if(d2>30.)continue;l/=sqrt(d2);float k=1./(d2+.12)*smoothstep(30.,16.,d2);if(uLs[i].y>0.)k*=smoothstep(uLs[i].y,uLs[i].x,l.y);vec3 q=uLc[i]*k;Us+=q;s+=q*gx(nb,-V,l,ro)*uL[i].w;}
 float oc=clamp(lu*1.35/max(dot(Us,vec3(.3,.6,.1)),1e-4),0.,1.);s*=(f0+(1.-f0)*fr0*(1.-ro))*oc;
 if(m==9.)E+=a*(L*.26+vC.a*1.5);
 ${g ? `vec3 rf=reflect(V,n);for(int i=0;i<${NL};i++){if(i>=uNL)break;if(uLs[i].y>0.)continue;vec3 l=uL[i].xyz-vP;float d=length(l);s+=uLc[i]*smoothstep(.9994,.99985,dot(rf,l/d))*5.*(.1+fr0);}c=vC.rgb*L*(vC.a>0.?.42:.10);al=clamp(vC.a>0.?vC.a:.10+.5*fr0,0.,.9);al=max(al,min(max(s.r,max(s.g,s.b)),1.));` : ''}
 vec3 o=pst(c,vP,.25,.60)+s+E;o=mix(vec3(dot(o,vec3(.3,.6,.1))),o,.80);o*=.86/(1.+.10*max(o.r,max(o.g,o.b)));gl_FragColor=vec4(o,al);}`;
function meshOf(r, tx) { // 불투명 / 유리로 나눈다
  const O = [], G = [], out = []; for (let i = 0; i < r.I.length; i += 3) (Math.round(r.M[r.I[i] * 4 + 2]) === 12 ? G : O).push(r.I[i], r.I[i + 1], r.I[i + 2]);
  const at = { position: new T.BufferAttribute(r.P, 3), normal: new T.BufferAttribute(r.N, 3), aC: new T.BufferAttribute(r.C, 4), aM: new T.BufferAttribute(r.M, 4), aA: new T.BufferAttribute(r.A, 2) }; pub.tri += r.I.length / 3;
  for (const [L, g] of [[O, 0], [G, 1]]) { if (!L.length) continue; const q = new T.BufferGeometry(); for (const k in at) q.setAttribute(k, at[k]); q.setIndex(new T.BufferAttribute(Uint32Array.from(L), 1)); const o = new T.Mesh(q, tx[g]); o.frustumCulled = false; if (g) o.renderOrder = 8; out.push(o); } return out;
}
// ---------- 빛 굽기: 격자 63×30×56(20cm) ----------
async function bake(rest) {
  const nx = 63, ny = 30, nz = 56, N = nx * ny * nz, E = new Float32Array(N * 3), D = new Float32Array(N * 3), ok = new Uint8Array(N), bx = boxes.filter(b => b[6] !== 2), at = (i, j, k) => (k * ny + j) * nx + i, t0 = performance.now(); let ts = t0;
  const Ls = lights.map(l => ({ ...l, B: bx.filter(b => { let d = 0; for (let a = 0; a < 3; a++) { const v = Math.max(b[a] - l.p[a], 0, l.p[a] - b[a + 3]); d += v * v; } return d < 30 && !(l.p[0] > b[0] && l.p[0] < b[3] && l.p[1] > b[1] && l.p[1] < b[4] && l.p[2] > b[2] && l.p[2] < b[5]); }) }));
  for (let k = 0; k < nz; k++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = -3 + (i + .5) * .2, y = -3.4 + (j + .5) * .2, z = -11.4 + (k + .5) * .2; if (y < -.2 && (x > -.8 || x < -2.6 || z < -9.6) || z < -9.6 && x > .9 || y > 2.5 || bx.some(b => x > b[0] && x < b[3] && y > b[1] && y < b[4] && z > b[2] && z < b[5])) continue; const q = at(i, j, k); ok[q] = 1;
      for (const l of Ls) { const dx = l.p[0] - x, dy = l.p[1] - y, dz = l.p[2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 30) continue; const d = Math.sqrt(d2); let v = 1 / (d2 + .12) * Math.min(1, (30 - d2) / 14); if (l.s) { const c = Math.max(0, Math.min(1, (dy / d - l.s[1]) / (l.s[0] - l.s[1]))); v *= c * c * (3 - 2 * c); } if (v < .003) continue; let hit = false; for (const b of l.B) { let a = 0, c = .985; for (let m = 0; m < 3; m++) { const o = m ? m > 1 ? z : y : x, r = m ? m > 1 ? dz : dy : dx; if (Math.abs(r) < 1e-6) { if (o < b[m] || o > b[m + 3]) { a = 2; break; } continue; } const u = (b[m] - o) / r, w = (b[m + 3] - o) / r; a = Math.max(a, Math.min(u, w)); c = Math.min(c, Math.max(u, w)); if (a > c) break; } if (a < c) { hit = true; break; } } if (hit) continue;
        const w = v * (l.c[0] + l.c[1] + l.c[2]) / 3; for (let m = 0; m < 3; m++) E[q * 3 + m] += v * l.c[m]; D[q * 3] += dx / d * w; D[q * 3 + 1] += dy / d * w; D[q * 3 + 2] += dz / d * w; } }
    if (performance.now() - ts > 9) { await rest(); ts = performance.now(); } }
  // 벽에서 되튄 빛: 넓게 흐린 직접광에 붉은 벽 색을 곱해 더한다
  let B = E.slice(); for (const [n1, st] of [[nx, 1], [ny, nx], [nz, nx * ny]]) { const O = new Float32Array(N * 3), r = 6; for (let q = 0; q < N; q++) { const p = Math.floor(q / st) % n1; let s0 = 0, s1 = 0, s2 = 0, w = 0; for (let d = -r; d <= r; d++) { const t = p + d; if (t < 0 || t >= n1) continue; const v = (q + d * st) * 3; if (!ok[q + d * st]) continue; s0 += B[v]; s1 += B[v + 1]; s2 += B[v + 2]; w++; } if (w) { O[q * 3] = s0 / w; O[q * 3 + 1] = s1 / w; O[q * 3 + 2] = s2 / w; } } B = O; await rest(); }
  for (let q = 0; q < N; q++) for (let m = 0; m < 3; m++) E[q * 3 + m] += B[q * 3 + m] * [.62, .44, .37][m] + [.042, .033, .032][m];
  for (let p = 0; p < 2; p++) { const add = []; for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = at(i, j, k); if (ok[q]) continue; const s = [0, 0, 0, 0, 0, 0]; let w = 0; for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const I = i + a, J = j + b, K = k + c; if (I < 0 || J < 0 || K < 0 || I >= nx || J >= ny || K >= nz) continue; const v = at(I, J, K); if (!ok[v]) continue; for (let m = 0; m < 3; m++) { s[m] += E[v * 3 + m]; s[m + 3] += D[v * 3 + m]; } w++; } if (w) add.push([q, s, w]); } for (const [q, s, w] of add) { ok[q] = 1; for (let m = 0; m < 3; m++) { E[q * 3 + m] = s[m] / w; D[q * 3 + m] = s[m + 3] / w; } } }
  const a = new Uint8Array(N * 4), b = new Uint8Array(N * 4); for (let q = 0; q < N; q++) { const lm = (E[q * 3] + E[q * 3 + 1] + E[q * 3 + 2]) / 3 || 1; for (let m = 0; m < 3; m++) { a[q * 4 + m] = Math.min(255, Math.sqrt(E[q * 3 + m] / 8) * 255); b[q * 4 + m] = 127.5 + 127.5 * Math.max(-1, Math.min(1, D[q * 3 + m] / lm)); } a[q * 4 + 3] = b[q * 4 + 3] = 255; }
  const tx = d => { const t = new T.Data3DTexture(d, nx, ny, nz); t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }; pub.bake = performance.now() - t0; return [tx(a), tx(b)];
}
const rest = () => new Promise(r => setTimeout(r, 12));
export const buildPub = () => building ||= (async () => {
  const [A, B, C, Q] = await Promise.all([import('./pubroom.js'), import('./pubbar.js'), import('./pubdeco.js'), import('./pubwc.js')]); while (busy()) await rest(); const t0 = performance.now(); const un = swapAtlas(LOW ? 2048 : 4096); dm.as = 3; let main, dr, wr; const pr = {};
  try { for (const f of [A.buildShell, A.buildSeats, B.buildBar, C.buildDeco, C.buildStair, Q.buildWc]) try { f(); } catch (x) { console.error('Error pub ' + f.name, x.message, x.stack?.split('\n').slice(1, 3).join('|')); } main = grab(); try { C.buildDoor(); } catch (x) { console.error('Error pub door', x.message); } dr = grab(); try { Q.buildWcDoor(); } catch (x) { console.error('Error pub wc door', x.message); } wr = grab(); const pf = OW.props(B); for (const k in pf) { try { pf[k](); } catch (x) { console.error('Error pub ' + k, x.message); } pr[k] = grab(); } pub.atlas = dm.used; } finally { grab(); } const cv = un(); clearKit(); pub.make = performance.now() - t0;
  const tx = new T.CanvasTexture(cv); tx.flipY = false; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const [rv, rd] = await bake(rest); U.uRV.value = rv;
  const L = lights.filter(l => !l.w).sort((a, b) => b.c[0] + b.c[1] + b.c[2] - a.c[0] - a.c[1] - a.c[2]).slice(0, NL), P = f => Array.from({ length: NL }, (_, i) => L[i] ? f(L[i]) : new (f(L[0]).constructor)()); uNL.value = L.length;
  const uniforms = { uA: { value: tx }, uRD: { value: rd }, uEye, uNL, uL: { value: P(l => new T.Vector4(...l.p, 1)) }, uLs: { value: P(l => l.s ? new T.Vector4(l.s[0], l.s[1], 0, 0) : new T.Vector4(0, 0, 0, 0)) }, uLc: { value: P(l => new T.Vector3(...l.c)) } };
  const mt = [mat(VS, FS(0), { uniforms, side: T.DoubleSide, noShadow: 1 }), mat(VS, FS(1), { uniforms, side: T.DoubleSide, transparent: true, depthWrite: false })];
  grp = new T.Group(); grp.matrixAutoUpdate = false; grp.matrix.makeBasis(new T.Vector3(e.r[0], 0, e.r[1]), new T.Vector3(0, 1, 0), new T.Vector3(e.n[0], 0, e.n[1])).setPosition(...W(0, 0, 0)); grp.add(...meshOf(main, mt)); door = new T.Group(); door.position.set(X0 - .03, 0, DOOR[0]); if (dr.I.length) door.add(...meshOf(dr, mt)); grp.add(door); wdoor = new T.Group(); wdoor.position.set(WC.X[0], 0, WC.o[1] + SX0 - WC.t / 2); if (wr.I.length) wdoor.add(...meshOf(wr, mt)); grp.add(wdoor); const pm = {}; for (const k in pr) if (pr[k].I.length) { pm[k] = new T.Group(); pm[k].add(...meshOf(pr[k], mt)); } OW.buildOwner(scene, grp, pm, Math.atan2(-e.r[1], e.r[0]), W, v => cash.onPick?.(v)); GU.buildGuests(scene, grp, pm.beer1, Math.atan2(-e.r[1], e.r[0]), W); grp.visible = false; scene.add(grp); grp.updateMatrixWorld(true); pub.grp = grp; pub.ready = true;
})().catch(x => { console.error('Error pub', x.message, x.stack?.split('\n')[1]); building = null; });
// ---------- 들어가고 나오기 ----------
const fade = f => { if (back) return; back = true; document.body.classList.add('black'); setTimeout(async () => { try { await f(); } catch (x) { console.error('Error pub fade', x.message); } setTimeout(() => { document.body.classList.remove('black'); back = false; }, 160); }, 420); };
export const put = (x, y, z, dx, dz) => { const p = W(x, y, z), a = Math.atan2(e.r[0] * dx + e.n[0] * dz, e.r[1] * dx + e.n[1] * dz); Object.assign(bike, { x: p[0], y: p[1], z: p[2], yaw: a, face: a, v: 0, vy: 0, wx: 0, wz: 0, air: false, run: false, slope: 0 }); for (const k in keys) if (typeof keys[k] === 'number') keys[k] = 0; ch.snap = true; };
const set = on => { OW.reset(); if (on) for (const q of kit.fighters) if (!q.cop && q.f && !kit.LOWST[q.f.st]) { q.f.st = 'won'; q.f.t = 0; } law.at = on ? [e.o[0] + e.r[0] * .75 + e.n[0] * 3, e.o[1] + e.r[1] * .75 + e.n[1] * 3] : null; pub.in = room.on = on; U.uIn.value = on ? 1 : 0; grp.visible = on; onSwap(on); GU.show(on); };
export const enter = async () => { await buildPub(); if (!pub.ready) return; set(true); put(-1.575, SY, -2.05, 0, -1); };
export const leave = () => { set(false); put(.75, SY, -1.05, 0, 1); warm(bike); };
export function use() { if (back || !pub.near) return !!pub.near; if (pub.near === 'bar') OW.act(); else if (pub.near === 'pull' || pub.near === 'pick') { /* 누르고 있는 동안 quest.js·quest2.js 가 한다 */ } else if (pub.near === 'lock') quest.knock(); else if (pub.near === 'phone') report.snatch(); else if (pub.near === 'car') veh.take(); else if (pub.near === 'cop') law.bribe(); else if (pub.near === 'stick') { if (law.takeStick()) sound.clink(.35); } else if (pub.near === 'sip') BT.swig(); else if (pub.near === 'in') { fade(enter); } else fade(leave); return true; }
export function step(dt, intro, cam) {
  talk.step(dt, cam); if (!pub.on) return; AR.hud(!intro && bike.walk && !hero.dead); let near = ''; if (!cut.on && !intro && bike.walk && !hero.dead) { const [x, y, z] = loc(); if (pub.in) { if (y < SY + .5 && z > SZ0 - .15) near = 'out'; else if (OW.bar.seat >= 0 || OW.bar.near) near = 'bar'; } else { const d = Math.hypot(x - .75, z + 1.3); if (d < 14 && !building) buildPub(); if (x > -1.3 && x < 1.75 && z > -3.2 && z < 1.1 && y < -2) near = quest.st > 1 && law.stars ? 'lock' : 'in'; else if (report.near) near = 'phone'; else if (quest.near) near = 'pull'; else if (heist.near || grade.near) near = 'pick'; else if (veh.near) near = 'car'; else if (law.stick()) near = 'stick'; else if (law.payable()) near = 'cop'; } if (!near && BT.canSip()) near = 'sip'; } pubCam = cam; pubIntro = intro;
  const tx = near === 'pull' ? '길게 눌러 간판 떼기' : near === 'pick' ? grade.near ? grade.label : heist.label : near === 'lock' ? '문 두드리기 (잠겨 있음)' : near === 'out' ? '밖으로 나가기' : near === 'in' ? '싸코스 들어가기' : near === 'phone' ? '폰 뺏기 (신고 끊기)' : near === 'car' ? veh.near.name + (veh.near.driver ? ' 뺏어 타기' : ' 타기') : near === 'cop' ? `경찰 매수하기 ₩${law.PRICE.toLocaleString('ko-KR')}` : near === 'stick' ? '경찰봉 줍기' : near === 'sip' ? BT.label() : near ? OW.label() : ''; if (near !== pub.near || tx !== pub.tx) { pub.near = near; pub.tx = tx; const b = $('#act'); b.hidden = !tx; b.lastChild.textContent = tx; } { const u = OW.bar.seat < 0 || OW.bar.menu; if ($('#act2').hidden !== u) $('#act2').hidden = u; const c = near !== 'bar' || !OW.canChug(); if ($('#act3').hidden !== c) $('#act3').hidden = c; }
  if (!pub.in) return; OW.step(dt, cam); if (!cut.on) GU.step(dt, loc()); /* 대화 장면 중에는 손님이 시비를 걸지 않는다 */ const c = cam.position, a = c.x - e.o[0], b = c.z - e.o[1]; uEye.value.set(a * e.r[0] + b * e.r[1], c.y - y0 - FL, a * e.n[0] + b * e.n[1]);
  const [x, y, z] = loc(), mid = (DOOR[0] + DOOR[1]) / 2, op = y > -1 && Math.abs(z - mid) < 1.1 && Math.abs(x - X0) < 1.5 ? (x < X0 ? 1 : door.userData.s || -1) : 0; if (op && !door.userData.s) door.userData.s = x < X0 ? 1 : -1; if (!op && Math.abs(da) < .02) door.userData.s = 0; const tg = op ? (door.userData.s) * 1.5 : 0; da += (tg - da) * Math.min(1, dt * 5); door.rotation.y = da; door.updateMatrixWorld(true);
  { const m = (WC.X[0] + WC.X[1]) / 2, o = y > -1 && Math.abs(z + 9.56) < 1.05 && Math.abs(x - m) < .85; wa += ((o ? 1.5 : 0) - wa) * Math.min(1, dt * 5); wdoor.rotation.y = wa - Math.PI / 2; wdoor.updateMatrixWorld(true); } // 화장실 문: 다가가면 안쪽으로 열린다
}
// 창이 화면에 안 들어오면 바깥은 그리지 않는다
const fru = new T.Frustum(), m4 = new T.Matrix4(); let wins; export const seeOut = cam => { { const q = loc(); if (q[1] < -1 || q[2] < -9.6) return false; } wins ||= WIN.map(([a, b]) => { const q = new T.Box3(); for (const x of [a, b]) for (const y of WY) for (const z of [ZD, ZD + .4]) q.expandByPoint(new T.Vector3(...W(x, y, z))); return q.expandByScalar(.15); }); cam.updateMatrixWorld(); fru.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); return wins.some(q => fru.intersectsBox(q)); };
$('#act').onclick = b => { b.currentTarget.blur(); use(); }; $('#act2').onclick = b => { b.currentTarget.blur(); OW.stand(); }; $('#act3').onclick = b => { b.currentTarget.blur(); OW.chug(); };
document.querySelectorAll('#menu [data-k]').forEach((b, i) => { b.onclick = () => { b.blur(); OW.buy(i); }; }); $('#menu .x').onclick = () => OW.key({ code: 'Escape', preventDefault() {} });
let pubCam = null, pubIntro = true; export const key = e => pub.in && OW.key(e) || AR.key(e), pose = dt => { if (pub.in) OW.pose(dt); BT.pose(dt, pubCam, pubIntro); };
