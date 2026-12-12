// private/private.json 을 private/pin.txt 의 비밀번호로 암호화해 data/private.enc.json 을 만듭니다.
// 사용: node tools/seal.mjs  (e-ticket: node tools/seal.mjs private/eticket.json data/eticket.enc.json)
import { readFile, writeFile } from 'node:fs/promises';
import { webcrypto as wc } from 'node:crypto';

const root = new URL('..', import.meta.url);
const pin = (await readFile(new URL('private/pin.txt', root), 'utf8')).trim();
const [IN = 'private/private.json', OUT = 'data/private.enc.json'] = process.argv.slice(2);
const raw = await readFile(new URL(IN, root), 'utf8');
JSON.parse(raw); // 형식 확인

const ITER = 250000;
const salt = wc.getRandomValues(new Uint8Array(16));
const iv = wc.getRandomValues(new Uint8Array(12));
const base = await wc.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
const key = await wc.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, base,
  { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await wc.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(raw)));
const b64 = (u) => Buffer.from(u).toString('base64');
const out = { v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, cipher: 'AES-GCM-256', salt: b64(salt), iv: b64(iv), ct: b64(ct), sealed: new Date().toISOString() };
await writeFile(new URL(OUT, root), JSON.stringify(out, null, 1) + '\n');
console.log('sealed →', OUT, raw.length, 'bytes');
