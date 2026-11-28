const CACHE = 'banco-chat-28-11-a';
const ARQS = ['./', './index.html', './css/estilo.css', './manifest.json', './icones/icone.svg', './lib/reconhecer.js', './lib/jszip.min.js', './js/00-base.js', './js/10-chaves.js', './js/20-ia.js', './js/30-banco.js', './js/40-chat.js', './js/90-inicio.js'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQS)).catch(() => {})); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request))); });
