import { twipsToMm, twipsToIn } from 'pmd-converter/geometry';
import { dom } from './dom.js';

export { dom, twipsToMm, twipsToIn };

export const state = {
  isOpening: false,
  pdfjsLib: null,

  docs: [],
  activeDocIndex: -1,
  previewPage: 1,
  previewZoomActual: false,
  previewRenderToken: 0,
  thumbRenderToken: 0,
  isConverting: false,
  pendingPasswordResolve: null,
  pendingPasswordReject: null,
  outputUrls: [],
  lastZipBlob: null,
  lastZipName: ""
};

export function activeDoc() {
  return state.docs[state.activeDocIndex] || null;
}

export function getConversionOptions() {
  return {
    placementMode: dom.placementMode.value,
    dpiPreset: dom.dpiPreset.value,
    jpegQuality: Number(dom.jpegQuality.value) / 100,
    useBlankTemplates: dom.optBlankTemplate.checked,
    autoFitOversized: dom.optAutoScale.checked,
    includeAnnotations: dom.optAnnotations.checked
  };
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
