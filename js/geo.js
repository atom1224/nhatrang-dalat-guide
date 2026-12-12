// 장소 좌표와 정차 사이 도로 구간(미리 계산해 실은 값). 호텔 좌표와 호텔 구간은 봉인 파일에 있어요.
import { TRIP } from '../data/trip.js';
import { app } from './app.js';
import * as store from './store.js';
import { legMin } from './map.js';

let gp = null;
export function loadGeo() {
  if (!gp) gp = fetch('data/geo.json').then((r) => r.json()).then((g) => {
    const h = app.priv?.geo;
    if (h) { Object.assign(g.pts, h.pts || {}); Object.assign(g.legs, h.legs || {}); }
    return g;
  });
  gp.catch(() => { gp = null; });
  return gp;
}
let guideP = null;
export function loadGuide() {
  if (!guideP) guideP = import('../data/guide.js').then((m) => m.GUIDE).catch(() => ({}));
  return guideP;
}

const STAY_PIN = { nt: 'hotel-nt', dl: 'hotel-dl' };
const ICON = { 식사: 'food', 쇼핑: 'bag' };

// 그날 지도에 올릴 정차 목록: 전날 묵은 호텔 → 일정 → 그날 밤 호텔(또는 공항)
export function dayPlan(g, n) {
  const d = TRIP.days.find((x) => x.n === n);
  const prev = TRIP.days.find((x) => x.n === n - 1);
  const ids = [];
  if (n >= 2 && n <= 4 && prev && STAY_PIN[prev.stay]) ids.push(STAY_PIN[prev.stay]);
  ids.push(...d.stops);
  if (STAY_PIN[d.stay]) ids.push(STAY_PIN[d.stay]);
  const stamps = store.get('stamps', {});
  let num = 0;
  const stops = ids.map((id) => {
    const p = TRIP.places[id] || (id.startsWith('hotel') ? { kind: '숙소', name: id === 'hotel-nt' ? '나트랑 호텔' : '달랏 호텔', city: id === 'hotel-nt' ? 'sea' : 'pine' } : null);
    if (!p) return null;
    const pt = g.pts[id] || null;
    const hotel = id.startsWith('hotel');
    const win = p.kind === '차창';
    const road = id === 'bus-up' || id === 'bus-down';
    const n2 = hotel || win ? 0 : ++num;
    const name = hotel ? (app.priv?.hotels?.[id === 'hotel-nt' ? 'nhatrang' : 'dalat']?.name || p.name) : p.name;
    const short = hotel ? '호텔' : id.startsWith('cxr') ? '깜란 공항' : p.name.replace(/^(점심|저녁) · /, '').split(' · ')[0].replace(/\s*\(.*?\)/g, '').replace(/ → /, '→');
    return { id, p, pt, n: n2, name, short, hotel, win, road, city: p.city || d.city, icon: hotel ? 'bed' : id.startsWith('cxr') || id === 'cjj' ? 'plane' : ICON[p.kind] || null, done: !!stamps[id] };
  }).filter(Boolean);
  // 구간: 좌표가 있는 정차끼리(차창·길 자체는 빼고) 이어요.
  const seq = stops.filter((s) => s.pt && !s.win && !s.road);
  const lines = [];
  let total = 0;
  for (let i = 0; i < seq.length - 1; i++) {
    const a = seq[i], b = seq[i + 1];
    const L = g.legs[`${a.id}>${b.id}`];
    if (!L) continue;
    a.next = { to: b, ...L };
    b.prev = { from: a, ...L };
    if (!L.agency) total += legMin(L);
    lines.push({ coords: L.g, mid: L.g[Math.floor(L.g.length * (L.agency ? 0.22 : 0.5))], s: L.s, d: L.d, m: legMin(L), from: a.id, to: b.id, agency: L.agency, tail: L.tail });
  }
  const next = stops.find((s) => !s.done && !s.hotel && !s.win && !s.road && s.n);
  return { d, stops, lines, total, next };
}
