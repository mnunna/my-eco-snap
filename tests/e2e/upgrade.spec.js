import { expect, launch, makePhoto, offlineReady, openRecord, openRecords, openTemplate, readDownload, test, unpackV1 } from './helpers.js';

const exportFile = async page => {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export observations|⬇ Back up/ }).click();
  return readDownload(await (await download).path());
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
    await openRecords(page);
    await expect(page.locator('.row')).toHaveCount(5);
    await page.getByRole('button', { name: '← Home' }).click();
    await page.getByRole('button', { name: 'Back up & export' }).click();
    expect(await exportFile(page)).toEqual(before);
    expect(site.visits.at(-1).visitorId).toBe(visitor);
  });

  await test.step('a V1 reptile opens as an Animal, with its earlier answer', async () => {
    await launch(page, site);
    await openRecords(page);
    await openRecord(page, 'V1 reptile');
    await page.getByRole('button', { name: 'Edit' }).click();
    await expect(page.locator('#detail0')).toHaveValue('Reptile');
    await expect(page.getByRole('textbox', { name: 'Skin pattern' })).toHaveValue('detail 2');
    await page.getByRole('button', { name: '← Back' }).click();
  });

  await test.step('use the new version with no signal', async () => {
    await site.goDark();
    await launch(page, site);
    await openTemplate(page, 'Animal');
    await page.locator('#name').fill('Saved by new version');
    await page.getByRole('button', { name: 'Save observation' }).click();
    await page.getByRole('button', { name: 'View records' }).click();
    await expect(page.locator('.row')).toHaveCount(6);
    await page.getByRole('button', { name: '← Home' }).click();
    await page.getByRole('button', { name: 'Back up & export' }).click();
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
