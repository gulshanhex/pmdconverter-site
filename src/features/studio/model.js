export const FORMAT = "pmd-studio-project",
  SCHEMA = 2;
export const CATEGORIES = [
  ["newspaper", "Newspaper article / front page"],
  ["visiting-card", "Visiting card"],
  ["id-card", "ID card"],
  ["brochure", "Brochure"],
  ["flyer", "Flyer"],
  ["poster", "Poster"],
  ["certificate", "Certificate"],
  ["invitation", "Invitation"],
  ["letterhead", "Letterhead"],
  ["newsletter", "Newsletter"],
];
export const FONTS = [
  "Noto Sans Devanagari",
  "Arial",
  "Georgia",
  "Courier New",
  "Verdana",
  "Times New Roman",
  "Helvetica",
  "Tahoma",
  "Arial Black",
  "Bookman Old Style",
  "Century Gothic",
  "Palatino Linotype",
  "Garamond",
  "Courier",
  "Trebuchet MS",
  "Impact",
];
export const clone = (value) => structuredClone(value);
export const uid = () => crypto.randomUUID();
export const mm = (pt) => (pt / 72) * 25.4;
export const pt = (mm) => (mm / 25.4) * 72;
export function pageSize(width, height, unit = "mm") {
  const factor = { mm: 72 / 25.4, in: 72, pt: 1 }[unit];
  if (!factor || !Number.isFinite(width) || !Number.isFinite(height))
    throw Error("Enter a valid width and height.");
  const size = { width: width * factor, height: height * factor };
  if (size.width < 1 || size.height < 1 || size.width > 32767 / 20 || size.height > 65534 / 20)
    throw Error("Page size must be at least 1 pt, at most 577.97 mm wide and 1155.95 mm high. Swap orientation or reduce the size.");
  // PMD geometry is stored in integer twips. Canvas, backup and export agree.
  return { width: Math.round(size.width * 20) / 20, height: Math.round(size.height * 20) / 20 };
}
export function resizeProject(doc, size, presets, { scaleArtwork = false } = {}) {
  const next = pageSize(size.width, size.height, "pt");
  const scale = Math.min(next.width / doc.item.width, next.height / doc.item.height);
  if (scaleArtwork) for (const page of doc.pages) for (const l of page.layers) {
    l.x *= scale; l.y *= scale; l.width *= scale; l.height *= scale;
    if (l.type === "text") l.fontSize = Math.max(1, Math.min(500, l.fontSize * scale));
    if (l.type === "shape") l.strokeWidth = Math.min(30, l.strokeWidth * scale);
  }
  const match = presets.find(p => p.w === Math.round(next.width * 20) && p.h === Math.round(next.height * 20));
  doc.templateId = match?.slug || "custom";
  doc.sheet = { ...next };
  doc.item = { ...next };
}
export function createProject(
  preset,
  category,
  { doubleSided = false, title, itemSize } = {},
) {
  if (!CATEGORIES.some(([id]) => id === category))
    throw Error("Choose a publication type.");
  const item = itemSize ? pageSize(itemSize.width, itemSize.height, "pt") :
    category === "visiting-card" && preset.slug !== "custom"
      ? { width: pt(85), height: pt(55) }
      : category === "id-card" && preset.slug !== "custom"
        ? { width: pt(85.6), height: pt(54) }
        : { width: preset.w / 20, height: preset.h / 20 };
  const names =
    category === "visiting-card" && doubleSided
      ? ["Front", "Back"]
      : ["Page 1"];
  const pages = names.map((name) => ({ id: uid(), name, layers: [] }));
  return {
    format: FORMAT,
    schemaVersion: SCHEMA,
    id: uid(),
    revision: 0,
    lastSaved: null,
    title:
      title ||
      `Untitled ${CATEGORIES.find(([id]) => id === category)[1].toLowerCase()}`,
    templateId: preset.slug,
    sheet: { width: preset.w / 20, height: preset.h / 20 },
    item,
    category,
    pages,
    activePageId: pages[0].id,
    assets: {},
  };
}
export function layer(type, page) {
  const w = Math.min(page.width - 12, type === "text" ? 190 : 100),
    h = Math.min(page.height - 12, type === "text" ? 70 : 80);
  return {
    id: uid(),
    type,
    name: type === "text" ? "Text" : type === "image" ? "Photo" : "Shape",
    x: 12,
    y: 12,
    width: Math.max(2, w),
    height: Math.max(2, h),
    rotation: 0,
    opacity: 1,
    ...(type === "text"
      ? {
          text: "Your story starts here",
          fontFamily: "Arial",
          fontSize: 20,
          bold: false,
          italic: false,
          align: "left",
          fill: "#17233b",
          lineHeight: 1.25,
        }
      : type === "image"
        ? { assetId: "", crop: { x: 0, y: 0, width: 1, height: 1 } }
        : {
            shape: "rect",
            fillEnabled: true,
            strokeDash: "solid",
            fill: "#537fea",
            stroke: "#537fea",
            strokeWidth: 0,
          }),
  };
}
export const activePage = (project) =>
  project.pages.find((p) => p.id === project.activePageId) || project.pages[0];
const finite = (v, min, max) =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const id = (value) =>
  typeof value === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
const text = (v, n) => typeof v === "string" && v.length <= n;
const color = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
export function validateProject(doc, presets) {
  const fail = () => {
    throw Error("Invalid or unsupported Studio document.");
  };
  if (
    !doc ||
    doc.format !== FORMAT ||
    ![1, SCHEMA].includes(doc.schemaVersion) ||
    !id(doc.id) ||
    !Number.isSafeInteger(doc.revision) ||
    doc.revision < 0 ||
    !text(doc.title, 200) ||
    !CATEGORIES.some(([v]) => v === doc.category) ||
    !Array.isArray(doc.pages) ||
    doc.pages.length < 1 ||
    doc.pages.length > 50
  )
    fail();
  const preset = presets.find((p) => p.slug === doc.templateId);
  if (doc.templateId === "custom") {
    if (!finite(doc.sheet?.width, 1, 32767 / 20) || !finite(doc.sheet?.height, 1, 65534 / 20)) fail();
  } else if (!preset || doc.sheet?.width !== preset.w / 20 || doc.sheet?.height !== preset.h / 20) fail();
  if (
    !finite(doc.item?.width, 1, 32767 / 20) ||
    !finite(doc.item?.height, 1, 65534 / 20)
  )
    fail();
  if (
    !doc.assets ||
    typeof doc.assets !== "object" ||
    Array.isArray(doc.assets) ||
    Object.keys(doc.assets).length > 100
  )
    fail();
  const customFonts = new Set();
  for (const [key, a] of Object.entries(doc.assets)) {
    if (!id(key) || !a || !text(a.name, 250)) fail();
    if (a.kind === "font") {
      if (
        !["font/ttf", "font/otf"].includes(a.type) ||
        typeof a.family !== "string" ||
        !/^PMDStudio-[a-zA-Z0-9_-]+$/.test(a.family)
      )
        fail();
      customFonts.add(a.family);
    } else if (
      (a.kind && a.kind !== "image") ||
      ![
        "image/png",
        "image/jpeg",
        "image/svg+xml",
      ].includes(a.type)
    )
      fail();
  }
  const ids = new Set();
  for (const page of doc.pages) {
    if (
      !id(page.id) ||
      ids.has(page.id) ||
      !text(page.name, 100) ||
      (page.background !== undefined && !color(page.background)) ||
      !Array.isArray(page.layers) ||
      page.layers.length > 500
    )
      fail();
    ids.add(page.id);
    for (const l of page.layers) {
      if (
        !id(l.id) ||
        ids.has(l.id) ||
        !["text", "image", "shape"].includes(l.type) ||
        !text(l.name, 100) ||
        !finite(l.x, -10000, 10000) ||
        !finite(l.y, -10000, 10000) ||
        !finite(l.width, 0.1, 10000) ||
        !finite(l.height, 0.1, 10000) ||
        !finite(l.rotation, -360, 360) ||
        !finite(l.opacity, 0, 1) ||
        (l.locked !== undefined && typeof l.locked !== "boolean") ||
        (l.hidden !== undefined && typeof l.hidden !== "boolean")
      )
        fail();
      ids.add(l.id);
      if (
        l.type === "text" &&
        (!text(l.text, 50000) ||
          (!FONTS.includes(l.fontFamily) && !customFonts.has(l.fontFamily)) ||
          !finite(l.fontSize, 1, 500) ||
          !finite(l.lineHeight, 1, 3) ||
          !color(l.fill) ||
          !["left", "center", "right"].includes(l.align) ||
          typeof l.bold !== "boolean" ||
          typeof l.italic !== "boolean")
      )
        fail();
      if (
        l.type === "shape" &&
        (!["rect", "ellipse", "line"].includes(l.shape) ||
          !color(l.fill) ||
          !color(l.stroke) ||
          !finite(l.strokeWidth, 0, 30) ||
          (l.fillEnabled !== undefined && typeof l.fillEnabled !== "boolean") ||
          (l.strokeDash !== undefined &&
            !["solid", "dashed", "dotted"].includes(l.strokeDash)))
      )
        fail();
      if (
        l.type === "image" &&
        (!Object.hasOwn(doc.assets, l.assetId) ||
          doc.assets[l.assetId].kind === "font" ||
          !finite(l.crop?.x, 0, 0.99) ||
          !finite(l.crop?.y, 0, 0.99) ||
          !finite(l.crop?.width, 0.01, 1) ||
          !finite(l.crop?.height, 0.01, 1) ||
          l.crop.x + l.crop.width > 1.00001 ||
          l.crop.y + l.crop.height > 1.00001)
      )
        fail();
    }
  }
  if (!doc.pages.some((p) => p.id === doc.activePageId)) fail();
  return doc;
}
export function forkProject(project) {
  const copy = upgradeProject(project);
  copy.id = uid();
  copy.revision = 0;
  copy.lastSaved = null;
  copy.title = `${project.title} (copy)`.slice(0, 200);
  return copy;
}

export function upgradeProject(project) {
  const result = clone(project);
  result.schemaVersion = SCHEMA;
  for (const a of Object.values(result.assets)) a.kind ||= "image";
  for (const p of result.pages)
    for (const l of p.layers)
      if (l.type === "shape") {
        l.fillEnabled ??= true;
        l.strokeDash ||= "solid";
      }
  return result;
}
