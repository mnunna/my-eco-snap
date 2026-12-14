importScripts('./files.js');
const CACHE=self.ECO_CACHE,FILES=self.ECO_FILES;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const req=e.request;const url=new URL(req.url);if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||url.pathname.startsWith('/stats'))return;
// Pages: network first so updates arrive, cached app shell when offline
if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>{if(r.ok){const copy=r.clone();if(url.pathname==='/'||url.pathname==='/index.html')caches.open(CACHE).then(c=>c.put('./',copy));}return r;}).catch(()=>caches.match('./').then(r=>r||caches.match('./index.html'))));return;}
// Assets: cache first, refresh from network
e.respondWith(caches.match(req,{ignoreSearch:true}).then(cached=>{const net=fetch(req).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(req,copy));}return r;}).catch(()=>cached);return cached||net;}));});
