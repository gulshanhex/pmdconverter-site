import { twipsToMm, twipsToIn, computePlacementAndMargins, MAX_TWIPS_W, MAX_TWIPS_H } from 'pmd-converter/geometry';
import { detectPaperName } from '../converter/paper-detect.js';
import { TEMPLATE_CATALOG } from '../converter/template-catalog.js';
import { imgDom, imgState, getImageOptions } from './state.js';
import { resolveImageTargetGeometry } from './page-sizing.js';

const SAMPLE_BOUNDS = { ref: [0, -8419, 11904, 8419], shape: [1417, -7284, 10778, 7466] };

export function showImagePreview(index) {
  if (!imgState.items.length) return;
  const idx = Math.max(0, Math.min(imgState.items.length - 1, index));
  imgState.activeIndex = idx;
  const item = imgState.items[idx];

  for (const card of imgDom.thumbs.querySelectorAll('.thumb-card')) {
    card.classList.toggle('is-previewed', Number(card.dataset.index) === idx);
  }

  imgDom.prevBtn.disabled = idx <= 0;
  imgDom.nextBtn.disabled = idx >= imgState.items.length - 1;

  const opts = getImageOptions();
  const tpl = opts.pagePreset !== 'auto' ? TEMPLATE_CATALOG.find(t => t.slug === opts.pagePreset) : null;
  const geom = resolveImageTargetGeometry(item.width, item.height, {
    ...opts,
    presetTwips: tpl ? [tpl.w, tpl.h] : null,
  });
  const orientLabel = geom.width > geom.height ? 'Landscape' : 'Portrait';
  imgDom.indicator.textContent = `Image ${idx + 1} of ${imgState.items.length} · ${orientLabel}`;

  const mmW = twipsToMm(geom.width).toFixed(1);
  const mmH = twipsToMm(geom.height).toFixed(1);
  const inW = twipsToIn(geom.width).toFixed(2);
  const inH = twipsToIn(geom.height).toFixed(2);
  const paper = detectPaperName(geom.width, geom.height);
  imgDom.metaSize.textContent = `${mmW} × ${mmH} mm (${inW} × ${inH} in) · ${paper}`;
  imgDom.metaTwips.textContent = `${geom.effectivePtW.toFixed(1)} × ${geom.effectivePtH.toFixed(1)} pt · ${geom.width} × ${geom.height} tw`;

  const targetDpi = opts.dpiPreset === 'auto' ? geom.maxSafeDpi : Math.min(Number(opts.dpiPreset), geom.maxSafeDpi);
  const estPxW = Math.round((geom.effectivePtW * targetDpi) / 72);
  const estPxH = Math.round((geom.effectivePtH * targetDpi) / 72);
  imgDom.metaDpi.textContent = `${targetDpi} DPI · ~${estPxW} × ${estPxH} px`;

  if (geom.width > MAX_TWIPS_W || geom.height > MAX_TWIPS_H) {
    imgDom.metaStatus.textContent = 'Exceeds PMD limit (enable Auto-fit)';
  } else if (geom.scaled) {
    imgDom.metaStatus.textContent = `${orientLabel} · Scaled (${Math.round(geom.fitScale * 100)}%) to fit PMD`;
  } else {
    const labels = { margins: 'Inside Margin Box', uniform: 'Uniform 0.5 in', full: 'Full Page', template: 'Legacy Box' };
    imgDom.metaStatus.textContent = `${orientLabel} PMD · ${labels[opts.placementMode] || 'Inside Margin Box'}`;
  }

  const pageTop = -Math.ceil(geom.height / 2);
  const placement = computePlacementAndMargins(SAMPLE_BOUNDS, geom.width, geom.height, opts.placementMode);
  const showGuides = imgDom.toggleGuides.checked;
  imgDom.previewGuideOverlay.hidden = !showGuides;
  if (showGuides) {
    const mBox = placement.marginBox;
    imgDom.previewMarginBox.style.left = `${Math.max(0, (mBox[0] / geom.width) * 100)}%`;
    imgDom.previewMarginBox.style.right = `${Math.max(0, ((geom.width - mBox[2]) / geom.width) * 100)}%`;
    imgDom.previewMarginBox.style.top = `${Math.max(0, ((mBox[1] - pageTop) / geom.height) * 100)}%`;
    imgDom.previewMarginBox.style.bottom = `${Math.max(0, ((pageTop + geom.height - mBox[3]) / geom.height) * 100)}%`;

    const box = placement.imageBox;
    imgDom.previewGuideBox.style.left = `${Math.max(0, (box[0] / geom.width) * 100)}%`;
    imgDom.previewGuideBox.style.right = `${Math.max(0, ((geom.width - box[2]) / geom.width) * 100)}%`;
    imgDom.previewGuideBox.style.top = `${Math.max(0, ((box[1] - pageTop) / geom.height) * 100)}%`;
    imgDom.previewGuideBox.style.bottom = `${Math.max(0, ((pageTop + geom.height - box[3]) / geom.height) * 100)}%`;

    const tagMap = { margins: 'Inside Pink/Blue Box', uniform: 'Uniform 0.5 in Margins', full: 'Full Page (No Margins)', template: 'Legacy Box' };
    imgDom.previewGuideTag.textContent = tagMap[opts.placementMode] || 'Inside Margin Box';
  }

  const stageW = Math.max(200, imgDom.previewStage.clientWidth - 28);
  const stageH = Math.max(300, imgDom.previewStage.clientHeight - 28);
  const fitScale = Math.min(stageW / geom.effectivePtW, stageH / geom.effectivePtH);
  const cssScale = imgState.zoomActual ? 1 : Math.min(2.2, fitScale);
  const cssW = Math.max(40, Math.round(geom.effectivePtW * cssScale));
  const cssH = Math.max(40, Math.round(geom.effectivePtH * cssScale));
  imgDom.previewPaper.style.width = `${cssW}px`;
  imgDom.previewPaper.style.height = `${cssH}px`;

  const imgBox = placement.imageBox;
  const boxLeftPct = (imgBox[0] / geom.width) * 100;
  const boxTopPct = ((imgBox[1] - pageTop) / geom.height) * 100;
  const boxWidthPct = ((imgBox[2] - imgBox[0]) / geom.width) * 100;
  const boxHeightPct = ((imgBox[3] - imgBox[1]) / geom.height) * 100;

  imgDom.previewCanvas.style.left = `${boxLeftPct}%`;
  imgDom.previewCanvas.style.top = `${boxTopPct}%`;
  imgDom.previewCanvas.style.width = `${boxWidthPct}%`;
  imgDom.previewCanvas.style.height = `${boxHeightPct}%`;

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const canvasW = Math.max(1, Math.round(cssW * (boxWidthPct / 100) * dpr));
  const canvasH = Math.max(1, Math.round(cssH * (boxHeightPct / 100) * dpr));
  imgDom.previewCanvas.width = canvasW;
  imgDom.previewCanvas.height = canvasH;

  const ctx = imgDom.previewCanvas.getContext('2d', { alpha: false });
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvasW, canvasH);
  const fit = Math.min(canvasW / item.width, canvasH / item.height);
  const dw = Math.max(1, Math.round(item.width * fit));
  const dh = Math.max(1, Math.round(item.height * fit));
  item.decoded.draw(ctx, Math.floor((canvasW - dw) / 2), Math.floor((canvasH - dh) / 2), dw, dh);
}
