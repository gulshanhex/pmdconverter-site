const DB = "pmd-design-studio-v1";
export class ConflictError extends Error {
  constructor() {
    super(
      "This draft changed in another tab. Open a separate copy to keep both versions.",
    );
    this.name = "ConflictError";
  }
}
export function openStore() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("projects", { keyPath: "id" });
      req.result.createObjectStore("assets", { keyPath: "key" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(Error("Close other Studio tabs and retry."));
  });
}
const request = (req) =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
export async function listDrafts() {
  const db = await openStore();
  try {
    return (
      await request(db.transaction("projects").objectStore("projects").getAll())
    ).sort((a, b) => (b.lastSaved || 0) - (a.lastSaved || 0));
  } finally {
    db.close();
  }
}
export async function loadDraft(id) {
  const db = await openStore();
  try {
    const doc = await request(
      db.transaction("projects").objectStore("projects").get(id),
    );
    if (!doc)
      throw Error(
        "Draft not found on this browser. Import a project backup to restore it.",
      );
    const assets = new Map();
    for (const assetId of Object.keys(doc.assets)) {
      const a = await request(
        db.transaction("assets").objectStore("assets").get(`${id}/${assetId}`),
      );
      if (!a)
        throw Error("An asset is missing from this draft. Restore a backup.");
      const blob = a.blob instanceof Blob ? a.blob : a.bytes instanceof ArrayBuffer
        ? new Blob([a.bytes], { type: a.type || doc.assets[assetId].type }) : null;
      if (!blob) throw Error("An asset is missing from this draft. Restore a backup.");
      assets.set(assetId, blob);
    }
    return { doc, assets };
  } finally {
    db.close();
  }
}
export async function saveDraft(doc, assets, expectedRevision) {
  const db = await openStore();
  try {
    // Asset IDs are immutable. Prepare only newly referenced originals before
    // the write transaction; awaiting Blob reads inside it closes it in Safari.
    // Byte records avoid WebKit's repeated Blob/File preparation failures.
    const previous = await request(db.transaction("projects").objectStore("projects").get(doc.id));
    const records = [];
    for (const key of Object.keys(doc.assets)) {
      const blob = assets.get(key);
      if (!(blob instanceof Blob)) throw Error("Image data is missing. Download a backup before leaving.");
      if (!previous?.assets?.[key]) records.push({ key: `${doc.id}/${key}`, type: blob.type, bytes: await blob.arrayBuffer() });
    }
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(["projects", "assets"], "readwrite"),
        projects = tx.objectStore("projects"),
        images = tx.objectStore("assets");
      let error;
      tx.onabort = () =>
        reject(
          error ||
            tx.error ||
            Error("Save interrupted. Your previous complete revision is safe."),
        );
      tx.onerror = () => {
        error = tx.error;
      };
      tx.oncomplete = () => resolve(doc.revision);
      const req = projects.get(doc.id);
      req.onsuccess = () => {
        const previous = req.result;
        if ((previous?.revision ?? -1) !== expectedRevision) {
          error = new ConflictError();
          tx.abort();
          return;
        }
        try {
          for (const record of records) images.put(record);
          projects.put(doc);
        } catch (e) {
          error = e;
          tx.abort();
        }
      };
    });
  } finally {
    db.close();
  }
}
export async function deleteDraft(id) {
  const db = await openStore();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(["projects", "assets"], "readwrite");
      tx.objectStore("projects").delete(id);
      const cursor = tx.objectStore("assets").openCursor();
      cursor.onsuccess = () => {
        const c = cursor.result;
        if (c) {
          if (c.key.startsWith(id + "/")) c.delete();
          c.continue();
        }
      };
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
export async function acquireDraftLock(id) {
  if (!navigator.locks) return { available: true, release() {} }; // atomic revision checks still prevent overwrites
  let release, finish;
  const ready = new Promise((r) => (finish = r)),
    held = new Promise((r) => (release = r));
  navigator.locks
    .request(`pmd-studio:${id}`, { ifAvailable: true }, async (lock) => {
      finish({ available: Boolean(lock), release });
      if (lock) await held;
    })
    .catch(() => finish({ available: false, release() {} }));
  return ready;
}
export function autosaver({
  getProject,
  getAssets,
  onStatus,
  onError,
  initialRevision = -1,
}) {
  let saved = initialRevision,
    timer,
    running,
    failed = null;
  const dirty = () => getProject().revision !== saved;
  async function flush() {
    clearTimeout(timer);
    if (running) {
      await running;
      if (dirty() && !failed) return flush();
      return;
    }
    if (!dirty()) return;
    failed = null;
    running = (async () => {
      while (dirty()) {
        const snapshot = structuredClone(getProject());
        snapshot.lastSaved = Date.now();
        onStatus("Saving…");
        try {
          await saveDraft(snapshot, getAssets(), saved);
          saved = snapshot.revision;
          getProject().lastSaved = snapshot.lastSaved;
          if (!dirty()) onStatus("Saved on this device");
        } catch (error) {
          failed = error;
          onStatus("Save failed · previous revision kept");
          onError(error);
          break;
        }
      }
    })();
    try {
      await running;
    } finally {
      running = null;
    }
  }
  return {
    dirty,
    flush,
    get failed() {
      return failed;
    },
    schedule() {
      onStatus("Saving…");
      clearTimeout(timer);
      timer = setTimeout(flush, 180);
    },
    dispose() {
      clearTimeout(timer);
    },
  };
}
