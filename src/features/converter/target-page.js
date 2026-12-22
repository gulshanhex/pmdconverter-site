import { TEMPLATE_CATALOG } from "./template-catalog.js";

export function targetPreset(slug) {
  return TEMPLATE_CATALOG.find(p=>p.slug===slug) || null;
}

/** Wrap only the viewport and render operation. Fit source content proportionally
 * inside the selected exact-size white sheet. The source PDF is never rewritten. */
export function fitPdfPage(page, preset) {
  if (!preset) return page;
  return {
    getViewport({scale=1}={}) {
      const source=page.getViewport({scale:1});
      const width=preset.w/20*scale,height=preset.h/20*scale;
      const fitted=page.getViewport({scale:Math.min(width/source.width,height/source.height)});
      return {width,height,source:fitted,dx:(width-fitted.width)/2,dy:(height-fitted.height)/2};
    },
    render({viewport,...options}) {
      return page.render({...options,viewport:viewport.source,transform:[1,0,0,1,viewport.dx,viewport.dy]});
    },
  };
}
