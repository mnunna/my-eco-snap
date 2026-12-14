import { afterEach, expect, test, vi } from 'vitest';
import { recordsToJson } from '../../src/lib/exportJson.js';
import { findPosition, gpsLocationText, gpsText } from '../../src/lib/gps.js';
import { fitWithin } from '../../src/lib/photos.js';
import { buildRecord, emptyDraft, formatLength } from '../../src/lib/records.js';
import { templates } from '../../src/lib/templates.js';
import { reportVisit } from '../../src/lib/visits.js';

afterEach(() => vi.unstubAllGlobals());

// Field names come from V1's app.js. Changing one would split the same data under two names.
test.each([
  ['plant', ['Leaf shape', 'Leaf color', 'Plant height']],
  ['animal', ['Animal type', 'Behavior', 'Habitat']],
  ['reptile', ['Skin pattern', 'Habitat', 'Movement']],
  ['carbon', ['Observation type', 'Carbon source', 'Environmental impact']],
])('%s records have the same fields as V1', (type, fields) => {
  const record = buildRecord(type, { ...emptyDraft(), name: ' Find ', details: { [fields[0]]: ' x ' } }, 'id-1', new Date(0));
  expect(record).toEqual({
    id: 'id-1', type, species: 'Find', location: '', notes: '',
    details: { [fields[0]]: 'x', [fields[1]]: '', [fields[2]]: '' },
    gps: null, photos: [], audio: [], createdAt: '1970-01-01T00:00:00.000Z',
  });
});

test('there are four templates', () => expect(Object.keys(templates)).toEqual(['plant', 'animal', 'reptile', 'carbon']));

test('large photos shrink to 1600 pixels, small ones stay', () => {
  expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
  expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
});

test('shows positions and clip lengths', () => {
  const gps = { lat: -3.1234567, lon: -60, acc: 7.6 };
  expect(gpsText(gps)).toBe('-3.123457, -60.000000 (±8 m)');
  expect(gpsLocationText(gps)).toBe('GPS -3.12346, -60.00000');
  expect(formatLength(65)).toBe('1:05');
});

test('explains when GPS is missing', async () => {
  vi.stubGlobal('navigator', {});
  await expect(findPosition()).rejects.toThrow('GPS is not available');
});

test('export includes media and leaves the stored records alone', async () => {
  const blob = new Blob(['hi']);
  const records = [{ id: '1', photos: [{ blob, type: 'image/jpeg' }], audio: [{ blob, duration: 2 }] }];
  const data = JSON.parse(await recordsToJson(records, async b => 'data:' + await b.text()));
  expect(data).toEqual([{ id: '1', photos: [{ blob: 'data:hi', type: 'image/jpeg' }], audio: [{ blob: 'data:hi', duration: 2 }] }]);
  expect(records[0].photos[0].blob).toBe(blob);
});

test('a failed visit report is ignored, and the V1 device ID is kept', async () => {
  const fetch = vi.fn(() => Promise.reject(new Error('down')));
  vi.stubGlobal('navigator', { onLine: true });
  vi.stubGlobal('localStorage', { getItem: () => 'existing-v1-id', setItem: () => { throw new Error('should not replace it'); } });
  vi.stubGlobal('location', { search: '?src=Poster' });
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal('fetch', fetch);
  expect(() => reportVisit()).not.toThrow();
  await Promise.resolve();
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ visitorId: 'existing-v1-id', source: 'poster', installed: false });
});
