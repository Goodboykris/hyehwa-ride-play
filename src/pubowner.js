// 싸코스 사장님과 술: 카운터에서 F 로 주문하고, 바 의자에 앉아 마시고, Esc 로 일어난다. 사장님은 특정 인물을 본뜨지 않았다
import * as T from 'three';
import { G, mat } from './core.js';
import { body, skin, surf, dense, F, VS, FS } from './body.js';
import { bike } from './bike.js';
import { hero } from './fight.js';
import { law } from './police.js';
import { cash } from './cash.js';
import { ch } from './chase.js';
import { sound } from './sound.js';
import { drunk } from './drunk.js';
import { talk } from './talk.js';
import { M, soft, lathe, cyl } from './pubkit.js';
const $ = s => document.querySelector(s), PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), R = Math.random, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), won = v => '₩' + v.toLocaleString('ko-KR');
export const PRICE = 5000, DRINKS = { soju: { name: '참이슬', sub: '소주 360ml', H: .058, grip: .035, sips: 7, per: 1 }, beer: { name: '한맥', sub: '병맥주 500ml', H: .125, grip: .055, sips: 8, per: 2 } };
const TOP = 1.081, SEATS = [-5.1] /* 앞 상판이 비어 있는 가운데 자리 */, SX = 2.0, OX = .82;
export const bar = { seat: -1, menu: false, kind: '', left: 0, near: false, said: 0, up: false /* 일어나는 중 */, broken: false /* 병이 깨졌다 */, uses: 0 /* 이 병을 휘두른 횟수 */, meet: false /* 의뢰: 바 끝에서 손님을 부른다(quest.js) */, cut: 0 /* 컷신: 1 듣는 중, 2 말하는 중(scene.js) */ };
// ---------- 소품 ----------
const glass = (kind, fill) => { const b = kind === 'beer', H = b ? .125 : .058, a = b ? .027 : .02, t = b ? .036 : .0245, at = y => a + (t - a) * y / H - .0025, f = .011 + (b ? .084 : .031) * fill; lathe(0, 0, 0, [[0, 0], [a, 0], [t, H], [t - .002, H], [at(.01), .01], [0, .01]], '#dfe8ea', M.glass, 20, .15); if (fill) { cyl(0, .011, 0, at(.011), f - .011, b ? '#e08a08' : '#a8b8b8', b ? M.bottle : M.glass, at(f), 18, b ? .22 : .20); if (b) cyl(0, f, 0, at(f), .012, '#cfc6ac', 0, at(f + .012), 18); } };
export const props = B => ({ soju: () => B.bottleOf('soju'), beer: () => B.bottleOf('beer'), soju1: () => glass('soju', 1), soju0: () => glass('soju', 0), beer2: () => glass('beer', 1), beer1: () => glass('beer', .48), beer0: () => glass('beer', 0), rag: () => { soft(-.07, -.012, -.055, .14, .024, .11, .011, '#7d3a30', 0, 2); soft(-.03, -.03, -.05, .1, .022, .09, .01, '#6d3028', 0, 2); }, jetS: () => cyl(0, 0, 0, .0022, 1, '#c4d2d2', M.glass, .0018, 6), jetB: () => cyl(0, 0, 0, .003, 1, '#c98a1c', M.bottle, .0024, 6) });
let P = {}, grp, A0, base, me, buf, onMoney = () => {}, toW;
const show = (k, p, tilt = 0, yaw = 0, sy = 1) => { const m = P[k]; if (!m) return; m.visible = !!p; if (!p) return; m.position.set(...p); m.rotation.set(tilt, yaw, 0, 'YXZ'); m.scale.set(1, sy, 1); m.updateMatrixWorld(true); };
// ---------- 사람 몸을 방 좌표에서 다루기: 어깨·팔꿈치를 목표점에 맞춘다 ----------
const rx = (p, y, a) => { const c = Math.cos(a), s = Math.sin(a), Y = p[1] - y; return [p[0], y + c * Y - s * p[2], s * Y + c * p[2]]; };
const axes = r => { const s = Math.sin(r.a), c = Math.cos(r.a); return { f: [s, 0, c], s: [c, 0, -s] }; };
export const out = (r, p) => { const { f, s } = axes(r), h = r.h; return [r.x + s[0] * p[0] * h + f[0] * p[2] * h, r.y + (p[1] - r.q[14]) * h, r.z + s[2] * p[0] * h + f[2] * p[2] * h]; };
export const into = (r, p) => { const { f, s } = axes(r), d = [p[0] - r.x, p[1] - r.y, p[2] - r.z], h = r.h; return [(d[0] * s[0] + d[2] * s[2]) / h, d[1] / h + r.q[14], (d[0] * f[0] + d[2] * f[2]) / h]; };
export const mouth = r => out(r, rx(rx([0, r.my, r.mz], 1.48, -r.q[6] * .65), .93, r.q[6]));
export function arm(r, sd, p) { // p 는 몸 기준 좌표(앞이 +z)
  const L1 = .245, L2 = .31, q = rx(p, .93, -r.q[6]), x = q[0] + sd * .195 /* sd=+1 이 오른팔(-x) */, y = q[1] - 1.345, o = -sd * .043, Z = Math.sqrt(Math.max(1e-4, x * x + q[2] * q[2] - o * o)), d = cl(Math.hypot(y, Z), .09, L1 + L2 - .004), i = sd > 0 ? 0 : 1;
  const f = Math.atan2(Z, -y), al = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), k = PI - Math.acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)); r.q[i] = al - f; r.q[2 + i] = -k; r.q[4 + i] = wrap(Math.atan2(x, Math.max(q[2], .02)) - Math.atan2(o, Z)); }
export const rig = (h, my, mz) => ({ x: 0, y: 0, z: 0, a: 0, h, my, mz, q: new Float32Array(17), hr: null, hl: null });
const own = Object.assign(rig(.99, 1.553, .1), { z: -4.9, a: PI / 2, ph: 0, am: 0, act: 'dry', t: 5, c: 0, nod: 0, tz: -4.9 }), you = rig(1.03, 1.537, .098);
export const reach = (r, k, p, dt, sp = 9) => { r[k] = r[k] ? mix(r[k], p, 1 - Math.exp(-dt * sp)) : p; return r[k]; };
// ---------- 사장님 모습: 짙은 스웨터에 검은 앞치마 ----------
export function buildOwner(scene, g, meshes, yaw0, W, money) {
  grp = g; P = meshes; A0 = yaw0; toW = W; onMoney = money; for (const k in P) { P[k].visible = false; grp.add(P[k]); }
  buf = new T.InstancedInterleavedBuffer(new Float32Array(40), 40).setUsage(T.DynamicDrawUsage); const at = q => { ['iA', 'iB', 'iJ', 'iP', 'iK', 'iF', 'iQ', 'iR', 'iS', 'iT'].forEach((k, i) => q.setAttribute(k, new T.InterleavedBufferAttribute(buf, 4, i * 4))); q.instanceCount = 1; return q; };
  const ap = new G(); dense(1); ap.tag = [0, 7, -1, 0]; const bib = v => .205 + (1.30 - .205) * v; // 앞치마: 앞판은 가슴까지, 아래는 허벅지까지
  surf(ap, 26, 30, (u, v) => { const y = .56 + v * .74, w = y > 1.02 ? 1.15 - .55 * ss((y - 1.02) / .24) : 1.15 + .15 * ss((1.02 - y) / .3), a = PI / 2 + (.5 - u) * 2 * w, rX = .192 + .012 * ss((.9 - y) / .3), rZ = .149 + .030 * ss((.95 - y) / .35) - .008 * ss((y - 1.2) / .1); return [Math.cos(a) * rX, y, Math.sin(a) * rZ + .004 * Math.sin(a * 11) * ss((.95 - y) / .3)]; }, false);
  skin(ap, [[1.0, .176, .134], [1.0, .186, .143], [1.024, .186, .143], [1.024, .176, .134]], 40, 3, .86); for (const q of [-1, 1]) ap.tube([q * .085, 1.29, .148], [q * .07, 1.42, .075], .006, .006, 6, [1, 1, 1], 0, true);
  const m = mat(VS, FS, { side: T.DoubleSide }); me = [body(false), ap.geo(true)].map(q => { const o = new T.Mesh(at(q), m); o.frustumCulled = false; o.visible = false; o.userData.mv = 1; scene.add(o); return o; });
}
const fl = 1 << F.shorthair;
function drawOwner() { const a = buf.array, w = toW(own.x, own.y, own.z); a.set([w[0], w[1] + .012, w[2], own.a + A0, own.ph, own.am, own.h, .97, .075, .062, .050, 4.5 / 8, .030, .032, .040, .35, .03, .03, .035, 0, fl, 1.5, .5, .5]); for (let i = 0; i < 16; i++) a[24 + i] = own.q[i]; buf.needsUpdate = true; }
// ---------- 말 ----------
const SAY = {
  hi: ['어서 오세요! 눈 많이 오죠?', '어, 왔어요? 편한 데 앉아요.', '어서 와요. 계단 미끄럽지 않았어요?', '어서 오세요~ 오늘은 혼자예요?', '왔네요! 바 자리 비어 있어요.', '어서 오세요. 겉옷은 의자에 걸쳐 두세요.'],
  chat: ['요즘 별일 없죠?', '밥은 먹고 다녀요?', '오늘 날이 꽤 춥네요. 몸 좀 녹여요.', '대명거리 눈 쌓인 거 봤어요? 예쁘더라고요.', '창가 자리가 제일 인기예요. 거리가 다 보이거든요.', '음악 소리 괜찮아요? 줄여 줄까요?', '듣고 싶은 노래 있으면 말해요.', '벽에 붙은 포스터, 하나씩 모으다 보니 이렇게 됐어요.', '어제는 연극 끝난 배우들이 와서 새벽까지 놀다 갔어요.', '연말이라 그런지 다들 마음이 들떴나 봐요.', '천천히 마셔요. 밤은 길어요.', '요새 잠은 잘 자요?', '자전거 타고 왔어요? 마셨으면 끌고 가요.', '눈 오는 날엔 역시 소주죠. 맥주도 좋고.', '저 지구본 조명, 다 켜면 꽤 근사해요.', '무슨 고민 있어요? 얼굴에 쓰여 있는데.', '대학로도 많이 변했죠. 그래도 여긴 그대로예요.', '계단 내려갈 때 조심해요. 얼었을 거예요.', '오늘 첫 잔이 제일 맛있는 법이에요.', '커튼 뒤가 주방이에요. 지금은 술만 돼요.', '새해 계획은 세웠어요?', '한가할 때 와 줘서 고마워요.'],
  order: ['뭐로 드릴까요? 참이슬이랑 한맥 있어요.', '오늘은 소주예요, 맥주예요?', '한 병에 오천 원이에요. 뭐 줄까요?', '시원한 걸로 하나 꺼내 줄게요.'],
  soju: ['참이슬 나왔어요. 첫 잔은 천천히!', '여기 참이슬요. 아주 차가워요.', '소주 좋죠. 자, 여기요.'], beer: ['한맥 나왔어요. 거품 넘치지 않게 따라요.', '시원한 한맥요. 막 꺼냈어요.', '맥주 한 병, 자 여기요.'],
  poor: ['어… 돈이 조금 모자라네요. 다음에 와서 마셔요.', '지갑이 가볍네요. 오천 원은 있어야 해요.', '외상은 안 돼요~ 벌어서 와요.'],
  sip: ['캬, 시원하죠?', '잘 마시네요!', '물도 좀 마셔 가면서 해요.', '속은 괜찮아요?'], empty: ['벌써 다 마셨어요? 한 병 더 줄까요?', '한 병 비웠네요. 더 필요하면 말해요.'],
  drunk: ['얼굴 빨개졌어요. 괜찮아요?', '어이쿠, 휘청하네요. 잠깐 쉬었다 마셔요.', '물 한 잔 줄까요? 취한 것 같은데.', '오늘은 이쯤 하는 게 어때요?', '눈이 풀렸어요, 손님.', '집에는 걸어갈 수 있겠어요? 자전거는 안 돼요!', '천장이 돌죠? 원래 울퉁불퉁한 거예요.'],
  siren: ['사이렌 소리 들었어요? 난 뭔 일인지 몰라요.'],
  fight: ['어어, 가게에서 싸우지들 마요!', '거기! 잔 깨지면 물어내야 해요!', '아이고, 저 손님 또 시작이네.', '밖에 나가서 해요, 밖에서!'],
  bye: ['벌써 가요? 조심히 가요!', '또 와요. 길 미끄러워요.', '잘 가요! 빙판 조심하고요.'],
  wanted: ['밖에 경찰이 서 있던데… 무슨 일 있어요?', '사이렌 소리 들려요? 난 아무것도 못 봤어요.', '여기 있는 동안은 숨 좀 돌려요.', '사고 친 건 아니죠? 얼른 정리하고 와요.'] }, last = {};
let chatT = 3;
export function say(k) { const L = SAY[k]; let i; do i = R() * L.length | 0; while (L.length > 1 && i === last[k]); last[k] = i; talk.say('owner', '사장님', L[i], () => toW(...out(own, [0, 1.98, 0]))); chatT = 13 + R() * 13; bar.said++; own.nod = 1; }
// ---------- 주문 ----------
let sel = 0, serve = null, sipT = -1, pourT = -1, chugT = -1 /* 병째 마시는 중 */, glassN = 0, sitK = 0, up = 0, from = null, idle = 0;
const KS = ['soju', 'beer'];
// 의뢰 자리: 냉장고 앞 여닫이 판을 사이에 두고 선다(방 좌표)
export const MEET = { x: 1.95, z: -3.30, yaw: -PI / 2 }, OM = [.98, -3.34], roomW = (x, y, z) => toW(x, y, z), roomA = () => A0, ownerHead = () => toW(...out(own, [0, 1.62, .04])), nod = () => { own.nod = 1; };
export function speak(t) { talk.say('owner', '사장님', t, () => toW(...out(own, [0, 1.98, 0]))); chatT = 16; own.nod = 1; }
function mark() { document.querySelectorAll('#menu [data-k]').forEach((b, i) => { b.classList.toggle('sel', i === sel); b.classList.toggle('low', cash.won < PRICE); }); $('#menu u').textContent = '가진 돈 ' + won(cash.won); }
function open() { if (serve || sipT >= 0 || pourT >= 0 || chugT >= 0) return; bar.menu = true; bike.hold = true; mark(); $('#menu').hidden = false; say('order'); }
function close() { bar.menu = false; $('#menu').hidden = true; if (bar.seat < 0) bike.hold = false; }
export function buy(i) { if (!bar.menu) return; sel = i; const k = KS[i]; if (cash.won < PRICE) { mark(); say('poor'); return; } cash.spend(PRICE); onMoney(-PRICE); close(); if (bar.seat < 0) sit(); bar.kind = ''; bar.left = 0; bar.broken = false; bar.uses = 0; glassN = 0; serve = { k, t: 0, s: 0 }; }
function sit() { const z = loc()[2]; let b = 0; SEATS.forEach((s, i) => { if (Math.abs(s - z) < Math.abs(SEATS[b] - z)) b = i; }); bar.seat = b; const p = loc(); from = [p[0], p[2], bike.face]; sitK = 0; up = 0; glassN = 0; idle = 0; bike.hold = true; bike.run = false; }
let loc = () => [0, 0, 0]; export const bindLoc = f => { loc = f; };
let kicked = false; export function stand(k = false) { if (bar.seat < 0 || up) return; kicked = k; if (bar.kind || serve) hero.pick = 1; if (bar.menu) close(); bike.hold = true; up = 1; bar.up = true; sipT = pourT = chugT = -1; you.done = false; }
const take = () => { if (serve) { bar.kind = serve.k; bar.left = DRINKS[serve.k].sips; bar.broken = false; bar.uses = 0; serve = null; } up = 0; bar.up = false; }; // 마시던 병(또는 방금 산 병)을 들고 일어선다
// 병째로 한 번에 넘기는 양: 잔으로 두 번 마신 만큼(걸어 다니며 마실 때도 같다)
export const gulp = () => { const n = Math.min(2, bar.left); bar.left -= n; glassN = Math.min(glassN, bar.left); drunk.add((bar.kind === 'soju' ? .12 : .05) * n); sound.gulp(); };
export const canChug = () => bar.seat >= 0 && !bar.menu && !serve && !up && sitK >= 1 && sipT < 0 && pourT < 0 && chugT < 0 && !!bar.kind && bar.left > 0;
export function chug() { if (canChug()) { idle = 0; chugT = 0; } }
function drink() { if (serve || up || sitK < 1 || sipT >= 0 || pourT >= 0 || chugT >= 0) return; idle = 0; if (!bar.kind || !bar.left) { open(); return; } if (glassN) sipT = 0; else { pourT = 0; } }
// 화면 단추·키가 부르는 곳
export function act() { if (bar.menu) return buy(sel); if (bar.seat >= 0) drink(); else if (bar.left) sit(); else open(); }
export function key(e) { const c = e.code; if (!bar.menu && bar.seat < 0) return false; if (/^(Meta|Control)/.test(c)) return false; if (['KeyM', 'KeyP', 'KeyH', 'KeyC', 'KeyT'].includes(c)) return false; if (e.repeat) return true;
  if (c === 'Escape') bar.menu ? close() : stand(); else if (c === 'KeyF' || c === 'Enter' && bar.menu) act(); else if (c === 'KeyQ') chug(); else if (c === 'Space') { bar.menu ? buy(sel) : drink(); } else if (bar.menu && /^(Digit|Numpad)[12]$/.test(c)) buy(+c.slice(-1) - 1); else if (bar.menu && /^(Arrow|Key[WASD]$)/.test(c)) { sel ^= 1; mark(); } if (c === 'Space' || c.startsWith('Arrow') || c === 'Enter' || c === 'Escape') e.preventDefault(); return true; }
export function reset() { if (bar.menu) close(); bar.seat = -1; take(); sipT = pourT = chugT = -1; you.done = false; bike.hold = false; talk.hide(); greeted = false; heard = law.siren > .015; for (const k in P) show(k, null); if (me) for (const m of me) m.visible = false; }
export const label = () => bar.menu ? '' : bar.seat < 0 ? bar.left ? '앉아서 마저 마시기' : '사장님께 주문하기' : serve || up || sitK < 1 ? '' : sipT >= 0 || pourT >= 0 || chugT >= 0 ? '' : bar.left ? `${DRINKS[bar.kind].name} 잔으로 마시기 · 남은 ${bar.left}${bar.kind === 'soju' ? '잔' : '모금'}` : '한 병 더 주문하기';
// ---------- 매 프레임 ----------
let heard = false /* 들어올 때 사이렌이 울리고 있었나 */, greeted = false, clock = 0, gl = null, bt = null;
export function step(dt, cam) { // pub.step 이 실내에서만 부른다(updateBike 다음)
  if (!me) return; clock += dt; for (const m of me) m.visible = true; const p = loc(), hall = p[1] > -.6 && p[0] > -.9, D = Math.hypot(p[0] - OX, p[2] - own.z); bar.near = bar.seat < 0 && hall && p[0] > 1.6 && p[0] < 2.8 && p[2] > -6.5 && p[2] < -3.75;
  if (!greeted && hall && p[0] > .1) { greeted = true; say(heard || law.siren > .015 ? 'siren' : law.stars && R() < .6 ? 'wanted' : 'hi'); own.nod = 2; } else if (greeted && D < 6 && hall && !bar.menu && !serve && !bar.meet && !talk.on && (chatT -= dt) < 0) say(law.stars && R() < .4 ? 'wanted' : drunk.a > .45 && R() < .6 ? 'drunk' : 'chat');
  seat(dt, p); owner(dt, p, D);
}
const G0 = z => [1.45, TOP, z - .13], B0 = z => [1.36, TOP, z + .17];
function seat(dt) {
  if (bar.seat < 0) { gl = bt = null; for (const k of ['jetS', 'jetB']) show(k, null); if (!serve) for (const k of ['soju', 'beer', 'soju1', 'soju0', 'beer2', 'beer1']) show(k, null); return; }
  const z = SEATS[bar.seat], face = -PI / 2; if (up) { up = up + dt / .7; if (up >= 2) { const w = toW(2.5, 0, z); Object.assign(bike, { x: w[0], y: w[1], z: w[2], wx: 0, wz: 0, vy: 0, v: 0, face: face + A0 }); bar.seat = -1; take(); bike.hold = false; if (!kicked) say('bye'); return; } } else sitK = Math.min(1, sitK + dt / .9);
  const k = up ? 1 - ss(up - 1) : ss(sitK), kz = up ? 1 : ss(sitK / .6), kx = up ? k : ss((sitK - .4) / .6), ex = up ? 2.5 : from[0], ez = up ? z : from[1], w = toW(ex + (SX - ex) * kx, 0, ez + (z - ez) * kz); Object.assign(bike, { x: w[0], y: w[1], z: w[2], wx: 0, wz: 0, vy: 0, v: 0, air: false, slope: 0 }); const fa = up ? face + A0 : from[2]; bike.face = fa + wrap(face + A0 - fa) * k; if (sitK < 1 && !up) bike.yaw += wrap(face + A0 + .32 - bike.yaw) * Math.min(1, dt * 4);
  if (bar.left && sipT < 0 && pourT < 0 && chugT < 0 && !up && !bar.menu && (idle += dt) > 14) drink(); // 가만히 있으면 알아서 한 모금
}
export function pose(dt) { // poseHero 다음: 앉은 자세와 손·잔·병
  if (bar.seat < 0) return; const z = SEATS[bar.seat], k = up ? 1 - ss(up - 1) : ss(sitK), y = you, q = y.q, D = DRINKS[bar.kind], g0 = G0(z), b0 = B0(z); const p = loc(); Object.assign(y, { x: p[0], y: p[1], z: p[2], a: bike.face - A0 }); q[7] = 0; q[8] = q[9] = 1.12; q[8] = 1.18; q[10] = 1.24; q[11] = 1.06; q[12] = 1; q[13] = 0; q[14] = .055; q[15] = 1;
  const br = Math.sin(clock * 1.5) * .008; let lean = .13 + br + drunk.lean * .5, tr = into(y, [1.56, TOP + .055, z - .20]), tl = into(y, [1.54, TOP + .055, z + .15]); gl = D ? { p: g0, tilt: 0 } : null; bt = D ? { p: b0, tilt: 0 } : null; let jet = 0;
  if (D && pourT >= 0) { const t = pourT += dt; const a = ss(t / .45), l = ss((t - .45) / .5), ti = ss((t - .75) / .35) * (1 - ss((t - 1.95) / .3)), dn = ss((t - 2.15) / .5), n = bar.kind === 'soju' ? .214 : .25, th = -1.95 * ti, end = 1 - ss((t - 2.6) / .4); // 병을 잔 쪽(-z)으로 기울인다
    const hov = [g0[0], g0[1] + D.H + .06 + n * -Math.cos(1.95), g0[2] + Math.sin(1.95) * n]; bt.p = mix(b0, hov, l * (1 - dn)); bt.tilt = th; lean += .05 * l * (1 - dn); if (t > 1.15 && t < 2.0) { jet = 1; if (!glassN) sound.pour(); glassN = D.per; } tl = mix(tl, into(y, [bt.p[0] + .045, bt.p[1] + Math.cos(th) * .1, bt.p[2] + Math.sin(th) * .1]), Math.min(a, end)); if (t > 3) { pourT = -1; sipT = 0; } }
  if (D && sipT >= 0) { const t = sipT += dt, a = ss(t / .45), l = ss((t - .45) / .7), dn = ss((t - 2.05) / .7), e = ss((t - 2.75) / .4), m = l * (1 - dn), dr = ss((t - 1.1) / .4) * (1 - ss((t - 1.85) / .3)); lean += m * (-.10 - .10 * dr); q[6] = lean; const M0 = mouth(y), th = m * 1.05 + dr * .55, u = [Math.sin(th), Math.cos(th)], tg = [M0[0] - .010 - 0 + -u[0] * D.H, M0[1] - .004 - u[1] * D.H, M0[2]]; gl.p = mix(g0, tg, m); gl.p[1] += Math.sin(PI * m) * .02; gl.tilt = th; const gr = [gl.p[0] + u[0] * D.grip + .02, gl.p[1] + u[1] * D.grip, gl.p[2] - .034]; tr = mix(tr, into(y, gr), a * (1 - e));
    if (t > 1.6 && !y.done) { y.done = true; glassN--; bar.left--; drunk.add(bar.kind === 'soju' ? .12 : .05); sound.gulp(); } if (t > 3.15) { sipT = -1; y.done = false; idle = 0; if (!bar.left) say('empty'); else if (drunk.a > .45 ? R() < .5 : R() < .3) say(drunk.a > .45 ? 'drunk' : 'sip'); } }
  if (D && chugT >= 0) { const t = chugT += dt, a = ss(t / .4), l = ss((t - .4) / .7), dn = ss((t - 2.35) / .65), end = ss((t - 3) / .35), m = l * (1 - dn), H = bar.kind === 'soju' ? .214 : .25; lean -= .12 * m; q[6] = lean; const M0 = mouth(y), th = m * 1.62 + ss((t - 1.1) / .5) * (1 - ss((t - 2.2) / .3)) * .30, u = [Math.sin(th), Math.cos(th)]; // 왼손으로 병을 들어 입에 대고 젖힌다
    bt.p = mix(b0, [M0[0] - .012 - u[0] * H, M0[1] - u[1] * H, M0[2]], m); bt.p[1] += Math.sin(PI * m) * .03; bt.tilt = th; bt.yaw = PI / 2 * a * (1 - end); tl = mix(tl, into(y, [bt.p[0] + u[0] * .1, bt.p[1] + u[1] * .1, bt.p[2] + .036]), a * (1 - end));
    if (t > 1.6 && !y.done) { y.done = true; gulp(); } if (t > 2.05 && y.done === true) { y.done = 2; sound.gulp(); } if (t > 3.4) { chugT = -1; y.done = false; idle = 0; if (!bar.left) say('empty'); else if (R() < .4) say(drunk.a > .45 ? 'drunk' : 'sip'); } }
  q[6] = lean; arm(y, 1, reach(y, 'hr', tr, dt, 26)); arm(y, -1, reach(y, 'hl', tl, dt, 26)); const s = hero.q; for (let i = 0; i < 16; i++) s[i] += (q[i] - s[i]) * k; s[16] = 0; hero.K[3] *= 1 - k; hero.am *= 1 - k; hero.guard = 0;
  const up0 = up ? null : 1; for (const n of KS) show(n, D && n === bar.kind && up0 ? bt.p : serve && serve.k === n ? serve.b : null, D && n === bar.kind ? bt.tilt : 0, D && n === bar.kind ? bt.yaw || 0 : 0); // 앞으로 기울이는 축: 병은 z, 잔은 x 쪽
  const gk = D ? bar.kind + glassN : serve ? serve.k + '0' : ''; for (const n of ['soju1', 'soju0', 'beer2', 'beer1', 'beer0']) if (n !== 'beer0' || gk === n || own.act !== 'dry') show(n, n === gk && up0 ? (D ? gl.p : serve.g) : null, D ? gl.tilt : 0, D ? PI / 2 : 0); const jy = bt && jet ? g0[1] + .012 : 0; show(bar.kind === 'beer' ? 'jetB' : 'jetS', jet ? [g0[0], jy, g0[2]] : null, 0, 0, D ? D.H + .05 : 1); show(bar.kind === 'beer' ? 'jetS' : 'jetB', null); }
function owner(dt, p, D) {
  const o = own, q = o.q, z = bar.seat >= 0 ? SEATS[bar.seat] : null; o.y = 0; q[12] = 1; q[14] = 0; q[15] = 0; if (bar.near && !serve) o.tz = cl(p[2], -5.7, -4.3); if (z !== null) o.tz = cl(z + (serve ? 0 : .12), -5.85, -4.35); else if (!bar.near && (o.w = (o.w || 0) - dt) < 0) { o.w = 9 + R() * 14; o.tz = -4.4 - R() * 1.2; }
  const meet = bar.meet && !serve && z === null; if (meet) { o.tz = OM[1]; if (bar.cut) o.z = OM[1]; } o.x = OX + (OM[0] - OX) * ss((o.z + 4.2) / .7);
  const dz = o.tz - o.z, v = Math.abs(dz) > .04 ? Math.sign(dz) * Math.min(serve || meet ? 1.1 : .6, Math.abs(dz) * 3 + .1) : 0; o.z += v * dt; o.am += ((v ? .42 : 0) - o.am) * Math.min(1, dt * 8); o.ph += Math.abs(v) * dt * 4.8;
  let want = PI / 2; if (D < 7 && p[1] > -1.5) want = Math.atan2(p[0] - o.x, p[2] - o.z); want = PI / 2 + cl(wrap(want - PI / 2), -.95, .95); let lean = .05 + .008 * Math.sin(clock * 1.4), hr = null, hl = null, rag = null, dg = null;
  if (o.nod > 0) { o.nod = Math.max(0, o.nod - dt * 1.3); const n = o.nod > 1 ? o.nod - 1 : o.nod; lean += (o.nod > 1 ? .30 : .07) * Math.sin(PI * n); }
  if (serve) { const s = serve; if (Math.abs(dz) < .12 && sitK >= .8 || s.t > .01) s.t += dt; const t = s.t, b0 = B0(z), g0 = G0(z), turn = ss(t / .5) * (1 - ss((t - .95) / .5)); want = PI / 2 + turn * 2.3; const grab = into(o, [o.x - .36, 1.28, o.z + .1]);
    const c = [-.12, 1.14, .30], c2 = [.12, 1.12, .30], pb = ss((t - 1.55) / .55), rb = ss((t - 2.25) / .4), pg = ss((t - 2.3) / .55), rg = ss((t - 3.0) / .35); const hb = into(o, [b0[0] - .045, b0[1] + .1, b0[2]]), hg = into(o, [g0[0] - .05, g0[1] + .04, g0[2]]); hr = turn > .5 ? grab : mix(mix(c, hb, pb), [-.2, 1.13, .3], rb); hl = turn > .5 ? [.14, 1.1, .26] : mix(mix(c2, hg, pg), [.2, 1.13, .3], rg); lean += .30 * Math.max(pb * (1 - rb), pg * (1 - rg)); q[6] = lean;
    const H1 = out(o, o.hr || c), H2 = out(o, o.hl || c2), f = axes(o).f; s.b = t < .7 ? null : pb >= 1 ? b0 : [H1[0] + f[0] * .045, H1[1] - .1, H1[2] + f[2] * .045]; s.g = t < .7 ? null : pg >= 1 ? g0 : [H2[0] + f[0] * .05, H2[1] - .04, H2[2] + f[2] * .05]; if (t > 2.1 && !s.c1) { s.c1 = 1; sound.clink(.6); } if (t > 2.85 && !s.c2) { s.c2 = 1; sound.clink(1); } if (t > 3.35) { bar.kind = s.k; bar.left = DRINKS[s.k].sips; glassN = 0; say(s.k); serve = null; o.act = 'rest'; o.t = 5; pourT = -1; } }
  else if (meet && !v) { o.act = 'rest'; o.t = 3; const s = Math.sin(clock * 3.1), w = Math.sin(clock * 4.3), g = ss(Math.sin(clock * 1.5) * 2 + .6); hl = into(o, [1.36, 1.02, o.z - .17]); lean += .04; // 왼손은 여닫이 판을 짚고
    if (bar.cut === 2) { hr = [-.17 + .05 * s, 1.20 + .07 * w, .33 + .03 * Math.sin(clock * 2.3)]; lean += .045 * Math.max(0, Math.sin(clock * 2.1)); } else if (bar.cut) hr = into(o, [1.36, 1.02, o.z + .15]); else hr = mix([-.21, 1.16, .27], [-.23, 1.42 + .055 * Math.sin(clock * 9), .33 + .05 * Math.sin(clock * 9)], g); } // 말할 때는 손짓, 기다릴 때는 이리 오라고 부른다
  else { if ((o.t -= dt) < 0) { o.act = ['dry', 'wipe', 'rest'][R() * 3 | 0]; o.t = 7 + R() * 8; } if (v && o.act !== 'dry') o.act = 'rest';
    if (o.act === 'dry') { const a = clock * 5; hl = [.05, 1.10, .29]; hr = [-.075 + Math.cos(a) * .018, 1.15 + Math.sin(a) * .022, .30]; const H = out(o, o.hl || hl), f = axes(o); if (glassN < 0 || bar.kind !== 'beer' || glassN) dg = [H[0] + f.f[0] * .03 - f.s[0] * .05, H[1] - .03, H[2] + f.f[2] * .03 - f.s[2] * .05]; rag = 1; }
    else if (o.act === 'wipe') { const a = clock * 3.4, sh = Math.sin(clock * .5) * .08; lean += .13; hr = into(o, [1.32 + Math.sin(a) * .06, TOP + .055, o.z + .24 + sh + Math.cos(a) * .10]); hl = into(o, [1.21, TOP + .05, o.z - .2]); rag = 1; if (bar.seat >= 0) { o.act = 'dry'; } }
    else { hr = into(o, [1.2, TOP + .05, o.z + .15]); hl = into(o, [1.2, TOP + .05, o.z - .15]); lean += .05; if (talk.on && talk.who === 'owner') { hr = [-.17 + .03 * Math.sin(clock * 3.1), 1.20 + .05 * Math.sin(clock * 4.3), .33]; } } }
  o.a += wrap(want - o.a) * Math.min(1, dt * (serve ? 9 : 5)); q[6] += (lean - q[6]) * Math.min(1, dt * 10); arm(o, 1, reach(o, 'hr', hr, dt, 10)); arm(o, -1, reach(o, 'hl', hl, dt, 10));
  if (rag) { const H = out(o, o.hr), f = axes(o).f; show('rag', [H[0] + f[0] * .02, H[1] - (o.act === 'wipe' ? .035 : .01), H[2] + f[2] * .02], 0, o.a); } else show('rag', null); if (dg) show('beer0', dg, .25, o.a); else if (!(serve && serve.k === 'beer') && !(bar.kind === 'beer' && !glassN)) show('beer0', null); drawOwner(); }
