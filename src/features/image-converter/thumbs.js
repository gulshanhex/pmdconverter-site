import { twipsToMm } from 'pmd-converter/geometry';
import { TEMPLATE_CATALOG } from '../converter/template-catalog.js';
import { imgDom, imgState, getImageOptions } from './state.js';
import { resolveImageTargetGeometry } from './page-sizing.js';
import { showImagePreview } from './preview.js';

export function updateImageSelectionSummary() {
  const selectedCount = imgState.items.filter(item => item.selected).length;
  imgDom.selectionCount.textContent = `${selectedCount} of ${imgState.items.length} selected`;
  imgDom.convertBtn.disabled = imgState.isConverting || selectedCount === 0;
  if (selectedCount === 0) {
    imgDom.convertBtnLabel.textContent = 'Select at least 1 image to convert';
  } else if (selectedCount === 1) {
    imgDom.convertBtnLabel.textContent = 'Convert Selected Image to PMD';
  } else {
    imgDom.convertBtnLabel.textContent = `Convert ${selectedCount} Images to PMD`;
  }
}

export function renderImageThumbs() {
  imgDom.thumbs.innerHTML = '';
  const opts = getImageOptions();

  imgState.items.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = `thumb-card${idx === imgState.activeIndex ? ' is-previewed' : ''}`;
    card.setAttribute('role', 'listitem');
    card.dataset.index = String(idx);
    card.tabIndex = 0;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'thumb-check';
    checkbox.checked = item.selected;
    checkbox.setAttribute('aria-label', `Include ${item.name}`);
    checkbox.addEventListener('click', ev => ev.stopPropagation());
    checkbox.addEventListener('change', () => {
      item.selected = checkbox.checked;
      updateImageSelectionSummary();
    });

    const wrap = document.createElement('div');
    wrap.className = 'thumb-canvas-wrap';
    const canvas = document.createElement('canvas');
    const thumbScale = Math.min(180 / item.width, 220 / item.height, 1);
    canvas.width = Math.max(1, Math.round(item.width * thumbScale));
    canvas.height = Math.max(1, Math.round(item.height * thumbScale));
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    item.decoded.draw(ctx, 0, 0, canvas.width, canvas.height);
    wrap.appendChild(canvas);

    const meta = document.createElement('div');
    meta.className = 'thumb-meta';
    const title = document.createElement('span');
    title.className = 'thumb-title';
    title.textContent = item.name;
    title.title = item.name;

    const tpl = opts.pagePreset !== 'auto' ? TEMPLATE_CATALOG.find(t => t.slug === opts.pagePreset) : null;
    const geom = resolveImageTargetGeometry(item.width, item.height, {
      ...opts,
      presetTwips: tpl ? [tpl.w, tpl.h] : null,
    });
    const dims = document.createElement('span');
    dims.className = 'thumb-dims';
    dims.textContent = `${item.width}×${item.height} px · ${Math.round(twipsToMm(geom.width))}×${Math.round(twipsToMm(geom.height))} mm`;

    meta.append(title, dims);
    if (item.convertedLabel) {
      const badge = document.createElement('span');
      badge.className = 'thumb-badge is-done';
      badge.textContent = item.convertedLabel;
      meta.appendChild(badge);
    }

    card.append(checkbox, wrap, meta);
    card.addEventListener('click', () => showImagePreview(idx));
    card.addEventListener('keydown', ev => {
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target !== checkbox) {
        ev.preventDefault();
        showImagePreview(idx);
      }
    });

    imgDom.thumbs.appendChild(card);
  });
}
