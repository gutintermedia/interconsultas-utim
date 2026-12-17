// Red primero; si no hay conexión, lo último guardado.
const C = 'interconsultas-v1'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  e.respondWith(
    fetch(e.request).then((r) => { const c = r.clone(); caches.open(C).then((k) => k.put(e.request, c)); return r })
      .catch(() => caches.match(e.request).then((r) => r || caches.match(self.registration.scope)))
  )
})
