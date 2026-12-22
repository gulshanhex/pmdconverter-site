import { dom, state } from './session.js';
import { setStatus } from './status.js';
import { setShellOpen } from './collapse-shell.js';
import { revokeOutputs } from './outputs.js';
import { hideProgress } from './progress.js';
import { promptPdfPassword, closePasswordPrompt } from './password.js';
import { loadPdfJs, createDocumentTask } from './pdf-loader.js';
import { renderActiveDocument } from './workbench.js';
import { releasePreviewCanvas } from './preview.js';
import { releaseThumbCanvases } from './thumbnails.js';
import { cancelImageRedirect } from './image-redirect.js';
import { routeIncomingFiles } from '../site/image-handoff.js';
import { verifyOnline, offlineConversionMessage } from '../site/pwa.js';
import { fitPdfPage, targetPreset } from './target-page.js';

let activeOpenToken = 0;

export function invalidateOpen() { activeOpenToken++; }

async function destroyDocsList(docs) {
  for (const doc of docs) {
    try {
      await doc.task.destroy();
    } catch {
      // Ignore teardown errors
    }
  }
}

export async function destroyLoadedDocs() {
  releaseThumbCanvases();
  releasePreviewCanvas();
  await destroyDocsList(state.docs);
  state.docs = [];
  state.activeDocIndex = -1;
}

export async function openPdfFiles(fileList, { append = false, prepared = false } = {}) {
  if (state.isOpening || state.isConverting) {
    return;
  }

  if (!(await verifyOnline())) {
    setStatus(offlineConversionMessage(), 'error');
    return;
  }

  const currentKind = document.body.dataset.converterKind || 'pdf';
  const files = prepared ? Array.from(fileList || []) : await routeIncomingFiles(currentKind, fileList, setStatus);
  if (!files.length) return;
  cancelImageRedirect();

  state.isOpening = true;
  const targetInput=document.getElementById("pdf-target-preset");
  const selectedPreset=targetPreset(targetInput?.value);
  if(targetInput) targetInput.disabled=true;
  const myOpenToken = ++activeOpenToken;
  const previousDropTitle = dom.dropzoneTitle.textContent;
  const previousDropHint = dom.dropzoneHint.textContent;
  const newlyLoadedDocs = [];

  try {
    setStatus("Initializing local PDF engine…", "info", true);
    const pdfjs = await loadPdfJs();
    if (myOpenToken !== activeOpenToken) return;
    state.pdfjsLib = pdfjs;

    for (let idx = 0; idx < files.length; idx++) {
      const file = files[idx];
      if (myOpenToken !== activeOpenToken) return;
      setStatus(`Opening "${file.name}" (${idx + 1}/${files.length})…`, "info", true);
      let bytes;
      try {
        bytes = new Uint8Array(await file.arrayBuffer());
      } catch {
        throw new Error(`Unable to read "${file.name}" from disk. Make sure the file is downloaded locally and try again.`);
      }

      const task = createDocumentTask(pdfjs, bytes);
      task.onPassword = (updatePassword, reason) => {
        if (myOpenToken !== activeOpenToken) {
          task.destroy().catch(() => {});
          return;
        }
        const isRetry = reason === pdfjs.PasswordResponses.INCORRECT_PASSWORD;
        promptPdfPassword(file.name, isRetry)
          .then(pw => updatePassword(pw))
          .catch(() => task.destroy().catch(() => {}));
      };

      try {
        const pdfDoc = await task.promise;
        if (myOpenToken !== activeOpenToken) {
          try { await task.destroy(); } catch {}
          return;
        }
        closePasswordPrompt();

        const loadPage=async p=>fitPdfPage(await pdfDoc.getPage(p),selectedPreset);
        const firstPage = await loadPage(1);
        const firstPointSize = firstPage.getViewport({ scale: 1 });
        const pages = [];
        const selected = new Set();
        for (let p = 1; p <= pdfDoc.numPages; p++) {
          pages.push({
            pageNumber: p,
            page: p === 1 ? firstPage : null,
            pointSize: p === 1 ? firstPointSize : null,
            convertedLabel: ""
          });
          selected.add(p);
        }

        newlyLoadedDocs.push({
          name: file.name,
          size: file.size,
          task,
          pdfDoc,
          loadPage,
          numPages: pdfDoc.numPages,
          pages,
          selected,
          previewPage: 1,
          rangeText: ""
        });
      } catch (err) {
        try { await task.destroy(); } catch {}
        throw err;
      }
    }

    if (myOpenToken !== activeOpenToken) {
      await destroyDocsList(newlyLoadedDocs);
      return;
    }

    revokeOutputs();
    hideProgress();

    if (append && state.docs.length) {
      const firstNewIndex = state.docs.length;
      state.docs = [...state.docs, ...newlyLoadedDocs];
      state.activeDocIndex = firstNewIndex;
      state.previewPage = 1;
    } else {
      await destroyLoadedDocs();
      state.docs = newlyLoadedDocs;
      state.activeDocIndex = 0;
      state.previewPage = 1;
    }

    document.body.classList.add("has-loaded-pdf");
    setShellOpen(dom.workbench, true);
    const totalPages = state.docs.reduce((sum, d) => sum + d.numPages, 0);
    dom.dropzoneTitle.textContent = state.docs.length === 1
      ? state.docs[0].name
      : `${state.docs.length} PDF files loaded (${totalPages} total pages)`;
    dom.dropzoneTitle.title = state.docs.length === 1 ? state.docs[0].name : "";
    dom.dropzoneHint.textContent = "Drop PDFs here to replace, or click Add PDF(s) below to append";

    setStatus(`Ready: loaded ${state.docs.length} PDF${state.docs.length > 1 ? "s" : ""} (${totalPages} page${totalPages > 1 ? "s" : ""}).`, "success");
    renderActiveDocument();
    return true;
  } catch (error) {
    await destroyDocsList(newlyLoadedDocs);
    if (myOpenToken !== activeOpenToken) return;
    closePasswordPrompt();
    dom.dropzoneTitle.textContent = previousDropTitle;
    dom.dropzoneHint.textContent = previousDropHint;

    if (error?.name === "PasswordException" || /cancelled/i.test(error?.message || "")) {
      setStatus("Password unlock cancelled.", "error");
    } else {
      setStatus(error?.message || "Could not read this PDF file.", "error");
    }
  } finally {
    if (myOpenToken === activeOpenToken) {
      state.isOpening = false;
      if(targetInput) targetInput.disabled=state.docs.length>0;
      dom.pdfInput.value = "";
    }
  }
}
