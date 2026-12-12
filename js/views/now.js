import { TRIP } from '../../data/trip.js';
import { icon } from '../icons.js';
import * as store from '../store.js';
import { esc, pad } from '../ui.js';
import { now, dayIndex, clockKR, clockVN, left, dday, hhmm, testing } from '../time.js';
import { dayArt, routeMap } from '../art.js';
import { app, roleInfo, askRole } from '../app.js';
import { toolBtn, wireTools, memo, memoText, stampFx, checkProgress } from './common.js';
import { boardingPass } from './book.js';

const tzOf = (iso) => (iso.endsWith('+07:00') ? 'Asia/Ho_Chi_Minh' : 'Asia/Seoul');
// ---------- 순간 엔진 ----------
export function momentIndex(day, t = now()) {
  const list = TRIP.moments[day] || [];
  let auto = 0;
  list.forEach((m, i) => { if (m.at && new Date(m.at) <= t) auto = i; });
  const prog = store.get('prog', {});
  const mi = list.findIndex((m) => m.id === prog[day]);
  return { idx: Math.min(Math.max(auto, mi), list.length - 1), auto, list };
}
function setProg(day, id) { const p = store.get('prog', {}); p[day] = id; store.set('prog', p); }

// ---------- 날씨 ----------
const WX_TTL = 3 * 3600 * 1000;
export async function weather(key) {
  const c = TRIP.cities[key];
  const cache = store.get('wx', {});
  if (cache[key] && Date.now() - cache[key].at < WX_TTL) return cache[key];
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&current=temperature_2m&timezone=auto&forecast_days=7`;
    const r = await fetch(u, { cache: 'no-store' });
    const j = await r.json();
    const rec = { at: Date.now(), cur: j.current?.temperature_2m, days: j.daily.time.map((d, i) => ({ d, hi: j.daily.temperature_2m_max[i], lo: j.daily.temperature_2m_min[i], p: j.daily.precipitation_probability_max[i] })) };
    cache[key] = rec; store.set('wx', cache);
    return rec;
  } catch { return cache[key] || null; }
}
export function wxCard(key, el, dateISO) {
  const c = TRIP.cities[key];
  el.innerHTML = `<span class="latin muted">${esc(c.vi)}</span><h3>${esc(c.name)}</h3><b class="t">${c.normal.hi}° <span class="muted" style="font-size:1rem">/ ${c.normal.lo}°</span></b><span class="sub">12월 평년값 · ${esc(c.normal.rain)}</span>`;
  weather(key).then((w) => {
    if (!w) return;
    const d = (dateISO && w.days.find((x) => x.d === dateISO)) || w.days[0];
    el.innerHTML = `<span class="latin muted">${esc(c.vi)}</span><h3>${esc(c.name)}</h3><b class="t">${Math.round(d.hi)}° <span class="muted" style="font-size:1rem">/ ${Math.round(d.lo)}°</span></b><span class="sub">${d.d.slice(5).replace('-', '.')} 예보 · 비 올 확률 ${d.p ?? '–'}%${w.cur != null ? ` · 지금 ${Math.round(w.cur)}°` : ''}</span>`;
  });
}

// ---------- 화면 ----------
export function renderNow(v) {
  const t = now();
  const day = dayIndex(t);
  const { idx, auto, list } = momentIndex(day, t);
  const m = list[idx];
  const next = list[idx + 1];
  const dInfo = TRIP.days.find((d) => d.n === day);
  const city = m.city || dInfo?.city || (day === 0 ? 'pine' : 'move');
  const r = roleInfo();
  const cityName = { sea: '나트랑', pine: '달랏', move: '이동' }[dInfo?.city] || '';

  // 머리
  let head = '';
  if (day === 0) {
    const dd = dday(t);
    head = `<div class="dayhead-art city-pine">${dayArt(0, '여권과 탑승권')}<div class="over"><span class="latin">출발 전</span><div class="dday"><span class="display tnum">D-${dd}</span><span class="muted">12.13 (일) 20:30 출발</span></div></div></div>`;
  } else if (day === 6) {
    head = `<div class="dayhead-art city-move">${dayArt(5, '일출과 활주로')}<div class="over"><span class="latin">다녀왔어요</span><h1>우리 여행 도장판</h1></div></div>`;
  } else {
    head = `<div class="dayhead-art city-${dInfo.city}">${dayArt(day, dInfo.title)}<div class="over"><span class="latin">DAY ${day} · ${esc(dInfo.date)} ${esc(dInfo.wd)}</span><h1>${esc(dInfo.title)}</h1></div></div>
      <div class="clocks"><div class="card tight"><span class="sub">한국</span><b>${clockKR(t)}</b></div><div class="card tight"><span class="sub">베트남 (−2시간)</span><b>${clockVN(t)}</b></div></div>`;
  }

  const hello = r.role ? helloLine(r, day) : '';
  const meet = meetBand(t, day);
  const tools = (m.tools || []).slice(0, 4);
  const personal = (r.parent && m.parent) ? m.parent : (r.kid && m.kid) ? m.kid : null;
  const memoInline = (m.tools || []).filter((x) => x.startsWith('memo:')).map((x) => x.slice(5)).filter((k) => memoText(k)).map((k) => `<div class="memo-inline">${icon('clipboard')} ${esc(memoText(k))}</div>`).join('');
  let timeLine = '';
  if (m.opens && new Date(m.opens) > t) timeLine = `<div class="left">${hhmm(m.opens, 'Asia/Seoul')}에 열려요 · ${left(new Date(m.opens) - t)}</div>`;
  else if (!m.flight && next?.at && new Date(next.at) > t) timeLine = `<div class="left">다음 순간까지 ${left(new Date(next.at) - t)}</div>`;

  const card = `
    <section class="nowcard city-${city}" aria-live="polite">
      <div class="row"><span class="latin grow">지금 · ${idx + 1} / ${list.length}${m.at ? ` · ${hhmm(m.at, tzOf(m.at))}` : ''}</span></div>
      <h2>${esc(m.title)}</h2>
      <p class="line">${esc(m.line)}</p>
      ${personal ? `<p class="personal">${esc(personalPrefix(r))}${esc(personal)}</p>` : ''}
      ${m.flight ? flightLine(TRIP.flights.find((f) => f.id === m.flight), t) : ''}
      ${m.hotel ? hotelInline(m.hotel) : ''}
      ${memoInline}
      ${timeLine}
      ${tools[0] ? `<div class="primary-tool">${toolBtn(tools[0], 'incard')}</div>` : ''}
      <div class="prog" aria-hidden="true">${list.map((_, i) => `<i class="${i < idx ? 'done' : i === idx ? 'cur' : ''}"></i>`).join('')}</div>
      <div class="btns">
        ${idx < list.length - 1 ? `<button class="btn" id="nextBtn">${icon('check')} ${day === 0 ? '했어요 · 다음' : '다음으로'}</button>` : ''}
        ${idx > auto && idx > 0 ? `<button class="btn ghost" id="prevBtn">${icon('left')} 이전</button>` : ''}
      </div>
    </section>`;

  const toolRow = tools.length > 1 ? `<div class="toolrow">${tools.slice(1).map((x) => toolBtn(x)).join('')}</div>` : '';
  const tips = m.tips?.length ? `<details class="acc"><summary>${icon('info')} 알아 두면 좋은 것 ${m.tips.length}가지 ${icon('down', 'chev')}</summary><div class="in"><ul class="dots">${m.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></details>` : '';
  const nextCard = next ? `<button class="nextcard" id="peek"><span class="latin muted">다음</span><span class="grow"><b>${esc(next.title)}</b>${next.at ? `<span class="sub">${hhmm(next.at, tzOf(next.at))} · ${left(new Date(next.at) - t)}</span>` : `<span class="sub">${esc(next.line.slice(0, 40))}…</span>`}</span>${icon('right')}</button>` : '';
  const past = idx > 0 ? `<details class="acc"><summary>지난 순간 ${idx}개 ${icon('down', 'chev')}</summary><div class="in"><ol>${list.slice(0, idx).map((x) => `<li class="muted">${esc(x.title)}</li>`).join('')}</ol></div></details>` : '';

  let extra = '';
  if (day === 0) extra = preTrip();
  else if (day === 6) extra = afterTrip();
  else extra = today(dInfo);

  v.innerHTML = `${testing ? `<div class="note sea">시험 모드 · ${esc(new URLSearchParams(location.search).get('now'))}</div>` : ''}
    ${head}${hello}${meet}${card}${toolRow}${tips}${nextCard}${past}${extra}`;

  wireTools(v, () => renderNow(v));
  const nb = v.querySelector('#nextBtn');
  if (nb) nb.onclick = () => {
    stampFx(document.body, day === 0 ? '했어요' : '다녀옴');
    if (m.place) { const s = store.get('stamps', {}); s[m.place] = Date.now(); store.set('stamps', s); }
    setProg(day, list[idx + 1].id);
    setTimeout(() => { renderNow(v); window.scrollTo({ top: 0, behavior: 'smooth' }); }, 380);
  };
  const pb = v.querySelector('#prevBtn');
  if (pb) pb.onclick = () => { setProg(day, list[idx - 1].id); renderNow(v); };
  const pk = v.querySelector('#peek');
  if (pk) pk.onclick = () => { const s = document.createElement('div'); pk.insertAdjacentHTML('afterend', `<div class="card fade peekbody"><p>${esc(next.line)}</p>${(next.tools || []).length ? `<div class="toolrow">${next.tools.slice(0, 4).map((x) => toolBtn(x)).join('')}</div>` : ''}</div>`); pk.remove(); };
  const rr = v.querySelector('#roleBtn'); if (rr) rr.onclick = () => askRole(true);
  v.querySelectorAll('[data-wx]').forEach((el) => wxCard(el.dataset.wx, el, el.dataset.date));

  // 1분마다 시계와 자동 순간 갱신
  clearInterval(renderNow.timer);
  renderNow.timer = setInterval(() => { if (location.hash.replace(/^#\/?/, '') === '' && !document.querySelector('.sheet,.show')) renderNow(v); }, 60000);
}

// 비행 진행선: 공항 코드 두 개와 한 줄의 선, 남은 시간만
function flightLine(f, t) {
  const dep = new Date(f.dep), arr = new Date(f.arr);
  const p = Math.max(0, Math.min(1, (t - dep) / (arr - dep)));
  const state = t < dep ? `출발까지 ${left(dep - t)}` : t < arr ? `도착까지 ${left(arr - t)}` : '도착했어요';
  return `<div class="fline" role="img" aria-label="${f.no} ${f.from.code}에서 ${f.to.code}, ${state}">
    <div class="fl-codes"><b>${f.from.code}</b><span class="fl-track"><i style="width:${p * 100}%"></i><span class="fl-plane" style="left:${p * 100}%">${icon('plane')}</span></span><b>${f.to.code}</b></div>
    <div class="fl-meta"><span>${f.from.time} ${esc(f.from.tz.replace(' 시각', ''))}</span><span class="fl-state">${state}</span><span>${f.to.time} ${esc(f.to.tz.replace(' 시각', ''))}</span></div>
  </div>`;
}
// 숙소 카드: 이름·방 번호·와이파이를 때맞춰
function hotelInline(k) {
  const h = app.priv?.hotels?.[k] || {};
  const room = memo('room')[k === 'dalat' ? 'dl' : 'nt'];
  const w = memo('wifi');
  return `<div class="hotelin"><b>${esc(h.name || (k === 'dalat' ? '달랏 호텔' : '나트랑 호텔'))}</b>
    <div class="hi-row"><span>방</span><b class="tnum">${room ? esc(room) : '–'}</b><span>와이파이</span><b>${w.name ? esc(w.name) + (w.pw ? ` / ${esc(w.pw)}` : '') : '–'}</b></div></div>`;
}
function personalPrefix(r) { return r.role === '엄마' ? '엄마, ' : r.role === '아빠' ? '아빠, ' : ''; }
function helloLine(r, day) {
  const who = r.label;
  const msg = day === 0 ? '내일 떠나요. 오늘 밤 할 일만 끝내면 돼요.' : day === 6 ? '다녀오셨어요. 수고 많았어요.' : '오늘도 천천히, 같이 다녀요.';
  return `<p class="hello"><button class="linkish" id="roleBtn">${esc(who)}</button>${r.parent ? '' : ''}, ${esc(msg)}</p>`;
}

function meetBand(t, day) {
  const mm = memo('meet');
  if (!mm.time) {
    if ((day >= 2 && day <= 4) || (day === 1 && t >= new Date('2026-12-13T23:50:00+07:00'))) return `<button class="meetband empty" data-memo="meet">${icon('clock')}<span class="grow"><b>집합 시간 적기</b><span class="sub">가이드가 말하면 바로 적어 두세요</span></span>${icon('right')}</button>`;
    return '';
  }
  const tz = day === 0 || (day === 1 && t < new Date('2026-12-13T20:30:00+09:00')) || day >= 5 ? 'Asia/Seoul' : 'Asia/Ho_Chi_Minh';
  const off = tz === 'Asia/Seoul' ? '+09:00' : '+07:00';
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(t);
  let at = new Date(`${today}T${mm.time}:00${off}`);
  const diff = at - t;
  const late = diff < -60 * 60000;
  return `<button class="meetband ${late ? 'past' : diff < 15 * 60000 ? 'soon' : ''}" data-memo="meet">${icon('clock')}<span class="grow"><b class="tnum">집합 ${esc(mm.time)}${mm.place ? ` · ${esc(mm.place)}` : ''}</b><span class="sub">${late ? '지난 시각이에요 · 눌러서 새로 적기' : diff <= 0 ? '지금 모일 시간이에요' : left(diff)}</span></span>${icon('right')}</button>`;
}

function preTrip() {
  const todoDone = TRIP.todo.filter((x) => store.isOn(x.id)).length;
  const packAll = TRIP.pack.filter((g) => !g.ban).flatMap((g) => g.items);
  const packDone = packAll.filter(([id]) => store.isOn(id)).length;
  const left4 = TRIP.todo.filter((x) => !store.isOn(x.id)).slice(0, 4);
  return `
    <h2>오늘 밤 할 일</h2>
    <div class="checks">
      <div class="bar" style="margin-top:14px"><i style="width:${(todoDone / TRIP.todo.length) * 100}%"></i></div>
      ${left4.length ? left4.map((x) => `<a class="check" href="#/book/prep" style="text-decoration:none;color:inherit"><span class="box"></span><span class="ct"><b>${esc(x.t)}</b><span class="sub">${esc(x.sub)}</span></span></a>`).join('') : `<div class="check on"><span class="box">${icon('check')}</span><span class="ct"><b>다 했어요!</b></span></div>`}
    </div>
    <div class="grid2">
      <a class="card tight linkcard" href="#/book/prep">${icon('clipboard')}<b>출발 전 할 일</b><span class="sub tnum">${todoDone} / ${TRIP.todo.length}</span></a>
      <a class="card tight linkcard" href="#/book/prep/pack">${icon('luggage')}<b>짐 싸기</b><span class="sub tnum">${packDone} / ${packAll.length}</span></a>
    </div>
    <h2>탑승권</h2>
    ${boardingPass(TRIP.flights[0])}
    <h2>두 도시 날씨</h2>
    <div class="wx"><div class="card city-sea" data-wx="nt" data-date="2026-12-14"></div><div class="card city-pine" data-wx="dl" data-date="2026-12-15"></div></div>`;
}

function today(d) {
  const stayKey = d.stay;
  const st = TRIP.stays[stayKey];
  const ph = app.priv?.hotels?.[st?.key];
  const room = stayKey === 'nt' ? memo('room').nt : stayKey === 'dl' ? memo('room').dl : null;
  const wxKey = d.city === 'pine' ? 'dl' : 'nt';
  const dateISO = { 1: '2026-12-13', 2: '2026-12-14', 3: '2026-12-15', 4: '2026-12-16', 5: '2026-12-17' }[d.n];
  return `
    <h2>오늘</h2>
    <div class="card">
      <div class="meals" style="margin-top:0">${['아침', '점심', '저녁'].map((k, i) => `<div><span class="k">${k}</span><span class="v">${esc(d.meals[i])}</span></div>`).join('')}</div>
      <hr class="divider">
      <div class="row top">${icon('bed')}<div class="grow"><b>${esc(ph?.name || st?.name || '')}</b>${room ? ` <span class="chip pine tnum">${esc(room)}</span>` : ''}<div class="sub">${ph?.name ? esc(ph.address || '') : esc(st?.cand || '')}${!ph?.name && st?.key ? ' · 확정서를 받으면 채워져요' : ''}</div></div></div>
    </div>
    ${d.n <= 4 ? `<div class="wx"><div class="card city-${d.city === 'pine' ? 'pine' : 'sea'}" data-wx="${wxKey}" data-date="${dateISO}"></div><a class="card linkcard" href="#/tools/wear">${icon('shirt')}<b>오늘 뭐 입지</b><span class="sub">${esc(TRIP.wear[d.n - 1].title)}</span></a></div>` : ''}
    <div class="btns"><a class="btn" href="#/days/${d.n}">${icon('calendar')} 오늘 일정 전체</a></div>`;
}

function afterTrip() {
  const st = store.get('stamps', {});
  const ms = store.get('mission', {});
  const n = Object.keys(st).length, mm = TRIP.mission.filter((x) => ms[x.id]).length;
  return `
    <div class="grid2"><a class="card linkcard" href="#/tools/stamps">${icon('grid')}<b>도장 ${n}개</b><span class="sub">다녀온 곳</span></a><a class="card linkcard" href="#/tools/stamps">${icon('camera')}<b>미션 ${mm} / 9</b><span class="sub">가족 포토 미션</span></a></div>
    <h2>우리가 지나온 길</h2>${routeMap(0)}
    <div class="note calm" style="margin-top:12px"><b>보험 청구</b> — 여행 중 병원에 갔거나 도난을 당했다면 영수증·진단서·경찰 확인서를 모아 보험사에 청구해요. 청구권은 3년이 지나면 소멸돼요.</div>`;
}
