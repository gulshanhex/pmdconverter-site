import { dom, state, activeDoc } from './session.js';
import { setStatus } from './status.js';
import { renderThumbnails } from './thumbnails.js';

export function updateSelectionSummary() {
  const doc = activeDoc();
  if (!doc) return;
  const totalSelectedAllDocs = state.docs.reduce((sum, d) => sum + d.selected.size, 0);
  dom.selectionCount.textContent = `${doc.selected.size} of ${doc.numPages} selected`;
  dom.convertBtn.disabled = state.isConverting || totalSelectedAllDocs === 0;

  if (totalSelectedAllDocs === 0) {
    dom.convertBtnLabel.textContent = "Select at least 1 page to convert";
  } else if (totalSelectedAllDocs === 1) {
    dom.convertBtnLabel.textContent = "Convert Selected Page to PMD";
  } else {
    dom.convertBtnLabel.textContent = `Convert ${totalSelectedAllDocs} Pages to PMD`;
  }
}

function applyPageRange() {
  const doc = activeDoc();
  if (!doc) return;
  const text = dom.pageRangeInput.value.trim();
  if (!text) return;

  const next = new Set();
  const parts = text.split(",");
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(trimmed);
    if (rangeMatch) {
      let start = Number(rangeMatch[1]);
      let end = Number(rangeMatch[2]);
      if (start > end) [start, end] = [end, start];
      for (let p = Math.max(1, start); p <= Math.min(doc.numPages, end); p++) {
        next.add(p);
      }
    } else if (/^\d+$/.test(trimmed)) {
      const p = Number(trimmed);
      if (p >= 1 && p <= doc.numPages) next.add(p);
    }
  }

  if (next.size === 0) {
    setStatus(`No valid page numbers found in "${text}". Try e.g. 1-3, 5.`, "error");
    return;
  }

  doc.selected = next;
  setStatus(`Selected ${next.size} page${next.size > 1 ? "s" : ""} from range.`);
  renderThumbnails(doc);
  updateSelectionSummary();
}

export function bindPageSelection() {
  dom.pageRangeInput.addEventListener("input", () => {
    const doc = activeDoc();
    if (doc) doc.rangeText = dom.pageRangeInput.value;
  });
  dom.selectAllBtn.addEventListener("click", () => {
    const doc = activeDoc();
    if (!doc) return;
    for (let p = 1; p <= doc.numPages; p++) doc.selected.add(p);
    doc.rangeText = "";
    dom.pageRangeInput.value = "";
    renderThumbnails(doc);
    updateSelectionSummary();
  });

  dom.selectNoneBtn.addEventListener("click", () => {
    const doc = activeDoc();
    if (!doc) return;
    doc.selected.clear();
    doc.rangeText = "";
    dom.pageRangeInput.value = "";
    renderThumbnails(doc);
    updateSelectionSummary();
  });

  dom.applyRangeBtn.addEventListener("click", applyPageRange);
  dom.pageRangeInput.addEventListener("keydown", ev => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      applyPageRange();
    }
  });
}
