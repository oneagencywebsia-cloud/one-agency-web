// Siempre se pide la última versión a la red; la copia solo sirve para abrir sin conexión.
// Los datos de los contactos no se guardan: van por POST a otro dominio y aquí no se tocan.
const CAJA = 'crm-15';
const BASE = ['/crm/', '/crm/manifest.json', '/crm/icon-192.png', '/fonts/archivo-latin-v2.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CAJA).then(c => c.addAll(BASE))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Aviso de cita: llega vacío y se pide el texto con la dirección secreta de este móvil.
self.addEventListener('push', e => e.waitUntil((async () => {
  let m = { title: 'O.N.E CRM', body: 'Tienes novedades en el CRM.' };
  try {
    const sub = await self.registration.pushManager.getSubscription();
    const r = await fetch('https://angel-n8nprobar.p08ks6.easypanel.host/webhook/one-agency-aviso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
    const j = await r.json();
    if (j.title) m = j;
  } catch (err) {}
  await self.registration.showNotification(m.title, { body: m.body, icon: '/crm/icon-192.png?v=2', tag: m.title, lang: 'es' });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => {
    const abierta = l.find(c => new URL(c.url).pathname.startsWith('/crm'));
    return abierta ? abierta.focus() : self.clients.openWindow('/crm/');
  }));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !BASE.includes(u.pathname)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CAJA).then(c => c.put(u.pathname, copia)); }
    return r;
  }).catch(() => caches.match(u.pathname)));
});
