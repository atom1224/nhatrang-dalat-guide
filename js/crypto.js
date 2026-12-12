// 개인정보 묶음 복호화: PBKDF2-SHA256(250,000회) → AES-GCM-256.
// 복호화에 성공하는 것이 곧 잠금 해제입니다. 별도 해시 비교는 없습니다.
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function openBundle(bundle, pin) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: b64(bundle.salt), iterations: bundle.iter },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(bundle.iv) }, key, b64(bundle.ct));
  return JSON.parse(new TextDecoder().decode(plain));
}
