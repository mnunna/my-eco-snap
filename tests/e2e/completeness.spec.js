import { expect, makePhoto, openRecord, openSaved, openTemplate, test } from './helpers.js';

let page;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  await page.goto(site.url);
});
const button = name => page.getByRole('button', { name, exact: true });

test('the score rises, items jump to their field, and saving is not blocked', async () => {
  await openTemplate(page, 'Plant');
  const box = page.locator('.complete');
  await expect(box).toHaveCount(0); // an empty form is not called incomplete
  await page.locator('#name').fill('Fern');
  await expect(box).toContainText('14% complete');
  await button('+ Leaf color').click();
  await expect(page.locator('#detail1')).toBeFocused();
  await expect(page.locator('#detail1')).toBeInViewport();
  await page.keyboard.type('Green');
  await expect(box).toContainText('29% complete');
  await expect(button('+ Leaf color')).toHaveCount(0);
  await button('+ Photo').click();
  await expect(page.locator('#addPhoto')).toBeInViewport();
  await button('✓ Save observation').click();
  await expect(page.getByText('Observation saved!')).toBeVisible();
});

test('a missing item on a card opens the record at that field', async ({ site }) => {
  await openTemplate(page, 'Animal');
  await page.locator('#name').fill('Frog');
  await button('✓ Save observation').click();
  await openSaved(page);
  await site.goDark(); // no signal needed
  await page.locator('summary').click();
  await expect(page.locator('summary')).toHaveText('14% complete · 6 missing');
  await button('+ Field notes').click();
  await expect(page.locator('#notes')).toBeFocused();
  await expect(page.locator('#notes')).toBeInViewport({ ratio: 0.9 });
  await page.locator('#notes').fill('Calling at night');
  await button('✓ Save changes').click();
  await openSaved(page);
  await expect(page.locator('summary')).toHaveText('29% complete · 5 missing');
});

test('a missing item on a Quick Capture opens the template list', async () => {
  const buffer = await makePhoto(page, 600, 400);
  await page.locator('.quick-input').setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer });
  await button('Add details later').click();
  await page.getByRole('button', { name: /needs details/ }).click();
  await openRecord(page);
  await page.locator('summary').click();
  await button('+ Template').click();
  await expect(page.getByText('Choose a template')).toBeVisible();
});
