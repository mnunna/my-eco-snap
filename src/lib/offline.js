const WAIT = 30000; // give up on a file, or on the service worker, after this long

// files.js is written by the build and lists everything the app needs offline.
// It is read again every time: an update can replace the saved files, and the list
// with them, while this page is open. (An import would keep the first answer.)
async function appFiles() {
  const res = await fetch('/files.js', { cache: 'no-cache', signal: AbortSignal.timeout(WAIT) });
  if (!res.ok) throw new Error('a file could not be downloaded');
  const text = await res.text();
  const cache = text.match(/ECO_CACHE='([^']+)'/)[1];
  const files = JSON.parse(text.match(/ECO_FILES=(\[[^\]]*\])/)[1].replaceAll("'", '"')); // V1 used single quotes
  return { cache, files };
}

const canWorkOffline = () => import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in window;
const registerWorker = () => navigator.serviceWorker.register('/service-worker.js');

// Every visit also saves the app in the background.
export function registerServiceWorker() {
  if (!canWorkOffline()) return;
  window.addEventListener('load', () => registerWorker().catch(e => console.warn('Service worker:', e)));
}

// 'ready' only if the app would really open with no internet: the service worker
// is running and every file is saved. Otherwise 'no', or 'unavailable' in this browser.
export async function offlineState() {
  if (!canWorkOffline()) return 'unavailable';
  try {
    if (!(await navigator.serviceWorker.getRegistration())?.active) return 'no';
    for (const file of (await appFiles()).files) {
      if (!(await caches.match(new URL(file, document.baseURI).href, { ignoreSearch: true }))) return 'no';
    }
    return 'ready';
  } catch {
    return 'no';
  }
}

// Downloads every missing file, then waits until the service worker can serve them.
export async function saveForOffline(onPercent) {
  const { cache, files } = await appFiles();
  const saved = await caches.open(cache);
  for (const [i, file] of files.entries()) {
    if (!(await saved.match(file))) {
      const res = await fetch(file, { signal: AbortSignal.timeout(WAIT) });
      if (!res.ok) throw new Error('a file could not be downloaded');
      await saved.put(file, res);
    }
    onPercent(Math.round(((i + 1) / files.length) * 100));
  }
  await registerWorker();
  await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, fail) => setTimeout(() => fail(new Error('it took too long')), WAIT)),
  ]);
  // Ask the browser not to clear EcoSnap when the phone runs low on space.
  navigator.storage?.persist?.().catch(() => {});
}
