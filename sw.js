// Visitas a terreno (PWA-SSO-005). Primero la red; sin señal, la copia guardada.
// Solo toca los archivos de la app y la librería del PDF: Google y Apps Script pasan directo (lección 11).
const CACHE_NAME = 'visitas-terreno-v11';
const JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
const ASSETS = ['./', './index.html', './manifest.json', './logo.png', './icon-192.png', './icon-512.png', JSPDF];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Solo borra versiones antiguas de ESTA app: las demás PWA comparten el mismo dominio.
  event.waitUntil(caches.keys().then((ks) => Promise.all(
    ks.filter((k) => k.startsWith('visitas-terreno-') && k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (!req.url.startsWith(self.registration.scope) && req.url !== JSPDF) return;
  event.respondWith(
    fetch(req.url, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) { const copia = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req.url, copia)); }
        return res;
      })
      .catch(() => caches.match(req.url, { ignoreSearch: true }))
  );
});
