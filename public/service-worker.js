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

// Pages: try the network first so updates arrive, then the saved copy. With a very
// weak signal the network may never answer, so a saved page waits only this long.
const WAIT = 4000;
async function openPage(req, url) {
  const saved = await caches.match(req, { ignoreSearch: true })
    || await caches.match(url.pathname + '.html'); // "/share" is saved as "/share.html"
  const fresh = fetch(req).then(res => {
    if (res.ok && (url.pathname === '/' || url.pathname === '/index.html')) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put('./', copy));
    }
    return res;
  });
  if (!saved) return fresh.catch(() => caches.match('./'));
  const tooSlow = new Promise(done => setTimeout(done, WAIT, saved));
  return Promise.race([fresh, tooSlow]).catch(() => saved);
}

// Other files: use the saved copy at once and refresh it in the background.
async function getFile(req) {
  const saved = await caches.match(req, { ignoreSearch: true });
  // Never refresh the file list by itself: it must describe the files saved with it.
  // An update brings its own list and files together.
  if (saved && new URL(req.url).pathname === '/files.js') return saved;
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
