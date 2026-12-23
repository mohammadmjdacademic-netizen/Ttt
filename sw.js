/* غيّر رقم النسخة عند كل تحديث للملفات */
const CACHE = 'chi-v1';
const FILES = ['./','index.html','manifest.webmanifest','css/main.css','css/components.css','css/responsive.css','css/print.css',
  'js/distributions.js','js/statistics.js','js/storage.js','js/backup.js','js/charts.js','js/exercises.js','js/app.js',
  'data/lessons/unit3.js','data/lessons/unit4.js','data/lessons/unit5.js','assets/icons/icon-192.png','assets/icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('chi-') && n !== CACHE).map(n => caches.delete(n))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
