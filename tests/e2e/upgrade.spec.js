import { readFileSync } from 'node:fs';
import { expect, launch, makePhoto, offlineReady, openTemplate, test, unpackV1 } from './helpers.js';

const exportFile = async page => {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export observations|⬇ Back up/ }).click();
  return JSON.parse(readFileSync(await (await download).path(), 'utf8'));
};

test('a phone with V1 keeps every record after updating, and after going back', async ({ phone, site }) => {
  const v1 = unpackV1();
  const page = phone.pages()[0] ?? await phone.newPage();
  page.on('dialog', d => d.accept());

  await test.step('use V1', async () => {
    site.folder = v1.folder;
    await launch(page, site);
    await offlineReady(page);
    const photo = [...await makePhoto(page, 900, 700)];
    await page.evaluate(async bytes => {
      for (const [i, type] of ['plant', 'animal', 'reptile', 'carbon'].entries()) {
        await EcoDB.save({
          id: 'v1-' + type, type, species: 'V1 ' + type, location: 'Plot ' + i, notes: 'Notes\nline 2',
          details: { [templates[type].fields[2]]: 'detail ' + i },
          gps: i ? { lat: -3 - i, lon: -60, acc: 5, alt: null, time: '2026-12-12T10:00:00.000Z' } : null,
          photos: [{ blob: new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' }), type: 'image/jpeg', takenAt: '2026-12-12T10:00:00.000Z' }],
          audio: [{ blob: new Blob(['sound ' + i], { type: 'audio/webm' }), type: 'audio/webm', duration: 3, recordedAt: '2026-12-12T10:00:00.000Z' }],
          createdAt: `2026-12-12T10:0${i}:00.000Z`,
        });
      }
    }, photo);
    await openTemplate(page, 'Plant'); // and one typed in by hand
    await page.locator('#name').fill('Typed in V1');
    await page.getByRole('button', { name: 'Save observation' }).click();
    await page.getByRole('button', { name: 'View field notebook' }).click();
    await expect(page.locator('.record')).toHaveCount(5);
  });
  const before = await exportFile(page);
  const visitor = site.visits[0].visitorId;

  await test.step('update to the new version', async () => {
    site.folder = 'dist';
    await launch(page, site);
    await expect(page.locator('#root')).toBeAttached();
    // V1's saved files are replaced by the new version's.
    await expect.poll(() => page.evaluate(async () => (await caches.keys()).join())).toMatch(/^ecosnap-[0-9a-f]{12}$/);
    await page.getByRole('button', { name: 'Saved Records' }).click();
    await expect(page.locator('.record')).toHaveCount(5);
    expect(await exportFile(page)).toEqual(before);
    expect(site.visits.at(-1).visitorId).toBe(visitor);
  });

  await test.step('use the new version with no signal', async () => {
    await site.goDark();
    await launch(page, site);
    await openTemplate(page, 'Animal');
    await page.locator('#name').fill('Saved by new version');
    await page.getByRole('button', { name: 'Save observation' }).click();
    await page.getByRole('button', { name: 'View field notebook' }).click();
    await expect(page.locator('.record')).toHaveCount(6);
    await site.comeBack();
  });

  await test.step('go back to V1', async () => {
    const all = await exportFile(page);
    site.folder = v1.folder;
    await launch(page, site);
    await expect(page.locator('#root')).toHaveCount(0);
    await page.getByRole('button', { name: 'Saved Records' }).click();
    await expect(page.locator('.record')).toHaveCount(6);
    expect(await exportFile(page)).toEqual(all);
  });
  v1.remove();
});

test('a file exported by V1 can be restored on a new phone', async ({ phone, site }) => {
  const v1 = unpackV1();
  const page = phone.pages()[0] ?? await phone.newPage();
  page.on('dialog', d => d.accept());
  site.folder = v1.folder;
  await launch(page, site);
  const photo = [...await makePhoto(page, 900, 700)];
  await page.evaluate(bytes => EcoDB.save({
    id: 'old', type: 'reptile', species: 'From V1', location: 'River', notes: '', details: { Habitat: 'Bank' },
    gps: { lat: -3, lon: -60, acc: 5, alt: null, time: '2026-12-12T10:00:00.000Z' },
    photos: [{ blob: new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' }), type: 'image/jpeg', takenAt: '2026-12-12T10:00:00.000Z' }],
    audio: [{ blob: new Blob(['sound'], { type: 'audio/webm;codecs=opus' }), type: 'audio/webm;codecs=opus', duration: 3 }],
    createdAt: '2026-12-12T10:00:00.000Z',
  }), photo);
  await page.getByRole('button', { name: 'Saved Records' }).click();
  const exported = await exportFile(page);

  await page.evaluate(() => EcoDB.clear()); // stands in for a new phone
  site.folder = 'dist';
  await launch(page, site);
  await expect(page.locator('#root')).toBeAttached();
  await page.getByRole('button', { name: 'Saved Records' }).click();
  await page.locator('input[type=file]').setInputFiles({ name: 'v1.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(exported)) });
  await page.getByRole('button', { name: 'Add 1' }).click();
  await expect(page.locator('.record')).toContainText('From V1');
  expect(await exportFile(page)).toEqual(exported);
  v1.remove();
});
