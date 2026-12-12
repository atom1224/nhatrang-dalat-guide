import { TRIP } from '../../data/trip.js';
import { SAFETY } from '../../data/safety.js';
import { icon } from '../icons.js';
import * as store from '../store.js';
import { esc, telHref, mapLink, toast } from '../ui.js';
import { app, roleInfo } from '../app.js';
import { memo, wireTools, showBig } from './common.js';

function guide() {
  const g = app.priv?.guide || {};
  const m = memo('guide');
  return { name: g.name || m.name || null, phone: g.phone || m.phone || null };
}
function hotelNow() {
  const h = app.priv?.hotels || {};
  // 3일차 밤만 달랏
  const t = Date.now();
  const dl = t >= Date.parse('2026-12-15T06:00:00+07:00') && t < Date.parse('2026-12-16T12:00:00+07:00');
  const k = dl ? 'dalat' : 'nhatrang';
  return { ...h[k], city: dl ? '달랏' : '나트랑', room: memo('room')[dl ? 'dl' : 'nt'] };
}

export function renderSos(v, sub) {
  if (sub === 'lost') return lost(v);
  if (sub === 'taxi') return taxi(v);
  const S = SAFETY.sos;
  const g = guide();
  const fam = (app.priv?.family || []).filter((f) => f.phone && f.role !== roleInfo().role);
  v.innerHTML = `
    <h1 style="color:var(--chili-600)">비상</h1>
    <a class="lostbtn" href="#/sos/lost">${icon('alert')}<span class="grow"><b>길을 잃었어요</b><span>베트남어로 도움을 청하는 화면</span></span>${icon('right')}</a>
    <h2>전화</h2>
    ${g.phone ? `<a class="call" href="${telHref(g.phone)}">${icon('phone')}<span class="nm">가이드${g.name ? ` · ${esc(g.name)}` : ''}<small>현지 가이드 · 가장 먼저</small></span><span class="no">${esc(g.phone)}</span></a>` : `<button class="call alt" data-memo="guide">${icon('phone')}<span class="nm">가이드 번호 적기<small>버스에서 받아 적으면 여기 전화 버튼이 생겨요</small></span></button>`}
    ${app.priv?.local ? `<a class="call" href="${telHref(app.priv.local.phone)}">${icon('phone')}<span class="nm">현지 비상연락처 · ${esc(app.priv.local.name)}<small>가이드가 안 받을 때 · 카톡 ${esc(app.priv.local.kakao)}</small></span><span class="no">${esc(app.priv.local.phone)}</span></a>` : ''}
    ${fam.map((f) => `<a class="call alt" href="${telHref(f.phone)}">${icon('phone')}<span class="nm">${esc(f.label || f.role)}<small>가족 · 로밍</small></span><span class="no">${esc(f.phone)}</span></a>`).join('')}
    ${S.calls.map((c) => `<a class="call alt" href="${telHref(c.no)}">${icon('phone')}<span class="nm">${esc(c.name)}<small>${esc(c.sub)}</small></span><span class="no">${esc(c.show)}</span></a>`).join('')}
    <div class="grid4">${S.local.map(([n, t]) => `<a class="localcall" href="tel:${n}"><b class="tnum">${n}</b><span>${t}</span></a>`).join('')}</div>
    <p class="sub">${esc(S.localNote)}</p>
    <p class="sub">${esc(S.free)}</p>
    <a class="card linkcard rowlink" href="#/sos/taxi" style="margin-top:12px">${icon('car')}<span class="grow"><b>택시 기사에게 보여 주기</b><span class="sub">호텔 이름·주소를 크게</span></span>${icon('right')}</a>
    <h2>대사관 · 총영사관</h2>
    ${S.missions.map((m) => `<section class="card"><h3>${esc(m.name)}</h3>${m.role ? `<span class="chip chili">${esc(m.role)}</span>` : ''}<p class="sub" style="margin-top:6px" lang="vi">${esc(m.addr)}</p>${m.tel.map(([k, n]) => `<a class="btn small" href="${telHref(n)}" style="margin:4px 6px 0 0">${icon('phone')} ${esc(k)} ${esc(n)}</a>`).join('')}${m.hours ? `<p class="sub" style="margin-top:6px">${esc(m.hours)}</p>` : ''}</section>`).join('')}
    <h2>병원</h2>
    ${S.hospitals.map((h) => `<section class="card"><span class="latin muted">${esc(h.city)}</span><h3>${esc(h.name)}</h3><p class="sub" lang="vi">${esc(h.vi)}<br>${esc(h.addr)}</p><div class="btns" style="margin-top:6px"><a class="btn small" href="${telHref(h.tel)}">${icon('phone')} ${esc(h.tel)}</a>${h.tel2 ? `<a class="btn small" href="${telHref(h.tel2)}">${icon('phone')} ${esc(h.tel2)}</a>` : ''}<a class="btn small" href="${mapLink(h.vi + ' ' + h.addr)}" target="_blank" rel="noopener">${icon('pin')} 지도</a></div><p class="sub" style="margin-top:6px">${esc(h.note)}</p></section>`).join('')}
    <p class="sub">${esc(S.hospitalNote)}</p>
    <h2>이럴 땐</h2>
    ${S.cases.map((c) => `<details class="acc"><summary>${esc(c.t)} ${icon('down', 'chev')}</summary><div class="in"><ol>${c.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div></details>`).join('')}
    <h2>건강 메모</h2>
    <p class="sub">복용약과 알레르기를 각자 적어 두세요. 이 폰에만 저장돼요. 병원에서 보여 주면 돼요.</p>
    <div id="health"></div>`;
  wireTools(v, () => renderSos(v));
  health(v.querySelector('#health'));
}

function health(el) {
  const roles = (app.priv?.family || TRIP.roles.map((role) => ({ role, label: role })));
  const h = store.get('health', {});
  el.innerHTML = roles.map((f) => `<label class="field card" style="display:block"><span><b>${esc(f.label || f.role)}</b></span><textarea rows="2" data-h="${esc(f.role)}" placeholder="예: 혈압약(아침 1알), 페니실린 알레르기">${esc(h[f.role] || '')}</textarea></label>`).join('');
  el.querySelectorAll('[data-h]').forEach((t) => t.onchange = () => { const x = store.get('health', {}); x[t.dataset.h] = t.value.trim(); store.set('health', x); toast('저장했어요'); });
}

function lost(v) {
  const g = guide();
  const h = hotelNow();
  const fam = (app.priv?.family || []).filter((f) => f.phone);
  const missing = !g.phone || !h.name;
  v.innerHTML = `<div class="lostscreen">
    <div class="row"><a class="back" href="#/sos" style="margin:0">${icon('left')} 비상</a></div>
    <p class="lostvi" lang="vi">${esc(TRIP.lostCard.vi)}</p>
    <p class="lostko">${esc(TRIP.lostCard.ko)}</p>
    <div class="lostnums">
      ${g.phone ? `<a href="${telHref(g.phone)}"><span>Hướng dẫn viên · 가이드${g.name ? ` ${esc(g.name)}` : ''}</span><b class="tnum">${esc(g.phone)}</b></a>` : ''}
      ${app.priv?.local ? `<a href="${telHref(app.priv.local.phone)}"><span>Liên lạc khẩn cấp · 현지 비상연락처 ${esc(app.priv.local.name)}</span><b class="tnum">${esc(app.priv.local.phone)}</b></a>` : ''}
      ${fam.map((f) => `<a href="${telHref(f.phone)}"><span>Gia đình · ${esc(f.label || f.role)}</span><b class="tnum">${esc(f.phone)}</b></a>`).join('')}
    </div>
    <div class="losthotel"><span>Khách sạn · 호텔 (${esc(h.city)})</span><b>${esc(h.nameVi || h.name || 'Best Western')}</b>${h.address ? `<span lang="vi">${esc(h.address)}</span>` : ''}${h.room ? `<span>Phòng · 방 ${esc(h.room)}</span>` : ''}</div>
    ${missing ? `<div class="note">${!g.phone ? '가이드 번호가 비어 있어요. 메모지에 적으면 여기 나와요. ' : ''}${!h.name ? '호텔은 확정서를 받으면 채워져요.' : ''}</div>` : ''}
    <div class="note calm"><b>가족 약속</b> 그 자리에서 움직이지 말고 기다려요. 우리가 찾으러 가요.</div>
  </div>`;
}

function taxi(v) {
  const h = hotelNow();
  const ht = app.priv?.hotels || {};
  v.innerHTML = `<a class="back" href="#/sos">${icon('left')} 비상</a><h1>택시 기사에게 보여 주기</h1><p class="lead">화면을 그대로 보여 주세요.</p>
    ${['nhatrang', 'dalat'].map((k) => { const x = ht[k] || {}; return `<section class="taxi" style="margin-bottom:12px"><span class="latin muted">${k === 'nhatrang' ? 'NHA TRANG' : 'ĐÀ LẠT'}</span><p lang="vi" style="margin:4px 0 0">Cho tôi đến khách sạn này.</p><div class="vi">${x.name ? esc(x.nameVi || x.name) : '<span class="pending">확정서를 받으면 채워져요</span>'}</div>${x.address ? `<div class="addr" lang="vi">${esc(x.address)}</div>` : ''}${x.phone ? `<p class="sub tnum" style="margin-top:8px">${esc(x.phone)}</p>` : ''}<div class="btns">${x.name ? `<button class="btn small primary" data-big="${k}">${icon('ext')} 화면 가득 보기</button>` : ''}${x.address ? `<a class="btn small" href="${mapLink((x.nameVi || x.name) + ' ' + x.address)}" target="_blank" rel="noopener">${icon('pin')} 지도</a>` : ''}</div></section>`; }).join('')}
    <p class="sub">이 호텔로 가 주세요 = Cho tôi đến khách sạn này (쪼 또이 덴 칵 싼 나이)</p>`;
  v.querySelectorAll('[data-big]').forEach((b) => b.onclick = () => {
    const x = ht[b.dataset.big];
    showBig(`${x.nameVi || x.name}\n${x.address || ''}`, `이 호텔로 가 주세요 · Cho tôi đến khách sạn này${x.phone ? `<br><span class="sub">${esc(x.phone)}</span>` : ''}`);
  });
}
