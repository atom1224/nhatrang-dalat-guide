// 모든 상태는 localStorage 한 키 아래에 둡니다.
const KEY = 'ndg.v1';
let state = {};
try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { state = {}; }

function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }

export function get(k, d) { return k in state ? state[k] : d; }
export function set(k, v) { state[k] = v; save(); }
export function del(k) { delete state[k]; save(); }

// 체크 묶음: state.checks = { id: true }
export function isOn(id) { return !!(state.checks && state.checks[id]); }
export function toggle(id) {
  state.checks = state.checks || {};
  if (state.checks[id]) delete state.checks[id]; else state.checks[id] = true;
  save();
  return !!state.checks[id];
}
