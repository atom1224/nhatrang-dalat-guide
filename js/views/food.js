// 식당·음식 안내: 음식 한 장(#/food/<id>), 음식 도감(#/tools/food), 지금 화면·장소 화면의 "오늘 나오는 음식"
import { DISHES, MEALS, SECTIONS, WARN, FOOD_PHOTOS, BREAKFAST } from '../../data/food.js';
import { SAFETY } from '../../data/safety.js';
import { icon } from '../icons.js';
import { esc } from '../ui.js';
import { zimg, findPhrase, wireTools } from './common.js';
import { aiReady } from './ask.js';

const EX = '예시 사진 · 실제와 다를 수 있어요';
const SPICE = ['안 매워요', '조금 매워요', '매워요', '아주 매워요'];
const srcBadge = (d) => d.src === 'conf' ? `<span class="fbadge conf">${icon('check')} 확정서에 적힌 메뉴</span>`
  : d.src === 'review' ? `<span class="fbadge review">${icon('info')} 후기에 나온 메뉴 · 그날 달라질 수 있어요</span>` : `<span class="fbadge usual">${icon('info')} 보통 이래요</span>`;
// 식당 근거 칩: 확정서 / 후기 n곳 / 보통
const evChip = (ev) => !ev ? '' : ev.k === 'conf' ? `<span class="fbadge conf">${icon('check')} 확정서에 적힌 메뉴</span>`
  : ev.k === 'review' ? `<span class="fbadge review">${icon('info')} 후기 기준(${ev.n}곳) · 그날 메뉴는 달라질 수 있어요</span>` : `<span class="fbadge usual">${icon('info')} 보통 이래요</span>`;
const evText = (ev) => !ev ? '' : ev.k === 'conf' ? '확정서에 적힌 메뉴' : ev.k === 'review' ? `후기 기준(${ev.n}곳), 그날 메뉴는 달라질 수 있음` : '보통 이래요';
// 알레르기(땅콩·해산물)만 빨강, 나머지는 차분한 색
const wsort = (ws) => [...ws].sort((a, b) => (WARN[b].al ? 1 : 0) - (WARN[a].al ? 1 : 0));
const first = (s) => String(s || '').split(/(?<=요\.)\s/)[0];
const ph = (k) => FOOD_PHOTOS[k];

export const mealOf = (placeId) => MEALS[placeId] || null;

function thumb(d, cls = 'dthumb') {
  const k = d.photos[0];
  if (k) return `<img class="${cls}" src="assets/food/${ph(k).file}" alt="" loading="lazy">`;
  return `<span class="${cls} none" aria-hidden="true">${icon('food')}<b lang="vi">${esc(d.vi.split(' ')[0])}</b></span>`;
}

// 세로 목록 한 줄(왼쪽 96px 사진)
export function dishRow(id) {
  const d = DISHES[id]; if (!d) return '';
  return `<a class="dishrow" href="#/food/${id}">${thumb(d)}<span class="grow"><b>${esc(d.ko)}</b>${d.kr ? '' : `<span class="vi" lang="vi">${esc(d.vi)}</span>`}<span class="sub">${esc(first(d.what))}</span>
    ${d.warn.length ? `<span class="wchips">${wsort(d.warn).map((w) => `<i class="${WARN[w].al ? 'al' : ''}">${esc(WARN[w].t)}</i>`).join('')}</span>` : ''}</span>${icon('right')}</a>`;
}

// 식사 묶음(지금 화면 · 장소 메뉴 탭에서 같이 써요)
export function mealBlock(placeId, { hero = true, label = '오늘 나오는 음식' } = {}) {
  const M = MEALS[placeId]; if (!M) return '';
  const hk = M.dishes.map((id) => DISHES[id]?.photos[0]).find(Boolean);
  return `<section class="card mealcard">
    ${hero && hk ? `<figure class="photo zoomable mealhero" data-zgroup role="button" tabindex="0" aria-label="사진 크게 보기">${zimg(`assets/food/${ph(hk).file}`, `${DISHES[M.dishes.find((id) => DISHES[id]?.photos[0] === hk)].ko} · ${EX}`, ph(hk))}<figcaption class="cap">${EX}</figcaption></figure>` : ''}
    ${M.about ? `<div class="about"><span class="latin">어떤 식당이에요</span><h3>${esc(M.title)}</h3><p>${esc(M.about)}</p>${evChip(M.ev)}</div>` : `<h3>${esc(M.title)}</h3>`}
    <span class="latin" style="display:block;margin-top:12px">${esc(label)}</span>
    <p>${esc(M.line || M.note || '')}</p>
    ${M.incl ? `<p class="inclnote">${icon('ticket')} 패키지에 포함 · 따로 주문·계산하지 않아요</p>` : `<p class="inclnote paid">${icon('wallet')} 각자 계산해요</p>`}
    ${M.dishes.length ? `<div class="dishlist">${M.dishes.map(dishRow).join('')}</div>` : ''}
    ${M.good?.length ? `<div class="goodbox"><b>${icon('info')} 알아 두면 좋아요</b><ul>${M.good.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div>` : ''}
    ${M.extra?.length ? `<p class="sub" style="margin:12px 0 4px"><b>${esc(M.extraT || '따로 사 먹는 것')}</b> · ${esc(M.extraD || '값을 먼저 물어요')}</p><div class="dishlist">${M.extra.map(dishRow).join('')}</div>` : ''}
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
      ${aiReady() ? `<button class="btn small primary" data-tool="ask:dish:${placeId}">${icon('camera')} 나온 음식 찍어 물어보기</button>
      <button class="btn small" data-tool="ask:menu">${icon('camera')} 메뉴판 찍어 읽기</button>` : ''}
      <a class="btn small" href="#/tools/food">${icon('food')} 음식 도감</a>
    </div>
  </section>`;
}

// ---------- 호텔 아침: 코너 카드 · 열대 과일 ----------
const sayBtn = (p) => `<button class="btn block sayrow" data-phr="${p.id}"><span class="grow"><b>${esc(p.ko)}</b><span class="vi" lang="vi">${esc(p.vi)}</span></span>${icon('speaker')}</button>`;
const tile = (k, alt) => k && ph(k) ? `<span class="bthumb zoomable" role="button" tabindex="0" aria-label="사진 크게 보기">${zimg(`assets/food/${ph(k).file}`, `${alt} · ${EX}`, ph(k))}</span>`
  : `<span class="bthumb none" aria-hidden="true">${icon('food')}</span>`;
const bfPhotos = () => [...new Set([...BREAKFAST.stations.map((c) => c.photo), ...BREAKFAST.fruits.map((f) => f.photo)])].map(ph).filter(Boolean);
function breakfastGuide() {
  const B = BREAKFAST;
  return `<section class="card bfnotes"><h3>호텔마다 이래요</h3>${B.notes.map((n) => `<div class="bfnote"><b>${esc(n.t)}</b>${evChip(n.ev)}<p>${esc(n.d)}</p></div>`).join('')}</section>
    <h2 style="margin:18px 0 8px">코너별로 이렇게 해요</h2>
    <div class="bfcards" data-zgroup>${B.stations.map((c) => `<section class="card bfcard" id="bf-${c.k}"><div class="row" style="gap:12px;align-items:flex-start">${tile(c.photo, c.t)}
      <div class="grow"><h3>${esc(c.t)}</h3><span class="vi" lang="vi">${esc(c.vi)}</span><p>${esc(c.d)}</p></div></div>
      ${c.say.length ? `<div class="saybtns">${c.say.map(findPhrase).filter(Boolean).map(sayBtn).join('')}</div>` : ''}</section>`).join('')}</div>
    <h2 id="fruit" style="margin:18px 0 4px">열대 과일 안내</h2><p class="sub" style="margin:0 0 8px">${esc(B.fruitNote)}</p>
    <div class="fruits" data-zgroup>${B.fruits.map((f) => `<section class="card fruit" id="fr-${f.k}"><div class="row" style="gap:12px;align-items:flex-start">${tile(f.photo, f.ko)}
      <div class="grow"><h3>${esc(f.ko)}</h3><span class="vi" lang="vi">${esc(f.vi)}</span> <span class="sub">${esc(f.pr)}</span>
      <p><b>맛</b> ${esc(f.taste)}</p><p><b>먹는 법</b> ${esc(f.how)}</p></div></div></section>`).join('')}</div>
    <div class="saybtns" style="margin-top:8px">${['fruithow'].map(findPhrase).filter(Boolean).map(sayBtn).join('')}</div>`;
}

// ---------- 음식 한 장 ----------
export function renderFood(v, id) {
  const d = DISHES[id];
  if (!d) { v.innerHTML = `<a class="back" href="#/tools/food">${icon('left')} 음식 도감</a><p>음식을 찾지 못했어요.</p>`; return; }
  const meal = Object.entries(MEALS).find(([, m]) => m.dishes.includes(id) || m.extra?.includes(id));
  const photos = d.photos.map((k) => ph(k)).filter(Boolean);
  const say = d.say.map(findPhrase).filter(Boolean);
  v.innerHTML = `
    <a class="back" href="#/tools/food" data-back>${icon('left')} 뒤로</a>
    ${photos.length ? `<div class="foodpics" data-zgroup><figure class="photo zoomable foodhero" role="button" tabindex="0" aria-label="사진 크게 보기">${zimg(`assets/food/${photos[0].file}`, `${d.ko} · ${d.cap || EX}`, photos[0])}
        <figcaption class="cap">${esc(d.cap || EX)}</figcaption></figure>
        ${photos.length > 1 ? `<div class="fthumbs">${photos.slice(1).map((p) => `<span class="ft zoomable" role="button" tabindex="0" aria-label="사진 크게 보기">${zimg(`assets/food/${p.file}`, `${d.ko} · ${EX}`, p)}</span>`).join('')}<span class="sub">사진 ${photos.length}장 · 눌러서 넘겨 보기</span></div>` : ''}
      </div>` : `<div class="foodhero none">${thumb(d, 'bigtile')}<p class="sub">사진을 찾지 못했어요(맞는 사진만 써요).</p></div>`}
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${srcBadge(d)}${meal ? `<a class="fbadge" href="#/place/${meal[0]}">${esc(meal[1].title)}</a>` : ''}</div>
    <h1 class="pl-name" style="margin-top:8px">${esc(d.ko)}</h1>
    ${d.kr ? '' : `<p class="foodvi"><b lang="vi">${esc(d.vi)}</b>${d.pr ? `<span class="sub"> · ${esc(d.pr)}</span>` : ''}</p>`}
    <section class="card"><h3>어떤 음식이에요?</h3><p>${esc(d.what)}</p>
      ${d.kinds ? `<div class="kinds">${d.kinds.map(([vi, pr, t]) => `<div><b lang="vi">${esc(vi)}</b> <span class="sub">${esc(pr)}</span><span>${esc(t)}</span></div>`).join('')}</div>` : ''}</section>
    ${id === 'buffet' ? breakfastGuide() : ''}
    <section class="card"><h3>뭐가 들어가요?</h3><div class="ichips">${d.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
      <p class="sub" style="margin:8px 0 0">재료는 보통 이래요. 집마다 달라요.</p></section>
    <section class="card"><h3>맛과 조심할 것</h3>
      <p class="spice" aria-label="매운 정도 ${d.spice}/3"><span class="dots">${[1, 2, 3].map((i) => `<i class="${i <= d.spice ? 'on' : ''}"></i>`).join('')}</span> ${SPICE[d.spice]}</p>
      ${d.warn.length ? `<ul class="warnlist">${wsort(d.warn).map((w) => WARN[w].al ? `<li class="al"><b>${icon('alert')} ${esc(WARN[w].t)} · 알레르기 주의</b><span>${esc(WARN[w].d)}</span></li>` : `<li class="calm"><b>${esc(WARN[w].t)}</b> · ${esc(WARN[w].s || WARN[w].d)}</li>`).join('')}</ul>` : '<p class="sub">특별히 조심할 재료는 없어요.</p>'}</section>
    ${d.eat?.length ? `<section class="card"><h3>이렇게 먹어요</h3><ol class="steps">${d.eat.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>` : ''}
    ${d.tip ? `<p class="personal">${icon('heart')} ${esc(d.tip)}</p>` : ''}
    ${say.length ? `<section class="card"><h3>이렇게 말해요</h3><p class="sub" style="margin-top:-4px">누르면 베트남어가 크게 나오고 소리로 읽어 줘요.</p>
      <div class="saybtns">${say.map((p) => `<button class="btn block sayrow" data-phr="${p.id}"><span class="grow"><b>${esc(p.ko)}</b><span class="vi" lang="vi">${esc(p.vi)}</span></span>${icon('speaker')}</button>`).join('')}</div></section>` : ''}
    ${(id === 'buffet' ? [...photos, ...bfPhotos()] : photos).length ? `<p class="sub credits">사진: ${(id === 'buffet' ? [...photos, ...bfPhotos()] : photos).map((p) => `<a href="${esc(p.source)}" target="_blank" rel="noopener">${esc(p.author)} · ${esc(p.license)} · ${/pexels/.test(p.source) ? 'Pexels' : '위키미디어 공용'}</a>`).join(' / ')}</p>` : ''}`;
  const b = v.querySelector('[data-back]');
  if (b && history.length > 1) b.onclick = (e) => { e.preventDefault(); history.back(); };
  wireTools(v);
}

// ---------- 음식 도감 ----------
export function foodGuide(v) {
  const ids = new Set(SECTIONS.flatMap((s) => s.ids));
  v.innerHTML = `<h1>음식 도감</h1><p class="lead">우리 일정에 나오는 음식과, 먹을 때 조심할 것이에요. 사진은 모두 예시예요.</p>
    ${aiReady() ? `<button class="askbig" data-tool="ask:dish"><span class="ic">${icon('camera')}</span><span class="grow"><b>나온 음식 찍어 물어보기</b><span>식탁에 나온 음식을 찍으면 무슨 음식인지 알려 줘요</span></span>${icon('right')}</button>` : ''}
    ${aiReady() ? `<a class="askbig" href="#/tools/ask/photo"><span class="ic">${icon('camera')}</span><span class="grow"><b>메뉴판 찍어 읽기</b><span>메뉴판을 찍으면 한국어로 읽어 줘요</span></span>${icon('right')}</a>` : ''}
    ${SECTIONS.map((s) => `<h2>${esc(s.t)}</h2>${s.d ? `<p class="sub" style="margin-top:-6px">${esc(s.d)}</p>` : ''}<div class="dishlist">${s.ids.filter((id) => DISHES[id]).map(dishRow).join('')}</div>`).join('')}
    <h2>조심할 것</h2>
    <div class="dishlist">${Object.values(WARN).map((w) => `<div class="card tight warncard${w.al ? ' al' : ''}"><b>${w.al ? icon('alert') + ' ' : ''}${esc(w.t)}</b><p>${esc(w.d)}</p><div class="row" style="gap:6px;flex-wrap:wrap">${w.say.map(findPhrase).filter(Boolean).map((p) => `<button class="btn small" data-phr="${p.id}">${icon('speaker')} ${esc(p.ko)}</button>`).join('')}</div></div>`).join('')}</div>
    <ul class="dots" style="margin-top:12px">${(SAFETY.foodCare || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <p class="sub">음식 ${ids.size}가지 · 사진은 위키미디어 공용(자유 이용 허락)에서 골랐어요.</p>`;
  wireTools(v);
}

// 묻기(AI)에 넘길 음식 자료(짧게)
export function foodLines(placeId) {
  const M = MEALS[placeId]; if (!M) return '';
  const tag = (id) => (M.extra || []).includes(id) ? (M.extraT ? ' [나올 수도 있음]' : ' [따로 사 먹는 것]') : '';
  const ds = [...M.dishes, ...(M.extra || [])].filter((id) => DISHES[id]).map((id) => ({ ...DISHES[id], tagx: tag(id) }));
  return `[이 식사의 음식] ${M.title}. ${M.about ? `어떤 식당: ${M.about} (${evText(M.ev)}) ` : ''}${M.line || M.note || ''} ${M.good?.length ? `알아 두면 좋은 것: ${M.good.join(' ')} ` : ''}${M.incl ? '패키지 포함(따로 주문·계산 안 함).' : '각자 계산.'} ` +
    ds.map((d) => `${d.ko}(${d.vi}): ${d.what} 재료 ${d.chips.join(', ')}. 매운 정도 ${d.spice}/3.${d.warn.length ? ' 조심: ' + d.warn.map((w) => WARN[w].t).join(', ') + '.' : ''} ${d.src === 'conf' ? '[확정서 메뉴]' : d.src === 'review' ? '[후기에 나온 메뉴]' : '[보통 이래요]'}${d.tagx}`).join(' / ').slice(0, 3200);
}
// 나온 음식 사진 묻기: 이 식사의 음식(도감 id·먹는 법까지)과 도감 전체 이름표
export function mealDishLines(placeId) {
  const M = MEALS[placeId]; if (!M) return '';
  const ids = [...M.dishes, ...(M.extra || [])].filter((id) => DISHES[id]);
  return `[이 식사] ${M.title}. ${M.about || ''}${M.extraT ? ` 여행사마다 상차림이 달라요.` : ''}\n` + ids.map((id) => { const d = DISHES[id];
    return `- id=${id}${(M.extra || []).includes(id) ? (M.extraT ? ' (나올 수도 있음)' : ' (따로 사 먹는 것)') : ''}: ${d.ko} / ${d.kr ? '한식' : d.vi} — ${d.what} 재료: ${d.chips.join(', ')}. 먹는 법: ${(d.eat || []).join(' ')} 조심: ${d.warn.join(',') || '없음'}`; }).join('\n');
}
