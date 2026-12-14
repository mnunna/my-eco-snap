import { database } from './idb.js';

// Observations are stored in this browser, on this device.
// The name, version and record format are the same as V1. Do not raise the
// version: V1 could no longer open the data if we had to go back to it.
const run = database('EcoSnapFieldNotebook', 1, db => {
  if (!db.objectStoreNames.contains('observations')) db.createObjectStore('observations', { keyPath: 'id' });
});
const STORE = 'observations';

export const saveRecord = record => run(STORE, 'readwrite', store => store(STORE).put(record));
export const getRecord = id => run(STORE, 'readonly', store => store(STORE).get(id));
// Reads, changes and writes one record in a single step, so two changes cannot overwrite each other.
// `change` gets undefined if the record is gone. If it returns nothing, nothing is written.
export const changeRecord = (id, change) => run(STORE, 'readwrite', store => {
  const reading = store(STORE).get(id);
  reading.onsuccess = () => {
    const next = change(reading.result);
    if (next) store(STORE).put(next);
  };
  return reading;
});
export const deleteRecord = id => run(STORE, 'readwrite', store => store(STORE).delete(id));
export const deleteRecords = ids => run(STORE, 'readwrite', store => { for (const id of ids) store(STORE).delete(id); });
export const clearRecords = () => run(STORE, 'readwrite', store => store(STORE).clear());

// Saves them all, or none if anything goes wrong.
export const saveRecords = records =>
  run(STORE, 'readwrite', store => { for (const record of records) store(STORE).put(record); });

export async function listRecords() {
  const records = await run(STORE, 'readonly', store => store(STORE).getAll());
  return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // newest first
}
