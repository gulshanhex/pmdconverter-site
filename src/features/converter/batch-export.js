import { dom, state, activeDoc, getConversionOptions } from './session.js';
import { setStatus } from './status.js';
import { setProgress } from './progress.js';
import { revokeOutputs } from './outputs.js';
import { renderThumbnails } from './thumbnails.js';
import { renderConversionResults } from './results.js';
import { trackAnalyticsEvent } from '../site/analytics.js';
import { loadPdfJs } from './pdf-loader.js';
import { convertSinglePage } from './export-page.js';
import { updateSelectionSummary } from './page-selection.js';
import { verifyOnline, offlineConversionMessage } from '../site/pwa.js';

function uniqueOutputFilename(rawBase, docNumPages, pageNumber, usedNames) {
  const stem = docNumPages === 1
    ? rawBase
    : `${rawBase}-page-${String(pageNumber).padStart(String(docNumPages).length, "0")}`;
  let candidate = `${stem}.pmd`;
  let suffix = 2;
  while (usedNames.has(candidate.toLowerCase())) {
    candidate = `${stem}-${suffix}.pmd`;
    suffix++;
  }
  usedNames.add(candidate.toLowerCase());
  return candidate;
}

async function convertSelectedPages() {
  if (state.isConverting || state.isOpening || !state.docs.length) return;

  if (!(await verifyOnline())) {
    setStatus(offlineConversionMessage(), "error");
    return;
  }

  const queue = [];
  for (const doc of state.docs) {
    const pageNums = Array.from(doc.selected).sort((a, b) => a - b);
    for (const pNum of pageNums) {
      queue.push({ doc, pageInfo: doc.pages[pNum - 1] });
    }
  }
  if (!queue.length) {
    setStatus("Select at least one page to convert.", "error");
    return;
  }

  state.isConverting = true;
  trackAnalyticsEvent('file_convert_start', {
    input_type: document.body.dataset.converterKind || 'pdf',
    output_type: 'pmd',
    file_count: state.docs.length,
    page_count: queue.length,
  });
  revokeOutputs();
  dom.convertBtn.disabled = true;
  dom.addMoreBtn.disabled = true;
  dom.clearBtn.disabled = true;
  const opts = getConversionOptions();

  const results = [];
  const zipEntries = [];
  const usedNames = new Set();
  const startTime = performance.now();

  try {
    const pdfjs = await loadPdfJs();
    setProgress(2, `Starting conversion of ${queue.length} page${queue.length > 1 ? "s" : ""}…`);

    for (let idx = 0; idx < queue.length; idx++) {
      const { doc, pageInfo } = queue[idx];
      const baseName = doc.name.replace(/\.pdf$/i, "");
      const outFilename = uniqueOutputFilename(baseName, doc.numPages, pageInfo.pageNumber, usedNames);

      setStatus(`Converting ${outFilename} (${idx + 1}/${queue.length})…`, "info", true);

      try {
        if (!pageInfo.page) {
          pageInfo.page = await (doc.loadPage ? doc.loadPage(pageInfo.pageNumber) : doc.pdfDoc.getPage(pageInfo.pageNumber));
          pageInfo.pointSize = pageInfo.page.getViewport({ scale: 1 });
        }
        const res = await convertSinglePage(pdfjs, pageInfo, opts, stageText => {
          const basePct = (idx / queue.length) * 100;
          const slicePct = (1 / queue.length) * 80;
          setProgress(basePct + slicePct * 0.5, `[${idx + 1}/${queue.length}] ${outFilename}: ${stageText}`);
        });

        const blob = new Blob([res.bytes], { type: "application/octet-stream" });
        const url = URL.createObjectURL(blob);
        state.outputUrls.push(url);
        zipEntries.push({ filename: outFilename, bytes: res.bytes });

        pageInfo.convertedLabel = res.blank ? "Blank PMD" : `${res.dpi} DPI`;
        results.push({
          ok: true,
          filename: outFilename,
          url,
          size: res.bytes.length,
          widthPt: res.width / 20,
          heightPt: res.height / 20,
          modeLabel: res.modeLabel,
          scaled: res.scaled
        });
      } catch (err) {
        results.push({
          ok: false,
          filename: outFilename,
          error: err?.message || "Conversion failed."
        });
      }

      setProgress(((idx + 1) / queue.length) * 100, `Processed ${idx + 1} of ${queue.length}`);
    }

    const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
    const okCount = results.filter(r => r.ok).length;
    const failCount = results.length - okCount;
    if (okCount > 0) {
      trackAnalyticsEvent('pmd_converted', {
        input_type: document.body.dataset.converterKind || 'pdf',
        output_type: 'pmd',
        file_count: okCount,
        failed_count: failCount,
      });
    }

    renderConversionResults(results, zipEntries, elapsed);
    if (activeDoc()) renderThumbnails(activeDoc());

    if (failCount === 0) {
      setStatus(
        `Converted ${okCount} page${okCount > 1 ? "s" : ""} to PageMaker 7 (.pmd) in ${elapsed}s.`,
        "success"
      );
    } else {
      setStatus(
        `Completed with ${okCount} succeeded and ${failCount} failed.`,
        okCount > 0 ? "info" : "error"
      );
    }
  } catch (error) {
    setStatus(error?.message || "Conversion failed.", "error");
  } finally {
    state.isConverting = false;
    dom.addMoreBtn.disabled = false;
    dom.clearBtn.disabled = false;
    updateSelectionSummary();
  }
}

export function bindBatchExport() {
  dom.convertBtn.addEventListener("click", convertSelectedPages);
}
