import { TRIP } from '../../data/trip.js';
import { icon } from '../icons.js';
import { esc, mapLink } from '../ui.js';
import { dayIndex } from '../time.js';
import { routeMap } from '../art.js';
import { app, homeLabel } from '../app.js';
import { photo, loadCredits, toolBtn, wireTools } from './common.js';

const KIND = { 관광: 'sea', 체험: 'pine', 식사: 'move', 이동: 'move', 쇼핑: '', 차창: '' };
const pname = (p) => (p.name === '집 출발' && app.priv ? `${homeLabel()} 출발` : p.name);

export function renderDays(v, n) {
  const today = dayIndex();
  const sel = Number(n) || (today >= 1 && today <= 5 ? today : 1);
  const d = TRIP.days.find((x) => x.n === sel);
  const st = TRIP.stays[d.stay];
  const ph = app.priv?.hotels?.[st?.key];
  const wear = TRIP.wear[sel - 1];
  let num = 0;
  v.innerHTML = `
    <h1>일정</h1>
    <p class="lead">관광 순서만 적었어요. 시각과 순서는 현지 가이드 안내가 우선이에요.</p>
    ${routeMap(sel)}
    <nav class="strip" aria-label="날짜" style="margin-top:12px">
      ${TRIP.days.map((x) => `<a href="#/days/${x.n}" class="city-${x.city} ${x.n === today ? 'today' : ''}" ${x.n === sel ? 'aria-current="page"' : ''}><span class="w">${esc(x.wd)}</span><span class="d">${esc(x.date.slice(3))}</span><span class="dot"></span></a>`).join('')}
    </nav>
    <section class="card dayhead city-${d.city}">
      <span class="latin">DAY ${d.n} · ${esc(d.date)} (${esc(d.wd)})</span>
      <h2 style="margin:4px 0 2px">${esc(d.title)}</h2>
      <div class="sub">${esc(d.route)}</div>
      <div class="meals">${['아침', '점심', '저녁'].map((k, i) => `<div><span class="k">${k}</span><span class="v">${esc(d.meals[i])}</span></div>`).join('')}</div>
      <hr class="divider">
      <div class="row top">${icon('bed')}<div class="grow"><b>${esc(ph?.name || st.name)}</b><div class="sub">${esc(ph?.name ? ph.address || '' : st.cand)}${!ph?.name && st.key ? ' · 확정서를 받으면 채워져요' : ''}</div></div></div>
      ${wear ? `<hr class="divider"><div class="row top">${icon('shirt')}<div class="grow"><b>${esc(wear.wear)}</b><div class="sub">챙길 것: ${esc(wear.bag.join(', '))}</div></div></div>` : ''}
    </section>
    <ol class="timeline city-${d.city}">
      ${d.stops.map((id) => {
        const p = TRIP.places[id]; if (!p) return '';
        const city = p.city || d.city;
        if (p.kind === '차창') return `<li class="win city-${city}"><span class="n"></span><div class="win-row"><span class="chip">차창</span><b>${esc(p.name)}</b><span class="sub" lang="vi">${esc(p.vi || '')}</span></div></li>`;
        num++;
        const rich = !!p.body;
        return `<li class="city-${city}"><span class="n tnum">${num}</span>
          <div class="stop">
            ${rich ? `<a class="sum" href="#/place/${id}">` : `<div class="sum">`}
              <div class="grow"><div><span class="chip ${KIND[p.kind] || ''}">${esc(p.kind)}</span></div>
                <div class="nm">${esc(pname(p))}${p.vi ? `<span class="loc" lang="vi">${esc(p.vi)}</span>` : ''}</div>
                <div class="one">${esc(p.one)}</div></div>
              ${rich ? icon('right', 'chev') : ''}
            ${rich ? '</a>' : '</div>'}
          </div></li>`;
      }).join('')}
    </ol>`;
}

export async function renderPlace(v, id) {
  const p = TRIP.places[id];
  if (!p) { v.innerHTML = '<p>장소를 찾지 못했어요.</p>'; return; }
  await loadCredits();
  const day = TRIP.days.find((d) => d.stops.includes(id));
  const walkDots = (n) => `<span class="walk" aria-label="걷기 난이도 ${n}/3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  v.innerHTML = `
    <a class="back" href="#/days/${day?.n || ''}">${icon('left')} DAY ${day?.n || ''} 일정</a>
    ${photo({ ...p, city: p.city || day?.city })}
    <span class="latin muted">${esc(p.kind)}${day ? ` · DAY ${day.n}` : ''}</span>
    <h1>${esc(pname(p))}</h1>
    ${p.vi ? `<p class="sub" lang="vi" style="margin-top:-2px">${esc(p.vi)}</p>` : ''}
    <p class="lead" style="color:var(--ink)">${esc(p.one)}</p>
    ${(p.walk || p.dress || p.incl) ? `<div class="glance">
      ${p.walk ? `<span>${icon('walk')} 걷기 ${walkDots(p.walk)}</span>` : ''}
      ${p.dress ? `<span>${icon('shirt')} ${esc(p.dress)}</span>` : ''}
      ${p.incl ? `<span>${icon('ticket')} ${esc(p.incl)}</span>` : ''}
    </div>` : ''}
    ${p.parent ? `<div class="parent"><b>부모님 메모</b>${esc(p.parent)}</div>` : ''}
    ${(p.body || []).map((x) => `<p>${esc(x)}</p>`).join('')}
    ${p.tips?.length ? `<h2>꿀팁</h2><ul class="dots">${p.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${p.shot ? `<h2>사진 포인트</h2><p>${icon('camera')} ${esc(p.shot)}</p>` : ''}
    <div class="toolrow" style="margin-top:16px">
      ${p.q ? `<a class="tool" href="${mapLink(p.q)}" target="_blank" rel="noopener">${icon('pin')}<span>지도 열기</span></a>` : ''}
      ${p.talk ? toolBtn('talk:' + p.talk) : ''}
      ${toolBtn('stamps')}
    </div>`;
  wireTools(v);
}
