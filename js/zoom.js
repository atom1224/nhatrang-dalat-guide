// 사진을 누르면 화면 가득: 검은 바탕, 두 손가락 확대, 두 번 톡 확대/원래대로, 확대한 채 끌기,
// 같은 묶음 안에서 옆으로 밀어 다음 사진, 위에 "2 / 5", 아래에 설명 한 줄과 출처.
// 닫기: 오른쪽 위 ✕, 폰의 뒤로 가기(앞 화면으로 나가지 않게 history 에 한 칸 넣어 둬요).
// 사진: <img data-zoom data-big="큰 사진 주소" data-cap="설명" data-credit="출처">, 묶음: 가까운 [data-zgroup] 안의 사진들.
import { icon } from './icons.js';

let box = null, items = [], at = 0, pushed = false;
const S = { scale: 1, x: 0, y: 0 };

let lastFocus = null;
export function initZoom() {
  document.addEventListener('click', (e) => {
    const img = e.target.closest('img[data-zoom]') || e.target.closest('.zoomable')?.querySelector('img[data-zoom]');
    if (!img || box || img.closest('a[href]')) return; // 카드 전체가 링크면 링크로 가요(장소 화면에서 크게 봐요)
    lastFocus = img.closest('[tabindex]');
    e.preventDefault(); e.stopPropagation();
    const g = img.closest('[data-zgroup]') || img.closest('#view');
    const list = g ? [...g.querySelectorAll('img[data-zoom]')] : [img];
    open(list.map((x) => ({ src: x.currentSrc || x.src, big: x.dataset.big || '', cap: x.dataset.cap || x.alt || '', credit: x.dataset.credit || '' })), Math.max(0, list.indexOf(img)));
  }, true);
  addEventListener('popstate', () => { if (box) { close(true); if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); } });
  // 키보드: 사진(role=button)에서 Enter·Space로 크게 보기
  document.addEventListener('keydown', (e) => {
    if (box || (e.key !== 'Enter' && e.key !== ' ')) return;
    const z = e.target.closest?.('.zoomable[role=button]'); if (!z || e.target !== z) return;
    e.preventDefault(); z.querySelector('img[data-zoom]')?.click();
  });
}

function open(list, i) {
  items = list; at = i;
  box = document.createElement('div');
  box.className = 'zoomer'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '사진 크게 보기');
  box.innerHTML = `<div class="zbar"><span class="zcount"></span><button class="zclose" aria-label="닫기">${icon('x')}</button></div>
    <div class="zstage"><div class="ztrack">${items.map((it) => `<div class="zslide"><img alt="${esc(it.cap)}" draggable="false"></div>`).join('')}</div></div>
    ${items.length > 1 ? `<button class="znav prev" aria-label="앞 사진">${icon('left')}</button><button class="znav next" aria-label="다음 사진">${icon('right')}</button>` : ''}
    <div class="zcap"></div>`;
  document.body.appendChild(box);
  document.documentElement.classList.add('zooming');
  box.querySelectorAll('.zslide img').forEach((im, k) => {
    im.src = items[k].src;
    // 인터넷이 있으면 더 큰 사진으로 바꿔요(없으면 작은 사진을 그대로 키워 보여 줘요)
    if (items[k].big && navigator.onLine) { const b = new Image(); b.onload = () => { im.src = b.src; }; b.src = items[k].big; }
  });
  box.querySelector('.zclose').onclick = () => (pushed ? history.back() : close(true));
  const pv = box.querySelector('.prev'), nx = box.querySelector('.next');
  if (pv) pv.onclick = () => go(at - 1); if (nx) nx.onclick = () => go(at + 1);
  history.pushState({ zoomer: 1 }, ''); pushed = true;
  gestures(box.querySelector('.zstage'));
  go(at, true);
  box.querySelector('.zclose').focus();
}
function close(fromPop) {
  if (!box) return;
  box.remove(); box = null; document.documentElement.classList.remove('zooming');
  if (!fromPop && pushed) history.back();
  pushed = false;
}
function go(i, now) {
  at = Math.max(0, Math.min(items.length - 1, i));
  reset();
  const tr = box.querySelector('.ztrack'); tr.style.transition = now ? 'none' : 'transform .25s ease'; tr.style.transform = `translateX(${-at * 100}%)`;
  box.querySelector('.zcount').textContent = items.length > 1 ? `${at + 1} / ${items.length}` : '';
  const it = items[at];
  box.querySelector('.zcap').innerHTML = `${it.cap ? `<b>${esc(it.cap)}</b>` : ''}${it.credit ? `<span>${esc(it.credit)}</span>` : ''}`;
  const pv = box.querySelector('.prev'), nx = box.querySelector('.next');
  if (pv) pv.hidden = at === 0; if (nx) nx.hidden = at === items.length - 1;
}
function cur() { return box.querySelectorAll('.zslide img')[at]; }
function apply(anim) { const im = cur(); im.style.transition = anim ? 'transform .2s ease' : 'none'; im.style.transform = `translate(${S.x}px, ${S.y}px) scale(${S.scale})`; }
function reset() { S.scale = 1; S.x = 0; S.y = 0; box.querySelectorAll('.zslide img').forEach((im) => { im.style.transform = ''; }); }
function clampPan() {
  const im = cur(), st = box.querySelector('.zstage').getBoundingClientRect();
  const w = im.offsetWidth * S.scale, h = im.offsetHeight * S.scale;
  const mx = Math.max(0, (w - st.width) / 2), my = Math.max(0, (h - st.height) / 2);
  S.x = Math.max(-mx, Math.min(mx, S.x)); S.y = Math.max(-my, Math.min(my, S.y));
}

function gestures(st) {
  const pts = new Map();
  let start = null, lastTap = { t: 0, x: 0, y: 0 }, swipe = 0, moved = false;
  const tr = () => box.querySelector('.ztrack');
  st.addEventListener('pointerdown', (e) => {
    st.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; start = { d: Math.hypot(a.x - b.x, a.y - b.y), s: S.scale, x: S.x, y: S.y, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
    else start = { px: e.clientX, py: e.clientY, x: S.x, y: S.y };
  });
  st.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId) || !start) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && start.d) {
      const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      S.scale = Math.max(1, Math.min(5, start.s * d / start.d));
      S.x = start.x + ((a.x + b.x) / 2 - start.mx); S.y = start.y + ((a.y + b.y) / 2 - start.my);
      moved = true; apply(false); return;
    }
    if (pts.size !== 1 || start.d) return;
    const dx = e.clientX - start.px, dy = e.clientY - start.py;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (S.scale > 1) { S.x = start.x + dx; S.y = start.y + dy; apply(false); }
    else if (items.length > 1) { swipe = dx; tr().style.transition = 'none'; tr().style.transform = `translateX(calc(${-at * 100}% + ${dx}px))`; }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size === 1) { const [p] = [...pts.values()]; start = { px: p.x, py: p.y, x: S.x, y: S.y }; return; }
    if (pts.size) return;
    if (S.scale > 1) { clampPan(); apply(true); }
    if (S.scale <= 1.02 && swipe) { const w = st.clientWidth; go(swipe < -w * 0.18 ? at + 1 : swipe > w * 0.18 ? at - 1 : at); }
    swipe = 0;
    if (!moved && e.type === 'pointerup') { // 두 번 톡
      const t = Date.now();
      if (t - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        if (S.scale > 1) { S.scale = 1; S.x = 0; S.y = 0; }
        else { const r = st.getBoundingClientRect(); S.scale = 2.5; S.x = (r.left + r.width / 2 - e.clientX) * 1.5; S.y = (r.top + r.height / 2 - e.clientY) * 1.5; clampPan(); }
        apply(true); lastTap.t = 0;
      } else lastTap = { t, x: e.clientX, y: e.clientY };
    }
    start = null;
  };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') (pushed ? history.back() : close(true)); if (e.key === 'ArrowRight') go(at + 1); if (e.key === 'ArrowLeft') go(at - 1); });
}
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
