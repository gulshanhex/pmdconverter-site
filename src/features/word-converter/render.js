import { renderAsync } from 'docx-preview';
import JSZip from 'jszip';
import { Unzip, UnzipInflate } from 'fflate';
import { toCanvas, getFontEmbedCSS } from 'html-to-image';
import { PDFDocument } from 'pdf-lib';

export const WORD_LIMITS = { fileBytes: 20 * 1024 * 1024, expandedBytes: 80 * 1024 * 1024, entries: 4000, pages: 100, pixels: 12_000_000 };

export function validateWordFile(file) {
  if (!file?.size) throw new Error('The Word file is empty.');
  if (file.size > WORD_LIMITS.fileBytes) throw new Error('Word files are limited to 20 MB. Split this document or save it as PDF.');
}

/** Read declared ZIP sizes before allocating decompressed XML/media. */
export function inspectDocxZip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let expanded = 0, count = 0, end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50 && i + 22 + view.getUint16(i + 20, true) === bytes.length) { end = i; break; }
  }
  if (end < 0) throw new Error('This is not a valid DOCX document. Encrypted files must be saved as an unlocked DOCX or PDF first.');
  const entries = view.getUint16(end + 10, true), start = view.getUint32(end + 16, true), length = view.getUint32(end + 12, true);
  if (entries === 0xffff || start === 0xffffffff || length === 0xffffffff) throw new Error('ZIP64 Word documents are unsupported. Save a smaller DOCX or PDF.');
  if (view.getUint16(end + 4, true) || view.getUint16(end + 6, true) || start + length > end) throw new Error('Invalid or split DOCX ZIP archive.');
  for (let i = start; i < start + length;) {
    if (i + 46 > end || view.getUint32(i, true) !== 0x02014b50) throw new Error('Invalid DOCX ZIP directory.');
    count++;
    const size = view.getUint32(i + 24, true);
    if (size === 0xffffffff) throw new Error('ZIP64 Word documents are unsupported. Save a smaller DOCX or PDF.');
    expanded += size;
    if (count > WORD_LIMITS.entries || expanded > WORD_LIMITS.expandedBytes) throw new Error('The DOCX expands beyond the 80 MB / 4,000-entry safety limit. Save a smaller document.');
    i += 46 + view.getUint16(i + 28, true) + view.getUint16(i + 30, true) + view.getUint16(i + 32, true);
    if (i > start + length) throw new Error('Invalid DOCX ZIP directory length.');
  }
  if (!count || count !== entries) throw new Error('Invalid DOCX ZIP entry count.');
  return { expanded, count };
}

async function convertLegacyDoc(bytes) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./doc-worker.js', import.meta.url), { type: 'module' });
    const finish = () => { clearTimeout(timer); worker.terminate(); };
    const timer = setTimeout(() => { finish(); reject(new Error('Legacy DOC conversion took too long. Save the document as DOCX or PDF in Word.')); }, 30_000);
    worker.onerror = () => { finish(); reject(new Error('The legacy DOC reader could not open this file. Save it as DOCX or PDF.')); };
    worker.onmessage = event => { finish(); if (event.data.error) reject(new Error(event.data.error)); else resolve(event.data); };
    worker.postMessage(bytes.buffer, [bytes.buffer]);
  });
}

async function localDocx(bytes) {
  inspectDocxZip(bytes);
  // Stream decompression in small compressed chunks. A forged ZIP size cannot
  // bypass the actual expanded-byte budget and allocate an unbounded document.
  const zip = new JSZip();
  let expanded = 0, failure = null, pending = 0;
  const unzip = new Unzip(file => {
    pending++;
    const chunks = [];
    file.ondata = (error, data, final) => {
      if (failure) return;
      if (error) { failure = error; return; }
      expanded += data.length;
      if (expanded > WORD_LIMITS.expandedBytes) { file.terminate(); failure = new Error('The DOCX expands beyond the 80 MB safety limit.'); return; }
      chunks.push(data);
      if (final) {
        const size = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
        const all = new Uint8Array(size); let offset = 0;
        for (const chunk of chunks) { all.set(chunk, offset); offset += chunk.length; }
        zip.file(file.name, all); pending--;
      }
    };
    file.start();
  });
  unzip.register(UnzipInflate);
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    unzip.push(bytes.subarray(offset, offset + 8192), offset + 8192 >= bytes.length);
    if (failure) throw failure;
    if (offset % (8192 * 32) === 0) await new Promise(resolve => setTimeout(resolve, 0));
  }
  if (pending || !zip.file('word/document.xml')) throw new Error('The DOCX is damaged or missing its main document.');
  // Remove external relationships before any document nodes reach the browser.
  // Embedded images/fonts remain local. AltChunk HTML is disabled in the renderer.
  for (const name of Object.keys(zip.files)) {
    if (!name.endsWith('.rels')) continue;
    const xml = await zip.file(name).async('string');
    const parsed = new DOMParser().parseFromString(xml, 'application/xml');
    if (parsed.querySelector('parsererror')) throw new Error('The DOCX has damaged relationship XML.');
    let changed = false;
    for (const rel of Array.from(parsed.getElementsByTagName('Relationship'))) {
      if (/external/i.test(rel.getAttribute('TargetMode') || '') || /^(?:https?:|file:|\/\/)/i.test(rel.getAttribute('Target') || '')) { rel.remove(); changed = true; }
    }
    if (changed) zip.file(name, new XMLSerializer().serializeToString(parsed));
  }
  return zip.generateAsync({ type: 'uint8array' });
}

function pageSlices(section, width, pageHeight) {
  const total = Math.max(section.scrollHeight, Math.ceil(section.getBoundingClientRect().height));
  const origin = section.getBoundingClientRect().top;
  const boundaries = [];
  // Avoid cutting through a table row or a line of text when natural overflow
  // extends beyond Word's explicit/last-rendered page breaks.
  for (const node of section.querySelectorAll('p, tr, h1, h2, h3, img')) {
    const rect = node.getBoundingClientRect();
    boundaries.push({ top: rect.top - origin, bottom: rect.bottom - origin });
  }
  const slices = [];
  let top = 0;
  while (top < total - 1) {
    let end = Math.min(top + pageHeight, total);
    if (end < total) {
      const crossing = boundaries.filter(r => r.top < end && r.bottom > end && r.top > top + pageHeight * .5);
      if (crossing.length) end = Math.min(...crossing.map(r => r.top));
    }
    if (end <= top) throw new Error('A Word page could not be paginated. Save the source as PDF.');
    slices.push({ top, height: end - top, pageHeight }); top = end;
    if (slices.length > WORD_LIMITS.pages) throw new Error('Word documents are limited to 100 rendered pages.');
  }
  return slices;
}

export async function wordToPdf(file, progress = () => {}) {
  validateWordFile(file);
  let bytes = new Uint8Array(await file.arrayBuffer());
  let lossy = false;
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf) {
    progress(`Reading legacy DOC: ${file.name}…`);
    const converted = await convertLegacyDoc(bytes); bytes = converted.bytes; lossy = converted.lossy;
  }
  bytes = await localDocx(bytes);
  const host = document.createElement('div');
  host.className = 'word-render-host'; host.setAttribute('aria-hidden', 'true');
  const styles = document.createElement('div'), body = document.createElement('div');
  host.append(styles, body); document.body.append(host);
  try {
    await document.fonts.load('16px "Noto Sans Devanagari"', 'हिन्दी');
    await renderAsync(bytes, body, styles, {
      inWrapper: false, className: 'docx', breakPages: true,
      ignoreLastRenderedPageBreak: false, useBase64URL: true,
      renderAltChunks: false, renderComments: false,
    });
    await document.fonts.ready;
    const sections = Array.from(body.querySelectorAll('section.docx'));
    if (!sections.length) throw new Error('No printable Word pages were found.');
    const pdf = await PDFDocument.create();
    pdf.setTitle(file.name); pdf.setCreator('PMD Converter · local Word renderer');
    let pageCount = 0;
    for (const section of sections) {
      // Keep the source's font choices; the bundled Hindi face fills missing glyphs.
      for (const element of section.querySelectorAll('*')) {
        const font = getComputedStyle(element).fontFamily;
        element.style.fontFamily = `${font}, "Noto Sans Devanagari", sans-serif`;
      }
      const width = Math.ceil(section.getBoundingClientRect().width);
      const declaredHeight = parseFloat(section.style.minHeight || section.style.height) || 1122.52;
      // DOCX style uses points; computed min-height converts to CSS pixels.
      const computedMin = parseFloat(getComputedStyle(section).minHeight);
      const pageHeight = Number.isFinite(computedMin) && computedMin > 100 ? computedMin : declaredHeight;
      if (!(width > 0 && width <= 3200 && pageHeight > 0 && pageHeight <= 5000)) throw new Error('Unsupported Word page dimensions. Save as a standard-size PDF.');
      const fontEmbedCSS = await getFontEmbedCSS(section, { preferredFontFormat: 'woff2' });
      for (const slice of pageSlices(section, width, pageHeight)) {
        if (++pageCount > WORD_LIMITS.pages) throw new Error('Word documents are limited to 100 rendered pages.');
        progress(`Rendering ${file.name} · page ${pageCount}…${lossy ? ' Legacy DOC formatting may differ.' : ''}`);
        const clip = document.createElement('div');
        Object.assign(clip.style, { position: 'relative', width: `${width}px`, height: `${pageHeight}px`, overflow: 'hidden', background: 'white', color: 'black' });
        const clone = section.cloneNode(true);
        Object.assign(clone.style, { position: 'absolute', top: `${-slice.top}px`, left: '0', margin: '0', boxShadow: 'none' });
        const contentClip = document.createElement('div');
        Object.assign(contentClip.style, { position: 'relative', width: '100%', height: `${slice.height}px`, overflow: 'hidden' });
        contentClip.append(clone); clip.append(contentClip); host.append(clip);
        const ratio = Math.min(1.5, Math.sqrt(WORD_LIMITS.pixels / (width * pageHeight)));
        let canvas;
        try {
          canvas = await toCanvas(clip, { width, height: pageHeight, pixelRatio: ratio, backgroundColor: '#ffffff', fontEmbedCSS, skipAutoScale: true });
          const jpeg = canvas.toDataURL('image/jpeg', .94);
          const image = await pdf.embedJpg(jpeg);
          const page = pdf.addPage([width * .75, pageHeight * .75]);
          page.drawImage(image, { x: 0, y: 0, width: width * .75, height: pageHeight * .75 });
        } finally { if (canvas) { canvas.width = 0; canvas.height = 0; } clip.remove(); }
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    }
    const data = await pdf.save();
    const output = new File([data], file.name.replace(/\.docx?$/i, '') + '.pdf', { type: 'application/pdf' });
    output.wordLossy = lossy;
    return output;
  } catch (error) {
    if (/zip|central directory|end of data|invalid signature/i.test(error?.message || '')) throw new Error('The Word file is corrupt or is not an unlocked DOC/DOCX. Save a fresh copy as DOCX or PDF.');
    throw error;
  } finally { host.remove(); }
}
