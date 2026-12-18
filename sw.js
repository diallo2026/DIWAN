/* DIWÂN – ديوان · Service worker : l'application et ses bibliothèques restent disponibles hors ligne */
const CACHE = 'diwan-v2';
const CDN = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com\/firebasejs|cdnjs\.cloudflare\.com)\//;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './diwan.html', './manifest.webmanifest']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;
  // la base de données Firebase et l'API d'IA ne passent jamais par le cache
  if (/firebaseio\.com|googleapis\.com\/identitytoolkit|securetoken|api\.anthropic\.com|\/v1\/chat\/completions/.test(url)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('./diwan.html'))));
    return;
  }
  if (CDN.test(url) || url.startsWith(self.registration.scope)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return r; })));
  }
});
