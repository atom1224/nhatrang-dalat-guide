import { icon } from './icons.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const fmt = (n, d = 0) => Number(n).toLocaleString('ko-KR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
export const pad = (n) => String(n).padStart(2, '0');

export function toast(msg, onClick, ms = 3200, keep = false) {
  document.querySelectorAll('.toast:not(.keep)').forEach((t) => t.remove());
  if (keep) document.querySelectorAll('.toast.keep').forEach((t) => t.remove());
  const t = document.createElement('button');
  t.className = 'toast fade' + (keep ? ' keep' : '');
  t.textContent = msg;
  t.onclick = () => { t.remove(); onClick && onClick(); };
  document.body.appendChild(t);
  if (!onClick) setTimeout(() => t.remove(), ms);
  return t;
}

// ---------- 덮개(시트·전체 화면) 관리 ----------
// 열 때 history 상태를 하나 쌓고, 뒤로 가기(popstate)로 닫혀요.
// 닫기 버튼으로 닫으면 쌓은 상태를 되돌려서 뒤로 가기가 두 번 필요하지 않게 해요.
const stack = [];
let ignorePop = 0;
window.addEventListener('popstate', () => {
  if (ignorePop > 0) { ignorePop--; return; }
  const top = stack[stack.length - 1];
  if (top) top.close('pop');
});
function overlay(el, onClose) {
  const ent = { el, closed: false };
  const onKey = (e) => { if (e.key === 'Escape' && stack[stack.length - 1] === ent) ent.close(); };
  // how: undefined = 버튼/Esc(상태 되돌림), 'pop' = 뒤로 가기, 'nav' = 경로 이동
  ent.close = (how) => {
    if (ent.closed) return;
    ent.closed = true;
    const i = stack.indexOf(ent); if (i >= 0) stack.splice(i, 1);
    el.remove();
    document.removeEventListener('keydown', onKey);
    if (!how && history.state && history.state.ov) { ignorePop++; history.back(); }
    onClose && onClose();
  };
  history.pushState({ ov: Date.now() }, '');
  stack.push(ent);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(el);
  return ent;
}
// 경로가 바뀌면 열려 있는 덮개는 모두 정리해요.
export function closeOverlays() { [...stack].reverse().forEach((e) => e.close('nav')); }
export const overlayOpen = () => stack.length > 0;

// 아래에서 올라오는 시트. 닫으면 onClose 호출.
export function sheet(html, { onClose, label = '' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', label);
  wrap.innerHTML = `<div class="panel fade"><div class="row" style="margin-bottom:8px"><div class="grow"></div><button class="iconbtn" data-close aria-label="닫기">${icon('x')}</button></div>${html}</div>`;
  const ent = overlay(wrap, onClose);
  wrap.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a) { ent.close('nav'); return; }
    if (e.target === wrap || e.target.closest('[data-close]')) ent.close();
  });
  wrap.querySelector('[data-close]').focus();
  return { el: wrap.querySelector('.panel'), close: () => ent.close() };
}

// 화면 가득 보여 주기(회화·QR·택시). 가로 방향에서도 무너지지 않게 .show 레이아웃 사용.
export function showFull(inner, { cls = '' } = {}) {
  const el = document.createElement('div');
  el.className = 'show fade ' + cls;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="row"><div class="grow"></div><button class="iconbtn" data-close aria-label="닫기">${icon('x')} 닫기</button></div>${inner}`;
  const ent = overlay(el);
  el.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a) { ent.close('nav'); return; }
    if (e.target.closest('[data-close]')) ent.close();
  });
  return { el, close: () => ent.close() };
}

// 글자를 상자에 맞춰 가능한 한 크게(넘치지 않게).
export function fitText(el, box, { max = 160, min = 22 } = {}) {
  if (!el || !box) return;
  let lo = min, hi = max;
  const fits = () => el.scrollWidth <= box.clientWidth + 1 && el.scrollHeight <= box.clientHeight + 1;
  for (let k = 0; k < 14; k++) {
    const mid = (lo + hi) / 2;
    el.style.fontSize = mid + 'px';
    if (fits()) lo = mid; else hi = mid;
  }
  el.style.fontSize = Math.floor(lo) + 'px';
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
