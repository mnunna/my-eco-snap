import { expect, launch, offlineReady, openRecord, openTemplate, readDownload, test } from './helpers.js';

test('sample data loads with no signal, can be edited, reset and removed, and leaves real observations alone', async ({ phone, site }) => {
  const page = phone.pages()[0] ?? await phone.newPage();
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  const rows = page.locator('.row');
  const card = page.locator('.record');
  await page.goto(site.url);
  await offlineReady(page);
  await site.goDark();
  await launch(page, site);

  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Real fern');
  await button('✓ Save observation').click();
  await button('View records').click();
  await button('Settings').click();
  await button('Load sample data').click();
  await expect(page.getByText('17 made-up observations are loaded')).toBeVisible();
  await button('← Back').click();
  await expect(page.locator('.sample-note')).toContainText('Includes 17 sample observations');
  await expect(rows).toHaveCount(18);
  await expect(rows.filter({ hasText: 'Sample' })).toHaveCount(17);

  // The photo and the voice note are really there.
  await openRecord(page, 'Small green tree frog');
  await expect(card.locator('.tag')).toHaveText(['Sample']); // not asked to back it up
  const photo = card.locator('img');
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate(img => img.naturalWidth)).toBe(1000);
  await button('← Records').click();
  await openRecord(page, 'Frog call beside stream');
  await expect(card.locator('audio')).toHaveCount(1);

  // They survive closing the app, unlike a demo that is only on screen.
  await launch(page, site);
  await expect(page.getByText('2 observations need details')).toBeVisible();
  await expect(button(/Back up & export/)).toContainText('1 not backed up yet'); // only the real one
  await button(/Back up & export/).click();
  await expect(page.locator('.backup')).toContainText('1 of 1 observation not in a backup yet');
  await expect(page.locator('.backup')).toContainText('The file also has 17 sample observations');
  const waiting = page.waitForEvent('download');
  await button('⬇ Back up').click();
  const saved = readDownload(await (await waiting).path());
  expect(saved).toHaveLength(18);
  expect(saved.filter(record => !record.sample).map(record => record.species)).toEqual(['Real fern']);
  await button('No').click();
  await button('← Home').click();

  await button(/^Records/).click();
  await openRecord(page, 'Anole');
  await button('Edit').click();
  await page.locator('#name').fill('Changed');
  await button('✓ Save changes').click();
  await button('View records').click();
  await expect(rows.filter({ hasText: 'Changed' })).toContainText('Sample');
  await button('Manage').click();
  await button('Reset sample data').click();
  await button('← Back').click();
  await expect(rows.filter({ hasText: 'Anole' })).toBeVisible();
  await expect(rows).toHaveCount(18);

  await button('Manage').click();
  await button('Remove sample data').click();
  await expect(button('Load sample data')).toBeVisible();
  await button('← Back').click();
  await expect(rows).toHaveText([/Real fern/]);
  await expect(page.locator('.sample-note')).toHaveCount(0);
});

test('an empty app offers sample data, and the dashboard counts it', async ({ phone, site }) => {
  const page = phone.pages()[0] ?? await phone.newPage();
  await page.goto(site.url);
  const button = name => page.getByRole('button', { name });
  await button(/^Records/).click();
  await button(/Try sample data/).click();
  await expect(page.locator('.row')).toHaveCount(17);
  await button('← Home').click();
  await button(/Dashboard/).click();
  await expect(page.locator('.tile').first()).toContainText('17');
  await expect(page.locator('.tile').last()).toContainText('0'); // nothing to back up
  await button(/Reptile/).click();
  await expect(page.locator('.row')).toHaveCount(2);
});
