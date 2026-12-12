// 서류함·메모 사진: 이 폰의 IndexedDB에만 저장합니다. 어디에도 올라가지 않아요.
const DB = 'ndg-files', ST = 'files';
let dbp;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(ST, mode);
    const out = fn(t.objectStore(ST));
    t.oncomplete = () => res(out && 'result' in out ? out.result : undefined);
    t.onerror = () => rej(t.error);
  });
}
export const putFile = (rec) => tx('readwrite', (s) => s.put(rec));
export const delFile = (id) => tx('readwrite', (s) => s.delete(id));
export const allFiles = () => tx('readonly', (s) => s.getAll());
export const getFile = (id) => tx('readonly', (s) => s.get(id));

// 큰 사진은 긴 변 1600px JPEG로 줄여 저장(용량 절약). QR은 선명하게 PNG 유지.
export async function shrink(file, keepSharp = false) {
  if (!file.type.startsWith('image/')) return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = keepSharp ? 2000 : 1600;
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 1.5e6) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob(r, keepSharp ? 'image/png' : 'image/jpeg', 0.85));
  } catch { return file; }
}
