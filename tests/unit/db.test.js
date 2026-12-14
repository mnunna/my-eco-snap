import 'fake-indexeddb/auto';
import { beforeEach, expect, test } from 'vitest';
import { clearRecords, deleteRecord, listRecords, saveRecord } from '../../src/lib/db.js';

const record = (id, createdAt) => ({ id, createdAt, type: 'plant', species: id });
beforeEach(() => clearRecords());

test('lists records newest first', async () => {
  await saveRecord(record('old', '2026-12-01T10:00:00.000Z'));
  await saveRecord(record('new', '2026-12-02T10:00:00.000Z'));
  expect((await listRecords()).map(r => r.id)).toEqual(['new', 'old']);
});

test('deletes one record, or all of them', async () => {
  for (const id of ['a', 'b', 'c']) await saveRecord(record(id, '2026-12-01T10:00:00.000Z'));
  await deleteRecord('b');
  expect((await listRecords()).map(r => r.id).sort()).toEqual(['a', 'c']);
  await clearRecords();
  expect(await listRecords()).toEqual([]);
});

test("reads a record written the way V1 wrote it, and keeps the database at version 1", async () => {
  const v1 = {
    id: 'v1', type: 'reptile', species: 'Green iguana', location: 'River bank', notes: 'Basking',
    details: { 'Skin pattern': 'Scaly', Habitat: '', Movement: 'Slow' },
    gps: { lat: -3.1, lon: -60, acc: 8, alt: null, time: '2026-12-12T15:00:00.000Z' },
    photos: [{ blob: new Blob(['photo']), type: 'image/jpeg', takenAt: '2026-12-12T15:00:00.000Z' }],
    audio: [], createdAt: '2026-12-12T15:01:00.000Z',
  };
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('EcoSnapFieldNotebook', 1);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  await new Promise(done => {
    const tx = db.transaction('observations', 'readwrite');
    tx.objectStore('observations').put(v1);
    tx.oncomplete = done;
  });
  db.close();
  const [read] = await listRecords();
  expect({ ...read, photos: null }).toEqual({ ...v1, photos: null });
  expect(await read.photos[0].blob.text()).toBe('photo');
  expect((await indexedDB.databases())[0].version).toBe(1);
});
