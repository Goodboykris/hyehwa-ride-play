// 손가락 조작: 왼쪽 아무 데나 대면 조이스틱(끝까지 밀면 달리기), 화면 끌기(둘러보기), 오른쪽 원형 버튼(공격은 누르고 있으면 이어진다), 가끔 쓰는 것은 메뉴
import { keys, bike } from './bike.js';
import { TOUCH } from './core.js'; import { hero } from './fight.js'; import { pub } from './pub.js'; import { sound } from './sound.js'; import { bar } from './pubowner.js';
// 주소창 없는 전체 화면. 안드로이드·아이패드는 버튼 한 번, 아이폰은 브라우저가 막아 두어 홈 화면에 추가한 뒤 열어야 한다
const root = document.documentElement, req = root.requestFullscreen || root.webkitRequestFullscreen, ua = navigator.userAgent, IPHONE = /iPhone|iPod/.test(ua), INAPP = /KAKAOTALK|Instagram|Barcelona|NAVER\(|FBAN|FBAV|Line\//i.test(ua);
const canFull = !!req && !IPHONE, isApp = () => navigator.standalone === true || matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches;
// ---------- 화면 방향: 세로(pt)·가로(ls). 안드로이드는 방향을 고정하고, 고정할 수 없는 기기(아이폰)는 화면을 돌려 그린다(index.html 의 VW) ----------
const KEY = 'ride-ori', nap = t => new Promise(r => setTimeout(r, t)), wide = () => innerWidth > innerHeight; let saved = ''; try { saved = localStorage.getItem(KEY) || ''; } catch { /* 저장 불가 */ }
const lockTo = async o => { try { await screen.orientation.lock(o === 'ls' ? 'landscape' : 'portrait'); for (let i = 0; i < 12 && wide() !== (o === 'ls'); i++) await nap(50); return true; } catch { return false; } };
async function full(o = VW.want || 'pt') { try { await req.call(root, { navigationUI: 'hide' }); } catch { return; } await lockTo(typeof o === 'string' ? o : VW.want || 'pt'); }
let toastT = 0; const toast = t => { const e = document.querySelector('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3200); };
const redo = () => { VW.fit(); dispatchEvent(new Event('resize')); };
async function orient(o, go) { try { localStorage.setItem(KEY, o); } catch { /* 저장 불가 */ } if (canFull && !isApp()) await full(o); else await lockTo(o); VW.want = o; redo(); // 고정됐으면 화면이 이미 돌아가 있고, 안 됐으면 여기서 돌려 그린다
  if (o === 'ls' && VW.rot) toast('휴대폰을 왼쪽으로 눕혀 주세요'); else if (o === 'pt' && wide()) toast('휴대폰을 세우면 세로로 바뀝니다'); else if (!go) toast(o === 'ls' ? '가로 화면' : '세로 화면'); }
const CR = /CriOS/.test(ua), SF = IPHONE && !INAPP && !/CriOS|FxiOS|EdgiOS|OPiOS|Whale|DuckDuckGo|GSA/.test(ua), IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M8 10H6v11h12V10h-2"/></svg>'; // 공유 버튼 자리가 브라우저마다 다르다
const steps = () => !IPHONE && /Android/i.test(ua) ? ['브라우저 메뉴(⋮ 또는 ≡)를 누르고', '「홈 화면에 추가」를 고르세요', '홈 화면에 생긴 「혜화 라이드」로 여세요'] : [CR ? `주소창 옆 공유 버튼 ${IC} 을 누르고` : SF ? `공유 버튼 ${IC} 을 누르고<br>안 보이면 ⋯ 안에 있어요` : `공유 버튼 ${IC} 을 누르고`, '목록을 내려 「홈 화면에 추가」<br>없으면 「더 보기」를 먼저 누르세요', '홈 화면에 생긴 「혜화 라이드」로 여세요'];
export function startGate() { // 전체 화면은 손으로 눌러야만 허용되므로, 다 불러온 뒤 시작 버튼을 보여준다
  const qs = new URLSearchParams(location.search); if (TOUCH && qs.has('ls')) { VW.want = 'ls'; redo(); } if (!TOUCH || qs.has('ride')) return; if (isApp() && saved) return orient(saved, true); const $ = s => document.querySelector(s); $('#bar').hidden = true; const g = $('#gate'); g.hidden = false; root.classList.add('gate'); const li = a => { $('#ios').innerHTML = a.map(q => '<li>' + q + '</li>').join(''); };
  const tip = !canFull && !isApp(); $('#tip').hidden = $('#ios').hidden = $('#iost').hidden = !tip; g.classList.toggle('two', tip); for (const b of g.querySelectorAll('#pick button')) b.classList.toggle('sel', b.dataset.o === (saved || 'pt')); $('#msg').textContent = canFull ? '눈 오는 대학로를 돌아다녀 보세요' : INAPP ? '앱 안의 브라우저에서는 주소창을 숨길 수 없습니다' : '눈 오는 대학로를 돌아다녀 보세요';
  if (tip) { $('#iost').textContent = INAPP ? '전체 화면으로 하려면' : '주소창 없이 전체 화면으로 하려면'; li(INAPP ? ['오른쪽 위 ⋯ 를 누르고', '「외부 브라우저에서 열기」를 고르세요'] : steps()); if (!INAPP) document.documentElement.classList.add('swipe'); }
  return new Promise(ok => { let did = false; for (const b of g.querySelectorAll('#pick button')) b.onclick = async () => { if (did) return; did = true; root.classList.remove('gate', 'swipe'); scrollTo(0, 0); await orient(b.dataset.o, true); ok(); }; });
}
const SN = [['느림', .75], ['보통', 1.15], ['빠름', 1.7]]; let sn = 1; try { const v = localStorage.getItem('ride-sens'); if (v !== null) sn = Math.min(2, Math.max(0, +v || 0)); } catch { /* 저장 불가 */ }
export const touchSens = () => SN[sn][1] * (VW.h > VW.w ? 1.15 : 1); // 세로 화면은 폭이 좁아 조금 더 돌려 준다
let inited = false;
export function initTouch(turn, drag) {
  if (!TOUCH && !inited) { const f = e => { if (e.pointerType === 'touch' && !inited) { removeEventListener('pointerdown', f, true); initTouch.go(turn, drag); } }; addEventListener('pointerdown', f, true); return; } // 판별이 틀렸어도 화면에 손을 대면 조이스틱이 나온다
  initTouch.go(turn, drag); }
initTouch.go = (turn, drag) => {
  if (inited) return; inited = true; const B = document.body, $ = s => document.querySelector(s), z = $('#jz'), j = $('#joy'), k = $('#joy i'); B.classList.add('touch'); let id = null, cx = 0, cy = 0, R = 66;
  // 첫 안내: 실제로 해 보면 하나씩 사라진다. 다 해 봤으면 다음부터는 안 나온다
  let todo = new Set(['mv', 'lk', 'hit']); try { if (localStorage.getItem('ride-coach')) todo.clear(); } catch { /* 저장 불가 */ }
  const did = k => { if (!todo.delete(k)) return; $('#co-' + k).classList.add('ok'); if (!todo.size) try { localStorage.setItem('ride-coach', 1); } catch { /* 저장 불가 */ } };
  for (const k of ['mv', 'lk', 'hit']) $('#co-' + k).hidden = !todo.has(k);
  { let far = 0, x = 0, y = 0; const c = $('#c'); c.addEventListener('pointerdown', e => { [x, y] = VW.at(e); far = 0; }); c.addEventListener('pointermove', e => { const [X, Y] = VW.at(e); far += Math.abs(X - x) + Math.abs(Y - y); x = X; y = Y; if (far > 60 && B.classList.contains('on')) did('lk'); }); }
  addEventListener('touchmove', e => { if (B.classList.contains('on') && e.cancelable) e.preventDefault(); }, { passive: false }); // 안드로이드의 당겨서 새로고침·두 손가락 확대를 막는다
  // 조이스틱: 왼쪽 아래 어디든 댄 자리로 옮겨 온다. 원 밖까지 밀면 달리고, 안으로 되돌리면 걷는다
  const mv = e => { const [X, Y] = VW.at(e); let x = (X - cx) / R, y = (Y - cy) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } k.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; keys.jx = Math.abs(x) < .12 ? 0 : x; keys.jy = -y; keys.joy = l > .15; if (l > .5) did('mv'); if (bike.walk) bike.run = l > (bike.run ? 1 : 1.25); };
  const up = e => { if (e.pointerId !== id) return; id = null; keys.jx = keys.jy = 0; keys.joy = false; k.style.transform = j.style.transform = ''; if (bike.walk) bike.run = false; };
  z.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); const r = VW.rect(j), [X, Y] = VW.at(e); R = r.width / 2; const x0 = r.left + R, y0 = r.top + R; cx = Math.max(R + 6, X); cy = Math.min(VW.h - R - 6, Y); if (Math.hypot(X - x0, Y - y0) < R) { cx = x0; cy = y0; } /* 보이는 원을 바로 잡으면 옮기지 않는다 */ j.style.transform = `translate(${cx - x0}px,${cy - y0}px)`; id = e.pointerId; z.setPointerCapture(id); mv(e); });
  z.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(q, up);
  const send = c => dispatchEvent(new KeyboardEvent('keydown', { code: c })), tell = b => b.addEventListener('pointerdown', () => { b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 130); });
  // 싸움 버튼은 손이 닿는 순간 듣는다(조이스틱을 잡은 채 두 번째 손가락이면 click 이 안 오는 기기가 있다)
  let hold = 0; const stop = () => { clearInterval(hold); hold = 0; };
  // 버튼을 누른 채 밀어도 시점이 돈다: 오른손 엄지 하나로 때리면서 둘러본다. 공격·점프는 닿는 순간, 타기·내리기는 밀지 않고 뗄 때만
  for (const b of document.querySelectorAll('#pad button')) { let pid = null, x = 0, y = 0, far = 0; const late = b.id === 'mnt'; tell(b);
    b.addEventListener('pointerdown', e => { if (pid !== null) return; e.preventDefault(); pid = e.pointerId; [x, y] = VW.at(e); far = 0; b.setPointerCapture(pid); if (!late) { send(b.dataset.k); navigator.vibrate?.(8); } if (b.id === 'hit') { did('hit'); stop(); hold = setInterval(() => { if (hero.dead || !bike.walk || B.classList.contains('seat')) stop(); else send('KeyJ'); }, 240); } });
    b.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; const [X, Y] = VW.at(e), dx = X - x, dy = Y - y; if (far < 12) { far = Math.hypot(dx, dy); if (far < 12) return; drag(true); } x = X; y = Y; turn(dx, dy, true); });
    for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(q, e => { if (e.pointerId !== pid) return; pid = null; keys[b.dataset.k] = 0; /* 브레이크는 누르는 동안만 */ if (far >= 12) drag(false); else if (late && q === 'pointerup') send(b.dataset.k); }); }
  for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) $('#hit').addEventListener(q, stop); addEventListener('blur', stop);
  for (const b of [$('#act'), $('#act2'), $('#act3')]) { b.addEventListener('pointerdown', e => { e.preventDefault(); b.click(); }); b.addEventListener('click', e => { if (e.isTrusted && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); }
  // 메뉴: 소리와 전체 화면은 브라우저가 click 에서만 허락한다. 바깥을 누르면 접힌다
  const more = v => { B.classList.toggle('more', v); $('#optb').setAttribute('aria-expanded', B.classList.contains('more')); }; $('#optb').onclick = () => more();
  for (const b of document.querySelectorAll('#opt [data-k]')) b.onclick = () => { send(b.dataset.k); if (b.dataset.k === 'KeyM') b.classList.toggle('sel', sound.on); };
  addEventListener('pointerdown', e => { if (B.classList.contains('more') && !e.target.closest?.('#opt,#optb')) more(false); });
  { const b = $('#sens'), show = () => { b.querySelector('span').textContent = '감도 ' + SN[sn][0]; }; show(); b.onclick = () => { sn = (sn + 1) % 3; try { localStorage.setItem('ride-sens', sn); } catch { /* 저장 불가 */ } show(); }; }
  setInterval(() => { $('#coach').classList.toggle('act', !$('#act').hidden); B.classList.toggle('inn', pub.in); B.classList.toggle('seat', bar.seat >= 0 || !!bar.menu); $('#jmp').classList.toggle('sel', !bike.walk && bike.auto); j.classList.toggle('run', bike.walk && bike.run); }, 100);
  { const b = $('#ori'), show = () => { b.querySelector('span').textContent = VW.w > VW.h ? '세로로' : '가로로'; }; show(); addEventListener('resize', show); b.onclick = () => { more(false); orient(VW.w > VW.h ? 'pt' : 'ls'); }; }
  const fb = $('#full'), upd = () => { fb.hidden = !canFull || isApp() || !!(document.fullscreenElement || document.webkitFullscreenElement); }; fb.onclick = () => full(); upd(); for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { upd(); for (const q of [100, 500]) setTimeout(() => dispatchEvent(new Event('resize')), q); });
  addEventListener('orientationchange', () => { for (const t of [150, 500]) setTimeout(() => dispatchEvent(new Event('resize')), t); });
  for (const t of ['gesturestart', 'contextmenu']) addEventListener(t, e => e.preventDefault());
}
