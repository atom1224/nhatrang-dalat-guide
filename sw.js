// 오프라인 사전 캐시. index.html 과 data/* 는 네트워크 우선(실패하면 캐시).
const VERSION = '51228decd5';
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
  'js/audio.js',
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
  'js/zoom.js',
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
  'vendor/pmtiles.js',
  'audio/say/aircon.mp3',
  'audio/say/allergy.mp3',
  'audio/say/ambulance.mp3',
  'audio/say/bag.mp3',
  'audio/say/baggage.mp3',
  'audio/say/bandage.mp3',
  'audio/say/bigger.mp3',
  'audio/say/bill.mp3',
  'audio/say/blanket.mp3',
  'audio/say/breakfast.mp3',
  'audio/say/buy.mp3',
  'audio/say/callguide.mp3',
  'audio/say/canphoto.mp3',
  'audio/say/card.mp3',
  'audio/say/carsick.mp3',
  'audio/say/cheaper.mp3',
  'audio/say/checkout.mp3',
  'audio/say/cilantro.mp3',
  'audio/say/clean.mp3',
  'audio/say/cold.mp3',
  'audio/say/color.mp3',
  'audio/say/counter.mp3',
  'audio/say/diarrhea.mp3',
  'audio/say/discount.mp3',
  'audio/say/dizzy.mp3',
  'audio/say/exchange.mp3',
  'audio/say/far.mp3',
  'audio/say/fever.mp3',
  'audio/say/gate.mp3',
  'audio/say/goaddr.mp3',
  'audio/say/good.mp3',
  'audio/say/hard.mp3',
  'audio/say/havemed.mp3',
  'audio/say/headache.mp3',
  'audio/say/hello.mp3',
  'audio/say/help.mp3',
  'audio/say/hospital.mp3',
  'audio/say/howlong.mp3',
  'audio/say/howmuch.mp3',
  'audio/say/howtake.mp3',
  'audio/say/hurt.mp3',
  'audio/say/index.json',
  'audio/say/korean.mp3',
  'audio/say/lesssweet.mp3',
  'audio/say/look.mp3',
  'audio/say/lost.mp3',
  'audio/say/luggage.mp3',
  'audio/say/menu.mp3',
  'audio/say/meter.mp3',
  'audio/say/napkin.mp3',
  'audio/say/no.mp3',
  'audio/say/nohot.mp3',
  'audio/say/noice.mp3',
  'audio/say/nooil.mp3',
  'audio/say/nopaper.mp3',
  'audio/say/nopeanut.mp3',
  'audio/say/nospicy.mp3',
  'audio/say/notordered.mp3',
  'audio/say/notthere.mp3',
  'audio/say/onemore.mp3',
  'audio/say/passport.mp3',
  'audio/say/pharmacy.mp3',
  'audio/say/phonelost.mp3',
  'audio/say/photo.mp3',
  'audio/say/photomore.mp3',
  'audio/say/police.mp3',
  'audio/say/pricey.mp3',
  'audio/say/receipt.mp3',
  'audio/say/recommend.mp3',
  'audio/say/roomcard.mp3',
  'audio/say/shoulder.mp3',
  'audio/say/sim.mp3',
  'audio/say/slow.mp3',
  'audio/say/soft.mp3',
  'audio/say/sorry.mp3',
  'audio/say/spoon.mp3',
  'audio/say/stomach.mp3',
  'audio/say/stop.mp3',
  'audio/say/takeaway.mp3',
  'audio/say/taxi.mp3',
  'audio/say/thanks.mp3',
  'audio/say/think.mp3',
  'audio/say/this.mp3',
  'audio/say/tip.mp3',
  'audio/say/tohotel.mp3',
  'audio/say/toilet.mp3',
  'audio/say/towel.mp3',
  'audio/say/two.mp3',
  'audio/say/waithere.mp3',
  'audio/say/wake.mp3',
  'audio/say/warmwater.mp3',
  'audio/say/water.mp3',
  'audio/say/water2.mp3',
  'audio/say/where.mp3',
  'audio/say/wifi.mp3',
  'audio/say/writeprice.mp3',
  'audio/say/yes.mp3',
  'audio/say/yum.mp3'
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
  // 아이폰 사파리는 소리 파일을 Range 로 달라고 해요: 저장해 둔 mp3에서 그 부분만 잘라 206으로
  const range = req.headers.get('range');
  if (range && path.endsWith('.mp3')) {
    e.respondWith(caches.match(path, { ignoreSearch: true }).then(async (hit) => {
      if (!hit) return fetch(req);
      const buf = await hit.arrayBuffer(); const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
      const start = m[1] ? Number(m[1]) : Math.max(0, buf.byteLength - Number(m[2] || 0)), end = m[1] && m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
      return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
    }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
