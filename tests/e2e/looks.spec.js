import { mkdirSync } from 'node:fs';
import { expect, fakeMapImages, launch, makePhoto, openRecord, openRecords, test } from './helpers.js';

// Visits every screen and measures it, in normal mode and in Glove Mode.
// For screenshots to look at: SCREENSHOTS=some-folder npx playwright test looks

const TYPES = ['plant', 'animal', 'reptile', 'fungi', 'amphibian', 'carbon', 'disturbance'];

// Runs in the page. Returns a list of everything that is wrong with what is on screen.
function inspect({ minimum, textBoxes, contrast }) {
  const problems = [];
  const visible = el => el.checkVisibility({ visibilityProperty: true }) && el.getBoundingClientRect().width > 1;
  const name = el => `"${(el.getAttribute('aria-label') || el.title || el.innerText || el.id || el.tagName).trim().slice(0, 40)}"`;
  const controls = [...document.querySelectorAll('button, a, summary')].filter(visible);
  const boxes = textBoxes ? [...document.querySelectorAll('input, textarea')].filter(visible) : [];
  for (const el of [...controls, ...boxes]) {
    const { width, height } = el.getBoundingClientRect();
    if (height < minimum - 0.5 || width < minimum - 0.5) problems.push(`${name(el)} is ${Math.round(width)} x ${Math.round(height)} px`);
  }
  controls.forEach((a, i) => controls.slice(i + 1).forEach(b => {
    if (a.contains(b) || b.contains(a)) return;
    const fixed = el => el.closest('header, .save-bar, .side, .form-bar, .pane-list'); // these stay in view while the page scrolls under them, or scroll on their own
    if (fixed(a) !== fixed(b)) return;
    const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
    const across = Math.min(p.right, q.right) - Math.max(p.left, q.left);
    const down = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (across > 1 && down > 1) problems.push(`${name(a)} overlaps ${name(b)}`);
  }));
  // The shell hides what sticks out, so look at each element as well as the page.
  const screen = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > screen) problems.push('the page scrolls sideways');
  for (const el of document.querySelectorAll('button, a, p, small, h2, h3, label, input, textarea, .tag, .status')) {
    if (visible(el) && !el.closest('.sr-only')) {
      const box = el.getBoundingClientRect();
      if (!el.closest('.chips') && (box.right > screen + 1 || box.left < -1)) problems.push(`${name(el)} sticks out of the screen`);
      if (el.matches('button, .j-label, .status') && el.scrollWidth > el.clientWidth + 1) problems.push(`${name(el)} is cut off`);
    }
  }
  if (!contrast) return problems;

  // Contrast, as defined by WCAG.
  const parse = text => {
    const [r, g, b, a = 1] = text.match(/[\d.]+/g).map(Number);
    return [r, g, b, a];
  };
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3]));
  const light = color => {
    const [r, g, b] = color.map(c => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const behind = el => {
    if (!el) return [255, 255, 255];
    const style = getComputedStyle(el);
    if (style.backgroundImage !== 'none') problems.push(`${name(el)} has a picture or gradient behind its text`);
    if (style.opacity !== '1') problems.push(`${name(el)} is see-through`);
    const color = parse(style.backgroundColor);
    return color[3] === 1 ? color.slice(0, 3) : over(color, behind(el.parentElement));
  };
  const compare = (el, text) => {
    const under = behind(el);
    const [a, b] = [light(over(parse(text), under)), light(under)];
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < contrast) problems.push(`${name(el)} has a contrast of ${ratio.toFixed(1)}`);
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    if (/[\p{L}\p{N}]/u.test(walker.currentNode.data) && visible(el) && !el.closest('script, style, .sr-only')) compare(el, getComputedStyle(el).color);
  }
  for (const el of boxes) {
    compare(el, getComputedStyle(el).color);
    if (el.placeholder) compare(el, getComputedStyle(el, '::placeholder').color);
  }
  return [...new Set(problems)];
}

// One observation per template with everything on it, and one quick capture.
async function fillNotebook(page) {
  const photo = [...await makePhoto(page, 300, 200)];
  await page.evaluate(async ([bytes, types]) => {
    const db = await new Promise(done => { const r = indexedDB.open('EcoSnapFieldNotebook', 1); r.onsuccess = () => done(r.result); });
    const store = db.transaction('observations', 'readwrite').objectStore('observations');
    const blob = new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' });
    const full = {
      location: 'By the river', notes: 'Seen twice', details: {}, gps: { lat: -3.123456, lon: -60.123456, acc: 12 },
      photos: [{ blob, type: 'image/jpeg', takenAt: 'a' }, { blob, type: 'image/jpeg', takenAt: 'b' }],
      audio: [{ blob: new Blob(['x'], { type: 'audio/webm' }), type: 'audio/webm', duration: 5, recordedAt: 'c' }],
    };
    types.forEach((type, i) => store.put({ ...full, id: type, type, species: 'Name of ' + type, createdAt: `2026-12-0${i + 2}T10:00:00.000Z`, updatedAt: '2026-12-09T10:00:00.000Z' }));
    store.put({ ...full, id: 'quick', type: '', species: '', location: '', notes: '', gps: null, createdAt: '2026-12-01T10:00:00.000Z' });
    await new Promise(done => { store.transaction.oncomplete = done; });
    db.close();
  }, [photo, TYPES]);
}

async function tour(page, site, look) {
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  const rows = page.locator('.row');
  await look('home, empty');
  await openRecords(page);
  await look('records, empty');
  await button('← Home').click();
  await fillNotebook(page);
  await openRecords(page);
  await expect(rows).toHaveCount(TYPES.length + 1);
  await look('records');
  await page.getByRole('searchbox').fill('nothing like this');
  await look('records, no match');
  await page.getByRole('searchbox').fill('');
  await button('Settings').click();
  await look('settings');
  await button('Load sample data').click();
  await expect(button('Remove sample data')).toBeVisible();
  await look('settings with sample data');
  await button('← Back').click();
  await expect(rows).toHaveCount(TYPES.length + 1 + 17);
  await look('records with sample data');
  await button('Map').click();
  await expect(page.locator('.pin')).toHaveCount(TYPES.length + 15);
  await page.locator('.pin').last().click();
  await expect(page.locator('.map-pick')).toBeVisible();
  await page.waitForTimeout(400); // the zoom has ended
  expect(await page.locator('.leaflet-control-scale-line').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1); // its text fits
  await look('map');
  await button(/Map background/).click();
  await look('map without background');
  await button(/Map background/).click();
  await button('← Home').click();
  await button(/Dashboard/).click();
  await expect(page.locator('.bars')).toHaveCount(2);
  await look('dashboard with sample data');
  await button('Manage').click();
  await button('Remove sample data').click();
  await expect(button('Load sample data')).toBeVisible();
  await button('Delete all observations').click();
  await look('delete all');
  await button('Cancel').click();
  await button('← Back').click();
  await look('dashboard');
  await button(/Reptile/).click();
  await expect(rows).toHaveCount(1);
  await look('one category');
  await button('← Dashboard').click();
  await button('← Home').click();
  await button(/Back up & export/).click();
  await look('back up');
  const download = page.waitForEvent('download');
  await button('⬇ Back up').click();
  await download;
  await look('after a backup');
  await button('No').click();
  await button('← Home').click();
  await openRecords(page);
  for (const type of TYPES) {
    await openRecord(page, 'Name of ' + type);
    await page.locator('summary').click();
    await look('record ' + type);
    await button('Edit').click();
    await expect(page.locator('.rm')).toHaveCount(2);
    await look('form ' + type);
    if (type === 'plant') {
      await page.locator('#notes').fill('Changed');
      await button('Oval').click();
      await button('One more').click();
      await look('form with changes');
    }
    await button('← Back').click();
    await button('← Records').click();
    await expect(rows).toHaveCount(TYPES.length + 1);
  }
  await button('← Home').click();
  await expect(page.locator('.draft-btn')).toHaveCount(1);
  await look('home, work waiting');
  await button(/2 observations need details/).click();
  await look('needs details');
  await openRecord(page, 'Quick Capture');
  await button('Add details').click();
  await look('template list');
  await button(/Plant observation/).click();
  await button('✓ Save changes').click();
  await expect(page.getByText('Changes saved!')).toBeVisible();
  await look('saved');
  await button('Back to home').click();
  await button(/New Observation/).click();
  await button(/Animal observation/).click();
  await look('form, empty');
  await page.locator('#name').fill('Toucan');
  await button('✓ Save observation').click();
  await expect(page.getByText('No position.')).toBeVisible();
  await look('saved, new');
  await button('Back to home').click();
  await page.locator('.quick-input').setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: await makePhoto(page, 300, 200) });
  await expect(page.getByText('Photo saved!')).toBeVisible();
  await expect(page.getByText('No position.')).toBeVisible();
  await look('captured');
  await site.goDark();
  await page.evaluate(() => { Object.defineProperty(navigator, 'onLine', { get: () => false }); window.dispatchEvent(new Event('offline')); });
  await expect(page.locator('.off-note')).toBeVisible();
  await look('offline');
}

const modes = [
  { mode: 'normal', minimum: 44 },
  { mode: 'field', minimum: 64, textBoxes: true, contrast: 7 },
];

for (const { mode, ...rules } of modes) {
  for (const [width, theme] of [[320, 'light'], [390, 'dark']]) {
    test(`${mode} mode, ${theme} theme, at ${width} px: every screen can be used`, async ({ phone, site }) => {
      const page = phone.pages()[0] ?? await phone.newPage();
      page.on('dialog', d => d.accept());
      await page.setViewportSize({ width, height: 667 });
      await page.emulateMedia({ colorScheme: theme });
      await phone.addInitScript(() => {
        navigator.geolocation.getCurrentPosition = (ok, fail) => fail({ code: 1, message: 'denied' });
      });
      await fakeMapImages(phone, site);
      await launch(page, site);
      if (mode === 'field') await page.getByRole('switch', { name: 'Gloves' }).click();
      const all = [];
      const look = async screen => {
        all.push(...(await page.evaluate(inspect, rules)).map(problem => `${screen}: ${problem}`));
        if (!process.env.SCREENSHOTS) return;
        mkdirSync(process.env.SCREENSHOTS, { recursive: true });
        await page.screenshot({ path: `${process.env.SCREENSHOTS}/${test.info().project.name}-${mode}-${theme}-${width}-${screen.replace(/\W+/g, '-')}.png`, fullPage: true });
      };
      await tour(page, site, look);
      expect(all).toEqual([]);
    });
  }
}

// Tablets and computers, where the menu is at the side.
async function wideTour(page, look) {
  const menu = name => page.locator('.side').getByRole('button', { name });
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  await look('home, empty');
  await fillNotebook(page);
  await menu('Settings').click();
  await look('settings');
  await menu('Home').click();
  await expect(page.locator('.overview .pin')).toHaveCount(TYPES.length);
  await look('home');
  await menu('Records').click();
  await expect(page.locator('.row')).toHaveCount(TYPES.length + 1);
  await look('records');
  await page.locator('.row', { hasText: 'Name of amphibian' }).click();
  await expect(page.locator('.record h2')).toContainText('amphibian');
  await page.locator('.record summary').click();
  await look('record');
  await button('Edit').click();
  await expect(page.locator('.rm')).toHaveCount(2);
  await look('form');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await look('form, end');
  await menu('Records').click();
  await button('Map').click();
  await expect(page.locator('.pin')).toHaveCount(TYPES.length);
  await look('map');
  await menu('Dashboard').click();
  await expect(page.locator('.bars')).toHaveCount(2);
  await look('dashboard');
  await menu('New Observation').click();
  await look('template list');
  await menu('Back up & export').click();
  await look('back up');
}

for (const { mode, ...rules } of modes) {
  for (const [width, height, theme] of [[744, 1133, 'light'], [820, 1180, 'dark'], [1024, 768, 'light'], [1180, 820, 'dark'], [1440, 900, 'light'], [1920, 1080, 'dark']]) {
    test(`${mode} mode, ${theme} theme, at ${width} x ${height} px: every screen can be used`, async ({ phone, site }) => {
      const page = phone.pages()[0] ?? await phone.newPage();
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: theme });
      await fakeMapImages(phone, site);
      await launch(page, site);
      if (mode === 'field') await page.getByRole('switch', { name: /Glove/ }).click();
      await page.waitForTimeout(200); // the buttons have faded to their new color
      const all = [];
      await wideTour(page, async screen => {
        all.push(...(await page.evaluate(inspect, rules)).map(problem => `${screen}: ${problem}`));
      });
      expect(all).toEqual([]);
    });
  }
}

test('the Share page can be used', async ({ phone, site }) => {
  const page = phone.pages()[0] ?? await phone.newPage();
  await page.goto(site.url + '/share');
  const { height } = await page.locator('a.back').boundingBox();
  expect(height).toBeGreaterThanOrEqual(44);
});
