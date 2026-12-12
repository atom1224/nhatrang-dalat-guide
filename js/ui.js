import { icon } from './icons.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const fmt = (n, d = 0) => Number(n).toLocaleString('ko-KR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
export const pad = (n) => String(n).padStart(2, '0');

export function toast(msg, onClick, ms = 3200) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('button');
  t.className = 'toast fade';
  t.textContent = msg;
  t.onclick = () => { t.remove(); onClick && onClick(); };
  document.body.appendChild(t);
  if (!onClick) setTimeout(() => t.remove(), ms);
  return t;
}

// 아래에서 올라오는 시트. 닫으면 onClose 호출.
export function sheet(html, { onClose, label = '' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', label);
  wrap.innerHTML = `<div class="panel fade"><div class="row" style="margin-bottom:8px"><div class="grow"></div><button class="iconbtn" data-close aria-label="닫기">${icon('x')}</button></div>${html}</div>`;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); onClose && onClose(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(wrap);
  wrap.querySelector('[data-close]').focus();
  return { el: wrap.querySelector('.panel'), close };
}

// 화면 가득 보여 주기(회화·QR·길 잃음). 가로 방향에서도 무너지지 않게 .show 레이아웃 사용.
export function showFull(inner, { light = true } = {}) {
  const el = document.createElement('div');
  el.className = 'show fade';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="row"><div class="grow"></div><button class="iconbtn" data-close aria-label="닫기">${icon('x')} 닫기</button></div>${inner}`;
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  el.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(el);
  return { el, close };
}

export function mapLink(q) { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`; }
export function telHref(n) { return 'tel:' + String(n).replace(/[^+\d]/g, ''); }

// 카톡 등으로 공유. Web Share가 없으면 복사.
export async function shareText(text, title = '') {
  try {
    if (navigator.share) { await navigator.share({ title, text }); return 'shared'; }
  } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  try { await navigator.clipboard.writeText(text); toast('복사했어요. 카톡에 붙여 넣으세요'); return 'copied'; }
  catch { prompt('아래 글을 길게 눌러 복사하세요', text); return 'prompt'; }
}

export function pending(text = '확정서를 받으면 채워져요') { return `<span class="pending">${esc(text)}</span>`; }

// 같은 요소에 다시 그릴 때 클릭 처리기가 쌓이지 않게 하나만 둡니다.
export function onClick(root, key, fn) {
  root.__h = root.__h || {};
  if (root.__h[key]) root.removeEventListener('click', root.__h[key]);
  root.__h[key] = fn;
  root.addEventListener('click', fn);
}
