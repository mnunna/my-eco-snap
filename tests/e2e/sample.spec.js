import { expect, launch, offlineReady, openTemplate, readDownload, test } from './helpers.js';

test('sample data loads with no signal, can be edited, reset and removed, and leaves real observations alone', async ({ phone, site }) => {
  const page = phone.pages()[0] ?? await phone.newPage();
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  const records = page.locator('.record');
  await page.goto(site.url);
  await offlineReady(page);
  await site.goDark();
  await launch(page, site);

  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Real fern');
  await button('✓ Save observation').click();
  await button('View field notebook').click();
  await button('Load sample data').click();
  await expect(page.getByText('Sample data is loaded')).toBeVisible();
  await expect(records).toHaveCount(15);
  await expect(page.locator('.tag', { hasText: 'Sample' })).toHaveCount(14);
  await expect(page.locator('.backup', { hasText: '15 of 15 observations not in a backup yet' })).toBeVisible();

  // The photo and the voice note are really there.
  const photo = records.filter({ hasText: 'Small green tree frog' }).locator('img');
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate(img => img.naturalWidth)).toBe(1000);
  await expect(records.filter({ hasText: 'Frog call beside stream' }).locator('audio')).toHaveCount(1);

  // They survive closing the app, unlike a demo that is only on screen.
  await launch(page, site);
  await expect(page.getByText('2 observations need details')).toBeVisible();
  await button(/Saved Records/).click();
  await expect(records).toHaveCount(15);

  const waiting = page.waitForEvent('download');
  await button('⬇ Back up').click();
  const saved = readDownload(await (await waiting).path());
  expect(saved).toHaveLength(15);
  expect(saved.filter(record => !record.sample).map(record => record.species)).toEqual(['Real fern']);
  await button('No').click();

  const anole = records.filter({ hasText: 'Sample: Anole' });
  await anole.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.locator('#name').fill('Changed');
  await button('✓ Save changes').click();
  await button('View field notebook').click();
  await expect(records.filter({ hasText: 'Changed' }).locator('.tag', { hasText: 'Sample' })).toBeVisible();
  await button('Reset sample data').click();
  await expect(anole).toBeVisible();
  await expect(records).toHaveCount(15);

  await button('📊 Dashboard').click();
  await button(/Reptile/).click();
  await expect(records).toHaveCount(2);
  await button('← Back').click();
  await button('Remove sample data').click();
  await expect(button('Load sample data')).toBeVisible();
  await button('← Back').click();
  await expect(records).toHaveCount(1);
  await expect(records).toContainText('Real fern');
});
