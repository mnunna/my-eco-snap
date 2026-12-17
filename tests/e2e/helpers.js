import { test as base, expect } from '@playwright/test';
import { strFromU8, unzipSync } from 'fflate';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const TYPES = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json',
};

// A small stand-in for Netlify: serves a folder, "/share" finds share.html, and /api/visit is counted.
// The folder can be swapped, to act out publishing a new version at the same address.
async function startSite(folder) {
  const site = { folder, visits: [], mapImages: [], mapBroken: false, stalled: false };
  const held = [];
  function answer(req, res) {
    if (site.stalled) { held.push([req, res]); return; } // one bar of signal: connected, but no answer comes
    const path = new URL(req.url, 'http://x').pathname;
    if (path === '/api/visit') {
      let body = '';
      req.on('data', part => { body += part; });
      req.on('end', () => { site.visits.push(JSON.parse(body)); res.writeHead(204).end(); });
      return;
    }
    if (path.startsWith('/map-images/')) {
      site.mapImages.push(path);
      if (site.mapBroken) res.writeHead(503).end();
      else res.writeHead(200, { 'Content-Type': 'image/svg+xml' }).end('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#cfe3c4" stroke="#8aa"/></svg>');
      return;
    }
    const wanted = join(site.folder, normalize(path === '/' ? '/index.html' : path));
    const file = [wanted, wanted + '.html'].find(f => { try { return statSync(f).isFile(); } catch { return false; } });
    if (!file) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'max-age=0, must-revalidate' });
    res.end(readFileSync(file));
  }
  const server = createServer(answer);
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const port = server.address().port;
  site.url = `http://localhost:${port}`;
  // Turning the server off is the strictest "no signal": nothing can answer.
  site.goDark = () => new Promise(done => { server.close(done); server.closeAllConnections(); });
  site.resume = () => { site.stalled = false; for (const request of held.splice(0)) answer(...request); };
  site.comeBack = () => new Promise(done => server.listen(port, '127.0.0.1', done));
  site.stop = () => (server.listening ? site.goDark() : undefined);
  return site;
}

// Gets V1 exactly as it was published, from the v1.0 tag.
export function unpackV1() {
  const dir = mkdtempSync(join(tmpdir(), 'ecosnap-v1-'));
  const tar = join(dir, 'v1.tar');
  execFileSync('git', ['archive', '-o', tar, 'v1.0']);
  mkdirSync(join(dir, 'site'));
  execFileSync('tar', ['-xf', tar, '-C', join(dir, 'site')]);
  return { folder: join(dir, 'site'), remove: () => rmSync(dir, { recursive: true, force: true }) };
}

export const test = base.extend({
  site: async ({}, use) => {
    const site = await startSite('dist');
    await use(site);
    await site.stop();
  },
  // A browser profile that is kept on disk, as on a real phone.
  phone: async ({ playwright, browserName, contextOptions }, use, info) => {
    const dir = mkdtempSync(join(tmpdir(), 'ecosnap-phone-'));
    const { defaultBrowserType, ...device } = info.project.use;
    const context = await playwright[browserName].launchPersistentContext(dir, {
      ...contextOptions, ...device,
      ...(browserName === 'chromium' && {
        permissions: ['microphone', 'geolocation'],
        args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
      }),
    });
    await use(context);
    await context.close();
    rmSync(dir, { recursive: true, force: true });
  },
});
export { expect };

// Reads a downloaded backup into plain data, with each photo and voice note as text.
// V1 exported JSON like that already, so the two can be compared.
export function readDownload(path) {
  const bytes = readFileSync(path);
  if (bytes[0] === 0x5b) return JSON.parse(bytes); // "[": a V1 export
  const files = unzipSync(bytes);
  const inline = ({ file, ...item }) => ({ ...item, blob: `data:${item.type};base64,${Buffer.from(files[file]).toString('base64')}` });
  return JSON.parse(strFromU8(files['observations.json'])).observations
    .map(record => ({ ...record, photos: record.photos.map(inline), audio: record.audio.map(inline) }));
}

export const offlineReady = page => page.evaluate(async () => {
  await navigator.serviceWorker.ready;
  while (!navigator.serviceWorker.controller) await new Promise(r => setTimeout(r, 50));
});
// Stands in for OpenStreetMap, whose rules forbid automated browsing. Returns the addresses that were asked for.
// Safari does not let a test answer requests once a service worker runs, so the page is sent to our own server.
// Call this before the app is opened. It is 127.0.0.1 and not localhost, so that for the app it is still another website.
export async function fakeMapImages(phone, site) {
  await phone.addInitScript(to => {
    const { get, set } = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    Object.defineProperty(HTMLImageElement.prototype, 'src', {
      get, set(url) { set.call(this, String(url).replace('https://tile.openstreetmap.org/', to)); },
    });
  }, site.url.replace('localhost', '127.0.0.1') + '/map-images/');
  return site.mapImages;
}
// Opens the app fresh, as from its icon. (Reloading would return to the last screen.)
export async function launch(page, site) {
  await page.goto('about:blank');
  await page.goto(site.url);
}
export async function openTemplate(page, name) {
  await page.getByRole('button', { name: 'New Observation' }).click();
  await page.getByRole('button', { name: name + ' observation' }).click();
}
// A reptile, a bird and so on: the Animal template, then its type.
export async function openAnimal(page, type) {
  await openTemplate(page, 'Animal');
  await page.getByRole('button', { name: type, exact: true }).click();
}
// From home: the list of records.
export const openRecords = page => page.getByRole('button', { name: /^Records/ }).click();
// From the list: everything about one observation. Without a name, the first one.
export const openRecord = (page, name = '') => page.locator('.row', { hasText: name }).first().click();
// After saving: the observation that was just saved.
export async function openSaved(page, name) {
  await page.getByRole('button', { name: 'View records' }).click();
  await openRecord(page, name);
}
// A real JPEG of the given size, made in the browser.
export const makePhoto = async (page, width, height) => Buffer.from(await page.evaluate(async ([w, h]) => {
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = canvas.getContext('2d');
  for (let i = 0; i < 400; i++) { ctx.fillStyle = `hsl(${i * 7} 70% 50%)`; ctx.fillRect((i * 97) % w, (i * 61) % h, w / 6, h / 6); }
  const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.95));
  return [...new Uint8Array(await blob.arrayBuffer())];
}, [width, height]));
