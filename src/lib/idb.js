// A small helper for the browser's built-in database (IndexedDB).
// Returns run(stores, mode, action): everything in one action succeeds, or none of it does.
export function database(name, version, create) {
  const open = () => new Promise((resolve, reject) => {
    const req = indexedDB.open(name, version);
    req.onupgradeneeded = () => create(req.result);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  return async function run(stores, mode, action) {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(stores, mode);
        let req, problem;
        tx.oncomplete = () => resolve(req?.result); // now it is safely on disk
        tx.onerror = tx.onabort = () => reject(problem || tx.error || req?.error);
        try {
          req = action(store => tx.objectStore(store));
        } catch (e) {
          problem = e;
          tx.abort();
        }
      });
    } finally {
      db.close();
    }
  };
}
