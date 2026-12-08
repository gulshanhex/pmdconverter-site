import { dom } from './session.js';
import { computePlacementAndMargins } from 'pmd-converter/geometry';

/** Positions PageMaker's pink/blue margin guides and placed image dashed box on the preview stage. */
export function updatePreviewGuideOverlay(geom, placementMode) {
  const pageTop = -Math.ceil(geom.height / 2);
  const templateSample = {
    ref: [0, -8419, 11904, 8419],
    shape: [1417, -7284, 10778, 7466]
  };
  const placement = computePlacementAndMargins(templateSample, geom.width, geom.height, placementMode);
  const show = dom.toggleGuides.checked;
  dom.previewGuideOverlay.hidden = !show;
  if (!show) return placement;

  const mBox = placement.marginBox;
  dom.previewMarginBox.style.left = `${Math.max(0, (mBox[0] / geom.width) * 100)}%`;
  dom.previewMarginBox.style.right = `${Math.max(0, ((geom.width - mBox[2]) / geom.width) * 100)}%`;
  dom.previewMarginBox.style.top = `${Math.max(0, ((mBox[1] - pageTop) / geom.height) * 100)}%`;
  dom.previewMarginBox.style.bottom = `${Math.max(0, ((pageTop + geom.height - mBox[3]) / geom.height) * 100)}%`;

  const box = placement.imageBox;
  dom.previewGuideBox.style.left = `${Math.max(0, (box[0] / geom.width) * 100)}%`;
  dom.previewGuideBox.style.right = `${Math.max(0, ((geom.width - box[2]) / geom.width) * 100)}%`;
  dom.previewGuideBox.style.top = `${Math.max(0, ((box[1] - pageTop) / geom.height) * 100)}%`;
  dom.previewGuideBox.style.bottom = `${Math.max(0, ((pageTop + geom.height - box[3]) / geom.height) * 100)}%`;

  const labels = {
    margins: "Inside Pink/Blue Box",
    uniform: "Uniform 0.5 in Margins",
    full: "Full Page (No Margins)",
    template: "Legacy Box"
  };
  dom.previewGuideTag.textContent = labels[placementMode] || "Inside Margin Box";
  return placement;
}
