const el = id => (typeof document !== 'undefined' ? document.getElementById(id) : null);

export const imgDom = {
  dropzone: el('img-dropzone'),
  dropzoneTitle: el('img-dropzone-title'),
  dropzoneHint: el('img-dropzone-hint'),
  fileInput: el('img-input'),
  statusShell: el('img-status-shell'),
  statusBanner: el('img-status-banner'),
  statusSpinner: el('img-status-spinner'),
  statusText: el('img-status-text'),

  workbench: el('img-workbench'),
  docSummary: el('img-summary'),
  addMoreBtn: el('img-add-more-btn'),
  clearBtn: el('img-clear-btn'),
  selectAllBtn: el('img-select-all-btn'),
  selectNoneBtn: el('img-select-none-btn'),
  selectionCount: el('img-selection-count'),
  thumbs: el('img-thumbs'),

  pagePreset: el('img-page-preset'),
  placementMode: el('img-placement-mode'),
  dpiPreset: el('img-dpi-preset'),
  jpegQuality: el('img-jpeg-quality'),
  jpegQualityVal: el('img-jpeg-quality-val'),
  optAutoScale: el('img-opt-auto-scale'),

  convertBtn: el('img-convert-btn'),
  convertBtnLabel: el('img-convert-btn-label'),
  progressShell: el('img-progress-shell'),
  progressLabel: el('img-progress-label'),
  progressPct: el('img-progress-pct'),
  progressTrack: document.querySelector('#img-progress-wrap .progress-track'),
  progressFill: el('img-progress-fill'),

  resultsShell: el('img-results-shell'),
  resultsSummary: el('img-results-summary'),
  downloadZipBtn: el('img-download-zip-btn'),
  downloadZipLabel: el('img-download-zip-label'),
  resultsList: el('img-results-list'),

  prevBtn: el('img-prev-btn'),
  nextBtn: el('img-next-btn'),
  indicator: el('img-page-indicator'),
  toggleGuides: el('img-toggle-guides'),
  zoomBtn: el('img-zoom-toggle-btn'),
  zoomLabel: el('img-zoom-toggle-label'),
  previewStage: el('img-preview-stage'),
  previewPaper: el('img-preview-paper'),
  previewCanvas: el('img-preview-canvas'),
  previewGuideOverlay: el('img-preview-guide-overlay'),
  previewMarginBox: el('img-preview-margin-box'),
  previewGuideBox: el('img-preview-guide-box'),
  previewGuideTag: el('img-preview-guide-tag'),

  metaSize: el('img-meta-size'),
  metaTwips: el('img-meta-twips'),
  metaDpi: el('img-meta-dpi'),
  metaStatus: el('img-meta-status'),
};

export const imgState = {
  items: [],
  activeIndex: 0,
  zoomActual: false,
  isConverting: false,
  outputUrls: [],
  lastZipBlob: null,
  lastZipName: '',
};

export function getImageOptions() {
  return {
    pagePreset: imgDom.pagePreset.value,
    placementMode: imgDom.placementMode.value,
    dpiPreset: imgDom.dpiPreset.value,
    jpegQuality: Number(imgDom.jpegQuality.value) / 100,
    autoFitOversized: imgDom.optAutoScale.checked,
  };
}
