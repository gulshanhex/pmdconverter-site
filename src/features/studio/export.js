import { convertImageToPmd, buildZip } from "pmd-converter";
import { loadFonts } from "./fonts.js";
import { paintPage, loadImages } from "./renderer.js";
import { verifyOnline, offlineConversionMessage } from "../site/pwa.js";
export async function exportProject(doc, assets, onStage = () => {}) {
  if (!(await verifyOnline()))
    throw Error(
      offlineConversionMessage() + " Your Studio draft is safe on this device.",
    );
  await loadFonts(doc, assets);
  await document.fonts.ready;
  const images = await loadImages(assets),
    entries = [];
  for (let i = 0; i < doc.pages.length; i++) {
    const page = doc.pages[i],
      dpi = Math.min(
        150,
        Math.max(
          36,
          Math.floor(
            72 * Math.sqrt(2_180_000 / (doc.item.width * doc.item.height)),
          ),
        ),
      ),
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
        (s) => onStage(`${i + 1}/${doc.pages.length} · ${s}`),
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
  return entries.length === 1
    ? { blob: new Blob([entries[0].bytes]), filename: "design.pmd", entries }
    : { blob: buildZip(entries), filename: "design-pages.zip", entries };
}
