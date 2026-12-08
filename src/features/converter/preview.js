import { dom, state, activeDoc, getConversionOptions } from './session.js';
import { computePageGeometry } from 'pmd-converter/geometry';
import { getPageInfo } from './page-info.js';
import { updatePreviewGuideOverlay } from './preview-guides.js';
import { updateInspector } from './page-inspector.js';

let activePreviewTask = null;

export function releasePreviewCanvas() {
  state.previewRenderToken++;
  if (activePreviewTask) {
    try { activePreviewTask.cancel(); } catch {}
    activePreviewTask = null;
  }
  if (dom.previewCanvas) {
    dom.previewCanvas.width = 0;
    dom.previewCanvas.height = 0;
  }
}

export async function showPreviewPage(pageNumber) {
  const doc = activeDoc();
  if (!doc) return;

  const clampedPage = Math.max(1, Math.min(doc.numPages, pageNumber));
  state.previewPage = clampedPage;
  doc.previewPage = clampedPage;

  for (const card of dom.pageThumbs.querySelectorAll(".thumb-card")) {
    card.classList.toggle("is-previewed", Number(card.dataset.page) === clampedPage);
  }

  dom.prevPageBtn.disabled = clampedPage <= 1;
  dom.nextPageBtn.disabled = clampedPage >= doc.numPages;

  const token = ++state.previewRenderToken;
  if (activePreviewTask) {
    try { activePreviewTask.cancel(); } catch {}
    activePreviewTask = null;
  }

  let pageInfo;
  try {
    pageInfo = await getPageInfo(doc, clampedPage);
  } catch {
    return;
  }
  if (token !== state.previewRenderToken) return;

  const opts = getConversionOptions();
  const geom = computePageGeometry(pageInfo.pointSize, opts.autoFitOversized);
  const orientLabel = geom.width > geom.height ? "Landscape" : "Portrait";
  dom.previewPageIndicator.textContent = `Page ${clampedPage} of ${doc.numPages} · ${orientLabel}`;

  updateInspector(geom, opts);
  const placement = updatePreviewGuideOverlay(geom, opts.placementMode);

  const stageWidth = Math.max(200, dom.previewStage.clientWidth - 28);
  const stageHeight = Math.max(320, dom.previewStage.clientHeight - 28);

  const fitScale = Math.min(
    stageWidth / pageInfo.pointSize.width,
    stageHeight / pageInfo.pointSize.height
  );
  const cssScale = state.previewZoomActual ? 1 : Math.min(2.2, fitScale);
  const cssW = Math.max(40, Math.round(pageInfo.pointSize.width * cssScale));
  const cssH = Math.max(40, Math.round(pageInfo.pointSize.height * cssScale));
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  dom.previewPaper.style.width = `${cssW}px`;
  dom.previewPaper.style.height = `${cssH}px`;

  const pageTop = -Math.ceil(geom.height / 2);
  const imgBox = placement.imageBox;
  const boxLeftPct = (imgBox[0] / geom.width) * 100;
  const boxTopPct = ((imgBox[1] - pageTop) / geom.height) * 100;
  const boxWidthPct = ((imgBox[2] - imgBox[0]) / geom.width) * 100;
  const boxHeightPct = ((imgBox[3] - imgBox[1]) / geom.height) * 100;

  dom.previewCanvas.style.left = `${boxLeftPct}%`;
  dom.previewCanvas.style.top = `${boxTopPct}%`;
  dom.previewCanvas.style.width = `${boxWidthPct}%`;
  dom.previewCanvas.style.height = `${boxHeightPct}%`;

  const vp = pageInfo.page.getViewport({ scale: cssScale * dpr * (boxWidthPct / 100) });
  dom.previewCanvas.width = Math.max(1, Math.round(vp.width));
  dom.previewCanvas.height = Math.max(1, Math.round(vp.height));

  const ctx = dom.previewCanvas.getContext("2d", { alpha: false });
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, dom.previewCanvas.width, dom.previewCanvas.height);

  const annMode = state.pdfjsLib
    ? (opts.includeAnnotations ? state.pdfjsLib.AnnotationMode.ENABLE_STORAGE : state.pdfjsLib.AnnotationMode.DISABLE)
    : 3;

  const task = pageInfo.page.render({
    canvasContext: ctx,
    viewport: vp,
    background: "#fff",
    annotationMode: annMode
  });
  activePreviewTask = task;
  try {
    await task.promise;
  } catch {
    // Expected when page or settings change before previous render finishes
  } finally {
    if (activePreviewTask === task) activePreviewTask = null;
  }
}

export function bindPreviewControls() {
  dom.workbench.addEventListener("transitionend", ev => {
    if (
      ev.target === dom.workbench &&
      ev.propertyName === "grid-template-rows" &&
      dom.workbench.dataset.open === "true" &&
      activeDoc() &&
      !state.previewZoomActual
    ) {
      showPreviewPage(state.previewPage);
    }
  });
  dom.prevPageBtn.addEventListener("click", () => showPreviewPage(state.previewPage - 1));
  dom.nextPageBtn.addEventListener("click", () => showPreviewPage(state.previewPage + 1));
  dom.toggleGuides.addEventListener("change", () => {
    if (activeDoc()) showPreviewPage(state.previewPage);
  });
  dom.zoomToggleBtn.addEventListener("click", () => {
    state.previewZoomActual = !state.previewZoomActual;
    dom.zoomToggleBtn.classList.toggle("is-active", state.previewZoomActual);
    if (dom.zoomToggleLabel) {
      dom.zoomToggleLabel.textContent = state.previewZoomActual ? "Fit" : "100%";
    }
    if (activeDoc()) showPreviewPage(state.previewPage);
  });

  window.addEventListener("resize", () => {
    if (activeDoc() && !state.previewZoomActual) {
      showPreviewPage(state.previewPage);
    }
  });
}
