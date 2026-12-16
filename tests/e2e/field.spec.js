import { expect, launch, offlineReady, openTemplate, test } from './helpers.js';

let page, dialogs;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  dialogs = [];
  page.on('dialog', d => { dialogs.push(d.message()); return d.accept(); });
  await page.goto(site.url);
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const fieldSwitch = () => page.getByRole('switch', { name: 'Glove mode' });
const fieldOn = async () => { await fieldSwitch().click(); await expect(page.locator('html')).toHaveClass(/field/); };

test('the switch changes the screen at once and loses nothing', async () => {
  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Fern');
  await button('← Back').click();
  await button('← Home').click();
  await expect(fieldSwitch()).toHaveAttribute('aria-checked', 'false');
  await fieldOn();
  await expect(fieldSwitch()).toHaveAttribute('aria-checked', 'true');
  await button(/1 observation needs details/).click();
  await expect(page.locator('.record.draft')).toContainText('Fern');
  await button('Continue draft').click();
  await expect(page.locator('#name')).toHaveValue('Fern');
  await expect(page.getByRole('heading', { name: 'Plant observation' })).toBeVisible();
  await button('← Back').click();
  await fieldSwitch().click();
  await expect(page.locator('.record.draft')).toContainText('Fern');
  await button('← Home').click();
  await expect(button(/New Observation/)).toBeVisible();
  await expect(button(/1 observation needs details/)).toBeVisible();
});

test('it is still on after reopening with no internet, without a bright flash', async ({ phone, site }) => {
  await offlineReady(page);
  await fieldOn();
  await site.goDark();
  await phone.addInitScript(() => {
    window.bright = false;
    new MutationObserver(() => {
      if (document.body && !document.documentElement.classList.contains('field')) window.bright = true;
    }).observe(document, { childList: true, subtree: true });
  });
  await launch(page, site);
  await expect(button(/Quick Capture/)).toBeVisible();
  expect(await page.evaluate(() => window.bright)).toBe(false);
});

test('it works when the browser refuses to store the choice', async ({ phone, site }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await phone.addInitScript(() => {
    for (const action of ['getItem', 'setItem', 'removeItem']) Storage.prototype[action] = () => { throw new DOMException('no', 'SecurityError'); };
  });
  await launch(page, site);
  await fieldOn();
  await button(/Saved Records/).click();
  await button('← Home').click();
  await expect(button(/Quick Capture/)).toBeVisible();
  expect(errors).toEqual([]);
  expect(dialogs).toEqual([]);
});

test('the home screen has the same options in both modes', async () => {
  const options = () => page.locator('.menu .menu-btn').allInnerTexts();
  await expect(page.getByText('✓ Ready for offline')).toBeVisible(); // by then the offline button is gone
  const normal = await options();
  expect(normal.join()).toMatch(/Quick Capture.*New Observation.*Saved Records.*Dashboard.*Share EcoSnap/s);
  await fieldOn();
  expect(await options()).toEqual(normal);
  const heights = await page.locator('.menu .menu-btn').evaluateAll(all => all.map(el => Math.round(el.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBe(1); // Share is a link, the others are buttons
});
