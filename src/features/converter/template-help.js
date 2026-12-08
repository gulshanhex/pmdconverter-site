import { TEMPLATE_CATALOG, TEMPLATE_CATEGORIES, TEMPLATE_USE_CASES } from './template-catalog.js';
import { formatTemplateMeta } from './paper-detect.js';
import { qaHtml } from './help-topics.js';

/** Formats popover content for a `tpl:<filename>` template help key. */
export function getTemplateHelpEntry(file) {
  const tpl = TEMPLATE_CATALOG.find(t => t.file === file);
  if (!tpl) return null;
  const catMeta = TEMPLATE_CATEGORIES[tpl.cat];
  const m = formatTemplateMeta(tpl);
  return {
    title: `${tpl.name} (${catMeta ? catMeta.badge : tpl.cat})`,
    html: qaHtml([
      ["What is this preset for?", TEMPLATE_USE_CASES[tpl.file] || "Standard Adobe PageMaker 7 publication format."],
      ["Exact PageMaker size & twips?", `<code>${m.mmW} × ${m.mmH} mm</code> (${m.inW} × ${m.inH} in) · ${m.ptW} × ${m.ptH} pt · <code>${tpl.w}, ${tpl.h} twips</code>.`],
      ["How does this site use it?", "Empty white PDFs matching this size export as a ~28 KB native blank PMD; PDFs with content embed oriented artwork inside matching margins."]
    ])
  };
}
