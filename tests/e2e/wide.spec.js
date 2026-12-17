import { expect, fakeMapImages, launch, makePhoto, test } from './helpers.js';

// Tablets and computers: the menu is at the side, and Records can show a list and an observation together.
const UPRIGHT = { width: 820, height: 1180 };
const SIDEWAYS = { width: 1180, height: 820 };

let page;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  await page.setViewportSize(SIDEWAYS);
  await fakeMapImages(phone, site);
  await launch(page, site);
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const rows = () => page.locator('.row');
const chosen = () => page.locator('.row[aria-current]');
const shown = () => page.locator('.pane-record h2');
const menu = name => page.locator('.side').getByRole('button', { name });
async function sample() {
  await button(/Try sample data/).click();
  await expect(page.getByText('Latest finds')).toBeVisible();
}

test('turning a tablet keeps what is typed in the form', async () => {
  await menu('New Observation').click();
  await button(/Plant observation/).click();
  await page.locator('#name').fill('Fern');
  await page.locator('#name').evaluate(el => { el.sameAsBefore = true; });
  await expect(button('✓ Save observation')).toBeInViewport({ ratio: 1 });
  for (const size of [UPRIGHT, { width: 500, height: 800 }, SIDEWAYS]) {
    await page.setViewportSize(size);
    await expect(page.locator('#name')).toHaveValue('Fern');
    await expect(button('✓ Save observation')).toHaveCount(1);
  }
  expect(await page.locator('#name').evaluate(el => el.sameAsBefore)).toBe(true); // never taken away, so a recording would go on
  await button('✓ Save observation').click();
  await button('View records').click();
  await expect(shown()).toContainText('Fern');
});

test('a phone keeps its own layout, also on its side', async () => {
  for (const size of [{ width: 390, height: 844 }, { width: 956, height: 440 }]) {
    await page.setViewportSize(size);
    await expect(page.locator('.side')).toHaveCount(0);
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('.menu .menu-btn').first()).toBeVisible();
  }
});

test('Records shows the chosen observation next to the list', async () => {
  page.on('dialog', d => d.accept());
  await sample();
  await menu('Records').click();
  await expect(rows()).toHaveCount(17);
  await expect(shown()).toContainText('Broadleaf'); // the first one, so the space is never empty
  await page.locator('.row', { hasText: 'Heliconia' }).last().click();
  await expect(shown()).toContainText('Heliconia');
  await expect(chosen()).toBeInViewport();

  await button('Edit').click();
  await button('← Back').click();
  await expect(chosen()).toHaveText(/Heliconia.*marker 1/);
  await button('Delete').click();
  await expect(rows()).toHaveCount(16);
  await expect(shown()).toContainText('Bracket fungus'); // the next one

  await page.getByRole('searchbox').fill('howler');
  await expect(shown()).toContainText('Howler monkey');
  await page.getByRole('searchbox').fill('zzz');
  await expect(shown()).toHaveCount(0);
  await menu('Records').click(); // starts over
  await expect(rows()).toHaveCount(16);
});

test('an upright tablet opens an observation on its own, and goes back to where it was', async () => {
  await page.setViewportSize(UPRIGHT);
  await sample();
  await page.locator('.row', { hasText: 'tree frog' }).click();
  await button('← Home').click();
  await menu('Records').click();
  await page.locator('.row', { hasText: 'tree frog' }).click();
  await expect(page.locator('.record h2')).toContainText('tree frog');
  await button('← Records').click();
  await expect(page.locator('.row', { hasText: 'tree frog' })).toBeFocused();
});

test('from the map to an observation, and back to the map', async () => {
  await sample();
  await button('Open map').click();
  await page.locator('.pin').first().click({ force: true });
  await button('Open observation').click();
  await expect(shown()).toHaveCount(1);
  await button('← Map').click();
  await expect(page.locator('.map-legend')).toBeVisible();
});

test('Home leads to unfinished work, and a photo can be added from any screen', async () => {
  await sample();
  await page.locator('.todo .row', { hasText: 'Frog call' }).click();
  await expect(page.getByText('Choose a template')).toBeVisible();
  await menu('Dashboard').click();
  await page.locator('.side .quick-input').setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: await makePhoto(page, 300, 200) });
  await expect(page.getByText('Photo saved!')).toBeVisible();
  await menu('Home').click();
  await expect(page.getByText('3 observations need details')).toBeVisible();
});
