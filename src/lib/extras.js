import { database } from './idb.js';

// Drafts and backup status. Kept apart from the observations so that database never has to change.
//   drafts      what was typed, one per template and one per edited record
//   draftMedia  its photos and voice notes, separate so typing does not rewrite them
//   backups     which version of each record is in a backup
const run = database('EcoSnapExtras', 1, db => {
  db.createObjectStore('drafts', { keyPath: 'key' });
  db.createObjectStore('draftMedia', { keyPath: 'key' });
  db.createObjectStore('backups', { keyPath: 'id' });
});

export const draftKey = (type, recordId) => (recordId ? 'edit:' + recordId : type);

// Drafts are written one after another, and reading waits for unfinished work,
// so an old draft can never replace a newer one.
let queue = Promise.resolve();
const unfinished = new Set();
function inOrder(action) {
  const result = queue.then(action);
  queue = result.catch(() => {});
  return result;
}
// Work that will still add to a draft, such as a photo being shrunk.
export function track(work) {
  unfinished.add(work);
  const done = () => unfinished.delete(work);
  work.then(done, done);
  return work;
}
export async function settled() {
  while (unfinished.size) await Promise.allSettled([...unfinished]);
  await queue;
}

// `media` is left out when the photos and voice notes have not changed.
export const saveDraft = (draft, media) => inOrder(() =>
  run(['drafts', 'draftMedia'], 'readwrite', store => {
    store('drafts').put(draft);
    if (media) store('draftMedia').put({ key: draft.key, ...media });
  }));

// Adds a voice note to the unsaved changes of a record, if there are any. Otherwise saving them would drop it.
export const addClipToDraft = (key, clip) => inOrder(() =>
  run('draftMedia', 'readwrite', store => {
    const reading = store('draftMedia').get(key);
    reading.onsuccess = () => {
      const media = reading.result;
      if (media) store('draftMedia').put({ ...media, audio: [...media.audio, clip] });
    };
    return reading;
  }));

export const deleteDraft = key => inOrder(() =>
  run(['drafts', 'draftMedia'], 'readwrite', store => {
    store('drafts').delete(key);
    store('draftMedia').delete(key);
  }));

// The unsaved changes of these records go with them.
export const deleteEdits = records => Promise.all(records.map(record => deleteDraft(draftKey(record.type, record.id))));

export async function loadDraft(key) {
  await settled();
  const draft = await run('drafts', 'readonly', store => store('drafts').get(key));
  if (!draft) return null;
  const media = await run('draftMedia', 'readonly', store => store('draftMedia').get(key));
  return { ...draft, photos: media?.photos ?? [], audio: media?.audio ?? [] };
}

export async function listDrafts() {
  await settled();
  const drafts = await run('drafts', 'readonly', store => store('drafts').getAll());
  return drafts.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

// A record that is edited gets a new version, so an older backup no longer counts.
export const versionOf = record => record.updatedAt || record.createdAt;

export const markBackedUp = records =>
  run('backups', 'readwrite', store => {
    for (const record of records) store('backups').put({ id: record.id, version: versionOf(record) });
  });

// Sample observations are left out: nobody has to keep those safe.
export async function notBackedUp(records) {
  const rows = await run('backups', 'readonly', store => store('backups').getAll());
  const versions = new Map(rows.map(row => [row.id, row.version]));
  return records.filter(record => !record.sample && versions.get(record.id) !== versionOf(record));
}
