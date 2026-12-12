import { TRIP } from '../data/trip.js';
import { icon } from './icons.js';
import * as store from './store.js';
import { openBundle } from './crypto.js';
import { esc, toast, sheet, closeOverlays, overlayOpen } from './ui.js';
import { stopMaps } from './map.js';
import { contour } from './art.js';
import { renderNow } from './views/now.js';
import { initZoom } from './zoom.js';
import { renderDays, renderPlace } from './views/days.js';
import { renderFood } from './views/food.js';
import { renderTools } from './views/tools.js';
import { renderBook } from './views/book.js';
import { renderSos } from './views/sos.js';

// ---------- 공유 상태 ----------
export const app = { priv: null, role: store.get('role', null) };

export function roleInfo() {
  const r = app.role;
  const fam = app.priv?.family || [];
  const f = fam.find((x) => x.role === r);
  const parent = r === '아빠' || r === '엄마';
  return { role: r, label: f?.label || r, name: f?.name || null, parent, kid: !!r && !parent };
}
export function homeLabel() { return app.priv?.home?.label || '집'; }

// ---------- 큰 글씨 ----------
function applyBig() { document.documentElement.classList.toggle('big', !!store.get('big', false)); }
applyBig();

// ---------- 틀 ----------
const TABS = [
  ['', '지금', 'home'], ['days', '일정', 'calendar'], ['tools', '도구', 'grid'], ['book', '가이드북', 'book'], ['sos', '비상', 'siren'],
];
function shell() {
  const kakao = /KAKAOTALK/i.test(navigator.userAgent);
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  document.getElementById('root').innerHTML = `
    ${kakao ? `<div class="banner" role="note"><b>카카오톡 안에서 열렸어요. 다른 브라우저로 열어 주세요</b><a class="btn primary block kakaobtn" href="kakaotalk://web/openExternal?url=${encodeURIComponent(location.href.split('#')[0])}">${icon('ext')} ${ios ? '사파리로 열기' : '크롬으로 열기'}</a>${ios ? TRIP.kakao.ios : TRIP.kakao.android}<br>그래야 마이크·내 위치·홈 화면 추가가 되고 인터넷 없이도 쓸 수 있어요.</div>` : ''}
    <header class="topbar">
      <a class="title" href="#/" style="text-decoration:none;color:inherit">나트랑·달랏 가족여행<small id="greet">12.13 – 12.17</small></a>
      <button class="iconbtn" id="bigbtn" aria-pressed="${store.get('big', false)}" aria-label="큰 글씨">${store.get('big', false) ? '가+' : '가'}</button>
      <a class="iconbtn" href="#/book/info" aria-label="우리 여행 정보">${icon('users')}</a>
    </header>
    <main id="view" tabindex="-1"></main>
    <footer class="foot">
      <p>여행자가 직접 만든 비공식 가이드예요. 일정은 현지 사정으로 바뀔 수 있고 가이드 안내가 우선이에요.</p>
      <p><a href="#/book/credits">사진·아이콘·출처</a></p>
    </footer>
    <nav class="tabs" aria-label="주 메뉴">
      ${TABS.map(([h, t, ic]) => `<a href="#/${h}" data-tab="${h}" class="${h === 'sos' ? 'sos' : ''}">${icon(ic)}<span>${t}</span></a>`).join('')}
    </nav>`;
  document.getElementById('bigbtn').onclick = (e) => {
    const v = !store.get('big', false); store.set('big', v); applyBig();
    e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.textContent = v ? '가+' : '가';
  };
  greet();
}
export function greet() {
  const g = document.getElementById('greet'); if (!g) return;
  const r = roleInfo();
  g.textContent = r.role ? `12.13 – 12.17 · ${r.label}` : '12.13 – 12.17';
}

// ---------- 라우터 ----------
function route() {
  closeOverlays();
  stopMaps();
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [tab = '', a, b] = parts;
  document.querySelectorAll('.tabs a').forEach((el) => {
    const on = el.dataset.tab === (tab === 'place' ? 'days' : tab);
    on ? el.setAttribute('aria-current', 'page') : el.removeAttribute('aria-current');
  });
  const v = document.getElementById('view');
  v.classList.remove('fade'); void v.offsetWidth; v.classList.add('fade');
  try {
    if (tab === '') renderNow(v);
    else if (tab === 'days') renderDays(v, a, b);
    else if (tab === 'place') renderPlace(v, a);
    else if (tab === 'tools') renderTools(v, a, b);
    else if (tab === 'book') renderBook(v, a, b);
    else if (tab === 'sos') renderSos(v, a);
    else if (tab === 'food') renderFood(v, a);
    else renderNow(v);
  } catch (err) {
    console.error(err);
    v.innerHTML = `<div class="note warn"><strong>화면을 그리다 문제가 생겼어요.</strong> 새로고침해 주세요.</div>`;
  }
  if (!route.first) window.scrollTo(0, 0);
  route.first = false;
}
route.first = true;
export function rerender() { route.first = true; route(); }

// ---------- 잠금 ----------
async function loadBundle() {
  const r = await fetch('data/private.enc.json', { cache: 'no-cache' });
  return r.json();
}
// 카카오톡 안 브라우저면 크롬(사파리)으로 여는 큰 버튼
function kakaoOut() {
  if (!/KAKAOTALK/i.test(navigator.userAgent)) return '';
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  return `<a class="btn primary block kakaobtn" href="kakaotalk://web/openExternal?url=${encodeURIComponent(location.href.split('#')[0])}">${icon('ext')} ${ios ? '사파리로 열기' : '크롬으로 열기'}</a>
    <p class="sub" style="color:#fff;opacity:.85;margin:0 0 14px">카카오톡 안에서는 마이크·내 위치·홈 화면 추가가 잘 안 돼요.</p>`;
}
function lockScreen(bundle) {
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'lock';
    el.innerHTML = `${contour()}
      <div class="inner">
        ${kakaoOut()}
        <div class="latin" style="opacity:.7">CJJ ${icon('plane')} CXR · TW045</div>
        <h1 style="margin-top:14px">우리 가족 나트랑·달랏</h1>
        <div class="when">12.13 – 12.17</div>
        <div class="msg" id="lmsg" aria-live="polite">비밀번호 6자리를 눌러 주세요</div>
        <div class="pins" id="pins">${'<i></i>'.repeat(6)}</div>
        <div class="keys">
          ${[1,2,3,4,5,6,7,8,9].map((n) => `<button data-k="${n}" aria-label="${n}">${n}</button>`).join('')}
          <button disabled aria-hidden="true"></button><button data-k="0" aria-label="0">0</button>
          <button class="ghost" data-k="del" aria-label="지우기">${icon('del')}</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    let pin = '', busy = false;
    const pins = el.querySelector('#pins'), msg = el.querySelector('#lmsg');
    const draw = () => [...pins.children].forEach((d, i) => d.classList.toggle('on', i < pin.length));
    async function tryPin() {
      busy = true; msg.className = 'msg'; msg.textContent = '확인하고 있어요…';
      try {
        const data = await openBundle(bundle, pin);
        store.set('pin', pin);
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.animate(reduce ? [{ opacity: 1 }, { opacity: 0 }] :
          [{ transform: 'perspective(1400px) rotateY(0)', opacity: 1 }, { transform: 'perspective(1400px) rotateY(-96deg)', opacity: .2 }],
          { duration: reduce ? 150 : 520, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).onfinish = () => el.remove();
        el.style.transformOrigin = 'left center';
        resolve(data);
      } catch {
        pin = ''; draw(); busy = false;
        msg.className = 'msg err'; msg.textContent = '다시 눌러 주세요';
        pins.classList.remove('shake'); void pins.offsetWidth; pins.classList.add('shake');
        navigator.vibrate && navigator.vibrate(120);
      }
    }
    function press(k) {
      if (busy) return;
      if (k === 'del') pin = pin.slice(0, -1);
      else if (pin.length < 6) pin += k;
      draw();
      if (pin.length === 6) tryPin();
    }
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });
    document.addEventListener('keydown', function kd(e) {
      if (!document.body.contains(el)) return document.removeEventListener('keydown', kd);
      if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del');
    });
  });
}

// ---------- 누구세요 ----------
export function askRole(force = false) {
  if (app.role && !force) return;
  const fam = (app.priv?.family || TRIP.roles.map((role) => ({ role, phone: role !== '누나' }))).filter((f) => f.phone);
  const s = sheet(`
    <h1>누구세요?</h1>
    <p class="lead">이 폰을 쓰는 사람을 골라요. 인사와 요령이 그 사람에게 맞춰져요. 나중에 '가이드북 › 우리 여행 정보'에서 바꿀 수 있어요.</p>
    <div class="grid3">${fam.map((f) => `<button class="btn" style="min-height:88px;padding:0 6px;flex-direction:column;border-radius:18px" data-role="${esc(f.role)}"><b style="font-size:1.3rem">${esc(f.label || f.role)}</b>${f.name ? `<span class="sub">${esc(f.name)}</span>` : ''}</button>`).join('')}</div>`, { label: '누구세요' });
  s.el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-role]'); if (!b) return;
    app.role = b.dataset.role; store.set('role', app.role);
    if ((app.role === '아빠' || app.role === '엄마') && store.get('big') === undefined) { store.set('big', true); applyBig(); const bb = document.getElementById('bigbtn'); if (bb) { bb.textContent = '가+'; bb.setAttribute('aria-pressed', 'true'); } }
    s.close(); greet(); rerender();
  });
}

// ---------- 서비스 워커 ----------
// 새 판은 묻지 않고 올려요: 앱을 막 열었을 때(아무것도 누르기 전) 바로, 쓰는 중이면
// 알림만 남겨 두고 다음에 앱으로 돌아올 때(덮개·입력이 없을 때) 올려요. 새로고침은 한 번만.
function sw() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const t0 = Date.now(), FRESH = 8000, GUARD = 'ndg.swreload';
  let touched = false, reloaded = false, upd = null;
  const hadCtl = !!navigator.serviceWorker.controller;
  const mark = () => { touched = true; };
  ['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, mark, { capture: true, once: true }));
  const recent = () => { const v = Number(sessionStorage.getItem(GUARD) || 0); return Date.now() - v < 30000; };
  const busy = () => { const a = document.activeElement; return overlayOpen() || (a && (a.matches('input,textarea,select') || a.isContentEditable)); };
  const apply = (w) => { if (recent()) return false; try { sessionStorage.setItem(GUARD, String(Date.now())); } catch {} w.postMessage('skip'); return true; };
  const offer = (w) => {
    if (!touched && Date.now() - t0 < FRESH && apply(w)) return;
    if (upd && document.body.contains(upd)) return;
    // 직원에게 보여 주는 화면(큰 문구·주문서·사진 크게 보기)이 열려 있으면 닫힌 뒤에 알려요
    if (document.querySelector('.show, .zoomer')) { clearTimeout(offer.wait); offer.wait = setTimeout(() => offer(w), 1000); return; }
    upd = toast('새 내용이 있어요 · 눌러서 새로고침', () => { try { sessionStorage.removeItem(GUARD); } catch {} w.postMessage('skip'); }, 0, true);
  };
  navigator.serviceWorker.register('sw.js').then((reg) => {
    if (reg.waiting && hadCtl) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (reg.waiting && navigator.serviceWorker.controller && !busy()) apply(reg.waiting);
      else reg.update().catch(() => {});
    });
    setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtl && !reloaded) { reloaded = true; location.reload(); } });
}

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__bip = e; });
// ---------- 시작 ----------
async function boot() {
  shell();
  initZoom();
  let bundle = null;
  try { bundle = await loadBundle(); } catch { /* 오프라인이고 캐시도 없을 때 */ }
  const saved = store.get('pin', null);
  if (bundle && saved) {
    try { app.priv = await openBundle(bundle, saved); } catch { store.del('pin'); }
  }
  if (!app.priv) {
    if (bundle) app.priv = await lockScreen(bundle);
    else document.getElementById('view').innerHTML = `<div class="note warn"><strong>처음 한 번은 인터넷이 필요해요.</strong> 연결된 뒤 다시 열어 주세요.</div>`;
  }
  greet();
  window.addEventListener('hashchange', route);
  route();
  if (app.priv) askRole();
  sw();
}
boot();
