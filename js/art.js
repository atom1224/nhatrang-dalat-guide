// 직접 그린 SVG: 잠금 등고선, 날별 삽화, 경로 지도, 두 개의 날씨 단면도.
// 색은 디자인 토큰만 씁니다.

export function contour() {
  let paths = '';
  for (let i = 0; i < 14; i++) {
    const y = 40 + i * 58, a = 18 + (i % 4) * 6;
    paths += `<path d="M-20 ${y} C 120 ${y - a}, 220 ${y + a * 1.6}, 360 ${y - a * .4} S 600 ${y + a}, 820 ${y - a * .8}" />`;
  }
  for (let r = 1; r <= 6; r++) paths += `<ellipse cx="610" cy="210" rx="${r * 34}" ry="${r * 22}" transform="rotate(-18 610 210)"/>`;
  for (let r = 1; r <= 4; r++) paths += `<ellipse cx="120" cy="720" rx="${r * 40}" ry="${r * 26}" transform="rotate(12 120 720)"/>`;
  return `<svg class="contour" viewBox="0 0 800 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="#DCEBE4" stroke-width="1.2">${paths}</svg>`;
}

// 날별 삽화(가로 16:7). 단순한 면과 선, 팔레트 3~4색.
const ART = {
  // 1일차: 달 아래 밤 비행기
  1: `<rect width="320" height="140" fill="#12261F"/>
      <circle cx="248" cy="44" r="20" fill="#FCEBCB"/><circle cx="257" cy="38" r="18" fill="#12261F"/>
      <g fill="#FCEBCB" opacity=".8"><circle cx="40" cy="30" r="1.4"/><circle cx="92" cy="18" r="1"/><circle cx="150" cy="40" r="1.3"/><circle cx="196" cy="22" r="1"/><circle cx="290" cy="90" r="1.2"/><circle cx="66" cy="70" r="1"/></g>
      <path d="M40 96 Q 150 60 250 72" stroke="#F0A83A" stroke-width="1.5" stroke-dasharray="4 6" fill="none"/>
      <g transform="translate(118 76) rotate(-14)"><path d="M0 0 L44 0 Q52 0 52 4 Q52 8 44 8 L0 8 Z" fill="#F0A83A"/><path d="M18 1 L10 -14 L16 -14 L30 1Z M18 7 L10 20 L16 20 L30 7Z M2 1 L-4 -7 L1 -7 L8 1Z" fill="#F0A83A"/></g>
      <path d="M0 126 L320 126 L320 140 L0 140Z" fill="#1F4D3F"/>
      <g fill="#F0A83A">${[...Array(16)].map((_, i) => `<rect x="${8 + i * 20}" y="130" width="8" height="2" rx="1"/>`).join('')}</g>`,
  // 2일차: 바다와 언덕 위 백불상
  2: `<rect width="320" height="140" fill="#D6EEF0"/>
      <circle cx="262" cy="36" r="16" fill="#F0A83A"/>
      <path d="M0 98 Q 60 52 120 70 Q 160 82 190 98Z" fill="#1F4D3F"/>
      <g fill="#FFFFFF"><path d="M74 70 h36 l-3 -5 h-30z"/><path d="M78 65 C 78 54, 84 50, 92 50 C 100 50, 106 54, 106 65 Z"/><path d="M86 52 q6 4 12 0 l-1 -3 h-10z"/><circle cx="92" cy="44" r="5.5"/><circle cx="92" cy="37.5" r="2"/></g>
      <path d="M0 98 H320 V140 H0Z" fill="#0E8A96"/>
      <path d="M0 108 q 20 -6 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0" stroke="#D6EEF0" stroke-width="2" fill="none"/>
      <path d="M30 124 q 20 -6 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0" stroke="#D6EEF0" stroke-width="1.5" fill="none" opacity=".7"/>
      <g transform="translate(220 92)"><path d="M0 0 h34 l-6 8 h-22z" fill="#12261F"/><path d="M16 0 v-20 l12 16z" fill="#FFFFFF"/></g>`,
  // 3일차: 솔숲 산길과 짚차
  3: `<rect width="320" height="140" fill="#DCEBE4"/>
      <path d="M0 80 L60 34 L110 70 L170 22 L240 76 L290 46 L320 64 V140 H0Z" fill="#2F7A62"/>
      <path d="M0 104 Q 90 76 160 98 T 320 92 V140 H0Z" fill="#1F4D3F"/>
      ${[[22,96],[44,92],[262,88],[284,86],[300,92]].map(([x, y]) => `<path d="M${x} ${y} l9 -26 l9 26z" fill="#12261F"/>`).join('')}
      <path d="M70 140 Q 150 112 210 120 T 320 108" stroke="#FCEBCB" stroke-width="7" fill="none"/>
      <g transform="translate(150 98)"><rect x="0" y="0" width="38" height="14" rx="3" fill="#F0A83A"/><rect x="6" y="-9" width="22" height="10" rx="2" fill="#F0A83A"/><rect x="10" y="-7" width="7" height="6" fill="#DCEBE4"/><circle cx="8" cy="15" r="5" fill="#12261F"/><circle cx="30" cy="15" r="5" fill="#12261F"/></g>`,
  // 4일차: 케이블카와 구불구불한 집
  4: `<rect width="320" height="140" fill="#FCEBCB"/>
      <path d="M0 110 Q 80 84 160 100 T 320 96 V140 H0Z" fill="#2F7A62"/>
      <line x1="0" y1="30" x2="320" y2="70" stroke="#12261F" stroke-width="1.5"/>
      <g transform="translate(96 42)"><line x1="10" y1="0" x2="10" y2="8" stroke="#12261F" stroke-width="1.5"/><rect x="0" y="8" width="20" height="16" rx="3" fill="#C0392B"/><rect x="3" y="11" width="14" height="6" rx="1" fill="#FCEBCB"/></g>
      <g transform="translate(206 56)"><line x1="10" y1="0" x2="10" y2="8" stroke="#12261F" stroke-width="1.5"/><rect x="0" y="8" width="20" height="16" rx="3" fill="#0E8A96"/><rect x="3" y="11" width="14" height="6" rx="1" fill="#FCEBCB"/></g>
      <path d="M232 120 C 226 96 246 92 240 76 C 236 66 252 62 256 74 C 262 90 276 84 280 100 C 284 112 292 116 296 120Z" fill="#9A5B06"/>
      <circle cx="252" cy="96" r="4" fill="#FCEBCB"/><circle cx="268" cy="104" r="3" fill="#FCEBCB"/>
      <path d="M244 82 q 8 -10 14 0" stroke="#1F4D3F" stroke-width="3" fill="none"/>`,
  // 5일차: 일출과 활주로
  5: `<rect width="320" height="140" fill="#FCEBCB"/>
      <circle cx="160" cy="96" r="34" fill="#F0A83A"/>
      <path d="M0 96 H320 V140 H0Z" fill="#1F4D3F"/>
      <path d="M120 140 L150 96 H170 L200 140Z" fill="#12261F"/>
      <g fill="#FCEBCB">${[0,1,2,3].map((i) => `<rect x="${158}" y="${102 + i * 9}" width="4" height="${4 + i}" rx="1"/>`).join('')}</g>
      <g transform="translate(40 40) rotate(8)"><path d="M0 0 L40 0 Q48 0 48 4 Q48 8 40 8 L0 8 Z" fill="#12261F"/><path d="M16 1 L9 -12 L14 -12 L27 1Z M16 7 L9 18 L14 18 L27 7Z" fill="#12261F"/></g>`,
  // 출발 전: 여권과 탑승권
  0: `<rect width="320" height="140" fill="#DCEBE4"/>
      <g transform="translate(92 24) rotate(-6)"><rect width="74" height="96" rx="6" fill="#1F4D3F"/><circle cx="37" cy="40" r="14" fill="none" stroke="#F0A83A" stroke-width="2"/><path d="M23 40 h28 M37 26 q 8 14 0 28 q -8 -14 0 -28" stroke="#F0A83A" stroke-width="1.5" fill="none"/><rect x="18" y="70" width="38" height="4" rx="2" fill="#F0A83A"/></g>
      <g transform="translate(150 40) rotate(5)"><rect width="104" height="56" rx="8" fill="#FFFFFF"/><rect width="104" height="10" rx="4" fill="#F0A83A"/><line x1="74" y1="14" x2="74" y2="54" stroke="#DDE4E0" stroke-width="2" stroke-dasharray="3 3"/><rect x="10" y="22" width="22" height="8" rx="2" fill="#12261F"/><rect x="42" y="22" width="22" height="8" rx="2" fill="#12261F"/><rect x="10" y="38" width="54" height="4" rx="2" fill="#DDE4E0"/></g>`,
  6: null,
};
ART[6] = ART[5];

export function dayArt(n, label = '') {
  const a = ART[n] ?? ART[0];
  return `<svg viewBox="0 0 320 140" class="art" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">${a}</svg>`;
}

// 경로 지도(개략도): 청주 → 깜란 → 나트랑 ↔ 달랏
export function routeMap(active = 0) {
  const on = (n) => (active === n ? 1 : .35);
  // 청주는 나트랑의 북동쪽: 오른쪽 위. 비행선은 바다 쪽(해안선 동쪽)으로만 지나가요.
  return `<svg viewBox="0 0 340 220" class="section-svg" role="img" aria-label="경로: 북동쪽 청주에서 깜란 공항으로 날아가, 나트랑과 달랏을 거쳐 다시 깜란에서 청주로">
    <rect width="340" height="220" rx="14" fill="var(--surface)"/>
    <path d="M246 214 Q 240 178 230 150 Q 214 122 220 96 Q 228 62 210 22" stroke="var(--line)" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M304 30 C 318 84, 300 140, 236 150" stroke="var(--lantern-400)" stroke-width="2" stroke-dasharray="5 6" fill="none" opacity="${active <= 1 || active === 5 ? 1 : .5}"/>
    <path d="M232 150 L 222 118" stroke="var(--sea-500)" stroke-width="4" stroke-linecap="round" opacity="${on(2) > .5 || active === 1 ? 1 : .5}"/>
    <path d="M222 118 C 184 142, 140 118, 96 148" stroke="var(--lantern-400)" stroke-width="4" stroke-linecap="round" fill="none" opacity="${active === 3 || active === 4 ? 1 : .5}"/>
    <g font-family="inherit">
      <circle cx="304" cy="30" r="7" fill="var(--lantern-400)"/><text x="292" y="34" text-anchor="end" font-size="12" font-weight="700" fill="var(--ink)">청주 CJJ</text>
      <text x="296" y="74" text-anchor="end" font-size="10" fill="var(--ink-2)">비행 약</text><text x="296" y="87" text-anchor="end" font-size="10" fill="var(--ink-2)">5시간 20분</text>
      <circle cx="232" cy="150" r="6" fill="var(--surface)" stroke="var(--lantern-700)" stroke-width="3"/><text x="244" y="176" font-size="11" fill="var(--ink-2)">깜란 CXR</text>
      <circle cx="222" cy="118" r="9" fill="var(--sea-500)" opacity="${active === 2 || active === 4 ? 1 : .75}"/><text x="206" y="100" text-anchor="end" font-size="13" font-weight="800" fill="var(--ink)">나트랑</text>
      <circle cx="96" cy="148" r="9" fill="var(--pine-500)" opacity="${active === 3 ? 1 : .75}"/><text x="72" y="176" font-size="13" font-weight="800" fill="var(--ink)">달랏</text>
      <text x="72" y="190" font-size="10" fill="var(--ink-2)">해발 약 1,500m</text>
      <text x="112" y="158" font-size="10" fill="var(--ink-2)">버스 약 3시간 30분</text>
    </g>
    <text x="16" y="208" font-size="9" fill="var(--ink-3)">개략도 · 축척과 방향은 대략이에요</text>
  </svg>`;
}

// 두 개의 날씨 단면도
export function twoWeather(nt, dl) {
  return `<svg viewBox="0 0 340 220" class="section-svg" role="img" aria-label="해수면의 나트랑과 해발 약 1,500미터 달랏의 기온 비교">
    <rect width="340" height="220" rx="14" fill="var(--surface)"/>
    <path d="M0 176 L70 176 C 110 170, 130 120, 170 96 C 196 80, 210 84, 230 60 L 252 30 L 270 52 C 290 64, 320 70, 340 72 V220 H0Z" fill="var(--pine-100)"/>
    <path d="M0 176 H70 V220 H0Z" fill="var(--sea-100)"/>
    <path d="M0 178 q 9 -4 18 0 t 18 0 t 18 0 t 18 0" stroke="var(--sea-500)" stroke-width="1.5" fill="none"/>
    <circle cx="44" cy="160" r="6" fill="var(--sea-500)"/>
    <text x="16" y="40" font-size="13" font-weight="800" fill="var(--ink)">나트랑</text>
    <text x="16" y="56" font-size="10" fill="var(--ink-2)">해수면</text>
    <text x="16" y="86" font-size="22" font-weight="800" fill="var(--sea-700)">${nt.hi}°</text><text x="60" y="86" font-size="13" fill="var(--ink-2)">/ ${nt.lo}°</text>
    <text x="16" y="104" font-size="10" fill="var(--ink-2)">반팔 · 얇은 바지</text>
    <line x1="44" y1="110" x2="44" y2="150" stroke="var(--line)" stroke-dasharray="3 3"/>
    <circle cx="200" cy="80" r="6" fill="var(--pine-500)"/>
    <text x="150" y="132" font-size="13" font-weight="800" fill="var(--ink)">달랏</text>
    <text x="150" y="148" font-size="10" fill="var(--ink-2)">해발 약 1,500m</text>
    <text x="150" y="176" font-size="22" font-weight="800" fill="var(--pine-700)">${dl.hi}°</text><text x="194" y="176" font-size="13" fill="var(--ink-2)">/ ${dl.lo}°</text>
    <text x="150" y="194" font-size="10" fill="var(--ink-2)">긴팔 · 얇은 패딩이나 바람막이</text>
    <path d="M252 30 l -4 -10 l 8 0z" fill="var(--lantern-700)"/>
    <text x="262" y="22" font-size="10" font-weight="700" fill="var(--ink)">랑비앙 레이더 언덕</text>
    <text x="262" y="35" font-size="10" fill="var(--ink-2)">1,929m · 더 춥고 바람</text>
    <text x="16" y="212" font-size="9" fill="var(--ink-3)">12월 중순 평년 기준 · 단면은 개략도</text>
  </svg>`;
}
