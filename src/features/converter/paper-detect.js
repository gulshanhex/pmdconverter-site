import { twipsToMm, twipsToIn } from 'pmd-converter/geometry';
import { TEMPLATE_CATALOG } from './template-catalog.js';

/** Matches twips dimensions against known PageMaker 7 paper presets (including landscape rotations). */
export function detectPaperName(wTwips, hTwips) {
  for (const tpl of TEMPLATE_CATALOG) {
    if (Math.abs(tpl.w - wTwips) <= 8 && Math.abs(tpl.h - hTwips) <= 8) {
      return tpl.name;
    }
    if (Math.abs(tpl.h - wTwips) <= 8 && Math.abs(tpl.w - hTwips) <= 8) {
      return `${tpl.name.replace(/ Portrait$/i, "")} Landscape`;
    }
  }
  if (Math.abs(wTwips - hTwips) <= 10) return "Square";
  return wTwips > hTwips ? "Custom Landscape" : "Custom Portrait";
}

/** Formats template dimensions in mm, inches, and points for display. */
export function formatTemplateMeta(tpl) {
  return {
    mmW: twipsToMm(tpl.w).toFixed(1),
    mmH: twipsToMm(tpl.h).toFixed(1),
    inW: twipsToIn(tpl.w).toFixed(2),
    inH: twipsToIn(tpl.h).toFixed(2),
    ptW: (tpl.w / 20).toFixed(1),
    ptH: (tpl.h / 20).toFixed(1)
  };
}
