// Minimal offline shell: network-first with cache fallback for same-origin assets, network for everything else (maps, routing).
const C = 'lontano-v2'
self.addEventListener('install', e => { self.skipWaiting() })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())) })
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  e.respondWith(fetch(e.request).then(r => {
    // keep only good answers: a cached 404 would be served offline for ever
    if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)) }
    // a fresh page means a new build: forget the old entry bundles it no longer names
    if (r.ok && e.request.mode === 'navigate') r.clone().text().then(prune).catch(() => {})
    return r
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./'))))
})
function prune(html) {
  return caches.open(C).then(c => c.keys().then(reqs => Promise.all(reqs.map(q => {
    const name = new URL(q.url).pathname.split('/assets/')[1]
    // only the entry files (index-*.js / .css) are named in the page; lazy chunks are left alone
    if (name && /^index-.*\.(js|css)$/.test(name) && !html.includes(name)) return c.delete(q)
  }))))
}
