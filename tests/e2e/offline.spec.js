import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeOfflineFiles } from '../../scripts/offline-files.js';
import { expect, launch, offlineReady, openTemplate, test, unpackV1 } from './helpers.js';

let page;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  await page.goto(site.url);
  await offlineReady(page);
});

const homeButton = name => page.getByRole('button', { name });
const ready = () => page.locator('.status', { hasText: '✓ Ready for offline' });
const saveButton = () => homeButton('Save for offline');

// Act out a phone where EcoSnap's saved files are gone, then let the home screen notice.
async function forgetFiles() {
  await page.evaluate(async () => { for (const key of await caches.keys()) await caches.delete(key); });
  await homeButton('Saved Records').click();
  await homeButton('← Home').click();
}

async function saveRecordWithNoServer(site, name) {
  await site.goDark();
  await launch(page, site);
  await openTemplate(page, 'Plant');
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Save observation' }).click();
  await expect(page.getByText('Observation saved!')).toBeVisible();
}

test('the first visit saves the app by itself, and home says so', async () => {
  await expect(ready()).toBeVisible();
  await expect(saveButton()).toHaveCount(0);
});

test('one tap on home downloads everything, and the app then opens with no internet', async ({ site }) => {
  await forgetFiles();
  await saveButton().click();
  await expect(ready()).toBeVisible();
  const missing = await page.evaluate(async () => {
    await import('/files.js');
    const saved = await caches.open(self.ECO_CACHE);
    const found = await Promise.all(self.ECO_FILES.map(f => saved.match(f)));
    return self.ECO_FILES.filter((f, i) => !found[i]);
  });
  expect(missing).toEqual([]);
  await saveRecordWithNoServer(site, 'Moss');
});

test('progress is shown, and leaving the screen does not stop the download', async ({ site }) => {
  await forgetFiles();
  site.stalled = true;
  await saveButton().click();
  await expect(page.getByRole('progressbar')).toBeVisible();
  await homeButton('Saved Records').click();
  site.resume();
  await homeButton('← Home').click();
  await expect(ready()).toBeVisible();
});

test('a download that fails says why, and trying again works', async ({ site }) => {
  await forgetFiles();
  await site.goDark();
  await saveButton().click();
  await expect(page.getByText('Could not finish: the internet connection stopped')).toBeVisible();
  await expect(ready()).toHaveCount(0);
  await site.comeBack();
  await saveButton().click();
  await expect(ready()).toBeVisible();
  await expect(page.getByText('Could not finish')).toHaveCount(0);
});

test('saved files alone are not called ready if nothing can open them', async ({ site }) => {
  await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).unregister(); });
  await homeButton('Saved Records').click();
  await homeButton('← Home').click();
  await saveButton().click(); // also starts the service worker again
  await expect(ready()).toBeVisible();
  await saveRecordWithNoServer(site, 'Fern');
});

test('losing the connection is explained in plain words', async ({ phone }) => {
  await expect(page.locator('.status')).toHaveText('✓ Ready for offline');
  await expect(page.locator('.off-note')).toHaveCount(0);
  await phone.setOffline(true);
  await expect(page.locator('.status')).toHaveText('Offline');
  await expect(page.locator('.off-note')).toContainText('EcoSnap still works');
  await phone.setOffline(false);
  await expect(page.locator('.status')).toHaveText('✓ Ready for offline');
  await expect(page.locator('.off-note')).toHaveCount(0);
});

test('with no internet and nothing saved, the app does not promise to work', async ({ phone }) => {
  await forgetFiles();
  await phone.setOffline(true);
  await expect(page.locator('.off-note')).toContainText('not saved on this device');
  await expect(page.getByText('Connect to the internet once')).toBeVisible();
  await expect(saveButton()).toBeDisabled();
});

test('a very weak signal does not stop the app from opening', async ({ site }) => {
  site.stalled = true;
  await page.goto(site.url, { timeout: 10000, waitUntil: 'commit' });
  await expect(homeButton('New Observation')).toBeVisible();
  await openTemplate(page, 'Reptile');
});

test('the menu does not move when the save button comes and goes', async () => {
  const top = async () => (await homeButton('New Observation').boundingBox()).y;
  await expect(ready()).toBeVisible();
  const before = await top();
  await forgetFiles();
  await expect(saveButton()).toBeVisible();
  await expect(page.locator('.status')).toHaveText('Online'); // no promise until it is saved
  expect(await top()).toBe(before);
});

test('a draft can be continued after reopening with no internet', async ({ site }) => {
  await openTemplate(page, 'Animal');
  await page.locator('#name').fill('Half a frog');
  await homeButton('← Back').click();
  await homeButton('← Home').click();
  await expect(homeButton(/1 observation needs details/)).toBeVisible();
  await site.goDark();
  await launch(page, site);
  await homeButton(/1 observation needs details/).click();
  await homeButton('Continue draft').click();
  await expect(page.locator('#name')).toHaveValue('Half a frog');
});

test('a phone left on the old Offline Mode screen opens home instead', async () => {
  await page.evaluate(() => history.replaceState({ screen: 'offline', depth: 1 }, ''));
  await page.reload();
  await expect(homeButton('New Observation')).toBeVisible();
});

// A published version with one file that the next version no longer has.
function olderVersion() {
  const folder = mkdtempSync(join(tmpdir(), 'ecosnap-older-'));
  cpSync('dist', folder, { recursive: true });
  cpSync('public/service-worker.js', join(folder, 'service-worker.js'));
  writeFileSync(join(folder, 'only-in-older.css'), '/* gone in the next version */');
  writeOfflineFiles(folder);
  return { folder, remove: () => rmSync(folder, { recursive: true, force: true }) };
}

for (const [name, unpack] of [['V1', unpackV1], ['an earlier build', olderVersion]]) {
  test(`updating from ${name} still says ready after moving between screens`, async ({ site }) => {
    const older = unpack();
    try {
      // Start this phone again with only the older version on it.
      await page.evaluate(async () => {
        await (await navigator.serviceWorker.getRegistration()).unregister();
        for (const key of await caches.keys()) await caches.delete(key);
      });
      site.folder = older.folder;
      await launch(page, site);
      await offlineReady(page);
      const cacheNames = () => page.evaluate(async () => (await caches.keys()).join());
      const before = await cacheNames();

      site.folder = 'dist';
      await launch(page, site);
      await expect.poll(cacheNames).not.toContain(before); // the update has finished
      await homeButton('Dashboard').click();
      await homeButton('Load sample data').click();
      await expect(page.getByText('Sample data is loaded')).toBeVisible();
      await page.goBack();
      await expect(homeButton('New Observation')).toBeVisible();
      await page.waitForTimeout(1000); // the old answer stays on screen until the new check ends
      await expect(ready()).toBeVisible();
      await expect(saveButton()).toHaveCount(0);
      await saveRecordWithNoServer(site, 'After update');
    } finally {
      older.remove();
    }
  });
}
