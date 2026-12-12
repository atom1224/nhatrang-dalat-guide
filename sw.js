// 오프라인 사전 캐시. index.html 과 data/* 는 네트워크 우선(실패하면 캐시).
const VERSION = 'f852375dea';
const CACHE = 'ndg-' + VERSION;
const FONT = 'ndg-font';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'css/more.css',
  'js/app.js',
  'js/art.js',
  'js/crypto.js',
  'js/geo.js',
  'js/icons.js',
  'js/idb.js',
  'js/map.js',
  'js/store.js',
  'js/time.js',
  'js/ui.js',
  'js/views/ask.js',
  'js/views/book.js',
  'js/views/common.js',
  'js/views/days.js',
  'js/views/now.js',
  'js/views/sos.js',
  'js/views/tools.js',
  'data/eticket.enc.json',
  'data/geo.json',
  'data/guide.js',
  'data/private.enc.json',
  'data/safety.js',
  'data/trip.js',
  'assets/build.txt',
  'assets/icon-180.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/icon-maskable-512.png',
  'assets/photos/baodai.jpg',
  'assets/photos/cathedral-nt.jpg',
  'assets/photos/crazyhouse.jpg',
  'assets/photos/credits.json',
  'assets/photos/dalat-cathedral.jpg',
  'assets/photos/dalat-market.jpg',
  'assets/photos/dalat-pines.jpg',
  'assets/photos/dalat-station.jpg',
  'assets/photos/datanla.jpg',
  'assets/photos/langbiang.jpg',
  'assets/photos/linhphuoc.jpg',
  'assets/photos/longson.jpg',
  'assets/photos/nhatrang-beach.jpg',
  'assets/photos/ponagar.jpg',
  'assets/photos/truclam.jpg',
  'assets/photos/xuanhuong.jpg',
  'vendor/map/glyphs/empty.pbf',
  'vendor/map/glyphs/NotoSansItalic/0-255.pbf',
  'vendor/map/glyphs/NotoSansItalic/256-511.pbf',
  'vendor/map/glyphs/NotoSansItalic/768-1023.pbf',
  'vendor/map/glyphs/NotoSansItalic/7680-7935.pbf',
  'vendor/map/glyphs/NotoSansItalic/8192-8447.pbf',
  'vendor/map/glyphs/NotoSansMedium/0-255.pbf',
  'vendor/map/glyphs/NotoSansMedium/256-511.pbf',
  'vendor/map/glyphs/NotoSansMedium/768-1023.pbf',
  'vendor/map/glyphs/NotoSansMedium/7680-7935.pbf',
  'vendor/map/glyphs/NotoSansMedium/8192-8447.pbf',
  'vendor/map/glyphs/NotoSansRegular/0-255.pbf',
  'vendor/map/glyphs/NotoSansRegular/256-511.pbf',
  'vendor/map/glyphs/NotoSansRegular/768-1023.pbf',
  'vendor/map/glyphs/NotoSansRegular/7680-7935.pbf',
  'vendor/map/glyphs/NotoSansRegular/8192-8447.pbf',
  'vendor/map/style.json',
  'vendor/map/trip.pmtiles',
  'vendor/maplibre-gl.css',
  'vendor/maplibre-gl.js',
  'vendor/pmtiles.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== FONT).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });

const netFirst = (req) => fetch(req).then((r) => {
  if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
  return r;
}).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html')));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open(FONT).then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  const path = url.pathname.slice(self.registration.scope.length - location.origin.length);
  if (req.mode === 'navigate' || path === '' || path === 'index.html' || path.startsWith('data/')) { e.respondWith(netFirst(req)); return; }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
