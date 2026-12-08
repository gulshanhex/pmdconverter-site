import { dom, state, activeDoc } from './session.js';
import { setShellOpen } from './collapse-shell.js';
import { detectPaperName } from './paper-detect.js';
import { computePageGeometry } from 'pmd-converter/geometry';
import { renderThumbnails } from './thumbnails.js';
import { showPreviewPage } from './preview.js';
import { updateSelectionSummary } from './page-selection.js';

export function renderFileTabs() {
  if (state.docs.length <= 1) {
    dom.fileTabs.hidden = true;
    dom.fileTabs.innerHTML = "";
    return;
  }
  dom.fileTabs.hidden = false;
  dom.fileTabs.innerHTML = "";
  state.docs.forEach((doc, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `file-tab${idx === state.activeDocIndex ? " is-active" : ""}`;
    btn.setAttribute("aria-pressed", String(idx === state.activeDocIndex));
    btn.innerHTML = `<span class="file-tab-name"></span><span>(${doc.numPages}p)</span>`;
    btn.querySelector(".file-tab-name").textContent = doc.name;
    btn.addEventListener("click", () => {
      state.activeDocIndex = idx;
      state.previewPage = doc.previewPage || 1;
      renderActiveDocument();
    });
    dom.fileTabs.appendChild(btn);
  });
}
export function updateDocSummary(doc) {
  if (!doc) return;
  const firstPage = doc.pages[0];
  const firstGeom = computePageGeometry(firstPage.pointSize, dom.optAutoScale.checked);
  const paperLabel = detectPaperName(firstGeom.width, firstGeom.height);
  dom.docSummary.innerHTML = "";
  const fnSpan = document.createElement("span");
  fnSpan.className = "doc-filename";
  fnSpan.textContent = doc.name;
  fnSpan.title = doc.name;
  const restSpan = document.createElement("span");
  const sizeLabel = doc.size < 1024 ? `${doc.size} B` : doc.size < 1048576 ? `${(doc.size / 1024).toFixed(1)} KB` : `${(doc.size / 1048576).toFixed(2)} MB`;
  restSpan.textContent = `${sizeLabel} • ${doc.numPages} page${doc.numPages > 1 ? "s" : ""} • ${paperLabel}`;
  dom.docSummary.className = "card-subtitle doc-summary-line";
  dom.docSummary.append(fnSpan, restSpan);
}

export function renderActiveDocument() {
  const doc = activeDoc();
  if (!doc) {
    setShellOpen(dom.workbench, false);
    return;
  }

  renderFileTabs();
  dom.pageRangeInput.value = doc.rangeText || "";
  state.previewPage = doc.previewPage || 1;
  updateDocSummary(doc);

  dom.pageToolbar.hidden = doc.numPages <= 1;
  renderThumbnails(doc);
  updateSelectionSummary();
  showPreviewPage(state.previewPage);
}
