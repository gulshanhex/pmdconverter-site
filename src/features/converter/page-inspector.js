import { dom, twipsToMm, twipsToIn } from './session.js';
import { detectPaperName } from './paper-detect.js';
import { MAX_TWIPS_W, MAX_TWIPS_H } from 'pmd-converter/geometry';

/** Updates the live inspector readouts (paper size, points/twips, DPI, and status). */
export function updateInspector(geom, opts) {
  const mmW = twipsToMm(geom.width).toFixed(1);
  const mmH = twipsToMm(geom.height).toFixed(1);
  const inW = twipsToIn(geom.width).toFixed(2);
  const inH = twipsToIn(geom.height).toFixed(2);
  const paper = detectPaperName(geom.width, geom.height);

  dom.metaSize.textContent = `${mmW} × ${mmH} mm (${inW} × ${inH} in) · ${paper}`;
  dom.metaTwips.textContent = `${geom.effectivePtW.toFixed(1)} × ${geom.effectivePtH.toFixed(1)} pt · ${geom.width} × ${geom.height} tw`;

  const targetDpi = opts.dpiPreset === "auto"
    ? geom.maxSafeDpi
    : Math.min(Number(opts.dpiPreset), geom.maxSafeDpi);
  const estPxW = Math.round((geom.effectivePtW * targetDpi) / 72);
  const estPxH = Math.round((geom.effectivePtH * targetDpi) / 72);
  dom.metaDpi.textContent = `${targetDpi} DPI · ~${estPxW} × ${estPxH} px`;

  const orient = geom.width > geom.height ? "Landscape" : "Portrait";
  if (geom.width > MAX_TWIPS_W || geom.height > MAX_TWIPS_H) {
    dom.metaStatus.textContent = "Exceeds PMD limit (enable Auto-fit)";
  } else if (geom.scaled) {
    dom.metaStatus.textContent = `${orient} · Scaled (${Math.round(geom.fitScale * 100)}%) to fit PMD`;
  } else {
    const modeName = opts.placementMode === "full"
      ? "Full Page"
      : opts.placementMode === "uniform"
        ? "Uniform 0.5 in"
        : "Inside Margin Box";
    dom.metaStatus.textContent = `${orient} PMD · ${modeName}`;
  }
}
