import { expect, launch, offlineReady, openTemplate, test } from './helpers.js';

let page, dialogs;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  dialogs = [];
  page.on('dialog', d => { dialogs.push(d.message()); return d.accept(); });
  // The test decides when the position arrives. It answers every search that is waiting.
  await phone.addInitScript(() => {
    const searches = [];
    navigator.geolocation.getCurrentPosition = (ok, fail) => { searches.push({ ok, fail }); };
    window.gps = {
      ok: () => searches.splice(0).forEach(s => s.ok({ coords: { latitude: -3.1, longitude: -60.02, accuracy: 9, altitude: null }, timestamp: Date.now() })),
      fail: () => searches.splice(0).forEach(s => s.fail({ code: 1, message: 'denied' })),
    };
  });
  await page.goto(site.url);
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const fieldSwitch = () => page.getByRole('switch', { name: 'Glove mode' });
const fieldOn = async () => { await fieldSwitch().click(); await expect(button(/Quick Photo/)).toBeVisible(); };
const gps = result => page.evaluate(r => window.gps[r](), result);
const waiting = () => page.getByRole('button', { name: /needs? details/ });
const needsMicrophone = browserName => test.skip(browserName !== 'chromium', 'needs a simulated microphone');

test('the switch changes the screen at once and loses nothing', async () => {
  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Fern');
  await button('← Back').click();
  await button('← Home').click();
  await expect(fieldSwitch()).toHaveAttribute('aria-checked', 'false');
  await fieldOn();
  await expect(fieldSwitch()).toHaveAttribute('aria-checked', 'true');
  await expect(button(/New Observation/)).toHaveCount(0);
  await button(/Fern/).click(); // the draft is listed below the four actions
  await expect(page.locator('#name')).toHaveValue('Fern');
  await expect(page.getByRole('heading', { name: 'Plant observation' })).toBeVisible();
  await button('← Back').click();
  await fieldSwitch().click();
  await expect(button(/New Observation/)).toBeVisible();
  await expect(button(/Fern/)).toBeVisible();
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
  await expect(button(/Quick Photo/)).toBeVisible();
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
  await expect(button(/Quick Photo/)).toBeVisible();
  expect(errors).toEqual([]);
  expect(dialogs).toEqual([]);
});

test('the four actions fit on a small phone', async () => {
  await page.setViewportSize({ width: 375, height: 667 });
  await fieldOn();
  for (const name of [/Quick Photo/, /Voice Note/, /Location/, /Saved Records/]) await expect(button(name)).toBeInViewport({ ratio: 1 });
});

test('a voice note alone becomes an observation', async ({ browserName }) => {
  needsMicrophone(browserName);
  await fieldOn();
  await button(/Voice Note/).click();
  await expect(button(/Stop \(0:01\)/)).toBeVisible();
  await expect(button(/Quick Photo/)).toBeDisabled();
  await expect(button(/Location/)).toBeDisabled();
  await button(/Stop/).click();
  await expect(page.getByText('Voice note saved!')).toBeVisible();
  await expect(page.locator('.clip')).toHaveCount(1);
  await gps('ok');
  await expect(page.locator('.gps-out')).toContainText('±9 m');
  await button('Add details later').click();
  await waiting().click();
  await expect(page.locator('.record h3')).toContainText('🎙️');
  await button('Add details').click();
  await button(/Animal observation/).click();
  await page.locator('#name').fill('Tree frog');
  await button('✓ Save changes').click();
  await button('View field notebook').click();
  await expect(page.locator('.record')).toHaveCount(1);
  await expect(page.locator('.record .clip')).toHaveCount(1);
  await expect(page.locator('.record h3')).toContainText('Tree frog');
});

test('leaving while recording keeps the note and does not pull the user back', async ({ browserName }) => {
  needsMicrophone(browserName);
  await fieldOn();
  await button(/Voice Note/).click();
  await expect(button(/Stop \(0:01\)/)).toBeVisible();
  await button(/Saved Records/).click();
  await expect(page.locator('.record .clip')).toHaveCount(1);
  await button('← Home').click();
  await button(/Voice Note/).click();
  await expect(button(/Stop \(0:01\)/)).toBeVisible();
  await fieldSwitch().click();
  await expect(waiting()).toContainText('2 observations need details');
  await expect(button(/New Observation/)).toBeVisible();
});

test('a refused microphone and a full device are explained, and nothing is stored', async ({ browserName }) => {
  needsMicrophone(browserName);
  await fieldOn();
  await page.evaluate(() => {
    window.realMicrophone = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('denied'));
  });
  await button(/Voice Note/).click();
  await expect.poll(() => dialogs.join()).toContain('Microphone unavailable');
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = window.realMicrophone;
    IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); };
  });
  await button(/Voice Note/).click();
  await expect(button(/Stop \(0:01\)/)).toBeVisible();
  await button(/Stop/).click();
  await expect.poll(() => dialogs.at(-1)).toBe('The voice note was not saved: device storage is full.');
  await button(/Saved Records/).click();
  await expect(page.getByText('No observations yet')).toBeVisible();
});

test('a location is saved with no signal, and confirmed on the button', async ({ site }) => {
  await fieldOn();
  await site.goDark();
  await button(/Location/).click();
  await expect(button(/Finding location/)).toBeDisabled();
  await gps('fail');
  await expect(button(/Location/)).toContainText('Not saved. Location permission denied');
  await expect(waiting()).toHaveCount(0);
  await button(/Location/).click();
  await gps('ok');
  await expect(button(/Location/)).toContainText('✓ Saved: -3.100000, -60.020000 (±9 m)');
  await waiting().click();
  await expect(page.locator('.record')).toHaveCount(1);
  await expect(page.locator('.record h3')).toContainText('📍');
  await expect(page.locator('.record .gps-line')).toContainText('±9 m');
});

test('a location that arrives on another screen is saved, and the user stays there', async () => {
  await fieldOn();
  await button(/Location/).click();
  await button(/Saved Records/).click();
  await expect(page.getByText('No observations yet')).toBeVisible();
  await gps('ok');
  await expect(page.locator('.record')).toHaveCount(1);
});

test('a location that arrives while recording does not cut the recording off', async ({ browserName }) => {
  needsMicrophone(browserName);
  await fieldOn();
  await button(/Location/).click();
  await button(/Voice Note/).click();
  await expect(button(/Stop \(0:01\)/)).toBeVisible();
  await gps('ok');
  await expect(waiting()).toContainText('1 observation needs details');
  await expect(button(/Stop \(0:02\)/)).toBeVisible();
  await button(/Stop/).click();
  await expect(page.getByText('Voice note saved!')).toBeVisible();
});
