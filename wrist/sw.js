// Cache a closed list of public assets only. Opened files and external requests never enter Cache Storage.
const namespace = 'wrist-static-',
  version = namespace + '20261217.1'
const assets = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './engine.js',
  './atlas.js',
  './figure.js',
  './icon.png',
  './fjord.png',
  './meal.webp',
  './credits.html',
  './LICENSE.txt',
  './manifest.webmanifest',
]
const allowed = new Set(assets.map((x) => new URL(x, self.registration.scope).href))
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      await cache.addAll(assets.map((url) => new Request(url, { cache: 'reload', credentials: 'omit' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      await Promise.all(
        (await caches.keys())
          .filter((k) => k.startsWith(namespace) && k !== version)
          .map((k) => caches.delete(k)),
      )
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const r = event.request
  if (r.method !== 'GET' || !allowed.has(r.url)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(version)
      return (await cache.match(r)) || fetch(r)
    })(),
  )
})
