import { expect, openAnimal, openSaved, openTemplate, test } from './helpers.js';

let page;
test.beforeEach(async ({ phone, site }) => {
  page = phone.pages()[0] ?? await phone.newPage();
  page.on('dialog', d => d.accept());
  // The test decides when the position arrives. window.searches counts how often it was asked for.
  await phone.addInitScript(() => {
    window.searches = [];
    navigator.geolocation.getCurrentPosition = (ok, fail) => { window.searches.push({ ok, fail }); };
  });
  await page.goto(site.url);
});
const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
const searches = () => page.evaluate(() => window.searches.length);
const found = () => page.evaluate(() => window.searches.at(-1).ok({ coords: { latitude: -3.1, longitude: -60.02, accuracy: 9, altitude: null }, timestamp: Date.now() }));
const save = () => button('✓ Save observation').click();

test('answers can be tapped, changed, cleared or typed', async () => {
  await openTemplate(page, 'Animal');
  const behavior = page.locator('#detail1');
  await button('Feeding').click();
  await expect(behavior).toHaveValue('Feeding');
  await expect(button('Feeding')).toHaveAttribute('aria-pressed', 'true');
  await button('Calling').click();
  await expect(behavior).toHaveValue('Calling');
  await button('Calling').click();
  await expect(behavior).toHaveValue('');
  await behavior.fill('Feeding on nectar');
  await expect(button('Feeding')).toHaveCount(0); // a stray tap cannot replace typed words
  await button('Bird').click();
  await page.locator('#name').fill('Hummingbird');
  await save();
  await openSaved(page);
  await expect(page.locator('.record')).toContainText('Animal type: Bird');
  await expect(page.locator('.record')).toContainText('Behavior: Feeding on nectar');
});

test('a count starts empty, survives leaving the form, and can be cleared later', async () => {
  await openTemplate(page, 'Animal');
  const count = page.getByLabel('How many?');
  await expect(count).toHaveValue('');
  await expect(button('One less')).toBeDisabled();
  await button('One more').click();
  await button('One more').click();
  await expect(count).toHaveValue('2');
  await page.locator('#name').fill('Toucan');
  await button('← Back').click();
  await button(/Animal observation/).click();
  await expect(count).toHaveValue('2');
  await count.fill('15');
  await save();
  await openSaved(page);
  await expect(page.locator('.record')).toContainText('Count: 15');
  await button('Edit').click();
  await expect(count).toHaveValue('15');
  await count.fill('');
  await button('✓ Save changes').click();
  await openSaved(page);
  await expect(page.locator('.record h2')).toContainText('Toucan');
  await expect(page.locator('.record')).not.toContainText('Count');
});

test('a frog that was heard needs only taps and a name, with no signal', async ({ site }) => {
  await site.goDark();
  await openAnimal(page, 'Amphibian');
  for (const answer of ['Adult', 'Pond edge', 'Heard']) await button(answer).click();
  await page.locator('#name').fill('Glass frog');
  await save();
  await openSaved(page);
  for (const text of ['🐸 Glass frog', 'Animal type: Amphibian', 'Life stage: Adult', 'Habitat: Pond edge', 'Seen or heard: Heard']) await expect(page.locator('.record')).toContainText(text);
});

test('the questions follow the type, and hidden answers come back', async () => {
  await openAnimal(page, 'Reptile');
  const box = name => page.getByRole('textbox', { name, exact: true });
  await box('Habitat').fill('Rock');
  await box('Skin pattern').fill('Striped');
  await button('Amphibian').click(); // the chosen answer and the others stay in view
  await expect(box('Skin pattern')).toHaveCount(0);
  await expect(box('Life stage')).toBeVisible();
  await expect(box('Habitat')).toHaveValue('Rock');
  await button('← Back').click(); // also in a draft
  await button(/Animal observation/).click();
  await button('Reptile').click();
  await expect(box('Skin pattern')).toHaveValue('Striped');
  await button('Bird').click();
  await expect(box('Skin pattern')).toHaveCount(0);
  await box('Discovery name').fill('Toucan');
  await save();
  await openSaved(page);
  await expect(page.locator('.record')).toContainText('Animal type: Bird');
  await expect(page.locator('.record')).not.toContainText('Striped');
});

test('a reptile draft from before the update opens as an Animal and can be saved', async () => {
  await button(/New Observation/).click(); // the app makes its database
  await page.evaluate(async () => {
    const db = await new Promise(done => { const r = indexedDB.open('EcoSnapExtras', 1); r.onsuccess = () => done(r.result); });
    const change = db.transaction(['drafts', 'draftMedia'], 'readwrite');
    change.objectStore('drafts').put({ key: 'reptile', type: 'reptile', name: 'Old gecko', location: '', notes: '', count: null, gps: null,
      details: { 'Skin pattern': 'Spots' }, savedAt: '2026-12-16T10:00:00.000Z' });
    change.objectStore('draftMedia').put({ key: 'reptile', photos: [], audio: [] });
    await new Promise(done => { change.oncomplete = done; });
    db.close();
  });
  await page.reload();
  await button('← Home').click();
  await button(/1 observation needs details/).click();
  await button(/Old gecko/).click();
  await expect(page.locator('#detail0')).toHaveValue('Reptile');
  await expect(page.locator('#detail3')).toHaveValue('Spots');
  await save();
  await openSaved(page);
  await expect(page.locator('.record')).toContainText('🦎 Old gecko');
  await expect(page.locator('.record')).toContainText('Skin pattern: Spots');
});

test('Forest Disturbance has a safety note and no count', async () => {
  await openTemplate(page, 'Forest Disturbance');
  await expect(page.getByText('Stay away from active cutting or fire.')).toBeVisible();
  await expect(page.getByLabel('How many?')).toHaveCount(0);
  for (const answer of ['Cut trees', 'About a tennis court', 'Fresh']) await button(answer).click();
  await page.locator('#name').fill('Clearing');
  await save();
  await openSaved(page);
  for (const text of ['Disturbance type: Cut trees', 'Area affected: About a tennis court', 'Stage: Fresh']) await expect(page.locator('.record')).toContainText(text);
});

test('Carbon Cycle has no count', async () => {
  await openTemplate(page, 'Carbon Cycle');
  await expect(button('Decay')).toBeVisible();
  await expect(page.getByLabel('How many?')).toHaveCount(0);
});

test('a new observation is saved first and gets its position by itself', async ({ site }) => {
  await site.goDark();
  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Fern');
  await save();
  await expect(page.getByText('Observation saved!')).toBeVisible();
  await expect(page.locator('.gps-out')).toContainText('Finding your location');
  await openSaved(page);
  await found();
  await expect(page.locator('.gps-line')).toContainText('±9 m');
  await expect(page.locator('.record')).not.toContainText('Edited'); // the user did not change anything
});

test('a position set by hand is kept, and a removed one is not put back', async () => {
  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Fern');
  await button('GPS').click();
  await found();
  await save();
  await expect(page.locator('.gps-out')).toContainText('-3.100000');
  expect(await searches()).toBe(1);
  await button('Back to home').click();

  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Orchid');
  await button('GPS').click();
  await found();
  await button('Remove').click();
  await save();
  await expect(page.getByText('No position.')).toBeVisible();
  expect(await searches()).toBe(2);
});

test('a draft from earlier gets a position only when asked, and editing never looks for one', async () => {
  await openTemplate(page, 'Plant');
  await page.locator('#name').fill('Fern');
  await button('← Back').click();
  await button(/Plant observation/).click();
  await expect(page.getByText('Your unsaved draft is back.')).toBeVisible();
  await save();
  await expect(page.getByText('No position.')).toBeVisible();
  expect(await searches()).toBe(0);
  await openSaved(page);
  await button('Edit').click();
  await page.locator('#notes').fill('Tall');
  await button('✓ Save changes').click();
  await expect(page.getByText('Changes saved!')).toBeVisible();
  expect(await searches()).toBe(0);
});
