import { dom, state, formatBytes } from './session.js';
import { setShellOpen } from './collapse-shell.js';
import { buildZip } from 'pmd-converter/zip';

export function renderConversionResults(results, zipEntries, elapsedSec) {
  setShellOpen(dom.resultsShell, true);
  dom.resultsList.innerHTML = "";

  const totalSize = results.reduce((sum, r) => sum + (r.size || 0), 0);
  const okCount = results.filter(r => r.ok).length;
  dom.resultsSummary.textContent = `${okCount} PMD file${okCount !== 1 ? "s" : ""} generated (${formatBytes(totalSize)} total) in ${elapsedSec}s`;

  if (zipEntries.length >= 2) {
    const base = state.docs.length === 1
      ? state.docs[0].name.replace(/\.pdf$/i, "")
      : "pagemaker-bundle";
    state.lastZipBlob = buildZip(zipEntries);
    state.lastZipName = `${base}-pmd-pages.zip`;
    dom.downloadZipBtn.hidden = false;
    if (dom.downloadZipLabel) {
      dom.downloadZipLabel.textContent = `Download All ${zipEntries.length} PMDs (.zip)`;
    }
  } else {
    dom.downloadZipBtn.hidden = true;
  }

  for (const item of results) {
    const li = document.createElement("li");
    li.className = `result-item${item.ok ? "" : " is-error"}`;

    const info = document.createElement("div");
    info.className = "result-info";

    const title = document.createElement("span");
    title.className = "result-name";
    title.textContent = item.filename;

    const meta = document.createElement("span");
    meta.className = "result-meta";
    if (item.ok) {
      const ptDims = `${item.widthPt.toFixed(1)} × ${item.heightPt.toFixed(1)} pt`;
      const scaledNote = item.scaled ? " • Auto-scaled" : "";
      meta.textContent = `${formatBytes(item.size)} • ${item.modeLabel} • ${ptDims}${scaledNote}`;
    } else {
      meta.textContent = item.error;
    }

    info.append(title, meta);
    li.appendChild(info);

    if (item.ok) {
      const dl = document.createElement("a");
      dl.className = "btn-primary btn-compact";
      dl.href = item.url;
      dl.download = item.filename;
      dl.innerHTML = `<svg class="md3-icon" width="15" height="15"><use href="#md3-download"/></svg><span>Download .pmd</span>`;
      li.appendChild(dl);
    }

    dom.resultsList.appendChild(li);
  }
}

export function bindDownloads() {
  dom.downloadZipBtn.addEventListener("click", () => {
    if (!state.lastZipBlob) return;
    const url = URL.createObjectURL(state.lastZipBlob);
    state.outputUrls.push(url);
    const a = document.createElement("a");
    a.href = url;
    a.download = state.lastZipName || "pagemaker-pages.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
}
