// One short-lived queue per destination. Documents never leave this origin.
const DB_NAME = 'pmd-converter-handoff';
const STORE_NAME = 'pending-images';
const LEGACY_KEY = 'latest';
const MAX_AGE = 120_000;
const MAX_BYTES = 80 * 1024 * 1024;
export const TOOL_ROUTES = { pdf: '/pdf-to-pagemaker-7-converter/', image: '/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/', word: '/word-doc-and-docx-to-pagemaker-7-pmd-converter/' };
export const TOOL_LABELS = { pdf: 'PDF to PMD', image: 'Image to PMD', word: 'Word to PMD' };

export function fileKind(file) {
  if (/\.pdf$/i.test(file?.name || '') || file?.type === 'application/pdf') return 'pdf';
  if (/\.docx?$/i.test(file?.name || '') || /application\/(?:msword|vnd.openxmlformats-officedocument.wordprocessingml.document)$/.test(file?.type || '')) return 'word';
  if (/\.(?:png|jpe?g|webp|gif|bmp|svg|avif|ico|tiff?|heic|heif|jfif|apng)$/i.test(file?.name || '') || file?.type?.startsWith('image/')) return 'image';
  return null;
}

export function groupFiles(files) {
  const groups = { pdf: [], image: [], word: [], unsupported: [] };
  for (const file of Array.from(files || [])) groups[fileKind(file) || 'unsupported'].push(file);
  return groups;
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('File transfer storage is unavailable.'));
    const req = indexedDB.open(DB_NAME, 1);
    let settled = false;
    const fail = () => { if (!settled) { settled = true; reject(new Error('File transfer storage is blocked. Allow site storage and try again.')); } };
    const timeout = setTimeout(fail, 4000);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE_NAME)) req.result.createObjectStore(STORE_NAME); };
    req.onblocked = fail;
    req.onerror = fail;
    req.onsuccess = () => { clearTimeout(timeout); if (settled) req.result.close(); else { settled = true; resolve(req.result); } };
  });
}

async function transaction(mode, callback) {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const result = callback(tx.objectStore(STORE_NAME));
      tx.oncomplete = () => resolve(result?.result);
      tx.onerror = tx.onabort = () => reject(tx.error || new Error('Could not transfer files. Free site storage and retry.'));
    });
  } finally { db.close(); }
}

export async function savePendingFiles(kind, files) {
  if (!TOOL_ROUTES[kind]) throw new Error('Unknown converter destination.');
  const entries = Array.from(files);
  if (entries.length > 30 || entries.reduce((sum, file) => sum + file.size, 0) > MAX_BYTES) throw new Error('Transfer up to 30 files / 80 MB at a time.');
  // Blobs are structured-cloned directly; no base64 copy or document upload.
  await transaction('readwrite', store => store.put({ createdAt: Date.now(), entries }, kind));
}

export async function consumePendingFiles(kind) {
  try {
    const payload = await transaction('readwrite', store => {
      const req = store.get(kind);
      req.onsuccess = () => store.delete(kind);
      return req;
    });
    if (!payload?.entries?.length || !Number.isFinite(payload.createdAt) || Date.now() - payload.createdAt > MAX_AGE || payload.createdAt > Date.now() + 5000) return [];
    return payload.entries.filter(file => file instanceof Blob && fileKind(file) === kind);
  } catch { return []; }
}

/** Retain mixed groups with explicit links; only navigate once bytes are saved. */
export async function routeIncomingFiles(current, files, status) {
  const groups = groupFiles(files);
  const other = Object.keys(TOOL_ROUTES).filter(kind => kind !== current && groups[kind].length);
  const accepted = groups[current];
  if (!accepted.length && !other.length) { status('Choose PDF, DOC, DOCX or supported image files.', 'error'); return []; }
  document.getElementById('file-handoff-options')?.remove();
  try {
    for (const kind of other) await savePendingFiles(kind, groups[kind]);
  } catch (error) {
    status(error.message + ' Your original selection has not been discarded; retry this selection after allowing storage.', 'error');
    return [];
  }
  if (!accepted.length && other.length === 1 && !groups.unsupported.length) {
    status(`Opening ${TOOL_LABELS[other[0]]} with your file${groups[other[0]].length > 1 ? 's' : ''}…`, 'info', true);
    location.assign(TOOL_ROUTES[other[0]] + '?handoff=1');
    return [];
  }
  if (other.length || groups.unsupported.length) {
    const panel = document.createElement('div');
    panel.id = 'file-handoff-options'; panel.className = 'file-handoff-options'; panel.setAttribute('role', 'status');
    const label = document.createElement('p');
    label.textContent = 'Mixed selection: files for other tools are saved on this device for two minutes. Open each group below.';
    panel.append(label);
    for (const kind of other) {
      const link = document.createElement('a'); link.className = 'btn-secondary btn-compact';
      link.href = TOOL_ROUTES[kind] + '?handoff=1'; link.textContent = `${TOOL_LABELS[kind]} · ${groups[kind].length} file(s) →`;
      panel.append(link);
    }
    if (groups.unsupported.length) { const note = document.createElement('p'); note.textContent = `${groups.unsupported.length} unsupported file(s): choose PDF, DOC, DOCX or an image.`; panel.append(note); }
    (document.querySelector('.upload-panel') || document.querySelector('main')).append(panel);
  }
  return accepted;
}

// Compatibility for the previous image-only transfer API.
export const savePendingImages = files => savePendingFiles('image', files);
export async function consumePendingImages() {
  const files = await consumePendingFiles('image');
  if (files.length) return files;
  try {
    const payload = await transaction('readwrite', store => { const req = store.get(LEGACY_KEY); req.onsuccess = () => store.delete(LEGACY_KEY); return req; });
    if (!payload?.entries?.length || Date.now() - payload.createdAt > MAX_AGE) return [];
    return payload.entries.map(item => new File([item.bytes], item.name, { type: item.type }));
  } catch { return []; }
}
