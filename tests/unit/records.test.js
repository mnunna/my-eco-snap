import { existsSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';
import { findPosition, gpsLocationText, gpsText } from '../../src/lib/gps.js';
import { fitWithin } from '../../src/lib/photos.js';
import { buildRecord, emptyDraft, formatLength, isUnchanged, readCount, recordToDraft, updateRecord } from '../../src/lib/records.js';
import { artwork, choicesFor, templates } from '../../src/lib/templates.js';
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

test('a count is a whole number from 1, or nothing', () => {
  expect(['3', ' 12 ', '0', '', 'many', 0, 2].map(readCount)).toEqual([3, 12, null, null, null, null, 2]);
});

test('a count is saved, changed and cleared', () => {
  const record = buildRecord('animal', { ...emptyDraft(), name: 'Toucan', count: 3 });
  expect(record.count).toBe(3);
  const draft = recordToDraft(record);
  expect(isUnchanged(draft, recordToDraft(record))).toBe(true);
  expect(isUnchanged({ ...draft, count: 4 }, draft)).toBe(false);
  expect(updateRecord(record, { ...draft, count: 4 }).count).toBe(4);
  expect(updateRecord(record, { ...draft, count: null }).count).toBeUndefined();
});

test('a template can have its own choices for a shared field', () => {
  expect(choicesFor('amphibian', 'Habitat')).toContain('Pond edge');
  expect(choicesFor('animal', 'Habitat')).toBeUndefined();
  expect(choicesFor('fungi', 'Growing on')).toContain('Dead wood');
});

test('every template has all its artwork', () => {
  for (const type of Object.keys(templates)) {
    for (const file of ['head.jpg', 'art.png', 'i0.png', 'i1.png', 'i2.png', 'i3.png', 'i4.png', 'i5.png']) {
      expect(existsSync('public' + artwork(type, file)), artwork(type, file)).toBe(true);
    }
  }
});

test('there are six templates', () => expect(Object.keys(templates)).toEqual(['plant', 'animal', 'reptile', 'fungi', 'amphibian', 'carbon']));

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
