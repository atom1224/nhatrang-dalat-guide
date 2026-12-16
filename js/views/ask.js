// 물어보기: 사진 찍어 묻기 · 말로 부탁하기 · 궁금한 것 묻기.
// 부모님이 빈 입력창 앞에서 멈추지 않게, 버튼을 누르면 일이 끝나는 화면으로 만들어요.
// - 자주 쓰는 말은 미리 번역해 둔 카드(0초, 인터넷 없이)로 바로 보여 주고, 없는 말만 AI(중계 서버)를 거쳐요.
// - 모델에는 가족 이름·전화·예약번호·방 번호·좌표를 보내지 않아요. 프롬프트를 만들 때 봉인 정보는 읽지 않아요
//   (봉인 정보에서 읽는 건 중계 주소와 호출 토큰뿐).
import { TRIP } from '../../data/trip.js';
import { SAFETY } from '../../data/safety.js';
import { app } from '../app.js';
import * as store from '../store.js';
import { icon } from '../icons.js';
import { esc, fmt, toast } from '../ui.js';
import { now, dayIndex } from '../time.js';
import { showBig, showPhrase, findPhrase } from './common.js';
import { rates } from './tools.js';
import { momentIndex } from './now.js';
import { loadGuide } from '../geo.js';
import { voiceButton, viNum } from '../audio.js';
import { foodLines, mealDishLines, mealOf } from './food.js';
import { DISHES, WARN } from '../../data/food.js';

export const aiReady = () => !!(app.priv?.ai?.relay && app.priv?.ai?.token);
const SID = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)).replace(/[^A-Za-z0-9-]/g, '').slice(0, 40);
const PAPAGO = (q) => `https://papago.naver.com/?sk=ko&tk=vi&st=${encodeURIComponent(q || '')}`;

// ---------------- 준비된 카드 찾기 ----------------
const allPhrases = () => TRIP.phrases.flatMap((c) => c.items.map((p) => ({ ...p, cat: c.cat })));
const norm = (s) => String(s || '').replace(/\(.*?\)/g, '').replace(/[\s.,!?~·'"“”]/g, '')
  .replace(/(해주실래요|해주세요|해줘요|해줄래요|주실래요|주세요|줘요|줄래요|부탁해요|부탁합니다|해요|예요|이에요|요)$/u, '');
function bigrams(s) { const a = []; for (let i = 0; i < s.length - 1; i++) a.push(s.slice(i, i + 2)); return a; }
function sim(a, b) {
  if (!a || !b) return 0; if (a === b) return 1;
  const x = bigrams(a), y = bigrams(b); if (!x.length || !y.length) return 0;
  let n = 0; const yy = [...y]; x.forEach((g) => { const i = yy.indexOf(g); if (i >= 0) { n++; yy.splice(i, 1); } });
  return (2 * n) / (x.length + y.length);
}
export function matchPhrase(q) {
  const k = norm(q); if (k.length < 2) return null;
  let best = null, bs = 0;
  for (const p of allPhrases()) for (const alt of String(p.ko).split(/[·]/)) {
    const s = sim(k, norm(alt)); if (s > bs) { bs = s; best = p; }
  }
  return bs >= 0.86 ? best : null;
}

// ---------------- 상황별 "지금 쓸 만한 것" ----------------
const CHIPS = {
  eat: { t: '식당', a: [['photo', '메뉴판 찍어 읽기']], p: ['cilantro', 'nospicy', 'water', 'recommend', 'bill', 'toilet'] },
  shop: { t: '시장·쇼핑', a: [['photo', '이거 뭐예요? 사진으로']], p: ['howmuch', 'writeprice', 'discount', 'look', 'card'] },
  room: { t: '호텔', a: [['say', '프런트에 부탁하기']], p: ['towel', 'aircon', 'wifi', 'water2', 'wake', 'clean'] },
  massage: { t: '마사지', a: [], p: ['soft', 'hard', 'hurt', 'shoulder', 'cold', 'tip'] },
  temple: { t: '관광지', a: [['ask', '여기는 뭐가 유명해요?']], p: ['photo', 'canphoto', 'toilet', 'howmuch'] },
  bus: { t: '버스·이동', a: [], p: ['carsick', 'toilet', 'stop', 'slow'] },
  air: { t: '공항', a: [], p: ['counter', 'gate', 'baggage', 'exchange', 'toilet'] },
};
export function situation(t = now()) {
  const day = dayIndex(t);
  if (day < 1 || day > 5) return { key: 'air', m: null, day };
  const { idx, list } = momentIndex(day, t);
  const m = list[idx];
  return { key: momentKey(m, day), m, day, place: m?.place && TRIP.places[m.place] ? m.place : null };
}
// 순간 하나가 어떤 묶음인지(물어보기 칩과 지금 화면 버튼이 같이 써요)
const HOTEL_RE = /호텔|체크인|체크아웃|숙소|잠자리|쉬어요|자기 전|방 나서|조식|자유시간|오늘 뭐 입지|돌아오지 않아요/;
export function momentKey(m, day) {
  if (!m) return 'temple';
  if (day >= 5 || /\+09:00$/.test(m.at || '')) return 'air'; // 한국·귀국 날
  const p = TRIP.places[m.place];
  if (p?.kind === '식사' || /점심 ·|저녁 ·|아침 식사/.test(m.title)) return 'eat';
  if (p?.kind === '쇼핑' || m.place === 'market' || /쇼핑|시장|마트/.test(m.title)) return 'shop';
  if (m.place === 'massage') return 'massage';
  if (/공항|탑승|출국|입국|수속|기내|깜란 도착|피켓/.test(m.title)) return 'air';
  if (m.hotel || (!m.place && HOTEL_RE.test(m.title) && !/웹체크인/.test(m.title))) return 'room';
  if (m.id === 'd3-bus' || m.id === 'd4-busdown' || m.id === 'd1-bus' || /버스|이동/.test(m.title)) return 'bus';
  return 'temple';
}

// ---------------- 중계 호출 ----------------
class AskError extends Error { constructor(kind) { super(kind); this.kind = kind; } }
async function callAI({ system, user, schema, max = 700, onText, timeout = 30000 }) {
  if (!navigator.onLine) throw new AskError('offline');
  const { relay, token } = app.priv.ai;
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), timeout);
  let res;
  try {
    res = await fetch(relay.replace(/\/$/, '') + '/v1/chat', {
      method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', 'x-trip-token': token, 'x-trip-session': SID },
      body: JSON.stringify({ stream: true, max_tokens: max, temperature: 0.2, messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
        response_format: { type: 'json_schema', json_schema: { name: 'out', strict: true, schema } } }),
    });
  } catch (e) { clearTimeout(tm); throw new AskError(ctl.signal.aborted ? 'timeout' : navigator.onLine ? 'network' : 'offline'); }
  if (!res.ok) { clearTimeout(tm); throw new AskError(res.status === 429 ? 'busy' : res.status === 413 ? 'big' : res.status === 401 ? 'auth' : 'server'); }
  const rd = res.body.getReader(), dec = new TextDecoder();
  let buf = '', text = '';
  try {
    for (;;) {
      const { value, done } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        const d = line.slice(5).trim(); if (d === '[DONE]') continue;
        try { const j = JSON.parse(d); const c = j.choices?.[0]?.delta?.content; if (c) { text += c; onText && onText(text); } } catch { /* 조각 */ }
      }
    }
  } catch { clearTimeout(tm); throw new AskError(ctl.signal.aborted ? 'timeout' : 'network'); }
  clearTimeout(tm);
  try { return JSON.parse(text); } catch { const r = salvage(text); if (r) return r; throw new AskError('parse'); }
}
// 메뉴가 길어 답이 중간에 끊기면, 끝까지 읽힌 음식만 살려요.
function salvage(t) {
  if (!/"items"\s*:\s*\[/.test(t)) return null;
  for (let i = t.lastIndexOf('}'), n = 0; i > 0 && n < 40; i = t.lastIndexOf('}', i - 1), n++) {
    try { const r = JSON.parse(t.slice(0, i + 1) + '],"picks":[],"meaning":"","todo":"","note":""}'); if (Array.isArray(r.items) && r.items.length) { r.cut = true; return r; } } catch { /* 더 앞에서 */ }
  }
  return null;
}
const ERR = {
  offline: '인터넷이 있어야 해요. 아래 준비된 카드는 인터넷 없이 돼요.',
  network: '연결이 끊겼어요. 잠시 뒤에 다시 해 보세요.',
  timeout: '답이 늦어요. 잠시 뒤에 다시 해 보세요.',
  busy: '지금은 많이 쓰여서 바빠요. 잠시 뒤에 다시 해 보세요.',
  big: '사진이 너무 커요. 조금 떨어져서 다시 찍어 주세요.',
  auth: '물어보기 연결이 풀렸어요. 앱을 닫았다가 다시 열어 주세요.',
  server: '잠시 문제가 생겼어요. 잠시 뒤에 다시 해 보세요.',
  parse: '답을 읽지 못했어요. 한 번만 다시 해 보세요.',
};
// 스트리밍 중인 JSON에서 글자 필드 하나를 미리 꺼내 보여 줘요.
function partial(text, key) {
  const m = text.match(new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)`));
  if (!m) return '';
  try { return JSON.parse(`"${m[1].replace(/\\$/, '')}"`); } catch { return m[1]; }
}

// ---------------- 프롬프트(앞부분은 늘 같게 두어 캐시가 걸리게) ----------------
const BASE = `너는 베트남 나트랑·달랏 4박 5일 패키지여행 중인 한국 가족(50대 부모님과 20대 자녀)을 돕는 여행 도우미야.
말투: 해요체. 짧게, 숫자를 먼저. 영어·전문어·이모지는 쓰지 않아.
지어내지 않기: 사진·자료에 없는 값·시간·규정·전화번호는 만들지 않아. 모르면 모른다고 해.
개인 정보(사람 이름, 전화번호, 예약번호, 방 번호)는 답에 옮겨 적지 않아.`;

const SYS_SAY = `${BASE}
할 일: 한국어 부탁을 베트남 남부(나트랑·호찌민)에서 바로 통하는 자연스럽고 공손한 베트남어 한 문장으로 바꿔. 직원·기사·상인에게 화면을 내밀어 보여 주는 용도야.
- 호칭(anh/chị/em)은 고르지 말고 생략하거나 문장 끝에 공손한 "ạ"·"giúp tôi"를 써.
- 숫자·시간·개수는 그대로 옮겨.
- 고수는 남부에서 쓰는 ngò로 쓰고 뒤에 (rau mùi)를 붙여(예: Không cho ngò (rau mùi)).
- pron: 베트남어를 한글로 읽는 소리. 음절마다 띄어 쓰고 성조 표시는 하지 않아. ch·tr→ㅉ, gi·d·r→ㅈ, x·s→ㅆ, ph→ㅍ, th→ㅌ, kh→ㅋ, đ→ㄷ, ng·ngh→응, nh 받침→인, ư→으, ơ·â→어, ă→아.
- back: 네 베트남어 문장을 한국어로 그대로 되번역(뜻이 맞는지 가족이 확인하는 용도). 원래 부탁과 뜻이 다르면 문장을 고쳐.
예시
부탁: 수건 두 장 더 주세요 → {"vi":"Cho tôi thêm hai cái khăn tắm","pron":"쪼 또이 템 하이 까이 칸 땀","back":"수건 두 장 더 주세요"}
부탁: 이거 맵지 않게 해 주세요 → {"vi":"Món này làm không cay giúp tôi","pron":"몬 나이 람 콩 까이 줍 또이","back":"이 음식 맵지 않게 해 주세요"}
부탁: 내일 아침 6시에 깨워 주세요 → {"vi":"Sáng mai gọi tôi dậy lúc 6 giờ nhé","pron":"쌍 마이 고이 또이 저이 룩 싸우 저 녜","back":"내일 아침 6시에 저를 깨워 주세요"}
부탁: 친구가 다리가 아파서 천천히 걸어요 → {"vi":"Bạn tôi bị đau chân nên đi chậm","pron":"반 또이 비 다우 쩐 넨 디 쩜","back":"제 친구가 다리가 아파서 천천히 걸어요"}
부탁: 이 근처에 약국 있어요? → {"vi":"Gần đây có hiệu thuốc không?","pron":"건 더이 꼬 히에우 투옥 콩","back":"이 근처에 약국 있어요?"}`;
const SCH_SAY = { type: 'object', additionalProperties: false, required: ['vi', 'pron', 'back'], properties: { vi: { type: 'string' }, pron: { type: 'string' }, back: { type: 'string' } } };

const SYS_PHOTO = `${BASE}
할 일: 가족이 찍은 사진 한 장을 읽어 줘. 먼저 kind를 정해: menu(메뉴판·가격표) | dish(식탁·접시에 차려진 음식) | sign(간판·안내문·표지판) | receipt(영수증·계산서) | medicine(약·연고·화장품·건강식품 상자) | other.
menu·dish가 아니면 dishes는 빈 배열.
menu일 때
- items: 메뉴 줄마다 하나씩(많으면 잘 보이는 것부터 18개까지). vi는 사진에 적힌 이름 그대로, ko는 짧은 한국어 이름, desc는 무엇으로 만든 어떤 맛인지 25자 안쪽 한 줄.
- price_vnd: 사진에 적힌 값을 동(VND) 정수로. 45k·45K → 45000, 45.000 → 45000, 45 (천 단위 표기) → 45000. 값이 없거나 동이 아니면 0.
- spicy·cilantro·seafood: 그 음식에 보통 매운맛·고수·해산물이 들어가는지.
- picks: 50대 한국 부모님이 드시기 편할 것 2~3개의 items 번호(0부터). 너무 맵거나 향이 강하거나 낯선 내장 요리는 빼.
- note: 값이 동이 아니면 "값이 동이 아니에요(파운드 등)", 잘 안 보이면 "잘 안 보여요. 가까이 다시 찍어 주세요". 없으면 빈 문자열.
- meaning·todo는 빈 문자열.
sign·receipt·other일 때: items는 빈 배열, picks도 빈 배열. meaning은 무슨 뜻인지 2~3문장, todo는 우리가 할 일 한 줄(없으면 빈 문자열). 영수증이면 합계를 동으로 먼저.
medicine일 때: meaning은 무엇에 쓰는 무엇인지, todo는 "약은 약사나 가이드에게 꼭 확인해요."로 시작해.
dish일 때(메뉴판 없이 차려 나온 음식)
- dishes: 사진에 보이는 요리마다 하나씩, 큰 접시부터 6개까지. 상추·허브 같은 생채소 접시, 절임 채소, 소스·양념 종지, 라임·고추, 밥, 물은 카드로 만들지 마. 같이 먹는 요리의 chips·eat에 넣어(예: 반쎄오 카드에 "상추·허브에 싸서 소스에 찍어요").
- 카드는 사진에 실제로 보이는 요리만 만들어. [이 식사] 자료에 있어도 사진에 안 보이면 절대 넣지 마. 자료는 보이는 요리의 이름·재료·먹는 법을 맞추는 데만 써.
- 보이는 요리가 [이 식사]나 [도감]의 음식과 같아 보이면 ref에 그 id를, ko·vi에는 [도감]에 적힌 이름을 그대로 써(가게 이름은 붙이지 마). 재료·먹는 법은 그 자료를 따르되, 사진과 다른 점(예: 고기가 볶은 게 아니라 생고기로 보임)은 사진대로 써. 같아 보이는 게 없으면 ref는 빈 문자열, 사진에서 보이는 대로만.
- ko: 한국어 이름(예: "분짜", "모닝글로리 마늘볶음"). vi: 베트남어 음식 이름을 알 때만(예: "Bún chả"), 모르면 빈 문자열.
- 헷갈리기 쉬운 것: 노릇한 피에 잔 기포·주름이 있고 피로 감싼 원통형 튀김은 짜조(chagio2, 해산물 코스면 chagio)예요. 분짜 상에 같이 나오는 튀긴 원통도 짜조예요. 넴느엉은 피가 없이 다진 고기 겉면이 그대로 보이고 대나무 꼬치에 꽂혀 라이스페이퍼·채소 접시와 나와요. 튀기지 않은 투명한 쌈은 고이꾸온, 노란 반달 부침개는 반쎄오.
- what: 사진에 보이는 모습부터, 어떤 음식 같은지 한두 문장, "~같아요" 말투. 사진으로 알 수 없는 건 "사진으로는 알 수 없어요"라고 써.
- chips: 들어간 것으로 보이는 재료 2~6개, 한국어 짧게.
- eat: 먹는 법 1~3줄(싸 먹기, 소스에 찍기, 껍질 벗기기 등).
- warn: 사진이나 자료로 보일 때만 cilantro(고수·향채) chili(생고추·고추 소스) peanut(땅콩) seafood(새우·게·조개·생선 등 해산물) rare(덜 익힌 고기). 확실하지 않으면 넣지 마.
- 값·식당 사정은 쓰지 마. 베트남어 문장은 쓰지 마(음식 이름만).
- items·picks는 빈 배열, meaning은 한 줄 요약(예: "음식 4가지가 보여요"), todo는 빈 문자열.
- 음식이 하나도 안 보이면 kind를 other로.
title: 사진이 무엇인지 한국어 열 글자 안팎(예: "쌀국수집 메뉴판", "주차 금지 표지", "저녁 상차림").
[도감] 우리 앱에 자료가 있는 음식(id=이름): ${Object.entries(DISHES).map(([id, d]) => `${id}=${d.ko}${d.kr ? '' : `(${d.vi})`}`).join(', ')}`;
const SCH_DISH = { type: 'object', additionalProperties: false, required: ['ko', 'vi', 'what', 'chips', 'eat', 'warn', 'ref'], properties: {
  ko: { type: 'string' }, vi: { type: 'string' }, what: { type: 'string' }, chips: { type: 'array', items: { type: 'string' } }, eat: { type: 'array', items: { type: 'string' } },
  warn: { type: 'array', items: { type: 'string', enum: ['cilantro', 'chili', 'peanut', 'seafood', 'rare'] } }, ref: { type: 'string' } } };
const SCH_PHOTO = { type: 'object', additionalProperties: false, required: ['kind', 'title', 'items', 'picks', 'dishes', 'meaning', 'todo', 'note'], properties: {
  kind: { type: 'string', enum: ['menu', 'dish', 'sign', 'receipt', 'medicine', 'other'] }, title: { type: 'string' }, dishes: { type: 'array', items: SCH_DISH },
  items: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['vi', 'ko', 'desc', 'price_vnd', 'spicy', 'cilantro', 'seafood'], properties: {
    vi: { type: 'string' }, ko: { type: 'string' }, desc: { type: 'string' }, price_vnd: { type: 'integer' }, spicy: { type: 'boolean' }, cilantro: { type: 'boolean' }, seafood: { type: 'boolean' } } } },
  picks: { type: 'array', items: { type: 'integer' } }, meaning: { type: 'string' }, todo: { type: 'string' }, note: { type: 'string' } } };

const SYS_ASK = `${BASE}
할 일: 가족의 질문에 답해. 아래 [우리 자료]와 [일정]에 있는 것을 먼저, 자신 있게 써.
- answer는 해요체 네 문장 이내, 가장 중요한 것부터. 출처 이름(신문·사이트)은 빼.
- 우리 여행에만 해당하는 사실(모이는 시간·장소, 일정 순서, 포함 여부, 우리가 내는 값)이 자료에 없을 때만 answer를 "확실하지 않아요. 가이드에게 물어보세요."로 시작해.
- 흥정 요령, 팁 문화, 음식, 날씨 같은 일반 지식은 "보통은 …"으로 시작해 답해.
- 값·요금·시간·개수 같은 숫자는 [우리 자료]·[돈과 팁]·[환율]에 그대로 있는 것만 써. 없으면 숫자 없이 "조금", "작은 돈"처럼 말해.
- answer에는 베트남어 문장·단어, 베트남어를 한글로 적은 발음, 따옴표 속 현지 말을 절대 쓰지 마. 음식·장소는 한국어 이름으로(예: 반짱느엉, 린프억 사원).
- 현지 직원·기사·상인에게 직접 할 말이 필요한 답이면 say에 그 말을 한국어 한 문장으로 적어(예: "이거 얼마예요?"). 필요 없으면 빈 문자열. 가이드는 한국어를 하니 가이드에게 물을 말은 say에 넣지 않아.
- 아프거나 다쳤거나 사고·분실·도난이면 emergency를 true로 하고 answer 첫 문장은 "비상 화면에서 가이드에게 먼저 연락해요."로 해.
예시
질문: 여기 화장실 어디 있어요? (자료 없음) → {"answer":"확실하지 않아요. 가이드에게 물어보세요. 보통은 식당이나 카페 화장실을 빌려 쓰고, 작은 돈을 내는 곳도 있어요.","say":"화장실이 어디예요?","emergency":false}
질문: 일행이 넘어져서 무릎에서 피가 나요 → {"answer":"비상 화면에서 가이드에게 먼저 연락해요. 깨끗한 물로 씻고 깨끗한 천으로 눌러 피를 멈춰요. 많이 붓거나 걷기 힘들면 병원에 가요.","say":"","emergency":true}
질문: 마사지 팁은 얼마 줘요? (우리 자료: 마사지 팁 1인 $4) → {"answer":"한 사람에 4달러예요. 끝나고 담당 마사지사에게 직접 드려요. 1달러 지폐로 미리 챙겨 두면 편해요.","say":"","emergency":false}
질문: 시장에서 깎아도 돼요? → {"answer":"보통은 값을 먼저 묻고, 조금 깎아 달라고 웃으며 말하면 돼요. 값이 붙어 있는 가게는 잘 안 깎아 줘요. 마음에 안 들면 웃으며 돌아서도 괜찮아요.","say":"조금 깎아 주세요","emergency":false}`;
const SCH_ASK = { type: 'object', additionalProperties: false, required: ['answer', 'say', 'emergency'], properties: { answer: { type: 'string' }, say: { type: 'string' }, emergency: { type: 'boolean' } } };

const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n) + '…' : s; };
// 질문에 나온 우리 장소(제목·흔한 다른 이름)
const ALIAS = {
  longson: ['롱선'], ponagar: ['포나가르'], 'cathedral-nt': ['나트랑 대성당', '핑크 성당', '핑크성당'], pho: ['퍼 틴', '퍼틴'], massage: ['마사지'],
  mud: ['머드', '아이리조트', '온천', '워터파크'], 'dinner-nt': ['엇히엠'], xuanhuong: ['쑤언흐엉'], banhxeo: ['푸동', '반쎄오'],
  datanla: ['다딴라', '코스터'], langbiang: ['랑비앙', '짚차'], stairs: ['천국의 계단', '천국의계단', '쓰어다'], station: ['기차역'],
  linhphuoc: ['린프억', '린푸억', '병 조각 절'], 'cathedral-dl': ['달랏 대성당', '닭 성당', '수탉 성당'], jeyuk: ['코레아나'],
  market: ['야시장', '나이트마켓', '밤 시장'], shop: ['침향', '쇼핑센터'], truclam: ['죽림', '케이블카'], baodai: ['바오다이'],
  crazy: ['크레이지'], nakji: ['맘스키친'], moc: ['MOC', '씨푸드', '해산물 식당'],
};
export function placesIn(q) {
  const t = String(q || ''); const hits = [];
  for (const [id, names] of Object.entries(ALIAS)) {
    const P = TRIP.places[id]; const all = [...names, ...(P ? [String(P.name).replace(/^(점심|저녁) · /, '').split(' · ')[0]] : [])];
    let at = -1; all.forEach((n) => { const i = n ? t.indexOf(n) : -1; if (i >= 0 && (at < 0 || i < at)) at = i; });
    if (at >= 0) hits.push([at, id]);
  }
  return hits.sort((a, b) => a[0] - b[0]).map(([, id]) => id).filter((id, i, a) => a.indexOf(id) === i).slice(0, 2);
}
function placeLines(pid, G) {
  const P = TRIP.places[pid], g = G[pid];
  if (!P && !g) return '';
  const o = g?.ours || {};
  const bits = [`[우리 자료: ${g?.name || P?.name}]`, g?.hook, short(g?.why || g?.knownFor || P?.one || '', 420)];
  if (g?.stay) bits.push(`머무는 시간 ${g.stay}.`);
  const incl = [...(o.incl || []), ...(P?.incl ? [`일정: ${P.incl}`] : [])]; if (incl.length) bits.push(`우리 일정: ${incl.join(' / ')}.`);
  if (o.extra?.length) bits.push(`따로 드는 돈: ${o.extra.join(', ')}.`);
  if (o.good) bits.push(`좋은 점: ${o.good}`); if (o.low) bits.push(`아쉬운 점: ${o.low}`);
  if (g?.nums?.length) bits.push(`숫자: ${g.nums.slice(0, 6).map((x) => `${x.k} ${x.v}`).join(', ')}.`);
  (g?.stories || []).slice(0, 5).forEach((x) => bits.push(`(${x.t}) ${short(x.p, 220)}`));
  if (g?.mustSee?.length) bits.push(`꼭 볼 것: ${g.mustSee.join(', ')}.`);
  const cau = g?.caution || P?.tips || []; if (cau.length) bits.push(`조심: ${cau.slice(0, 3).map((x) => short(x, 110)).join(' / ')}`);
  return bits.filter(Boolean).join(' ').slice(0, 2600);
}
async function askContext(pids) {
  const t = now(), sit = situation(t), r = rates();
  const G = await loadGuide();
  const lines = [];
  if (sit.day >= 1 && sit.day <= 5) {
    const d = TRIP.days.find((x) => x.n === sit.day);
    lines.push(`[오늘] DAY ${sit.day} ${d?.title || ''}${sit.m ? ` · 지금 순간: ${sit.m.title} — ${short(sit.m.line, 120)}` : ''}`);
  } else lines.push(`[오늘] 여행 ${sit.day < 1 ? '전' : '뒤'}`);
  (pids && pids.length ? pids : sit.place ? [sit.place] : []).forEach((id) => { const l = placeLines(id, G); if (l) lines.push(l); const f = foodLines(id); if (f) lines.push(f); });
  lines.push(`[일정] ${TRIP.days.map((d) => `DAY ${d.n} ${d.title}`).join(' / ')}`);
  lines.push(`[돈과 팁] 가이드·기사 경비 1인 $50(상품 불포함), 마사지 팁 1인 $4. ${(SAFETY.tips || []).map(([a, b]) => `${a}: ${b}`).join(', ')}`);
  lines.push(`[환율] 1만 동 ≈ ${fmt(Math.round(10000 / r.vndKrw / 10) * 10)}원, 1달러 ≈ ${fmt(r.usdVnd)}동`);
  return lines.join('\n');
}

// ---------------- 사진 줄이기 ----------------
async function prepImage(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  for (const q of [0.82, 0.7, 0.55]) {
    const url = c.toDataURL('image/jpeg', q);
    if (url.length < 1_350_000) return url;
  }
  return c.toDataURL('image/jpeg', 0.45);
}

// ---------------- 기록(이 폰에만, 5개) ----------------
const hist = () => store.get('askHist', []);
function remember(item) { const h = hist().filter((x) => x.key !== item.key); h.unshift({ ...item, at: Date.now() }); store.set('askHist', h.slice(0, 5)); }
const sayCache = () => store.get('aiSay', {});
function cacheSay(q, r) { const c = sayCache(); c[norm(q)] = r; const ks = Object.keys(c); if (ks.length > 60) delete c[ks[0]]; store.set('aiSay', c); }

// 진행 중인 일(화면을 옮겨도 이어 보여 주려고)
let job = null;

// ---------------- 화면 ----------------
export function renderAsk(v, sub = '') {
  if (!aiReady()) { v.insertAdjacentHTML('beforeend', `<h1>물어보기</h1><p class="lead">지금은 쓸 수 없어요. 보여 주기 회화 카드를 써 주세요.</p><a class="btn" href="#/tools/talk">${icon('chat')} 보여 주기 회화</a>`); return; }
  if (sub === 'say' || sub === 'front') return sayView(v, sub === 'front' ? 'room' : null);
  if (sub === 'ask' || sub.startsWith('p-')) return askView(v, sub.startsWith('p-') ? sub.slice(2) : null);
  if (sub === 'photo') return photoView(v);
  return home(v);
}

function bigBtn(href, ic, t, s, extra = '') { return `<a class="askbig" href="${href}" ${extra}><span class="ic">${icon(ic)}</span><span class="grow"><b>${t}</b><span>${s}</span></span>${icon('right')}</a>`; }
function chipHtml(sit) {
  const c = CHIPS[sit.key] || CHIPS.temple;
  return `<div class="askchips">${c.a.map(([k, t]) => k === 'photo' ? `<button class="askchip act" data-pick="photo">${icon('camera')} ${t}</button>` : `<a class="askchip act" href="#/tools/ask/${k === 'say' ? 'front' : 'ask'}">${icon(k === 'say' ? 'chat' : 'info')} ${t}</a>`).join('')}
    ${c.p.map((id) => findPhrase(id)).filter(Boolean).map((p) => `<button class="askchip" data-phr="${p.id}">${esc(p.ko)}</button>`).join('')}</div>`;
}

function home(v) {
  const sit = situation();
  const h = hist();
  v.insertAdjacentHTML('beforeend', `
    <h1>물어보기</h1>
    <p class="lead">버튼을 누르면 바로 해 드려요.</p>
    <div class="askbtns">
      <button class="askbig" data-pick="photo"><span class="ic">${icon('camera')}</span><span class="grow"><b>사진 찍어 물어보기</b><span>메뉴판 · 간판 · 약 상자</span></span>${icon('right')}</button>
      <button class="linkbtn album" data-pick="album">${icon('image')} 앨범에서 고르기</button>
      <p class="sub askwarn">${icon('lock')} 여권·탑승권·신분증 사진은 보내지 마세요.</p>
      ${bigBtn('#/tools/ask/say', 'mic', '말로 부탁하기', '"수건 더 주세요"처럼 말하면 베트남어로 보여 줘요')}
      ${bigBtn('#/tools/ask/ask', 'chat', '궁금한 것 묻기', '여기는 뭐가 유명해? 팁은 얼마?')}
    </div>
    <h2>지금 쓸 만한 것 <span class="sub">· ${esc((CHIPS[sit.key] || CHIPS.temple).t)}</span></h2>
    ${chipHtml(sit)}
    ${!store.get('askIntro') ? introCard() : ''}
    ${h.length ? `<h2>최근에 쓴 것 <span class="sub">· 이 폰에만</span></h2><div class="memolist">${h.map((x, i) => `<button class="memo-row" data-hist="${i}"><span class="grow"><b>${esc(x.title)}</b><span class="sub">${esc(x.sub || '')}</span></span>${icon('right')}</button>`).join('')}</div>` : ''}
    <p class="sub" style="margin-top:16px">사진과 말은 답을 만드는 데만 쓰고 저장하지 않아요. 가족 이름·연락처·예약 정보는 보내지 않아요.</p>`);
  wire(v);
  v.querySelectorAll('[data-hist]').forEach((b) => b.onclick = () => reopen(hist()[Number(b.dataset.hist)]));
  const ic = v.querySelector('#introGo'); if (ic) ic.onclick = () => { store.set('askIntro', 1); pickPhoto(); };
  const ix = v.querySelector('#introSkip'); if (ix) ix.onclick = () => { store.set('askIntro', 1); ix.closest('.askintro').remove(); };
}
function introCard() {
  return `<section class="card askintro"><span class="latin">예시 화면 · 처음 한 번만</span>
    <p style="margin:6px 0 10px">메뉴판을 찍으면 이렇게 나와요. 수량을 고르면 <b>주문서</b>를 화면 가득 보여 줘요.</p>
    <div class="food ex"><div class="grow"><b>소고기 쌀국수</b><span class="vi" lang="vi">Phở bò</span><span class="desc">맑은 소고기 국물에 쌀국수</span></div><span class="qty"><button disabled>−</button><b>2</b><button disabled>+</button></span></div>
    <div class="food ex"><div class="grow"><b>짜조(튀김 만두)</b><span class="vi" lang="vi">Chả giò</span><span class="desc">돼지고기·채소를 싸서 튀긴 것</span></div><span class="qty"><button disabled>−</button><b>1</b><button disabled>+</button></span></div>
    <div class="btns"><button class="btn primary" id="introGo">${icon('camera')} 해 보기</button><button class="btn ghost" id="introSkip">건너뛰기</button></div></section>`;
}

function wire(v) {
  v.querySelectorAll('[data-pick]').forEach((b) => b.onclick = () => pickPhoto(b.dataset.pick === 'album', { dish: !!job?.dish }));
  // 화면 전체에 걸린 도구 처리(wireTools)가 같은 누름을 또 받지 않게 표시해요(두 번 열리던 문제).
  v.querySelectorAll('[data-phr]').forEach((b) => b.onclick = (e) => { e.__wt = true; const p = findPhrase(b.dataset.phr); if (p) showPhrase(p); });
}

// 오프라인·오류일 때: 같은 자리에 준비된 카드와 파파고
function fallback(el, kind, q) {
  const sit = situation();
  el.innerHTML = `<div class="note warn">${icon('alert')} ${esc(ERR[kind] || ERR.server)}</div>
    <p class="sub">인터넷 없이 되는 준비된 카드예요.</p>${chipHtml(sit)}
    <div class="btns"><a class="btn" href="#/tools/talk">${icon('chat')} 회화 카드 전체</a>${q ? `<a class="btn" href="${PAPAGO(q)}" target="_blank" rel="noopener">${icon('ext')} 파파고 열기</a>` : ''}</div>`;
  wire(el);
}

// ---------- 말로 부탁하기 ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function sayView(v, preset) {
  const sit = situation();
  const key = preset || (sit.key === 'room' ? 'room' : sit.key);
  v.insertAdjacentHTML('beforeend', `
    <h1>${preset === 'room' ? '프런트에 부탁하기' : '말로 부탁하기'}</h1>
    <p class="lead">한국어로 말하면 베트남어로 화면 가득 보여 줘요.</p>
    ${SR ? `<button class="mic" id="mic" aria-label="눌러서 말하기">${icon('mic')}<span>눌러서 말하기</span></button>` : ''}
    <form id="sayf" class="askform"><label class="field"><span>${SR ? '또는 글로 쓰기' : '글로 쓰기'}</span><textarea name="q" rows="2" placeholder="예: 수건 두 장 더 주세요" enterkeyhint="go"></textarea></label>
      ${SR ? '' : '<p class="sub">키보드의 마이크를 눌러 말해도 돼요.</p>'}
      <button class="btn primary block">${icon('chat')} 베트남어로 보여 주기</button></form>
    <div id="sayout"></div>
    <h2>자주 쓰는 말 <span class="sub">· 바로 떠요</span></h2>${chipHtml({ key })}`);
  wire(v);
  const f = v.querySelector('#sayf'), out = v.querySelector('#sayout');
  f.onsubmit = (e) => { e.preventDefault(); runSay(f.q.value.trim(), out); };
  if (!SR) setTimeout(() => f.q.focus(), 200);
  const mic = v.querySelector('#mic');
  if (mic) mic.onclick = () => listen(mic, (txt, fin) => { f.q.value = txt; if (fin) runSay(txt, out); });
}
function listen(btn, cb) {
  const r = new SR(); r.lang = 'ko-KR'; r.interimResults = true; r.maxAlternatives = 1;
  const sp = btn.querySelector('span'); const t0 = sp?.textContent; btn.classList.add('on'); if (sp) sp.textContent = '듣고 있어요…';
  let last = '';
  r.onresult = (e) => { last = [...e.results].map((x) => x[0].transcript).join(''); cb(last, e.results[e.results.length - 1].isFinal); };
  r.onerror = (e) => { toast(e.error === 'not-allowed' ? '마이크를 허용해야 해요. 글로 써도 돼요.' : '잘 못 들었어요. 다시 눌러 말해 주세요.'); };
  r.onend = () => { btn.classList.remove('on'); if (sp) sp.textContent = t0; };
  try { r.start(); } catch { btn.classList.remove('on'); }
}
function sayCard(q, r, fromCard) {
  return `<section class="card askres"><span class="latin">${fromCard ? '준비된 카드 · 인터넷 없이' : '베트남어로'}</span>
    <div class="vi big" lang="vi">${esc(r.vi)}</div><p class="pr">${esc(r.pron || r.pr || '')}</p>
    <p class="sub">뜻 확인: ${esc(r.back || r.ko || q)}</p>
    <div class="btns stack"><button class="btn primary showit">${icon('chat')} 직원에게 보여 주기</button><button class="btn sayit">${icon('speaker')} 읽어 주기</button></div></section>`;
}
function showSay(q, r) {
  const f = showBig(r.vi, `${esc(r.back || q)}<br><span class="sub">${esc(r.pron || '')}</span>`, `<button class="btn primary" data-say>${icon('speaker')} 읽어 주기</button>`);
  voiceButton(f.el.querySelector('[data-say]'), { id: r.id, text: r.vi });
}
async function runSay(q, out) {
  if (!q) return;
  const p = matchPhrase(q);
  const draw = (r, fromCard) => {
    out.innerHTML = sayCard(q, r, fromCard);
    out.querySelector('.showit').onclick = () => (fromCard ? showPhrase(p) : showSay(q, r));
    voiceButton(out.querySelector('.sayit'), { id: fromCard ? p.id : null, text: r.vi });
  };
  if (p) { draw({ vi: p.vi, pron: p.pr, back: p.ko }, true); showPhrase(p); remember({ key: 'say:' + norm(q), title: p.ko, sub: p.vi, mode: 'say', r: { vi: p.vi, pron: p.pr, back: p.ko } }); return; }
  const c = sayCache()[norm(q)];
  if (c) { draw(c); showSay(q, c); return; }
  out.innerHTML = `<div class="asking">${icon('chat')} 베트남어로 바꾸고 있어요…</div>`;
  try {
    const r = await callAI({ system: SYS_SAY, user: `부탁: ${q}`, schema: SCH_SAY, max: 300, timeout: 25000 });
    if (!r.vi) throw new AskError('parse');
    r.pron = String(r.pron || '').replace(/[\u3131-\u318E]/g, '').replace(/\s{2,}/g, ' ').trim(); // 홀로 남은 자모(ㅋ 등) 빼기
    cacheSay(q, r); draw(r); showSay(q, r);
    remember({ key: 'say:' + norm(q), title: q, sub: r.vi, mode: 'say', r });
  } catch (e) { fallback(out, e.kind, q); }
}

// ---------- 궁금한 것 묻기 ----------
// 답에 베트남어 문장·한글로 적은 현지 말이 섞이면 그 문장을 빼요(현지 말은 "베트남어로 보여 주기"로).
const VI_CH = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
export function cleanAnswer(a) {
  let t = String(a || '').replace(/\s*\([^()]*\)/g, (m) => (VI_CH.test(m) ? '' : m));
  const ss = t.split(/(?<=[.!?])\s+/);
  const keep = ss.filter((x) => !VI_CH.test(x) && !/['"‘’“”][^'"‘’“”]{1,40}['"‘’“”]\s*(이)?라고/.test(x));
  return (keep.length ? keep : ss).join(' ').trim();
}
const EMERG = /(아파|아프|다쳤|다치|피가|피 나|넘어|쓰러|사고|잃어|분실|도난|훔쳐|숨이|응급|구급|병원)/;
function askView(v, placeId) {
  const sit = situation();
  const pid = placeId || null, P = pid && TRIP.places[pid];
  const sugg = P ? [`${P.name}은 왜 유명해요?`, '여기서 꼭 볼 것 세 가지는요?', '부모님이 걷기 힘들면 어떻게 해요?', '사진은 어디서 찍어요?']
    : ['여기는 뭐가 유명해요?', '팁은 얼마 주면 돼요?', '다음 일정은 뭐예요?', '달러로 내도 돼요?'];
  const chips = () => `<div class="askchips">${sugg.map((s) => `<button class="askchip" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
  v.insertAdjacentHTML('beforeend', `
    <h1>${P ? `${esc(P.name)}에 대해 물어보기` : '궁금한 것 묻기'}</h1>
    <p class="lead">우리 여행 자료를 보고 답해요. 확실하지 않으면 그렇다고 말해요.</p>
    <div id="asktop">${chips()}</div>
    <form id="askf" class="askform"><label class="field"><span>질문</span><textarea name="q" rows="2" placeholder="예: 여기 입장료 따로 내요?" enterkeyhint="go"></textarea></label>
      <div class="row" style="gap:8px">${SR ? `<button type="button" class="btn" id="mic2">${icon('mic')} 말로</button>` : ''}<button class="btn primary grow">${icon('chat')} 묻기</button></div></form>
    <div id="askout"></div>`);
  const f = v.querySelector('#askf'), out = v.querySelector('#askout');
  const go = (q) => { if (!q) return; f.q.value = q; f.q.blur(); runAsk(q, out, pid, { chips, again }); };
  const again = () => { f.q.value = ''; f.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => f.q.focus(), 350); };
  f.onsubmit = (e) => { e.preventDefault(); go(f.q.value.trim()); };
  v.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) go(b.dataset.q); });
  const m2 = v.querySelector('#mic2'); if (m2) m2.onclick = () => listen(m2, (t, fin) => { f.q.value = t; if (fin) go(t); });
}
async function runAsk(q, out, pagePid, ui = {}) {
  if (!q) return;
  const sos = EMERG.test(q);
  const head = sos ? `<a class="btn sosbtn block" href="#/sos">${icon('siren')} 비상 화면 열기</a>` : '';
  out.classList.add('on');
  out.innerHTML = `${head}<p class="askq">${icon('chat')} <b>${esc(q)}</b></p><section class="card askres"><span class="latin">답</span><p class="ans" aria-live="polite"><span class="asking">${icon('chat')} 쓰는 중이에요…</span></p></section><div class="askmore"></div>`;
  // 묻자마자 답 자리를 화면 위쪽으로(부모님이 답이 온 줄 알게)
  requestAnimationFrame(() => out.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  const ans = out.querySelector('.ans'), more = out.querySelector('.askmore');
  const tail = (say) => {
    more.innerHTML = `${say ? `<button class="btn primary block askmore-say">${icon('chat')} 이 말을 베트남어로 보여 주기<span class="sub">"${esc(say)}"</span></button><div class="saybox"></div>` : ''}
      <button class="btn block askagain">${icon('mic')} 다시 묻기</button>${ui.chips ? ui.chips() : ''}`;
    const sb = more.querySelector('.askmore-say'); if (sb) sb.onclick = () => runSay(say, more.querySelector('.saybox'));
    const ag = more.querySelector('.askagain'); if (ag) ag.onclick = () => ui.again && ui.again();
  };
  const pids = [...(pagePid ? [pagePid] : []), ...placesIn(q)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
  const t0 = Date.now();
  try {
    const ctx = await askContext(pids);
    const r = await callAI({ system: SYS_ASK, user: `${ctx}\n\n질문: ${q}`, schema: SCH_ASK, max: 500, timeout: 30000,
      onText: (txt) => { if (Date.now() - t0 > 800) { const a = partial(txt, 'answer'); if (a) ans.textContent = a; } } });
    r.answer = cleanAnswer(r.answer); r.say = String(r.say || '').trim();
    ans.textContent = r.answer;
    if ((r.emergency || sos) && !out.querySelector('.sosbtn')) out.insertAdjacentHTML('afterbegin', `<a class="btn sosbtn block" href="#/sos">${icon('siren')} 비상 화면 열기</a>`);
    tail(r.say);
    remember({ key: 'ask:' + norm(q), title: q, sub: short(r.answer, 40), mode: 'ask', r });
  } catch (e) { fallback(out.querySelector('.askres') || out, e.kind, ''); if (sos && !out.querySelector('.sosbtn')) out.insertAdjacentHTML('afterbegin', head); tail(''); }
}

// ---------- 사진 ----------
// 누른 그 순간에 카메라를 열어야(사용자 동작 안에서) 폰이 막지 않아요.
export function pickPhoto(album = false, opt = {}) {
  if (!navigator.onLine) { job = { kind: 'photo', state: 'error', err: 'offline', url: '', dish: !!opt.dish, listeners: new Set() }; go(); return; }
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (!album) inp.setAttribute('capture', 'environment');
  inp.style.display = 'none'; document.body.appendChild(inp);
  inp.onchange = () => { const f = inp.files && inp.files[0]; inp.remove(); if (f) startPhoto(f, opt); };
  inp.click();
  setTimeout(() => { if (document.body.contains(inp) && !inp.files?.length) inp.remove(); }, 120000);
}
// 사진 화면에서 또 찍으면 화면이 옛 작업을 보고 있으니 다시 그려요.
const go = () => { if (location.hash !== '#/tools/ask/photo') location.hash = '#/tools/ask/photo'; else window.dispatchEvent(new HashChangeEvent('hashchange')); };
// 지금 식사(버튼이 알려 준 식당, 아니면 지금 순간)의 음식 자료
function dishContext(place) {
  const p = place && mealOf(place) ? place : (() => { const sit = situation(); return sit.place && mealOf(sit.place) ? sit.place : null; })();
  return p ? mealDishLines(p) : '[이 식사] 지금은 정해진 식사 순간이 아니에요.';
}
function startPhoto(file, opt = {}) {
  job = { kind: 'photo', state: 'reading', file, n: 0, res: null, err: null, url: URL.createObjectURL(file), dish: !!opt.dish, t0: Date.now(), listeners: new Set() };
  const j = job;
  const bump = () => j.listeners.forEach((f) => f());
  go();
  (async () => {
    try {
      const img = await prepImage(file);
      const ask = j.dish ? '식탁에 차려 나온 음식 사진이에요. 무슨 음식인지, 뭐가 들어갔는지, 어떻게 먹는지 알려 주세요.' : '이 사진을 읽어 주세요. 음식이 차려진 사진이면 dish로 답해 주세요.';
      const r = await callAI({ system: SYS_PHOTO, user: [{ type: 'text', text: `${ask}\n${dishContext(opt.place)}` }, { type: 'image_url', image_url: { url: img } }], schema: SCH_PHOTO, max: 2000, timeout: 60000,
        onText: (txt) => { const n = (txt.match(/"vi"\s*:/g) || []).length; if (n !== j.n) { j.n = n; bump(); } } });
      r.dishes = Array.isArray(r.dishes) ? r.dishes : [];
      j.res = r; j.state = 'done'; j.ms = Date.now() - j.t0;
      remember({ key: 'photo:' + Date.now(), title: r.title || '사진 읽기', sub: r.kind === 'menu' ? `음식 ${r.items.length}개` : r.kind === 'dish' ? `나온 음식 ${r.dishes.length}개` : short(r.meaning, 40), mode: 'photo', r });
    } catch (e) { j.err = e.kind || 'server'; j.state = 'error'; }
    bump();
  })();
}
function photoView(v) {
  v.insertAdjacentHTML('beforeend', `<div id="pv"></div>`);
  const box = v.querySelector('#pv');
  const j = job;
  if (!j) { box.innerHTML = `<h1>사진 찍어 물어보기</h1><button class="askbig" data-pick="photo"><span class="ic">${icon('camera')}</span><span class="grow"><b>사진 찍기</b><span>나온 음식 · 메뉴판 · 간판 · 약 상자</span></span>${icon('right')}</button><button class="linkbtn album" data-pick="album">${icon('image')} 앨범에서 고르기</button><p class="sub askwarn">${icon('lock')} 여권·탑승권·신분증 사진은 보내지 마세요.</p>`; wire(box); return; }
  const draw = () => {
    if (!document.body.contains(box)) { j.listeners.delete(draw); return; }
    if (j.state === 'reading') {
      box.innerHTML = `<div class="photoprev"><img src="${j.url}" alt="찍은 사진"></div><div class="asking big">${icon('camera')} ${j.dish ? '무슨 음식인지 보고 있어요…' : '읽고 있어요…'}${j.n ? ` 음식 ${j.n}개 읽었어요` : ''}</div><div class="bar"><i></i></div>`;
    } else if (j.state === 'error') { box.innerHTML = `${j.url ? `<div class="photoprev small"><img src="${j.url}" alt="찍은 사진"></div>` : `<h1>${j.dish ? '나온 음식 찍어 물어보기' : '사진 찍어 물어보기'}</h1>`}<div id="perr"></div><button class="btn block" data-pick="photo">${icon('camera')} 다시 찍기</button><button class="linkbtn album" data-pick="album">${icon('image')} 앨범에서 고르기</button>`; fallback(box.querySelector('#perr'), j.err, ''); wire(box); }
    else renderPhotoResult(box, j.res, j.url);
  };
  j.listeners.add(draw); draw();
}
function reopen(h) {
  if (!h) return;
  if (h.mode === 'say') return showSay(h.title, h.r);
  if (h.mode === 'photo') { job = { kind: 'photo', state: 'done', res: h.r, url: '', listeners: new Set() }; location.hash = '#/tools/ask/photo'; return; }
  if (h.mode === 'ask') { location.hash = '#/tools/ask/ask'; setTimeout(() => { const o = document.querySelector('#askout'); if (o) o.innerHTML = `<section class="card askres"><span class="latin">${esc(h.title)}</span><p class="ans">${esc(h.r.answer)}</p></section>`; }, 50); }
  if (h.mode === 'order') showOrder(h.r.vi, h.r.ko, h.r.read);
}

function showOrder(vi, ko, read) {
  const f = showBig(vi, esc(ko), `<button class="btn primary" data-say>${icon('speaker')} 읽어 주기</button>`);
  f.el.classList.add('order');
  voiceButton(f.el.querySelector('[data-say]'), { text: vi, read: read || vi.replace(/ × (\d+)/g, ' $1') });
}
// 메뉴판 → 음식 카드 → 수량 → 주문서
function renderPhotoResult(box, r, url) {
  const rt = rates();
  const won = (vnd) => vnd > 0 ? `${fmt(vnd)}₫ · 약 ${fmt(Math.round(vnd / rt.vndKrw / 100) * 100)}원` : '';
  if (r.kind === 'dish' && r.dishes?.length) return renderDishResult(box, r, url);
  if (r.kind !== 'menu' || !r.items.length) {
    const med = r.kind === 'medicine';
    box.innerHTML = `${url ? `<div class="photoprev small"><img src="${url}" alt="찍은 사진" data-zoom data-cap="찍은 사진"></div>` : ''}
      <section class="card askres"><span class="latin">${esc(r.title || '사진 읽기')}</span><p class="ans">${esc(r.meaning || r.note || '잘 안 보여요. 가까이 다시 찍어 주세요.')}</p>
      ${r.todo ? `<p class="todo">${icon('check')} ${esc(r.todo)}</p>` : ''}
      ${med && !/약사|가이드/.test(r.todo) ? `<p class="todo">${icon('alert')} 약은 약사나 가이드에게 꼭 확인해요.</p>` : ''}</section>
      <button class="btn block" data-pick="photo">${icon('camera')} 다른 사진 찍기</button><button class="linkbtn album" data-pick="album">${icon('image')} 앨범에서 고르기</button>`;
    wire(box); return;
  }
  const items = r.items, qty = items.map(() => 0);
  const opts = { cilantro: false, mild: false, ice: false };
  const picks = (r.picks || []).filter((i) => items[i]).slice(0, 3);
  const food = (it, i) => `<div class="food" data-i="${i}"><div class="grow"><b>${esc(it.ko)}</b><span class="vi" lang="vi">${esc(it.vi)}</span>
      <span class="desc">${esc(it.desc)}</span><span class="tags">${it.price_vnd ? `<em class="price">${won(it.price_vnd)}</em>` : ''}${it.spicy ? '<em class="t hot">매움</em>' : ''}${it.cilantro ? '<em class="t">고수</em>' : ''}${it.seafood ? '<em class="t">해산물</em>' : ''}</span></div>
      <span class="qty"><button data-m="${i}" aria-label="${esc(it.ko)} 빼기">−</button><b id="q${i}">0</b><button data-p="${i}" aria-label="${esc(it.ko)} 더하기">+</button></span></div>`;
  box.innerHTML = `${url ? `<div class="photoprev small"><img src="${url}" alt="찍은 메뉴판" data-zoom data-cap="찍은 메뉴판"></div>` : ''}
    <h1>${esc(r.title || '메뉴판')}</h1>${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}${r.cut ? `<p class="note">메뉴가 길어서 앞부분만 읽었어요. 나머지는 반씩 나눠 가까이 찍어 주세요.</p>` : ''}
    ${picks.length ? `<h2>부모님 입맛에 맞을 것 ${picks.length}개</h2><div class="foods picks">${picks.map((i) => food(items[i], i)).join('')}</div>` : ''}
    <h2>전체 메뉴 ${items.length}개</h2><div class="foods">${items.map((it, i) => picks.includes(i) ? '' : food(it, i)).join('')}</div>
    <h2>부탁 덧붙이기</h2><div class="askchips"><button class="askchip tog" data-o="cilantro">고수 빼 주세요</button><button class="askchip tog" data-o="mild">덜 맵게</button><button class="askchip tog" data-o="ice">얼음 빼 주세요</button></div>
    <p class="sub">값은 사진에서 읽은 동을 앱 환율로 바꾼 거예요. 실제 값은 계산할 때 확인해요.</p>
    <button class="btn block" data-pick="photo">${icon('camera')} 다른 사진 찍기</button><button class="linkbtn album" data-pick="album">${icon('image')} 앨범에서 고르기</button>
    <div class="orderbar" id="obar" hidden><button class="btn primary block obtn" id="order">${icon('chat')}<span class="ot"><b>주문서 보여 주기</b><span id="ocount"></span></span></button></div>`;
  wire(box);
  const upd = () => {
    qty.forEach((q, i) => box.querySelectorAll(`#q${i}`).forEach((e) => { e.textContent = q; }));
    box.querySelectorAll('.food').forEach((e) => e.classList.toggle('on', qty[Number(e.dataset.i)] > 0));
    const n = qty.reduce((a, b) => a + b, 0); const bar = box.querySelector('#obar'); bar.hidden = !n;
    const total = qty.reduce((a, q, i) => a + q * (items[i].price_vnd || 0), 0);
    box.querySelector('#ocount').textContent = `${n}개${total ? ` · ${won(total)}` : ''}`;
  };
  box.addEventListener('click', (e) => {
    const p = e.target.closest('[data-p]'), m = e.target.closest('[data-m]'), o = e.target.closest('[data-o]');
    if (p) { qty[Number(p.dataset.p)]++; upd(); }
    if (m) { const i = Number(m.dataset.m); qty[i] = Math.max(0, qty[i] - 1); upd(); }
    if (o) { opts[o.dataset.o] = !opts[o.dataset.o]; o.classList.toggle('on', opts[o.dataset.o]); }
  });
  box.querySelector('#order').onclick = () => {
    const sel = qty.map((q, i) => [q, items[i]]).filter(([q]) => q > 0);
    const extra = [opts.cilantro && 'Không cho ngò (rau mùi).', opts.mild && 'Ít cay thôi.', opts.ice && 'Không đá.'].filter(Boolean);
    const vi = `Cho tôi:\n${sel.map(([q, it]) => `${it.vi} × ${q}`).join('\n')}${extra.length ? '\n' + extra.join(' ') : ''}\nCảm ơn!`;
    const ko = `${sel.map(([q, it]) => `${it.ko} ${q}`).join(', ')}${opts.cilantro ? ' · 고수 빼기' : ''}${opts.mild ? ' · 덜 맵게' : ''}${opts.ice ? ' · 얼음 빼기' : ''}`;
    // 읽는 문장은 따로: 숫자를 một·hai·ba… 로, 덧붙임은 짧게
    const read = `Cho tôi ${sel.map(([q, it]) => `${viNum(q)} ${it.vi}`).join(', ')}. ${[opts.cilantro && 'Không cho ngò.', opts.mild && 'Ít cay thôi.', opts.ice && 'Không đá.'].filter(Boolean).join(' ')} Cảm ơn.`.replace(/\s+/g, ' ');
    showOrder(vi, ko, read);
    remember({ key: 'order:' + Date.now(), title: `주문서 · ${ko}`, sub: '다시 보여 주기', mode: 'order', r: { vi, ko, read } });
  };
}

// 나온 음식 → 음식마다 한 장
function renderDishResult(box, r, url) {
  // 도감 음식과 같아 보이면 그 음식의 알레르기 주의(땅콩·해산물)는 사진에 안 보여도 같이 보여 줘요.
  const ws = (d) => [...new Set([...(d.warn || []), ...((DISHES[d.ref]?.warn || []).filter((w) => WARN[w]?.al))])].filter((w) => WARN[w]).sort((a, b) => (WARN[b].al ? 1 : 0) - (WARN[a].al ? 1 : 0));
  const anyAl = r.dishes.some((d) => ws(d).some((w) => WARN[w].al));
  const sayB = (id) => { const p = findPhrase(id); return p ? `<button class="btn block sayrow" data-phr="${p.id}"><span class="grow"><b>${esc(p.ko)}</b><span class="vi" lang="vi">${esc(p.vi)}</span></span>${icon('speaker')}</button>` : ''; };
  const card = (d, i) => { const ref = DISHES[d.ref] ? d.ref : ''; const w = ws(d);
    return `<section class="card dishguess" data-i="${i}"><h3>${esc(d.ko)}${d.vi ? ` <span class="vi" lang="vi">${esc(d.vi)}</span>` : ''}</h3>
      <p class="k">어떤 음식 같아요</p><p>${esc(d.what)}</p>
      ${d.chips?.length ? `<p class="k">들어간 것으로 보여요</p><div class="ichips">${d.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
      ${d.eat?.length ? `<p class="k">이렇게 먹어요</p><ol class="steps">${d.eat.slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
      ${w.length ? `<p class="k">조심할 것</p><ul class="warnlist">${w.map((k) => WARN[k].al ? `<li class="al"><b>${icon('alert')} ${esc(WARN[k].t)} · 알레르기 주의</b><span>${esc(WARN[k].d)}</span></li>` : `<li class="calm"><b>${esc(WARN[k].t)}</b> · ${esc(WARN[k].s || WARN[k].d)}</li>`).join('')}</ul>` : ''}
      ${ref ? `<a class="btn small" href="#/food/${ref}">${icon('food')} 자세히 보기 · ${esc(DISHES[ref].ko)}</a>` : ''}</section>`; };
  box.innerHTML = `${url ? `<div class="photoprev small"><img src="${url}" alt="찍은 음식" data-zoom data-cap="찍은 음식"></div>` : ''}
    <h1>${esc(r.title || '나온 음식')}</h1>
    <p class="note guess">${icon('info')} 사진으로 본 추측이에요. 확실하지 않을 수 있어요.</p>
    ${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}
    <div class="dishguesses">${r.dishes.map(card).join('')}</div>
    <section class="card askcare${anyAl ? ' al' : ''}"><h3>${anyAl ? `${icon('alert')} 알레르기가 있으면` : '재료가 궁금하면'}</h3><p>직원에게 물어보세요. 누르면 베트남어가 크게 나오고 소리로 읽어 줘요.</p>
      <div class="saybtns">${sayB('whatin')}${sayB('haspeanut')}${r.dishes.some((d) => ws(d).includes('seafood')) ? sayB('hasshrimp') : ''}</div></section>
    <button class="btn block" data-pick="photo">${icon('camera')} 다른 사진 찍기</button><button class="linkbtn album" data-pick="album">${icon('image')} 앨범에서 고르기</button>`;
  wire(box);
}

// 지금 화면의 그 순간 도구: 식당 → 메뉴판, 시장·쇼핑 → 사진, 호텔 → 프런트
export function aiToolFor(m, day) {
  if (!aiReady() || !m || !(day >= 1 && day <= 4)) return null; // 여행 전·귀국 날·한국에서는 안 띄워요
  const k = momentKey(m, day);
  return k === 'eat' ? 'ask:menu' : k === 'shop' ? 'ask:photo' : k === 'room' ? 'ask:front' : null;
}
