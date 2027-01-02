import { buildZip } from 'pmd-converter/zip';
import { setShellOpen } from '../converter/collapse-shell.js';
import { imgDom, imgState, getImageOptions } from './state.js';
import { convertImagePage } from './export-image.js';
import { renderImageThumbs, updateImageSelectionSummary } from './thumbs.js';
import { verifyOnline, offlineConversionMessage } from '../site/pwa.js';
import { trackAnalyticsEvent } from '../site/analytics.js';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

export function setImageStatus(message, type = 'info', spinning = false) {
  if (!message) {
    setShellOpen(imgDom.statusShell, false);
    imgDom.statusSpinner.hidden = true;
    imgDom.statusBanner.classList.remove('is-error', 'is-success');
    return;
  }
  setShellOpen(imgDom.statusShell, true);
  imgDom.statusBanner.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
  imgDom.statusBanner.classList.toggle('is-error', type === 'error');
  imgDom.statusBanner.classList.toggle('is-success', type === 'success');
  imgDom.statusSpinner.hidden = !spinning;
  imgDom.statusText.textContent = message;
}

export function setImageProgress(pct, label) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  setShellOpen(imgDom.progressShell, true);
  imgDom.progressFill.style.width = `${clamped}%`;
  imgDom.progressPct.textContent = `${clamped}%`;
  imgDom.progressTrack?.setAttribute('aria-valuenow', String(clamped));
  if (label) imgDom.progressLabel.textContent = label;
}

export function hideImageProgress() {
  setShellOpen(imgDom.progressShell, false);
  imgDom.progressFill.style.width = '0%';
  imgDom.progressPct.textContent = '0%';
}

export function revokeImageOutputs() {
  for (const url of imgState.outputUrls) {
    URL.revokeObjectURL(url);
  }
  imgState.outputUrls = [];
  imgState.lastZipBlob = null;
  imgState.lastZipName = '';
  imgDom.resultsList.innerHTML = '';
  setShellOpen(imgDom.resultsShell, false);
  imgDom.downloadZipBtn.hidden = true;
}

function uniqueName(rawName, used) {
  const stem = rawName.replace(/\.[^.]+$/, '') || 'image';
  let candidate = `${stem}.pmd`;
  let suffix = 2;
  while (used.has(candidate.toLowerCase())) {
    candidate = `${stem}-${suffix}.pmd`;
    suffix++;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}

function renderResults(results, zipEntries, elapsedSec) {
  setShellOpen(imgDom.resultsShell, true);
  imgDom.resultsList.innerHTML = '';
  const totalSize = results.reduce((sum, r) => sum + (r.size || 0), 0);
  const okCount = results.filter(r => r.ok).length;
  imgDom.resultsSummary.textContent = `${okCount} PMD file${okCount !== 1 ? 's' : ''} generated (${formatBytes(totalSize)} total) in ${elapsedSec}s`;

  if (zipEntries.length >= 2) {
    imgState.lastZipBlob = buildZip(zipEntries);
    imgState.lastZipName = 'images-pagemaker-pages.zip';
    imgDom.downloadZipBtn.hidden = false;
    if (imgDom.downloadZipLabel) {
      imgDom.downloadZipLabel.textContent = `Download All ${zipEntries.length} PMDs (.zip)`;
    }
  } else {
    imgDom.downloadZipBtn.hidden = true;
  }

  for (const item of results) {
    const li = document.createElement('li');
    li.className = `result-item${item.ok ? '' : ' is-error'}`;

    const info = document.createElement('div');
    info.className = 'result-info';
    const title = document.createElement('span');
    title.className = 'result-name';
    title.textContent = item.filename;
    const meta = document.createElement('span');
    meta.className = 'result-meta';
    meta.textContent = item.ok
      ? `${formatBytes(item.size)} • ${item.modeLabel} • ${item.widthPt.toFixed(1)} × ${item.heightPt.toFixed(1)} pt`
      : item.error;
    info.append(title, meta);
    li.appendChild(info);

    if (item.ok) {
      const dl = document.createElement('a');
      dl.className = 'btn-primary btn-compact';
      dl.href = item.url;
      dl.download = item.filename;
      dl.innerHTML = `<svg class="md3-icon" width="15" height="15"><use href="#md3-download"/></svg><span>Download .pmd</span>`;
      li.appendChild(dl);
    }

    imgDom.resultsList.appendChild(li);
  }
}

export async function convertSelectedImages() {
  if (!(await verifyOnline())) {
    setImageStatus(offlineConversionMessage(), 'error');
    return;
  }
  const queue = imgState.items.filter(item => item.selected);
  if (imgState.isConverting || !queue.length) return;

  imgState.isConverting = true;
  trackAnalyticsEvent('file_convert_start', {
    input_type: 'image',
    output_type: 'pmd',
    file_count: queue.length,
  });
  revokeImageOutputs();
  imgDom.convertBtn.disabled = true;
  imgDom.addMoreBtn.disabled = true;
  imgDom.clearBtn.disabled = true;
  const opts = getImageOptions();
  const results = [];
  const zipEntries = [];
  const used = new Set();
  const start = performance.now();

  try {
    setImageProgress(5, `Starting conversion of ${queue.length} image${queue.length > 1 ? 's' : ''}…`);
    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      const outFilename = uniqueName(item.name, used);
      setImageStatus(`Converting ${outFilename} (${i + 1}/${queue.length})…`, 'info', true);

      try {
        const res = await convertImagePage(item.file, opts, stage => {
          const basePct = (i / queue.length) * 100;
          setImageProgress(basePct + (100 / queue.length) * 0.5, `[${i + 1}/${queue.length}] ${outFilename}: ${stage}`);
        });
        const url = URL.createObjectURL(new Blob([res.bytes], { type: 'application/octet-stream' }));
        imgState.outputUrls.push(url);
        zipEntries.push({ filename: outFilename, bytes: res.bytes });
        item.convertedLabel = `${res.dpi} DPI`;
        results.push({
          ok: true,
          filename: outFilename,
          url,
          size: res.bytes.length,
          widthPt: res.width / 20,
          heightPt: res.height / 20,
          modeLabel: res.modeLabel,
        });
      } catch (err) {
        results.push({ ok: false, filename: outFilename, error: err?.message || 'Conversion failed.' });
      }
      setImageProgress(((i + 1) / queue.length) * 100, `Processed ${i + 1} of ${queue.length}`);
    }

    const elapsed = ((performance.now() - start) / 1000).toFixed(2);
    const okCount = results.filter(r => r.ok).length;
    const failCount = results.length - okCount;
    if (okCount > 0) {
      trackAnalyticsEvent('pmd_converted', {
        input_type: 'image',
        output_type: 'pmd',
        file_count: okCount,
        failed_count: failCount,
      });
    }
    renderResults(results, zipEntries, elapsed);
    renderImageThumbs();
    setImageStatus(
      failCount === 0
        ? `Converted ${okCount} image${okCount > 1 ? 's' : ''} to PageMaker 7 (.pmd) in ${elapsed}s.`
        : `Completed with ${okCount} succeeded and ${failCount} failed.`,
      failCount === 0 ? 'success' : okCount > 0 ? 'info' : 'error'
    );
  } finally {
    imgState.isConverting = false;
    imgDom.addMoreBtn.disabled = false;
    imgDom.clearBtn.disabled = false;
    updateImageSelectionSummary();
  }
}
