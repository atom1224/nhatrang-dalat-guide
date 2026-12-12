import { TRIP } from '../../data/trip.js';
import { icon } from '../icons.js';
import { esc, mapLink, toast } from '../ui.js';
import { dayIndex } from '../time.js';
import { routeMap } from '../art.js';
import { app, homeLabel } from '../app.js';
import { photo, loadCredits, toolBtn, wireTools, showBig } from './common.js';
import * as store from '../store.js';
import { loadGeo, loadGuide, dayPlan } from '../geo.js';
import { makeMap, sketchSvg, BOX, legMin, LEG_NOTE, minText, km, dist } from '../map.js';
import { aiReady } from './ask.js';
import { mealOf, mealBlock } from './food.js';

const KIND = { 관광: 'sea', 체험: 'pine', 식사: 'move', 이동: 'move', 쇼핑: '', 차창: '' };
const pname = (p) => (p.name === '집 출발' && app.priv ? `${homeLabel()} 출발` : p.name);

export function renderDays(v, n, view) {
  const today = dayIndex();
  const sel = Number(n) || (today >= 1 && today <= 5 ? today : 1);
  const tour = sel >= 2 && sel <= 4;
  const mode = ['map', 'list', 'places'].includes(view) ? view : tour ? 'map' : 'list';
  const d = TRIP.days.find((x) => x.n === sel);
  v.innerHTML = `
    <h1>일정</h1>
    <nav class="strip" aria-label="날짜">
      ${TRIP.days.map((x) => `<a href="#/days/${x.n}/${x.n >= 2 && x.n <= 4 ? mode : 'list'}" class="city-${x.city} ${x.n === today ? 'today' : ''}" ${x.n === sel ? 'aria-current="page"' : ''}><span class="w">${esc(x.wd)}</span><span class="d">${esc(x.date.slice(3))}</span><span class="dot"></span></a>`).join('')}
    </nav>
    <div class="seg" role="tablist">${[['map', '지도'], ['list', '일정표'], ['places', '장소']].map(([k, t]) => `<button role="tab" data-mode="${k}" aria-selected="${k === mode}">${t}</button>`).join('')}</div>
    <div id="dayv"></div>`;
  v.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => location.replace(`#/days/${sel}/${b.dataset.mode}`));
  const box = v.querySelector('#dayv');
  if (mode === 'map') dayMap(box, sel);
  else if (mode === 'places') dayPlaces(box, sel);
  else dayList(box, sel);
}

function dayList(v, sel) {
  const d = TRIP.days.find((x) => x.n === sel);
  const st = TRIP.stays[d.stay];
  const ph = app.priv?.hotels?.[st?.key];
  const wear = TRIP.wear[sel - 1];
  let num = 0;
  v.innerHTML = `
    <p class="lead">관광 순서만 적었어요. 시각과 순서는 현지 가이드 안내가 우선이에요.</p>
    ${routeMap(sel)}
    <section class="card dayhead city-${d.city}" style="margin-top:12px">
      <span class="latin">DAY ${d.n} · ${esc(d.date)} (${esc(d.wd)})</span>
      <h2 style="margin:4px 0 2px">${esc(d.title)}</h2>
      <div class="sub">${esc(d.route)}</div>
      <div class="meals">${['아침', '점심', '저녁'].map((k, i) => { const href = mealHref(d, d.meals[i]); return href ? `<a href="${href}"><span class="k">${k}</span><span class="v">${esc(d.meals[i])} ${icon('right')}</span></a>` : `<div><span class="k">${k}</span><span class="v">${esc(d.meals[i])}</span></div>`; }).join('')}</div>
      <hr class="divider">
      <div class="row top">${icon('bed')}<div class="grow"><b>${esc(ph?.name || st.name)}</b><div class="sub">${esc(ph?.name ? ph.address || '' : st.cand)}</div></div></div>
      ${wear ? `<hr class="divider"><div class="row top">${icon('shirt')}<div class="grow"><b>${esc(wear.wear)}</b><div class="sub">챙길 것: ${esc(wear.bag.join(', '))}</div></div></div>` : ''}
    </section>
    <ol class="timeline city-${d.city}">
      ${d.stops.map((id) => {
        const p = TRIP.places[id]; if (!p) return '';
        const city = p.city || d.city;
        if (p.kind === '차창') return `<li class="win city-${city}"><span class="n"></span><a class="win-row" href="#/place/${id}"><span class="chip">차창</span><b>${esc(p.name)}</b><span class="sub" lang="vi">${esc(p.vi || '')}</span></a></li>`;
        num++;
        return `<li class="city-${city}"><span class="n tnum">${num}</span>
          <div class="stop"><a class="sum" href="#/place/${id}">
              <div class="grow"><div><span class="chip ${KIND[p.kind] || ''}">${esc(p.kind)}</span></div>
                <div class="nm">${esc(pname(p))}${p.vi ? `<span class="loc" lang="vi">${esc(p.vi)}</span>` : ''}</div>
                <div class="one">${esc(p.one)}</div></div>
              ${icon('right', 'chev')}</a></div></li>`;
      }).join('')}
    </ol>`;
}

// 식사 칸 → 음식 안내(호텔 조식은 음식 한 장, 나머지는 식당 화면의 메뉴 탭)
function mealHref(d, meal) {
  if (/호텔 조식/.test(meal)) return '#/food/buffet';
  const key = String(meal || '').split('(')[0].trim(); if (!key || key === '–' || key === '불포함') return '';
  const id = d.stops.find((s) => TRIP.places[s]?.kind === '식사' && TRIP.places[s].name.includes(key));
  return id && mealOf(id) ? `#/place/${id}` : '';
}

// 지도·레일: 표시 값만. 장소 화면: 구글 '보통' 범위도 함께.
const tailText = (L) => L.tail ? ` · 이어서 공항까지 약 ${minText(L.tail.gm)}${L.full ? ` (보통 ${L.tail.gr})` : ''}` : '';
const legText = (L, full) => !L ? '' : L.agency ? `버스 ${L.agency}(확정서)${tailText({ ...L, full })}` : `차로 약 ${minText(legMin(L))}${full && L.gr && L.gr.includes('~') ? ` (보통 ${L.gr})` : ''} · ${km(L.gd ?? L.d)}`;

// ---------- 오늘 지도 ----------
async function dayMap(v, sel) {
  v.innerHTML = `<div class="mapwrap"><div class="daymap" id="dmap"><p class="sub" style="padding:16px">지도를 여는 중…</p></div>
      <div class="mapbar"><div class="chips" id="mchips"></div><button class="btn small mebtn" id="meBtn">${icon('nav')} 내 위치</button></div></div>
    <p class="sub" id="geoLine" aria-live="polite"></p>
    <div id="sumLine"></div>
    <div class="rail" id="rail"></div>
    <p class="sub">${LEG_NOTE} 순서는 가이드 안내에 따라 바뀔 수 있어요.</p>`;
  let g, guide;
  try { [g, guide] = await Promise.all([loadGeo(), loadGuide()]); } catch { v.querySelector('#dmap').innerHTML = '<p class="sub" style="padding:16px">지도 정보를 불러오지 못했어요. 인터넷이 될 때 한 번 열어 두세요.</p>'; return; }
  if (!document.body.contains(v)) return;
  const plan = dayPlan(g, sel);
  const located = plan.stops.filter((s) => s.pt);
  const tourStops = plan.stops.filter((s) => !s.hotel && !s.win && !s.road && s.n);
  v.querySelector('#sumLine').innerHTML = `<p class="daysum"><b>오늘 ${tourStops.length}곳</b>${plan.total ? ` · ${sel === 2 ? '시내' : '달랏 안'} 이동 합계 약 ${minText(plan.total)}` : ''}${sel === 3 ? ' · 나트랑→달랏은 따로 약 3시간 30분(확정서)' : sel === 4 ? ' · 나트랑까지 약 3시간 30분(확정서) · 공항까지 약 50분' : ''}</p>`;
  // 레일
  const rail = v.querySelector('#rail');
  rail.innerHTML = plan.stops.map((s) => {
    const G = guide[s.id] || {};
    const hook = s.hotel ? (s === plan.stops[0] ? '오늘 여기서 출발해요.' : '오늘 밤 묵는 곳이에요.') : G.hook || s.p.one || '';
    const nx = s.next ? `<div class="rc-next">${icon('bus')} 다음 ${esc(s.next.to.name)}까지 ${legText(s.next)}</div>` : '';
    return `<article class="rc city-${s.city} ${s.done ? 'done' : ''}" data-id="${s.id}">
      <div class="rc-top"><span class="rc-n ${s.hotel ? 'ic' : ''}">${s.hotel ? icon('bed') : s.win ? '창' : s.n || icon(s.icon || 'pin')}</span><b class="grow">${esc(s.name)}</b>${s.done ? `<span class="chip">${icon('check')} 다녀옴</span>` : ''}</div>
      <p class="rc-hook">${esc(hook)}</p>
      ${s.pt ? '' : `<p class="sub">${s.road ? '이동 구간이에요' : '위치는 가이드 안내'}</p>`}
      ${nx}
      ${!s.hotel ? `<a class="btn small" href="#/place/${s.id}">자세히 ${icon('right')}</a>` : ''}
    </article>`;
  }).join('');
  // 칩
  const hotels = located.filter((s) => s.hotel);
  const chips = [['all', '전체'], ...(located.some((s) => s.city === 'sea' && !s.hotel) || sel === 2 ? [['nt', '나트랑 시내']] : []), ...(sel >= 3 ? [['dl', '달랏 시내']] : []), ...(hotels.length ? [['hotel', '우리 호텔']] : [])];
  v.querySelector('#mchips').innerHTML = chips.map(([k, t]) => `<button class="chip" data-box="${k}">${t}</button>`).join('');
  const allB = boundsOf(located.map((s) => s.pt).concat(plan.lines.flatMap((l) => [l.coords[0], l.coords[l.coords.length - 1]].map((c) => ({ lon: c[0], lat: c[1] })))));
  const pins = located.filter((s, i) => located.findIndex((x) => x.id === s.id) === i).map((s) => ({ id: s.id, lat: s.pt.lat, lon: s.pt.lon, n: s.n, city: s.city, icon: s.icon, kind: s.hotel ? 'hotel' : s.win ? 'win' : '', label: s.name, short: s.short, state: s.done ? 'done' : plan.next && plan.next.id === s.id && dayIndex() === sel ? 'next' : '' }));
  const lines = plan.lines.map((l) => ({ coords: l.coords, mid: l.mid, label: l.agency ? l.agency : minText(l.m) }));
  plan.lines.filter((l) => l.tail).forEach((l) => { const c = l.coords.slice(Math.floor(l.coords.length * 0.82)); lines.push({ coords: c, mid: c[Math.floor(c.length / 2)], label: `공항까지 ${minText(l.tail.gm)}`, noLine: true }); });
  // 3·4일차 기본 보기: 그날 달랏 정차 전체(나트랑 호텔·공항은 빼고)
  const dayB = boundsOf(located.filter((s) => s.pt && s.pt.lon < 108.7).map((s) => s.pt), 0.006) || BOX.dl;
  let ctl = null;
  const el = v.querySelector('#dmap');
  try {
    el.innerHTML = '';
    ctl = await makeMap({ el, pins, lines, fit: sel === 2 ? BOX.nt : sel === 3 || sel === 4 ? dayB : allB, onPin: (id) => { const c = rail.querySelector(`[data-id="${id}"]`); if (c) { c.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); sel1(id); } } });
  } catch (e) {
    el.innerHTML = sketchSvg(pins, lines);
  }
  const sel1 = (id) => { rail.querySelectorAll('.rc').forEach((c) => c.classList.toggle('sel', c.dataset.id === id)); if (ctl && plan.stops.find((s) => s.id === id)?.pt) ctl.focus(id); };
  v.querySelectorAll('[data-box]').forEach((b) => b.onclick = () => {
    if (!ctl) return;
    const k = b.dataset.box;
    if (k === 'all') ctl.fit(allB);
    else if (k === 'hotel') ctl.fit(boundsOf(hotels.map((s) => s.pt), 0.01));
    else ctl.fit(k === 'dl' ? BOX.dlc : BOX[k]);
  });
  // 레일을 넘기면 지도가 따라가요
  let t;
  rail.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const r = rail.getBoundingClientRect();
      let best = null, bd = 1e9;
      rail.querySelectorAll('.rc').forEach((c) => { const b = c.getBoundingClientRect(); const dd = Math.abs(b.left + b.width / 2 - (r.left + r.width / 2)); if (dd < bd) { bd = dd; best = c; } });
      if (best) sel1(best.dataset.id);
    }, 160);
  }, { passive: true });
  // 내 위치
  geoButton(v, ctl, plan);
}

function boundsOf(pts, pad = 0.004) {
  const ps = pts.filter(Boolean);
  if (!ps.length) return null;
  const xs = ps.map((p) => p.lon), ys = ps.map((p) => p.lat);
  return [[Math.min(...xs) - pad, Math.min(...ys) - pad], [Math.max(...xs) + pad, Math.max(...ys) + pad]];
}

// 내 위치 버튼: 처음 누를 때만 권한을 물어요.
export function geoButton(v, ctl, plan) {
  const btn = v.querySelector('#meBtn'), line = v.querySelector('#geoLine');
  if (!btn || !ctl) { if (btn) btn.hidden = true; return; }
  const start = () => {
    btn.disabled = true; line.textContent = '위치를 찾는 중…';
    ctl.locate((c) => {
      btn.disabled = false; store.set('geoOk', true);
      line.textContent = whereText(c, plan);
      if (!ctl._centered) { ctl._centered = true; if (inVN(c)) ctl.map.easeTo({ center: [c.longitude, c.latitude], zoom: Math.max(ctl.map.getZoom(), 13) }); }
    }, (err) => {
      btn.disabled = false;
      line.textContent = err && err.code === 1 ? '위치 권한이 꺼져 있어요. 브라우저 설정 → 사이트 권한 → 위치를 허용으로 바꾸면 돼요.' : '지금은 위치를 찾지 못했어요. 하늘이 보이는 곳에서 다시 눌러 보세요.';
    });
  };
  btn.onclick = () => {
    if (store.get('geoAsked')) return start();
    line.innerHTML = `GPS는 인터넷이 없어도 돼요. 위치는 이 폰 안에서만 써요. <button class="btn small" id="geoGo">켜기</button>`;
    line.querySelector('#geoGo').onclick = () => { store.set('geoAsked', true); start(); };
  };
  if (store.get('geoOk') && navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then((p) => { if (p.state === 'granted') start(); }).catch(() => {});
}
const inVN = (c) => c.latitude > 8 && c.latitude < 24 && c.longitude > 102 && c.longitude < 110.5;
const inKR = (c) => c.latitude > 33 && c.latitude < 39 && c.longitude > 124 && c.longitude < 132;
export function whereText(c, plan) {
  if (inKR(c)) return '지금은 한국이에요. 도착하면 여기에 내 위치가 떠요.';
  if (!inVN(c)) return '지금 위치가 이 여행 지도 밖이에요.';
  const here = { lat: c.latitude, lon: c.longitude };
  const cand = plan.stops.filter((s) => s.pt && !s.road);
  let best = null, bd = 1e12;
  cand.forEach((s) => { const dd = dist(here, s.pt); if (dd < bd) { bd = dd; best = s; } });
  if (best && bd <= (best.pt.r || 300) + Math.min(c.accuracy || 0, 200)) return `${best.name} 근처예요(${km(bd)}).`;
  // 나트랑↔달랏 긴 길 위(선에서 3km 안)면 남은 거리로 알려 줘요.
  for (const l of plan.lines.filter((x) => x.agency)) {
    let bi = -1, bdd = 1e12;
    l.coords.forEach((q, i) => { const dd = dist(here, { lon: q[0], lat: q[1] }); if (dd < bdd) { bdd = dd; bi = i; } });
    if (bdd < 3000) {
      let left = 0;
      for (let i = bi + 1; i < l.coords.length; i++) left += dist({ lon: l.coords[i - 1][0], lat: l.coords[i - 1][1] }, { lon: l.coords[i][0], lat: l.coords[i][1] });
      const to = plan.stops.find((x) => x.id === l.to);
      return `나트랑↔달랏 산길 위예요. ${to ? `${to.short || to.name}까지 ` : ''}남은 길 약 ${km(left)}.${c.altitude != null ? ` 지금 해발 약 ${Math.round(c.altitude / 10) * 10}m(대략).` : ''}`;
    }
  }
  const nx = plan.next && plan.next.pt ? plan.next : null;
  if (nx) return `다음 장소 ${nx.name}까지 직선 ${km(dist(here, nx.pt))}.${best ? ` 가장 가까운 곳은 ${best.name}(${km(bd)})예요.` : ''}`;
  return best ? `가장 가까운 정차: ${best.name}(${km(bd)}).` : '';
}

// ---------- 장소 카드 목록 ----------
async function dayPlaces(v, sel) {
  v.innerHTML = '<p class="sub">불러오는 중…</p>';
  const [g, guide] = await Promise.all([loadGeo().catch(() => ({ pts: {}, legs: {} })), loadGuide()]);
  await loadCredits();
  const plan = dayPlan(g, sel);
  v.innerHTML = `<div class="plist">${plan.stops.filter((s) => !s.hotel).map((s) => {
    const G = guide[s.id] || {};
    return `<a class="pcardv city-${s.city}" href="#/place/${s.id}">
      ${photo({ ...s.p, city: s.city }).replace(' role="button" tabindex="0" aria-label="사진 크게 보기"', '')}
      <div class="pc-b"><span class="latin muted">${s.win ? '차창' : s.n ? `${s.n}번째` : esc(s.p.kind)}${s.done ? ' · 다녀옴' : ''}</span><b>${esc(s.name)}</b><span class="sub">${esc(G.hook || s.p.one || '')}</span></div>
    </a>${s.next ? `<div class="pflow">${icon('bus')} ${legText(s.next)}</div>` : ''}`;
  }).join('')}</div>`;
}

// ---------- 장소 화면 (4탭) ----------
const TABS = [['menu', '메뉴'], ['glance', '한눈에'], ['story', '이야기'], ['walk', '둘러보기'], ['map', '지도']];
export async function renderPlace(v, id) {
  const p = TRIP.places[id];
  if (!p) { v.innerHTML = '<p>장소를 찾지 못했어요.</p>'; return; }
  const [guide, g] = await Promise.all([loadGuide(), loadGeo().catch(() => ({ pts: {}, legs: {} }))]);
  await loadCredits();
  const G = guide[id] || {};
  const day = TRIP.days.find((d) => d.stops.includes(id));
  const plan = day ? dayPlan(g, day.n) : null;
  const me = plan?.stops.find((s) => s.id === id);
  const walkDots = (n) => `<span class="walk" aria-label="걷기 난이도 ${n}/3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const walk = G.walk || p.walk, dress = G.dress || p.dress, stay = G.stay;
  const has = { menu: !!mealOf(id), glance: true, story: !!(G.stories?.length || G.words?.length), walk: !!(G.route?.length || G.mustSee?.length || G.howTo?.length), map: !!(g.pts[id]) || !!p.q };
  const tabs = TABS.filter(([k]) => has[k]);
  let cur = has.menu ? 'menu' : store.get('ptab', 'glance'); if (!tabs.find(([k]) => k === cur)) cur = 'glance';
  v.innerHTML = `
    <a class="back" href="#/days/${day?.n || ''}/${day && day.n >= 2 && day.n <= 4 ? 'map' : 'list'}">${icon('left')} DAY ${day?.n || ''} 일정</a>
    <div class="pl-photo">${photo({ ...p, city: p.city || day?.city })}<span class="pl-kind">${esc(p.kind)}${day ? ` · DAY ${day.n}` : ''}${me?.n ? ` · ${me.n}번째` : ''}</span></div>
    <h1 class="pl-name">${esc(pname(p))}</h1>
    ${(G.vi || p.vi) ? `<p class="sub" lang="vi" style="margin-top:-2px">${esc(G.vi || p.vi)}</p>` : ''}
    <p class="hook">${esc(G.hook || p.one)}</p>
    <div class="glance">
      ${stay ? `<span>${icon('clock')} ${esc(stay)}</span>` : ''}
      ${walk ? `<span>${icon('walk')} 걷기 ${walkDots(walk)}</span>` : ''}
      ${dress ? `<span class="dress">${icon('shirt')} <em>${esc(dress.split(/[.(]/)[0].trim())}</em></span>` : ''}
    </div>
    <div id="ptA"></div><div class="ptabs" role="tablist"${tabs.length < 2 ? ' hidden' : ''}>${tabs.map(([k, t]) => `<button role="tab" data-pt="${k}" aria-selected="${k === cur}">${t}</button>`).join('')}</div>
    <div id="ptab" class="ptab"></div>`;
  const box = v.querySelector('#ptab');
  let mapCtl = null;
  const show = (k) => {
    cur = k; if (k !== 'menu') store.set('ptab', k);
    v.querySelectorAll('[data-pt]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.pt === k)));
    if (mapCtl) { mapCtl.destroy(); mapCtl = null; }
    box.innerHTML = k === 'menu' ? mealBlock(id, { hero: false }) : k === 'glance' ? tabGlance(p, G) + (has.walk ? '' : walkExtras(p, G)) + (has.story ? '' : srcList(G)) + (aiReady() && !id.startsWith('cxr') && !id.startsWith('cjj') ? `<a class="btn block askplace" href="#/tools/ask/p-${id}">${icon('chat')} 이 장소에 대해 물어보기</a>` : '') : k === 'story' ? tabStory(G) : k === 'walk' ? tabWalk(p, G) : tabMap(p, G, me);
    wireTools(box);
    if (k === 'map') mountPlaceMap(box, id, g, plan, me, p, G).then((c) => { mapCtl = c; });
    // 탭을 누르면 탭 줄이 위에 붙은 채 그 탭의 첫 카드가 바로 아래에 오게
    if (!first) { const st = parseFloat(getComputedStyle(v.querySelector('.ptabs')).top) || 0; window.scrollTo({ top: v.querySelector('#ptA').getBoundingClientRect().top + scrollY - st, behavior: 'instant' }); }
    first = false;
  };
  let first = true;
  const tbH = document.querySelector('.topbar')?.offsetHeight; if (tbH) document.documentElement.style.setProperty('--top-h', tbH + 'px');
  v.querySelectorAll('[data-pt]').forEach((b) => b.onclick = () => show(b.dataset.pt));
  // 좌우로 밀어 탭 넘기기
  let x0 = null, y0 = null;
  box.addEventListener('touchstart', (e) => { if (e.target.closest('.maplibregl-map, .daymap')) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const i = tabs.findIndex(([k]) => k === cur) + (dx < 0 ? 1 : -1);
      if (tabs[i]) show(tabs[i][0]);
    }
    x0 = null;
  }, { passive: true });
  show(cur);
}

const list = (a, cls = 'dots') => a?.length ? `<ul class="${cls}">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
function srcName(G, i) { const s = G.sources?.[i]; return s ? s.t : ''; }

function tabGlance(p, G) {
  const fame = G.fame || [], nums = G.nums?.length ? G.nums : G.facts || [], o = G.ours || {};
  const why = G.why;
  return `
    ${why ? `<section class="card"><h3>왜 유명해요?</h3><p>${esc(why)}</p></section>` : ''}
    ${G.knownFor ? `<section class="card"><h3>무엇으로 알려진 집이에요?</h3><p>${esc(G.knownFor)}</p>${G.address ? `<p class="sub" lang="vi">${esc(G.address)}</p>` : ''}${G.evidence ? `<p class="sub">확인한 근거: ${esc(G.evidence)}</p>` : ''}</section>` : ''}
    ${fame.length ? `<section class="card"><h3>얼마나 유명해요?</h3><div class="fame">${fame.map((f) => `<span class="fchip"><small>${esc(f.k)}</small>${esc(f.t)}</span>`).join('')}</div><p class="sub">점수는 매기지 않았어요. 근거가 있는 것만 적었어요.</p></section>` : ''}
    ${nums.length ? `<section class="card"><h3>숫자로 보기</h3><div class="nums">${nums.slice(0, 4).map((x) => `<div><b>${esc(x.v)}</b><span>${esc(x.k)}</span>${x.note ? `<small>${esc(x.note)}</small>` : ''}</div>`).join('')}</div></section>` : ''}
    ${(o.incl?.length || o.extra?.length || o.good || o.low || p.incl) ? `<section class="card"><h3>우리 일정에서는</h3>
      ${p.incl ? `<p>${icon('ticket')} ${esc(p.incl)}</p>` : ''}
      ${list(o.incl)}${o.extra?.length ? `<p class="sub" style="margin:6px 0 0">따로 돈 드는 것</p>${list(o.extra)}` : ''}
      ${o.good ? `<p class="good">${icon('smile')} ${esc(o.good)}</p>` : ''}${o.low ? `<p class="low">${icon('info')} ${esc(o.low)}</p>` : ''}</section>` : ''}
    ${!why && !G.knownFor && !fame.length && !nums.length ? `${(p.body || []).map((x) => `<p>${esc(x)}</p>`).join('')}${!p.body ? `<p class="sub">${esc(p.one || '')}</p>` : ''}` : ''}`;
}

function tabStory(G) {
  const st = G.stories || [];
  return `
    ${G.oneLiner?.length ? `<div class="oneliner"><span class="latin">아는 척 한마디</span>${G.oneLiner.map((x) => `<p>“${esc(x)}”</p>`).join('')}</div>` : ''}
    ${st.map((s, i) => `<details class="acc story" ${i < 1 ? 'open' : ''}><summary>${esc(s.t)} ${icon('down', 'chev')}</summary><div class="in"><p>${esc(s.p)}</p></div></details>`).join('')}
    ${G.words?.length ? `<section class="card"><h3>가이드 설명을 알아들으려면</h3><dl class="words">${G.words.map((w) => `<dt>${esc(w.w)}</dt><dd>${esc(w.d)}</dd>`).join('')}</dl><a class="btn small" href="#/book/history">${icon('book')} 3분 역사로 이어 보기</a></section>` : ''}
    ${srcList(G)}`;
}
const srcList = (G) => G.sources?.length ? `<details class="acc"><summary>출처 ${G.sources.length}곳 ${icon('down', 'chev')}</summary><div class="in"><ol class="srcs">${G.sources.map((s) => `<li>${s.u ? `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>` : esc(s.t)}</li>`).join('')}</ol></div></details>` : '';

function tabWalk(p, G) {
  return `
    ${G.route?.length ? `<section class="card"><h3>이 순서로 보면 돼요</h3><ol class="vroute">${G.route.map((r) => `<li><b>${esc(r.t)}</b><span>${esc(r.d || '')}</span></li>`).join('')}</ol></section>` : ''}
    ${G.mustSee?.length ? `<section class="card"><h3>놓치면 아까운 ${G.mustSee.length}가지</h3>${list(G.mustSee, 'nums3')}</section>` : ''}
    ${(G.howTo || []).map((h, i) => `<details class="acc" ${i === 0 ? 'open' : ''}><summary>${esc(h.t)} ${icon('down', 'chev')}</summary><div class="in"><ol class="steps">${h.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div></details>`).join('')}
    ${walkExtras(p, G)}`;
}

// 부모님 메모·조심·사진 자리·회화. 둘러보기 탭이 없으면 한눈에 아래에 붙는다.
function walkExtras(p, G) {
  const parent = [...(p.parent ? [p.parent] : []), ...(G.parent || [])];
  return `
    ${parent.length ? `<div class="parent"><b>부모님 메모</b>${parent.map((x) => `<p style="margin:4px 0 0">${esc(x)}</p>`).join('')}</div>` : ''}
    ${(G.caution?.length || p.tips?.length) ? `<details class="acc"><summary>${icon('alert')} 조심 · 꿀팁 ${[...(G.caution || []), ...(p.tips || [])].length}가지 ${icon('down', 'chev')}</summary><div class="in">${list([...(G.caution || []), ...(p.tips || [])])}${p.dress ? `<p class="sub">복장: ${esc(p.dress)}</p>` : ''}</div></details>` : ''}
    ${(G.photo?.length || p.shot) ? `<details class="acc"><summary>${icon('camera')} 사진 자리 ${icon('down', 'chev')}</summary><div class="in">${list(G.photo?.length ? G.photo : [p.shot])}</div></details>` : ''}
    ${p.talk || G.talk ? `<div class="toolrow">${p.talk ? toolBtn('talk:' + p.talk) : ''}${toolBtn('talk')}</div>` : ''}`;
}

function tabMap(p, G, me) {
  const L1 = me?.prev, L2 = me?.next;
  return `
    <div class="daymap small" id="pmap"></div>
    <p class="sub" id="geoLine"></p>
    <div class="legs2">${L1 ? `<div>${icon('left')} 앞 장소 ${esc(L1.from.name)}에서 ${legText(L1, true)}</div>` : ''}${L2 ? `<div>다음 ${esc(L2.to.name)}까지 ${legText(L2, true)} ${icon('right')}</div>` : ''}</div>
    ${G.window ? `<div class="note calm">${icon('bus')} ${esc(G.window)}</div>` : ''}
    <div class="btns">
      ${p.q || G.vi ? `<a class="btn" href="${mapLink(p.q || G.vi)}" target="_blank" rel="noopener">${icon('pin')} 구글 지도에서 열기</a>` : ''}
      ${G.vi || p.vi ? `<button class="btn" id="taxiBig">${icon('car')} 택시 기사에게 보여 주기</button>` : ''}
      <button class="btn small" id="meBtn">${icon('nav')} 내 위치</button>
    </div>`;
}

async function mountPlaceMap(box, id, g, plan, me, p, G) {
  const el = box.querySelector('#pmap');
  const tb = box.querySelector('#taxiBig');
  if (tb) tb.onclick = () => showBig(G.vi || p.vi, `${esc(pname(p))}${G.address ? `<br><span lang="vi">${esc(G.address)}</span>` : ''}<br>여기로 가 주세요 · Cho tôi đến đây`);
  const pt = g.pts[id];
  if (!pt) { el.innerHTML = `<p class="sub" style="padding:16px">위치는 가이드 안내예요. 지도에 찍지 않았어요.</p>`; el.classList.add('empty'); box.querySelector('#meBtn').hidden = true; return null; }
  const near = [me?.prev?.from, me, me?.next?.to].filter((s) => s && s.pt);
  const pins = (near.length ? near : [{ id, pt, n: 0, city: p.city, name: p.name }]).map((s) => ({ id: s.id, lat: s.pt.lat, lon: s.pt.lon, n: s.n, city: s.city, icon: s.icon, kind: s.id === id ? 'here' : 'ghost', label: s.name, short: s.short || s.name }));
  const lines = [me?.prev, me?.next].filter(Boolean).map((L) => ({ coords: L.g, mid: L.g[Math.floor(L.g.length / 2)], label: L.agency || minText(legMin(L)) }));
  try {
    const ctl = await makeMap({ el, pins, lines, fit: [[pt.lon - 0.006, pt.lat - 0.006], [pt.lon + 0.006, pt.lat + 0.006]] });
    if (plan) geoButton(box, ctl, plan);
    return ctl;
  } catch { el.innerHTML = sketchSvg(pins, lines); return null; }
}
