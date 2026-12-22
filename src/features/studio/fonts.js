const loaded = new Map();
export async function validateFont(family, blob) {
  if (blob.size > 10 * 1024 * 1024)
    throw Error("Choose a TTF or OTF font under 10 MB.");
  const face = new FontFace(family, await blob.arrayBuffer());
  try {
    await face.load();
  } catch {
    throw Error(
      "This font could not be loaded. Choose a valid TTF or OTF font.",
    );
  }
  return face;
}
export async function loadFonts(doc, assets) {
  const hindi = doc.pages.flatMap(p=>p.layers).filter(l=>l.type==="text" && l.fontFamily==="Noto Sans Devanagari");
  for (const bold of [false,true]) {
    const chars = hindi.filter(l=>Boolean(l.bold)===bold).map(l=>l.text).join("").slice(0,5000);
    if (chars) await document.fonts.load((bold?"700 ":"400 ")+'16px "Noto Sans Devanagari"',chars);
  }
  for (const [id, meta] of Object.entries(doc.assets)) {
    if (meta.kind !== "font") continue;
    const blob = assets.get(id);
    if (!blob) throw Error(`Missing project font: ${meta.name}`);
    if (!loaded.has(blob)) {
      const face = await validateFont(meta.family, blob);
      document.fonts.add(face);
      loaded.set(blob, face);
    }
  }
}
export function releaseFonts() {
  for (const face of loaded.values()) document.fonts.delete(face);
  loaded.clear();
}
