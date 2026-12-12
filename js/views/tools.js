import { TRIP } from '../../data/trip.js';
import { icon } from '../icons.js';
import * as store from '../store.js';
import { esc, fmt, toast, sheet, onClick, showFull } from '../ui.js';
import { now, dayIndex } from '../time.js';
import { allFiles, putFile, delFile, shrink } from '../idb.js';
import { MEMO, memoCard, wireTools, phraseRow, showPhrase, findPhrase, stampFx, showQR } from './common.js';
import { wxCard } from './now.js';
import { openBundle } from '../crypto.js';
import { renderAsk, aiReady } from './ask.js';
import { foodGuide } from './food.js';

// 가족 e-ticket: 비밀번호로 잠긴 별도 파일(data/eticket.enc.json)을 필요할 때만 풀어요.
let etCache = null;
async function etickets() {
  if (etCache) return etCache;
  const pin = store.get('pin', null);
  if (!pin) return null;
  const b = await fetch('data/eticket.enc.json').then((r) => r.json());
  const d = await openBundle(b, pin);
  etCache = d.pages.map((p) => ({ label: p.label, name: p.name, url: 'data:image/jpeg;base64,' + p.jpg }));
  return etCache;
}

const TILES = [
  ['fx', '환산', '천 단위로 눌러 원·달러로', 'wallet'],
  ['food', '음식 도감', '우리 식사 · 조심할 것', 'food'],
  ['talk', '보여 주기 회화', '베트남어를 화면 가득', 'chat'],
  ['memo', '여행 메모지', '집합·주차·방 번호', 'clipboard'],
  ['docs', '내 서류함', '입국 QR·e-ticket', 'ticket'],
  ['wear', '오늘 뭐 입지', '날씨·복장·가방', 'shirt'],
  ['spend', '쓴 돈 적기', '동으로 적고 원으로', 'bag'],
  ['stamps', '도장판', '다녀온 곳 · 포토 미션', 'grid'],
];

export function renderTools(v, sub, sub2) {
  if (sub === 'food') { v.innerHTML = `<a class="back" href="#/tools">${icon('left')} 도구</a>`; const box = document.createElement('div'); v.appendChild(box); foodGuide(box); return; }
  if (sub === 'ask') { v.innerHTML = `<a class="back" href="#/tools">${icon('left')} 도구</a>`; const box = document.createElement('div'); v.appendChild(box); renderAsk(box, sub2 || ''); return; }
  const fn = { fx, talk, memo: memoView, docs, wear, spend, stamps }[sub];
  if (fn) { v.innerHTML = `<a class="back" href="#/tools">${icon('left')} 도구</a>`; const box = document.createElement('div'); v.appendChild(box); fn(box); return; }
  v.innerHTML = `<h1>도구</h1><p class="lead">여행 중에 손에 쥐고 쓰는 것들이에요.</p>
    ${aiReady() ? `<a class="askentry" href="#/tools/ask"><span class="ic">${icon('chat')}</span><span class="grow"><b>물어보기</b><span class="sub">사진 찍어 묻기 · 말로 부탁하기 · 궁금한 것</span></span>${icon('right')}</a>` : ''}
    <div class="tiles">${TILES.map(([k, t, s, ic]) => `<a class="tilebtn" href="#/tools/${k}"><span class="ic">${icon(ic)}</span><b>${t}</b><span class="sub">${s}</span></a>`).join('')}</div>`;
}

// ---------- 환산 ----------
export function rates() {
  const r = store.get('rate', null) || TRIP.rate;
  return { ...r, vndKrw: r.usdVnd / r.usdKrw };
}
async function refreshRate() {
  const r = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' }).then((x) => x.json());
  if (r.result !== 'success') throw new Error('rate');
  const rec = { usdKrw: Math.round(r.rates.KRW * 10) / 10, usdVnd: Math.round(r.rates.VND), date: new Date(r.time_last_update_unix * 1000).toISOString().slice(0, 10), src: 'open.er-api.com' };
  store.set('rate', rec); return rec;
}
function fx(v) {
  let k = store.get('fxK', '');  // 천 동 단위 입력
  const draw = () => {
    const r = rates();
    const vnd = (Number(k) || 0) * 1000;
    const krw = vnd / r.vndKrw, usd = vnd / r.usdVnd;
    v.querySelector('#fxv').textContent = fmt(vnd);
    v.querySelector('#fxk').textContent = fmt(Math.round(krw / 10) * 10);
    v.querySelector('#fxu').textContent = usd.toFixed(usd < 10 ? 2 : 1);
    v.querySelector('#fxin').textContent = k ? fmt(Number(k)) : '0';
    store.set('fxK', k);
  };
  const r = rates();
  v.innerHTML = `
    <h1>환산</h1>
    <p class="lead">베트남에선 값을 천 단위로 말해요. "150"이라고 하면 150,000동이에요. 들은 숫자를 그대로 누르세요.</p>
    <div class="fxpad">
      <div class="fxscreen">
        <div class="said"><span class="sub">들은 값</span><b class="tnum" id="fxin">0</b><span class="sub">천</span></div>
        <div class="vnd tnum"><span id="fxv">0</span> ₫</div>
        <div class="krw tnum">약 <b id="fxk">0</b>원</div>
        <div class="usd tnum">$ <span id="fxu">0</span></div>
      </div>
      <div class="chips">${TRIP.fxChips.map((c) => `<button data-chip="${c}">${c}천</button>`).join('')}</div>
      <div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '00', 0, 'del'].map((x) => `<button data-n="${x}" aria-label="${x === 'del' ? '지우기' : x}">${x === 'del' ? icon('del') : x}</button>`).join('')}</div>
      <button class="btn block" data-n="clear">처음부터</button>
    </div>
    <p class="sub" style="margin-top:12px">암산: 동에서 0을 하나 빼고 반으로 나누면 대략 원이에요. 100,000동 → 약 5,000원.</p>
    <div class="card tight row"><div class="grow"><b class="tnum">1$ = ${fmt(r.usdVnd)}동 · ${fmt(r.usdKrw)}원</b><div class="sub">기준일 ${esc(r.date)} · ${esc(r.src)}</div></div><button class="btn small" id="fxr">${icon('refresh')} 새로</button><button class="btn small" id="fxe">수정</button></div>
    <h2>지폐 알아보기</h2>
    <p class="sub">0의 개수와 색으로 구별해요. 실제 지폐 그림이 아니라 색을 단순하게 나타낸 거예요.</p>
    <div class="bills">${TRIP.bills.map((b) => `<div class="bill"><span class="sw" style="background:${b.color}"><b class="tnum">${fmt(b.v)}</b></span><span class="grow"><b>${b.name}동</b> <span class="sub">${b.tone} · 약 ${fmt(Math.round(b.v / r.vndKrw / 100) * 100)}원</span>${b.warn ? `<span class="warnline">${icon('alert')} ${b.warn}</span>` : ''}</span></div>`).join('')}</div>
    <div class="note warn"><strong>2만 동(파랑)과 50만 동(청록)이 제일 헷갈려요.</strong> 낼 때마다 0의 개수를 세요. 50만 동은 약 ${fmt(Math.round(500000 / r.vndKrw / 1000) * 1000)}원이에요.</div>`;
  draw();
  onClick(v, 'fx', (e) => {
    const n = e.target.closest('[data-n]'); const c = e.target.closest('[data-chip]');
    if (c) { k = c.dataset.chip; draw(); return; }
    if (!n) return;
    const x = n.dataset.n;
    if (x === 'del') k = k.slice(0, -1); else if (x === 'clear') k = ''; else if (k.length < 7) k = (k + x).replace(/^0+/, '');
    draw();
  });
  v.querySelector('#fxr').onclick = async () => { try { await refreshRate(); toast('환율을 새로 받았어요'); fx(v); } catch { toast('인터넷이 안 돼요. 저장된 환율을 써요'); } };
  v.querySelector('#fxe').onclick = () => {
    const s = sheet(`<h1>환율 고치기</h1><p class="lead">환전소 전광판을 보고 고쳐도 돼요.</p><form id="rf" class="stack"><label class="field"><span>1달러 = 동</span><input name="vnd" inputmode="numeric" value="${r.usdVnd}"></label><label class="field"><span>1달러 = 원</span><input name="krw" inputmode="decimal" value="${r.usdKrw}"></label><button class="btn primary block">저장</button></form>`);
    s.el.querySelector('#rf').onsubmit = (e) => { e.preventDefault(); const f = e.target; store.set('rate', { usdVnd: Number(f.vnd.value), usdKrw: Number(f.krw.value), date: new Date().toISOString().slice(0, 10), src: '직접 입력' }); s.close(); fx(v); };
  };
}

// ---------- 회화 ----------
function talk(v) {
  v.innerHTML = `<h1>보여 주기 회화</h1><p class="lead">누르면 베트남어가 화면 가득 나와요. 그대로 보여 주세요. 인터넷 없이 돼요.</p>
    <div class="askchips catjump">${TRIP.phrases.map((c) => `<a class="askchip" href="#ph-${c.key}" data-jump="${c.key}">${esc(c.cat)}</a>`).join('')}</div>
    ${TRIP.phrases.map((c) => `<h2 id="ph-${c.key}">${esc(c.cat)}</h2><div class="card" style="padding:0;overflow:hidden">${c.items.map(phraseRow).join('')}</div>`).join('')}
    ${aiReady() ? `<a class="askbig" href="#/tools/ask/say"><span class="ic">${icon('mic')}</span><span class="grow"><b>찾는 말이 없나요? 직접 말하기</b><span>한국어로 말하면 베트남어로 보여 줘요</span></span>${icon('right')}</a>` : ''}
    <h2>직접 번역하기</h2>
    <form id="pp" class="stack"><label class="field"><span>한국어로 쓰기</span><input name="q" placeholder="예: 이 근처에 약국 있어요?"></label><button class="btn block">${icon('ext')} 파파고에서 베트남어로</button></form>
    <p class="sub">인터넷이 필요해요.</p>`;
  wireTools(v);
  v.querySelectorAll('[data-jump]').forEach((a) => a.onclick = (e) => { e.preventDefault(); v.querySelector('#ph-' + a.dataset.jump).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  v.querySelector('#pp').onsubmit = (e) => { e.preventDefault(); const q = e.target.q.value.trim(); window.open(`https://papago.naver.com/?sk=ko&tk=vi&st=${encodeURIComponent(q)}`, '_blank', 'noopener'); };
}

// ---------- 메모지 ----------
function memoView(v) {
  v.innerHTML = `<h1>여행 메모지</h1><p class="lead">이 폰에만 저장돼요. 집합 시간과 만날 곳은 가족 카톡으로 공유할 수 있어요.</p>
    <div class="memolist">${Object.keys(MEMO).map(memoCard).join('')}</div>`;
  wireTools(v, () => memoView(v));
}

// ---------- 서류함 ----------
const DOCCAT = [['qr', '입국 QR', '입국심사대에서 여권과 함께 보여 줘요'], ['passport', '여권 사본', '여권을 잃어버렸을 때 영사관에서 필요해요'], ['ticket', 'e-ticket · 탑승권', '카운터와 탑승구에서'], ['confirm', '확정서', '호텔 이름·주소, 보험 연락처'], ['receipt', '영수증', '쇼핑 환불·보험 청구에']];
async function docs(v) {
  const files = await allFiles().catch(() => []);
  v.innerHTML = `<h1>내 서류함</h1>
    <div class="note calm">${icon('lock')} 여기 넣은 사진은 <b>이 폰에만</b> 저장돼요. 어디에도 올라가지 않아요.</div>
    <button class="btn primary block" id="bigqr" style="min-height:64px;font-size:1.1rem">${icon('ticket')} 입국 QR 크게 보기</button>
    <section class="card" id="etk"><div class="row"><div class="grow"><h3>가족 e-ticket</h3><div class="sub">트리니티항공 예매 확인증 · 사람별 1장 · 미리 넣어 둔 것</div></div></div><p class="sub" style="margin:10px 0 0">여는 중…</p></section>
    ${DOCCAT.map(([k, t, s]) => {
      const fs = files.filter((f) => f.cat === k);
      return `<section class="card"><div class="row"><div class="grow"><h3>${t}</h3><div class="sub">${s}</div></div><label class="btn small">${icon('camera')} 넣기<input type="file" accept="image/*" multiple hidden data-cat="${k}"></label></div>
        ${fs.length ? `<div class="docgrid">${fs.map((f) => `<figure class="doc"><button data-view="${f.id}"><img alt="${esc(f.name)}" data-blob="${f.id}"></button><figcaption><span>${esc(f.name)}</span><button class="linkish" data-del="${f.id}">지우기</button></figcaption></figure>`).join('')}</div>` : `<p class="sub" style="margin:10px 0 0">아직 비어 있어요. 사진첩에서 캡처를 골라 넣으세요.</p>`}</section>`;
    }).join('')}`;
  const byId = Object.fromEntries(files.map((f) => [f.id, f]));
  v.querySelectorAll('[data-blob]').forEach((img) => { img.src = URL.createObjectURL(byId[img.dataset.blob].blob); });
  v.querySelector('#bigqr').onclick = () => showQR();
  etickets().then((et) => {
    const box = v.querySelector('#etk'); if (!box) return;
    if (!et) { box.querySelector('p').textContent = '잠금을 풀면 보여요.'; return; }
    box.querySelector('p').outerHTML = `<div class="docgrid">${et.map((p, i) => `<figure class="doc"><button data-et="${i}"><img alt="${esc(p.name)}" src="${p.url}"></button><figcaption><span>${esc(p.label)}</span></figcaption></figure>`).join('')}</div>`;
    box.querySelectorAll('[data-et]').forEach((b) => b.onclick = () => { const p = et[Number(b.dataset.et)]; showFull(`<b>${esc(p.name)}</b><div class="qrwrap"><img src="${p.url}" alt="${esc(p.name)}"></div>`, { cls: 'qrshow etshow' }); });
  }).catch(() => { const box = v.querySelector('#etk p'); if (box) box.textContent = '지금은 열 수 없어요. 인터넷이 될 때 한 번 열어 두세요.'; });
  v.querySelectorAll('input[type=file]').forEach((inp) => inp.onchange = async (e) => {
    const cat = inp.dataset.cat; const fam = TRIP.roles;
    let i = files.filter((f) => f.cat === cat).length;
    for (const file of e.target.files) {
      const name = cat === 'qr' ? `${fam[i] || '가족'} QR` : `${DOCCAT.find((d) => d[0] === cat)[1]} ${i + 1}`;
      await putFile({ id: `${cat}-${Date.now()}-${i}`, cat, name, blob: await shrink(file, cat === 'qr'), at: Date.now() });
      i++;
    }
    toast('넣었어요'); docs(v);
  });
  onClick(v, 'docs', async (e) => {
    const d = e.target.closest('[data-del]');
    if (d) { if (confirm('이 사진을 지울까요?')) { await delFile(d.dataset.del); docs(v); } return; }
    const w = e.target.closest('[data-view]');
    if (w) {
      const f = byId[w.dataset.view];
      showFull(`<b>${esc(f.name)}</b><div class="qrwrap"><img src="${URL.createObjectURL(f.blob)}" alt="${esc(f.name)}"></div>`, { cls: 'qrshow' });
    }
  });
}

// ---------- 오늘 뭐 입지 ----------
function wear(v) {
  const d = dayIndex();
  const cur = d >= 1 && d <= 5 ? d : 1;
  v.innerHTML = `<h1>오늘 뭐 입지</h1><p class="lead">날씨, 사찰 복장, 그날 활동을 합쳤어요.</p>
    ${TRIP.wear.map((w) => `<section class="card wearcard city-${w.city} ${w.n === cur ? 'today' : ''}" id="w${w.n}">
      <div class="row"><span class="latin grow" style="color:var(--city-ink)">DAY ${w.n}${w.n === cur && d >= 1 && d <= 5 ? ' · 오늘' : ''}</span></div>
      <h3>${esc(w.title)}</h3>
      <p style="margin:6px 0 8px"><b>${esc(w.wear)}</b></p>
      <div class="chips" style="margin:0">${w.bag.map((b) => `<span class="chip">${esc(b)}</span>`).join('')}</div>
      ${w.n === 2 || w.n === 3 ? `<div class="wxmini" data-wx="${w.n === 2 ? 'nt' : 'dl'}" data-date="${w.n === 2 ? '2026-12-14' : '2026-12-15'}"></div>` : ''}
    </section>`).join('')}`;
  v.querySelectorAll('[data-wx]').forEach((el) => wxCard(el.dataset.wx, el, el.dataset.date));
  const t = v.querySelector(`#w${cur}`); if (t && cur > 1) setTimeout(() => t.scrollIntoView({ block: 'start', behavior: 'smooth' }), 50);
}

// ---------- 쓴 돈 ----------
function spend(v) {
  const list = store.get('spend', []);
  const r = rates();
  const day = dayIndex();
  const byDay = {};
  list.forEach((x) => { byDay[x.d] = (byDay[x.d] || 0) + x.vnd; });
  const total = list.reduce((a, x) => a + x.vnd, 0);
  v.innerHTML = `<h1>쓴 돈 적기</h1><p class="lead">동으로 적으면 원으로 바꿔 보여 줘요. 이 폰에만 저장돼요.</p>
    <form id="sf" class="card stack">
      <label class="field"><span>얼마(천 동)</span><input name="k" inputmode="numeric" placeholder="예: 150 → 150,000동" required></label>
      <label class="field"><span>무엇</span><input name="memo" placeholder="예: 반미, 커피"></label>
      <button class="btn primary block">${icon('check')} 적기</button>
    </form>
    <div class="card"><div class="row"><div class="grow"><span class="sub">합계</span><div class="h1 tnum">${fmt(total)}₫</div></div><b class="tnum">약 ${fmt(Math.round(total / r.vndKrw / 100) * 100)}원</b></div></div>
    ${Object.keys(byDay).sort().map((dd) => `<h2>DAY ${dd} <span class="sub tnum">${fmt(byDay[dd])}₫ · 약 ${fmt(Math.round(byDay[dd] / r.vndKrw / 100) * 100)}원</span></h2>
      <div class="card" style="padding:4px 18px">${list.map((x, i) => [x, i]).filter(([x]) => String(x.d) === dd).map(([x, i]) => `<div class="row spendrow"><span class="grow">${esc(x.memo || '–')}</span><b class="tnum">${fmt(x.vnd)}₫</b><button class="linkish" data-sdel="${i}" aria-label="지우기">${icon('x')}</button></div>`).join('')}</div>`).join('') || '<p class="sub">아직 적은 게 없어요.</p>'}`;
  v.querySelector('#sf').onsubmit = (e) => {
    e.preventDefault(); const f = e.target; const k = Number(String(f.k.value).replace(/[^\d.]/g, '')); if (!k) return;
    list.push({ vnd: Math.round(k * 1000), memo: f.memo.value.trim(), d: day >= 1 && day <= 5 ? day : 0, at: Date.now() });
    store.set('spend', list); spend(v);
  };
  v.querySelectorAll('[data-sdel]').forEach((b) => b.onclick = () => { list.splice(Number(b.dataset.sdel), 1); store.set('spend', list); spend(v); });
}

// ---------- 도장판 ----------
function stamps(v) {
  const st = store.get('stamps', {});
  const ms = store.get('mission', {});
  const places = TRIP.days.flatMap((d) => d.stops.map((id) => [id, TRIP.places[id], d])).filter(([, p]) => p && (p.kind === '관광' || p.kind === '체험'));
  v.innerHTML = `<h1>도장판</h1><p class="lead">"지금" 화면에서 다음으로 넘기면 도장이 찍혀요. 여기서 직접 눌러도 돼요.</p>
    <div class="stampgrid">${places.map(([id, p, d]) => `<button class="stampcell city-${p.city || d.city} ${st[id] ? 'on' : ''}" data-st="${id}"><span class="ring"><span class="latin">DAY ${d.n}</span></span><b>${esc(p.name)}</b></button>`).join('')}</div>
    <h2>가족 포토 미션</h2><p class="sub">사진을 찍으면 눌러 도장을 찍어요. 한 줄이 되면 빙고!</p>
    <div class="bingo">${TRIP.mission.map((m) => `<button class="${ms[m.id] ? 'on' : ''}" data-ms="${m.id}">${esc(m.t)}<small>${esc(m.s)}</small>${ms[m.id] ? '<span class="st">DONE</span>' : ''}</button>`).join('')}</div>
    <p class="sub" id="bingoLine" style="margin-top:8px"></p>`;
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const nb = lines.filter((l) => l.every((i) => ms[TRIP.mission[i].id])).length;
  v.querySelector('#bingoLine').textContent = nb ? `빙고 ${nb}줄!` : '';
  v.querySelectorAll('[data-st]').forEach((b) => b.onclick = () => { const s = store.get('stamps', {}); if (s[b.dataset.st]) delete s[b.dataset.st]; else { s[b.dataset.st] = Date.now(); stampFx(document.body, '다녀옴'); } store.set('stamps', s); setTimeout(() => stamps(v), 200); });
  v.querySelectorAll('[data-ms]').forEach((b) => b.onclick = () => { const s = store.get('mission', {}); if (s[b.dataset.ms]) delete s[b.dataset.ms]; else { s[b.dataset.ms] = Date.now(); stampFx(document.body, '찰칵'); } store.set('mission', s); setTimeout(() => stamps(v), 200); });
}
