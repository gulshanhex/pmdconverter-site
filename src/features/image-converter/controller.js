import { setShellOpen } from '../converter/collapse-shell.js';
import { setupAccordion } from '../converter/faq-controls.js';
import { consumePendingImages, routeIncomingFiles } from '../site/image-handoff.js';
import { imgDom, imgState } from './state.js';
import { decodeImageSource } from './decode-image.js';
import { showImagePreview } from './preview.js';
import { renderImageThumbs, updateImageSelectionSummary } from './thumbs.js';
import { convertSelectedImages, hideImageProgress, revokeImageOutputs, setImageStatus } from './batch.js';
import { verifyOnline, offlineConversionMessage } from '../site/pwa.js';
import { bindSampleFile } from '../site/sample-file.js';

function clearLoadedImages() {
  for (const item of imgState.items) {
    try { item.decoded?.close(); } catch {}
  }
  imgState.items = [];
  imgState.activeIndex = 0;
  imgDom.thumbs.innerHTML = '';
  if (imgDom.previewCanvas) {
    imgDom.previewCanvas.width = 0;
    imgDom.previewCanvas.height = 0;
  }
}

async function loadImageFiles(fileList, { append = false, fromRedirect = false } = {}) {
  if (imgState.isConverting) return;
  if (!(await verifyOnline())) {
    setImageStatus(offlineConversionMessage(), 'error');
    return;
  }
  const images = await routeIncomingFiles('image', fileList, setImageStatus);
  if (!images.length) return;

  const decodedItems = [];
  try {
    setImageStatus(`Loading ${images.length} image${images.length > 1 ? 's' : ''}…`, 'info', true);
    for (const file of images) {
      const decoded = await decodeImageSource(file, file.type);
      decodedItems.push({
        file,
        name: file.name,
        size: file.size,
        width: decoded.width,
        height: decoded.height,
        decoded,
        selected: true,
        convertedLabel: '',
      });
    }
  } catch (err) {
    for (const d of decodedItems) {
      try { d.decoded.close(); } catch {}
    }
    setImageStatus(err?.message || 'Could not decode this image in the browser.', 'error');
    return;
  }

  revokeImageOutputs();
  hideImageProgress();

  if (append && imgState.items.length) {
    const startIdx = imgState.items.length;
    imgState.items = [...imgState.items, ...decodedItems];
    imgState.activeIndex = startIdx;
  } else {
    clearLoadedImages();
    imgState.items = decodedItems;
    imgState.activeIndex = 0;
  }

  document.body.classList.add('has-loaded-pdf');
  setShellOpen(imgDom.workbench, true);

  imgDom.dropzoneTitle.textContent = imgState.items.length === 1
    ? imgState.items[0].name
    : `${imgState.items.length} images loaded`;
  imgDom.dropzoneHint.textContent = 'Drop images here to replace, or click Add Image(s) below to append';
  imgDom.docSummary.textContent = `${imgState.items.length} image${imgState.items.length > 1 ? 's' : ''} ready for PageMaker 7 (.pmd) export`;

  renderImageThumbs();
  updateImageSelectionSummary();
  showImagePreview(imgState.activeIndex);

  setImageStatus(
    fromRedirect
      ? `Transferred ${imgState.items.length} image${imgState.items.length > 1 ? 's' : ''} from another converter. Ready to convert to .pmd.`
      : `Ready: loaded ${imgState.items.length} image${imgState.items.length > 1 ? 's' : ''}.`,
    'success'
  );
}

export async function initImageConverterPage() {
  if (!imgDom.dropzone) return;
  bindSampleFile("image",files=>loadImageFiles(files),()=>imgState.isConverting||imgState.items.length>0,setImageStatus);
  document.querySelector("[data-convert-another]")?.addEventListener("click",()=>{imgDom.clearBtn.click();imgDom.dropzone.scrollIntoView({block:"center"});});
  const presetButtons=[...document.querySelectorAll("[data-img-preset]")];
  for(const button of presetButtons)button.onclick=()=>{
    const mode=button.dataset.imgPreset;
    imgDom.placementMode.value=["uniform","full"].includes(mode)?mode:"margins";
    imgDom.dpiPreset.value=mode==="compact"?"96":"auto";
    imgDom.jpegQuality.value=mode==="compact"?"82":mode==="high"?"96":"92";
    imgDom.jpegQualityVal.textContent=imgDom.jpegQuality.value+"%";
    presetButtons.forEach(b=>{b.classList.toggle("is-active",b===button);b.setAttribute("aria-pressed",String(b===button));});
    if(imgState.items.length)showImagePreview(imgState.activeIndex);
  };
  const clearPresets=()=>presetButtons.forEach(b=>{b.classList.remove("is-active");b.setAttribute("aria-pressed","false");});
  for(const control of [imgDom.placementMode,imgDom.dpiPreset,imgDom.jpegQuality])control.addEventListener("input",clearPresets);


  let pendingAppend = false;
  const openPicker = (append = false) => {
    if (imgState.isConverting) return;
    pendingAppend = append;
    imgDom.fileInput.value = '';
    imgDom.fileInput.click();
  };

  imgDom.dropzone.addEventListener('click', () => openPicker(false));
  imgDom.dropzone.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' || ev.key === ' ') ev.preventDefault();
  });
  imgDom.dropzone.addEventListener('keyup', ev => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      openPicker(false);
    }
  });
  imgDom.fileInput.addEventListener('click', ev => ev.stopPropagation());
  imgDom.fileInput.addEventListener('change', () => {
    if (imgDom.fileInput.files?.length) {
      const append = pendingAppend;
      pendingAppend = false;
      loadImageFiles(imgDom.fileInput.files, { append });
    }
  });

  imgDom.addMoreBtn.addEventListener('click', () => openPicker(true));
  imgDom.clearBtn.addEventListener('click', () => {
    if (imgState.isConverting) return;
    clearLoadedImages();
    revokeImageOutputs();
    hideImageProgress();
    document.body.classList.remove('has-loaded-pdf');
    setShellOpen(imgDom.workbench, false);
    imgDom.dropzoneTitle.textContent = 'Drag & drop image file(s) here';
    imgDom.dropzoneHint.textContent = 'JPG, JPEG, PNG, SVG — batch ZIP supported';
    setImageStatus('');
  });

  imgDom.dropzone.addEventListener('dragover', ev => {
    ev.preventDefault();
    imgDom.dropzone.classList.add('is-dragover');
  });
  imgDom.dropzone.addEventListener('dragleave', () => imgDom.dropzone.classList.remove('is-dragover'));
  imgDom.dropzone.addEventListener('drop', ev => {
    ev.preventDefault();
    ev.stopPropagation();
    imgDom.dropzone.classList.remove('is-dragover');
    if (ev.dataTransfer?.files?.length) loadImageFiles(ev.dataTransfer.files);
  });
  window.addEventListener('dragover', ev => ev.preventDefault());
  window.addEventListener('drop', ev => {
    ev.preventDefault();
    if (ev.dataTransfer?.files?.length) loadImageFiles(ev.dataTransfer.files);
  });
  window.addEventListener('paste', ev => {
    if (ev.clipboardData?.files?.length) loadImageFiles(ev.clipboardData.files);
  });

  imgDom.selectAllBtn.addEventListener('click', () => {
    imgState.items.forEach(item => { item.selected = true; });
    renderImageThumbs();
    updateImageSelectionSummary();
  });
  imgDom.selectNoneBtn.addEventListener('click', () => {
    imgState.items.forEach(item => { item.selected = false; });
    renderImageThumbs();
    updateImageSelectionSummary();
  });

  [imgDom.pagePreset, imgDom.placementMode, imgDom.dpiPreset, imgDom.optAutoScale, imgDom.toggleGuides].forEach(el => {
    el.addEventListener('change', () => {
      renderImageThumbs();
      showImagePreview(imgState.activeIndex);
    });
  });
  imgDom.jpegQuality.addEventListener('input', () => {
    imgDom.jpegQualityVal.textContent = `${imgDom.jpegQuality.value}%`;
  });

  imgDom.prevBtn.addEventListener('click', () => showImagePreview(imgState.activeIndex - 1));
  imgDom.nextBtn.addEventListener('click', () => showImagePreview(imgState.activeIndex + 1));
  imgDom.zoomBtn.addEventListener('click', () => {
    imgState.zoomActual = !imgState.zoomActual;
    imgDom.zoomBtn.classList.toggle('is-active', imgState.zoomActual);
    imgDom.zoomLabel.textContent = imgState.zoomActual ? 'Fit' : '100%';
    showImagePreview(imgState.activeIndex);
  });

  imgDom.convertBtn.addEventListener('click', convertSelectedImages);
  imgDom.downloadZipBtn.addEventListener('click', () => {
    if (!imgState.lastZipBlob) return;
    const url = URL.createObjectURL(imgState.lastZipBlob);
    imgState.outputUrls.push(url);
    const a = document.createElement('a');
    a.href = url;
    a.download = imgState.lastZipName || 'images-pmd-pages.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  setupAccordion();

  const transferred = await consumePendingImages();
  if (transferred.length) {
    await loadImageFiles(transferred, { fromRedirect: true });
  } else if (new URLSearchParams(location.search).has('handoff')) {
    setImageStatus('The transferred files expired or browser storage is unavailable. Return to the original tool and retry the selection.', 'error');
  }
}
