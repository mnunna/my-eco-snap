import 'fake-indexeddb/auto';
import { expect, test } from 'vitest';
import { saveRecord } from '../../src/lib/db.js';
import { deleteDraft, listDrafts, loadDraft, markBackedUp, notBackedUp, saveDraft, track } from '../../src/lib/extras.js';

const draft = (key, savedAt, name = key) => ({ key, type: key, name, savedAt });

test('drafts keep their media when only the text changes', async () => {
  await saveDraft(draft('plant', '1'), { photos: ['p'], audio: ['a'] });
  await saveDraft(draft('plant', '2', 'Fern'));
  expect(await loadDraft('plant')).toMatchObject({ name: 'Fern', photos: ['p'], audio: ['a'] });
});

test('each template has its own draft, newest first', async () => {
  await saveDraft(draft('plant', '1'), { photos: [], audio: [] });
  await saveDraft(draft('animal', '3'), { photos: [], audio: [] });
  expect((await listDrafts()).map(d => d.key)).toEqual(['animal', 'plant']);
  await deleteDraft('animal');
  expect(await loadDraft('animal')).toBeNull();
});

test('opening a draft waits for work that is still adding to it', async () => {
  track(new Promise(done => setTimeout(done, 20)).then(() => saveDraft(draft('carbon', '1', 'Late'), { photos: [], audio: [] })));
  expect((await loadDraft('carbon')).name).toBe('Late');
});

test('an edited record is no longer backed up', async () => {
  const record = { id: 'r', createdAt: '2026-12-01T00:00:00.000Z' };
  expect(await notBackedUp([record])).toEqual([record]);
  await markBackedUp([record]);
  expect(await notBackedUp([record])).toEqual([]);
  const edited = { ...record, updatedAt: '2026-12-02T00:00:00.000Z' };
  expect(await notBackedUp([edited])).toEqual([edited]);
});

test('the observations database stays at version 1', async () => {
  await saveRecord({ id: 'x', createdAt: '2026-12-01T00:00:00.000Z' });
  expect((await indexedDB.databases()).find(db => db.name === 'EcoSnapFieldNotebook').version).toBe(1);
});

test('sample observations never count as missing from a backup', async () => {
  expect(await notBackedUp([{ id: 's', sample: true, createdAt: '2026-12-16T10:00:00.000Z' }])).toEqual([]);
});
