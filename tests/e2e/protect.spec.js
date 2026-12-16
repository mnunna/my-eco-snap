import { strToU8, zipSync } from 'fflate';
import { readFileSync } from 'node:fs';
import { expect, makePhoto, openRecord, openRecords, openSaved, openTemplate, test } from './helpers.js';

let page, dialogs, answer;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  dialogs = []; answer = true;
  page.on('dialog', d => { dialogs.push(d.message()); return answer ? d.accept() : d.dismiss(); });
  await page.goto(site.url);
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const name = () => page.locator('#name');
const waiting = () => page.locator('.draft-btn'); // one button on the home screen for all unfinished work
const rows = () => page.locator('.row');
const drafts = () => rows().filter({ hasText: 'Draft, not saved yet' });
const openBackup = async () => { await button(/Back up & export/).click(); await expect(page.locator('.backup')).toBeVisible(); };
async function add(species) {
  await openTemplate(page, 'Plant');
  await name().fill(species);
  await button('✓ Save observation').click();
  await button('Back to home').click();
  await expect(page.locator('.home')).toBeVisible();
}
const download = async action => {
  const waiting = page.waitForEvent('download');
  await action();
  return (await waiting).path();
};
const restore = file => page.locator('input[type=file]').setInputFiles(
  typeof file === 'string' ? { name: 'b.zip', mimeType: 'application/zip', buffer: readFileSync(file) } : file);
const zipFile = bytes => ({ name: 'b.zip', mimeType: 'application/zip', buffer: Buffer.from(bytes) });

test.describe('drafts', () => {
  test('leaving right after typing keeps everything, for each template', async () => {
    const photo = { name: 'p.jpg', mimeType: 'image/jpeg', buffer: await makePhoto(page, 3000, 2000) };
    await openTemplate(page, 'Plant');
    await page.locator('input[type=file][multiple]').setInputFiles(photo);
    await name().fill('Half a fern');
    await page.locator('#detail1').fill('Green');
    await button('← Back').click(); // at once: before the timer, and maybe before the photo is ready
    await button(/Animal observation/).click();
    await name().fill('Half a frog');
    await button('← Back').click();
    await button('← Home').click();
    await expect(waiting()).toContainText('2 observations need details');
    await waiting().click();
    await expect(drafts()).toHaveCount(2);

    await drafts().filter({ hasText: 'Half a fern' }).click();
    await expect(name()).toHaveValue('Half a fern');
    await expect(page.locator('#detail1')).toHaveValue('Green');
    await expect(page.locator('.thumb img')).toHaveCount(1);
    await button('✓ Save observation').click();
    await button('Back to home').click();
    await expect(waiting()).toContainText('1 observation needs details');
    await waiting().click();
    await expect(drafts()).toHaveText(/Half a frog/);
    await button('← Home').click();
    await openRecords(page);
    await expect(rows()).toHaveCount(1);
    await openRecord(page);
    await expect(page.locator('.record .thumb img')).toHaveCount(1);
  });

  test('reloading brings the form back', async () => {
    await openTemplate(page, 'Reptile');
    await name().fill('Gecko');
    await page.waitForTimeout(1000);
    await page.reload();
    await expect(name()).toHaveValue('Gecko');
    await expect(page.locator('.notice')).toContainText('draft is back');
  });

  test('a blank form leaves no draft, and typing then clearing leaves none', async () => {
    await openTemplate(page, 'Plant');
    await button('← Back').click();
    await button(/Plant observation/).click();
    await name().fill('x');
    await page.waitForTimeout(600);
    await name().fill('');
    await button('← Back').click();
    await button('← Home').click();
    await page.waitForTimeout(300);
    await expect(waiting()).toHaveCount(0);
  });

  test('Start over asks first', async () => {
    await openTemplate(page, 'Plant');
    await name().fill('Fern');
    answer = false;
    await button('Start over').click();
    await expect(name()).toHaveValue('Fern');
    answer = true;
    await button('Start over').click();
    await expect(name()).toHaveValue('');
    await button('← Back').click();
    await expect(page.locator('.choice .tag')).toHaveCount(0);
  });

  test('leaving while recording keeps the voice note', async ({ browserName }) => {
    test.skip(browserName !== 'chromium', 'needs a simulated microphone');
    await openTemplate(page, 'Animal');
    await button(/Record/).click();
    await expect(page.locator('.rec-out')).toContainText('0:01');
    await button('← Back').click();
    await button(/Animal observation/).click();
    await expect(page.locator('.clip')).toHaveCount(1);
  });

  test('says when the draft cannot be saved, and recovers', async () => {
    await openTemplate(page, 'Plant');
    await page.evaluate(() => {
      window.realPut = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); };
    });
    await name().fill('Fern');
    await expect(page.getByRole('alert')).toContainText('could not be saved');
    await page.evaluate(() => { IDBObjectStore.prototype.put = window.realPut; });
    await name().fill('Fern 2');
    await expect(page.getByRole('alert')).toHaveCount(0);
    await page.reload();
    await expect(name()).toHaveValue('Fern 2');
  });

  test('saving straight after choosing a photo includes it', async () => {
    const buffer = await makePhoto(page, 4000, 3000);
    await openTemplate(page, 'Plant');
    await name().fill('Quick');
    await page.locator('input[type=file][multiple]').setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer });
    await button('✓ Save observation').click();
    await openSaved(page);
    await expect(page.locator('.record .thumb img')).toHaveCount(1);
  });
});

test('the phone Back button moves between screens', async () => {
  await openTemplate(page, 'Plant');
  await name().fill('Fern');
  await page.goBack();
  await expect(page.getByText('Choose a template')).toBeVisible();
  await page.goForward();
  await expect(name()).toHaveValue('Fern');
  await button('✓ Save observation').click();
  await expect(page.getByText('Observation saved!')).toBeVisible();
  await page.goBack(); // not the finished form
  await expect(page.getByText('Choose a template')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.home')).toBeVisible();
  expect(await page.evaluate(() => history.state)).toBeNull(); // the next Back leaves the app
});

test('editing changes the same record, and unsaved edits wait as a draft', async () => {
  await add('Older');
  await add('Newer');
  await openRecords(page);
  await openRecord(page, 'Older');
  await button('Edit').click();
  await expect(name()).toHaveValue('Older');
  await name().fill('Corrected');
  await button('← Back').click();
  await expect(page.locator('.record')).toContainText('Unsaved changes');
  await button('← Records').click();
  await expect(rows()).toHaveText([/Newer/, /Older.*Unsaved changes/]);
  await button('← Home').click();
  await expect(waiting()).toContainText('1 observation needs details');
  await waiting().click();
  await expect(rows()).toHaveText([/Older/]); // only the one with unsaved changes
  await openRecord(page);
  await button('Continue editing').click();
  await expect(name()).toHaveValue('Corrected');
  await button('✓ Save changes').click();
  await expect(page.getByText('Changes saved!')).toBeVisible();
  await button('View records').click();
  await expect(rows()).toHaveText([/Newer/, /Corrected/]); // same place, no copy
  await expect(rows().last()).toBeFocused(); // the one that was saved
  await expect(page.getByText('Unsaved changes')).toHaveCount(0);
  await openRecord(page, 'Corrected');
  await expect(page.locator('.record')).toContainText('Edited');
});

test('deleting a record removes its unsaved edits', async () => {
  await add('Fern');
  await openRecords(page);
  await openRecord(page);
  await button('Edit').click();
  await name().fill('Changed');
  await button('← Back').click();
  await button('Delete').click();
  await expect(page.getByText('No observations yet')).toBeVisible();
  await button('← Home').click();
  await page.waitForTimeout(300);
  await expect(waiting()).toHaveCount(0);
});

test.describe('backup and restore', () => {
  test('back up, delete everything, restore', async ({ site }) => {
    const buffer = await makePhoto(page, 900, 700);
    await openTemplate(page, 'Plant');
    await name().fill('With photo');
    await page.locator('input[type=file][multiple]').setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer });
    await button('✓ Save observation').click();
    await button('Back to home').click();
    await add('Second');
    await openBackup();
    await expect(page.locator('.backup')).toContainText('2 of 2 observations not in a backup');

    await download(() => button('⬇ Back up').click());
    await button('No').click();
    await expect(page.locator('.backup')).toContainText('2 of 2 observations not in a backup'); // saying no means no
    const file = await download(() => button('⬇ Back up').click());
    await button('Yes, I have it').click();
    await expect(page.locator('.backup')).toContainText('Everything is backed up');

    await button('Settings').click();
    await button('Delete all observations').click();
    await expect(page.locator('.backup')).toContainText('in your backup file');
    await button('Delete everything').click();
    await button('← Back').click();
    await expect(page.locator('.backup')).toContainText('nothing to back up yet');
    await site.goDark(); // no signal needed
    await restore(file);
    await button('Add 2').click();
    await expect(page.locator('.backup')).toContainText('Everything is backed up');
    await restore(file);
    await expect(page.locator('.backup')).toContainText('2 observations already here');
    await button('Close').click();
    await button('← Home').click();
    await openRecords(page);
    await expect(rows()).toHaveCount(2);
    await openRecord(page, 'With photo');
    await expect(page.getByText('Not backed up', { exact: true })).toHaveCount(0);
    const photo = page.locator('.record .thumb img');
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate(i => i.naturalWidth)).toBe(900);
  });

  test('a different version is kept unless the user replaces it', async () => {
    await add('Original');
    await openBackup();
    const file = await download(() => button('⬇ Back up').click());
    await button('Yes, I have it').click();
    await button('← Home').click();
    await openRecords(page);
    await openRecord(page);
    await button('Edit').click();
    await name().fill('Edited later');
    await button('✓ Save changes').click();
    await openSaved(page);
    await expect(page.getByText('Not backed up', { exact: true })).toHaveCount(1);
    const title = async () => {
      await button('← Home').click();
      await openRecords(page);
      const text = await rows().innerText();
      await button('← Home').click();
      await openBackup();
      return text;
    };
    await button('← Records').click();
    await button('← Home').click();
    await openBackup();
    await restore(file);
    await expect(page.locator('.backup')).toContainText('1 observation with a different version here');
    await button('Cancel').click();
    expect(await title()).toContain('Edited later');
    await restore(file);
    await button('Replace 1 with the backup').click();
    await expect(page.getByText('✓ 1 observation restored.')).toBeVisible();
    expect(await title()).toContain('Original');
  });

  test('wrong and damaged files change nothing they should not', async () => {
    await add('Safe');
    await openBackup();
    await restore(zipFile('not a backup'));
    await expect(page.locator('.backup')).toContainText('not an EcoSnap backup file. Nothing was changed.');
    const good = { id: 'g', type: 'animal', species: 'Good', createdAt: '2026-12-01T10:00:00.000Z' };
    await restore(zipFile(zipSync({
      'observations.json': strToU8(JSON.stringify({ app: 'EcoSnap', format: 1, observations: [good, { id: 'bad' }] })),
    })));
    await expect(page.locator('.backup')).toContainText('1 observation damaged');
    await button('Add 1').click();
    await expect(page.getByText('✓ 1 observation restored.')).toBeVisible();
    await button('← Home').click();
    await openRecords(page);
    await expect(rows()).toHaveText([/Safe/, /Good/]);
  });

  test('Delete all offers a backup first', async () => {
    await add('Fern');
    await button('Settings').click();
    await button('Delete all observations').click();
    await button('Back up first').click();
    await expect(page.locator('.backup')).toContainText('1 of 1 observation not in a backup yet');
    await button('← Settings').click();
    await expect(button('Delete all observations')).toBeVisible();
  });
});
