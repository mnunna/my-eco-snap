// files.js is written by the build and lists everything the app needs offline.
async function appFiles() {
  await import(/* @vite-ignore */ new URL('files.js', document.baseURI).href);
  return { cache: self.ECO_CACHE, files: self.ECO_FILES };
}

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('/service-worker.js').catch(e => console.warn('Service worker:', e)));
}

export async function isSavedForOffline() {
  if (!('caches' in window)) return false;
  const { files } = await appFiles();
  for (const file of files) {
    if (!(await caches.match(new URL(file, document.baseURI).href, { ignoreSearch: true }))) return false;
  }
  return true;
}

export async function saveForOffline() {
  const { cache, files } = await appFiles();
  await (await caches.open(cache)).addAll(files);
}
