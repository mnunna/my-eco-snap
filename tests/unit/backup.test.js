import 'fake-indexeddb/auto';
import { strToU8, unzipSync, zipSync } from 'fflate';
import { expect, test } from 'vitest';
import { backupName, compareWithDevice, makeBackup, readBackup } from '../../src/lib/backup.js';
import { listRecords, saveRecord, saveRecords } from '../../src/lib/db.js';
import { emptyDraft, isUnchanged, recordToDraft, updateRecord } from '../../src/lib/records.js';

const record = (id, changes) => ({
  id, type: 'plant', species: 'Fern', location: '', notes: '', details: { 'Leaf shape': 'Lobed' }, gps: null,
  photos: [], audio: [], createdAt: '2026-12-12T10:00:00.000Z', ...changes,
});
// A backup written by hand, so it can be wrong on purpose.
const file = (observations, files = {}, changes) => zipSync({
  ...files, 'observations.json': strToU8(JSON.stringify({ app: 'EcoSnap', format: 1, observations, ...changes })),
});
const photo = { blob: new Blob(['photo'], { type: 'image/jpeg' }), type: 'image/jpeg', takenAt: 'x' };
const sound = { blob: new Blob(['sound'], { type: 'audio/webm;codecs=opus' }), type: 'audio/webm;codecs=opus', duration: 3 };

test('a backup holds ordinary photo and sound files, and reads back the same', async () => {
  const original = [record('a', { species: 'Tree fern!', photos: [photo, photo], audio: [sound] }), record('b', { species: 'Tree fern!', photos: [photo] })];
  const bytes = await makeBackup(original);
  expect(Object.keys(unzipSync(bytes)).sort()).toEqual([
    'observations.csv', 'observations.json', 'photos/1-tree-fern-1.jpg', 'photos/1-tree-fern-2.jpg', 'photos/2-tree-fern-1.jpg', 'voice-notes/1-tree-fern-1.webm',
  ]);
  const { records, damaged } = readBackup(bytes);
  expect(damaged).toBe(0);
  const plain = list => list.map(r => ({ ...r, photos: r.photos.map(({ blob, ...p }) => p), audio: r.audio.map(({ blob, ...a }) => a) }));
  expect(plain(records)).toEqual(plain(original));
  expect(await records[0].photos[0].blob.text()).toBe('photo');
  expect(records[0].photos[0].blob.type).toBe('image/jpeg');
  expect(await records[0].audio[0].blob.text()).toBe('sound');
});

test('an empty notebook makes a readable backup', async () => {
  expect(readBackup(await makeBackup([]))).toEqual({ records: [], damaged: 0 });
});

test.each([
  ['text', strToU8('hello')], ['nothing', new Uint8Array()], ['another ZIP', zipSync({ 'a.txt': strToU8('a') })],
  ['broken data', zipSync({ 'observations.json': strToU8('{') })], ['data from another app', file([], {}, { app: 'Other' })],
])('refuses a file that is not a backup: %s', (_, bytes) => {
  expect(() => readBackup(bytes)).toThrow('not an EcoSnap backup');
});

test('refuses a backup in a newer format', () => {
  expect(() => readBackup(file([], {}, { format: 2 }))).toThrow('different version of EcoSnap');
});

test.each([
  ['no ID', { id: '' }], ['a name that is not text', { species: { a: 1 } }], ['a bad date', { createdAt: 'soon' }],
  ['details that are not text', { details: { a: { b: 1 } } }], ['a bad position', { gps: { lat: 'x', lon: 1 } }], ['a bad count', { count: 'many' }],
  ['a web page posing as a photo', { photos: [{ file: 'photos/x', type: 'text/html' }] }],
  ['an SVG photo', { photos: [{ file: 'photos/x', type: 'image/svg+xml' }] }],
  ['a missing photo', { photos: [{ file: 'photos/gone.jpg', type: 'image/jpeg' }] }],
  ['a link posing as a voice note', { audio: [{ file: 'https://example.com/a.webm', type: 'audio/webm' }] }],
])('counts a record with %s as damaged and keeps the good one', (_, changes) => {
  const { records, damaged } = readBackup(file([record('bad', changes), record('good')], { 'photos/x': strToU8('x') }));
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

test('backup names carry the date', () => expect(backupName(new Date(2026, 0, 5))).toBe('ecosnap-backup-2026-01-05.zip'));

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
