// 학생의 부탁: C+을 준 교수를 찾아 기계실로 데려가 주먹으로 설득하고, 약속만 받는 게 아니라 그 자리에서 성적을 A+로 고치게 한다
// 1 닮은 교수들 가운데 찾아 붙잡기 → 2 차까지 끌고 가기 → 3 태우고 지하주차장으로 → 4 경비원 눈을 피해 기계실로 → 5 설득(주먹) → 6 성적 입력 지키기 → 7 학생에게 알리기
// 교수와 학생은 가상 인물이라 이름도 학과도 없다. 다치게 하는 연출은 없고 만화 같은 주먹질뿐이다
import { bike, keys } from './bike.js';
import { hero, kit, events } from './fight.js';
import { law, copSees } from './police.js';
import { report } from './report.js';
import { cash } from './cash.js';
import { ch } from './chase.js';
import { hex } from './core.js';
import { F } from './body.js';
import { gather, deepest, exz, sweep, phys } from './phys.js';
import { H, blocked } from './world.js';
import { floorAt } from './floor.js';
import { sound } from './sound.js';
import { talk } from './talk.js';
import { pub } from './pub.js';
import { scene as cut } from './scene.js';
import { veh } from './car.js';
import { own } from './traffic.js';
import { GAR, ROOM, garAt, garRoom } from './garhole.js';
import { garXZ, garAB } from './garcars.js';
import { garNext, garZone } from './garnav.js';
import { quest } from './quest.js';
import { heist, shots, show } from './quest2.js';
import { guards } from './guard.js';
import { cams } from './cams.js';
import { arm } from './pubowner.js';
import { fan } from './fan.js';
import { cast, buildCast, drawCast, SPECS } from './cast.js';
import { boiler, CHAIR, DESK, DOORF, yawA, yawB } from './boiler.js';
const KEY = 'ride-quest3', hyp = Math.hypot, PI = Math.PI, R = Math.random, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), won = v => '₩' + v.toLocaleString('ko-KR'), any = L => L[R() * L.length | 0];
export const PAY = 400000, CLEAN = 200000;
const HALL = { x: -371, z: -304, d: [.459, .888] } /* 학생회관 앞: 학생이 선 자리와 바라보는 쪽 */, F0 = GAR.y0, GRADE = ['C+', 'B0', 'B+', 'A0', 'A+'];
export const grade = { st: 0 /* 0 없음, 1 찾기, 2 끌고 가기, 3 차로 옮기기, 4 주차장에서 기계실로, 5 설득, 6 성적 입력, 7 알리러 가기, 8 알리는 장면 */, done: 0, p: 0 /* 설득 */, noise: 0, typ: 0, clean: true, known: false /* 누군지 안다 */, near: false, label: '', btn: false, msg: '', msgT: 0, home: null, tense: 0, build, step, draw, hud, get offer() { return offer(); }, get goal() { return goal(); }, get ring() { return ring(); }, get marks() { return marks(); }, get zone() { return g.st === 1 && !g.known ? place : null; /* 지도에 그릴 노란 원 */ } };
const g = grade, lvl = () => Math.min(3, g.done), kid = cast({ h: .965, w: 1.0, J: [...hex('#6f7378'), .3], P: [...hex('#22304a'), .2], K: [...hex('#2b4a7a'), 0] }); kid.D = [1 << F.shorthair | 1 << F.pack, 41, .3, .3]; // 회색 후드티에 배낭
const crowd = Array.from({ length: 5 }, (_, i) => cast({ h: .97 + (i % 3) * .02, w: 1.02 + (i % 2) * .08 }));
let T = null /* 그 교수 */, spec = null, wait = 0, calm = 0, clock = 0, F1 = false, tap = false, hp = 0, hk = '', fresh = true, busy = false, used = false, eye = 0, eyes = 0, stare = 0, sus = 0, spy = 0, eyed = 0, spotted = 0, yell = false, C = null /* 태운 차 */, last = null /* 마지막에 몬 차 */, away = 0, loud = 0, loudW = 9, jolt = 0, pv = 0, py = 0, cryT = 0, cryW = 8, fear = 0, hitWas = false, since = 9, step4 = 0, visit = null, strikes = 0, resc = 0, ev = null, evW = 4, tick = 0, call = 3, nag = 0, out = true, hid = false, seeT = 0, cone = null, coneOn = null, gone = 0, posted = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([g.st > 6 ? g.st : g.st ? 1 : 0, g.done, g.clean ? 1 : 0, g.known ? 1 : 0])); } catch { /* 저장 불가 */ } };
try { const [a, b, c, d] = JSON.parse(localStorage.getItem(KEY) || '[0,0,1,0]'); g.st = a > 6 ? 8 === a ? 8 : 7 : a ? 1 : 0; g.done = b | 0; g.clean = c !== 0; g.known = !!d; } catch { /* 처음 */ }
const note = (k, t) => { g.msg = k; g.msgT = t; }, free = () => !cut.on && !pub.in && !hero.dead, foot = () => bike.walk && free() && !veh.job && !bike.air && !['down', 'up'].includes(hero.st), lips = p => () => [p.x, p.y + (p.mode === 'sit' || p.mode === 'desk' ? 1.62 : 2.0), p.z], say = (p, who, t, x = 0) => talk.say('wit', who, t, lips(p), x), prof = (t, x = 0) => say(T, '교수', t, x);
const OPEN = new URLSearchParams(location.search).has('q3') /* 주소에 ?q3 을 붙이면 앞의 의뢰를 안 했어도 학생이 나온다 */;
const offer = () => g.st === 0 && (heist.done > 0 || OPEN) && heist.st === 0 && quest.st === 0 && wait < 0 && !cut.on;
const level = () => garAt(bike.x, bike.z, bike.y) !== null, deep = () => level() && garAB(bike.x, bike.z)[1] < .4, inRoom = () => { if (!level()) return false; const [a, b] = garAB(bike.x, bike.z); return garRoom(a, b) && a < ROOM.A1 + .1; };
// ---------- 생김새 단서: 코트 색, 목도리, 가방. 닮은 네 사람은 하나씩 다르다 ----------
const COATS = [['베이지색', '#b0945f'], ['남색', '#16244a'], ['회색', '#7d8086'], ['밤색', '#4d2a1b'], ['초록색', '#24452f']], SCARF = [['빨간 목도리', '#a01a1e'], ['노란 목도리', '#c98f1e'], ['파란 목도리', '#2a5fa0'], ['목도리 없음', null]], BAG = [['배낭', 'pack'], ['에코백', 'tote'], ['빈손', null]];
const other = (n, k) => (k + 1 + (R() * (n - 1) | 0)) % n, words = s => [COATS[s[0]][0] + ' 코트', SCARF[s[1]][0], BAG[s[2]][0]];
function dress(p, [a, b, c]) { const q = hex(SCARF[b][1] || '#2a2c30'); p.F = [0, 41, .99, .3]; p.J = [...hex(COATS[a][1]), .56]; p.P = [...hex(any(['#1f2126', '#2b2620', '#23283a'])), .2]; p.K = [q[2], q[0], q[1], 0] /* 목도리는 이 순서로 색을 읽는다 */; p.D = [1 << F.coat | 1 << F.shorthair | (SCARF[b][1] ? 1 << F.scarf : 0) | (BAG[c][1] ? 1 << F[BAG[c][1]] : 0) | (R() < .6 ? 1 << SPECS : 0), 41, R() < .5 ? .99 : .3, .3]; p.D0 = p.D[0]; }
// 산책하는 곳: 교수들은 모두 한 장소에 모여 있고, 학생이 그 이름을 알려 준다. 길은 충돌 자료에서 고른 넓고 평평한 자리다
const PLACES = [
  { n: '금잔디광장', x: -412, z: -374, r: 40, w: [[[-416.3, -374.2], [-433.1, -378.7]], [[-425.2, -364.6], [-413.3, -363]], [[-392.5, -355], [-378.1, -362.5]], [[-422.6, -401.8], [-410, -401.3]], [[-425.5, -382.6], [-413.3, -393.7]], [[-399.6, -393.7], [-413, -381.8]], [[-397, -363.3], [-404.8, -373.1]], [[-396.6, -370.7], [-396, -387.5]], [[-413.8, -356.2], [-410, -341.6]]] },
  { n: '600주년기념관 앞', x: -285, z: -256, r: 34, w: [[[-282.3, -246.7], [-293.2, -252.5]], [[-306.2, -260.8], [-291.7, -266.3]], [[-258.8, -253], [-263.2, -265.8]], [[-305.2, -253], [-296, -247.3]], [[-269.5, -269.1], [-268.1, -258.5]], [[-288.3, -260.3], [-298.2, -257.5]]] },
  { n: '대운동장', x: -512, z: -310, r: 42, w: [[[-512.3, -293], [-500.3, -278.4]], [[-493.2, -304.9], [-501.4, -317.1]], [[-525.2, -333.8], [-537.1, -329]], [[-523.2, -321.6], [-515.2, -331.8]], [[-506.6, -294.4], [-504.5, -310.8]], [[-530, -307.2], [-539.2, -323.6]], [[-514.3, -318.7], [-523.7, -305.6]], [[-491, -320.2], [-493.9, -332.3]]] },
  { n: '비천당 마당', x: -227, z: -168, r: 34, w: [[[-223.3, -176.9], [-214.2, -187.1]], [[-220.5, -156.7], [-211.6, -142.9]], [[-233.9, -145.1], [-238.8, -161]], [[-233.3, -188.2], [-235.8, -172.1]], [[-214.4, -161.3], [-210.8, -176.5]], [[-228.5, -164.8], [-230.3, -152.1]], [[-244.1, -187.4], [-240.5, -176.1]]] }];
let place = PLACES[0]; const farOff = (m = 0) => hyp(bike.x - place.x, bike.z - place.z) > place.r + m;
function put(p, w) { const k = R(); Object.assign(p, { on: true, gone: false, ghost: false, mode: 'walk', w, k: 1, x: w[0][0] + (w[1][0] - w[0][0]) * k, z: w[0][1] + (w[1][1] - w[0][1]) * k, v: 0, t: 0, wait: 3 + R() * 5, seen: false, sees: false, clear: false }); p.y = H(p.x, p.z); p.yaw = Math.atan2(w[1][0] - p.x, w[1][1] - p.z); }
function setup() { const s = spec = [R() * 5 | 0, R() * 3 | 0, R() * 3 | 0], o = [other(5, s[0]), other(4, s[1]), other(3, s[2])], L = [s, [s[0], s[1], o[2]], [s[0], o[1], s[2]], [o[0], s[1], s[2]], [s[0], other(4, s[1]), other(3, s[2])]], W = (place = g.done || g.known ? any(PLACES) : PLACES[0]).w.slice().sort(() => R() - .5), P = crowd.slice().sort(() => R() - .5); T = P[0]; P.forEach((p, i) => { dress(p, L[i]); put(p, W[i]); }); }
function again() { const L = PLACES.filter(p => p !== place && hyp(p.x - bike.x, p.z - bike.z) > 70); place = any(L.length ? L : PLACES); put(T, any(place.w)); } // 달아난 교수는 다른 장소에서 다시 산책하고, 그 이름을 화면에 알려 준다
// ---------- 걷기 ----------
function go(p, x, z, v, dt) { const a = x - p.x, b = z - p.z, l = hyp(a, b), m = Math.min(l, v * dt); p.v += (v - p.v) * Math.min(1, dt * 6); if (l > .001) { p.x += a / l * m; p.z += b / l * m; p.yaw += wrap(Math.atan2(a, b) - p.yaw) * Math.min(1, dt * (v > 2 ? 10 : 5)); } p.ph += p.v * dt * (p.v > 2.4 ? 2.75 : 4.6) / p.h; return l < .35; }
const foot0 = (p, dt) => { const y = floorAt(p.x, p.z, p.y); p.y += (y - p.y) * Math.min(1, dt * 12); if (Math.abs(p.y - y) > 1) p.y = y; };
function amble(p, dt) { // 산책: 두 자리를 오가며 가끔 선다. 눈치챈 교수는 자주 돌아본다
  p.ex = p.ez = 0; p.t -= dt; const w = p.w[p.k], wary = p === T && g.known;
  if (p.mode === 'walk') { if (go(p, w[0], w[1], wary && p.quick > 0 ? 2 : 1.05, dt)) { p.k ^= 1; p.mode = 'rest'; p.t = 2.5 + R() * 3; p.base = p.yaw; } else if (wary && (p.wait -= dt) < 0) { p.mode = 'tell'; p.t = .85; } }
  else { p.v *= Math.exp(-dt * 9); if (p.mode === 'rest') p.yaw += wrap(p.base + Math.sin(clock * .9 + p.h * 90) * .7 - p.yaw) * Math.min(1, dt * 3); if (p.mode === 'tell' && p.t < 0) { p.mode = 'look'; p.t = 1.9 + R(); p.base = p.yaw + PI + (R() - .5) * .8; } else if (p.mode === 'look') p.yaw += wrap(p.base + Math.sin(clock * 1.7) * .3 - p.yaw) * Math.min(1, dt * 8); else if (p.mode === 'talk') p.yaw += wrap(Math.atan2(bike.x - p.x, bike.z - p.z) - p.yaw) * Math.min(1, dt * 6); if (p.t < 0 && p.mode !== 'held') { p.mode = 'walk'; p.wait = 4 + R() * 5 - lvl() * .7; } }
  p.quick = (p.quick || 0) - dt; foot0(p, dt); }
function run(p, dt) { // 달아난다: 주차장에서는 길을 따라, 밖에서는 막히지 않은 쪽으로
  p.t -= dt; p.ex = p.ez = 0; if (garZone(p.x, p.z, p.y) < 2) { const [x, z] = garNext(p.x, p.z, p.y, garXZ(5.9, 21), false); go(p, x, z, 4, dt); } else { const a = Math.atan2(p.x - bike.x, p.z - bike.z); let y = p.yaw; for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3]) { const b = a + o, X = p.x + Math.sin(b) * 1.4, Z = p.z + Math.cos(b) * 1.4; if (!blocked(X, Z) && Math.abs(H(X, Z) - p.y) < 1) { y = b; break; } } go(p, p.x + Math.sin(y) * 3, p.z + Math.cos(y) * 3, 4, dt); gather(p.x, p.z, .8, p.y + .35, p.y + 1.6, null, null); if (deepest(p.x, p.z, .28) > .002) { const [x, z] = exz(); p.x += x; p.z += z; } }
  foot0(p, dt); if (hyp(p.x - bike.x, p.z - bike.z) > 45 || p.t < -22) p.on = false; }
// ---------- 길게 누르기 ----------
function hold(key, label, sec, dt, F_) { g.near = true; g.label = label; used = true; if (hk !== key) { hk = key; hp = 0; fresh = !F_; } if (!F_) { fresh = true; hp = Math.max(0, hp - dt * 1.5); drop(); return false; } if (!fresh) return false; busy = true; bike.hold = true; bike.run = false; hp += dt / sec; if (hp < 1) return false; hp = 0; fresh = false; drop(); return true; }
const drop = () => { if (busy) { busy = false; bike.hold = false; } }, ask = label => { g.near = true; g.label = label; return tap; };
// ---------- 의뢰 ----------
function accept() {
  setup(); const w = words(spec), L = !g.done ? [['학생', '저, 저기요… 혹시 그 해결사님 맞으시죠?'], ['학생', '이번 학기에 C+을 받았어요. 출석도 다 하고 과제도 다 냈는데요!'], ['학생', '이유를 여쭤보니까 “느낌이 그랬다”고만 하세요. 그 C+ 하나 때문에 장학금이 날아가요.'], ['학생', '그 교수님 좀 모셔 와서… 설득 좀 해 주세요. 국제관 지하주차장 왼쪽 끝에 기계실이 있어요. 근로장학생이라 열쇠가 있거든요.'], ['학생', '약속만 받으면 안 돼요. 그 자리에서 바로 성적을 고치게 해야 해요. 노트북은 거기 있어요.'], ['학생', `이 시간에는 늘 ${place.n}에서 산책하세요. 다른 교수님들도 나와 계시니까 생김새를 잘 보세요!`]] : [['학생', '해결사님! 큰일 났어요. 이번엔 다른 과목이에요…'], ['학생', '또 C+이에요. 이번 교수님도 이유는 “느낌”이래요.'], ['학생', `지금 ${place.n}에서 산책 중이실 거예요. 기계실 열쇠는 그대로 쓰시면 돼요!`]];
  L.push(['학생', `${w[0]}, ${w[1]}, ${w[2]}. 세 가지가 다 맞는 분이에요. 성적만 고쳐 주시면 모아 둔 알바비 사십만 원, 신고까지 안 당하면 이십만 원 더 드릴게요!`]);
  const S = shots(L.map(q => q[1]), [HALL.x, HALL.z], HALL.d, '학생'); S[0].walk = [S.stand.slice(0, 3)]; cut.play({ shots: S, done: () => { reset(); g.st = 1; g.known = false; save(); cut.card('C+을 A+로', '1단계 · 교수 찾기'); } }); }
function reset() { Object.assign(g, { p: 0, noise: 0, typ: 0, clean: !law.stars }); stare = sus = spy = eyed = spotted = away = loud = jolt = cryT = fear = resc = strikes = step4 = gone = 0; loudW = 9; cryW = 8; yell = posted = false; visit = ev = null; evW = 4; if (C) C.keep = false; C = null; boiler.open = false; boiler.screen('off'); boiler.chair(...CHAIR, yawA); if (hero.act === grip || hero.act === bend) hero.act = null; drop(); }
function fail(k) { // 교수를 놓쳤다: 누군지는 아니까 다시 찾기만 하면 된다
  const away_ = g.st === 3; if (C) { if (away_) { T.x = C.cx + C.hz * 1.6; T.z = C.cz - C.hx * 1.6; T.y = floorAt(T.x, T.z, C.fy ?? bike.y); } C.keep = false; } const c = calm, y = yell; reset(); calm = c; yell = y; g.st = 1; g.known = true; bike.load = false; T.gone = T.ghost = false; T.mode = 'run'; T.t = 0; T.v = 0; note(k, hero.dead ? 99 : 7); law.clearPosts(); save(); if (!hero.dead) { sound.sting(); prof(k === 'rescue' ? '살았다! 자네 얼굴 기억했네!' : '사람 살려! 저기 저 사람이에요!', 1); } }
// ---------- 신고 ----------
const spot = r => { if ((eye -= 1) < 0) { eye = 12; eyes = report.seers(r); } return eyes; };
function crime(t = 14) { if (calm > 0) return; calm = t; sound.sting(); law.crime(); }
function caught(t, q = guards[0]) { if (yell) return; yell = true; visit = null; g.clean = false; stare = 0; sound.sting(); ch.shake += 2; for (const o of guards) if (hyp(o.x - bike.x, o.z - bike.z) < hyp(q.x - bike.x, q.z - bike.z) - 6) q = o; for (const o of guards) o.chase(() => [bike.x, bike.z, bike.y], o === q); report.loc = garXZ(4, 21); talk.say('wit', '경비원', t, q.mouth); if (law.stars && !law.hid) report.onShop?.(); else report.shop(report.loc, '국제관 지하주차장', '경비원'); }
const nearest = (x, z) => { const L = guards.slice(0, 2), F_ = L.filter(o => o.st !== 'run'); return (F_.length ? F_ : L).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))[0]; };
// ---------- 1 찾기 ----------
function find(dt, F_) {
  let b = null, bd = 1e9, be = 1e9; for (const p of crowd) { if (!p.on) { if (p === T && (gone += dt) > 2) { gone = 0; again(); } continue; } if (p.mode === 'run') { run(p, dt); continue; } const d = hyp(p.x - bike.x, p.z - bike.z); if (d < 190) amble(p, dt); const e = d + (g.known && p !== T ? 8 : 0) /* 누군지 알면 그 교수를 먼저 본다 */; if (e < be) { be = e; bd = d; b = p; } }
  for (const p of crowd) if (p !== b) p.sees = false; coneOn = b && bd < 24 && !cut.on ? b : null; if (!b) return; if ((seeT -= dt) < 0) { seeT = .1; const d = bd; b.sees = false; if (d < 12 && Math.abs(bike.y - b.y) < 3) { phys.skip = bike.car; const t = sweep(b.x, b.y + 1.6, b.z, bike.x, bike.y + 1.2, bike.z, .05); phys.skip = null; b.sees = t * d > d - .5 && (d < .7 || Math.abs(wrap(Math.atan2(bike.x - b.x, bike.z - b.z) - b.yaw)) < 1.0); } if (cone && coneOn) cone.cast(b.x, b.y + 1.5, b.z, b.y, b.yaw); }
  const sp = hyp(bike.wx, bike.wz), me = b === T && g.known; if (foot() && bd < 6 && sp > 3 && b.mode !== 'look' && b.mode !== 'talk') { b.mode = 'look'; b.t = 2; b.base = Math.atan2(bike.x - b.x, bike.z - b.z); } // 뛰는 소리에 돌아본다
  if (me && b.sees && free() && bd < 11) { sus += dt * cl(1.15 - bd / 11, .2, .9) * (1 + .15 * lvl()); if (sus >= 1) { sus = 0; b.quick = 9; b.mode = 'walk'; b.wait = 9; ch.shake += 1; prof('또 자네인가! 저리 가게! 사람 부르겠네!'); if (++spotted > 1) { spotted = 0; crime(); } } } else sus = Math.max(0, sus - dt * .22);
  if (!foot()) return; const a = Math.abs(wrap(Math.atan2(bike.x - b.x, bike.z - b.z) - b.yaw)), rear = a > 1.75;
  if (bd < 1.75 && rear && !b.sees && b.mode !== 'talk') { if (hold('grab', '길게 눌러 붙잡기', .8, dt, F_)) return seize(b); if (busy) { b.mode = 'held'; b.t = .25; b.v = 0; bike.face += wrap(Math.atan2(b.x - bike.x, b.z - bike.z) - bike.face) * Math.min(1, dt * 12); if (spot(13) > 0 && (stare += dt) > .7) { stare = 0; crime(); } } else if (b.mode === 'held') { b.mode = 'look'; b.t = 1.6; b.base = Math.atan2(bike.x - b.x, bike.z - b.z); } return; }
  if (b.mode === 'held') { b.mode = 'walk'; b.wait = 4; } if (bd < 2.7 && !b.clear && !me && ask('말 걸기')) { b.mode = 'talk'; b.t = 4; if (b === T) { g.known = true; b.wait = 2; spotted = 0; prof('C+? 그 정도면 후하게 준 걸세. 이의 신청은 안 받네!', 1); sound.coin(); note('known', 6); save(); } else { b.clear = true; say(b, '다른 교수', any(['C+요? 난 이번 학기에 강의가 없었는데요.', '사람 잘못 보셨네. 나는 전부 A 주는 교수예요.', '이의 신청 기간은 지났… 어? 내 학생이 아니네?', '나도 학생 때 그 양반한테 C+ 받았어요. 힘내요.'])); } } }
function seize(b) { sound.hit(1.5); ch.shake += .8; stare = 0; if (b !== T) { b.mode = 'run'; b.t = 0; b.clear = true; say(b, '다른 교수', '누, 누구세요! 사람 살려!'); note('wrong', 5); return crime(); } g.known = true; g.st = 2; g.clean = !law.stars && !report.owner; T.mode = 'drag'; T.ghost = true; cryW = 6; cryT = 0; prof(any(['읍! 누, 누구인가! 이거 놓게!', '뭐, 뭐 하는 짓인가! 나 교수일세!'])); note('got', 6); if (report.seers(12) > 0) crime(); save(); }
// ---------- 2·4 끌고 가기 ----------
function grip() { const { P } = kit, r = { q: P }; P[12] = 1; arm(r, -1, [.34, 1.26, .17]); arm(r, 1, [.10, 1.18, .33]); }
const bend = () => { if (hero.st === 'blow') kit.P[6] += .20; }; // 앉은 사람의 얼굴 높이로 숙여 친다
const side = () => { const y = bike.tp ? bike.face : bike.yaw, s = Math.sin(y), c = Math.cos(y); return [bike.x + c * .48 + s * .10, bike.z - s * .48 + c * .10, y]; };
function follow(dt, snap) { let [x, z, y] = side(); gather(x, z, .6, bike.y + .35, bike.y + 1.6, null, null); if (deepest(x, z, .2) > .004) { const [a, b] = exz(); x += a; z += b; } const e = snap || hyp(x - T.x, z - T.z) > 2.5 ? 1 : Math.min(1, dt * 15); T.x += (x - T.x) * e; T.z += (z - T.z) * e; T.yaw += wrap(y - T.yaw) * (snap ? 1 : Math.min(1, dt * 12)); const f = floorAt(T.x, T.z, bike.y); T.y += (f - T.y) * (snap || Math.abs(f - T.y) > .8 ? 1 : Math.min(1, dt * 14)); T.v = hyp(bike.wx, bike.wz); T.ph = bike.ph + .5; T.ex = T.ez = 0; }
function shout(r = 26) { prof(any(['사람 살려요! 여기요!', '도와주세요! 이 사람이 저를 끌고 가요!'])); ch.shake += .6; sound.warn(.8); if (deep()) { for (const o of guards) o.hear(T.x, T.z, 22, '방금 누가 소리쳤는데?'); } else if (report.seers(r) > 0) crime(); }
function cry(dt, every, onShout) { // 소리치기 직전에 버둥거린다. 그때 입을 막는다
  if (cryT > 0) { cryT -= dt; if (hyp(bike.x - T.x, bike.z - T.z) < 2.3 && ask('입 막기')) { cryT = 0; cryW = every(); sound.hit(.9); prof('읍! 읍읍!'); return; } if (cryT <= 0) { cryT = 0; cryW = every(); onShout(); } return; } if ((cryW -= dt) < 0) { cryT = 1.75 - .15 * lvl(); sound.warn(.35); prof('사, 사람 살…', -1); } }
const every = () => 8 + R() * 6 - lvl();
function escort(dt, F_) {
  if (hero.st === 'down') return fail('lost'); if (!bike.walk || pub.in) return fail('lost'); const in_ = deep(); g.st = in_ ? 4 : 2; bike.load = true; hero.pick = 0; hero.act = grip; follow(dt); if (!free()) return;
  if (rescue(dt)) return; cry(dt, every, shout); if (cryT > 0) return watch(dt, in_); watch(dt, in_); if (g.st < 2) return;
  if (in_) { const d = hyp(bike.x - DOORF[0], bike.z - DOORF[1]), [ca, cb] = CHAIR, [x, z] = garXZ(ca, cb); if (inRoom() && hyp(bike.x - x, bike.z - z) < 1.8) { if (ask('의자에 앉히기')) sit(); } else if (!boiler.open && d < 1.5 && hold('door', '길게 눌러 기계실 열기', .7, dt, F_)) { boiler.open = true; sound.clink(.7); } return; }
  const v = veh.near; if (!v) return; if (v.tk || v.ref.tk || v.ref.k === 5) { g.near = true; g.label = '두 바퀴에는 못 태웁니다'; return; } if (ask(v.driver ? '차 뺏어 교수 태우기' : '교수 태우고 타기')) load(); }
function watch(dt, in_) { // 보는 눈: 밖에서는 행인과 경찰, 주차장에서는 경비원과 카메라
  if (copSees()) crime(6); if (!in_) { const n = law.stars ? 0 : spot(bike.run ? 11 : 8); stare = n ? stare + dt : Math.max(0, stare - dt * .8); if (stare > 2.6) { stare = 0; crime(); } return; }
  const q = !yell && guards.find(o => o.sees); if (q) { stare += dt; if (stare > .75) caught('어? 교수님! 거기 지금 뭐 하는 겁니까!', q); } else stare = Math.max(0, stare - dt);
  if (cams.sees >= 0 && !yell && eyed <= 0) { spy += dt; if (spy > .9) { const n = cams.sees + 1; spy = 0; eyed = 9; sound.warn(.9); if (++spotted > 1) caught('카메라에 다 찍혔습니다! 경찰 불렀어요!'); else { note('cam', 4); nearest(bike.x, bike.z).seek(bike.x, bike.z, null, `${n}번 카메라에 누가 끌려가는데? 가 볼게.`); } } } else spy = Math.max(0, spy - dt * .6); }
// ---------- 3 차로 옮기기 ----------
function load() { const was = veh.near; if (!was) return; hero.act = null; bike.load = false; drop(); veh.take(); C = veh.job?.c || null; if (!C) return; T.gone = true; T.mode = 'car'; C.keep = true; g.st = 3; away = loud = jolt = 0; loudW = 7 + R() * 4; pv = 0; sound.door(.8); note('drive', 6); prof('뒷자리에 구겨 넣지 말게! 허리가 안 좋단 말일세!'); }
function ride(dt) {
  if (!C || !own.includes(C)) return fail('lost'); T.x = C.cx; T.z = C.cz; T.y = (C.fy ?? bike.y) - .3; const on = bike.car === C, d = hyp(C.cx - bike.x, C.cz - bike.z);
  if (on) { away = 0; const dv = (bike.v - pv) / Math.max(dt, 1e-3), w = Math.abs(wrap(bike.yaw - py)) / Math.max(dt, 1e-3) * Math.abs(bike.v), shake = Math.abs(pv) > 2.5 && Math.abs(dv) > 6.2 && dv * pv < 0 || w > 5.2; pv = bike.v; py = bike.yaw; if (!free()) return;
    if (loud > 0) { loud += dt / (6 - .5 * lvl()); jolt = shake ? jolt + dt : Math.max(0, jolt - dt * .3); if (jolt > .16) { loud = 0; jolt = 0; loudW = 9 + R() * 6; fear = Math.min(.2, fear + .05); sound.hit(2); prof('으악! 알았네, 조용히 하겠네! 운전 좀 살살 하게!'); } else if (loud >= 1) { loud = 0; jolt = 0; loudW = 8 + R() * 5; sound.warn(.9); prof('살려 주세요! 저 지금 끌려가고 있어요!'); if (report.seers(32) > 0) crime(); } }
    else if ((loudW -= dt) < 0) { loud = .01; jolt = 0; sound.nail(); prof('(창문을 두드리며) 여기요! 여기 좀 봐 주세요!'); } }
  else { pv = 0; loud = Math.max(0, loud - dt * .2); if (veh.job) return; away = d > 26 ? away + dt : Math.max(0, away - dt); if (away > 14) return fail('lost'); if (foot() && deep() && d < 3.6 && hyp(C.vx, C.vz) < .5 && ask('교수 내리기')) { g.st = 4; T.gone = false; T.mode = 'drag'; T.ghost = true; follow(dt, true); C.keep = true; cryW = 5; cryT = 0; sound.door(.7); prof('여긴… 지하주차장 아닌가? 내 차는 저쪽인데…'); } } }
// ---------- 5 설득 ----------
const RS = (a, b, h) => { const [x, z] = garXZ(a, b); return [x, F0 + h, z]; }, SEE = { wide: [[-27.4, -10.4, 1.72], [-27.7, -10.2, 1.68], [-29.2, -8.2, 1.02], 48], face: [[-28.3, -7.65, 1.42], [-28.45, -7.75, 1.40], [-29.55, -8.3, 1.22], 40], hero: [[-30.45, -9.05, 1.5], [-30.35, -8.95, 1.5], [-28.4, -8.25, 1.52], 44], desk: [[-28.95, -6.0, 1.5], [-29.05, -6.05, 1.48], [-29.55, -7.4, 1.18], 42], scr: [[-28.92, -7.52, 1.62], [-28.98, -7.44, 1.56], [-29.52, -6.80, .92], 40] };
const film = (L, stand) => { const S = L.map(([who, text, v]) => { const [c, t, a, fov] = SEE[v]; return { who, text, cam: RS(...c), to: RS(...t), at: RS(...a), fov }; }), [a, b, yaw] = stand; S.stand = [...RS(a, b, 0), yaw]; return S; };
function seat(ab, yaw, mode) { [T.x, T.z] = garXZ(...ab); T.y = F0; T.yaw = yaw; T.mode = mode; T.v = 0; T.ghost = false; boiler.chair(ab[0], ab[1], yaw); }
function sit() { hero.act = null; bike.load = false; g.st = 5; g.p = fear; g.noise = 0; step4 = 0; since = 9; strikes = 0; visit = null; cryT = 0; seat(CHAIR, yawA, 'sit'); sound.creak(.4); if (C) C.keep = false; if (yell) return; boiler.open = false;
  cut.play({ shots: film([['교수', '여, 여기가 어딘가! 자네, 누가 보냈나!', 'wide'], ['해결사', 'C+ 하나만 고쳐 주시면 됩니다.', 'hero'], ['교수', '성적은 절대 못 고치네! 나는 한 번 준 학점은 안 바꿔!', 'face']], [-28.45, -8.3, yawA + PI]), done: () => cut.card('교수 설득하기', '주먹으로 A+까지 · 소리가 차면 경비원이 옵니다') }); }
const guardD = () => Math.min(...guards.map(o => o.on ? hyp(o.x - DOORF[0], o.z - DOORF[1]) : 99)), listening = () => !!visit && hyp(visit.x - DOORF[0], visit.z - DOORF[1]) < 2.4;
function fist(dt) { // 주먹이 닿았으면 그 종류, 아니면 -1. 앉은 사람이니 발차기는 주먹으로 바꾼다
  since += dt; const d = hyp(T.x - bike.x, T.z - bike.z), b = hero.st === 'blow'; hero.pick = 0; if (d < 2 && !hero.act) hero.act = bend; else if (d > 2.4 && hero.act === bend) hero.act = null; if (b && !hero.hitDone && d < 2.5) { hero.tgt = T; if (hero.t < .12 && ![0, 1, 2, 6, 7, 8].includes(hero.k)) hero.k = hero.combo = any([0, 1, 2, 6, 8]); }
  const h = b && hero.hitDone, land = h && !hitWas; hitWas = h; if (!land || d > 1.55 || Math.abs(wrap(Math.atan2(T.x - bike.x, T.z - bike.z) - (bike.tp ? bike.face : bike.yaw))) > 1.05) return -1;
  const s = hero.k === 2 ? -1 : 1, near = guardD() < 8.5; T.hit = 1; T.hs = s; T.fast = .3; since = 0; events.hit?.(3.6); ch.shake = Math.max(ch.shake, .45); kit.spark(T.x - (T.x - bike.x) / d * .16, T.y + (hero.k === 8 ? .95 : 1.28), T.z - (T.z - bike.z) / d * .16, 14); { const a = (T.x - bike.x) / d, c = (T.z - bike.z) / d; boiler.kick((a * GAR.rx + c * GAR.rz) * .9, (-a * GAR.rz + c * GAR.rx) * .9); }
  g.noise += (hero.k === 7 ? .19 : .145) * (near ? 1.6 : 1) * (1 + .07 * lvl()); return hero.k; }
function hush(dt) { // 소리와 문밖의 경비원
  if (since > .45) g.noise = Math.max(0, g.noise - dt * .125); if (visit && visit.st !== 'seek') visit = null;
  if (g.noise >= 1 && !visit && !yell) { g.noise = .85; const o = nearest(...DOORF); if (o.seek(DOORF[0], DOORF[1], leave, any(['기계실에서 무슨 소리가 나는데?', '저 안에서 쿵쿵대는 게 뭐지?']), 6 + lvl())) { visit = o; cryW = 1.2 + R() * 1.6; cryT = 0; sound.sting(); note('come', 5); } }
  if (listening() && since > .2) cry(dt, () => 99, () => { prof('여기요! 여기 사람 있어요!'); strike(); }); else if (!visit) cryT = 0; }
function leave() { if (!visit) return; talk.say('wit', '경비원', '…보일러 소리였나 보네.', visit.mouth); visit = null; g.noise = .15; }
function strike() { if (yell || !visit) return; ch.shake += 1; if (++strikes > 1) return caught('문 열어요! 안에 누구야! 신고합니다!', visit); const o = visit; sound.nail(); g.p = Math.max(0, g.p - .12); g.noise = .5; talk.say('wit', '경비원', '안에 누구 있어요? 문 좀 열어 봐요!', o.mouth); o.seek(DOORF[0], DOORF[1], leave, '', 7); visit = o; cryW = 99; note('knock', 4); }
function rescue(dt) { // 경비원이나 경찰이 교수에게 닿으면 데려간다
  if (!yell && !law.stars) { resc = 0; return false; } let d = 99; if (yell) for (const o of guards) if (o.on) d = Math.min(d, hyp(o.x - T.x, o.z - T.z)); for (const u of law.units) for (const p of u.men) if (p.on) d = Math.min(d, hyp(p.x - T.x, p.z - T.z)); resc = d < 3.5 ? resc + dt : Math.max(0, resc - dt); if (resc > 3) { fail('rescue'); return true; } return false; }
const OUCH = ['악!', '아야야!', '잠깐, 말로 하세!', '안경! 안경은 놔두게!', '아이고, 나 죽네!', '이, 이건 교권 침해일세!', '으윽… 평가는 공정했네!'], OFFER = ['', 'B0! B0면 됐지? 이제 풀어 주게!', 'B+! B+까지는 해 주겠네!', 'A0! A0일세! A+는 비율이 있어서 안 되네!'];
function strayed(dt) { away = hyp(T.x - bike.x, T.z - bike.z) > 32 ? away + dt : 0; if (away > 12) { fail('lost'); return true; } return false; }
function persuade(dt) {
  if (rescue(dt) || strayed(dt)) return; const k = free() ? fist(dt) : -1; hush(dt); if (g.st !== 5) return; door(dt); const dec = since > 1.6 ? (.011 + .003 * lvl()) * dt : 0; if (dec) g.p = Math.max(0, g.p - dec);
  if (k >= 0) { if (listening()) return strike(); g.p += (.043 - .003 * lvl()) * (k === 7 ? 1.4 : k === 6 || k === 2 ? 1.15 : 1); const n = Math.min(4, Math.floor(g.p * 4 + 1e-6)); if (n > step4 && n < 4) { step4 = n; sound.coin(); prof(OFFER[n], .6); } else if (!talk.on || R() < .3) prof(any(OUCH), -1.2); }
  if (g.p >= 1) promise(); }
function promise() { g.p = 1; g.st = 6; g.typ = 0; ev = null; evW = 4.5; visit = visit && listening() ? visit : null; g.noise *= .4; cryT = 0; hero.act = null; sound.coin(); const go6 = () => { seat(DESK, yawB, 'desk'); boiler.screen('type', 0); }; if (yell || visit) { go6(); prof('그만, 그만! 알았네! A+! 지금 바로 입력하겠네!', 1); return; }
  go6(); cut.play({ shots: film([['교수', '그만! 그만하게! 알았네, A+! A+로 올려 주겠네!', 'desk'], ['해결사', '말로만 말고요. 지금 여기서 입력하시죠.', 'wide'], ['교수', '(훌쩍) 노트북… 이리 주게.', 'scr']], [-28.55, -8.05, Math.atan2(...DESK.map((v, i) => garXZ(...DESK)[i] - garXZ(-28.55, -8.05)[i]))]), done: () => cut.card('성적 입력 지키기', '엉뚱한 짓을 하면 바로 때리세요') }); }
// ---------- 6 성적 입력 ----------
function type(dt) {
  if (rescue(dt) || strayed(dt)) return; const k = free() ? fist(dt) : -1; hush(dt); if (g.st !== 6) return; door(dt); if (k >= 0 && listening()) return strike();
  if (cut.on) return; if (ev) { ev.t += dt; if (k >= 0) { ev = null; evW = 3.2 + R() * 3.5 - .3 * lvl(); prof(any(['아야! 실수, 실수일세! 다시 누르겠네!', '윽! 손이 미끄러졌네!', '알았네, 알았어! A+ 맞지?'])); } else if (ev.t > ev.T) { if (ev.k === 'low') { g.typ = Math.max(0, g.typ - .32); sound.warn(.8); prof('어이쿠, C+로 저장됐네? 이거 어쩌나.'); } else { sound.sting(); prof('기계실이에요! 빨리 좀 와 주세요!'); g.noise = 1; } ev = null; evW = 3.5 + R() * 3; } }
  else { if (k >= 0) { g.typ = Math.max(0, g.typ - .05); prof(any(['지금 치고 있지 않나!', '아야! 왜 또 때리나, 제대로 하고 있는데!'])); } if (hyp(bike.x - T.x, bike.z - T.z) < 9) { g.typ += dt / (23 + 2.5 * lvl()); if ((tick -= dt) < 0) { tick = .10 + R() * .16; sound.tick(.16 + R() * .1); } } if (g.typ < .94 && (evW -= dt) < 0) { ev = { k: R() < .62 ? 'low' : 'call', t: 0, T: 2.5 - .2 * lvl() }; prof(ev.k === 'low' ? any(['음… C… 플러스… 저장…', 'A가… 아니라 C였던가…']) : '(슬쩍) …여보세요, 거기 경비실이죠?', -1); sound.tick(.9); } }
  boiler.screen(ev?.k === 'low' ? 'low' : 'type', g.typ); if (g.typ >= 1) saved(); }
function saved() { g.st = 7; g.typ = 1; ev = null; visit = null; cryT = 0; hero.act = null; boiler.screen('done'); boiler.open = true; sound.clink(1.3); sound.coin(); T.mode = 'desk'; gone = 0; save(); note('saved', 8); if (yell || law.stars) { prof('저장됐네! 이제 됐지? 나 좀 놔 주게!', 1); return; }
  cut.play({ shots: film([['교수', '…저장됐네. A+. 내 평생 처음 주는 A+일세.', 'scr'], ['해결사', '학생이 아주 기뻐할 겁니다.', 'wide'], ['교수', '신고는 안 할 테니… 제발 집에 좀 보내 주게.', 'desk']], [-28.55, -8.05, Math.atan2(...DESK.map((v, i) => garXZ(...DESK)[i] - garXZ(-28.55, -8.05)[i]))]), done: () => cut.card('성적 정정 완료', '7단계 · 학생에게 알려 주세요') }); }
function door(dt) { // 안에 있을 때 문은 저절로 닫히고, 들어오려는 경비원·경찰 앞에서는 열린다
  const near = yell && guards.some(o => o.on && o.st === 'run' && hyp(o.x - DOORF[0], o.z - DOORF[1]) < 1.6) || law.stars > 0 && law.units.some(u => u.men.some(p => p.on && hyp(p.x - DOORF[0], p.z - DOORF[1]) < 1.6)), [a, b] = garAB(bike.x, bike.z), d = level() ? hyp(a - (GAR.A0 - .1), b - ROOM.D) : 99; if (near) { if (!boiler.open) sound.bang(); boiler.open = true; return; } if (boiler.open) { if (d > 1.7) boiler.open = false; } else if (d < 1.35 && foot() && !g.near && ask('문 열기')) boiler.open = true; }
// ---------- 7 알리기 ----------
function deliver() { g.st = 8; save(); talk.hide(); const c = g.clean; cut.play({ shots: shots(['어! 방금 알림이 왔어요. 성적이 정정됐대요!', 'C+가… A+가 됐어요! 진짜로요! 이제 장학금도 나와요!', c ? '아무 일도 없었던 거죠? 저도 아무것도 몰라요.' : '아까 국제관 쪽에 사이렌이 울리던데… 저 때문은 아니죠?', '약속한 알바비예요. 교수님은… 괜찮으신 거죠?'], [HALL.x, HALL.z], HALL.d, '학생'), done: paid }); }
function paid() { const v = PAY + (g.clean ? CLEAN : 0), c = g.clean; g.st = 0; g.done++; g.known = false; wait = 60; hid = true; law.clearPosts(); save(); cash.spend(-v); cash.onPick?.(v); cut.card('의뢰 완료', ['약속한 돈 40만', c && '신고 없음 +20만'].filter(Boolean).join(' · '), won(v)); }
function student(dt) { // 학생회관 앞의 학생
  const d = hyp(bike.x - kid.x, bike.z - kid.z), want = offer() || g.st > 6; if (hid) { if (kid.on && d > 60) kid.on = false; if (!kid.on) hid = false; } else if (want && !kid.on) { Object.assign(kid, { on: true, x: HALL.x, z: HALL.z, y: H(HALL.x, HALL.z), yaw: Math.atan2(...HALL.d), mode: 'kid' }); } else if (!want && kid.on && d > 60) kid.on = false;
  if (!kid.on || !want || !free() || hid) return; const h = g.home, q = hyp(h[0] - bike.x, h[2] - bike.z); if (q > 1.7) out = true; if (law.stars) { if (g.st === 7 && q < 12 && (nag -= dt) < 0) { nag = 9; say(kid, '학생', '경, 경찰이 따라오잖아요! 떼고 오세요!'); } return; }
  if (q < 1.15 && out && bike.walk && !bike.air && !veh.job) { out = false; talk.hide(); g.st === 7 ? deliver() : accept(); return; } if (q < 2.6 && !bike.walk && Math.abs(bike.v) < 2.5 && (nag -= dt) < 0) { nag = 9; say(kid, '학생', '저… 잠깐만 내려 주시면 안 돼요?'); } else if (q < 13 && q > 1.7 && !talk.on && (call -= dt) < 0) { call = 20; say(kid, '학생', g.st === 7 ? '어떻게 됐어요? 빨리요, 빨리!' : g.done ? '해결사님! 여기요, 여기!' : '저기요! 혹시… 곤란한 일 해결해 준다는 분이세요?'); } }
// ---------- 표시할 곳 ----------
const ring = () => pub.in || cut.on || hero.dead || law.stars ? null : offer() || g.st === 7 ? g.home : null;
const marks = () => { if (offer() || g.st === 7) return [[g.home[0], g.home[2], '학']]; if (g.st !== 1) return []; return g.known ? T?.on && T.mode !== 'run' ? [[T.x, T.z, 'C+']] : [] : farOff(25) ? [] : crowd.filter(p => p.on && !p.clear).map(p => [p.x, p.z, '?']); };
function goal() { if (pub.in || hero.dead || cut.on || busy) return null; const s = g.st; if (s === 1) return g.known ? T?.on && T.mode !== 'run' ? [T.x, T.z, T.y + 2.3] : null : farOff() ? [place.x, place.z, H(place.x, place.z) + 2.3] : null; if (s === 2) return last && own.includes(last) ? [last.cx, last.cz, (last.fy ?? bike.y) + 1.9] : null; if (s === 3) { if (bike.car !== C && !veh.job && !deep()) return C && [C.cx, C.cz, (C.fy ?? bike.y) + 1.9]; if (deep()) return bike.car === C ? [...DOORF, F0 + 1.75] : C && [C.cx, C.cz, F0 + 1.7]; const [x, z] = garXZ(5.9, 15); return [x, z, 64.4]; }
  if (s === 4) { if (inRoom()) { const [x, z] = garXZ(...CHAIR); return [x, z, F0 + 1.1]; } return [...DOORF, F0 + 1.75]; } if ((s === 5 || s === 6) && !inRoom()) return [T.x, T.z, F0 + 1.7]; return s === 7 && kid.on ? [kid.x, kid.z, kid.y + 2.3] : null; }
// ---------- 매 프레임 ----------
const S6 = { 1: find, 2: escort, 3: ride, 4: escort, 5: persuade, 6: type };
function step(dt) {
  quest.other = g.st > 0; if (g.st > 0) quest.busy = true; g.msgT -= dt; wait -= dt; calm -= dt; eyed -= dt; clock += dt; const F_ = g.btn || !!keys.KeyF; tap = F_ && !F1 && !cut.on; F1 = F_; g.near = false; g.label = ''; used = false; coneOn = null;
  if (bike.car && !bike.car.tk && bike.car.k !== 5) last = bike.car; if (g.st === 8 && !cut.on) paid(); if (g.st > 0 && g.st < 7 && !T) { setup(); g.st = 1; } if (g.msgT > 8 && !hero.dead) g.msgT = 7;
  if (hero.dead) { if (g.st > 1 && g.st < 7) fail('dead'); drop(); } else { student(dt); S6[g.st]?.(dt, F_); if (busy && !used) { drop(); hp = 0; } } bike.load = bike.load || g.st === 2 || g.st === 4;
  if (g.st !== 1) for (const p of crowd) { if (!p.on || p === T && g.st > 1) continue; if (p.mode === 'run') run(p, dt); else { const d = hyp(p.x - bike.x, p.z - bike.z); if (d > 60 || !g.st) { if (d > 60) p.on = false; } if (p.on && p.mode !== 'desk' && p.mode !== 'sit') amble(p, dt); } }
  if (g.st !== 2 && g.st !== 4 && hero.act === grip || g.st !== 5 && g.st !== 6 && hero.act === bend) hero.act = null; if (g.st !== 5 && g.st !== 6 && !boiler.open && inRoom()) boiler.open = true; // 안에 갇히지 않는다
  if (T && (g.st === 7 || g.st === 0) && (T.mode === 'desk' || T.mode === 'sit') && hyp(T.x - bike.x, T.z - bike.z) > 34) { T.on = false; boiler.screen('off'); boiler.chair(...CHAIR, yawA); boiler.open = false; }
  if (yell && guards.every(o => !o.on || hyp(o.x - bike.x, o.z - bike.z) > 46) && !report.owner) { yell = false; for (const o of guards) o.calm(); }
  if (g.st > 1 && g.st < 8 && (law.stars || report.owner > 0 && report.who)) g.clean = false; if (g.st === 3 && law.stars && !posted) { posted = true; law.posts(law.along([bike.x, bike.z], garXZ(5.9, 20))); } if (posted && !law.stars) { posted = false; law.clearPosts(); }
  let k = 0; if (g.st === 1) k = Math.max(sus * .9, busy ? .6 : 0); if (g.st === 2 || g.st === 4) k = cryT > 0 || stare > .4 || spy > .2 ? .8 : .3; if (g.st === 3) k = loud > 0 ? .4 + .5 * loud : .2; if (g.st === 5 || g.st === 6) k = Math.max(g.noise * .8, visit ? .85 : 0, ev ? .7 : 0); if (yell && g.st > 1 && g.st < 7) k = .9; if (g.st > 1 && law.stars) k = Math.max(k, law.hid ? .45 : .8); g.tense = pub.in || cut.on ? 0 : k; if (g.st > 0 || shownQ) { show(gauge()); shownQ = g.st > 0; } }
let shownQ = false;
// ---------- 몸짓과 그리기 ----------
function moves(p, dt) {
  const w = p.want, r = { q: w }, sw = Math.sin(p.ph) * .14 * Math.min(1, p.v); w.fill(0); w[12] = 1; p.hit = Math.max(0, (p.hit || 0) - dt * 3.2); p.K[3] = 0; const m = p.mode, talk_ = cut.on && p === T ? .5 + .5 * Math.sin(clock * 1.9) : 0;
  if (p.D0 !== undefined) p.D[0] = m === 'sit' || m === 'desk' ? p.D0 & ~(1 << F.coat | 1 << F.pack | 1 << F.tote) /* 앉으면 코트 자락을 접고 가방은 내려놓는다 */ : p.D0;
  if (m === 'sit' || m === 'desk') { w[8] = 1.37; w[9] = 1.35; w[10] = 1.37; w[11] = 1.30; w[14] = .31; w[15] = 1; w[6] = m === 'desk' ? .22 : .08 + .03 * Math.sin(clock * 2.2);
    if (m === 'desk' && ev?.k === 'call') { arm(r, 1, [-.13, 1.50, .10]); arm(r, -1, [.14, 1.10, .40]); w[7] = .35; w[6] = .30; } else if (m === 'desk') { const a = Math.sin(clock * 21) * .02, c = Math.sin(clock * 17 + 1) * .02, u = g.st === 6 && !cut.on ? 1 : 0; arm(r, 1, [-.10 + a * u, 1.10 + c * u, .43]); arm(r, -1, [.10 + c * u, 1.10 + a * u, .43]); if (ev) w[7] = .22 * Math.sin(clock * 3); } else { const f = g.p > .5 ? 1 : 0; arm(r, 1, [-.15 + .06 * f, .99 + .42 * f * talk_, .28]); arm(r, -1, [.15 - .06 * f, .99 + .30 * talk_, .28]); }
    if (cryT > 0) { w[7] = .5 * Math.sin(clock * 15); w[6] -= .2; } if (p.hit > 0) { const e = p.hit * p.hit; w[7] += p.hs * .85 * e; w[6] -= .30 * e; arm(r, 1, [-.13, 1.40, .24]); arm(r, -1, [.13, 1.40, .24]); p.K[3] = -p.hs * .10 * e; } if (m === 'sit') boiler.chair(...CHAIR, yawA, -(p.hs || 0) * .10 * p.hit * p.hit); return; }
  if (m === 'drag') { w[6] = .26; w[7] = cryT > 0 ? .4 * Math.sin(clock * 17) : .05 * Math.sin(clock * 3); arm(r, 1, [-.07, 1.06, .27]); arm(r, -1, [.07, 1.06, .27]); return; }
  if (m === 'kid') { const d = hyp(bike.x - p.x, bike.z - p.z), near = d < 14, wave = near && d > 3 && !cut.on && (offer() || g.st === 7) ? 1 : 0; p.ex = p.ez = 0; p.v = 0; p.wv = (p.wv || 0) + (wave - (p.wv || 0)) * Math.min(1, dt * 5); const to = near ? Math.atan2(bike.x - p.x, bike.z - p.z) : Math.atan2(...HALL.d) + Math.sin(clock * .5) * .5, q = cut.on ? .5 + .5 * Math.sin(clock * 1.7) : 0; p.yaw += wrap(to - p.yaw) * Math.min(1, dt * 4); arm(r, 1, cut.on ? [-.20, 1.10 + .14 * q, .26] : [-.12, 1.12, .30]); arm(r, -1, p.wv > .02 ? [.27 + .16 * p.wv + Math.sin(clock * 9) * .12 * p.wv, .95 + .82 * p.wv, .10 + .1 * p.wv] : cut.on ? [.20, 1.06 + .12 * (1 - q), .26] : [.12, 1.10, .30]); w[6] = .06; return; }
  arm(r, 1, [-.28, .90, .04 + sw]); if (m === 'tell' || m === 'look') arm(r, -1, [.17, 1.66, .02]); else arm(r, -1, [.28, .90, .04 - sw]); w[6] = m === 'run' ? .16 : .03; if (m === 'run') { arm(r, 1, [-.24, 1.12 + sw, .22 + sw]); arm(r, -1, [.24, 1.12 - sw, .22 - sw]); } if (m === 'held') { w[6] = -.12; w[7] = .3 * Math.sin(clock * 16); arm(r, 1, [-.20, 1.42, .22]); arm(r, -1, [.20, 1.42, .22]); } if (m === 'talk') arm(r, 1, [-.16, 1.15 + .1 * Math.sin(clock * 3), .28]); }
function draw(dt, cam) { boiler.step(dt, cam); for (const p of crowd) if (p.on && !p.gone) moves(p, dt); if (kid.on) moves(kid, dt); if (cone) { const b = coneOn; if (b?.on && b.mode !== 'held') cone.draw(b.x, b.z, b.y, b.yaw, b.sees ? 1.7 : .8); else cone.hide(); } drawCast(dt, cam); }
// ---------- 화면 표시 ----------
function gauge() { // [제목, 위 이름, 위, 아래 이름, 아래, 설명, 위험, 들킴, 칸]
  if (!free()) return null; const s = g.st, d = T ? hyp(bike.x - T.x, bike.z - T.z) : 99;
  if (busy) return [hk === 'grab' ? '붙잡는 중' : '문 여는 중', '진행', hp, '시선', cl(stare / .7), eyes > 0 && hk === 'grab' ? '보는 사람이 있어요!' : '누르고 계세요', false, eyes > 0 && hk === 'grab', null];
  if (s === 1) return g.known && bike.walk && T.on && T.mode !== 'run' && d < 17 ? ['뒤로 다가가기', '거리', cl(1 - (d - 1.5) / 15), '의심', sus, T.sees ? '보고 있어요! 시야에서 벗어나세요' : T.mode === 'tell' ? '돌아보려고 해요!' : d < 2 ? '지금이에요. 등 뒤에서 붙잡으세요' : '뛰지 말고 등 뒤로 가세요', sus > .6, T.sees, null] : null;
  if (s === 2 || s === 4) return cryT > 0 || stare > .4 || spy > .2 ? ['교수 끌고 가는 중', '버둥', cl(cryT / 1.75), '시선', cl(s === 4 ? Math.max(stare / .75, spy / .9) : stare / 2.6), cryT > 0 ? '소리치려고 해요! 입을 막으세요' : s === 4 ? spy > .2 ? '카메라에 비쳤어요! 벗어나세요' : '경비원이 봐요! 불빛을 피하세요' : '누가 쳐다봐요. 자리를 옮기세요', false, true, null] : null;
  if (s === 3) return loud > 0 && bike.car === C ? ['교수가 창문을 두드립니다', '소란', loud, '흔들', cl(jolt / .16), '급브레이크나 급커브로 조용히 시키세요', loud > .6, false, null] : null; const L = listening(), n = guardD() < 8.5, T_ = yell ? '들켰어요! 경비원이 옵니다' : cryT > 0 ? '소리치려고 해요! 입을 막으세요' : L ? '경비원이 문밖에 있어요. 때리지 마세요!' : visit ? '경비원이 오고 있어요. 멈추세요!' : '';
  if (s === 5) { const q = Math.min(3, Math.floor(g.p * 4 + 1e-6)); return [`교수의 제안 · ${GRADE[q]}`, '설득', g.p, '소리', g.noise, T_ || (g.noise > .72 ? '소리가 너무 커요. 잠깐 쉬세요' : n ? '경비원이 근처예요. 살살 하세요' : since > 3 ? '교수를 때려서 A+까지 올리세요' : '좋아요. 소리가 차기 전에 쉬세요'), g.noise > .72, !!T_, [cl((q + 1) / 4 - .015, 0, .97), .03]]; }
  if (s === 6) return [`성적 입력 ${Math.floor(g.typ * 100)}%`, '입력', g.typ, '소리', g.noise, ev ? ev.k === 'low' ? 'C+를 누르려고 해요! 때리세요' : '전화를 걸어요! 때리세요' : T_ || (g.noise > .72 ? '소리가 너무 커요' : '제대로 치고 있어요. 지켜보세요'), !!ev || g.noise > .72, !!ev || !!T_, null]; return null; }
function hud() { // [종류, 제목, 설명]
  if (cut.on || pub.in) return null; const s = g.st; if (g.msgT > 0 && !hero.dead) { const M = { known: s === 1 && ['c', '찾았습니다!', '눈치챘으니 등 뒤로 돌아가 붙잡으세요'], wrong: s === 1 && ['f', '다른 사람이었습니다', '코트, 목도리, 가방이 모두 맞는지 보세요'], got: s === 2 && ['c', '교수를 붙잡았습니다', '2단계 · 가까운 차까지 끌고 가세요'], drive: s === 3 && ['c', '교수를 태웠습니다', '3단계 · 국제관 지하주차장으로 가세요'], cam: s === 4 && ['f', '카메라에 찍혔습니다', '경비원이 확인하러 옵니다. 어서 기계실로'], come: (s === 5 || s === 6) && ['f', '경비원이 옵니다', '갈 때까지 소리를 내지 마세요'], knock: (s === 5 || s === 6) && ['f', '경비원이 의심합니다', '한 번만 더 들리면 신고당합니다'], lost: s === 1 && ['f', '교수를 놓쳤습니다', '다른 곳으로 달아났어요. 다시 찾으세요'], dead: s === 1 && ['f', '교수가 풀려났습니다', '얼굴은 아니까 다시 찾으면 됩니다'], rescue: s === 1 && ['f', '교수가 구출됐습니다', '다른 곳으로 달아났어요. 다시 찾으세요'], saved: s === 7 && ['c', 'A+ 저장 완료', '학생회관 앞의 학생에게 알려 주세요'] }[g.msg]; if (M) return M; }
  if (!s || busy || s < 7 && !T) return null; if (s === 1) return g.known ? T.on && T.mode !== 'run' ? hyp(bike.x - T.x, bike.z - T.z) < 17 && bike.walk ? null : ['q', 'C+ 교수를 붙잡으세요', `${place.n} · ${words(spec)[0]} · ${last && own.includes(last) ? '등 뒤에서 몰래' : '차를 가까이 대 두면 편해요'}`] : ['q', '교수가 달아났습니다', '잠시 뒤 다른 곳에 나타납니다'] : ['q', farOff() ? `${place.n}으로 가세요` : `${place.n}에서 C+ 교수 찾기`, words(spec).join(' · ')];
  if (s === 2) return stare > .4 || cryT > 0 ? null : ['q', '차까지 끌고 가세요', veh.near ? '교수를 태우세요' : last && own.includes(last) ? '세워 둔 차로 가세요' : '아무 차나 괜찮아요. 가까운 차로'];
  if (s === 3) { if (loud > 0) return null; if (bike.car !== C) return veh.job ? null : deep() ? ['q', '교수를 내리게 하세요', '차 옆으로 가세요'] : ['f', '교수가 차에 혼자 있습니다', '달아나기 전에 돌아가세요']; return deep() ? ['q', '빈자리에 세우고 내리세요', '왼쪽 끝 기계실에 가까울수록 좋아요'] : ['q', '지하주차장으로 가세요', '국제관 앞 진입로로 내려가세요']; }
  if (s === 4) return stare > .4 || cryT > 0 || spy > .2 ? null : yell ? ['f', '경비원이 쫓아옵니다', '기계실로 들어가거나 달아나세요'] : inRoom() ? ['q', '의자에 앉히세요', '전구 아래 의자로'] : ['q', '기계실로 데려가세요', '왼쪽 통로 끝 철문. 불빛과 카메라를 피하세요'];
  if (s === 7) return law.stars ? ['f', '경찰부터 따돌리세요', '그다음 학생에게'] : ['q', '학생에게 알려 주세요', '학생회관 앞에서 기다리고 있어요']; return null; }
function build(scene) {
  const x = HALL.x + HALL.d[0] * 2.3, z = HALL.z + HALL.d[1] * 2.3; g.home = [x, H(x, z), z]; buildCast(scene); boiler.build(scene); boiler.screen('off'); cone = fan(scene, [1, .78, .20], { R: 12, half: 1.0, NR: 13, NJ: 6, near: 1, gain: .17 });
  quest.aux = { get ring() { return heist.ring || grade.ring; }, get goal() { return heist.goal || grade.goal; }, get tense() { return Math.max(heist.tense, grade.tense); } };
  const b = document.querySelector('#act'), up = () => { g.btn = false; }; b.addEventListener('pointerdown', () => { if (pub.near === 'pick') g.btn = true; }, true); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, up, true); }
