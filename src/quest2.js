// 교수의 부탁: 동료 교수의 새 차를 훔친다. 페이데이의 카샵과 GTA 차량 강도처럼 준비 → 잠입 → 탈취 → 도주 → 전달로 이어진다
// 1 차 주인을 미행해 키 신호 복사 → 2 지하주차장 잠입(경비원 셋, 카메라 다섯, 분전함)과 문 따기 → 3 시동, 내려오는 셔터 → 4 추적기 신호 지우기 → 5 교수에게 넘기기
import { bike, keys } from './bike.js';
import { hero, kit } from './fight.js';
import { law, copSees, need } from './police.js';
import { report } from './report.js';
import { cash } from './cash.js';
import { ch } from './chase.js';
import { U } from './core.js';
import { gather, deepest, sweep } from './phys.js';
import { H, blocked } from './world.js';
import { sound } from './sound.js';
import { talk } from './talk.js';
import { pub } from './pub.js';
import { scene as cut } from './scene.js';
import { seek, loc } from './truck.js';
import { veh } from './car.js';
import { own, recycle, parkedOf } from './traffic.js';
import { GAR, garAt, PIL } from './garhole.js';
import { coupe, garCars, garXZ, garAB, INDOOR } from './garcars.js';
import { quest } from './quest.js';
import { guards, sight } from './guard.js';
import { cams } from './cams.js';
import { shutter } from './shutter.js';
import { mark } from './mark.js';
import { prof } from './prof.js';
const KEY = 'ride-quest2', $ = s => document.querySelector(s), hyp = Math.hypot, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), won = v => '₩' + v.toLocaleString('ko-KR');
export const PAY = 500000, CLEAN = 200000, MINT = 100000;
const GATE = { x: -49.6, z: -12.6, d: [.75, -.661] } /* 정문 앞 광장: 교수가 선 자리와 바라보는 쪽 */, STAND = 1.3 /* 마주 선 거리 */, NEAR = 4.2 /* 키 신호가 잡히는 거리 m */, FAST = 30 / 3.6 /* 추적기를 지우는 데 필요한 속도 m/s */;
const lvl = () => Math.min(3, heist.done), PINS = () => 3 + Math.min(2, lvl()), COPY = () => 20 + lvl() * 3 /* 초 */, DARK = () => 66 - lvl() * 6, TRACK = () => 90 - lvl() * 8, WIPE = 32 /* 추적기를 다 지우기까지 달려야 하는 초 */; // 할 때마다 어려워진다
export const heist = { st: 0 /* 0 없음, 1 키 신호 복사, 2 잠입해 문 따기, 3 시동 걸고 주차장 빠져나가기, 4 추적기 지우기, 5 넘기러 가기, 6 넘기는 장면 */, done: 0, copy: 0, sus: 0, pin: 0, pos: 0, zone: [.6, .15], alarm: 0, ign: 0, power: true, sig: 1, left: 0, cond: 100, clean: true, near: false, label: '', pulling: false, btn: false, msg: '', msgT: 0, home: null, drop: null, build, step, draw, hud, tense: 0, dip: 0 /* 1인칭 눈높이를 낮추는 만큼 */, get offer() { return offer(); }, get goal() { return goal(); }, get ring() { return ring(); } };
let wait = 0, siren = 0, honk = 0, yell = false, warned = 0, strikes = 0, wary = 0, grace = 0, stare = 0, spy = 0, eyed = 0, eye = 0, low = 0, out = true, posted = false, lost = false, call = 4, tick = 0, nag = 0, hid = false, shown = '', C = null, act = null, hp = 0, press = false, dark = 0, boxed = 0, bait = null, blow = '', noise = 0, ping = 0, fl = 1;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([heist.st === 6 ? 6 : heist.st > 1 ? 2 : heist.st, heist.done, Math.round(heist.cond), heist.clean ? 1 : 0, 2])); } catch { /* 저장 불가 */ } };
try { const [a, b, c, d, v] = JSON.parse(localStorage.getItem(KEY) || '[0,0]'); heist.st = a === (v ? 6 : 3) ? 6 : v ? a : a ? 1 : 0; if (heist.st === 6) { heist.cond = c || 100; heist.clean = !!d; } heist.done = b | 0; } catch { /* 처음 */ }
const note = (k, t) => { heist.msg = k; heist.msgT = t; }, free = () => !cut.on && !pub.in && !hero.dead, me = () => [bike.x, bike.y + 2.1, bike.z], phone = (t, x = 0) => talk.say('wit', '교수 (전화)', t, me, x);
const OPEN = new URLSearchParams(location.search).has('q2') /* 주소에 ?q2 를 붙이면 간판 일을 안 했어도 교수가 나온다 */;
const offer = () => heist.st === 0 && (quest.done > 0 || OPEN) && quest.st === 0 && !quest.other && wait < 0 && !cut.on; // 간판 일을 한 번 해내야 소문이 난다
// ---------- 차 ----------
const car = () => own.find(c => c.home === coupe) || null, body = () => C ? { x: C.cx, z: C.cz, hx: C.hx, hz: C.hz } : { x: coupe.x, z: coupe.z, hx: coupe.dx, hz: coupe.dz }, driving = () => !!C && bike.car === C;
function bring() { const c = car(); if (!c || bike.car === c || veh.job?.c === c) return false; c.keep = c.dead = false; recycle(c, bike); coupe.lock = true; coupe.st = INDOOR; C = null; return true; } // 차를 주차장 제자리로
const level = () => garAt(bike.x, bike.z, bike.y) !== null, inside = () => level() && garAB(bike.x, bike.z)[1] < 12.5, deep = () => level() && garAB(bike.x, bike.z)[1] < .5;
// ---------- 이야기 장면: 교수와 마주 선 두 사람을 어디서든 찍는다 ----------
const SHOT = { // [앞(교수→주인공), 옆, 높이]: cam, to, at, 화각
  wide: [[.65, 3.4, 1.58], [.65, 2.9, 1.54], [.65, 0, 1.22], 42], over: [[2.35, .66, 1.76], [2.2, .60, 1.74], [0, .02, 1.50], 34], face: [[1.12, .62, 1.62], [1.02, .55, 1.61], [0, 0, 1.55], 34], hero: [[-.85, .62, 1.74], [-.75, .56, 1.73], [STAND, 0, 1.47], 34], side: [[.45, 2.5, 1.50], [.45, 2.25, 1.49], [.25, 0, 1.36], 36] };
export function shots(lines, P, D, who = '교수') {
  const y = H(P[0], P[1]), at = (f, s, h, k) => [P[0] + D[0] * f + D[1] * s * k, y + h, P[1] + D[1] * f - D[0] * s * k], clear = k => { const a = at(...SHOT.wide[2], k), b = at(...SHOT.wide[0], k); return sweep(...a, ...b, .15); }, k = clear(1) >= clear(-1) ? 1 : -1;
  const pull = (a, c) => { const t = sweep(...a, ...c, .14); return t >= 1 ? c : c.map((v, i) => a[i] + (v - a[i]) * Math.max(.3, t)); }, mid = ['over', 'hero', 'face', 'side'], n = lines.length, s = at(STAND, 0, 0, k); s[1] = H(s[0], s[2]);
  const r = lines.map((text, i) => { const [c, t, a, fov] = SHOT[i === 0 ? 'wide' : i === n - 1 ? 'face' : mid[(i - 1) % 4]], A = at(...a, k); return { who, text, cam: pull(A, at(...c, k)), to: pull(A, at(...t, k)), at: A, fov }; });
  r.stand = [...s, Math.atan2(-D[0], -D[1])]; return r; }
function accept() {
  const L = !heist.done ? ['저기, 잠깐만요. 이쪽으로 좀 와 봐요.', '소문 들었어요. 이 동네에서 곤란한 일은 그쪽을 찾으면 된다면서요?', '내 동료 교수가 얼마 전에 차를 뽑았어요. 아주 비싼 빨간 쿠페. 점심때마다 그 자랑이에요.', '그 차, 나한테 가져와요. 그런데 요즘 차는 키 신호가 있어야 시동이 걸린대요.', '이 복사기를 줄게요. 그 양반 뒤에 바짝 붙어 걸으면 신호가 복사돼요. 지금 국제관 쪽으로 올라가고 있어요.', '겁이 많아서 자꾸 뒤를 돌아봐요. 들키면 안 돼요. 차는 국제관 지하주차장 오른쪽 맨 안쪽이에요.', '카메라도 돌고 경비원도 셋이에요. 가져오면 오십만 원, 흠집까지 없으면 더 줄게요. 경찰은 절대 달고 오지 말고요.'] : ['또 만났네요. 이쪽으로 와요.', '그 양반, 보험금 받아서 똑같은 차를 또 뽑았어요. 그것도 같은 색으로.', '이번엔 겁을 먹어서 더 자주 뒤를 돌아봐요. 자물쇠도 바꿨다니까 시간이 더 걸릴 거예요.', '하던 대로 부탁해요. 조용히.'];
  const S = shots(L, [GATE.x, GATE.z], GATE.d); S[0].walk = [S.stand.slice(0, 3)]; cut.play({ shots: S, done: () => { begin(); cut.card('동료 교수의 새 차', '1단계 · 키 신호 복사하기'); } }); }
const calmAll = () => { for (const g of guards) g.calm(); };
function clear() { Object.assign(heist, { pin: 0, pos: 0, alarm: 0, ign: 0, sig: 1, left: 0, cond: 100, clean: true, power: true, drop: null }); pinNew(); siren = warned = grace = stare = spy = eyed = dark = boxed = hp = 0; yell = posted = false; bait = null; shutter.reset(); calmAll(); }
function begin() { bring(); clear(); prof.call = false; heist.st = 1; heist.copy = heist.sus = wary = strikes = 0; mark.quick = lvl(); mark.start(45); coupe.lock = true; save(); }
function lose() { heist.st = 2; clear(); lost = true; hid = true; note('fail', 99); prof.hide(); law.clearPosts(); save(); } // 복사한 신호는 남는다
// ---------- 1 미행 ----------
function tail(dt) {
  if (!mark.on) mark.start(45); const d = hyp(bike.x - mark.x, bike.z - mark.z), sp = hyp(bike.wx, bike.wz), foot = bike.walk && free() && !veh.job; wary -= dt; let up = 0;
  if (foot && wary <= 0 && d < NEAR && mark.clear) { heist.copy = Math.min(1, heist.copy + dt / COPY()); if ((tick -= dt) < 0) { tick = .5 - .3 * heist.copy; sound.tick(.2 + .6 * heist.copy); } }
  if (wary <= 0 && free()) { if (mark.st === 'look' && mark.sees) up = cl(1.45 - d / 12, .3, 1.3) * (bike.walk && sp < .3 && d > 5 ? .5 : 1); if (d < 1.4) up += .5; if (d < 7.5 && (sp > 3 && foot || bike.car)) up += .42; }
  const s0 = heist.sus; heist.sus = up ? heist.sus + up * dt : Math.max(0, heist.sus - dt * .12); if (s0 < .5 && heist.sus >= .5) sound.warn(.3);
  if (heist.sus >= 1) { heist.sus = 0; wary = 12; heist.copy *= .55; mark.flee(); sound.sting(); ch.shake += 1; if (++strikes > 1) { strikes = 0; heist.clean = false; talk.say('wit', '동료 교수', '또 당신이야? 안 되겠네, 신고합니다!', mark.mouth); if (!law.stars) report.shop([mark.x, mark.z], '성균관대 캠퍼스', '동료 교수'); } else talk.say('wit', '동료 교수', '아까부터 왜 자꾸 따라와요? 한 번만 더 그러면 신고합니다!', mark.mouth); }
  if (heist.copy >= 1) { heist.st = 2; clear(); sound.coin(); note('copied', 7); phone('됐어요, 신호가 잡혔어요! 이제 국제관 지하주차장이에요. 들어가서 왼쪽 안, 승강기 옆 분전함을 내리면 카메라가 꺼져요.', 1); save(); } }
// ---------- 2 잠입: 손으로 하는 일(문, 분전함, 셔터 스위치) ----------
const SIDE = .95 + .40, LOCK = -.34; // 운전석 문손잡이 앞
function door() { const b = body(); return [b.x + b.hx * LOCK + b.hz * SIDE, b.z + b.hz * LOCK - b.hx * SIDE, Math.atan2(-b.hz, b.hx)]; }
const AXB = Math.atan2(...garXZ(0, 1).map((v, i) => v - garXZ(0, 0)[i])) /* 안에서 입구 쪽을 보는 방향 */, BOX = [...garXZ(GAR.A2 + .77, -17.65), AXB - Math.PI / 2] /* 왼쪽 이음길 벽의 분전함 */, SW = [...garXZ(8.45, -1.2), AXB];
function acts() { const L = []; if (heist.st === 2) L.push(['door', door(), '길게 눌러 문 따기', 1.05]); if ((heist.st === 2 || heist.st === 3) && heist.power) L.push(['box', BOX, '길게 눌러 전기 내리기', 1.1]); if (heist.st === 3 && shutter.k > .3 && shutter.dir >= 0) L.push(['sw', SW, heist.power ? '길게 눌러 셔터 올리기' : '전기가 나가 움직이지 않습니다', 1.2]); return L; }
const able = () => bike.walk && free() && !bike.air && !veh.job && !['down', 'up', 'hurt'].includes(hero.st) && Math.abs(bike.y - coupe.fy) < 1.2;
const stop = () => { if (!heist.pulling) return; heist.pulling = false; bike.hold = false; if (hero.act === pose) hero.act = null; };
function pose() { const { P } = kit, t = performance.now() * .001, j = Math.sin(t * 23) * .03; P[12] = P[15] = 1; P[0] = -.98 + j; P[1] = -.82 - j; P[2] = -.78 - j; P[3] = -.92 + j; P[4] = .16; P[5] = -.20; P[6] = .42; P[7] = .06 * Math.sin(t * .8); P[8] = .82; P[9] = .52; P[10] = 1.30; P[11] = 1.05; } // 무릎을 굽히고 들여다본다
function crouch() { const { P } = kit; P[12] = P[15] = 1; P[0] = -.62; P[1] = -.50; P[2] = -1.15; P[3] = -1.05; P[4] = .10; P[5] = -.10; P[6] = .52; P[8] = 1.42; P[9] = 1.15; P[10] = 2.25; P[11] = 2.15; } // 쪼그려 숨는다
function pinNew() { const w = .17 - .012 * lvl() - .012 * heist.pin; heist.zone = [.42 + Math.random() * (.50 - w), w]; heist.pos = 0; }
const near = (x, z, r, say) => { let n = 0; for (const g of guards) if (g.hear(x, z, r, say)) n++; return n; };
function hands(dt) {
  act = null; if (able()) for (const a of acts()) if (hyp(bike.x - a[1][0], bike.z - a[1][1]) < a[3]) { act = a; break; } heist.near = !!act; heist.label = act ? act[2] : ''; const F = heist.btn || !!keys.KeyF; if (!F) press = true; /* 핀이 튕기면 손을 뗐다가 다시 눌러야 한다 */ const held = !!act && F && press && !(act[0] === 'sw' && !heist.power);
  if (held && !heist.pulling) { heist.pulling = true; hero.act = pose; hero.pick = 0; bike.run = false; hp = 0; } const k = act?.[0];
  if (!held) { const was = heist.pulling; stop(); if (k === 'door' && was && heist.pos > 0) release(); else heist.pos = Math.max(0, heist.pos - dt * 1.4); hp = 0; if (!yell) heist.alarm = Math.max(0, heist.alarm - dt * .035); return; }
  bike.hold = true; const [x, z, yaw] = act[1], e = Math.min(1, dt * 8); bike.x += (x - bike.x) * e; bike.z += (z - bike.z) * e; bike.face += wrap(yaw - bike.face) * Math.min(1, dt * 10); if (!bike.tp) bike.yaw += wrap(yaw - bike.yaw) * Math.min(1, dt * 6);
  if (k !== 'door') { hp += dt / (k === 'box' ? 1.7 + boxed * 1.3 : 2.4); if ((tick -= dt) < 0) { tick = .22; sound.tick(.1 + hp * .5); } if (hp >= 1) { press = false; stop(); hp = 0; k === 'box' ? cutPower() : (shutter.dir = -1, sound.nail(), near(x, z, 16, '셔터를 누가 만져?')); } return; }
  // 핀: 누르고 있으면 올라간다. 초록 칸 안에서 손을 떼야 걸린다. 지나치면 튕기면서 경보 눈금이 오른다
  const [a, w] = heist.zone; heist.pos += dt * (.46 + .06 * heist.pin + .05 * lvl()); const on = heist.pos >= a && heist.pos <= a + w; if ((tick -= dt) < 0) { tick = on ? .06 : .17; sound.tick(on ? .95 : .25 + heist.pos * .3); }
  if (heist.pos > a + w + .05) { press = false; stop(); heist.pos = 0; heist.alarm += .34; ch.shake += .8; sound.clink(.4); sound.warn(heist.alarm); near(x, z, 8, '방금 무슨 소리지?'); if (heist.alarm >= 1 && !yell) { heist.alarm = 1; siren = 18; caught('어? 저 소리 뭐야? 거기 누구야!'); } } }
function release() { const [a, w] = heist.zone; if (heist.pos >= a && heist.pos <= a + w + .05) { heist.pin++; sound.clink(.9); ch.shake += .3; if (heist.pin >= PINS()) return open(); pinNew(); } else heist.pos = Math.min(heist.pos, a * .9); }
function cutPower() { heist.power = false; dark = DARK(); boxed++; sound.bang(); ch.shake += 1; note('dark', 5); setTimeout(() => { const [x, z] = garXZ(GAR.A2 + 1.1, -17.65); if (!heist.power && heist.st > 1) nearest(x, z).seek(x, z, () => { if (!heist.power) power(true); }, '어, 정전이야? 차단기 좀 보고 올게.', 26); }, 3500); }
const nearest = (x, z) => { const L = guards.slice(0, 2), F = L.filter(g => g.st !== 'run'); return (F.length ? F : L).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))[0]; }; // 안쪽 경비원 둘 가운데 가까운 쪽
function power(on) { heist.power = on; dark = 0; if (on) { sound.nail(); if (deep()) note('light', 4); } }
function caught(t, g = guards[0]) { // 경비원이 알아챘다: 달려오면서 신고한다
  if (yell) return; yell = true; stare = 0; heist.clean = false; sound.sting(); ch.shake += 2; for (const q of guards) if (hyp(q.x - bike.x, q.z - bike.z) < hyp(g.x - bike.x, g.z - bike.z) - 6) g = q; for (const q of guards) q.chase(() => driving() ? [C.cx, C.cz, C.fy] : [bike.x, bike.z, bike.y], q === g); report.loc = garXZ(4, 21); talk.say('wit', '경비원', t, g.mouth); if (law.stars && !law.hid) report.onShop?.(); else report.shop(report.loc, '국제관 지하주차장', '경비원'); }
const cover = () => { for (const p of parkedOf(bike.x, bike.z)) if (p.fy !== undefined && by(p.x, p.z, p.dx, p.dz, p.half)) return true; for (const c of own) if (c.fy !== undefined && by(c.cx, c.cz, c.hx, c.hz, c.half)) return true; const [a, b] = garAB(bike.x, bike.z); return PIL.some(p => hyp(a - p[0], b - p[1]) < 1.05); };
const by = (x, z, hx, hz, half) => { const a = bike.x - x, b = bike.z - z, f = Math.abs(a * hx + b * hz), s = Math.abs(a * hz - b * hx); return f < half + 1 && s < 1.95; };
function sneak(dt) { // 가만히 있으면 차나 기둥 뒤로 몸을 낮춘다. 불빛에 걸리면 한 번은 경고, 그다음은 신고. 카메라에 찍히면 경비원이 확인하러 온다
  const in_ = inside() && bike.walk && free(), sp = hyp(bike.wx, bike.wz), still = in_ && !heist.pulling && !bike.air && !hero.st && !veh.job && sp < .25; if ((eye -= dt) < 0) { eye = .15; if (still && !(low > 0 || cover())) low = -1; else if (low < 0) low = 0; } if (still && low >= 0) low += dt; else if (!still) low = 0;
  if (low > .2 && !hero.act) hero.act = crouch; else if (low <= .2 && hero.act === crouch) hero.act = null;
  if (heist.pulling && grace < 0 && copSees()) { grace = 6; heist.clean = false; law.crime('car'); }
  if (in_ && sp > 3 && (noise -= dt) < 0) { noise = .5; near(bike.x, bike.z, 9, '거기 누가 뛰어다녀요?'); } // 뛰면 소리가 난다
  if (hero.st !== blow) { blow = hero.st; if (blow === 'blow' && in_ && !hero.tgt) for (const p of garCars) if (p !== coupe && parkedIn(p) && by(p.x, p.z, p.dx, p.dz, p.half)) { bait = { p, t: 11 }; honk = 0; sound.crash(2.5); near(p.x, p.z, 38, '웬 차가 울려?'); break; } } // 다른 차를 걷어차면 경보가 울려 경비원이 그리로 간다
  if (in_ && cams.sees >= 0 && !yell && eyed <= 0) { spy += dt; if (spy > .85) { spy = 0; eyed = 9; warned++; sound.warn(.9); sound.sting(); if (warned > 2) caught('카메라에 다 찍혔어! 경찰 불렀습니다!'); else { note('cam', 4); nearest(bike.x, bike.z).seek(bike.x, bike.z, null, `${cams.sees + 1}번 카메라에 누가 있는데? 가 볼게.`); } } } else spy = Math.max(0, spy - dt * .6);
  const g = in_ && !yell && guards.find(q => q.sees); if (!g || grace > 0) { stare = Math.max(0, stare - dt * .8); return; } stare += dt; if (heist.pulling || act && (heist.pin > 0 || heist.pos > 0)) { if (stare > .5) caught('이봐! 거기서 손 떼! 경찰 부른다!', g); return; }
  if (stare < (warned ? .9 : 1.3)) return; if (warned) return caught('나가라고 했죠! 거기 서요, 신고합니다!', g); warned = 1; stare = 0; grace = 5; g.halt(4.6); sound.warn(.2); talk.say('wit', '경비원', '저기요, 여기 아무나 들어오면 안 돼요. 나가 주세요.', g.mouth); }
const parkedIn = p => !own.some(c => c.home === p);
// ---------- 3 시동과 셔터 ----------
function open() { // 문이 열렸다: 올라타서 복사한 신호로 시동을 건다
  stop(); heist.st = 3; heist.ign = 0; if (!yell) heist.alarm = 0; heist.near = false; heist.cond = 100; coupe.lock = false; heist.clean = heist.clean && !yell && !law.stars; sound.clink(1.2); sound.door(.7); const c = car(); veh.near = { ref: c || coupe, how: c ? 1 : 2, driver: false, side: 1, name: '차' }; veh.take(); C = car(); if (C) { C.keep = true; C.dead = true; C.seed = 2; C.dent = 0; } save(); }
function harm() { if (!(C.dent > 0)) return; if (C.dent > 1.8) heist.cond = Math.max(15, heist.cond - (C.dent - 1) * 1.7); C.dent = 0; C.seed = 2 + (1 - heist.cond / 100) * .95; }
function ignite(dt) {
  if (!C) return lose(); harm(); if (heist.ign < 1) { if (!driving()) return; heist.ign += dt / (3.6 + .5 * lvl()); if ((tick -= dt) < 0) { tick = .13; sound.tick(.3 + .6 * heist.ign); } if (heist.ign < 1) return; heist.ign = 1; C.dead = false; sound.rev(); ch.shake += 1; near(C.cx, C.cz, 24, '어? 누가 시동을 걸었어?'); shutter.T = 44 - lvl() * 2; shutter.dir = 1; note('shut', 6); }
  if (!yell && !cut.on) { const g = guards.find(q => q.sees); if (g && (!driving() || Math.abs(bike.v) > 1)) { stare += dt; if (stare > .5) caught(driving() ? '어? 저 차 교수님 차 아냐? 거기 서요!' : '거기 뭐 해요? 신고합니다!', g); } else stare = Math.max(0, stare - dt); }
  const [, b] = garAB(C.cx, C.cz); if (!level() && driving() && b > 0 || b > 16 && driving()) { heist.st = 4; heist.sig = 1; heist.left = TRACK(); siren = stare = 0; ping = 9; phone('큰일이에요, 그 차에 위치 추적기가 있대요! 멈추지 말고 달려요. 달리는 동안 내가 신호를 지울게요!', 1); } }
// ---------- 4 추적기 ----------
function wipe(dt) {
  if (!C) return lose(); harm(); const fast = driving() && Math.abs(bike.v) >= FAST; if (driving() || !veh.job) heist.left -= dt; heist.sig = cl(heist.sig + (fast ? -dt / WIPE : dt / 75)); if (fast && (tick -= dt) < 0) { tick = .3; sound.tick(.3); }
  if (heist.left <= 0 && heist.left + dt > 0 && !law.stars && !report.owner) { heist.clean = false; sound.sting(); talk.say('wit', '동료 교수 (전화)', '여보세요, 112죠? 제 차가 움직이고 있어요! 위치 보내 드릴게요!', me, 1); report.shop([C.cx, C.cz], '추적기 신호 위치', '차 주인'); }
  if (law.stars && (ping -= dt) < 0) { ping = 9; law.lk = [C.cx, C.cz]; law.left = need(); if (law.hid) sound.warn(.6); } // 추적기가 살아 있으면 경찰이 9초마다 위치를 받는다: 따돌릴 수 없다
  if (heist.sig <= 0) { heist.st = 5; heist.sig = 0; sound.coin(); place(); note('wiped', 7); phone(heist.clean ? '신호 지웠어요! 아무도 몰라요. 지도에 찍은 데서 기다릴게요.' : '신호 지웠어요! 이제 경찰만 떼고 와요. 지도에 찍은 데 있을게요.', 1); } }
// ---------- 5 넘기기 ----------
function place() { // 큰길 옆 빈자리에 차 댈 곳을 잡고, 교수는 인도 쪽에 선다
  const { c } = seek(), y = H(c.x, c.z), h = [c.hx, c.hz], ok = (x, z) => { if (blocked(x, z) || Math.abs(H(x, z) - y) > .5) return false; gather(x, z, .8, H(x, z) + .35, H(x, z) + 1.7, null, null); return deepest(x, z, .36) < .02; }; let P = null, D = null;
  for (const [l, f] of [[-2.35, .4], [-2.35, -1.6], [-2.35, 2.2], [-2.9, 0], [-1.9, .6], [.72, -3.4], [-.1, -4.2]]) { const w = loc(c, [l, f]); if (!ok(...w)) continue; for (const k of [1, -1]) if (ok(w[0] + h[0] * k * STAND, w[1] + h[1] * k * STAND)) { P = w; D = [h[0] * k, h[1] * k]; break; } if (P) break; }
  if (!P) { P = loc(c, [.72, -3.35]); D = [-h[0], -h[1]]; } heist.drop = { x: c.x, z: c.z, y, h, P, D }; prof.place(P[0], P[1], Math.atan2(c.x - P[0], c.z - P[1])); prof.call = true; }
function parkIt() { // 원 한가운데에 반듯이 세운다: 마주 설 자리에 차가 걸치면 주인공이 차 안에 갇힌다
  if (!C) return; const { x, z, h } = heist.drop, k = C.hx * h[0] + C.hz * h[1] < 0 ? -1 : 1, q = C.half * .67; Object.assign(C, { cx: x, cz: z, hx: h[0] * k, hz: h[1] * k, vx: 0, vz: 0, w: 0, v: 0, want: false }); C.yaw = Math.atan2(C.hx, C.hz); C.x = C.cx + C.hx * q; C.z = C.cz + C.hz * q; C.rx = C.cx - C.hx * q; C.rz = C.cz - C.hz * q; }
function eject() { for (const c of own) { const a = bike.x - c.cx, b = bike.z - c.cz, f = a * c.hx + b * c.hz, s = a * c.hz - b * c.hx, w = 1.25; if (Math.abs(f) > c.half + .2 || Math.abs(s) > w || Math.abs((c.fy ?? bike.y) - bike.y) > 1.5) continue; for (const [F, S] of [[f, s < 0 ? -w - .1 : w + .1], [f, s < 0 ? w + .1 : -w - .1], [c.half + .7, 0], [-c.half - .7, 0]]) { const x = c.cx + c.hx * F + c.hz * S, z = c.cz + c.hz * F - c.hx * S; gather(x, z, .8, bike.y + .35, bike.y + 1.6, null, null); if (!blocked(x, z) && deepest(x, z, .3) < .02) { bike.x = x; bike.z = z; return; } } } } // 차 몸통 속에 서 있으면 바깥으로
function drive(dt) {
  if (!C) return lose(); harm(); const on = driving(), d = hyp(heist.drop.x - bike.x, heist.drop.z - bike.z); if (posted && !law.stars) { posted = false; law.clearPosts(); } // 따돌리면 길목 순찰도 풀린다
  if (law.stars && !posted) { posted = true; law.posts(law.along([bike.x, bike.z], [heist.drop.x, heist.drop.z])); } // 길목 순찰은 신고가 접수된 뒤에만
  if (law.stars) { if (on && d < 12 && (nag -= dt) < 0) { nag = 8; talk.say('wit', '교수', '경찰을 달고 오면 어떡해요! 떼고 와요, 빨리!', prof.mouth); } return; } if (on && !veh.job && d < 2.9 && Math.abs(bike.v) < 1.3 && free()) deliver(); }
function deliver() {
  heist.st = 6; save(); const { P, D } = heist.drop, c = Math.round(heist.cond), clean = heist.clean; veh.out(true); parkIt(); talk.hide(); prof.look = null;
  cut.play({ shots: shots(['왔네요! 진짜로 가져왔어. 이쪽으로요.', c >= 97 ? '세상에… 흠집 하나 없네. 역시 소문대로예요.' : c >= 70 ? '음, 여기 살짝 긁혔네요. 뭐, 이 정도면 닦으면 되겠죠.' : c >= 40 ? '문짝이 왜 이래요? 뭐, 그래도 약속은 약속이니까.' : '이게… 그 차 맞아요? 반은 고철인데. 그래도 가져왔으니 돈은 다 줄게요.', clean ? '그 양반은 아직도 차가 주차장에 있는 줄 알아요. 완벽해요. 더 넣었어요.' : '아까부터 사이렌이 울리던데, 그쪽 때문이죠? 따돌리고 온 건 인정할게요.', '내일 점심시간이 기대되네요. 자, 약속한 돈. 우린 모르는 사이인 겁니다.'], P, D), done: paid }); }
function paid() { // 이야기 도중에 게임을 껐다 켜도 돈은 받는다
  const c = Math.round(heist.cond), mint = c >= 97, v = PAY + (heist.clean ? CLEAN : 0) + (mint ? MINT : 0) /* 부서져도 깎지 않는다. 덤만 있다 */, clean = heist.clean; eject(); heist.st = 0; heist.done++; heist.drop = null; wait = 60; coupe.lock = true; hid = true; if (C) prof.look = [C.cx, C.cz]; prof.call = false; law.clearPosts(); calmAll(); shutter.reset(); heist.power = true; save(); cash.spend(-v); cash.onPick?.(v); cut.card('의뢰 완료', ['약속한 돈 50만', clean && '신고 없음 +20만', mint && '흠집 없음 +10만'].filter(Boolean).join(' · '), won(v)); }
// ---------- 표시할 곳 ----------
const ring = () => pub.in || cut.on || hero.dead ? null : offer() && !law.stars ? heist.home : heist.st === 1 && mark.on && wary <= 0 && bike.walk ? [mark.x, mark.y + .12, mark.z, NEAR] : heist.st === 5 && heist.drop && driving() && !law.stars ? [heist.drop.x, heist.drop.y, heist.drop.z] : null;
function goal() { if (pub.in || hero.dead || cut.on || heist.pulling) return null; const s = heist.st; if (s === 1) return mark.on ? [mark.x, mark.z, mark.y + 2.3] : null; if (s === 2) { if (inside()) { const b = body(); return [b.x, b.z, coupe.fy + 1.75]; } const [x, z] = garXZ(5.9, 15); return [x, z, 64.4]; }
  if (s > 2 && s < 6 && C) { if (!driving() && veh.job?.c !== C) return shutter.k > .4 && s === 3 && heist.power ? [SW[0], SW[1], 62.3] : [C.cx, C.cz, (C.fy ?? bike.y) + 1.9]; if (s === 3) { const [x, z] = garXZ(5.9, 1); return [x, z, 62.2]; } if (s === 5) return heist.drop && [heist.drop.x, heist.drop.z, heist.drop.y + 2.4]; } return null; }
// ---------- 매 프레임 ----------
function step(dt) {
  quest.busy = heist.st > 0; heist.msgT -= dt; wait -= dt; grace -= dt; eyed -= dt; if (heist.msg === 'fail' && heist.msgT > 8 && !hero.dead) heist.msgT = 7;
  C = car(); if (heist.st === 6 && !cut.on) return paid(); if (heist.st > 1 && hero.dead) { stop(); if (heist.st > 2) lose(); }
  if (heist.st < 3 && C && (lost ? !hero.dead : hyp(C.cx - bike.x, C.cz - bike.z) > 70) && bring()) lost = false; // 넘긴 차·놓친 차는 안 보이는 데서 제자리로 돌아간다
  gatekeep(dt); if (pub.in) { stop(); act = null; heist.near = false; } else hands(dt); const s = heist.st; if (s === 1) tail(dt); else if (mark.on && hyp(mark.x - bike.x, mark.z - bike.z) > 60) mark.hide(); if (s === 2) sneak(dt); else if (s === 3) ignite(dt); else if (s === 4) wipe(dt); else if (s === 5) drive(dt);
  if (heist.st !== 2 && hero.act === crouch) hero.act = null; sight.low = low > .2 && heist.st === 2;
  if (!heist.power && (dark -= dt) < 0) power(true); cams.on = heist.power; cams.fast = 1 + .12 * lvl(); fl += ((heist.power ? 1 : 0) - fl) * Math.min(1, dt * (heist.power ? 3 : 14)); U.uGarL.value = heist.power && fl < .96 && fl > .1 ? fl * (Math.random() < .3 ? .3 : 1) : fl; shutter.step(dt, heist.power);
  if (siren > 0 || bait) { const p = bait?.p, b = p ? { x: p.x, z: p.z } : body(), d = hyp(b.x - bike.x, b.z - bike.z), t = bait ? bait.t -= dt : siren -= dt; if ((honk -= dt) < 0) { honk = .64; sound.honk(cl(1.1 - d / 110)); } const st = t > 0 && honk > .30 ? .3 : INDOOR; if (p) p.st = st; else if (!C) coupe.st = st; else if (!driving()) C.st = st; if (bait && t <= 0) bait = null; }
  if (yell && guards.every(g => hyp(g.x - bike.x, g.z - bike.z) > 48) && !(report.owner)) { calmAll(); yell = false; warned = 0; if (heist.st === 2) { heist.alarm = 0; siren = 0; if (!C) coupe.st = INDOOR; } } // 멀리 달아나면 경비원도 제자리로 돌아간다
  if (law.stars && heist.st > 2) heist.clean = false; let k = 0; if (heist.pulling || heist.alarm > .3) k = .2 + .7 * heist.alarm; if (heist.st === 1) k = Math.max(k, heist.sus * .9); if (stare > .2 || spy > .2 || yell && heist.st === 2) k = Math.max(k, .8); if (heist.st === 3) k = Math.max(k, .3 + .6 * Math.min(1, shutter.k * 2)); if (heist.st === 4) k = Math.max(k, .35 + .5 * (1 - cl(heist.left / 60))); if (heist.st > 2 && law.stars) k = Math.max(k, law.hid ? .45 : .8);
  heist.tense = pub.in || cut.on ? 0 : k; heist.dip += ((hero.act === crouch ? .56 : hero.act === pose ? .22 : 0) - heist.dip) * Math.min(1, dt * 7); panel(); }
function gatekeep(dt) { // 정문의 교수
  if (heist.st === 0) { const at = heist.home, away = hyp(bike.x - prof.x, bike.z - prof.z); if (hid) { if (prof.on && away > 70) prof.hide(); if (!prof.on) hid = false; } else if (offer() && !prof.on) { prof.place(GATE.x, GATE.z, Math.atan2(...GATE.d)); prof.call = true; } else if (quest.st && prof.on && away > 45) prof.hide();
    if (hid || !prof.on || !offer() || !free()) return; const d = hyp(at[0] - bike.x, at[2] - bike.z); if (d > 1.7) out = true; if (law.stars) return; if (d < 1.15 && out && bike.walk && !bike.air && !veh.job) { out = false; talk.hide(); accept(); return; } if (d < 2.6 && !bike.walk && Math.abs(bike.v) < 2.5 && (nag -= dt) < 0) { nag = 9; talk.say('wit', '교수', '잠깐 내려서 얘기합시다.', prof.mouth); } else if (d < 13 && d > 1.7 && !talk.on && (call -= dt) < 0) { call = 20; talk.say('wit', '교수', heist.done ? '어, 마침 잘 만났네요. 잠깐 이쪽으로요.' : '저기요! 혹시 그쪽이… 소문의 그 해결사 맞죠?', prof.mouth); } return; }
  if (heist.st < 5 && prof.on && hyp(bike.x - prof.x, bike.z - prof.z) > 45) prof.hide(); }
function draw(dt, cam) { for (const g of guards) g.step(dt, cam); cams.step(dt, cam); mark.step(dt, cam); prof.step(dt, cam); }
// ---------- 화면 표시 ----------
function gauge() { // [제목, 위 이름, 위 0~1, 아래 이름, 아래 0~1, 설명, 위험, 들킴, 초록 칸]
  const s = heist.st, n = heist, k = act?.[0]; if (!free()) return null;
  if (s === 1 && bike.walk && (hyp(bike.x - mark.x, bike.z - mark.z) < 22 || n.sus > .05)) { const look = mark.st === 'look', d = hyp(bike.x - mark.x, bike.z - mark.z); return [`키 신호 복사 ${Math.floor(n.copy * 100)}%`, '신호', n.copy, '의심', n.sus, wary > 0 ? '들켰어요. 떨어져서 기다리세요' : look && mark.sees ? '보고 있어요! 나무나 옆으로 피하세요' : mark.st === 'tell' ? '돌아보려고 해요! 숨으세요' : d < NEAR ? '좋아요. 그대로 따라가세요' : '원 안까지 다가가세요', n.sus > .6, look && mark.sees, null]; }
  if (heist.pulling && k && k !== 'door') return [k === 'box' ? '전기 내리는 중' : '셔터 올리는 중', '진행', hp, '경보', n.alarm, '누르고 계세요', false, guards.some(g => g.sees), null];
  if (s === 2 && (k === 'door' || n.alarm > .02 && inside())) { const seen = guards.some(g => g.sees) || cams.sees >= 0; return [k === 'door' ? `문 따기 · 핀 ${Math.min(PINS(), n.pin + 1)}/${PINS()}` : '경보', '핀', n.pos, '경보', n.alarm, yell ? '들켰어요! 빨리 따고 달아나세요' : seen ? '보고 있어요! 손을 떼고 숨으세요' : k !== 'door' ? '눈금이 내려갈 때까지 기다리세요' : '초록 칸에서 손을 떼세요', n.alarm > .6, seen && !yell, n.zone]; }
  if (s === 3 && driving() && n.ign < 1) return ['시동 거는 중', '신호', n.ign, '경보', n.alarm, '복사한 키 신호를 맞추고 있어요', false, false, null];
  if (s === 3 && shutter.k > 0) return ['셔터', '내려옴', shutter.k, '경보', n.alarm, shutter.k > .42 ? '막혔어요. 내려서 기둥 옆 스위치로 올리세요' : n.power ? '닫히기 전에 빠져나가세요' : '정전이라 멈췄어요. 지금이에요', shutter.k > .25, false, null];
  if (s === 4) { const f = Math.abs(bike.v) >= FAST; return [n.left > 0 ? `추적기 · ${Math.ceil(n.left)}초` : '추적기 · 경찰이 위치를 받는 중', '신호', n.sig, '시간', cl(n.left / TRACK()), driving() ? f ? '지우는 중. 계속 달리세요' : '시속 30km 이상으로 달리세요' : '차로 돌아가세요', n.left < 20, false, null]; } return null; }
const panel = () => { if (!quest.other) show(gauge()); };
export function show(g) { const e = $('#pry'); if (!e) return; if (!g) { if (shown) { shown = ''; e.hidden = true; e.classList.remove('car', 'hot', 'seen'); } return; } if (e.hidden) e.hidden = false; const [t, a, p, b, n, d, hot, seen, z] = g, P = e.querySelector('.p'), N = e.querySelector('.n'), Z = P.querySelector('em'); P.querySelector('i').style.width = (cl(p) * 100).toFixed(1) + '%'; N.querySelector('i').style.width = (cl(n) * 100).toFixed(1) + '%';
  const k = [t, a, b, d, hot, seen, z && z[0].toFixed(3)].join(); if (k === shown) return; shown = k; e.classList.add('car'); e.classList.toggle('hot', !!hot); e.classList.toggle('seen', !!seen); P.dataset.t = a; N.dataset.t = b; if (Z) { Z.hidden = !z; if (z) { Z.style.left = z[0] * 100 + '%'; Z.style.width = z[1] * 100 + '%'; } } e.firstElementChild.textContent = t; e.lastElementChild.textContent = d; }
function hud() { // [종류, 제목, 설명]
  if (cut.on || pub.in) return null; const s = heist.st; if (heist.msgT > 0 && !hero.dead) { const M = { fail: s === 2 && ['f', '차를 놓쳤습니다', '차는 주차장으로 돌아갔습니다. 키 신호는 그대로 있어요'], copied: s === 2 && ['c', '키 신호 복사 완료', '2단계 · 국제관 지하주차장에 숨어 들어가세요'], dark: !heist.power && ['c', '정전', '카메라가 꺼졌어요. 경비원이 고치러 옵니다'], light: s === 2 && ['q', '전기가 다시 들어왔습니다', '카메라가 다시 돕니다'], cam: s === 2 && ['f', '카메라에 찍혔습니다', '경비원이 확인하러 옵니다. 숨으세요'], shut: s === 3 && ['f', '셔터가 내려옵니다', heist.power ? '닫히기 전에 들어온 길로 빠져나가세요' : '정전 동안은 멈춰 있어요. 어서 나가세요'], wiped: s === 5 && ['c', '추적기 신호를 지웠습니다', '5단계 · 교수에게 차를 넘기세요'] }[heist.msg]; if (M) return M; }
  if (!s || heist.pulling) return null;
  if (s === 1) return wary > 0 ? ['f', '차 주인이 눈치챘습니다', '10m 넘게 떨어져서 기다리세요'] : hyp(bike.x - mark.x, bike.z - mark.z) < 22 && bike.walk ? null : ['q', '차 주인을 미행하세요', bike.walk ? '자주색 코트. 뛰면 들켜요' : '가까이 가면 내려서 걸어가세요'];
  if (s === 2) { if (!inside()) return ['q', '지하주차장에 숨어 들어가기', '국제관 지하주차장 오른쪽 맨 안쪽, 빨간 쿠페']; if (yell) return ['f', '경비원이 쫓아옵니다', '차를 따서 달아나거나 멀리 도망치세요']; if (stare > .25) return ['f', '경비원이 쳐다봅니다', '불빛에서 벗어나세요']; if (spy > .2) return ['f', '카메라가 보고 있습니다', '붉은 불빛에서 벗어나세요']; if (sight.low) return ['q', '숨는 중', '지나갈 때까지 가만히 있으세요']; return ['q', '빨간 쿠페의 문을 따세요', heist.power ? '분전함을 내리면 카메라가 꺼지고, 다른 차를 치면 경비원이 그리로 갑니다' : `정전 ${Math.ceil(dark)}초 남음`]; }
  if (s === 3) return driving() || veh.job ? shutter.k > 0 || heist.ign < 1 ? null : ['q', '주차장을 빠져나가세요', '들어오는 차로로 나가세요'] : ['f', '차를 두고 왔습니다', '빨간 쿠페로 돌아가세요']; if (s === 4) return null;
  if (s === 5) { if (!driving()) return veh.job ? null : ['f', '차를 두고 왔습니다', '빨간 쿠페로 돌아가세요']; return hyp(heist.drop.x - bike.x, heist.drop.z - bike.z) < 16 && !law.stars ? ['q', '원 안에 차를 세우세요', '교수가 기다리고 있어요'] : ['q', '교수에게 차 넘기기', heist.cond >= 97 ? '지도에 찍은 곳으로 가세요 · 흠집 없으면 +10만' : '지도에 찍은 곳으로 가세요']; } return null; }
function build(scene) {
  const [x, z] = [GATE.x + GATE.d[0] * 2.3, GATE.z + GATE.d[1] * 2.3]; heist.home = [x, H(x, z), z]; quest.aux = heist; prof.build(scene); for (const g of guards) g.build(scene); cams.build(scene); shutter.build(scene); mark.build(scene); pinNew();
  const b = $('#act'), up = () => { heist.btn = false; }; b.addEventListener('pointerdown', () => { if (pub.near === 'pick') heist.btn = true; }, true); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, up, true); }
