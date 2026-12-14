import { CATEGORIES, validateProject, forkProject } from "./model.js";
export function validateDesign(d, presets) {
  if (
    d?.format !== "pmd-studio-design" ||
    d.version !== 1 ||
    typeof d.id !== "string" ||
    !/^[a-z0-9-]+$/.test(d.id) ||
    !CATEGORIES.some(([id]) => id === d.category) ||
    !Array.isArray(d.compatibleTemplates) ||
    !d.compatibleTemplates.length ||
    !d.compatibleTemplates.every((id) => presets.some((p) => p.slug === id)) ||
    !Array.isArray(d.compatibleItemSizes) ||
    !d.compatibleItemSizes.length ||
    !d.compatibleItemSizes.some(
      (s) =>
        s.width === d.document?.item?.width &&
        s.height === d.document?.item?.height,
    ) ||
    !["draft", "published"].includes(d.status) ||
    typeof d.thumbnail !== "string" ||
    !/^\/media\/designs\/[a-z0-9._/-]+$/.test(d.thumbnail) ||
    d.thumbnail.includes("..") ||
    !Number.isInteger(d.sideCount) ||
    d.sideCount !== d.document?.pages?.length ||
    d.category !== d.document?.category
  )
    throw Error("Invalid design catalog entry.");
  validateProject(d.document, presets);
  return d;
}
export async function loadCatalog(presets) {
  const r = await fetch("/assets/designs/catalog.json");
  if (!r.ok) throw Error("Design catalog is unavailable.");
  const data = await r.json();
  if (data.version !== 1 || !Array.isArray(data.designs))
    throw Error("Unsupported design catalog.");
  return data.designs
    .map((d) => validateDesign(d, presets))
    .filter((d) => d.status === "published");
}
export function draftFromDesign(design, presets) {
  validateDesign(design, presets);
  return forkProject(design.document);
}

export async function loadEdition(primary, id, presets) {
  if (id === primary.id) return primary;
  if (id !== primary.alternate?.id || !/^[a-z0-9-]+$/.test(id))
    throw Error('Unknown publication edition.');
  const response = await fetch('/assets/designs/editions/'+id+'.json');
  if (!response.ok) throw Error('This edition could not be loaded. Please try again.');
  const edition = validateDesign(await response.json(), presets);
  if (edition.id !== id || edition.category !== primary.category || edition.status !== 'published')
    throw Error('Invalid publication edition.');
  return edition;
}

export function searchWords(value) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}
export function publicationMatches(edition, family, words) {
  if (!words.length) return true;
  const category = CATEGORIES.find(([id]) => id === family.category)?.[1] || "";
  const haystack = searchWords([family.document.title, family.category, category,
    edition.label, edition.purpose, edition.keywords].join(" ")).join(" ");
  return words.every(word => haystack.includes(word));
}


export async function publicationArtwork(document, base = "/media/publications/") {
  const files = await Promise.all(Object.keys(document.assets).map(async key => {
    if (!/^[a-z0-9-]+$/.test(key) || document.assets[key].type !== "image/jpeg")
      throw Error("Invalid publication image.");
    const response = await fetch(base + key + ".jpg");
    if (!response.ok) throw Error("The publication artwork could not be loaded. Please try again.");
    return [key, new Blob([await response.arrayBuffer()], { type: "image/jpeg" })];
  }));
  return new Map(files);
}
