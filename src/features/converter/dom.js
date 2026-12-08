const el = id => (typeof document !== "undefined" ? document.getElementById(id) : null);
const qs = sel => (typeof document !== "undefined" ? document.querySelector(sel) : null);
const qsa = sel => (typeof document !== "undefined" ? Array.from(document.querySelectorAll(sel)) : []);

export const dom = {
  dropzone: el("dropzone"),
  dropzoneTitle: el("dropzone-title"),
  dropzoneHint: el("dropzone-hint"),
  pdfInput: el("pdf-input"),

  passwordShell: el("password-shell"),
  passwordBox: el("password-box"),
  passwordMessage: el("password-message"),
  passwordInput: el("pdf-password"),
  passwordCancel: el("password-cancel"),

  statusShell: el("status-shell"),
  statusBanner: el("status-banner"),
  statusSpinner: el("status-spinner"),
  statusText: el("status-text"),

  presetButtons: qsa("[data-preset]"),

  workbench: el("workbench"),
  docSummary: el("doc-summary"),
  addMoreBtn: el("add-more-btn"),
  clearBtn: el("clear-btn"),
  fileTabs: el("file-tabs"),
  pageToolbar: el("page-toolbar"),
  selectAllBtn: el("select-all-btn"),
  selectNoneBtn: el("select-none-btn"),
  selectionCount: el("selection-count"),
  pageRangeInput: el("page-range"),
  applyRangeBtn: el("apply-range-btn"),
  pageThumbs: el("page-thumbs"),

  placementMode: el("placement-mode"),
  dpiPreset: el("dpi-preset"),
  jpegQuality: el("jpeg-quality"),
  jpegQualityVal: el("jpeg-quality-val"),
  optBlankTemplate: el("opt-blank-template"),
  optAutoScale: el("opt-auto-scale"),
  optAnnotations: el("opt-annotations"),

  convertBtn: el("convert-btn"),
  convertBtnLabel: el("convert-btn-label"),
  progressShell: el("progress-shell"),
  progressWrap: el("progress-wrap"),
  progressLabel: el("progress-label"),
  progressPct: el("progress-pct"),
  progressTrack: qs(".progress-track"),
  progressFill: el("progress-fill"),

  resultsShell: el("results-shell"),
  resultsCard: el("results-card"),
  resultsSummary: el("results-summary"),
  downloadZipBtn: el("download-zip-btn"),
  downloadZipLabel: el("download-zip-label"),
  resultsList: el("results-list"),

  prevPageBtn: el("prev-page-btn"),
  nextPageBtn: el("next-page-btn"),
  previewPageIndicator: el("preview-page-indicator"),
  toggleGuides: el("toggle-guides"),
  zoomToggleBtn: el("zoom-toggle-btn"),
  zoomToggleLabel: el("zoom-toggle-label"),
  previewStage: el("preview-stage"),
  previewPaper: el("preview-paper"),
  previewCanvas: el("preview-canvas"),
  previewGuideOverlay: el("preview-guide-overlay"),
  previewMarginBox: el("preview-margin-box"),
  previewGuideBox: el("preview-guide-box"),
  previewGuideTag: el("preview-guide-tag"),

  metaSize: el("meta-size"),
  metaTwips: el("meta-twips"),
  metaDpi: el("meta-dpi"),
  metaStatus: el("meta-status")
};
