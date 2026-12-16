import { expect, makePhoto, openRecord, openRecords, openSaved, openTemplate, test } from './helpers.js';

let page, photo, dialogs;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  dialogs = [];
  page.on('dialog', d => { dialogs.push(d.message()); return d.accept(); });
  // The test decides when the position arrives: window.gps.ok() or window.gps.fail().
  await phone.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (ok, fail) => {
      window.gps = {
        ok: () => ok({ coords: { latitude: -3.1, longitude: -60.02, accuracy: 9, altitude: null }, timestamp: Date.now() }),
        fail: () => fail({ code: 1, message: 'denied' }),
      };
    };
  });
  await page.goto(site.url);
  photo = { name: 'p.jpg', mimeType: 'image/jpeg', buffer: await makePhoto(page, 2000, 1500) };
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const capture = async () => {
  await page.locator('.quick-input').setInputFiles(photo);
  await expect(page.getByText('Photo saved!')).toBeVisible();
};
const gps = result => page.evaluate(r => window.gps[r](), result);
const waiting = () => page.getByRole('button', { name: /needs? details/ });

test('one tap opens the camera, and cancelling changes nothing', async () => {
  const chooser = page.waitForEvent('filechooser');
  await button(/Quick Capture/).click();
  await chooser;
  await expect(page.locator('.quick-input')).toHaveAttribute('capture', 'environment');
  await page.locator('.quick-input').setInputFiles([]);
  await expect(page.locator('.home')).toBeVisible();
  await expect(waiting()).toHaveCount(0);
});

test('capture with no signal, then fill in the details of the same record', async ({ site }) => {
  await site.goDark();
  await capture();
  await expect(page.locator('.thumb img')).toHaveCount(1);
  await gps('ok');
  await expect(page.locator('.gps-out')).toContainText('-3.100000, -60.020000');
  await button('Add details later').click();
  await waiting().click();
  await expect(page.locator('.row')).toHaveCount(1);
  await openRecord(page);
  await expect(page.locator('.record')).not.toContainText('No position');
  await button('Add details').click();
  await button(/Animal observation/).click();
  await page.locator('#name').fill('Morpho');
  await button('✓ Save changes').click();
  await button('Back to home').click();
  await expect(button(/^Records/)).toBeVisible();
  await expect(waiting()).toHaveCount(0);
  await openRecords(page);
  await expect(page.locator('.row')).toHaveCount(1);
  await expect(page.getByText('Needs details')).toHaveCount(0);
  await openRecord(page);
  await expect(page.locator('.record h2')).toContainText('Morpho');
  await expect(page.locator('.record .thumb img')).toHaveCount(1);
  await expect(page.locator('.record .gps-line')).toContainText('±9 m');
  await expect(page.getByText('Needs details')).toHaveCount(0);
});

test('refused position is marked, and can be tried again', async () => {
  await capture();
  await gps('fail');
  await expect(page.locator('.gps-out')).toContainText('Location permission denied');
  await button('Add details later').click();
  await waiting().click();
  await openRecord(page);
  await expect(page.locator('.record')).toContainText('No position');
  await page.goBack(); // the list
  await page.goBack(); // home
  await page.goForward();
  await expect(page.locator('.row')).toHaveCount(1);
});

test('trying again adds the position', async () => {
  await capture();
  await gps('fail');
  await button('Try again').click();
  await expect(page.locator('.gps-out')).toContainText('Finding your location');
  await gps('ok');
  await expect(page.locator('.gps-out')).toContainText('±9 m');
});

test('a position that arrives while the form is open is kept', async () => {
  await capture();
  await button('Add details now').click();
  await button(/Plant observation/).click();
  await page.locator('#name').fill('Fern');
  await gps('ok');
  await button('✓ Save changes').click();
  await openSaved(page);
  await expect(page.locator('.record .gps-line')).toContainText('±9 m');
});

test('a position that arrives after leaving unsaved details is kept', async () => {
  await capture();
  await button('Add details now').click();
  await button(/Plant observation/).click();
  await page.locator('#name').fill('Fern');
  await button('← Back').click();
  await gps('ok');
  await expect(page.locator('.choice .tag')).toHaveCount(1);
  await button(/Plant observation/).click();
  await expect(page.locator('.gps-out')).toContainText('±9 m');
  await button('Remove').click(); // removing it on purpose still works
  await button('✓ Save changes').click();
  await openSaved(page);
  await expect(page.locator('.record h2')).toContainText('Fern');
  await expect(page.locator('.gps-line')).toHaveCount(0);
});

test('details without a name are saved, and still marked', async () => {
  await capture();
  await button('Add details now').click();
  await button(/Plant observation/).click();
  await page.locator('#detail1').fill('Green');
  await button('✓ Save changes').click();
  await expect(page.getByText('Changes saved!')).toBeVisible();
  await page.goBack(); // the template list: another template must not replace the saved one
  await button(/Animal observation/).click();
  await expect(page.locator('.j-plant')).toBeVisible();
  await page.goBack();
  await button('← Back').click();
  await button('← Home').click();
  await waiting().click();
  await openRecord(page);
  await expect(page.locator('.record')).toContainText('Leaf color: Green');
  await expect(page.locator('.record')).toContainText('Needs details');
});

test('a normal observation still needs a name', async () => {
  await openTemplate(page, 'Plant');
  await button('✓ Save observation').click();
  await expect(page.locator('.j-row.invalid')).toHaveCount(1);
});

test('leaving while recording keeps the voice note, also in the form', async ({ browserName }) => {
  test.skip(browserName !== 'chromium', 'needs a simulated microphone');
  await capture();
  await button(/Add a voice note/).click();
  await expect(button(/Stop \(0:01\)/)).toBeVisible();
  await button('Add details now').click();
  await button(/Plant observation/).click();
  await expect(page.locator('.clip')).toHaveCount(1);
  await page.locator('#name').fill('Fern');
  await button('✓ Save changes').click();
  await openSaved(page);
  await expect(page.locator('.record .clip')).toHaveCount(1);
});

test('says when the photo cannot be saved', async () => {
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await page.locator('.quick-input').setInputFiles(photo);
  await expect.poll(() => dialogs).toEqual(['The photo was not saved: device storage is full.']);
  await expect(button(/Quick Capture/)).toBeEnabled();
});

test('two captures in a row make two observations', async () => {
  await capture();
  const first = await page.evaluate(() => history.state.recordId);
  await page.locator('.quick-input').setInputFiles(photo);
  await expect.poll(() => page.evaluate(() => history.state.recordId)).not.toBe(first);
  await button('Add details later').click();
  await expect(waiting()).toContainText('2 observations need details');
});
