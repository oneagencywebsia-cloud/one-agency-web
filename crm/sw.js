// Siempre se pide la última versión a la red; la copia solo sirve para abrir sin conexión.
// Los datos de los contactos no se guardan: van por POST a otro dominio y aquí no se tocan.
const CAJA = 'crm-2';
const BASE = ['/crm/', '/crm/manifest.json', '/crm/icon-192.png', '/fonts/archivo-latin-v2.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CAJA).then(c => c.addAll(BASE))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !BASE.includes(u.pathname)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CAJA).then(c => c.put(u.pathname, copia)); }
    return r;
  }).catch(() => caches.match(u.pathname)));
});
