const DB_NAME = 'pmd-converter-handoff';
const STORE_NAME = 'pending-images';
const RECORD_KEY = 'latest';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open handoff DB'));
  });
}

/** Temporarily stores image files in browser IndexedDB across the 5-second redirect to /image-to-pmd/. */
export async function savePendingImages(files) {
  const entries = await Promise.all(
    Array.from(files).map(async file => ({
      name: file.name,
      type: file.type || 'image/png',
      size: file.size,
      bytes: await file.arrayBuffer(),
    }))
  );
  const db = await openDb();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ createdAt: Date.now(), entries }, RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to save pending images'));
    });
  } finally {
    db.close();
  }
}

/** Reads and clears any pending transferred image files on /image-to-pmd/. */
export async function consumePendingImages() {
  const db = await openDb();
  try {
    const payload = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(RECORD_KEY);
      getReq.onsuccess = () => {
        const val = getReq.result || null;
        if (val) store.delete(RECORD_KEY);
        resolve(val);
      };
      getReq.onerror = () => reject(getReq.error);
    });
    if (!payload?.entries?.length) return [];
    if (Date.now() - payload.createdAt > 120_000) return [];
    return payload.entries.map(item => new File([item.bytes], item.name, { type: item.type }));
  } catch {
    return [];
  } finally {
    db.close();
  }
}
