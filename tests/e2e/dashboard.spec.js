import { unzipSync } from 'fflate';
import { readFileSync } from 'node:fs';
import { expect, launch, offlineReady, openTemplate, readDownload, test } from './helpers.js';

let page;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  await page.goto(site.url);
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const tile = label => page.locator('.tile', { hasText: label }).locator('b');
async function add(template, name) {
  await openTemplate(page, template);
  await page.locator('#name').fill(name);
  await button('✓ Save observation').click();
  await button('Back to home').click();
}

test('totals, bars and categories, with no signal', async ({ site }) => {
  await offlineReady(page);
  await site.goDark();
  await launch(page, site);
  await button(/Dashboard/).click();
  await expect(page.getByText('No observations yet')).toBeVisible();
  await expect(page.locator('.bars')).toHaveCount(0);
  await button('← Back').click();

  await add('Plant', 'Fern');
  await add('Plant', 'fern');
  await add('Reptile', 'Gecko');
  await button(/Dashboard/).click();
  await expect(tile('observations')).toHaveText('3');
  await expect(tile('different names')).toHaveText('2');
  await expect(tile('need details')).toHaveText('0');
  await expect(tile('not backed up')).toHaveText('3');
  await expect(button(/Plant/)).toContainText('2');
  await expect(button(/Animal/)).toHaveCount(0); // nothing to open
  const width = async name => (await page.locator('.bar-row', { hasText: name }).locator('.bar').boundingBox())?.width ?? 0;
  expect(await width('Plant')).toBeCloseTo(2 * await width('Reptile'), 0);

  await button(/Reptile/).click();
  await expect(page.getByRole('heading', { name: 'Reptile' })).toBeVisible();
  await expect(page.locator('.record')).toHaveCount(1);
  await expect(page.locator('.record')).toContainText('Gecko');
  await page.goBack(); // the phone's Back button
  await expect(tile('observations')).toHaveText('3');
  await button(/Reptile/).click();
  await button('Show all observations').click();
  await expect(page.locator('.record')).toHaveCount(3);
  await expect(page.locator('.backup')).toBeVisible();
});

test('sample data is labeled, counts a new observation, and is never stored or backed up', async ({ site }) => {
  await add('Plant', 'Real fern');
  await button(/Dashboard/).click();
  await button('Show sample data for a demo').click();
  await expect(page.getByText('Sample data is shown')).toBeVisible();
  await expect(tile('observations')).toHaveText('30');
  await expect(tile('not backed up')).toHaveText('1');
  await expect(page.locator('button.bar-row')).toHaveCount(0);
  await button('← Back').click();
  await add('Animal', 'Real frog');
  await button(/Dashboard/).click();
  await expect(page.getByText('Sample data is shown')).toBeVisible();
  await expect(tile('observations')).toHaveText('31');

  await button(/not backed up/).click();
  await expect(page.locator('.record')).toHaveCount(2);
  await expect(page.locator('.backup')).toContainText('includes a spreadsheet');
  const waiting = page.waitForEvent('download');
  await button('⬇ Back up').click();
  const path = await (await waiting).path();
  expect(readDownload(path).map(record => record.species).sort()).toEqual(['Real fern', 'Real frog']);
  const csv = Buffer.from(unzipSync(readFileSync(path))['observations.csv']).toString('utf8');
  expect(csv.trim().split('\r\n')).toHaveLength(3); // the column names and two rows
  expect(csv).toContain('Real frog');

  await button('No').click();
  await button('📊 Dashboard').click();
  await button('Remove sample data').click();
  await expect(tile('observations')).toHaveText('2');
  await button('Show sample data for a demo').click();
  await launch(page, site); // closing the app removes it too
  await button(/Dashboard/).click();
  await expect(tile('observations')).toHaveText('2');
});
