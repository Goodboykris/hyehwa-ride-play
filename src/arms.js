// 무기 고르기: G 를 누르고 있는 동안만 열리는 원형 인벤토리 6칸. 얻은 것만 얻은 순서대로 채워지고 나머지는 빈칸이다. 평소에는 지금 든 것 하나만 작게 보인다
import { bike } from './bike.js'; import { TOUCH } from './core.js';
import { hero } from './fight.js';
import { bar } from './pubowner.js';
import { own, choose, canSip, swig } from './bottle.js';
const TAP = TOUCH ? 'pointerdown' : 'click', N = 6, IDS = [0, 1, 3], inv = [0, null, null, null, null, null], RO = 150, RI = 60, NS = 'http://www.w3.org/2000/svg', $ = s => document.querySelector(s);
const GLASS = 'M15 3h4v7c0 2.5 3 3.5 3 7', ICON = { // 34 × 34
  0: '<path d="M8 15v-4a2.6 2.6 0 0 1 5.2 0V9.5a2.6 2.6 0 0 1 5.2 0v.7a2.6 2.6 0 0 1 5.2 0v1.4a2.5 2.5 0 0 1 4.9.7V20c0 5-3.2 8-8 8H17c-6 0-9-3.500-9-8z" fill="#e9b48c"/><path d="M13.200 11v5M18.400 10v6M23.600 11.500v4.500M8 18.500c3-1.800 7-1.800 9.500 0 1.800 1.400.8 3.700-1.300 3.700h-3" fill="none" stroke="#6b3f26" stroke-width="1.500" stroke-linecap="round"/>',
  full: c => `<path d="${GLASS}v12a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2V17c0-3.500 3-4.500 3-7z" fill="${c}"/><path d="M12 19h10v7H12z" fill="#eef2ec"/>`, cut: c => `<path d="${GLASS}l-.800 9-2.200-6-2 10-2-9-2.200 5-.800-9c0-3.500 3-4.500 3-7z" fill="${c}"/>`,
  3: '<path d="M6 28 28 6" stroke="#c9ced6" stroke-width="5" stroke-linecap="round"/><path d="M6 28 28 6" stroke="#2a2d34" stroke-width="3.400" stroke-linecap="round"/><path d="m11 19 4 4" stroke="#c9ced6" stroke-width="2.600" stroke-linecap="round"/>' };
const icon = k => k === 1 ? ICON[bar.broken ? 'cut' : 'full'](bar.kind === 'beer' ? '#2c7a48' : '#4cb673') : ICON[k];
const name = k => k === 0 ? '맨손' : k === 3 ? '경찰봉' : bar.broken ? '깨진 병' : bar.kind === 'beer' ? '한맥' : '참이슬', note = k => k !== 1 || bar.broken ? '' : bar.left ? `남은 ${bar.left}${bar.kind === 'soju' ? '잔' : '모금'}` : '빈 병';
let open = false, held = false /* G 를 누르고 있다 */, seen = '', secs = null;
// 얻은 것은 앞쪽 빈칸에 넣고, 없어진 것은 칸을 비운다
function sort() { for (let i = 1; i < N; i++) if (inv[i] !== null && !own(inv[i])) inv[i] = null; for (const k of IDS) if (own(k) && !inv.includes(k)) inv[inv.indexOf(null)] = k; if (!own(hero.pick)) hero.pick = 0; }
const at = (r, a) => [r * Math.cos(a), r * Math.sin(a)].map(v => v.toFixed(1)).join(' ');
function build() { // 부채꼴 여섯 개. 첫 칸이 맨 위, 시계 방향
  const g = $('#wheel g.s'); secs = inv.map((_, i) => { const m = -Math.PI / 2 + i * Math.PI / 3, h = Math.PI / 6, a = m - h, b = m + h, q = document.createElementNS(NS, 'g'), c = (RO + RI) / 2 + 2; q.innerHTML = `<path class="p" d="M${at(RO, a + .012)}A${RO} ${RO} 0 0 1 ${at(RO, b - .012)}L${at(RI, b - .03)}A${RI} ${RI} 0 0 0 ${at(RI, a + .03)}z"/><g class="i" transform="translate(${at(c, m)}) scale(1.5) translate(-17 -17)"></g>`; q.addEventListener(TAP, () => pick(i, true)); g.appendChild(q); return q; });
  $('#wheel .c').addEventListener(TAP, () => { open = false; }); $('#arm').onclick = e => { if (TOUCH && e.detail) return; $('#arm').blur(); open = !open; }; if (TOUCH) thumb($('#arm')); }
// 휴대폰: 단추를 누른 채 칸이 있는 방향으로 밀면 골라지고 떼면 닫힌다. 톡 누르면 열린 채로 있어 칸을 눌러 고른다
function thumb(b) { let id = null, x = 0, y = 0, was = false, moved = false; b.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; b.setPointerCapture(id); [x, y] = VW.at(e); was = open; moved = false; open = true; });
  b.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const [X, Y] = VW.at(e), dx = X - x, dy = Y - y; if (Math.hypot(dx, dy) < 26) return; moved = true; pick((Math.round((Math.atan2(dy, dx) + Math.PI / 2) / (Math.PI / 3)) + N) % N, false); });
  for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(q, e => { if (e.pointerId !== id) return; id = null; if (moved || was || q !== 'pointerup') open = false; }); document.querySelector('#c').addEventListener('pointerdown', () => { open = false; }); }
function pick(i, close) { if (inv[i] === null || !free()) return false; choose(inv[i]); if (close && !held) open = false; return true; }
const free = () => bike.walk && !hero.dead && bar.seat < 0 && !bar.menu;
export function hud(on) { // 매 프레임 불러도 바뀐 때만 고친다
  if (!$('#arm')) return; if (!secs) build(); sort(); if (!on || !free()) open = false; const t = [on, open, hero.pick, bar.kind, bar.broken, bar.left, inv].join(); if (t === seen) return; seen = t; const k = hero.pick;
  $('#arm').hidden = !on || open && !TOUCH; if (TOUCH) { $('#hit svg').innerHTML = icon(k); $('#hit span').textContent = k ? '휘두르기' : '주먹'; document.body.classList.toggle('bare', inv.every(v => !v)); } $('#arm svg').innerHTML = icon(k); $('#arm span').textContent = note(k) || name(k); $('#arm').setAttribute('aria-label', `무기 고르기, 지금 ${name(k)}`); $('#wheel').hidden = !open; $('#wheel .n').textContent = name(k); $('#wheel .m').textContent = note(k);
  secs.forEach((q, i) => { const v = inv[i]; q.setAttribute('class', v === null ? '' : v === k ? 'has sel' : 'has'); q.lastElementChild.innerHTML = v === null ? '' : icon(v); if (v === null) { q.removeAttribute('role'); q.removeAttribute('aria-label'); } else { q.setAttribute('role', 'button'); q.setAttribute('aria-label', name(v)); } }); }
export function key(e) {
  if (!free()) { open = false; return false; } const c = e.code, n = /^(Digit|Numpad)[1-6]$/.test(c) ? +c.slice(-1) - 1 : -1; if (c === 'KeyG') { if (!e.repeat) open = held = true; return true; } if (n >= 0) { if (!e.repeat) pick(n, true); return true; }
  if (open) { const d = c === 'ArrowRight' || c === 'KeyD' ? 1 : c === 'ArrowLeft' || c === 'KeyA' ? -1 : 0; if (d) { e.preventDefault(); if (!e.repeat) { let i = Math.max(0, inv.indexOf(hero.pick)); do i = (i + d + N) % N; while (inv[i] === null); pick(i, false); } return true; } if (!held && ['Enter', 'Escape', 'Space', 'KeyF'].includes(c)) { e.preventDefault(); open = false; return true; } }
  if (c === 'KeyQ' && canSip()) { swig(); return true; } return false; }
const release = () => { if (held) open = held = false; }; addEventListener('keyup', e => { if (e.code === 'KeyG') release(); }); addEventListener('blur', release); // 떼거나 창을 벗어나면 바로 닫는다
