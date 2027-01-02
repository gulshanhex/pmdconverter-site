import { convertImageToPmd, buildZip } from "pmd-converter";
import { loadFonts } from "./fonts.js";
import { paintPage, loadImages } from "./renderer.js";
import { verifyOnline, offlineConversionMessage } from "../site/pwa.js";
import { trackAnalyticsEvent } from "../site/analytics.js";
export function studioRenderDpi(item) {
  return Math.min(150,Math.max(36,Math.floor(72*Math.sqrt(2_180_000/(item.width*item.height)))));
}
export function parsePageRange(value, count) {
  if(!value.trim()) return Array.from({length:count},(_,i)=>i);
  const pages=new Set();
  for(const entry of value.split(",")){
    const m=entry.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if(!m) throw Error("Use page numbers or ranges, such as 1-3, 5.");
    const start=Number(m[1]),end=Number(m[2]||m[1]);
    if(start<1||end<start||end>count)throw Error("Choose page numbers between 1 and "+count+".");
    for(let page=start;page<=end;page++) pages.add(page-1);
  }
  return [...pages].sort((a,b)=>a-b);
}
export async function exportProject(doc, assets, onStage = () => {}, options = {}) {
  if (!(await verifyOnline()))
    throw Error(
      offlineConversionMessage() + " Your Studio draft is safe on this device.",
    );
  await loadFonts(doc, assets);
  await document.fonts.ready;
  const images = await loadImages(assets),
    entries = [];
  const indices = parsePageRange(options.range || "",doc.pages.length);
  trackAnalyticsEvent("file_convert_start", {input_type:"studio",output_type:"pmd",file_count:indices.length});
  for (const i of indices) {
    const page = doc.pages[i], dpi = studioRenderDpi(doc.item),
      scale = dpi / 72;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(doc.item.width * scale);
    canvas.height = Math.round(doc.item.height * scale);
    try {
      paintPage(canvas.getContext("2d"), doc, page, images, scale);
      const blob = await new Promise((resolve, reject) =>
        canvas.toBlob(
          (b) =>
            b ? resolve(b) : reject(Error("Could not render this page.")),
          "image/png",
        ),
      );
      // Explicit presetTwips keeps physical output exact, independent of pixel rounding or auto-fit.
      const result = await convertImageToPmd(
        blob,
        {
          pagePreset: "studio-custom",
          presetTwips: [
            Math.round(doc.item.width * 20),
            Math.round(doc.item.height * 20),
          ],
          dpiPreset: 150,
          placementMode: "full",
          autoFitOversized: false,
        },
        (s) => onStage(`${entries.length + 1}/${indices.length} · ${s}`),
      );
      const filename =
        doc.category === "visiting-card" && doc.pages.length === 2
          ? i === 0
            ? "front.pmd"
            : "back.pmd"
          : `page-${String(i + 1).padStart(2, "0")}.pmd`;
      entries.push({ filename, bytes: result.bytes });
    } finally {
      canvas.width = canvas.height = 0;
    }
  }
  const name = String(options.filename || "").trim().replace(/\.(pmd|zip)$/i,"").replace(/[^a-z0-9_-]+/gi,"-").replace(/^-+|-+$/g,"").slice(0,100);
  const result = entries.length === 1
    ? { blob: new Blob([entries[0].bytes]), filename: (name||"design")+".pmd", entries }
    : { blob: buildZip(entries), filename: (name||"design-pages")+".zip", entries };
  trackAnalyticsEvent("pmd_converted", {input_type:"studio",output_type:"pmd",file_count:entries.length});
  return result;
}
