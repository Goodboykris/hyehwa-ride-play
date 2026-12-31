// 싸코스 사장님의 부탁 1: 골목 안 민속주점의 나무 간판을 떼어 온다
// 떼는 동안은 소리 눈금을 살피고, 떼고 나면 주인이 눈치채기 전에 달아난다. 신고가 들어가면 경찰이 쫓아오고, 별이 있으면 싸코스 문이 잠긴다
import * as T from 'three';
import { bike, keys } from './bike.js';
import { hero } from './fight.js';
import { law, copSees } from './police.js';
import { report } from './report.js';
import { cash } from './cash.js';
import { ch } from './chase.js';
import { phys } from './phys.js'; import { H } from './world.js';
import { sound } from './sound.js';
import { talk } from './talk.js';
import { pub } from './pub.js';
import { bar, speak } from './pubowner.js';
import { scene as cut, ownerShots } from './scene.js';
import { truck } from './truck.js';
import { SPOT, buildSign, drawSign } from './questsign.js';
const RING = [.6, 0, -7.62] /* 방 좌표: 유리문(x -.3, z -8.05~-7.15) 바로 안쪽 */, KEY = 'ride-quest', $ = s => document.querySelector(s), hyp = Math.hypot, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), won = v => '₩' + v.toLocaleString('ko-KR');
export const PAY = 150000, CLEAN = 50000, PULL = 8 /* 떼는 데 드는 초(쉬지 않고) */, QUIET = 18, LOUD = 4 /* 주인이 눈치채기까지 */;
export const quest = { st: 0 /* 0 없음, 1 떼러 가는 중, 2 들고 달아나는 중, 3 넘겼다: 돈 받으러 */, done: 0, p: 0, noise: 0, cond: 100, clean: true, bangs: 0, seen: 0, shop: 0 /* 주인이 나오기까지 남은 초 */, btn: false, pulling: false, msg: '', msgT: 0, near: false, build, step, pose, accept, give, knock, hud, get goal() { return pub.in || !quest.st ? null : quest.st === 1 ? [SPOT.x, SPOT.z, SPOT.y + 2.6] : quest.st === 2 ? quest.drop : law.stars ? null : quest.home; }, home: null, drop: null, busy: false /* 다른 의뢰(quest2.js·quest3.js)를 하는 중 */, other: false /* 학생의 부탁(quest3.js)을 하는 중 */, aux: null /* 다른 의뢰의 원·목표·긴장 */, get offer() { return quest.st === 0 && !quest.busy && !cut.on; } /* 의뢰가 있다: 지도에 '사' */ };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([quest.st === 3 ? 3 : quest.st ? 1 : 0, quest.done, quest.cond, quest.clean ? 1 : 0])); } catch { /* 저장 불가 */ } };
try { const [a, b, c, d] = JSON.parse(localStorage.getItem(KEY) || '[0,0]'); quest.st = a === 3 ? 3 : a ? 1 : 0; if (a === 3) { quest.cond = c || 100; quest.clean = !!d; } quest.done = b | 0; } catch { /* 처음 */ }
// ---------- 대사: 한 줄씩 이어서 ----------
let wait = 0, out = true, posted = false, line = [], eye = 0, stare = 0, calm = 0, creak = 0, beat = 0, puls = 0, hp = 100, yell = 0, call = 3, tense = 0, was = false, faded = false;
const door = () => SPOT.door, shopSay = t => talk.say('wit', '민속주점 주인', t, door);
function accept() { // 바닥 원 안에 들어서면 컷신으로 시작한다
  const first = !quest.done; bar.meet = true; cut.play({ shots: ownerShots(first ? ['왔어요? 이쪽으로 와 봐요.', '목소리 낮추고.', '발 빠르다는 얘기 들었어요. 조용한 일이 하나 있는데….', '골목 안 민속주점 알죠? 기둥에 걸린 그 나무 간판, 떼 와요.', '소리 내면 주인이 나와요. 신고 들어가면 경찰이 쫙 깔립니다.', '떼면 여기로 오지 말고 멀리 빠져요. 받을 사람을 보내 둘게요.', '넘기고 꼬리까지 떼고 오면, 십오만 원. 어때요?'] : ['또 왔네요. 이쪽으로 와요.', '일할 준비 됐어요?', '그 집, 간판을 새로 달았더라고요. 이번엔 주인이 잔뜩 벼르고 있어요.', '하던 대로. 떼서, 멀리 넘기고, 조용해지면 와요.']), done: () => { bar.meet = false; begin(); cut.card('골목의 나무 간판', '사장님의 부탁'); } }); }
function begin() { quest.st = 1; quest.p = quest.noise = quest.bangs = quest.shop = 0; quest.cond = 100; quest.clean = true; yell = 0; law.clearPosts(); truck.show(false); quest.drop = null; save(); }
const pay = () => PAY + (quest.clean ? CLEAN : 0); // 간판이 부서져도 깎지 않는다
function give() { // 돈 받기
  if (quest.st !== 3) return; const c = Math.round(quest.cond), v = pay(), clean = quest.clean; bar.meet = true; cut.play({ shots: ownerShots(['왔네요. 이쪽으로 와요.', c < 60 ? '물건 받았어요. 반은 부서졌던데… 그래도 약속은 약속이니까.' : clean ? '아무도 못 봤다고요? 물건이네, 물건이야.' : '밖이 아주 시끄럽던데, 용케 빠져나왔네요.', '저기 봐요, 걸어 두니까 딱이죠? 자, 여기 약속한 돈.', '또 부를 일이 있을 거예요. 오늘은 모르는 사이인 걸로.']), done: () => { bar.meet = false; quest.st = 0; quest.done++; wait = 45; save(); cash.spend(-v); cash.onPick?.(v); cut.card('의뢰 완료', `약속한 돈 15만${clean ? ' · 들키지 않음 +5만' : ''}`, won(v)); } }); }
function hand() { quest.st = 3; bike.load = false; quest.shop = 0; sound.door(1); note('hand', 6); save(); talk.say('wit', '트럭 기사', law.stars ? '빨리 줘요! 난 출발합니다. 경찰은 알아서 해요!' : '물건 받았습니다. 사장님한테 가 봐요.', truck.mouth); truck.leave(); law.clearPosts(); }
function knock() { sound.door(.6); talk.say('owner', '사장님 (문 너머)', law.hid ? '아직 경찰이 돌아다녀요! 잠잠해지면 와요!' : '경찰을 달고 오면 어떡해요! 따돌리고 와요!', () => [bike.x, bike.y + 2.3, bike.z]); }
const note = (k, t, m) => { quest.msg = k; quest.msgT = t; quest.info = m; };
// ---------- 떼기 ----------
const can = () => quest.st === 1 && !pub.in && bike.walk && !hero.dead && !bike.air && hero.st !== 'down' && hero.st !== 'up' && hero.st !== 'hurt' && Math.abs(bike.y - SPOT.y) < 1.4 && hyp(bike.x - SPOT.x, bike.z - SPOT.z) < 1.5;
const stop = () => { if (!quest.pulling) return; quest.pulling = false; bike.hold = false; hero.act = null; };
function bang() { quest.noise = .4; quest.bangs++; sound.bang(); ch.shake += 5; stare = 0; law.crime('sign'); if (quest.bangs === 1) shopSay('거기 밖에 누구야?'); else alarm(); }
function alarm() { if (yell) return; yell = 1; quest.shop = 0; sound.sting(); quest.clean = false; shopSay(quest.st === 2 ? '야! 내 간판! 거기 서!' : '도둑이야! 간판 떼 간다!'); if (law.stars && !law.hid) { report.onShop?.(); return; } report.shop([SPOT.x, SPOT.z]); }
function pull(dt) {
  const ok = can(), held = ok && (quest.btn || !!keys.KeyF); quest.near = ok; if (!ok && !quest.pulling && !quest.p) return;
  if (held && !quest.pulling) { quest.pulling = true; hero.act = () => {}; hero.pick = 0; bike.run = false; } else if (!held) stop();
  if (held) { bike.hold = true; { const e = Math.min(1, dt * 8); bike.x += (SPOT.x - bike.x) * e; bike.z += (SPOT.z - bike.z) * e; } bike.face += wrap(SPOT.yaw - bike.face) * Math.min(1, dt * 10); if (!bike.tp) bike.yaw += wrap(SPOT.yaw - bike.yaw) * Math.min(1, dt * 6); const a = quest.p; quest.p = Math.min(1, a + dt / PULL); quest.noise += dt * (.27 + .16 * a); if ((creak -= dt) < 0) { creak = .30 + Math.random() * .22 - quest.noise * .12; sound.creak(quest.noise); }
    for (const n of [.25, .5, .75]) if (a < n && quest.p >= n) { sound.nail(); quest.noise += .16; ch.shake += .8; }
    if (quest.p >= 1) return off(); if (quest.noise >= 1) bang(); } else quest.noise = Math.max(0, quest.noise - dt * .42); }
function off() { stop(); quest.st = 2; quest.p = 0; quest.noise = 0; quest.near = false; quest.cond = 100; hp = hero.hp; bike.load = true; hero.pick = 0; sound.nail(); sound.hit(4); ch.shake += 2; quest.shop = yell ? 0 : quest.bangs ? LOUD : QUIET; stare = 0; calm = 3; note('go', 5); posted = false; const [x, z] = truck.pick(); quest.drop = [x, z, H(x, z) + 2.6]; } // 트럭은 매번 다른 큰길 옆에서 기다린다
function lose() { quest.st = 1; quest.p = quest.noise = quest.bangs = quest.shop = 0; quest.clean = true; bike.load = false; note('fail', 99); faded = true; law.clearPosts(); truck.show(false); quest.drop = null; }
// ---------- 매 프레임 ----------
const others = r => report.seers(r);
function step(dt, cam) {
  if (pub.in) stop(); else pull(dt);
  if (report.owner <= 0 && yell && quest.st < 2 && !quest.pulling && hyp(bike.x - SPOT.x, bike.z - SPOT.z) > 60) { yell = 0; quest.bangs = 0; } // 멀어지면 주인도 들어간다
  if (quest.st === 0) yell = 0; quest.msgT -= dt; if (faded && !hero.dead) { faded = false; quest.msgT = 6; }
  // 의뢰 원: 유리문을 들어서면 바로 앞. 발을 들이면 바 끝까지 걸어가 사장님과 마주 서서 이야기한다(돈을 받을 때도 같은 자리)
  wait -= dt; { const offer = pub.in && !cut.on && !law.stars && bar.seat < 0 && !bar.menu && (quest.st === 0 && !quest.busy && wait < 0 || quest.st === 3); if (!cut.on) bar.meet = offer; const w = offer ? pub.W(...RING) : null; cut.ring(pub.in ? w : quest.st === 2 && quest.drop ? [quest.drop[0], quest.drop[2] - 2.6, quest.drop[1]] : quest.aux?.ring || null, dt, pub.in ? undefined : quest.st === 2 ? undefined : quest.aux?.ring?.[3]);
    if (w) { const d = hyp(w[0] - bike.x, w[2] - bike.z); if (d > 1.3) out = true; if (out && d < .7 && !hero.dead && !bike.air) { out = false; talk.hide(); quest.st === 3 ? give() : accept(); } if (quest.st === 0 && !quest.busy && !talk.on && d < 7 && d > 1.3 && (call -= dt) < 0) { call = 22; speak(quest.done ? '이쪽이요. 할 얘기가 있어요.' : '저기, 잠깐 이쪽으로 와 볼래요?'); } } }
  if (quest.st === 2 && quest.drop && !hero.dead && hyp(quest.drop[0] - bike.x, quest.drop[1] - bike.z) < 5 && Math.abs(bike.v) < 9) hand();
  if (quest.st && hero.dead) { stop(); if (quest.st === 2) lose(); } calm -= dt; let seen = 0;
  if ((eye -= dt) < 0) { eye = .2; quest.eyes = quest.pulling ? others(13) : quest.st === 2 && !pub.in && !law.stars ? others(bike.walk ? 8 : bike.car && !bike.car.tk ? 16 /* 지붕 위 간판은 멀리서도 눈에 띈다 */ : 10) : 0; if ((quest.pulling || quest.st === 2 && !law.stars && !pub.in) && calm < 0 && copSees()) { calm = 6; quest.clean = false; sound.sting(); law.crime('sign'); } }
  seen = quest.eyes > 0 && !report.calls.length; stare = seen ? stare + dt : Math.max(0, stare - dt * .8); quest.seen = stare; const lim = quest.pulling || !bike.walk ? 1.6 : 2.6; if (stare > lim && calm < 0) { stare = 0; calm = quest.pulling ? 5 : 22; sound.sting(); law.crime('sign'); }
  if (law.stars || report.owner > 0 && report.who) quest.clean = false;
  if (quest.st === 2) { bike.load = true; hero.pick = 0; if (hero.hp < hp - .5) harm((hp - hero.hp) * .5); hp = hero.hp; if (phys.hit > 3) harm(phys.hit * 1.6); if (quest.shop > 0 && !pub.in && (quest.shop -= dt) <= 0) alarm(); } else bike.load = false;
  if (quest.st === 2 && law.stars && !posted) { posted = true; law.posts(law.along([SPOT.x, SPOT.z], quest.drop)); } // 길목 검문은 신고가 접수된 뒤에만 깔린다. 떼기만 했을 때는 경찰이 없다
  pulse(dt); mark(cam); panel(); }
function harm(v) { if (pub.in) return; quest.cond = Math.max(20, quest.cond - v); sound.creak(1); }
// ---------- 심장 소리와 화면 가장자리 ----------
function pulse(dt) { let k = 0; if (quest.pulling || quest.noise > .3) k = .15 + .75 * quest.noise + (stare > .3 ? .4 : 0); if (quest.st > 1 && !pub.in) { k = quest.shop > 0 ? .3 + .4 * (1 - quest.shop / QUIET) : report.owner > 0 ? .7 : 0; if (law.stars) { let d = 99; for (const u of law.units) { if (u.mode === 'idle' || u.paid) continue; for (const p of u.men) if (p.on) d = Math.min(d, hyp(p.x - bike.x, p.z - bike.z)); if (u.mode === 'drive') d = Math.min(d, hyp(u.car.x - bike.x, u.car.z - bike.z)); } k = law.hid ? cl(.9 - d / 60, .3, .8) : cl(1.15 - d / 50, .6, 1); } if (stare > .5) k = Math.max(k, .8); } k = Math.max(k, quest.aux?.tense || 0);
  if (hero.dead) k = 0; k = cl(k); tense += (k - tense) * Math.min(1, dt * 3); if (tense > .2 && (beat -= dt) < 0) { beat = 60 / (62 + 88 * tense); sound.beat(tense); puls = tense; } puls *= Math.exp(-dt * 4.5); const e = $('#pulse'), o = tense > .45 ? puls * .75 : 0; if (e && Math.abs((e._o || 0) - o) > .01) e.style.opacity = e._o = o < .02 ? 0 : +o.toFixed(2); }
// ---------- 화면 표시 ----------
const v = new T.Vector3(); let shown = '';
function mark(cam) { const e = $('#goal'), g = hero.dead || quest.pulling ? null : quest.goal || quest.aux?.goal, d = g ? hyp(g[0] - bike.x, g[1] - bike.z) : 0, on = !!g && d > 2.5; if (!e) return; if (e.hidden === on) e.hidden = !on; if (!on) return; const w = VW.w, h = VW.h, ls = w > h; v.set(g[0], g[2], g[1]).project(cam); const back = v.z > 1; let x = (v.x * .5 + .5) * w, y = (.5 - v.y * .5) * h; if (back) { x = x > w / 2 ? 0 : w; y = h * .45; } x = cl(x, 34, w - 34); y = cl(y, h * (ls ? .42 : .30), h * .62); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const s = Math.round(d) + 'm'; if (e.lastElementChild.textContent !== s) e.lastElementChild.textContent = s; }
function panel() { const e = $('#pry'); if (!e || quest.busy) return; const on = quest.st === 1 && !hero.dead && !pub.in && (quest.pulling || quest.near && (quest.p > 0 || quest.noise > .02)); if (e.hidden === on) e.hidden = !on; if (!on) { shown = ''; return; } e.querySelector('.p i').style.width = (quest.p * 100).toFixed(1) + '%'; e.querySelector('.n i').style.width = (cl(quest.noise) * 100).toFixed(1) + '%';
  const hot = quest.noise > .72, seen = stare > .25 && quest.pulling, t = [quest.pulling ? '간판 떼는 중' : '숨죽이는 중', seen ? '누가 보고 있어요! 손을 떼세요' : hot ? '소리가 너무 커요! 손을 떼세요' : quest.pulling ? '소리가 차기 전에 손을 떼세요' : quest.noise > .3 ? '조용해질 때까지 기다리세요' : '지금이에요. 다시 떼세요']; const k = t.join() + hot + seen; if (k === shown) return; shown = k; e.classList.toggle('hot', hot); e.classList.toggle('seen', seen); e.firstElementChild.textContent = t[0]; e.lastElementChild.textContent = t[1]; }
function hud() { // 수배·신고 안내가 없을 때 같은 자리에 보이는 목표. [종류, 제목, 설명]
  if (quest.msgT > 0 && !hero.dead) { if (quest.msg === 'hand' && quest.st === 3) return ['c', '간판을 넘겼습니다', law.stars ? '경찰을 따돌리고 싸코스로' : '싸코스로 돌아가 돈을 받으세요']; if (quest.msg === 'fail') return ['f', '간판을 뺏겼습니다', '주인이 도로 걸어 놨습니다. 다시 떼러 가세요']; if (quest.msg === 'go' && quest.st === 2) return ['q', '뗐다! 뛰세요', '싸코스는 위험해요. 약속 장소로 넘기세요']; }
  if (cut.on || quest.pulling || !quest.st) return null; if (quest.st === 3) return ['q', '돈 받기', pub.in ? '문 안쪽 바닥의 원으로 가세요' : '싸코스로 돌아가세요']; if (pub.in) return quest.st === 2 ? ['q', '간판을 넘기세요', '여긴 위험합니다. 약속 장소로'] : null;
  if (quest.st === 1) return ['q', '간판 떼 오기', '골목 안 민속주점 기둥의 나무 간판'];
  return stare > .4 ? ['f', '누가 간판을 쳐다봅니다', '빨리 지나치세요. 신고당합니다'] : ['q', '트럭 기사에게 간판 넘기기', '지도에 찍은 큰길 옆 트럭으로 가세요']; }
// ---------- 그리기 ----------
function build(scene) { buildSign(scene, pub); const w = pub.W(.75, 0, 0), o = pub.W(.75, 0, 1.2); quest.home = [o[0], o[2], w[1] - 1.2]; truck.build(scene); cut.build(scene); report.onShop = () => { law.rush?.(report.loc || [SPOT.x, SPOT.z], { units: 3, fast: 1.45 }); }; /* 주인의 신고가 접수되면 근처 순찰차까지 몰려온다 */ const b = $('#act'), up = () => { quest.btn = false; }; b.addEventListener('pointerdown', () => { if (pub.near === 'pull') quest.btn = true; }, true); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, up, true); }
let last = ''; function pose(dt, cam, intro) { const m = pub.in ? quest.st === 2 ? 'carry' : quest.done || quest.st === 3 ? 'wall' : 'none' : quest.st === 2 ? 'carry' : quest.pulling || quest.p > 0 ? 'pull' : 'hang'; drawSign(m, dt, cam, { p: quest.p, noise: quest.noise, hold: quest.pulling, intro }); last = m; }
