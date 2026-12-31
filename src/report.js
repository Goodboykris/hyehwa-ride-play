// 112 신고: 사고를 본 어른이 있어야 경찰이 온다. 목격자는 물러나 전화를 걸고(CALL 초), 끝까지 통화하면 접수된다. 폰을 뺏거나 때려눕히면 끊긴다
import * as T from 'three';
import { G, propMat, reg } from './core.js';
import { bike } from './bike.js';
import { ppl } from './people.js';
import { events, hero, kit, witness } from './fight.js';
import { sweep, phys } from './phys.js';
import { law, dispatch, copSees } from './police.js';
import { talk } from './talk.js';
import { sound } from './sound.js';
import { pub } from './pub.js';
export const CALL = 12, VIEW = 28 /* 목격자가 알아보는 거리 m */; const hyp = Math.hypot, { LOWST } = kit, R = Math.random, MAX = 1; // 한 번에 한 명만 신고한다
export const report = { calls: [], loc: null, name: '', msg: '', msgT: 0, owner: 0, who: '' /* 사장님이 아닌 가게 주인이 신고할 때 */, shop, seers, near: null, snatch, step, build, reset, get left() { return Math.ceil(Math.min(...report.calls.map(p => CALL - (p.f.rp ? p.f.t : 0)), report.owner || 99)); } };
const eyes = p => { const d = hyp(p.x - bike.x, p.z - bike.z); if (d > VIEW) return false; if (d < 3) return true; phys.skip = bike.car; const y = p.y ?? bike.y, t = sweep(p.x, y + 1.5, p.z, bike.x, bike.y + 1.3, bike.z, .05); phys.skip = null; return t * d > d - 1.3; };
const adult = p => p.h > .84 && p.F[2] !== .99, able = p => p.on && !p.cop && !p.inn && adult(p) && !(p.mute > now) && (!p.f || p.f.st === 'flee' || p.f.st === 'won'), notice = (m, t = 3) => { if (m === 'cut') calm = now; report.msg = m; report.msgT = t; };
let now = 0, calm = -99 /* 신고를 끊은 때 */, mesh = [], box = null;
// 신고하는 말은 본 일에 맞춘다
const LINE = { hit: ['112죠? 누가 사람을 때려요!', '경찰이죠? 여기 싸움 났어요!', '112죠? 사람이 맞고 있어요. 빨리요!'], car: ['112죠? 방금 차를 뺏어 갔어요!', '경찰이죠? 운전자를 끌어내고 차를 가져갔어요!', '112죠? 차 도둑이에요!'], moto: ['112죠? 오토바이를 뺏어 갔어요!', '경찰이죠? 오토바이 도둑이에요!'], run: ['112죠? 차가 사람을 쳤어요!', '경찰이죠? 뺑소니예요! 사람이 쓰러졌어요!'],
  grab: ['112죠? 누가 사람을 억지로 끌고 가요!', '경찰이죠? 납치 같아요. 빨리요!'], ko: ['112죠? 기절한 사람을 업고 가요!', '경찰이죠? 사람을 때려눕히고 데려가요!'], shout: ['112죠? 차 안에서 살려 달라고 소리쳐요!'], sign: ['112죠? 누가 간판을 떼 가요!', '경찰이죠? 간판 도둑이에요!'],
  me: ['112죠? 방금 저를 때리고 갔어요!', '경찰이죠? 지금 맞았어요!'], mine: ['112죠? 제 차를 뺏겼어요!', '경찰이죠? 제 차 좀 찾아 주세요!'], ride: ['112죠? 제 오토바이를 뺏겼어요!'], ran: ['112죠? 차가 저를 치고 갔어요!'] };
events.witness = (why = 'hit') => { report.loc = [bike.x, bike.z]; report.name = document.querySelector('#name').textContent.replace(/ 인근$/, ''); if (pub.in) { if (!report.owner) { report.owner = CALL; report.who = ''; } return; }
  if (now - calm < 6) return; /* 방금 끊었으면 곧바로 다른 사람이 이어서 신고하지 않는다 */ let n = report.calls.length; const c = ppl.filter(able).map(p => [hyp(p.x - bike.x, p.z - bike.z), p]).filter(q => q[0] < VIEW).sort((a, b) => a[0] - b[0]); for (const [, p] of c) { if (n >= MAX) break; if (!eyes(p)) continue; witness(p); p.why = why; report.calls.push(p); n++; } if (!n) notice('none'); };
events.victim = p => { if (now - calm < 30 || p.mute > now || p.inn || p.cop || !adult(p) || report.calls.length >= MAX || law.stars && !law.hid || hyp(p.x - bike.x, p.z - bike.z) > 60) return; report.loc ||= [p.x, p.z]; const why = p.f?.why || 'me'; witness(p); p.why = why; report.calls.push(p); }; // 살아서 일어난 피해자도 신고한다
events.called = p => { p.mute = now + 90; const see = eyes(p); finish(see ? [bike.x, bike.z] : report.loc || [p.x, p.z]); };
function finish(loc) { report.calls.length && (report.calls = report.calls.filter(q => q.f?.st === 'report')); sound.coin(); dispatch(loc); }
function snatch() { const p = report.near; if (!p?.f) return false; p.mute = now + 90; p.f.st = 'flee'; p.f.t = 1; sound.clink(.5); events.hit?.(1); talk.say('wit', '목격자', '앗, 내 폰!', () => [p.x, (p.y ?? bike.y) + 1.95, p.z]); notice('cut'); return true; }
function shop(loc, name = '민속주점', who = '민속주점 주인') { report.loc = loc; report.name = name; report.who = who; report.owner = CALL; } // 막을 수 없는 신고
function seers(r) { let n = 0; for (const p of ppl) if (able(p) && hyp(p.x - bike.x, p.z - bike.z) < r && eyes(p)) n++; return n; } // 지금 나를 볼 수 있는 어른 수
function reset() { report.who = ''; for (const p of report.calls) if (p.f?.st === 'report') { p.f.st = 'flee'; p.f.t = 1; } report.calls = []; report.owner = 0; report.msgT = 0; report.near = null; }
function step(dt, cam) { now += dt; report.msgT -= dt; const L = report.calls; for (let i = L.length; i--;) { const p = L[i]; if (!p.on || p.f?.st !== 'report') { L.splice(i, 1); if (p.on && p.f && (LOWST[p.f.st] || p.f.st === 'hurt' || p.f.st === 'toss')) notice('cut'); } else if (p.f.rp && !p.f.said) { p.f.said = 1; const L_ = LINE[p.why] || LINE.hit; talk.say('wit', ['me', 'mine', 'ride', 'ran'].includes(p.why) ? '피해자' : '목격자', L_[R() * L_.length | 0], () => [p.x, (p.y ?? bike.y) + 1.95, p.z]); } }
  if (report.owner && !hero.dead) { report.owner = Math.max(0, report.owner - dt); if (!report.owner) { const w = report.who; report.who = ''; finish(w ? report.loc : law.at || report.loc); if (w) report.onShop?.(); } }
  report.near = null; let bd = 1.9; if (bike.walk && !hero.dead) for (const p of L) { const d = hyp(p.x - bike.x, p.z - bike.z); if (p.f.rp && d < bd) { bd = d; report.near = p; } }
  mesh.forEach((m, i) => { const p = L[i], on = !!p && !!p.f.rp; m.visible = on; if (on) { const s = Math.sin(p.yaw), c = Math.cos(p.yaw), y = p.y ?? bike.y; m.position.set(p.x - c * .115 * p.h + s * .02, y + 1.60 * p.h, p.z + s * .115 * p.h + c * .02); m.rotation.set(-.25, p.yaw, 0, 'YXZ'); m.updateMatrixWorld(true); } mark(box.children[i], p, cam); }); }
const v = new T.Vector3(); function mark(e, p, cam) { const on = !!p && !hero.dead; if (e.hidden === on) e.hidden = !on; if (!on) return; v.set(p.x, (p.y ?? bike.y) + 2.15, p.z).project(cam); const w = VW.w, h = VW.h, back = v.z > 1; let x = (v.x * .5 + .5) * w, y = (.5 - v.y * .5) * h; if (back) { x = x > w / 2 ? 0 : w; y = h * .5; } x = Math.max(30, Math.min(w - 30, x)); y = Math.max(h * .3, Math.min(h * .66, y)); if (talk.on && Math.abs(x - talk.x) < 190 && y - 30 < talk.bot) y = talk.bot + 34; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; e.style.setProperty('--p', (p.f.rp ? Math.min(1, p.f.t / CALL) * 100 : 0).toFixed(1) + '%'); }
function build(scene) { const g = new G().box(0, -.075, 0, .012, .15, .072, [.02, .02, .024]).box(-.008, -.068, 0, .004, .136, .062, [.55, .75, 1], -1.4).geo(), m = propMat({ side: T.DoubleSide }); mesh = [0, 1].map(() => { const o = reg(new T.Mesh(g, m)); o.frustumCulled = false; o.visible = false; o.layers.enable(1); scene.add(o); return o; }); box = document.querySelector('#calls'); }
