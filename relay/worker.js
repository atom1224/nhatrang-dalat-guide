// 물어보기 중계 — Cloudflare Worker 판(같은 규칙). 지금은 이 PC의 server.py 를 쓰고, 이 파일은 배포하지 않았어요.
// 비밀값: OPENCODE_KEY, TRIP_TOKEN (wrangler secret put …). 분당 상한은 Worker 인스턴스 단위의 어림이에요.
const UPSTREAM = 'https://opencode.ai/inference/go/openai/v1/chat/completions';
const MODEL = 'deepseek-v4.1-flash';
const ORIGINS = ['https://atom1224.github.io', 'http://127.0.0.1:18431', 'http://localhost:18431'];
const MAX_BODY = 1_600_000, MAX_TOKENS = 1600, PER_MIN = 20;
let hits = [];

function cors(origin) {
  return ORIGINS.includes(origin) ? {
    'Access-Control-Allow-Origin': origin, Vary: 'Origin',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type, x-trip-token, x-trip-session',
    'Access-Control-Max-Age': '600',
  } : {};
}
const json = (code, obj, origin) => new Response(JSON.stringify(obj), { status: code, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(origin) } });

function same(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '';
    if (req.method === 'GET' && url.pathname === '/health') return json(200, { ok: true }, origin);
    if (url.pathname !== '/v1/chat') return json(404, { error: 'not_found' }, origin);
    if (!ORIGINS.includes(origin)) return json(403, { error: 'origin' }, origin);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (req.method !== 'POST') return json(405, { error: 'method' }, origin);
    if (!same(req.headers.get('x-trip-token') || '', env.TRIP_TOKEN)) return json(401, { error: 'token' }, origin);
    const raw = await req.text();
    if (!raw || raw.length > MAX_BODY) return json(413, { error: 'too_big' }, origin);
    let b; try { b = JSON.parse(raw); } catch { return json(400, { error: 'bad_request' }, origin); }
    if (!Array.isArray(b.messages) || !b.messages.length || b.messages.length > 24 || b.messages.some((m) => !['system', 'user', 'assistant'].includes(m.role))) return json(400, { error: 'bad_request' }, origin);
    const now = Date.now(); hits = hits.filter((t) => now - t < 60000);
    if (hits.length >= PER_MIN) return json(429, { error: 'busy' }, origin);
    hits.push(now);
    const body = { model: MODEL, messages: b.messages, max_tokens: Math.max(16, Math.min(Number(b.max_tokens) || 600, MAX_TOKENS)), stream: !!b.stream, thinking: { type: 'disabled' } };
    if (typeof b.temperature === 'number') body.temperature = Math.max(0, Math.min(b.temperature, 1.2));
    if (b.response_format && ['json_object', 'json_schema'].includes(b.response_format.type)) body.response_format = b.response_format;
    const sid = /^[A-Za-z0-9-]{8,64}$/.test(req.headers.get('x-trip-session') || '') ? req.headers.get('x-trip-session') : crypto.randomUUID();
    const up = await fetch(UPSTREAM, { method: 'POST', body: JSON.stringify(body), headers: { Authorization: `Bearer ${env.OPENCODE_KEY}`, 'Content-Type': 'application/json', 'x-opencode-session': sid, 'User-Agent': 'family-trip-guide/1.0' } });
    if (!up.ok) return json(up.status === 429 ? 429 : 502, { error: 'upstream', status: up.status }, origin);
    return new Response(up.body, { status: 200, headers: { 'Content-Type': up.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store', ...cors(origin) } });
  },
};
