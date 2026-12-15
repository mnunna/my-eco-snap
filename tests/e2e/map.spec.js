import { expect, fakeMapImages, launch, offlineReady, test } from './helpers.js';

let page;
let asked; // addresses of map images
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  asked = await fakeMapImages(phone, site);
  await page.goto(site.url);
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const pins = () => page.locator('.pin');
const pin = title => page.locator(`.pin[title="${title}"]`);
const section = () => page.locator('.map-section');

// Puts observations straight into the app's database.
async function store(records) {
  await button(/Saved Records/).click(); // the app makes its database
  await expect(page.getByText('No observations yet')).toBeVisible();
  await button('← Home').click();
  await page.evaluate(async list => {
    const db = await new Promise(done => { const r = indexedDB.open('EcoSnapFieldNotebook', 1); r.onsuccess = () => done(r.result); });
    const change = db.transaction('observations', 'readwrite');
    list.forEach((record, i) => change.objectStore('observations').put({
      location: '', notes: '', details: {}, photos: [], audio: [], createdAt: `2026-12-10T10:00:0${i}.000Z`, ...record, id: record.species }));
    await new Promise(done => { change.oncomplete = done; });
    db.close();
  }, records);
}
const FINDS = [
  { type: 'plant', species: 'Fern', gps: { lat: 9.15, lon: -79.73, acc: 5 } },
  { type: 'reptile', species: 'Gecko', gps: { lat: 9.16, lon: -79.74, acc: 80 } },
  { type: 'reptile', species: 'Anole', gps: { lat: 9.16, lon: -79.74, acc: 6 } }, // the same spot as the gecko
  { type: 'animal', species: 'Toucan', gps: null },
];

test('the dashboard map opens in the page, zooms by itself and leads to the observation', async ({ phone }) => {
  await store(FINDS);
  await button(/Dashboard/).click();
  await expect(section()).toHaveCount(0);
  expect(asked).toEqual([]); // nothing before the map is opened
  await button(/Show map/).click();
  await expect(pins()).toHaveCount(3);
  await expect(section()).toContainText('1 without a position is not on the map.');
  await expect(section()).toContainText('© OpenStreetMap contributors');
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  expect(phone.pages()).toHaveLength(1);
  for (const one of await pins().all()) await expect(one).toBeInViewport(); // zoomed to fit

  const scale = page.locator('.leaflet-control-scale-line');
  const before = await scale.textContent();
  const size = await page.evaluate(() => [document.documentElement.scrollWidth, visualViewport.scale]);
  await button('Zoom in').click();
  await button('Zoom in').click();
  await expect(scale).not.toHaveText(before);
  expect(await page.evaluate(() => [document.documentElement.scrollWidth, visualViewport.scale])).toEqual(size);
  await button('Show all pins').click();
  await expect(scale).toHaveText(before);

  await pin('Fern').click();
  await expect(page.locator('.map-pick')).toContainText('Position ±5 m');
  await button('Open observation').click();
  await expect(page.locator('#record-Fern')).toBeFocused();
  await expect(page.locator('#record-Fern')).toBeInViewport();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

test('two finds at one spot can both be opened, and a weak position is marked', async () => {
  await store(FINDS);
  await button(/Saved Records/).click();
  await button(/Show map/).click();
  await expect(page.locator('.pin.weak')).toHaveCount(1);
  await page.waitForTimeout(400); // the zoom has ended
  await pin('Anole').click({ force: true }); // either one may be on top
  const summary = page.locator('.map-pick');
  const shown = async () => (await summary.locator('b').textContent()).slice(3).trim();
  const first = await shown();
  await button('Next (1 of 2 here)').click();
  const second = await shown();
  expect([first, second].sort()).toEqual(['Anole', 'Gecko']);
  if (second !== 'Gecko') await button('Next (2 of 2 here)').click();
  await expect(summary).toContainText('±80 m (weak signal)');
  await button('Open observation').click();
  await expect(page.locator('#record-Gecko')).toBeFocused();
  await expect(section()).toBeVisible(); // still the same page
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#record-Gecko').getByRole('button', { name: 'Delete' }).click();
  await expect(pins()).toHaveCount(2);
});

test('one category shows only its own pins', async () => {
  await store(FINDS);
  await button(/Dashboard/).click();
  await button(/Reptile/).click();
  await button(/Show map/).click();
  await expect(pins()).toHaveCount(2);
  await expect(page.locator('.map-legend')).not.toContainText('Plant');
});

test('with no signal the pins show on a plain grid', async ({ phone, site }) => {
  await offlineReady(page);
  await store(FINDS);
  await site.goDark();
  await launch(page, site);
  await phone.setOffline(true);
  await button(/Saved Records/).click();
  await button(/Show map/).click();
  await expect(pins()).toHaveCount(3);
  await expect(page.locator('.grid-tile').first()).toBeVisible();
  await expect(page.locator('.leaflet-control-scale-line')).toHaveText(/\d+ (m|km)/);
  await expect(section()).toContainText('No internet. Your pins are on a plain grid.');
  expect(asked).toEqual([]);
  await site.comeBack();
  await phone.setOffline(false); // the background arrives by itself
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  expect(await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async key => (await (await caches.open(key)).keys()).map(r => r.url)))).flat().filter(url => url.includes('map-images')))).toEqual([]);
});

test('a background that does not load is explained, and pins still work', async ({ site }) => {
  site.mapBroken = true;
  await store(FINDS);
  await button(/Saved Records/).click();
  await button(/Show map/).click();
  await expect(section()).toContainText('The map background could not load.');
  await pin('Fern').click();
  await expect(button('Open observation')).toBeVisible();
});

test('turning the background off is remembered, and then nothing is requested', async ({ site }) => {
  await store(FINDS);
  await button(/Saved Records/).click();
  await button(/Show map/).click();
  await button('Map background: on').click();
  await expect(section()).not.toContainText('© OpenStreetMap contributors');
  asked.length = 0;
  await launch(page, site);
  await button(/Saved Records/).click();
  await button(/Show map/).click();
  await expect(button('Map background: off')).toBeVisible();
  await button('Zoom in').click();
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
});

test('without any position the map says so', async () => {
  await store([FINDS[3]]);
  await button(/Saved Records/).click();
  await button(/Show map/).click();
  await expect(section()).toContainText('None of these observations has a position yet.');
  await expect(page.locator('.map-frame')).toBeHidden();
});

test('the map leaves room to scroll the page, and dragging it moves only the map', async () => {
  await store(FINDS);
  await button(/Saved Records/).click();
  await button(/Show map/).click();
  const frame = page.locator('.map-frame');
  await frame.scrollIntoViewIfNeeded();
  const box = await frame.boundingBox();
  expect(box.height).toBeLessThan(0.6 * await page.evaluate(() => innerHeight));
  await page.waitForTimeout(400);
  const before = [await page.evaluate(() => scrollY), (await pin('Fern').boundingBox()).x];
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 60, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  expect(await page.evaluate(() => scrollY)).toBe(before[0]);
  expect((await pin('Fern').boundingBox()).x).toBeLessThan(before[1] - 40);
});
