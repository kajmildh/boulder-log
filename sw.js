// Keeps the app available offline. It opens from the phone's copy and fetches updates in the background.
const PREFIX = 'boulder-log-', CACHE = PREFIX + '1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = r.mode === 'navigate' ? './' : r;
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(r.url, { cache: 'no-cache' }).then(res => { if (res.ok) return c.put(key, res.clone()).then(() => res); return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
