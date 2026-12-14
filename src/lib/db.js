// Observations are stored in this browser, on this device (IndexedDB).
// The name, version and record format are the same as V1. Do not raise the
// version: V1 could no longer open the data if we had to go back to it.
const DB_NAME = 'EcoSnapFieldNotebook';
const DB_VERSION = 1;
const STORE = 'observations';

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Runs one action and finishes only when it is safely on disk.
async function run(mode, action) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = action(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error || req.error);
    });
  } finally {
    db.close();
  }
}

export const saveRecord = record => run('readwrite', store => store.put(record));
export const deleteRecord = id => run('readwrite', store => store.delete(id));
export const clearRecords = () => run('readwrite', store => store.clear());
export async function listRecords() {
  const records = await run('readonly', store => store.getAll());
  return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // newest first
}
