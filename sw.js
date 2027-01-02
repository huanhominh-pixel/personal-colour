// Lưu sẵn mã, font và mô hình để dùng khi mất mạng. Không bao giờ lưu API, khu vực chuyên gia hay ảnh khách.
const VERSION = '9ff7ef0d105f'; // máy chủ điền theo nội dung các file dưới đây
const NAME = 'pc-' + VERSION, BASE = new URL('./', self.location.href || self.location.origin).pathname; // trang có thể nằm ở thư mục con
const FILES = [
  "/", "/fonts.css", "/studio.css", "/manifest.webmanifest", "/icons/icon-192.png",
  "/app.js", "/person.js", "/faces.js", "/lines.js", "/analysis.js", "/tabs.js", "/queue.js", "/export.js", "/pdf.js", "/install.js", "/color.js", "/indices.js", "/seasons.js", "/drape.js", "/evidence.js", "/check.js", "/guide.js", "/look.js", "/dom.js", "/palettes.js", "/stars.js", "/home.js", "/charts.js", "/cloth.js", "/fabric.js", "/segment.js", "/report-file.js",
  "/en/", "/en/manifest.webmanifest", "/en/app.js", "/en/person.js", "/en/faces.js", "/en/lines.js", "/en/analysis.js", "/en/tabs.js", "/en/queue.js", "/en/export.js", "/en/pdf.js", "/en/install.js", "/en/color.js", "/en/indices.js", "/en/seasons.js", "/en/drape.js", "/en/evidence.js", "/en/check.js", "/en/guide.js", "/en/look.js", "/en/dom.js", "/en/palettes.js", "/en/stars.js", "/en/home.js", "/en/charts.js", "/en/cloth.js", "/en/fabric.js", "/en/segment.js", "/en/report-file.js",
  "/fonts/NotoSerif-normal-latin.woff2", "/fonts/NotoSerif-normal-vietnamese.woff2", "/fonts/Manrope-normal-latin.woff2", "/fonts/Manrope-normal-vietnamese.woff2",
  "/anh/vai/bong.jpg", "/anh/vai/cheo.jpg", "/anh/vai/dom.jpg", "/anh/vai/gac.jpg", "/anh/vai/jean.jpg", "/anh/vai/lanh.jpg", "/anh/vai/len.jpg", "/anh/vai/nhung.jpg", "/anh/vai/satin.jpg", "/anh/vai/soi.jpg", "/anh/vai/tam.jpg", "/anh/vai/tho.jpg", "/anh/vai/tron.jpg", "/anh/vai/voan.jpg",
  "/anh/mo-dau.jpg", "/anh/do-mau.jpg", "/anh/trang-1.jpg", "/anh/trang-2.jpg", "/anh/trang-3.jpg", "/anh/trang-4.jpg", "/anh/en-trang-1.jpg", "/anh/en-trang-2.jpg", "/anh/en-trang-3.jpg", "/anh/en-trang-4.jpg",
  "/vendor/vision_bundle.mjs", "/vendor/wasm/vision_wasm_internal.js", "/vendor/wasm/vision_wasm_internal.wasm", "/vendor/face_landmarker.task", "/vendor/selfie_multiclass_256x256.tflite"
];

self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(BASE + f.slice(1), { cache: f.startsWith('/vendor/') ? 'no-cache' : 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('pc-') && n !== NAME).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(BASE) || !FILES.includes('/' + u.pathname.slice(BASE.length))) return;
  e.respondWith((async () => {
    // Khu vực chuyên gia dùng chung vài file, luôn lấy bản mới từ máy chủ
    const page = e.clientId && await self.clients.get(e.clientId);
    if (page && new URL(page.url).pathname.startsWith(BASE + 'chuyen-gia')) return fetch(e.request);
    return (await (await caches.open(NAME)).match(u.pathname)) || fetch(e.request);
  })());
});
