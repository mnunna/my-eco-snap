import { readFileSync } from 'node:fs';
import { expect, launch, makePhoto, offlineReady, openTemplate, test } from './helpers.js';

let page, dialogs;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  dialogs = [];
  page.on('dialog', d => { dialogs.push(d.message()); return page.acceptDialogs === false ? d.dismiss() : d.accept(); });
  await page.goto(site.url);
});

const save = () => page.getByRole('button', { name: 'Save observation' }).click();
const openNotebook = () => page.getByRole('button', { name: 'View field notebook' }).click();

for (const [name, fields] of Object.entries({
  Plant: ['Leaf shape:', 'Leaf color:', 'Plant height:'],
  Animal: ['Animal type', 'Behavior', 'Habitat'],
  Reptile: ['Skin pattern:', 'Habitat:', 'Movement:'],
  'Carbon Cycle': ['Observation type', 'Carbon source', 'Environmental impact'],
})) {
  test(`${name}: every field is saved and shown`, async () => {
    await openTemplate(page, name);
    const colon = fields[0].endsWith(':') ? ':' : '';
    await page.getByLabel('Discovery name' + colon, { exact: true }).fill('My find');
    await page.getByLabel('Location / habitat' + colon, { exact: true }).fill('By the stream');
    for (const field of fields) await page.getByLabel(field, { exact: true }).fill('value of ' + field);
    await page.locator('#notes').fill('Line one\nLine two');
    expect(await page.locator('form img').evaluateAll(imgs => imgs.filter(i => i.complete && !i.naturalWidth).length)).toBe(0);
    await save();
    await expect(page.getByText('Observation saved!')).toBeVisible();
    await openNotebook();
    const card = page.locator('.record');
    for (const text of ['My find', 'Location / habitat: By the stream', 'Line one', name, ...fields.map(f => 'value of ' + f)]) {
      await expect(card).toContainText(text);
    }
  });
}

test('a name alone is enough, but no name is not', async () => {
  await openTemplate(page, 'Animal');
  await page.locator('#notes').fill('Keep me');
  await save();
  await expect(page.locator('.j-row.invalid #name')).toBeFocused();
  await expect(page.locator('#notes')).toHaveValue('Keep me');
  await page.locator('#name').fill('Frog');
  await expect(page.locator('.j-row.invalid')).toHaveCount(0);
  await save();
  await expect(page.getByText('Observation saved!')).toBeVisible();
});

test('if saving fails, the form keeps what was typed', async () => {
  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Orchid');
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('no space', 'QuotaExceededError'); }; });
  await save();
  await expect.poll(() => dialogs.join()).toContain('device storage is full');
  await expect(page.locator('#name')).toHaveValue('Orchid');
});

test('photos are shrunk, previewed, removable and saved', async () => {
  const big = { name: 'big.jpg', mimeType: 'image/jpeg', buffer: await makePhoto(page, 4000, 3000) };
  await openTemplate(page, 'Plant');
  await page.locator('input[type=file][multiple]').setInputFiles([big, { ...big, name: 'two.jpg' }]);
  await expect(page.locator('.thumb img')).toHaveCount(2);
  await page.getByTitle('Remove photo').first().click();
  await expect(page.locator('.thumb img')).toHaveCount(1);
  await page.locator('#name').fill('Fern');
  await save();
  await openNotebook();
  const photo = page.locator('.record .thumb img');
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate(i => [i.naturalWidth, i.naturalHeight])).toEqual([1600, 1200]);
});

test('voice notes record, play and save', async ({ browserName }) => {
  test.skip(browserName !== 'chromium', 'needs a simulated microphone');
  await openTemplate(page, 'Animal');
  await page.locator('#name').fill('Howler monkey');
  await page.getByRole('button', { name: 'Record' }).click();
  await expect(page.locator('.rec-out')).toContainText('0:01');
  await save();
  expect(dialogs.join()).toContain('Stop the voice recording');
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.locator('.clip')).toHaveCount(1);
  await save();
  await openNotebook();
  await expect.poll(() => page.locator('.record audio').evaluate(a => a.readyState)).toBeGreaterThan(0);
});

test('leaving the form turns the microphone off', async ({ browserName }) => {
  test.skip(browserName !== 'chromium', 'needs a simulated microphone');
  await page.evaluate(() => {
    const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async o => (window.mic = await original(o));
  });
  await openTemplate(page, 'Animal');
  await page.getByRole('button', { name: 'Record' }).click();
  await expect(page.locator('.rec-out')).toBeVisible();
  await page.getByRole('button', { name: '← Back' }).click();
  await expect.poll(() => page.evaluate(() => window.mic.getTracks()[0].readyState)).toBe('ended');
});

test('a refused microphone is explained and the form still works', async () => {
  await page.evaluate(() => {
    const refuse = () => Promise.reject(new Error('denied'));
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = refuse;
    else Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: refuse } });
    window.MediaRecorder ??= class {};
  });
  await openTemplate(page, 'Animal');
  await page.getByRole('button', { name: 'Record' }).click();
  await expect.poll(() => dialogs.join()).toContain('Microphone unavailable');
  await page.locator('#name').fill('Frog');
  await save();
  await expect(page.getByText('Observation saved!')).toBeVisible();
});

test('GPS is attached and fills an empty location', async () => {
  await page.evaluate(() => {
    navigator.geolocation.getCurrentPosition = ok => ok({ coords: { latitude: -3.1, longitude: -60.02, accuracy: 9, altitude: null }, timestamp: Date.now() });
  });
  await openTemplate(page, 'Reptile');
  await page.getByRole('button', { name: 'GPS', exact: true }).click();
  await expect(page.locator('.gps-out')).toContainText('-3.100000, -60.020000 (±9 m)');
  await expect(page.locator('#loc')).toHaveValue('GPS -3.10000, -60.02000');
  await page.locator('#name').fill('Iguana');
  await save();
  await openNotebook();
  await expect(page.locator('.gps-line')).toContainText('±9 m');
});

test('refused GPS is explained and saving still works', async () => {
  await page.evaluate(() => { navigator.geolocation.getCurrentPosition = (ok, fail) => fail({ code: 1, message: 'denied' }); });
  await openTemplate(page, 'Reptile');
  await page.getByRole('button', { name: 'Use GPS location' }).click();
  await expect(page.locator('.gps-out')).toContainText('Location permission denied');
  await page.locator('#name').fill('Iguana');
  await save();
  await expect(page.getByText('Observation saved!')).toBeVisible();
});

test('deleting asks first', async () => {
  for (const name of ['One', 'Two']) {
    await openTemplate(page, 'Plant');
    await page.locator('#name').fill(name);
    await save();
    await page.getByRole('button', { name: 'Back to home' }).click();
  }
  await page.getByRole('button', { name: 'Saved Records' }).click();
  await expect(page.locator('.record h3')).toHaveText([/Two/, /One/]);
  page.acceptDialogs = false;
  await page.getByRole('button', { name: 'Delete' }).first().click();
  await page.getByRole('button', { name: 'Clear all local observations' }).click();
  await expect(page.locator('.backup').last()).toContainText('2 not in a backup will be lost');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator('.record')).toHaveCount(2);
  page.acceptDialogs = true;
  await page.getByRole('button', { name: 'Delete' }).first().click();
  await expect(page.locator('.record h3')).toHaveText([/One/]);
  await page.getByRole('button', { name: 'Clear all local observations' }).click();
  await page.getByRole('button', { name: 'Delete everything' }).click();
  await expect(page.getByText('No observations yet')).toBeVisible();
});

test('works with no signal: open, save, read, export and share', async ({ site }) => {
  await offlineReady(page);
  await page.getByRole('button', { name: 'Offline Mode' }).click();
  await expect(page.getByText('Ready ✓')).toBeVisible();
  await site.goDark();

  await launch(page, site);
  await openTemplate(page, 'Reptile');
  await page.locator('#name').fill('Offline gecko');
  expect(await page.locator('form img').evaluateAll(imgs => Promise.all(imgs.map(i => i.decode().then(() => 'ok', () => i.src))))).toEqual(Array(10).fill('ok'));
  await save();
  await expect(page.getByText('Observation saved!')).toBeVisible();
  await launch(page, site);
  await page.getByRole('button', { name: 'Saved Records' }).click();
  await expect(page.locator('.record')).toContainText('Offline gecko');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: '⬇ Back up' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^ecosnap-backup-\d{4}-\d\d-\d\d\.json$/);
  expect(JSON.parse(readFileSync(await file.path(), 'utf8'))[0].species).toBe('Offline gecko');

  await page.goto(site.url + '/share');
  await expect(page.getByRole('img', { name: /QR code/ })).toBeVisible();
  expect(await page.locator('img').evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
});

test('the status follows the connection', async ({ phone }) => {
  await expect(page.locator('.status')).toHaveText('ONLINE');
  await phone.setOffline(true);
  await expect(page.locator('.status')).toHaveText('OFFLINE');
  await phone.setOffline(false);
  await expect(page.locator('.status')).toHaveText('ONLINE');
});

test('a visit is counted without any observation data', async ({ site }) => {
  await expect.poll(() => site.visits.length).toBeGreaterThan(0);
  expect(Object.keys(site.visits[0]).sort()).toEqual(['installed', 'source', 'visitorId']);
});

test('the Offline Mode screen can save the app again and counts records', async () => {
  await offlineReady(page);
  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Moss');
  await save();
  await page.getByRole('button', { name: 'Back to home' }).click();
  await page.evaluate(async () => { for (const key of await caches.keys()) await caches.delete(key); });
  await page.getByRole('button', { name: 'Offline Mode' }).click();
  await expect(page.getByText('Not yet')).toBeVisible();
  await expect(page.locator('.off-row').last()).toHaveText('Records on this device1');
  await page.getByRole('button', { name: /Make app available offline/ }).click();
  await expect(page.getByText('✓ Ready for offline use')).toBeVisible();
  await expect(page.getByText('Ready ✓')).toBeVisible();
});

test('the live counter page still opens', async ({ site }) => {
  await page.goto(site.url + '/stats');
  await expect(page.getByRole('heading', { name: /live counter/ })).toBeVisible();
});
