import { expect, openTemplate, test, unpackV1 } from './helpers.js';

// The move to React should not change how EcoSnap looks. Compares each screen with V1.
// Remove this test once V2 starts changing screens on purpose.
const screens = {
  home: async () => {},
  choose: page => page.getByRole('button', { name: 'New Observation' }).click(),
  plant: page => openTemplate(page, 'Plant'),
  animal: page => openTemplate(page, 'Animal'),
  reptile: page => openTemplate(page, 'Reptile'),
  carbon: page => openTemplate(page, 'Carbon Cycle'),
  notebook: page => page.getByRole('button', { name: 'Saved Records' }).click(),
  offline: async page => {
    await page.getByRole('button', { name: 'Offline Mode' }).click();
    await page.getByText('Ready ✓').waitFor();
  },
};

test('every screen looks the same as V1', async ({ phone, site }) => {
  const v1 = unpackV1();
  const page = phone.pages()[0] ?? await phone.newPage();
  const shots = {};
  for (const folder of [v1.folder, 'dist']) {
    site.folder = folder;
    await page.goto(site.url);
    await page.evaluate(() => navigator.serviceWorker.ready);
    for (const [name, open] of Object.entries(screens)) {
      await page.goto(site.url);
      await open(page);
      await page.evaluate(() => Promise.all([...document.images].filter(i => i.checkVisibility()).map(i => i.decode().catch(() => {}))));
      // The forest behind the home screen is a CSS background, so wait for it separately.
      await page.evaluate(async () => {
        const forest = new Image();
        forest.src = new URL('/forest.svg', location.href);
        await forest.decode();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      });
      const shot = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
      if (folder === v1.folder) shots[name] = shot;
      else {
        await test.info().attach(name + '-v1', { body: shots[name], contentType: 'image/png' });
        await test.info().attach(name + '-new', { body: shot, contentType: 'image/png' });
        expect.soft(shot.equals(shots[name]), name + ' differs from V1').toBe(true);
      }
    }
  }
  v1.remove();
});
