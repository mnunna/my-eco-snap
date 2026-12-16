import { expect, openRecord, openRecords, openTemplate, test } from './helpers.js';

let page;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  await page.goto(site.url);
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const rows = () => page.locator('.row');
const search = () => page.getByRole('searchbox');

test('search and filters work together, and Back returns to the same place', async () => {
  await openRecords(page);
  await button(/Try sample data/).click();
  await expect(rows()).toHaveCount(15);
  await search().fill('STREAM heliconia'); // every word, anywhere
  await expect(rows()).toHaveCount(1);
  await search().fill('zzz');
  await expect(page.getByText('Nothing matches your search.')).toBeVisible();
  await search().fill('north transect');
  await button(/Plant/).click();
  await expect(rows()).toHaveCount(2);

  await openRecord(page, 'Heliconia');
  await button('← Records').click();
  await expect(search()).toHaveValue('north transect');
  await expect(button(/Plant/)).toHaveAttribute('aria-pressed', 'true');
  await expect(rows()).toHaveCount(2);

  await search().fill('');
  await button('All 15').click();
  await openRecord(page, 'Leaf litter layer'); // the last one
  await page.goBack();
  await expect(rows().last()).toBeFocused();
  await expect(rows().last()).toBeInViewport();
});

test('a new observation goes from an empty list to the one that was saved', async () => {
  await openRecords(page);
  await button('Make your first observation').click();
  await button(/Plant observation/).click();
  await expect(page.locator('#addPhoto')).toBeInViewport(); // photo and save need no scrolling
  await expect(button('✓ Save observation')).toBeInViewport({ ratio: 1 });
  await page.locator('#name').fill('Fern');
  await button('✓ Save observation').click();
  await button('View records').click();
  await expect(rows()).toHaveText([/Fern/]);
  await expect(rows()).toBeFocused();
});

test('opening Settings from a form loses nothing, and the theme is kept', async () => {
  await openTemplate(page, 'Animal');
  await page.locator('#name').fill('Frog');
  await button('Settings').click();
  const dark = page.getByRole('switch', { name: 'Dark theme' });
  await expect(dark).toHaveAttribute('aria-checked', 'false');
  await dark.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await button('← Back').click();
  await expect(page.locator('#name')).toHaveValue('Frog');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
