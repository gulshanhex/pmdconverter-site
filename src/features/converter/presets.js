import { dom, state, activeDoc } from './session.js';
import { showPreviewPage } from './preview.js';
import { renderThumbnails } from './thumbnails.js';
import { updateDocSummary } from './workbench.js';

function applyPreset(presetName) {
  dom.presetButtons.forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.preset === presetName);
  });

  if (presetName === "margins") {
    dom.placementMode.value = "margins";
    dom.dpiPreset.value = "auto";
    dom.jpegQuality.value = "92";
  } else if (presetName === "uniform") {
    dom.placementMode.value = "uniform";
    dom.dpiPreset.value = "auto";
    dom.jpegQuality.value = "92";
  } else if (presetName === "full") {
    dom.placementMode.value = "full";
    dom.dpiPreset.value = "auto";
    dom.jpegQuality.value = "92";
  } else if (presetName === "compact") {
    dom.placementMode.value = "margins";
    dom.dpiPreset.value = "96";
    dom.jpegQuality.value = "82";
  } else if (presetName === "high") {
    dom.placementMode.value = "margins";
    dom.dpiPreset.value = "auto";
    dom.jpegQuality.value = "96";
  }

  dom.jpegQualityVal.textContent = `${dom.jpegQuality.value}%`;
  if (activeDoc()) showPreviewPage(state.previewPage);
}

export function bindSettings() {
  dom.presetButtons.forEach(btn => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  });
  [dom.placementMode, dom.dpiPreset, dom.optAutoScale, dom.optAnnotations].forEach(el => {
    el.addEventListener("change", () => {
      if (el === dom.placementMode || el === dom.dpiPreset) {
        dom.presetButtons.forEach(btn => btn.classList.remove("is-active"));
      }
      if (el === dom.optAutoScale && activeDoc()) {
        updateDocSummary(activeDoc());
        renderThumbnails(activeDoc());
      }
      if (activeDoc()) showPreviewPage(state.previewPage);
    });
  });

  dom.jpegQuality.addEventListener("input", () => {
    dom.jpegQualityVal.textContent = `${dom.jpegQuality.value}%`;
    dom.presetButtons.forEach(btn => btn.classList.remove("is-active"));
  });
}
