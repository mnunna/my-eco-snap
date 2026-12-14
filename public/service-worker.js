// Lets EcoSnap open with no internet. Keep this file name: phones that
// installed V1 look for updates here.
// Build: __BUILD_ID__
importScripts('./files.js');
const CACHE = self.ECO_CACHE, FILES = self.ECO_FILES;

// Save every app file, then take over straight away.
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));

// Remove files saved by older versions. Observations are stored separately and are not touched.
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/stats')) return;
  e.respondWith(req.mode === 'navigate' ? openPage(req, url) : getFile(req));
});

// Pages: try the network first so updates arrive, then the saved copy.
async function openPage(req, url) {
  try {
    const res = await fetch(req);
    if (res.ok && (url.pathname === '/' || url.pathname === '/index.html')) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put('./', copy));
    }
    return res;
  } catch {
    return await caches.match(req, { ignoreSearch: true })
      || await caches.match(url.pathname + '.html') // "/share" is saved as "/share.html"
      || await caches.match('./');
  }
}

// Other files: use the saved copy at once and refresh it in the background.
async function getFile(req) {
  const saved = await caches.match(req, { ignoreSearch: true });
  const fresh = fetch(req).then(res => {
    if (res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
    }
    return res;
  });
  if (!saved) return fresh;
  fresh.catch(() => {});
  return saved;
}
