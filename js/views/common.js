// 여러 화면이 같이 쓰는 도구: 도구 버튼, 30초 점검, 메모 칸, 보여 주기, QR.
import { TRIP } from '../../data/trip.js';
import { FOOD_SAY } from '../../data/food.js';
import { icon } from '../icons.js';
import { voiceButton } from '../audio.js';
import * as store from '../store.js';
import { esc, sheet, showFull, toast, mapLink, telHref, shareText, fmt, onClick, fitText } from '../ui.js';
import { allFiles, putFile, getFile, delFile, shrink } from '../idb.js';
import { pickPhoto } from './ask.js';

// ---------- 메모 ----------
export const MEMO = {
  meet: { t: '집합 시간 · 장소', hint: '가이드가 말한 집합 시각과 장소. 카톡으로 공유하면 가족이 다 알아요.', fields: [['time', '시각', 'time'], ['place', '장소', 'text', '예: 호텔 로비']], photo: false, share: true },
  parking: { t: '주차 위치', hint: '청주공항 주차 구역과 기둥 번호. 사진도 좋아요. 12/17 아침에 다시 보여 드려요.', fields: [['text', '위치', 'text', '예: 제3주차장 C열 12']], photo: true },
  room: { t: '방 번호', hint: '체크인하면 적어요. 길을 잃었을 때 화면에도 나와요.', fields: [['nt', '나트랑', 'text', '예: 1207호'], ['dl', '달랏', 'text', '예: 503호']], photo: false },
  wifi: { t: '와이파이', hint: '호텔 와이파이 이름과 비밀번호.', fields: [['name', '이름', 'text'], ['pw', '비밀번호', 'text']], photo: true },
  bus: { t: '버스 번호판', hint: '관광지 주차장에서 우리 버스를 찾을 때. 사진을 찍어 두세요.', fields: [['plate', '번호판', 'text', '예: 79B-123.45']], photo: true },
  guide: { t: '가이드', hint: '버스에서 이름과 전화번호를 받아 적어요. 비상 탭 전화 버튼이 생겨요.', fields: [['name', '이름', 'text'], ['phone', '전화', 'tel', '+84 …']], photo: false },
  lostmeet: { t: '흩어지면 만날 곳', hint: '사람 많은 곳에 가기 전에 정해요. 가족 약속: 길을 잃으면 그 자리에서 기다리기.', fields: [['place', '장소', 'text', '예: 야시장 계단 위 분수'], ['time', '시각', 'time']], photo: false, share: true },
};
export const memo = (k) => store.get('memo', {})[k] || {};
export function setMemo(k, v) { const m = store.get('memo', {}); m[k] = v; store.set('memo', m); }

export function memoText(k) {
  const v = memo(k), d = MEMO[k];
  const parts = d.fields.map(([f, label]) => v[f] ? `${label} ${v[f]}` : '').filter(Boolean);
  return parts.join(' · ');
}

export function openMemo(k, after) {
  const d = MEMO[k], v = memo(k);
  const s = sheet(`
    <h1>${esc(d.t)}</h1><p class="lead">${esc(d.hint)}</p>
    <form id="mf" class="stack">
      ${d.fields.map(([f, label, type, ph]) => `<label class="field"><span>${esc(label)}</span><input name="${f}" type="${type}" value="${esc(v[f] || '')}" placeholder="${esc(ph || '')}" ${type === 'time' ? 'style="font-size:1.6rem;font-weight:800"' : ''} autocomplete="off"></label>`).join('')}
      ${d.photo ? `<div id="mphoto"></div><label class="btn block">${icon('camera')} 사진 넣기<input type="file" accept="image/*" hidden id="mpick"></label>` : ''}
      <button class="btn primary block" type="submit">${icon('check')} 저장</button>
      ${d.share ? `<button class="btn block" type="button" id="mshare">${icon('share')} 가족 카톡으로 공유</button>` : ''}
    </form>`, { label: d.t, onClose: after });
  const form = s.el.querySelector('#mf');
  const collect = () => { const o = {}; d.fields.forEach(([f]) => { o[f] = form.elements[f].value.trim(); }); return o; };
  form.onsubmit = (e) => { e.preventDefault(); setMemo(k, { ...memo(k), ...collect() }); toast('저장했어요'); s.close(); };
  if (d.share) s.el.querySelector('#mshare').onclick = () => { setMemo(k, { ...memo(k), ...collect() }); shareText(`[${d.t}] ${memoText(k) || '(비어 있음)'}`, d.t); };
  if (d.photo) {
    const box = s.el.querySelector('#mphoto');
    const draw = async () => {
      const f = await getFile('memo-' + k).catch(() => null);
      box.innerHTML = f ? `<div class="docthumb"><img src="${URL.createObjectURL(f.blob)}" alt="${esc(d.t)} 사진"><button type="button" class="btn small" id="mdel">사진 지우기</button></div>` : '';
      const del = box.querySelector('#mdel'); if (del) del.onclick = async () => { await delFile('memo-' + k); draw(); };
    };
    draw();
    s.el.querySelector('#mpick').onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      await putFile({ id: 'memo-' + k, cat: 'memo', name: d.t, blob: await shrink(file), at: Date.now() });
      draw();
    };
  }
}

export function memoCard(k) {
  const d = MEMO[k], txt = memoText(k);
  return `<button class="memo-row" data-memo="${k}"><span class="grow"><b>${esc(d.t)}</b><span class="sub">${txt ? esc(txt) : esc(d.hint)}</span></span>${txt ? `<span class="chip pine">적음</span>` : `<span class="chip">비어 있음</span>`}</button>`;
}

// ---------- 30초 점검 ----------
export function openCheck(id) {
  const c = TRIP.checks[id]; if (!c) return;
  const draw = () => `
    <h1>${esc(c.title)}</h1><p class="lead">하나씩 눌러 확인해요. 다 끝나면 도장! <b class="tnum" id="ckn"></b></p>
    <div class="checks">${c.items.map((t, i) => { const k = `ck-${id}-${i}`; return `<div class="check ${store.isOn(k) ? 'on' : ''}"><button class="check-tap" data-ck="${k}"><span class="box">${icon('check')}</span><span class="ct"><b>${esc(t)}</b></span></button></div>`; }).join('')}</div>
    <button class="btn block" data-reset>다시 처음부터</button>`;
  const s = sheet(draw(), { label: c.title });
  const wire = () => {
    s.el.querySelectorAll('[data-ck]').forEach((b) => b.onclick = () => {
      store.toggle(b.dataset.ck); b.parentElement.classList.toggle('on');
      s.el.querySelector('#ckn').textContent = `${checkProgress(id).join(' / ')}`;
      const done = c.items.every((_, i) => store.isOn(`ck-${id}-${i}`));
      if (done) stampFx(s.el, '확인 끝');
    });
    s.el.querySelector('[data-reset]').onclick = () => { c.items.forEach((_, i) => { if (store.isOn(`ck-${id}-${i}`)) store.toggle(`ck-${id}-${i}`); }); s.el.querySelectorAll('.check').forEach((x) => x.classList.remove('on')); };
  };
  wire();
  s.el.querySelector('#ckn').textContent = `${checkProgress(id).join(' / ')}`;
}
export function checkProgress(id) {
  const c = TRIP.checks[id]; const n = c.items.filter((_, i) => store.isOn(`ck-${id}-${i}`)).length;
  return [n, c.items.length];
}

// 도장 찍히는 짧은 움직임
export function stampFx(parent, text = '완료') {
  const st = document.createElement('div');
  st.className = 'stampfx'; st.innerHTML = `<span>${esc(text)}</span>`;
  (parent || document.body).appendChild(st);
  setTimeout(() => st.remove(), 1100);
}

// ---------- 보여 주기 회화 ----------
export function findPhrase(id) {
  for (const c of TRIP.phrases) { const p = c.items.find((x) => x.id === id); if (p) return p; }
  return FOOD_SAY.find((x) => x.id === id) || null;
}
// 누르면 큰 화면을 열고 그 자리에서 한 번 읽어 줘요(같은 탭 안에서 play). "읽어 주기"는 다시 듣기.
export function showPhrase(p, { play = true } = {}) {
  const f = showBig(p.vi, `${esc(p.ko)}<br><span class="sub">${esc(p.pr)}</span>`, `<button class="btn primary" data-say>${icon('speaker')} 읽어 주기</button>`);
  const btn = f.el.querySelector('[data-say]');
  voiceButton(btn, { id: p.id, text: p.vi });
  const ua = navigator.userActivation;
  if (play && btn && (!ua || ua.isActive)) btn.click();
  return f;
}
// 상대에게 내미는 화면: 베트남어를 화면 폭·높이에 맞춰 가능한 한 크게, 뜻은 아래 작게.
export function showBig(vi, sub, btns = '') {
  const f = showFull(`<div class="big"><div class="vibox"><div class="vi" lang="vi">${esc(vi)}</div></div><div class="ko">${sub}</div></div>
    ${btns ? `<div class="btns">${btns}</div>` : ''}`, { cls: 'showbig' });
  const box = f.el.querySelector('.vibox'), t = f.el.querySelector('.vi');
  const fit = () => { if (!document.body.contains(f.el)) { removeEventListener('resize', fit); return; } fitText(t, box, { max: 200, min: 24 }); };
  requestAnimationFrame(fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  addEventListener('resize', fit);
  return f;
}
// 한 묶음을 시트로(마사지 세기 카드 등)
export function openPhraseSet(key) {
  const c = TRIP.phrases.find((x) => x.key === key); if (!c) return;
  const s = sheet(`<h1>${esc(c.cat)} 카드</h1><p class="lead">누르면 화면 가득 보여 줘요.</p><div class="card" style="padding:0">${c.items.map((p) => phraseRow(p)).join('')}</div>`, { label: c.cat });
  s.el.addEventListener('click', (e) => { const b = e.target.closest('[data-phr]'); if (b) showPhrase(findPhrase(b.dataset.phr)); });
}
export function phraseRow(p) {
  return `<button class="phr" data-phr="${p.id}"><span class="grow"><span class="vi" lang="vi">${esc(p.vi)}</span><span class="ko">${esc(p.ko)}</span><span class="pr">${esc(p.pr)}</span></span>${icon('speaker')}</button>`;
}

// ---------- 서류함 · QR ----------
export async function showQR() {
  const files = (await allFiles().catch(() => [])).filter((f) => f.cat === 'qr');
  if (!files.length) {
    const s = sheet(`<h1>입국 QR이 아직 없어요</h1><p class="lead">전자입국신고를 마치면 받은 QR 화면을 캡처해 여기에 넣어 두세요. 입국심사대에서 화면 가득 보여 줄 수 있어요.</p><a class="btn primary block" href="#/tools/docs" data-close>${icon('ticket')} 서류함에서 넣기</a>`, { label: '입국 QR' });
    return s;
  }
  let i = 0;
  const f = showFull(`<div class="qrwrap"><img id="qimg" alt="입국 QR"></div><div class="row" style="justify-content:center;gap:8px"><b id="qname"></b></div><div class="btns" style="justify-content:center">${files.length > 1 ? `<button class="btn" data-prev>${icon('left')} 이전</button><button class="btn" data-next>다음 ${icon('right')}</button>` : ''}</div>`);
  f.el.classList.add('qrshow');
  const draw = () => { f.el.querySelector('#qimg').src = URL.createObjectURL(files[i].blob); f.el.querySelector('#qname').textContent = files[i].name + (files.length > 1 ? ` (${i + 1}/${files.length})` : ''); };
  draw();
  f.el.addEventListener('click', (e) => {
    if (e.target.closest('[data-next]')) { i = (i + 1) % files.length; draw(); }
    if (e.target.closest('[data-prev]')) { i = (i - 1 + files.length) % files.length; draw(); }
  });
  // 화면 밝기를 올릴 수는 없지만 꺼지지 않게
  try { navigator.wakeLock && navigator.wakeLock.request('screen'); } catch {}
}

// ---------- 도구 버튼 ----------
const TOOL = {
  qr: ['입국 QR 크게', 'ticket'], docs: ['서류함', 'clipboard'], fx: ['환산', 'wallet'], talk: ['회화 카드', 'chat'], wear: ['오늘 뭐 입지', 'shirt'],
  spend: ['쓴 돈 적기', 'wallet'], stamps: ['도장판', 'grid'], lost: ['길을 잃었어요', 'alert'], sos: ['비상', 'siren'],
};
export function toolLabel(code) {
  const [k, arg] = code.split(/:(.*)/s);
  if (TOOL[k]) return TOOL[k];
  if (k === 'memo') return [MEMO[arg]?.t + (memoText(arg) ? '' : ' 적기'), 'clipboard'];
  if (k === 'check') return [TRIP.checks[arg]?.title.replace(/\(.*\)/, ''), 'check'];
  if (k === 'place') return [(TRIP.places[arg]?.name || '장소') + ' 자세히', 'pin'];
  if (k === 'map') return ['길찾기', 'nav'];
  if (k === 'link') return [arg.split('|')[1] || '열기', 'ext'];
  if (k === 'tel') return [arg.split('|')[1] || '전화', 'phone'];
  if (k === 'book') return [({ flight: '항공·공항', prep: '준비', money: '돈과 팁', shop: '쇼핑·반입 규정', food: '음식', install: '홈 화면에 추가', info: '우리 여행 정보' })[arg] || '가이드북', 'book'];
  if (k === 'ask') return [({ menu: '메뉴판 찍어 읽기', photo: '이거 뭐예요? 사진으로', front: '프런트에 부탁하기', say: '직접 말하기' })[arg] || '물어보기', arg === 'menu' || arg === 'photo' ? 'camera' : 'chat'];
  if (k === 'talk') { const p = TRIP.phrases.find((c) => c.key === arg); if (p) return [`${p.cat} 카드`, 'chat']; const ph = findPhrase(arg); return [ph ? `"${ph.ko}"` : '회화', 'chat']; }
  return [code, 'right'];
}
export function toolBtn(code, cls = '') {
  const [label, ic] = toolLabel(code);
  const [k, arg] = code.split(/:(.*)/s);
  if (k === 'map') return `<a class="tool ${cls}" href="${mapLink(arg)}" target="_blank" rel="noopener">${icon(ic)}<span>${esc(label)}</span></a>`;
  if (k === 'link') return `<a class="tool ${cls}" href="${esc(arg.split('|')[0])}" target="_blank" rel="noopener">${icon(ic)}<span>${esc(label)}</span></a>`;
  if (k === 'tel') return `<a class="tool ${cls}" href="${telHref(arg.split('|')[0])}">${icon(ic)}<span>${esc(label)}</span></a>`;
  return `<button class="tool ${cls}" data-tool="${esc(code)}">${icon(ic)}<span>${esc(label)}</span></button>`;
}
export function runTool(code, rerender) {
  const [k, arg] = code.split(/:(.*)/s);
  if (k === 'qr') return showQR();
  if (k === 'docs') return (location.hash = '#/tools/docs');
  if (k === 'fx') return (location.hash = '#/tools/fx');
  if (k === 'wear') return (location.hash = '#/tools/wear');
  if (k === 'spend') return (location.hash = '#/tools/spend');
  if (k === 'stamps') return (location.hash = '#/tools/stamps');
  if (k === 'lost') return (location.hash = '#/sos/lost');
  if (k === 'ask') { if (arg === 'menu' || arg === 'photo') return pickPhoto(); if (arg === 'dish' || arg?.startsWith('dish:')) return pickPhoto(false, { dish: true, place: arg.slice(5) || null }); return (location.hash = '#/tools/ask/' + (arg || '')); }
  if (k === 'sos') return (location.hash = '#/sos');
  if (k === 'memo') return openMemo(arg, rerender);
  if (k === 'check') return openCheck(arg);
  if (k === 'place') return (location.hash = '#/place/' + arg);
  if (k === 'book') return (location.hash = '#/book/' + arg);
  if (k === 'talk') {
    if (!arg) return (location.hash = '#/tools/talk');
    if (TRIP.phrases.find((c) => c.key === arg)) return openPhraseSet(arg);
    const p = findPhrase(arg); if (p) return showPhrase(p);
  }
}
export function wireTools(root, rerender) {
  onClick(root, 'tools', (e) => {
    if (e.__wt) return; e.__wt = true;
    const t = e.target.closest('[data-tool]'); if (t) { e.preventDefault(); runTool(t.dataset.tool, rerender); return; }
    const m = e.target.closest('[data-memo]'); if (m) { openMemo(m.dataset.memo, rerender); return; }
    const p = e.target.closest('[data-phr]'); if (p) { showPhrase(findPhrase(p.dataset.phr)); }
  });
}

// 사진 크레딧(공개 파일)
let credits = null;
export async function loadCredits() {
  if (credits) return credits;
  try { credits = await (await fetch('assets/photos/credits.json')).json(); } catch { credits = []; }
  return credits;
}
export const photoCredit = (key) => (credits || []).find((c) => c.key === key);

export function photo(place) {
  const cr = place.photo && photoCredit(place.photo);
  const city = place.city || 'sea';
  if (cr) return `<figure class="photo zoomable city-${city}" role="button" tabindex="0" aria-label="사진 크게 보기">${zimg(`assets/photos/${cr.file || place.photo + '.jpg'}`, place.name, cr)}<figcaption class="cap">${esc(cr.author)} · ${esc(cr.license)}</figcaption></figure>`;
  return `<figure class="photo city-${city}"><div class="tile">${tilePattern()}<span class="latin" style="opacity:.8">${esc(place.kind || '')}</span><b lang="vi">${esc(place.vi || place.name)}</b></div></figure>`;
}
// 누르면 크게 보는 사진. cr: 출처(credits.json 한 줄). 크게 볼 때는 위키미디어에서 긴 변 1600px 사진을 받아요(인터넷 있을 때만).
export function zimg(src, cap, cr, cls = '') {
  const big = cr?.title && /commons\.wikimedia\.org/.test(cr.source || '') ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(cr.title.replace(/ /g, '_'))}?width=1600` : '';
  const credit = cr ? `${cr.author || ''} · ${cr.license || ''}${cr.source ? ' · ' + (cr.source.includes('wikimedia') ? '위키미디어 공용' : cr.source.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) : ''}` : '';
  return `<img src="${src}" alt="${esc(cap)}" loading="lazy" data-zoom data-cap="${esc(cap)}" data-credit="${esc(credit)}"${big ? ` data-big="${big}"` : ''}${cls ? ` class="${cls}"` : ''}><span class="zhint" aria-hidden="true">${icon('zoom')}</span>`;
}
function tilePattern() {
  let p = '';
  for (let i = 0; i < 8; i++) p += `<path d="M-10 ${20 + i * 22} C 80 ${8 + i * 22}, 160 ${36 + i * 22}, 330 ${16 + i * 22}" />`;
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="none" fill="none" stroke="#fff" stroke-width="1.2">${p}</svg>`;
}

export const fmtV = (v) => fmt(Math.round(v));
