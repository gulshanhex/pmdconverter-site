import { openPdfFiles } from '../converter/documents.js';
import { dom, state } from '../converter/session.js';
import { setStatus } from '../converter/status.js';
import { routeIncomingFiles } from '../site/image-handoff.js';
import { verifyOnline, offlineConversionMessage } from '../site/pwa.js';
let opening = false;

export async function openWordFiles(fileList, options = {}) {
  if (opening || state.isOpening || state.isConverting) return;
  opening = true;
  try {
    if (!(await verifyOnline())) { setStatus(offlineConversionMessage(), 'error'); return; }
    const files = await routeIncomingFiles('word', fileList, setStatus);
    if (!files.length) return;
    if (files.length > 30 || files.reduce((total, file) => total + file.size, 0) > 80 * 1024 * 1024) { setStatus('Word batches are limited to 30 files / 80 MB. Choose a smaller batch.', 'error'); return; }
    state.isOpening = true;
    dom.convertBtn.disabled = true;
    const { wordToPdf } = await import('./render.js');
    const pdfs = [];
    for (const file of files) {
      setStatus(`Rendering ${file.name} on this device…`, 'info', true);
      pdfs.push(await wordToPdf(file, message => setStatus(message, 'info', true)));
    }
    state.isOpening = false;
    const loaded = await openPdfFiles(pdfs, { ...options, prepared: true });
    if (loaded && state.docs.length) {
      dom.dropzoneHint.textContent = 'Review the rendered pages. Browse, drop or paste Word files to replace.';
      const pages = state.docs.reduce((sum, doc) => sum + doc.numPages, 0);
      setStatus(`Ready: ${state.docs.length} rendered Word document(s), ${pages} page(s).${pdfs.some(file => file.wordLossy) ? ' Some legacy DOC features were approximated; review every page.' : ' Review pages before exporting.'}`, 'success');
    }
  } catch (error) {
    setStatus(error?.message || 'This Word document could not be rendered. Save it as PDF in Word and try the PDF converter.', 'error');
  } finally { opening = false; state.isOpening = false; dom.convertBtn.disabled = state.isConverting || state.docs.reduce((sum, doc) => sum + doc.selected.size, 0) === 0; dom.pdfInput.value = ''; }
}
