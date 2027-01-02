import { dom, state } from './session.js';
import { setStatus } from './status.js';
import { setShellOpen } from './collapse-shell.js';
import { revokeOutputs } from './outputs.js';
import { hideProgress } from './progress.js';
import { openPdfFiles, destroyLoadedDocs } from './documents.js';
import { closePasswordPrompt } from './password.js';
import { cancelImageRedirect } from './image-redirect.js';
import { consumePendingFiles } from '../site/image-handoff.js';
import { bindSampleFile } from '../site/sample-file.js';

function extractDroppedFiles(dataTransfer) {
  if (!dataTransfer) return [];
  const out = [];
  if (dataTransfer.files && dataTransfer.files.length) {
    for (const f of dataTransfer.files) out.push(f);
  } else if (dataTransfer.items && dataTransfer.items.length) {
    for (const item of dataTransfer.items) {
      if (item.kind === "file") {
        const f = item.getAsFile();
        if (f) out.push(f);
      }
    }
  }
  return out;
}

export function bindFilePicker(openFiles = openPdfFiles) {
  const kind = document.body.dataset.converterKind || 'pdf';
  const wordMode = kind === 'word';
  function syncDropzoneLabel() {
    const title = dom.dropzoneTitle?.textContent?.trim() || '';
    const hint = dom.dropzoneHint?.textContent?.trim() || '';
    const action = dom.dropzone?.querySelector('.pill-cta')?.textContent?.trim() || '';
    dom.dropzone?.setAttribute('aria-label', [title, hint, action].filter(Boolean).join(' '));
  }
  if (wordMode) {
    dom.pdfInput.accept = '.pmd,.pm6,.p65,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,image/*';
    dom.pdfInput.setAttribute('aria-label', 'Choose Word documents');
  }
  syncDropzoneLabel();
  bindSampleFile(kind, files=>openFiles(files), ()=>state.isOpening||state.isConverting||state.docs.length>0, setStatus);
  const target=document.getElementById("pdf-target-preset");
  if(target){
    const slug=location.hash.startsWith('#template-') ? decodeURIComponent(location.hash.slice('#template-'.length)) : null;
    if([...target.options].some(o=>o.value===slug))target.value=slug;
    // Loaded previews must not silently change when the size selector changes.
    const refresh=()=>{target.disabled=state.docs.length>0 || state.isOpening || state.isConverting;};
    new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:["class"]});
    refresh();
  }
  consumePendingFiles(kind).then(files => {
    if (files.length) openFiles(files);
    else if (new URLSearchParams(location.search).has('handoff')) setStatus('The transferred files expired or browser storage is unavailable. Return to the original tool and retry the selection.', 'error');
  });
  let pendingAppend = false;
  function triggerFilePicker(append = false) {
    if (state.isOpening || state.isConverting) return;
    pendingAppend = append;
    dom.pdfInput.value = "";
    dom.pdfInput.click();
  }

  dom.dropzone.addEventListener("click", () => triggerFilePicker(false));
  dom.dropzone.addEventListener("keydown", ev => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
    }
  });
  dom.dropzone.addEventListener("keyup", ev => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      triggerFilePicker(false);
    }
  });

  dom.addMoreBtn.addEventListener("click", () => triggerFilePicker(true));

  document.querySelector("[data-convert-another]")?.addEventListener("click",()=>{ dom.clearBtn.click();dom.dropzone.scrollIntoView({block:"center"}); });
  dom.clearBtn.addEventListener("click", async () => {
    if (state.isOpening || state.isConverting) return;
    cancelImageRedirect();
    await destroyLoadedDocs();
    revokeOutputs();
    hideProgress();
    closePasswordPrompt();
    document.body.classList.remove("has-loaded-pdf");
    dom.pdfInput.value = "";
    setShellOpen(dom.workbench, false);
    dom.dropzoneTitle.textContent = wordMode ? "Choose DOC or DOCX files" : "Choose PDF files";
    dom.dropzoneTitle.title = "";
    dom.dropzoneHint.textContent = wordMode ? "Browse, drop or paste Word documents" : "Browse, drop or paste · Multi-page PDFs supported";
    syncDropzoneLabel();
    setStatus("");
  });
  dom.pdfInput.addEventListener("click", ev => {
    ev.stopPropagation();
  });

  dom.pdfInput.addEventListener("change", () => {
    if (dom.pdfInput.files?.length) {
      const append = pendingAppend;
      pendingAppend = false;
      openFiles(dom.pdfInput.files, { append });
    }
  });

  let dropzoneDragDepth = 0;
  dom.dropzone.addEventListener("dragenter", ev => {
    ev.preventDefault();
    ev.stopPropagation();
    dropzoneDragDepth++;
    dom.dropzone.classList.add("is-dragover");
  });

  dom.dropzone.addEventListener("dragover", ev => {
    ev.preventDefault();
    ev.stopPropagation();
    if (ev.dataTransfer) ev.dataTransfer.dropEffect = "copy";
    dom.dropzone.classList.add("is-dragover");
  });

  dom.dropzone.addEventListener("dragleave", ev => {
    ev.preventDefault();
    ev.stopPropagation();
    dropzoneDragDepth = Math.max(0, dropzoneDragDepth - 1);
    if (dropzoneDragDepth === 0) {
      dom.dropzone.classList.remove("is-dragover");
    }
  });

  dom.dropzone.addEventListener("drop", ev => {
    ev.preventDefault();
    ev.stopPropagation();
    dropzoneDragDepth = 0;
    dom.dropzone.classList.remove("is-dragover");
    const files = extractDroppedFiles(ev.dataTransfer);
    if (files.length) openFiles(files, { append: false });
  });

  window.addEventListener("dragenter", ev => ev.preventDefault());
  window.addEventListener("dragover", ev => {
    ev.preventDefault();
    if (ev.dataTransfer) ev.dataTransfer.dropEffect = "copy";
  });
  window.addEventListener("drop", ev => {
    ev.preventDefault();
    dropzoneDragDepth = 0;
    dom.dropzone.classList.remove("is-dragover");
    const files = extractDroppedFiles(ev.dataTransfer);
    if (files.length) openFiles(files, { append: false });
  });
  window.addEventListener("paste", ev => {
    const files = ev.clipboardData?.files;
    if (files?.length) openFiles(files, { append: false });
  });
}
