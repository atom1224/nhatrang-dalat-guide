// 지금 시각과 여행 구간. ?now=2026-12-14T10:00:00+07:00 으로 시험할 수 있어요.
import { TRIP } from '../data/trip.js';

let offset = 0;
const q = new URLSearchParams(location.search).get('now');
if (q) { const t = Date.parse(q); if (!isNaN(t)) offset = t - Date.now(); }
export const testing = !!q;
export const now = () => new Date(Date.now() + offset);

// 하루 구간: TRIP.days[i].until 까지가 그날. 0 = 출발 전, 6 = 여행 뒤.
export function dayIndex(t = now()) {
  if (t < new Date(TRIP.startsAt)) return 0;
  for (const d of TRIP.days) if (t < new Date(d.until)) return d.n;
  return 6;
}

const fmtTZ = (tz) => new Intl.DateTimeFormat('ko-KR', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
export const clockKR = (t = now()) => fmtTZ('Asia/Seoul').format(t);
export const clockVN = (t = now()) => fmtTZ('Asia/Ho_Chi_Minh').format(t);
export function hhmm(iso, tz) { return fmtTZ(tz).format(new Date(iso)); }

export function left(ms) {
  if (ms <= 0) return '지금';
  const m = Math.round(ms / 60000);
  if (m < 60) return `${m}분 남음`;
  const h = Math.floor(m / 60), r = m % 60;
  if (h < 48) return r ? `${h}시간 ${r}분 남음` : `${h}시간 남음`;
  return `${Math.floor(h / 24)}일 남음`;
}

// 한국 날짜 기준 D-day
export function dday(t = now()) {
  const kr = (d) => new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(d) + 'T00:00:00Z');
  return Math.round((kr(new Date(TRIP.startsAt)) - kr(t)) / 86400000);
}
