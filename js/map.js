// 오늘 지도: 저장소에 실은 OSM 벡터 타일(PMTiles)을 MapLibre로 그려요. 인터넷이 없어도 떠요.
// 지도 라이브러리와 타일은 지도를 처음 열 때만 불러와요.
import { icon } from './icons.js';
import { esc } from './ui.js';

const GLYPH_OK = new Set(['0-255', '256-511', '768-1023', '7680-7935', '8192-8447']);
let libP = null;
const live = new Set(); // 열려 있는 지도(화면을 떠나면 모두 끔)

function script(src) {
  return new Promise((res, rej) => { const e = document.createElement('script'); e.src = src; e.onload = res; e.onerror = rej; document.head.appendChild(e); });
}
export function loadMapLib() {
  if (libP) return libP;
  libP = (async () => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/maplibre-gl.css'; document.head.appendChild(css);
    await Promise.all([script('vendor/maplibre-gl.js'), script('vendor/pmtiles.js')]);
    const [style, blob] = await Promise.all([fetch('vendor/map/style.json').then((r) => r.json()), fetch('vendor/map/trip.pmtiles').then((r) => r.blob())]);
    const proto = new window.pmtiles.Protocol();
    proto.add(new window.pmtiles.PMTiles(new window.pmtiles.FileSource(new File([blob], 'trip'))));
    window.maplibregl.addProtocol('pmtiles', proto.tile);
    style.sources.protomaps.url = 'pmtiles://trip';
    style.glyphs = location.origin + location.pathname.replace(/[^/]*$/, '') + 'vendor/map/glyphs/{fontstack}/{range}.pbf';
    return style;
  })();
  libP.catch(() => { libP = null; });
  return libP;
}

// 화면을 떠나면 지도와 위치 추적을 모두 꺼요(배터리).
export function stopMaps() { live.forEach((m) => m.destroy()); live.clear(); }

const transformRequest = (url, type) => {
  if (type === 'Glyphs') {
    const m = url.match(/glyphs\/([^/]+)\/(\d+-\d+)\.pbf/);
    if (m) {
      const stack = decodeURIComponent(m[1]).split(',')[0].replace(/\s/g, '');
      const dir = ['NotoSansRegular', 'NotoSansMedium', 'NotoSansItalic'].includes(stack) ? stack : 'NotoSansRegular';
      return { url: GLYPH_OK.has(m[2]) ? url.replace(/glyphs\/.*$/, `glyphs/${dir}/${m[2]}.pbf`) : url.replace(/glyphs\/.*$/, 'glyphs/empty.pbf') };
    }
  }
  return { url };
};

// 시내 보기에서 보이는 물 이름(좌표는 지도에서 물 위인지 눈으로 확인한 자리)
const WATER = [
  { t: '바다', lon: 109.2175, lat: 12.236, z: 10.5 },
  { t: '까이강', lon: 109.1836, lat: 12.2625, z: 11 },
  { t: '쑤언흐엉 호수', lon: 108.4455, lat: 11.9425, z: 11.8 },
  { t: '뚜옌럼 호수', lon: 108.428, lat: 11.888, z: 11 },
];

export const BOX = {
  all: null,
  nt: [[109.17, 12.19], [109.235, 12.29]],
  dl: [[108.40, 11.90], [108.50, 12.06]],
  // 달랏 시내만(기차역·대성당·야시장·호텔·크레이지 하우스·바오다이)
  dlc: [[108.426, 11.926], [108.472, 11.955]],
};

function circle(lon, lat, r) {
  const pts = [], k = r / 111320;
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push([lon + (k * Math.cos(a)) / Math.cos((lat * Math.PI) / 180), lat + k * Math.sin(a)]); }
  return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [pts] } };
}

// opts: { el, pins:[{id,lat,lon,n,kind,label,state,city}], lines:[{coords,label,mid}], onPin(id), fit }
export async function makeMap(opts) {
  const style = await loadMapLib();
  const gl = window.maplibregl;
  const map = new gl.Map({ container: opts.el, style, attributionControl: false, transformRequest, maxZoom: 17.5, minZoom: 7, dragRotate: false, pitchWithRotate: false, cooperativeGestures: false });
  map.touchZoomRotate.disableRotation();
  map.addControl(new gl.AttributionControl({ compact: true, customAttribution: '© OpenStreetMap contributors · Protomaps' }), 'bottom-left');
  const markers = [], waters = [];
  let me = null, watch = null, dead = false;
  const ctl = {
    map,
    destroy() { dead = true; if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; try { map.remove(); } catch {} },
    fit(b) { if (b) map.fitBounds(b, { padding: { top: 100, bottom: 40, left: 44, right: 52 }, duration: 600, maxZoom: 15.5 }); },
    focus(id) { const p = opts.pins.find((x) => x.id === id); if (p) map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 14.5), duration: 600 }); markers.forEach((m) => m.getElement().classList.toggle('sel', m._pid === id)); setTimeout(ctl.tidy, 650); },
    locate,
    stopLocate() { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; },
  };
  live.add(ctl);
  await new Promise((res) => map.on('load', res));
  if (dead) return ctl;
  // 도로를 따라가는 선
  map.addSource('legs', { type: 'geojson', data: { type: 'FeatureCollection', features: (opts.lines || []).filter((l) => !l.noLine).map((l) => ({ type: 'Feature', properties: { k: l.kind || 'bus' }, geometry: { type: 'LineString', coordinates: l.coords } })) } });
  map.addLayer({ id: 'legs-case', type: 'line', source: 'legs', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 7 } });
  map.addLayer({ id: 'legs', type: 'line', source: 'legs', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#C9852A', 'line-width': 4 } });
  map.addSource('acc', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'acc', type: 'fill', source: 'acc', paint: { 'fill-color': '#2F6FED', 'fill-opacity': 0.12 } });
  // 바다·강·호수 이름(바탕 지도 글꼴에 한글이 없어서 따로 얹어요)
  WATER.forEach((w) => {
    const e = document.createElement('div'); e.className = 'wlbl'; e.textContent = w.t; e.setAttribute('aria-hidden', 'true');
    new gl.Marker({ element: e }).setLngLat([w.lon, w.lat]).addTo(map); waters.push([e, w.z || 11.5, [w.lon, w.lat]]);
  });
  // 구간 시간 표지
  const tags = [];
  (opts.lines || []).forEach((l) => {
    if (!l.label || !l.mid) return;
    const e = document.createElement('div'); e.className = 'legtag'; e.textContent = l.label;
    tags.push({ l, m: new gl.Marker({ element: e }).setLngLat(l.mid).addTo(map) });
  });
  // 핀(+ 우리 장소 이름)
  opts.pins.forEach((p) => {
    const e = document.createElement('button');
    e.className = `pin city-${p.city || 'move'} ${p.kind || ''} ${p.state || ''}`;
    e.innerHTML = (p.state === 'done' ? icon('check') : p.icon ? icon(p.icon) : p.n ? `<b>${p.n}</b>` : '') + (p.short ? `<span class="pl">${esc(p.short)}</span>` : '');
    e.onclick = (ev) => { ev.stopPropagation(); opts.onPin && opts.onPin(p.id); };
    const m = new gl.Marker({ element: e }).setLngLat([p.lon, p.lat]).addTo(map); m._pid = p.id; m._p = p; markers.push(m); e.setAttribute('aria-label', p.label);
  });
  // 겹치지 않게: 구간 표지는 핀을 피해 선 위 다른 자리로, 이름표는 앞 순서가 이겨요.
  const tidy = () => {
    if (dead) return;
    const z = map.getZoom();
    const pts = markers.map((m) => map.project(m.getLngLat()));
    const placed = [];
    const W = opts.el.clientWidth, H = opts.el.clientHeight;
    // 지도 위에 떠 있는 칩·버튼 자리(표지·이름표가 그 밑에 숨지 않게)
    const mr = opts.el.getBoundingClientRect();
    const over = [...(opts.el.parentElement?.querySelectorAll('.mapbar .chip, .mapbar .btn') || [])].map((e) => e.getBoundingClientRect())
      .filter((r) => r.width).map((r) => ({ x0: r.left - mr.left - 4, x1: r.right - mr.left + 4, y0: r.top - mr.top - 4, y1: r.bottom - mr.top + 4 }));
    const hitOver = (x0, x1, y0, y1) => over.some((b) => x0 < b.x1 && x1 > b.x0 && y0 < b.y1 && y1 > b.y0);
    waters.forEach(([e, mz, ll]) => {
      if (z < mz) { e.style.visibility = 'hidden'; return; }
      const q = map.project(ll), hw = (e.offsetWidth || 60) / 2, hh = 9;
      const hit = pts.some((p) => Math.abs(p.x - q.x) < hw + 16 && Math.abs(p.y - q.y) < hh + 16) || hitOver(q.x - hw, q.x + hw, q.y - hh, q.y + hh);
      e.style.visibility = hit ? 'hidden' : '';
    });
    tags.forEach(({ l, m }) => {
      const c = l.coords, n = c.length, el = m.getElement();
      const a = map.project(c[0]), b = map.project(c[n - 1]);
      // 두 정차가 화면에서 거의 붙어 있으면 숨겨요(가까이 확대하면 보여요).
      if (!l.agency && Math.hypot(a.x - b.x, a.y - b.y) < 44) { el.style.visibility = 'hidden'; return; }
      el.style.visibility = '';
      const hw = (el.offsetWidth || 50) / 2 + 2, hh = 12;
      const fs = [0.5]; for (let k = 1; k <= 9; k++) fs.push(0.5 - k * 0.05, 0.5 + k * 0.05);
      const cand = [l.mid, ...fs.map((f) => c[Math.round(f * (n - 1))]), ...c]; // 마지막엔 선의 모든 점(수백 개 안쪽)
      let best = null, bs = -1e9;
      for (const ll of cand) {
        const q = map.project(ll);
        if (q.x < hw || q.x > W - hw || q.y < hh || q.y > H - hh || hitOver(q.x - hw, q.x + hw, q.y - hh, q.y + hh)) continue;
        const sc = Math.min(999, ...pts.map((p) => Math.max(Math.abs(p.x - q.x) - hw - 17, Math.abs(p.y - q.y) - hh - 17)),
          ...placed.map((p) => Math.max(Math.abs(p.x - q.x) - hw - p.hw, Math.abs(p.y - q.y) - 2 * hh)));
        if (sc > bs) { bs = sc; best = { ll, q }; }
        if (sc > 3) break;
      }
      // 빈자리가 없으면 겹쳐 놓지 않고 숨겨요(확대하면 다시 보여요). 버스 구간 표지는 늘 보여요.
      if (best && (bs >= -3 || l.agency)) { m.setLngLat(best.ll); best.q.hw = hw; placed.push(best.q); } else el.style.visibility = 'hidden';
    });
    // 이름표: 다음 장소·선택한 장소 먼저, 그다음 번호 순
    const order = markers.slice().sort((a, b) => rank(a) - rank(b));
    const boxes = pts.map((p) => ({ x0: p.x - 15, x1: p.x + 15, y0: p.y - 15, y1: p.y + 15 }));
    placed.forEach((q) => boxes.push({ x0: q.x - q.hw, x1: q.x + q.hw, y0: q.y - 12, y1: q.y + 12 }));
    order.forEach((m) => {
      const lb = m.getElement().querySelector('.pl'); if (!lb) return;
      lb.style.visibility = 'hidden'; lb.classList.remove('left');
      const p = map.project(m.getLngLat()), w = lb.offsetWidth || 60, h = 20;
      const R = { x0: p.x + 18, x1: p.x + 20 + w, y0: p.y - h / 2, y1: p.y + h / 2 };
      const L = { x0: p.x - 20 - w, x1: p.x - 18, y0: p.y - h / 2, y1: p.y + h / 2 };
      const own = () => boxes.filter((b) => !(Math.abs((b.x0 + b.x1) / 2 - p.x) < 1 && Math.abs((b.y0 + b.y1) / 2 - p.y) < 1));
      const free = (r) => r.x0 >= 2 && r.x1 <= W - 2 && !hitOver(r.x0, r.x1, r.y0, r.y1) && !own().some((b) => r.x0 < b.x1 && r.x1 > b.x0 && r.y0 < b.y1 && r.y1 > b.y0);
      if (free(R)) { lb.style.visibility = ''; boxes.push(R); } else if (free(L)) { lb.style.visibility = ''; lb.classList.add('left'); boxes.push(L); }
    });
  };
  const rank = (m) => (m.getElement().classList.contains('sel') ? -2 : m._p.state === 'next' ? -1 : m._p.n || (m._p.kind === 'hotel' ? 50 : 40));
  map.on('moveend', tidy);
  ctl.tidy = tidy;
  if (opts.fit) ctl.fit(opts.fit); else tidy();
  setTimeout(tidy, 50);
  return ctl;

  // 내 위치: 파란 점 + 정확도 원 (+ 방향). 지도가 보일 때만 켜요.
  function locate(onFix, onErr) {
    if (!('geolocation' in navigator)) { onErr && onErr({ code: 0 }); return; }
    if (watch != null) return;
    watch = navigator.geolocation.watchPosition((pos) => {
      if (dead) return;
      const { latitude: lat, longitude: lon, accuracy, heading } = pos.coords;
      if (!me) {
        const e = document.createElement('div'); e.className = 'me'; e.innerHTML = '<i class="hd"></i><span></span>';
        me = new gl.Marker({ element: e }).setLngLat([lon, lat]).addTo(map);
      } else me.setLngLat([lon, lat]);
      const hd = me.getElement().querySelector('.hd');
      if (heading != null && !Number.isNaN(heading)) { hd.style.display = 'block'; hd.style.transform = `rotate(${heading}deg)`; } else hd.style.display = 'none';
      const src = map.getSource('acc'); if (src) src.setData({ type: 'FeatureCollection', features: [circle(lon, lat, Math.min(accuracy || 0, 2000))] });
      onFix && onFix(pos.coords);
    }, (err) => { watch = null; onErr && onErr(err); }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
  }
}

// 지도를 못 그릴 때(WebGL 없음 등) 쓰는 약도: 도로 선과 핀만 SVG로.
export function sketchSvg(pins, lines) {
  const pts = [...pins.map((p) => [p.lon, p.lat]), ...lines.flatMap((l) => l.coords)];
  if (!pts.length) return '';
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const W = 340, H = 240, pad = 20, k = Math.min((W - 2 * pad) / (x1 - x0 || 1e-3), (H - 2 * pad) / (y1 - y0 || 1e-3));
  const X = (x) => pad + (x - x0) * k, Y = (y) => H - pad - (y - y0) * k;
  return `<svg viewBox="0 0 ${W} ${H}" class="section-svg" role="img" aria-label="약도"><rect width="${W}" height="${H}" rx="14" fill="var(--surface)"/>
    ${lines.map((l) => `<polyline points="${l.coords.map((c) => `${X(c[0]).toFixed(1)},${Y(c[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--lantern-400)" stroke-width="3" stroke-linejoin="round"/>`).join('')}
    ${pins.map((p) => `<g><circle cx="${X(p.lon)}" cy="${Y(p.lat)}" r="9" fill="var(--sea-500)"/><text x="${X(p.lon)}" y="${Y(p.lat) + 4}" font-size="10" text-anchor="middle" fill="#fff" font-weight="700">${esc(String(p.n || ''))}</text></g>`).join('')}
    <text x="12" y="${H - 8}" font-size="9" fill="var(--ink-3)">약도 · 지도를 불러오지 못했어요</text></svg>`;
}

// 거리(m)
export function dist(a, b) {
  const R = 6371000, t = Math.PI / 180;
  const dLat = (b.lat - a.lat) * t, dLon = (b.lon - a.lon) * t;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
// 구간 시간(분): 구글 지도 자동차 기준 값(gm)이 있으면 그것, 없으면 OSRM 값. 5분 단위 반올림, 최소 5분.
export function legMin(L) { const m = L.gm != null ? L.gm : L.s / 60; return Math.max(5, Math.round(m / 5) * 5); }
export const LEG_NOTE = '구간 시간은 구글 지도 자동차 기준이에요(그 요일·시간대의 보통 소요 시간). 교통 상황에 따라 달라져요.';
export function minText(m) { const h = Math.floor(m / 60), r = m % 60; return h ? `${h}시간${r ? ` ${r}분` : ''}` : `${m}분`; }
// "차로 약 N분": 5분 단위, 30분 넘으면 시간
export function carTime(sec) {
  const m = Math.max(5, Math.round(sec / 60 / 5) * 5);
  if (m <= 30) return `약 ${m}분`;
  const h = Math.floor(m / 60), r = m % 60;
  return `약 ${h ? `${h}시간 ` : ''}${r ? `${r}분` : ''}`.trim();
}
export function km(m) { return m < 1000 ? `${Math.round(m / 10) * 10}m` : m < 100000 ? `${String(+(m / 1000).toFixed(1))}km` : `${Math.round(m / 1000)}km`; }
