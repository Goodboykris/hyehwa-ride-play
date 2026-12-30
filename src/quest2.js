// 교수의 부탁: 동료 교수가 새로 뽑은 비싼 차를 국제관 지하주차장에서 훔쳐, 매번 다른 큰길 옆에서 기다리는 교수에게 넘긴다
// 경비원의 손전등을 피해 차 문을 따고(경보 눈금), 흠집 없이 몰고 가고, 신고가 들어갔으면 경찰을 따돌린 뒤에만 넘길 수 있다
import { bike, keys } from './bike.js';
import { hero, kit } from './fight.js';
import { law, copSees } from './police.js';
import { report } from './report.js';
import { cash } from './cash.js';
import { ch } from './chase.js';
import { gather, deepest, sweep } from './phys.js';
import { H, blocked } from './world.js';
import { sound } from './sound.js';
import { talk } from './talk.js';
import { pub } from './pub.js';
import { scene as cut } from './scene.js';
import { seek, loc } from './truck.js';
import { veh } from './car.js';
import { own, recycle, parkedOf } from './traffic.js';
import { garAt, PIL } from './garhole.js';
import { coupe, garXZ, garAB, INDOOR } from './garcars.js';
import { quest } from './quest.js';
import { guard } from './guard.js';
import { prof } from './prof.js';
const KEY = 'ride-quest2', $ = s => document.querySelector(s), hyp = Math.hypot, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), won = v => '₩' + v.toLocaleString('ko-KR');
export const PAY = 300000, CLEAN = 100000, PICK = 7 /* 문 따는 데 드는 초(쉬지 않고) */;
const GATE = { x: -49.6, z: -12.6, d: [.75, -.661] } /* 정문 앞 광장: 교수가 선 자리와 바라보는 쪽 */, STAND = 1.3 /* 마주 선 거리 */;
export const heist = { st: 0 /* 0 없음, 1 훔치러 가는 중, 2 몰고 가는 중, 3 넘기는 장면 */, done: 0, p: 0, alarm: 0, cond: 100, clean: true, near: false, pulling: false, btn: false, msg: '', msgT: 0, home: null, drop: null, build, step, draw, hud, tense: 0, dip: 0 /* 1인칭 눈높이를 낮추는 만큼 */, get offer() { return offer(); }, get goal() { return goal(); }, get ring() { return ring(); } };
let wait = 0, siren = 0, honk = 0, yell = 0, warned = 0, grace = 0, stare = 0, eye = 0, low = 0, out = true, gone = false, posted = false, lost = false, revved = false, call = 4, tick = 0, bleep = 0, nag = 0, hid = false, shown = '', C = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([heist.st === 3 ? 3 : heist.st ? 1 : 0, heist.done, Math.round(heist.cond), heist.clean ? 1 : 0])); } catch { /* 저장 불가 */ } };
try { const [a, b, c, d] = JSON.parse(localStorage.getItem(KEY) || '[0,0]'); heist.st = a === 3 ? 3 : a ? 1 : 0; if (a === 3) { heist.cond = c || 100; heist.clean = !!d; } heist.done = b | 0; } catch { /* 처음 */ }
const note = (k, t) => { heist.msg = k; heist.msgT = t; }, free = () => !cut.on && !pub.in && !hero.dead;
const OPEN = new URLSearchParams(location.search).has('q2') /* 주소에 ?q2 를 붙이면 간판 일을 안 했어도 교수가 나온다 */;
const offer = () => heist.st === 0 && (quest.done > 0 || OPEN) && quest.st === 0 && wait < 0 && !cut.on; // 간판 일을 한 번 해내야 소문이 난다
// ---------- 차 ----------
const car = () => own.find(c => c.home === coupe) || null;
const body = () => C ? { x: C.cx, z: C.cz, hx: C.hx, hz: C.hz } : { x: coupe.x, z: coupe.z, hx: coupe.dx, hz: coupe.dz };
function bring() { const c = car(); if (!c || bike.car === c || veh.job?.c === c) return false; c.keep = false; recycle(c, bike); coupe.lock = true; coupe.st = INDOOR; C = null; return true; } // 차를 주차장 제자리로
const level = () => garAt(bike.x, bike.z, bike.y) !== null, inside = () => level() && garAB(bike.x, bike.z)[1] < 12.5;
// ---------- 이야기 장면: 교수와 마주 선 두 사람을 어디서든 찍는다 ----------
const SHOT = { // [앞(교수→주인공), 옆, 높이]: cam, to, at, 화각
  wide: [[.65, 3.4, 1.58], [.65, 2.9, 1.54], [.65, 0, 1.22], 42], over: [[2.35, .66, 1.76], [2.2, .60, 1.74], [0, .02, 1.50], 34], face: [[1.12, .62, 1.62], [1.02, .55, 1.61], [0, 0, 1.55], 34], hero: [[-.85, .62, 1.74], [-.75, .56, 1.73], [STAND, 0, 1.47], 34], side: [[.45, 2.5, 1.50], [.45, 2.25, 1.49], [.25, 0, 1.36], 36] };
function shots(lines, P, D) {
  const y = H(P[0], P[1]), at = (f, s, h, k) => [P[0] + D[0] * f + D[1] * s * k, y + h, P[1] + D[1] * f - D[0] * s * k], clear = k => { const a = at(...SHOT.wide[2], k), b = at(...SHOT.wide[0], k); return sweep(...a, ...b, .15); }, k = clear(1) >= clear(-1) ? 1 : -1;
  const pull = (a, c) => { const t = sweep(...a, ...c, .14); return t >= 1 ? c : c.map((v, i) => a[i] + (v - a[i]) * Math.max(.3, t)); }, mid = ['over', 'hero', 'face', 'side'], n = lines.length, s = at(STAND, 0, 0, k); s[1] = H(s[0], s[2]);
  const r = lines.map((text, i) => { const [c, t, a, fov] = SHOT[i === 0 ? 'wide' : i === n - 1 ? 'face' : mid[(i - 1) % 4]], A = at(...a, k); return { who: '교수', text, cam: pull(A, at(...c, k)), to: pull(A, at(...t, k)), at: A, fov }; });
  r.stand = [...s, Math.atan2(-D[0], -D[1])]; return r; }
function accept() {
  const L = !heist.done ? ['저기, 잠깐만요. 이쪽으로 좀 와 봐요.', '소문 들었어요. 이 동네에서 곤란한 일은 그쪽을 찾으면 된다면서요?', '난 여기 교수인데… 내 동료 교수가 얼마 전에 차를 새로 뽑았어요. 아주, 아주 비싼 걸로.', '점심때마다 그 자랑이에요. 매일. 그래서 말인데… 그 차, 나한테 가져와요.', '국제관 지하주차장 맨 안쪽, 빨간 쿠페예요. 경비원이 손전등을 들고 도니까 불빛을 피해요.', '문은 천천히 따고요. 서두르면 경보가 울려요. 경비원이 신고하면 끝이에요.', '흠집 없이 가져오면 삼십만 원. 아, 경찰은 절대 달고 오지 말고요.'] : ['또 만났네요. 이쪽으로 와요.', '그 양반, 보험금 받아서 똑같은 차를 또 뽑았어요. 그것도 같은 색으로.', '자리도 그대로예요. 경비원만 더 예민해졌고요.', '하던 대로 부탁해요. 조용히, 흠집 없이.'];
  const S = shots(L, [GATE.x, GATE.z], GATE.d); S[0].walk = [S.stand.slice(0, 3)]; cut.play({ shots: S, done: () => { begin(); cut.card('동료 교수의 새 차', '교수의 부탁'); } }); }
function clear() { heist.p = heist.alarm = 0; heist.cond = 100; heist.clean = true; siren = yell = warned = grace = stare = 0; gone = posted = revved = false; heist.drop = null; guard.calm(); }
function begin() { bring(); clear(); prof.call = false; heist.st = 1; coupe.lock = true; save(); }
function lose() { heist.st = 1; clear(); lost = true; hid = true; note('fail', 99); prof.hide(); law.clearPosts(); save(); }
// ---------- 문 따기 ----------
const SIDE = .95 + .40, LOCK = -.34; // 운전석 문손잡이 앞
function door() { const b = body(); return [b.x + b.hx * LOCK + b.hz * SIDE, b.z + b.hz * LOCK - b.hx * SIDE, Math.atan2(-b.hz, b.hx)]; }
const can = () => heist.st === 1 && bike.walk && free() && !bike.air && !veh.job && !['down', 'up', 'hurt'].includes(hero.st) && Math.abs(bike.y - (C ? C.fy ?? bike.y : coupe.fy)) < 1.2 && hyp(bike.x - door()[0], bike.z - door()[1]) < 1.05;
const stop = () => { if (!heist.pulling) return; heist.pulling = false; bike.hold = false; if (hero.act === pick) hero.act = null; };
function pick() { const { P } = kit, t = performance.now() * .001, j = Math.sin(t * 23) * .03; P[12] = P[15] = 1; P[0] = -.98 + j; P[1] = -.82 - j; P[2] = -.78 - j; P[3] = -.92 + j; P[4] = .16; P[5] = -.20; P[6] = .42; P[7] = .06 * Math.sin(t * .8); P[8] = .82; P[9] = .52; P[10] = 1.30; P[11] = 1.05; } // 무릎을 굽히고 자물쇠를 들여다본다
function crouch() { const { P } = kit; P[12] = P[15] = 1; P[0] = -.62; P[1] = -.50; P[2] = -1.15; P[3] = -1.05; P[4] = .10; P[5] = -.10; P[6] = .52; P[8] = 1.42; P[9] = 1.15; P[10] = 2.25; P[11] = 2.15; } // 쪼그려 숨는다
function pull(dt) {
  const ok = can(), held = ok && (heist.btn || !!keys.KeyF); heist.near = ok; if (!ok && !heist.pulling && !heist.p && !heist.alarm) return;
  if (held && !heist.pulling) { heist.pulling = true; hero.act = pick; hero.pick = 0; bike.run = false; } else if (!held) stop();
  if (!held) { if (!yell) heist.alarm = Math.max(0, heist.alarm - dt * .40); return; }
  bike.hold = true; const [x, z, yaw] = door(), e = Math.min(1, dt * 8); bike.x += (x - bike.x) * e; bike.z += (z - bike.z) * e; bike.face += wrap(yaw - bike.face) * Math.min(1, dt * 10); if (!bike.tp) bike.yaw += wrap(yaw - bike.yaw) * Math.min(1, dt * 6);
  const a = heist.p; heist.p = Math.min(1, a + dt / PICK * (yell ? 1.6 : 1)); if ((tick -= dt) < 0) { tick = .10 + Math.random() * .22; sound.tick(heist.p); }
  if (!yell) { heist.alarm += dt * (.25 + .15 * a); for (const n of [.3, .6, .85]) if (a < n && heist.p >= n) { sound.clink(.45); heist.alarm += .13; ch.shake += .4; } if (heist.alarm > .5 && (bleep -= dt) < 0) { bleep = .42 - .30 * cl(heist.alarm * 2 - 1); sound.warn(heist.alarm); } }
  if (heist.p >= 1) return open(); if (heist.alarm >= 1 && !yell) { heist.alarm = 1; siren = 18; caught('어? 저 소리 뭐야? 거기 누구야!'); } }
function caught(t) { // 경비원이 알아챘다: 달려오면서 신고한다
  if (yell) return; yell = 1; stare = 0; heist.clean = false; sound.sting(); ch.shake += 2; guard.chase(() => C && bike.car === C ? [C.cx, C.cz] : [bike.x, bike.z]); report.loc = garXZ(4, 21); talk.say('wit', '경비원', t, guard.mouth); if (law.stars && !law.hid) report.onShop?.(); else report.shop(report.loc, '국제관 지하주차장', '경비원'); }
function open() { // 땄다: 바로 올라탄다. 넘길 곳은 이때 정해진다
  stop(); heist.st = 2; heist.p = 0; if (!yell) heist.alarm = 0; heist.near = false; heist.cond = 100; coupe.lock = false; heist.clean = !yell && !law.stars; sound.clink(1.2); sound.door(.7); const c = car(); veh.near = { ref: c || coupe, how: c ? 1 : 2, driver: false, side: 1, name: '차' }; veh.take(); C = car(); if (C) { C.keep = true; C.seed = 2; C.dent = 0; } note('go', 7); place(); save(); }
function place() { // 큰길 옆 빈자리에 차 댈 곳을 잡고, 교수는 인도 쪽에 선다
  const { c } = seek(), y = H(c.x, c.z), h = [c.hx, c.hz], ok = (x, z) => { if (blocked(x, z) || Math.abs(H(x, z) - y) > .5) return false; gather(x, z, .8, H(x, z) + .35, H(x, z) + 1.7, null, null); return deepest(x, z, .36) < .02; }; let P = null, D = null;
  for (const [l, f] of [[-2.35, .4], [-2.35, -1.6], [-2.35, 2.2], [-2.9, 0], [-1.9, .6], [.72, -3.4], [-.1, -4.2]]) { const w = loc(c, [l, f]); if (!ok(...w)) continue; for (const k of [1, -1]) if (ok(w[0] + h[0] * k * STAND, w[1] + h[1] * k * STAND)) { P = w; D = [h[0] * k, h[1] * k]; break; } if (P) break; }
  if (!P) { P = loc(c, [.72, -3.35]); D = [-h[0], -h[1]]; } heist.drop = { x: c.x, z: c.z, y, P, D }; prof.place(P[0], P[1], Math.atan2(c.x - P[0], c.z - P[1])); prof.call = true; }
// ---------- 넘기기 ----------
function deliver() {
  heist.st = 3; save(); const { P, D } = heist.drop, c = Math.round(heist.cond), clean = heist.clean; veh.out(true); if (C) { C.vx = C.vz = C.w = 0; C.want = false; } talk.hide(); prof.look = null;
  cut.play({ shots: shots(['왔네요! 진짜로 가져왔어. 이쪽으로요.', c >= 97 ? '세상에… 흠집 하나 없네. 역시 소문대로예요.' : c >= 70 ? '음, 여기 살짝 긁혔는데… 뭐, 이 정도면 닦으면 되겠죠.' : c >= 40 ? '문짝이 왜 이래요? 약속한 돈에서 뺄게요.' : '이게… 그 차 맞아요? 반은 고철인데. 가져온 게 용하네요.', clean ? '아무도 신고를 안 했다고요? 완벽해요. 조금 더 넣었어요.' : '아까부터 사이렌이 울리던데, 그쪽 때문이죠? 따돌리고 온 건 인정할게요.', '내일 점심시간이 기대되네요. 자, 약속한 돈. 우린 모르는 사이인 겁니다.'], P, D), done: paid }); }
function paid() { // 이야기 도중에 게임을 껐다 켜도 돈은 받는다
  const c = Math.round(heist.cond), v = Math.round((PAY * c / 100 + (heist.clean ? CLEAN : 0)) / 1000) * 1000, clean = heist.clean; heist.st = 0; heist.done++; heist.drop = null; wait = 60; coupe.lock = true; hid = true; if (C) prof.look = [C.cx, C.cz]; prof.call = false; law.clearPosts(); guard.calm(); save(); cash.spend(-v); cash.onPick?.(v); cut.card('의뢰 완료', `차 상태 ${c}%${clean ? ' · 신고 없음' : ''}`, won(v)); }
const ring = () => pub.in || cut.on || hero.dead ? null : offer() && !law.stars ? heist.home : heist.st === 2 && heist.drop && C && bike.car === C && !law.stars ? [heist.drop.x, heist.drop.y, heist.drop.z] : null;
function goal() { if (pub.in || hero.dead || cut.on || heist.pulling) return null; if (heist.st === 1) { if (inside()) { const b = body(); return [b.x, b.z, coupe.fy + 1.75]; } const [x, z] = garXZ(5.9, 15); return [x, z, 64.4]; } if (heist.st === 2 && C) return bike.car === C || veh.job?.c === C ? heist.drop && [heist.drop.x, heist.drop.z, heist.drop.y + 2.4] : [C.cx, C.cz, (C.fy ?? bike.y) + 1.9]; return null; }
// ---------- 매 프레임 ----------
function step(dt) {
  quest.busy = heist.st > 0; heist.msgT -= dt; wait -= dt; grace -= dt; if (heist.msg === 'fail' && heist.msgT > 8 && !hero.dead) heist.msgT = 7;
  C = car(); if (heist.st === 3 && !cut.on) return paid(); if (heist.st && hero.dead) { stop(); if (heist.st === 2) lose(); }
  if (heist.st !== 2 && C && (lost ? !hero.dead : heist.st === 0 && hyp(C.cx - bike.x, C.cz - bike.z) > 70) && bring()) lost = false; // 넘긴 차·놓친 차는 안 보이는 데서 제자리로 돌아간다
  gatekeep(dt); if (pub.in) stop(); else pull(dt); if (heist.st === 1) sneak(dt); if (heist.st === 2) drive(dt); if (heist.st !== 1 && hero.act === crouch) hero.act = null; guard.low = low > .2 && heist.st === 1;
  if (siren > 0) { siren -= dt; const b = body(), d = hyp(b.x - bike.x, b.z - bike.z); if ((honk -= dt) < 0) { honk = .64; sound.honk(cl(1.1 - d / 110)); } if (!C) coupe.st = siren > 0 && honk > .30 ? .3 : INDOOR; else if (bike.car !== C) C.st = siren > 0 && honk > .30 ? 0 : INDOOR; }
  if (yell && hyp(guard.x - bike.x, guard.z - bike.z) > 48) { guard.calm(); if (heist.st === 1 && !report.owner) { yell = warned = 0; heist.alarm = 0; siren = 0; if (!C) coupe.st = INDOOR; } } // 멀리 달아나면 경비원도 제자리로 돌아간다
  if (law.stars && heist.st) heist.clean = false; let k = 0; if (heist.pulling || heist.alarm > .3) k = .15 + .75 * heist.alarm; if (stare > .2 || yell && heist.st === 1) k = Math.max(k, .8); if (heist.st === 2 && law.stars) k = Math.max(k, law.hid ? .45 : .8); heist.tense = pub.in || cut.on ? 0 : k; heist.dip += ((hero.act === crouch ? .56 : hero.act === pick ? .22 : 0) - heist.dip) * Math.min(1, dt * 7); panel(); }
function gatekeep(dt) { // 정문의 교수
  if (heist.st === 0) { const at = heist.home, away = hyp(bike.x - prof.x, bike.z - prof.z); if (hid) { if (prof.on && away > 70) prof.hide(); if (!prof.on) hid = false; } else if (offer() && !prof.on) { prof.place(GATE.x, GATE.z, Math.atan2(...GATE.d)); prof.call = true; } else if (quest.st && prof.on && away > 45) prof.hide();
    if (hid || !prof.on || !offer() || !free()) return; const d = hyp(at[0] - bike.x, at[2] - bike.z); if (d > 1.7) out = true; if (law.stars) return; if (d < 1.15 && out && bike.walk && !bike.air && !veh.job) { out = false; talk.hide(); accept(); return; } if (d < 2.6 && !bike.walk && Math.abs(bike.v) < 2.5 && (nag -= dt) < 0) { nag = 9; talk.say('wit', '교수', '잠깐 내려서 얘기합시다.', prof.mouth); } else if (d < 13 && d > 1.7 && !talk.on && (call -= dt) < 0) { call = 20; talk.say('wit', '교수', heist.done ? '어, 마침 잘 만났네요. 잠깐 이쪽으로요.' : '저기요! 혹시 그쪽이… 소문의 그 해결사 맞죠?', prof.mouth); } return; }
  if (heist.st === 1 && prof.on && hyp(bike.x - prof.x, bike.z - prof.z) > 45) prof.hide(); }
const cover = () => { for (const p of parkedOf(bike.x, bike.z)) if (p.fy !== undefined && near2(p.x, p.z, p.dx, p.dz, p.half)) return true; for (const c of own) if (c.fy !== undefined && near2(c.cx, c.cz, c.hx, c.hz, c.half)) return true; const [a, b] = garAB(bike.x, bike.z); return PIL.some(p => hyp(a - p[0], b - p[1]) < 1.05); };
const near2 = (x, z, hx, hz, half) => { const a = bike.x - x, b = bike.z - z, f = Math.abs(a * hx + b * hz), s = Math.abs(a * hz - b * hx); return f < half + 1 && s < 1.95; };
function sneak(dt) { // 주차장 안: 가만히 있으면 차나 기둥 뒤로 몸을 낮춘다. 불빛에 걸리면 한 번은 경고, 그다음은 신고
  const in_ = inside() && bike.walk && free(), still = in_ && !heist.pulling && !bike.air && !hero.st && !veh.job && hyp(bike.wx, bike.wz) < .25; if ((eye -= dt) < 0) { eye = .15; if (still && !(low > 0 || cover())) low = -1; else if (low < 0) low = 0; } if (still && low >= 0) low += dt; else if (!still) low = 0;
  if (low > .2 && !hero.act) hero.act = crouch; else if (low <= .2 && hero.act === crouch) hero.act = null;
  if (heist.pulling && grace < 0 && copSees()) { grace = 6; heist.clean = false; law.crime(); }
  const seen = in_ && guard.sees && !yell; if (!seen || grace > 0) { stare = Math.max(0, stare - dt * .8); return; } stare += dt; if (heist.pulling || heist.p > 0 && heist.near) { if (stare > .55) caught('이봐! 차에서 손 떼! 경찰 부른다!'); return; }
  if (stare < (warned ? 1.1 : 1.5)) return; if (warned) return caught('나가라고 했죠! 거기 서요, 신고합니다!'); warned = 1; stare = 0; grace = 5; guard.halt(4.6); sound.warn(.2); talk.say('wit', '경비원', '저기요, 여기 아무나 들어오면 안 돼요. 나가 주세요.', guard.mouth); }
function harm(v) { heist.cond = Math.max(15, heist.cond - v); if (C) C.seed = 2 + (1 - heist.cond / 100) * .95; }
function drive(dt) {
  if (posted && !law.stars) { posted = false; law.clearPosts(); } // 따돌리면 길목 순찰도 풀린다
  const on = bike.car === C; if (!C) return lose(); if (C.dent > 0) { if (C.dent > 1.8) harm((C.dent - 1) * 1.7); C.dent = 0; } if (on && !revved) { revved = true; sound.rev(); }
  const [gx, gz] = garXZ(4, 6), far = level() ? 0 : hyp(bike.x - gx, bike.z - gz); if (!gone) { if (!yell && on && Math.abs(bike.v) > 1 && guard.sees) { stare += dt; if (stare > .6) caught('어? 저 차… 교수님 차 아냐? 거기 서요!'); } else stare = Math.max(0, stare - dt); if (far > 55) { gone = true; siren = 0; stare = 0; if (!yell) note('clean', 6); } }
  if (law.stars && !posted) { posted = true; law.posts(law.along([bike.x, bike.z], [heist.drop.x, heist.drop.z])); } // 길목 순찰은 신고가 접수된 뒤에만
  const d = hyp(heist.drop.x - bike.x, heist.drop.z - bike.z); if (law.stars) { if (on && d < 12 && (nag -= dt) < 0) { nag = 8; talk.say('wit', '교수', '경찰을 달고 오면 어떡해요! 떼고 와요, 빨리!', prof.mouth); } return; } if (on && !veh.job && d < 2.9 && Math.abs(bike.v) < 1.3 && free()) deliver(); }
function draw(dt, cam) { guard.step(dt, cam); prof.step(dt, cam); }
// ---------- 화면 표시 ----------
function panel() { const e = $('#pry'); if (!e) return; const on = heist.st === 1 && free() && (heist.pulling || heist.near && (heist.p > 0 || heist.alarm > .02)); if (!on) { if (shown) { shown = ''; e.hidden = true; e.classList.remove('car', 'hot', 'seen'); } return; } if (e.hidden) e.hidden = false; e.querySelector('.p i').style.width = (heist.p * 100).toFixed(1) + '%'; e.querySelector('.n i').style.width = (cl(heist.alarm) * 100).toFixed(1) + '%';
  const hot = heist.alarm > .72, seen = guard.sees && !yell, t = [heist.pulling ? '차 문 따는 중' : '숨 고르는 중', yell ? '들켰어요! 빨리 따고 달아나세요' : seen ? '경비원이 봅니다! 손을 떼고 숨으세요' : hot ? '경보가 울리기 직전! 손을 떼세요' : heist.pulling ? '경보가 차기 전에 손을 떼세요' : heist.alarm > .3 ? '눈금이 내려갈 때까지 기다리세요' : '지금이에요. 다시 따세요'], k = t.join() + hot + seen; if (k === shown) return; shown = k; e.classList.add('car'); e.classList.toggle('hot', hot); e.classList.toggle('seen', seen); e.firstElementChild.textContent = t[0]; e.lastElementChild.textContent = t[1]; }
function hud() { // [종류, 제목, 설명]
  if (cut.on) return null; if (heist.msgT > 0 && !hero.dead) { if (heist.msg === 'fail' && heist.st === 1) return ['f', '차를 놓쳤습니다', '차는 주차장으로 돌아갔습니다. 다시 가세요']; if (heist.msg === 'clean' && heist.st === 2) return ['c', '아무도 모릅니다', '이대로 흠집 없이 교수에게 넘기세요']; }
  if (!heist.st || heist.pulling || pub.in) return null;
  if (heist.st === 1) { if (!inside()) return ['q', '동료 교수의 차 훔치기', '국제관 지하주차장 맨 안쪽, 빨간 쿠페']; if (yell) return ['f', '경비원이 쫓아옵니다', '차를 따서 달아나거나 멀리 도망치세요']; if (stare > .25) return ['f', '경비원이 쳐다봅니다', '불빛에서 벗어나세요']; if (guard.low) return ['q', '숨는 중', '경비원이 지나갈 때까지 가만히 있으세요']; return ['q', '빨간 쿠페의 문을 따세요', '손전등 불빛이 닿으면 들킵니다']; }
  if (heist.st === 2) { if (bike.car !== C) return veh.job ? null : ['f', '차를 두고 왔습니다', '빨간 쿠페로 돌아가세요']; if (!gone) return ['q', '주차장을 빠져나가세요', '나가는 쪽은 막혔어요. 들어오는 차로로!']; return hyp(heist.drop.x - bike.x, heist.drop.z - bike.z) < 16 ? ['q', '원 안에 차를 세우세요', `차 상태 ${Math.round(heist.cond)}%`] : ['q', '교수에게 차 넘기기', `부딪히면 돈이 깎입니다 · 차 상태 ${Math.round(heist.cond)}%`]; } return null; }
function build(scene) {
  const [x, z] = [GATE.x + GATE.d[0] * 2.3, GATE.z + GATE.d[1] * 2.3]; heist.home = [x, H(x, z), z]; quest.aux = heist; prof.build(scene); guard.build(scene);
  const b = $('#act'), up = () => { heist.btn = false; }; b.addEventListener('pointerdown', () => { if (pub.near === 'pick') heist.btn = true; }, true); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, up, true); }
