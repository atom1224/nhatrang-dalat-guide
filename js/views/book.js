import { TRIP } from '../../data/trip.js';
import { SAFETY } from '../../data/safety.js';
import { icon } from '../icons.js';
import * as store from '../store.js';
import { esc, pending, telHref, toast, fmt, onClick } from '../ui.js';
import { twoWeather } from '../art.js';
import { app, askRole, roleInfo } from '../app.js';
import { wireTools, loadCredits } from './common.js';
import { rates } from './tools.js';
import { FOOD_PHOTOS } from '../../data/food.js';

// 우리 좌석(봉인 정보). 가는 편만 웹체크인으로 정해졌어요.
export function seatsHtml(f) {
  const tk = app.priv?.tickets || [];
  if (f.id !== 'out') return `<div class="seats"><span class="sub">좌석</span><b>나트랑 공항 카운터에서 정해져요</b></div>`;
  if (!tk.length) return '';
  const me = roleInfo().role;
  return `<div class="seats"><span class="sub">우리 좌석</span><div class="seatrow">${tk.map((x) => `<span class="seat ${x.role === me ? 'me' : ''}"><b class="tnum">${esc(x.out)}</b><small>${esc(x.label)}</small></span>`).join('')}</div></div>`;
}
export function boardingPass(f) {
  return `<article class="pass" aria-label="${f.no} 탑승권">
    <div class="band"></div>
    <div class="top">
      <div class="row"><span class="latin grow">${f.no} · ${esc(f.date)}</span><span class="latin muted">${f.id === 'out' ? '가는 편' : '오는 편'}</span></div>
      <div class="route"><div><div class="code">${f.from.code}</div><div class="city">${esc(f.from.city)}</div></div><div class="plane">${icon('plane')}</div><div class="to"><div class="code">${f.to.code}</div><div class="city">${esc(f.to.city)}</div></div></div>
      <div class="route" style="margin-top:4px"><div><div class="time">${f.from.time}</div><div class="tz">${esc(f.from.tz)}</div></div><div></div><div class="to"><div class="time">${f.to.time}</div><div class="tz">${esc(f.to.tz)}</div></div></div>
    </div>
    <div class="tear"></div>
    ${seatsHtml(f)}
    <div class="bottom"><div><span class="sub">비행</span><b>${esc(f.dur)}</b></div><div><span class="sub">수하물</span><b>${esc(f.bag)}</b></div><div><span class="sub">체크인</span><b style="font-size:.8rem;line-height:1.35">${esc(f.note)}</b></div></div>
  </article>`;
}

const PAGES = [
  ['prep', '준비', '할 일 · 짐 싸기', 'clipboard'],
  ['flight', '항공 · 공항', '탑승권 · 수하물 · 주차', 'plane'],
  ['weather', '날씨와 옷', '두 개의 날씨', 'cloud'],
  ['food', '음식', '포함 식사 · 먹는 법', 'food'],
  ['shop', '쇼핑과 반입 규정', '쇼핑센터 · 면세 한도', 'bag'],
  ['money', '돈과 팁', '지갑 계획 · 팁', 'wallet'],
  ['know', '알아두기', '통신 · 전기 · 물 · 길', 'info'],
  ['history', '3분 역사', '참파 → 예르생 → 마지막 황제', 'landmark'],
  ['info', '우리 여행 정보', '가족 · 호텔 · 가이드', 'users'],
  ['install', '홈 화면에 추가', '인터넷 없이 열기', 'download'],
  ['credits', '사진 · 출처', '크레딧', 'camera'],
  ['card', '연락처 카드 (선택)', '필요하면 인쇄해서 지니고 다녀요', 'ticket'],
];

export function renderBook(v, sub, sub2) {
  const page = { prep, flight, weather, food, shop, money, know, info, card, install, credits, history }[sub];
  if (page) { v.innerHTML = `<a class="back" href="#/book">${icon('left')} 가이드북</a><div id="pg"></div>`; page(v.querySelector('#pg'), sub2); wireTools(v); return; }
  v.innerHTML = `<h1>가이드북</h1><p class="lead">읽을거리예요. 여행 중에 필요한 건 "지금"과 "도구"에 먼저 나와요.</p>
    <div class="menu">${PAGES.map(([k, t, s, ic]) => `<a href="#/book/${k}"><span class="ic">${icon(ic)}</span><span class="grow"><b>${t}</b><span class="sub">${s}</span></span>${icon('right')}</a>`).join('')}</div>`;
}

function checkRow(id, t, sub, extra = '', ban = false) {
  return `<div class="check ${store.isOn(id) ? 'on' : ''} ${ban ? 'ban' : ''}"><button class="check-tap" data-c="${id}"><span class="box">${ban ? icon('x') : icon('check')}</span><span class="ct"><b>${esc(t)}</b>${sub ? `<span class="sub">${esc(sub)}</span>` : ''}</span></button>${extra}</div>`;
}
function wireChecks(el, redraw) {
  onClick(el, 'checks', (e) => { const b = e.target.closest('[data-c]'); if (b) { store.toggle(b.dataset.c); redraw(); } });
}

function prep(v, seg = 'todo') {
  const draw = () => {
    const todo = [...TRIP.todo];
    const done = todo.filter((x) => store.isOn(x.id)).length;
    v.innerHTML = `<h1>준비</h1>
      <nav class="seg"><a href="#/book/prep" ${seg !== 'pack' ? 'aria-current="page"' : ''}>할 일</a><a href="#/book/prep/pack" ${seg === 'pack' ? 'aria-current="page"' : ''}>짐 싸기</a></nav>
      ${seg !== 'pack' ? `<div class="checks"><div class="head"><h3>출발 전 할 일</h3><span class="sub tnum">${done} / ${todo.length}</span></div><div class="bar"><i style="width:${done / todo.length * 100}%"></i></div>
        ${todo.map((x) => checkRow(x.id, x.t, x.sub, x.link ? `<a class="btn small" href="${x.link}" target="_blank" rel="noopener">${esc(x.linkT)}</a>` : x.go ? `<a class="btn small" href="${x.go}">${esc(x.goT)}</a>` : '')).join('')}</div>
        <div class="note">여행사 안내: 환전은 달러로. 동이 필요하면 가이드가 소액 환전을 도와줘요.</div>`
      : TRIP.pack.map((g) => { const d = g.items.filter(([id]) => store.isOn(id)).length; return `<div class="checks"><div class="head"><h3 ${g.ban ? 'style="color:var(--chili-600)"' : ''}>${esc(g.g)}</h3>${g.ban ? '' : `<span class="sub tnum">${d} / ${g.items.length}</span>`}</div>${g.ban ? '' : `<div class="bar"><i style="width:${d / g.items.length * 100}%"></i></div>`}${g.items.map(([id, t]) => g.ban ? `<div class="check ban"><span class="box">${icon('x')}</span><span class="ct"><b>${esc(t)}</b></span></div>` : checkRow(id, t, '')).join('')}</div>`; }).join('')}`;
  };
  draw(); wireChecks(v, draw);
}

function flight(v) {
  const a = TRIP.airport;
  v.innerHTML = `<h1>항공 · 공항</h1>
    ${TRIP.flights.map(boardingPass).join('')}
    <h2>출발일 흐름 (12/13 일)</h2>
    <ol class="stepper">${[['15:30', '집 출발', '자가용'], ['17:30', '서이령칼국수', '저녁(기내식 없음)'], ['18:30', '청주공항 도착', '주차 · 위치 남기기'], [a.close, '카운터 수속 마감', a.counter], ['20:30', 'TW045 이륙', '한국 시각'], ['23:50', '깜란 도착', '베트남 시각']].map(([t, w, s]) => `<li><span class="t tnum">${t}</span><span class="b"></span><span class="what">${esc(w)}<span class="sub">${esc(s)}</span></span></li>`).join('')}</ol>
    <h2>나트랑 도착하면</h2>
    <div class="flow">${[['입국심사', '여권 + 입국 QR'], ['수하물', '짐 찾기'], ['세관', '그대로 통과'], ['피켓', '"참좋은여행"']].map(([t, s], i) => `<div class="fstep"><span class="fn tnum">${i + 1}</span><b>${t}</b><span class="sub">${s}</span></div>`).join('')}</div>
    <p class="sub">확정서: 베트남 공안 단속으로 한국인 가이드는 공항 미팅·샌딩 때 공항 안에 들어오지 못해요. 피켓은 공항 밖에 있고, 현지인 가이드가 들고 있을 수 있어요.</p>
    <h2>귀국일 흐름 (12/16 밤 → 12/17)</h2>
    <ol class="stepper">${[['저녁', '목식당 씨푸드', '마지막 일정 장소에서 한국인 가이드와 헤어져요'], ['밤', '깜란 공항', '가이드는 공항 안에 못 들어와요 · 카운터 수속은 우리끼리(웹체크인 불가)'], ['01:05', 'TW046 이륙', '베트남 시각 · 기내박'], ['08:20', '청주 도착', '한국 시각 · 입국 · 세관 · 주차 정산']].map(([t, w, s]) => `<li><span class="t tnum">${t}</span><span class="b"></span><span class="what">${esc(w)}<span class="sub">${esc(s)}</span></span></li>`).join('')}</ol>
    <h2>수하물</h2>
    <div class="grid2 bags"><div class="card"><div class="bagicon small">${icon('bag')}</div><b class="h1 tnum">10kg</b><div class="sub">기내 · 가방 1 + 개인 소지품 1 합산</div></div><div class="card"><div class="bagicon">${icon('luggage')}</div><b class="h1 tnum">15kg</b><div class="sub">위탁 · 1인 1개 · 합산 불가</div></div></div>
    <p class="sub">보조배터리·라이터는 기내로만. 액체는 100ml 이하 용기를 1L 지퍼백에.</p>
    <h2>청주공항 주차</h2>
    <div class="card" style="padding:4px 18px"><table class="t"><tr><th>주차장</th><th>요금</th><th style="text-align:right">예상</th></tr>${a.parking.map((p) => `<tr><td><b>${p.name}</b></td><td>${p.rule}</td><td class="num"><b>${p.est}</b></td></tr>`).join('')}</table></div>
    <p class="sub">${esc(a.parkingNote)}</p>
    ${SAFETY.parkingDisabled ? `<p class="sub">${esc(SAFETY.parkingDisabled)}</p>` : ''}
    <div class="note">${esc(a.parkingFull)}</div>
    <div class="btns"><a class="btn" href="${telHref(a.parkingPhone)}">${icon('phone')} 주차 문의 ${a.parkingPhone}</a><a class="btn" href="${TRIP.airline.checkin}" target="_blank" rel="noopener">${icon('ext')} 웹체크인</a></div>
    ${SAFETY.assist ? `<h2>교통약자 지원</h2><p>${esc(SAFETY.assist)}</p>` : ''}`;
}

function weather(v) {
  const n = TRIP.cities.nt.normal, d = TRIP.cities.dl.normal;
  v.innerHTML = `<h1>날씨와 옷</h1><p class="lead">같은 날, 두 개의 날씨예요. 바다의 나트랑은 여름, 고원의 달랏은 봄이에요.</p>
    ${twoWeather(n, d)}
    <div class="grid2" style="margin-top:12px">
      <div class="card city-sea"><span class="latin" style="color:var(--city-ink)">나트랑</span><p><b>여름 날씨, 아침저녁은 선선</b></p><p class="sub">12월은 우기 끝무렵이라 짧은 소나기가 잦아요. 작은 우산이나 우비. 반팔 + 사찰용 가리는 옷.</p></div>
      <div class="card city-pine"><span class="latin" style="color:var(--city-ink)">달랏</span><p><b>봄 날씨, 밤엔 쌀쌀</b></p><p class="sub">긴팔·긴바지에 바람막이나 가디건. 랑비앙 전망대는 시내보다 몇 도 더 춥고 바람이 세요.</p></div>
    </div>
    <h2>나트랑 ↔ 달랏 산길</h2>
    <p>칸레 고개(국도 27C)를 넘어 약 3시간 30분이에요. 커브가 많아 멀미하기 쉬워요. 여행사도 이동이 예정보다 더 걸릴 수 있다고 안내했어요. 우기에는 산사태로 길이 막히기도 해서, 길 상황에 따라 일정이 바뀔 수 있어요.</p>
    <ul class="dots"><li>멀미약은 타기 30분 전에.</li><li>겉옷은 손에 들고 타요.</li><li>휴게소 화장실용 휴지·잔돈.</li></ul>`;
}

function food(v) {
  v.innerHTML = `<h1>음식</h1>
    <a class="askbig" href="#/tools/food"><span class="ic">${icon('food')}</span><span class="grow"><b>음식 도감</b><span>사진 · 재료 · 먹는 법 · 이렇게 말해요</span></span>${icon('right')}</a>
    <div class="card" style="padding:4px 18px"><table class="t"><tr><th>날</th><th>아침</th><th>점심</th><th>저녁</th></tr>${TRIP.days.map((d) => `<tr><td class="tnum"><b>${d.n}</b></td>${d.meals.map((m) => `<td>${esc(m)}</td>`).join('')}</tr>`).join('')}</table></div>
    ${SAFETY.food.map((f) => `<h2>${esc(f.t)}</h2>${f.p.map((x) => `<p>${esc(x)}</p>`).join('')}${f.talk ? `<button class="btn small" data-tool="talk:${f.talk}">${icon('chat')} 보여 주기</button>` : ''}`).join('')}
    <h2>조심할 것</h2><ul class="dots">${SAFETY.foodCare.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
}

function shop(v) {
  v.innerHTML = `<h1>쇼핑과 반입 규정</h1>
    ${SAFETY.shop.map((s) => `<h2>${esc(s.t)}</h2>${s.p.map((x) => `<p>${esc(x)}</p>`).join('')}${s.list ? `<ul class="dots">${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`).join('')}
    <h2>베트남 입국 때</h2><ul class="dots">${SAFETY.vnEntry.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h2>한국 입국 때</h2><ul class="dots">${SAFETY.krEntry.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="note warn"><strong>한국에 못 가져와요:</strong> ${esc(SAFETY.krBan)}</div>`;
}

function money(v) {
  const r = rates();
  v.innerHTML = `<h1>돈과 팁</h1>
    <div class="note">여행사 안내: <b>환전은 달러로.</b> 동이 필요하면 가이드가 소액 환전을 도와줘요.</div>
    <h2>지갑 계획 (4명)</h2>
    <div class="card" style="padding:4px 18px"><table class="t">
      <tr><td>가이드·기사 경비 $50 × 4</td><td class="num"><b>$200</b></td></tr>
      <tr><td>마사지 팁 $4 × 4 (2일차)</td><td class="num"><b>$16</b></td></tr>
      <tr><td>그 밖의 팁·음료·간식 여유</td><td class="num"><b>$50~100</b></td></tr>
      <tr><td><b>합계</b></td><td class="num"><b>$266~316</b></td></tr></table></div>
    <h2>상품에 포함 · 불포함 (확정서)</h2>
    <div class="grid2"><div class="card"><b>포함</b><ul class="dots"><li>호텔(2인 1실)</li><li>일정표 식사</li><li>한국인 가이드 1명 · 로컬 가이드 1명</li><li>전용 차량 · 차량 내 생수</li></ul></div>
    <div class="card"><b>불포함</b><ul class="dots"><li>가이드·기사 경비 1인 $50</li><li>개인 경비</li><li>주류</li><li>매너팁</li><li>마사지 팁</li></ul></div></div>
    <p class="sub">권장 지폐: $50 4장(가이드 경비), $1 30장쯤(팁), 나머지는 $10·$20. 가이드 경비를 원화로 내도 되는지는 가이드에게 물어봐야 해요.</p>
    <h2>환율</h2>
    <p class="tnum">1달러 ≈ ${fmt(r.usdVnd)}동 ≈ ${fmt(r.usdKrw)}원 (기준일 ${esc(r.date)}). 100,000동 ≈ ${fmt(Math.round(100000 / r.vndKrw / 10) * 10)}원.</p>
    <p class="sub">암산: 동에서 0을 하나 빼고 반으로 나누면 대략 원이에요.</p>
    <a class="btn" href="#/tools/fx">${icon('wallet')} 환산 도구</a>
    <h2>달러와 동</h2>${SAFETY.cash.map((x) => `<p>${esc(x)}</p>`).join('')}
    <h2>팁</h2><div class="card" style="padding:4px 18px"><table class="t">${SAFETY.tips.map(([a, b]) => `<tr><td>${esc(a)}</td><td class="num"><b>${esc(b)}</b></td></tr>`).join('')}</table></div>
    <p class="sub">팁은 의무가 아니지만 관광지에선 기대하는 편이에요. 상품에 정해진 것(가이드 경비, 마사지 팁)은 꼭 챙겨요.</p>`;
}

// 이 여행을 꿰는 이야기: 세로 연표, 마디마다 우리가 가는 장소로
async function history(v) {
  v.innerHTML = '<h1>3분 역사</h1><p class="sub">불러오는 중…</p>';
  const H = await import('../../data/guide.js').then((m) => m.HISTORY).catch(() => null);
  if (!H) { v.innerHTML = '<h1>3분 역사</h1><p>지금은 열 수 없어요.</p>'; return; }
  v.innerHTML = `<h1>3분 역사</h1>
    <p class="lead">참파 왕국에서 마지막 황제까지. 우리가 가는 곳이 한 줄로 이어져요.</p>
    <ol class="htl">${H.timeline.map((x) => `<li><span class="hy">${esc(x.year)}</span><div class="hb"><b>${esc(x.t)}</b><p>${esc(x.p)}</p>${(x.places || []).filter((id) => TRIP.places[id]).map((id) => `<a class="chip" href="#/place/${id}">${icon('pin')} ${esc(TRIP.places[id].name)}</a>`).join(' ')}</div></li>`).join('')}</ol>
    <details class="acc"><summary>출처 ${H.sources.length}곳 ${icon('down', 'chev')}</summary><div class="in"><ol class="srcs">${H.sources.map((s) => `<li>${s.u ? `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>` : esc(s.t)}</li>`).join('')}</ol></div></details>`;
}

function know(v) {
  v.innerHTML = `<h1>알아두기</h1>${SAFETY.know.map((k) => `<section class="card"><div class="row">${icon(k.ic)}<h3 class="grow">${esc(k.t)}</h3></div>${k.p.map((x) => `<p style="margin:8px 0 0">${esc(x)}</p>`).join('')}</section>`).join('')}`;
}

function info(v) {
  const p = app.priv;
  const r = roleInfo();
  const val = (x) => (x ? esc(x) : pending());
  const h = p?.hotels || {};
  v.innerHTML = `<h1>우리 여행 정보</h1>
    <div class="note calm">${icon('lock')} 비밀번호로 잠긴 정보예요. 이 폰에서만 풀려요.</div>
    <h2>가족</h2>
    <div class="card" style="padding:4px 18px">${(p?.family || []).map((f) => `<div class="row spendrow"><span class="grow"><b>${esc(f.label || f.role)}</b> <span class="sub">${esc(f.name || '')}</span></span>${f.phone ? `<a class="btn small" href="${telHref(f.phone)}">${icon('phone')} ${esc(f.phone)}</a>` : `<span class="sub">폰 없음</span>`}</div>`).join('')}</div>
    <div class="btns"><button class="btn" id="who">${icon('user')} 이 폰을 쓰는 사람: ${esc(r.label || '고르기')}</button></div>
    <h2>예약</h2>
    <dl class="kv card"><dt>항공 예약번호</dt><dd>${p?.booking?.reservationNo ? `<button class="btn small tnum" id="rsv">${esc(p.booking.reservationNo)} · 복사</button>` : pending()}</dd><dt>상품</dt><dd>${esc(p?.booking?.product || TRIP.agency.product)}</dd><dt>상품코드</dt><dd class="tnum">${val(p?.booking?.productCode)}</dd>${p?.booking?.fare ? `<dt>운임</dt><dd>${esc(p.booking.fare)} · ${esc(p.booking.bag || '')}</dd><dt>상태</dt><dd>${esc(p.booking.status || '')}</dd>` : ''}${p?.booking?.picket ? `<dt>피켓</dt><dd>${esc(p.booking.picket)}</dd>` : ''}${p?.booking?.rooms ? `<dt>객실</dt><dd>${esc(p.booking.rooms)}</dd>` : ''}<dt>여행사</dt><dd><a href="${telHref(TRIP.agency.phone)}">${TRIP.agency.phone}</a></dd></dl>
    ${(p?.tickets || []).length ? `<h2>탑승객 · 좌석</h2><div class="card" style="padding:4px 18px">${p.tickets.map((x) => `<div class="spendrow" style="padding:10px 0"><div class="row"><b class="grow">${esc(x.label)}</b><span class="chip tnum">TW045 ${esc(x.out)}</span></div><div class="sub tnum">${esc(x.en)} · 항공권 ${esc(x.no)}</div></div>`).join('')}</div><p class="sub">${esc(p.checkin?.outNote || '')}. ${esc(p.checkin?.back || '')}. e-ticket은 서류함 "가족 e-ticket"에 있어요.</p>` : ''}
    ${p?.local ? `<h2>현지 비상연락처</h2><dl class="kv card"><dt>이름</dt><dd>${esc(p.local.name)}</dd><dt>전화</dt><dd><a href="${telHref(p.local.phone)}">${esc(p.local.phone)}</a> <span class="sub">(현지 ${esc(p.local.phoneLocal)})</span></dd><dt>카카오톡</dt><dd>${esc(p.local.kakao)} <button class="btn small" id="kk2">복사</button></dd></dl>` : ''}
    <h2>가이드</h2>
    <dl class="kv card"><dt>이름</dt><dd>${val(p?.guide?.name)}</dd><dt>전화</dt><dd>${p?.guide?.phone ? `<a href="${telHref(p.guide.phone)}">${esc(p.guide.phone)}</a> <span class="sub">(현지 ${esc(p.guide.phoneLocal || '')})</span>` : pending()}</dd><dt>카카오톡</dt><dd>${p?.guide?.kakao ? `${esc(p.guide.kakao)} <button class="btn small" id="kk">복사</button>` : pending()}</dd></dl>
    ${p?.guide?.kakao ? `<p class="sub">카카오톡 → 친구 탭 → 오른쪽 위 사람+ 아이콘 → ID로 추가 → 붙여 넣기.</p>` : ''}
    ${p?.group ? `<p class="sub">우리 팀 총 ${p.group.size}명 · ${esc(p.group.bus)} 버스. 같은 상품의 다른 손님과 현지에서 합쳐질 수 있어요.</p>` : ''}
    <h2>호텔</h2>
    ${['nhatrang', 'dalat'].map((k) => `<dl class="kv card"><dt>${k === 'nhatrang' ? '나트랑' : '달랏'}</dt><dd>${val(h[k]?.name)}${h[k]?.candidates ? `<div class="sub">${esc(h[k].candidates)}</div>` : ''}</dd><dt>주소</dt><dd lang="vi">${val(h[k]?.address)}</dd><dt>전화</dt><dd>${h[k]?.phone ? `<a href="${telHref(h[k].phone)}">${esc(h[k].phone)}</a>` : pending()}</dd><dt>숙박</dt><dd>${esc(h[k]?.nights || '')}</dd></dl>`).join('')}
    ${(p?.notes || []).length ? `<h2>메모</h2><ul class="dots">${p.notes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
  v.querySelector('#who').onclick = () => askRole(true);
  const cp = (t) => navigator.clipboard.writeText(t).then(() => toast('복사했어요'), () => prompt('복사하세요', t));
  const rs = v.querySelector('#rsv'); if (rs) rs.onclick = () => cp(p.booking.reservationNo);
  const k2 = v.querySelector('#kk2'); if (k2) k2.onclick = () => cp(p.local.kakao);
  const kk = v.querySelector('#kk'); if (kk) kk.onclick = () => navigator.clipboard.writeText(p.guide.kakao).then(() => toast('복사했어요'), () => prompt('복사하세요', p.guide.kakao));
}

// 지니고 다니는 연락처 카드(인쇄용)
function card(v) {
  const p = app.priv;
  const fam = p?.family || [];
  const g = p?.guide;
  const ht = p?.hotels?.nhatrang, hd = p?.hotels?.dalat;
  const phones = fam.filter((f) => f.phone);
  const one = (f) => `<div class="pcard">
    <div class="pc-name">${esc(f.name || f.label || '')}</div>
    <p lang="vi"><b>Tôi đang đi du lịch cùng gia đình. Nếu tôi cần giúp đỡ, xin hãy gọi số này.</b></p>
    <p lang="en">I am traveling with my family. If I need help, please call:</p>
    <p>가족과 여행 중입니다. 도움이 필요하면 이 번호로 전화해 주세요.</p>
    <ul>${g?.phone ? `<li><b>Guide · ${esc(g.name || '')}</b> ${esc(g.phone)}</li>` : ''}${phones.filter((x) => x !== f).map((x) => `<li><b>${esc(x.label)}</b> ${esc(x.phone)}</li>`).join('')}</ul>
    <p class="pc-hotel">Hotel: ${esc(ht?.name || 'Best Western (Nha Trang)')}${hd?.name ? ` / ${esc(hd.name)}` : ''}</p>
  </div>`;
  v.innerHTML = `<div class="noprint"><h1>연락처 카드 (선택)</h1>
    <p class="lead">명함 크기 카드예요. 필요하면 인쇄해서 오린 뒤 지갑에 넣어요. 가족 수만큼 들어 있어요.</p>
    <div class="btns"><button class="btn primary" onclick="print()">${icon('download')} 인쇄하기</button></div>
    <p class="sub">호텔이 정확히 정해지면 이 카드에도 자동으로 들어가요. 그 전에 인쇄하면 "Best Western"만 나와요.</p></div>
    <div class="pcards">${fam.map(one).join('') || '<p>잠금을 풀면 보여요.</p>'}</div>`;
}

function install(v) {
  v.innerHTML = `<h1>홈 화면에 추가</h1><p class="lead">한 번 추가하면 앱처럼 열리고, 인터넷이 없어도 돼요.</p>
    <section class="card"><h3>카카오톡에서 열었다면 먼저</h3><p>안드로이드: ${TRIP.kakao.android}</p><p>아이폰: ${TRIP.kakao.ios}</p></section>
    <section class="card"><h3>안드로이드 (크롬)</h3><p>오른쪽 위 <b>⋮</b> → <b>홈 화면에 추가</b> (또는 <b>앱 설치</b>).</p>${window.__bip ? `<button class="btn primary" id="inst">${icon('download')} 지금 설치</button>` : ''}</section>
    <section class="card"><h3>아이폰 (사파리)</h3><p>아래 가운데 <b>공유 버튼</b> → <b>홈 화면에 추가</b>.</p></section>
    <p class="sub">처음 한 번은 인터넷이 연결된 상태로 비밀번호를 넣어 열어 두세요. 그다음부터는 비행기 모드에서도 열려요.</p>`;
  const b = v.querySelector('#inst'); if (b) b.onclick = () => window.__bip.prompt();
}

async function credits(v) {
  const cr = await loadCredits();
  v.innerHTML = `<h1>사진 · 출처</h1>
    <h2>사진 (Wikimedia Commons)</h2>
    <div class="card" style="padding:4px 18px">${cr.map((c) => `<div class="spendrow" style="padding:10px 0;border-top:1px solid var(--line)"><b>${esc(c.title)}</b><div class="sub">${esc(c.author)} · <a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener">${esc(c.license)}</a> · <a href="${esc(c.source)}" target="_blank" rel="noopener">원본</a></div></div>`).join('')}</div>
    <h2>음식 사진 (Wikimedia Commons · 예시 사진)</h2>
    <div class="card" style="padding:4px 18px">${Object.values(FOOD_PHOTOS).map((c) => `<div class="spendrow" style="padding:10px 0;border-top:1px solid var(--line)"><b>${esc(c.title)}</b><div class="sub">${esc(c.author)} · ${c.licenseUrl ? `<a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener">${esc(c.license)}</a>` : esc(c.license)} · <a href="${esc(c.source)}" target="_blank" rel="noopener">원본</a></div></div>`).join('')}</div>
    <h2>아이콘 · 글꼴</h2><p>아이콘: <a href="https://lucide.dev" target="_blank" rel="noopener">Lucide</a> (ISC 라이선스). 글꼴: <a href="https://github.com/orioncactus/pretendard" target="_blank" rel="noopener">Pretendard</a> (SIL OFL 1.1). 날씨: <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0). 환율: open.er-api.com.</p>
    <h2>지도</h2><p>지도 데이터: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL), 타일 <a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a> 기본 지도에서 필요한 범위만 잘라 실었어요. 그리기: <a href="https://maplibre.org" target="_blank" rel="noopener">MapLibre GL JS</a> (BSD-3), PMTiles (BSD-3), 글꼴 Noto Sans (OFL). 도로 선: <a href="https://project-osrm.org" target="_blank" rel="noopener">OSRM</a> 공개 서버로 12/12에 그렸어요. 구간 시간: Google 지도 길찾기(자동차), 2026-12-12 조회.</p>
    <h2>내용 출처</h2><p>여행 일정은 참좋은여행 상품 페이지와 여행사 확정 안내를 기준으로 했어요. 항목별 출처는 저장소의 SOURCES.md에 있어요.</p>
    <p class="sub">여행자가 직접 만든 비공식 가이드예요. 추적·광고·분석 도구를 쓰지 않아요.</p>`;
}
