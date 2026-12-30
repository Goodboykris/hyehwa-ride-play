// 거리뷰로 만든 실제 외벽(비영리 허락 범위, © NAVER): 정면 보정한 사진 + 창·간판 발광 마스크
import * as T from 'three';
import { mat, reg } from './core.js';
import { D, addLight } from './world.js';
export const photo = { on: false, walls: new Map(), avg: {}, n: 0, bld: 0 };
const geo = []; let P, tex;
const lin = v => Math.pow(v / 255, 2.2);
export async function loadPhotos() {
  if (new URLSearchParams(location.search).has('nophoto')) return;
  try { const r = await fetch('data/photo/photo.json'); if (!r.ok) return; P = await r.json(); } catch { return; }
  const im = async u => createImageBitmap(await (await fetch('data/photo/' + u)).blob(), { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const mk = (b, srgb) => { const t = new T.Texture(b); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = srgb ? 16 : 4; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; t.onUpdate = () => { t.image.close?.(); t.onUpdate = null; }; return t; };
  tex = await Promise.all([...Array(P.n)].map(async (_, i) => { const [a, m] = await Promise.all([im(`a${i}.jpg`), im(`m${i}.jpg`)]); return [mk(a, true), mk(m, false)]; }));
  for (const w of P.f) photo.walls.set(w[0] + ':' + w[1], w);
  for (const k in P.avg) photo.avg[k] = P.avg[k].map(lin); for (const k in P.hgt) D.bld[k][1] = P.hgt[k]; photo.on = true; photo.n = P.f.length; photo.bld = new Set(P.f.map(w => w[0])).size;
}
export function photoWall(id, i, x, z, X, Z, L, N, base, bot, top, seed, fh) { // 사진 벽이면 true
  const w = photo.walls.get(id + ':' + i); if (!w) return false;
  const [, , at, px, py, pw, ph, v0, v1, fl, sg] = w, g = geo[at] ||= { p: [], n: [], u: [], t: [], i: [], r: [] }, k = g.p.length / 3, A = P.A, ya = y => (py + ph * (v1 - Math.min(v1 - .01, Math.max(v0 + .01, y))) / (v1 - v0)) / A;
  const add = (X, Z, s, v) => { g.p.push(X, base + v, Z); g.n.push(...N); const f = fl ? 1 - s : s; g.u.push(s * L, v, L, fh); g.t.push((px + .5 + f * (pw - 1)) / A, ya(v)); g.r.push(seed); };
  // 사진 범위 밖(바닥 아래)은 가장자리 색으로
  const vs = [bot - base, v0 + .02, top - base]; for (let j = 0; j < 2; j++) { const q = g.p.length / 3; add(x, z, 0, vs[j]); add(X, Z, 1, vs[j]); add(X, Z, 1, vs[j + 1]); add(x, z, 0, vs[j + 1]); g.i.push(q, q + 1, q + 2, q, q + 2, q + 3); }
  for (const [s, v, r, gg, b] of sg) { const f = fl ? 1 - s : s; if (v < 9) addLight(x + (X - x) * f + N[0] * 1.6, z + (Z - z) * f + N[2] * 1.6, 9, [lin(r) + .12, lin(gg) + .1, lin(b) + .08], .5); }
  return true;
}
export function buildPhotos(scene) {
  geo.forEach((g, i) => { const b = new T.BufferGeometry(), A = (k, a, n) => b.setAttribute(k, new T.Float32BufferAttribute(a, n)); A('position', g.p, 3); A('normal', g.n, 3); A('aU', g.u, 4); A('aT', g.t, 2); A('aR', g.r, 1); b.setIndex(g.i); b.computeBoundingSphere();
    const m = reg(new T.Mesh(b, mat(/* glsl */`attribute vec4 aU;attribute vec2 aT;attribute float aR;varying vec4 vU;varying vec2 vT;varying vec3 vN;varying float vR;void main(){vU=aU;vT=aT;vN=normal;vR=aR;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, /* glsl */`
varying vec4 vU;varying vec2 vT;varying vec3 vN;varying float vR;uniform sampler2D uA,uM;
void main(){vec3 n=normalize(vN),V=normalize(vW-cameraPosition);vec3 t=texture2D(uA,vT).rgb;vec2 m=texture2D(uM,vT).rg;float v=vU.y,l=dot(t,vec3(.3,.59,.11));
 vec3 c=t*(amb(n)*1.3+loc(vW,n,max(v,0.)*.6)*1.5+vec3(.075,.066,.06)*uNight);c*=mix(.7,1.,smoothstep(-.1,.8,v));
 // 창: 층·칸마다 켜짐이 다르고, 켜진 창은 안쪽 빛이 사진 명암을 따라 비친다
 float fl=floor(v/vU.w),sh=step(v,min(vU.w,4.2));vec2 id=vec2(floor(vU.x/mix(2.3,4.,sh)),fl);float r=h21(id+floor(vR*911.)),ph=h11(r*331.);
 float on=sh>.5?step(r,.88):step(r,mix(.28,.5,uNight));vec3 lc=ph<.5?vec3(1.,.66,.34):ph<.8?vec3(1.,.86,.66):vec3(.78,.91,1.);
 float w=smoothstep(.25,.75,m.r)*(1.-m.g);vec3 rf=reflect(V,n);float fr=.05+.6*pow(1.-min(abs(dot(V,n)),1.),4.);
 c+=w*on*lc*(.10+.95*sqrt(min(l,.45))*(.4+.6*min(t/max(l,.03),vec3(2.))))*mix(.25,sh>.5?.75:.55,uNight)*(.6+.6*ph);c+=w*sky(rf)*fr*.6;
 c+=m.g*min(t,vec3(.8))*mix(.3,1.25,uNight)*(.75+.5*h11(floor(vU.x*.4)+fl*7.+vR*99.));
 float line=0.;
#ifdef WIRE
 vec2 e=vec2(min(vU.x,vU.z-vU.x)/max(fwidth(vU.x),.001),abs(v)/max(fwidth(v),.001));line=max(smoothstep(1.6,.4,min(e.x,e.y)),smoothstep(1.2,.2,abs(fract(v/vU.w+.5)-.5)/max(fwidth(v/vU.w),.001))*.25);
#endif
 c=fog(c,vW,cameraPosition);WIREOUT(line)gl_FragColor=vec4(c,1.);}`, { side: T.DoubleSide, uniforms: { uA: { value: tex[i][0] }, uM: { value: tex[i][1] } } }))); m.layers.enable(1); scene.add(m); });
  return photo.n;
}
