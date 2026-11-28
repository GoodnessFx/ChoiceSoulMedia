const CACHE_NAME = 'csm-app-v4'
const APP_SHELL = ['/', '/site.webmanifest', '/icon-192.png', '/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match(request)) || caches.match('/')))
    return
  }

  const url = new URL(request.url)
  const cacheableImage = url.pathname.startsWith('/assets/')
    || url.pathname.startsWith('/media/')
    || url.pathname.startsWith('/sent-summit/')
    || url.pathname.startsWith('/heroes/')
  if (!cacheableImage) return
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request)
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) {
        await cache.put(request, response.clone())
        const keys = await cache.keys()
        if (keys.length > 240) await cache.delete(keys[0])
      }
      return response
    })
  )
})