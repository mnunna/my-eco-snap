import 'fake-indexeddb/auto';
import { beforeEach, expect, test, vi } from 'vitest';
import { makeBackup, readBackup } from '../../src/lib/backup.js';
import { changeRecord, clearRecords, getRecord, listRecords, saveRecord } from '../../src/lib/db.js';
import { draftKey, loadDraft, markBackedUp, notBackedUp, saveDraft } from '../../src/lib/extras.js';
import { addPosition, addVoiceNote, forgetLocationResult, locationCapture, positionSearch, quickCapture, quickLocation, quickVoiceNote } from '../../src/lib/quick.js';
import { buildQuickRecord, needsDetails } from '../../src/lib/records.js';

const photo = () => new Blob(['photo'], { type: 'image/jpeg' });
const clip = recordedAt => ({ blob: new Blob(['s'], { type: 'audio/webm' }), type: 'audio/webm', duration: 2, recordedAt });
const found = { coords: { latitude: -3, longitude: -60, accuracy: 9, altitude: null }, timestamp: 0 };
let search;
beforeEach(async () => {
  await clearRecords();
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('navigator', { geolocation: { getCurrentPosition: (ok, fail) => { search = { ok, fail }; } } });
});

test('the photo is saved before a position is found', async () => {
  const id = await quickCapture([photo()]);
  const record = await getRecord(id);
  expect(record).toMatchObject({ id, type: '', species: '', gps: null, details: {}, audio: [] });
  expect(record.photos).toHaveLength(1);
  expect(needsDetails(record)).toBe(true);
  expect(positionSearch(id)).toBe('finding');
  search.ok(found);
  await vi.waitFor(async () => expect((await getRecord(id)).gps).toMatchObject({ lat: -3, lon: -60, acc: 9 }));
});

test('without a position the observation is kept, and trying again works', async () => {
  const id = await quickCapture([photo()]);
  search.fail({ code: 1, message: 'denied' });
  await vi.waitFor(() => expect(positionSearch(id)).toContain('permission denied'));
  expect((await getRecord(id)).photos).toHaveLength(1);
  const again = addPosition(id);
  search.ok(found);
  await again;
  expect((await getRecord(id)).gps.lat).toBe(-3);
});

test('a file that is not a photo saves nothing', async () => {
  await expect(quickCapture([new Blob(['x'], { type: 'text/plain' })])).rejects.toThrow('not a photo');
  expect(await listRecords()).toEqual([]);
});

test('a late position does not bring back a deleted observation or replace another position', async () => {
  const gone = addPosition('gone');
  search.ok(found);
  await gone;
  expect(await listRecords()).toEqual([]);
  await saveRecord({ ...buildQuickRecord([], new Date(), 'a'), gps: { lat: 1, lon: 2 } });
  const late = addPosition('a');
  search.ok(found);
  await late;
  expect((await getRecord('a')).gps).toEqual({ lat: 1, lon: 2 });
});

test('late additions all stay, and make an earlier backup out of date', async () => {
  const record = buildQuickRecord([], new Date(0), 'a');
  await saveRecord(record);
  await markBackedUp([record]);
  await Promise.all([addVoiceNote('a', clip('1')), addVoiceNote('a', clip('2'))]);
  const stored = await getRecord('a');
  expect(stored.audio.map(c => c.recordedAt)).toEqual(['1', '2']);
  expect(stored.createdAt).toBe(record.createdAt);
  expect(await notBackedUp([stored])).toHaveLength(1);
});

test('a voice note is also added to unsaved details', async () => {
  await saveRecord(buildQuickRecord([], new Date(), 'b'));
  const key = draftKey('plant', 'b');
  await saveDraft({ key, type: 'plant', recordId: 'b', name: 'Fern', savedAt: 'x' }, { photos: [], audio: [] });
  await addVoiceNote('b', clip('1'));
  expect((await loadDraft(key)).audio).toHaveLength(1);
});

test('a change that fails leaves the record as it was', async () => {
  await saveRecord(buildQuickRecord([], new Date(), 'c'));
  await expect(changeRecord('c', r => ({ ...r, notes: () => {} }))).rejects.toBeTruthy();
  expect((await getRecord('c')).notes).toBe('');
});

test('a quick capture survives a backup', async () => {
  const record = buildQuickRecord([{ blob: photo(), type: 'image/jpeg', takenAt: 'x' }], new Date(0), 'q');
  const { records, damaged } = readBackup(await makeBackup([record]));
  expect(damaged).toBe(0);
  expect(records[0]).toMatchObject({ id: 'q', type: '', species: '' });
});

test('a voice note alone is an observation from when it started, and survives a backup', async () => {
  const id = await quickVoiceNote(clip('2026-12-14T10:00:02.000Z'));
  const record = await getRecord(id);
  expect(record).toMatchObject({ type: '', species: '', photos: [], gps: null, createdAt: '2026-12-14T10:00:00.000Z' });
  expect(record.audio).toHaveLength(1);
  expect(needsDetails(record)).toBe(true);
  search.ok(found);
  await vi.waitFor(async () => expect((await getRecord(id)).gps).toMatchObject({ lat: -3 }));
  const { records, damaged } = readBackup(await makeBackup([await getRecord(id)]));
  expect(damaged).toBe(0);
  expect(records[0]).toMatchObject({ id, photos: [], gps: { lat: -3 } });
  expect(records[0].audio).toHaveLength(1);
});

test('a location is stored only when it is found, once per tap', async () => {
  const refused = quickLocation();
  expect(locationCapture().state).toBe('finding');
  search.fail({ code: 1, message: 'denied' });
  await refused;
  expect(locationCapture()).toMatchObject({ state: 'failed', text: expect.stringContaining('permission denied') });
  expect(await listRecords()).toEqual([]);

  const first = quickLocation();
  quickLocation(); // a second tap while searching
  forgetLocationResult(); // leaving the screen does not stop the search
  expect(locationCapture().state).toBe('finding');
  search.ok(found);
  await first;
  const records = await listRecords();
  expect(records).toHaveLength(1);
  expect(records[0]).toMatchObject({ type: '', photos: [], audio: [], gps: { lat: -3, lon: -60, acc: 9 } });
  expect(locationCapture().state).toBe('saved');
  forgetLocationResult();
  expect(locationCapture().state).toBe('idle');
});
