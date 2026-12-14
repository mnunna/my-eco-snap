import 'fake-indexeddb/auto';
import { expect, test } from 'vitest';
import { backupName, compareWithDevice, readBackup } from '../../src/lib/backup.js';
import { listRecords, saveRecord, saveRecords } from '../../src/lib/db.js';
import { emptyDraft, isUnchanged, recordToDraft, updateRecord } from '../../src/lib/records.js';

const media = (type, text) => `data:${type};base64,${btoa(text)}`;
const record = (id, changes) => ({
  id, type: 'plant', species: 'Fern', location: '', notes: '', details: { 'Leaf shape': 'Lobed' }, gps: null,
  photos: [], audio: [], createdAt: '2026-12-12T10:00:00.000Z', ...changes,
});
const read = (...records) => readBackup(JSON.stringify(records));

test('photos and voice notes come back as files', async () => {
  const { records, damaged } = read(record('a', {
    photos: [{ blob: media('image/jpeg', 'photo'), type: 'image/jpeg', takenAt: 'x' }],
    audio: [{ blob: media('audio/webm;codecs=opus', 'sound'), type: 'audio/webm;codecs=opus', duration: 3 }],
  }));
  expect(damaged).toBe(0);
  expect(await records[0].photos[0].blob.text()).toBe('photo');
  expect(records[0].photos[0].blob.type).toBe('image/jpeg');
  expect(await records[0].audio[0].blob.text()).toBe('sound');
  expect(records[0].audio[0].duration).toBe(3);
});

test.each(['', 'hello', '{}', 'null', '{"a":1}'])('refuses a file that is not a backup: %j', text => {
  expect(() => readBackup(text)).toThrow('not an EcoSnap backup');
});

test.each([
  ['no ID', { id: '' }], ['a name that is not text', { species: { a: 1 } }], ['a bad date', { createdAt: 'soon' }],
  ['details that are not text', { details: { a: { b: 1 } } }], ['a bad position', { gps: { lat: 'x', lon: 1 } }],
  ['a web page posing as a photo', { photos: [{ blob: media('text/html', '<script>') }] }],
  ['an SVG photo', { photos: [{ blob: media('image/svg+xml', '<svg>') }] }],
  ['a broken photo', { photos: [{ blob: 'data:image/jpeg;base64,%%%' }] }],
  ['a link posing as a voice note', { audio: [{ blob: 'https://example.com/a.webm' }] }],
])('counts a record with %s as damaged and keeps the good one', (_, changes) => {
  const { records, damaged } = read(record('bad', changes), record('good'));
  expect(damaged).toBe(1);
  expect(records.map(r => r.id)).toEqual(['good']);
});

test('sorts records into new, same and different', () => {
  const edited = record('b', { updatedAt: '2026-12-13T10:00:00.000Z' });
  const result = compareWithDevice([record('a'), record('b'), record('c')], [edited, record('c')]);
  expect([result.added, result.different, result.same].map(list => list.map(r => r.id))).toEqual([['a'], ['b'], ['c']]);
});

test('a restore that fails part way changes nothing', async () => {
  await saveRecord(record('here'));
  await expect(saveRecords([record('new'), { species: 'has no ID' }])).rejects.toThrow();
  expect((await listRecords()).map(r => r.id)).toEqual(['here']);
});

test('backup names carry the date', () => expect(backupName(new Date(2026, 0, 5))).toBe('ecosnap-backup-2026-01-05.json'));

test('editing keeps the ID, creation time and details from other versions of the app', () => {
  const old = record('a', { details: { 'Leaf shape': 'Lobed', Smell: 'Minty' } });
  const changed = updateRecord(old, { ...recordToDraft(old), name: 'Tree fern' }, new Date('2026-12-14T00:00:00.000Z'));
  expect(changed).toMatchObject({ id: 'a', species: 'Tree fern', createdAt: old.createdAt, updatedAt: '2026-12-14T00:00:00.000Z' });
  expect(changed.details).toMatchObject({ 'Leaf shape': 'Lobed', Smell: 'Minty' });
});

test('knows when there is nothing to keep as a draft', () => {
  const start = emptyDraft();
  expect(isUnchanged({ ...start, details: { Habitat: '' } }, start)).toBe(true);
  expect(isUnchanged({ ...start, details: { Habitat: 'x' } }, start)).toBe(false);
  expect(isUnchanged({ ...start, photos: ['p'] }, start)).toBe(false);
});
