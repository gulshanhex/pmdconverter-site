import { validateFont } from "./fonts.js";
import { validateProject, forkProject } from "./model.js";
export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
const dataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
export async function backupBlob(doc, assets) {
  const encoded = {};
  for (const key of Object.keys(doc.assets)) {
    const blob = assets.get(key);
    if (!blob) throw Error("Cannot back up: an asset is missing.");
    encoded[key] = await dataUrl(blob);
  }
  return new Blob(
    [
      JSON.stringify({
        format: "pmd-studio-backup",
        version: 1,
        document: doc,
        assets: encoded,
      }),
    ],
    { type: "application/json" },
  );
}
export async function importBackup(file, presets) {
  if (file.size > 100 * 1024 * 1024)
    throw Error("Backup is too large (maximum 100 MB).");
  const backup = JSON.parse(await file.text());
  if (backup.format !== "pmd-studio-backup" || backup.version !== 1)
    throw Error("Choose a supported Studio project backup.");
  validateProject(backup.document, presets);
  const assets = new Map();
  for (const [key, meta] of Object.entries(backup.document.assets)) {
    const value = backup.assets?.[key];
    if (
      typeof value !== "string" ||
      !value.startsWith(`data:${meta.type};base64,`) ||
      value.length > 36 * 1024 * 1024
    )
      throw Error("Invalid or missing backup asset.");
    let bytes;
    try {
      bytes = Uint8Array.from(atob(value.split(",")[1]), (c) =>
        c.charCodeAt(0),
      );
    } catch {
      throw Error("Invalid asset encoding.");
    }
    const blob = new Blob([bytes], { type: meta.type });
    if (meta.kind === "font") {
      await validateFont(meta.family, blob);
    } else {
      const bitmap = await createImageBitmap(blob);
      if (!bitmap.width || bitmap.width * bitmap.height > 40_000_000) {
        bitmap.close();
        throw Error("Image dimensions are too large.");
      }
      bitmap.close();
    }
    assets.set(key, blob);
  }
  return { doc: forkProject(backup.document), assets };
}
