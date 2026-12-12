// 베트남어 읽어 주기: 폰의 음성 엔진에 기대지 않고 mp3로 소리를 내요.
// 순서: 미리 만든 mp3(audio/say/<id>.mp3, 인터넷 없이) → 중계 서버 /tts → 폰에 베트남어 음성이 있으면 speechSynthesis
//       → 그것도 없으면 "지금은 소리를 낼 수 없어요. 화면을 보여 주세요."
// 아이폰이 막지 않게, 누른 그 순간 audio.src 를 정하고 바로 play() 해요(받아 온 뒤에 play 하면 막혀요).
// 화면이 뜰 때 소리를 미리 받아 두면 누르자마자 나요.
import { app } from './app.js';
import * as store from './store.js';
import { icon } from './icons.js';

let built = null; // 미리 만든 문구 id 목록
const builtReady = fetch('audio/say/index.json').then((r) => r.json()).then((j) => { built = new Set(Object.keys(j)); }).catch(() => { built = new Set(); });

const relayUrl = (t) => {
  const ai = app.priv?.ai; if (!ai?.relay || !ai?.token || !t) return null;
  return `${ai.relay.replace(/\/$/, '')}/tts?text=${encodeURIComponent(t.slice(0, 300))}&k=${encodeURIComponent(ai.token)}`;
};
// 읽을 문장: 괄호는 쉼표로, 줄바꿈은 마침표로(미리 만든 mp3와 같은 규칙)
export const speakText = (v) => String(v || '').replace(/\s*\(([^)]*)\)/g, ', $1').replace(/\n+/g, '. ').replace(/\s+/g, ' ').trim();

const blobs = new Map(); // 중계 주소 → 받아 둔 blob 주소
function warm(url) {
  if (!url || blobs.has(url) || !navigator.onLine) return;
  blobs.set(url, null);
  fetch(url).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b && b.size > 1000) blobs.set(url, URL.createObjectURL(b)); else blobs.delete(url); }).catch(() => blobs.delete(url));
}
function sources(spec) {
  const out = [];
  if (spec.id && (built === null || built.has(spec.id))) out.push(`audio/say/${spec.id}.mp3`);
  const r = relayUrl(speakText(spec.read || spec.text)); if (r) out.push(r);
  return out;
}
let viVoice;
function voice() {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return null;
  if (!viVoice) viVoice = speechSynthesis.getVoices().find((v) => /^vi/i.test(v.lang)) || null;
  return viVoice;
}
try { if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { viVoice = undefined; }; } catch { /* 없음 */ }

const player = new Audio();
player.preload = 'auto';
let current = null; // 지금 소리를 내는 버튼

// 버튼 하나에 읽어 주기를 붙여요. spec: { id?, text, read? }
export function voiceButton(btn, spec) {
  if (!btn) return;
  const label = btn.innerHTML;
  btn.classList.add('voicebtn');
  builtReady.then(() => { if (!spec.id || !built.has(spec.id)) warm(relayUrl(speakText(spec.read || spec.text))); });
  const reset = () => { btn.innerHTML = label; btn.classList.remove('playing'); btn.disabled = false; if (current === btn) current = null; };
  const fail = () => {
    reset();
    const v = voice();
    if (v) { const u = new SpeechSynthesisUtterance(speakText(spec.read || spec.text)); u.voice = v; u.lang = v.lang; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); return; }
    note(btn, '지금은 소리를 낼 수 없어요. 화면을 보여 주세요.', true);
  };
  btn.onclick = () => {
    if (current === btn && !player.paused) { player.pause(); reset(); return; }
    if (current && current !== btn) current.dispatchEvent(new Event('voicestop'));
    const list = sources(spec).map((u) => blobs.get(u) || u);
    if (!list.length) { fail(); return; }
    current = btn; btn.classList.add('playing'); btn.innerHTML = `${icon('speaker')} 소리 나는 중…`;
    if (!store.get('volHint')) { store.set('volHint', 1); note(btn, '소리가 안 들리면 폰 옆의 소리 키움 버튼을 눌러 주세요.'); }
    let i = 0, seq = 0;
    const next = () => {
      if (current !== btn) return;
      if (i >= list.length) { fail(); return; }
      const url = list[i++], my = ++seq;
      const bad = () => { if (my === seq) next(); }; // 한 번 실패에 한 칸만 넘어가요
      player.onended = () => { if (my === seq) reset(); };
      player.onerror = bad;
      player.src = url;
      const pr = player.play();
      if (pr && pr.catch) pr.catch((e) => { if (e && e.name === 'AbortError') return; bad(); });
    };
    next(); // 누른 그 순간에 바로 play
  };
  btn.addEventListener('voicestop', () => { player.pause(); reset(); });
}
function note(btn, t, warn) {
  const box = btn.closest('.btns') || btn.parentElement;
  let n = box.parentElement.querySelector('.voicenote');
  if (!n) { n = document.createElement('p'); n.className = 'voicenote sub'; box.insertAdjacentElement('afterend', n); }
  n.textContent = t; n.classList.toggle('warn', !!warn);
}
// 다른 화면으로 넘어가면 멈춰요
addEventListener('hashchange', () => { if (!player.paused) player.pause(); if (current) current.dispatchEvent(new Event('voicestop')); });
// 숫자를 베트남어 말로(주문서 읽기용)
const NUM = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
export const viNum = (n) => NUM[n] || String(n);
