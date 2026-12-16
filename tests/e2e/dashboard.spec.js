import { expect, launch, offlineReady, openAnimal, openTemplate, test } from './helpers.js';

let page;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  await page.goto(site.url);
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const tile = label => page.locator('.tile', { hasText: label }).locator('b');
async function add(template, name) {
  if (template === 'Reptile') await openAnimal(page, template);
  else await openTemplate(page, template);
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
  await button('← Home').click();

  await add('Plant', 'Fern');
  await add('Plant', 'fern');
  await add('Reptile', 'Gecko');
  await button(/Dashboard/).click();
  await expect(tile('observations')).toHaveText('3');
  await expect(tile('different names')).toHaveText('2');
  await expect(tile('need details')).toHaveText('0');
  await expect(tile('not backed up')).toHaveText('3');
  await expect(button(/Plant/)).toContainText('2');
  await expect(button(/Fungi/)).toHaveCount(0); // nothing to open
  await expect(button(/Animal/)).toContainText('1'); // the reptile is an animal
  const width = async name => (await page.locator('.bar-row', { hasText: name }).locator('.bar').boundingBox())?.width ?? 0;
  expect(await width('Plant')).toBeCloseTo(2 * await width('Animal'), 0);
  await expect(page.locator('.part')).toHaveText([/Reptile\s*1/]); // a type of animal: only its number, below Animal
  await expect(page.locator('.part .bar')).toHaveCount(0);

  await button(/Reptile/).click();
  await expect(button(/Reptile/)).toHaveAttribute('aria-pressed', 'true');
  await expect(button(/Reptile/)).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.row')).toHaveText([/Gecko/]);
  await page.goBack(); // the phone's Back button
  await expect(tile('observations')).toHaveText('3');
  await button(/Reptile/).click();
  await button('All 3').click();
  await expect(page.locator('.row')).toHaveCount(3);
  await button('← Dashboard').click();
  await button(/not backed up/).click();
  await expect(page.locator('.backup')).toContainText('3 of 3 observations not in a backup yet');
  await button('← Dashboard').click();
  await expect(tile('observations')).toHaveText('3');
});
