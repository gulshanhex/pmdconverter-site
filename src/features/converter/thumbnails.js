import { dom, state, twipsToMm } from './session.js';
import { showPreviewPage } from './preview.js';
import { computePageGeometry } from 'pmd-converter/geometry';
import { getPageInfo } from './page-info.js';
import { updateSelectionSummary } from './page-selection.js';

let thumbObserver = null;
const activeThumbTasks = new Set();

export function releaseThumbCanvases() {
  state.thumbRenderToken++;
  if (thumbObserver) {
    thumbObserver.disconnect();
    thumbObserver = null;
  }
  for (const task of activeThumbTasks) {
    try { task.cancel(); } catch {}
  }
  activeThumbTasks.clear();
  for (const c of dom.pageThumbs.querySelectorAll("canvas")) {
    c.width = 0;
    c.height = 0;
  }
  dom.pageThumbs.innerHTML = "";
}

export function renderThumbnails(doc) {
  releaseThumbCanvases();
  const token = state.thumbRenderToken;

  const autoScale = dom.optAutoScale.checked;
  const pending = new Map();

  for (let p = 1; p <= doc.numPages; p++) {
    const pInfo = doc.pages[p - 1];
    const card = document.createElement("div");
    card.className = `thumb-card${p === state.previewPage ? " is-previewed" : ""}`;
    card.setAttribute("role", "listitem");
    card.dataset.page = String(p);
    card.tabIndex = 0;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "thumb-check";
    checkbox.checked = doc.selected.has(p);
    checkbox.setAttribute("aria-label", `Include page ${p}`);
    checkbox.addEventListener("click", ev => ev.stopPropagation());
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) doc.selected.add(p);
      else doc.selected.delete(p);
      updateSelectionSummary();
    });

    const canvasWrap = document.createElement("div");
    canvasWrap.className = "thumb-canvas-wrap";
    const canvas = document.createElement("canvas");
    canvasWrap.appendChild(canvas);

    const meta = document.createElement("div");
    meta.className = "thumb-meta";
    const title = document.createElement("span");
    title.className = "thumb-title";
    title.textContent = `Page ${p}`;
    const dims = document.createElement("span");
    dims.className = "thumb-dims";

    if (pInfo.pointSize) {
      const geom = computePageGeometry(pInfo.pointSize, autoScale);
      dims.textContent = `${Math.round(twipsToMm(geom.width))} × ${Math.round(twipsToMm(geom.height))} mm`;
      if (pInfo.convertedLabel) {
        const badge = document.createElement("span");
        badge.className = "thumb-badge is-done";
        badge.textContent = pInfo.convertedLabel;
        meta.append(title, dims, badge);
      } else if (geom.scaled) {
        const badge = document.createElement("span");
        badge.className = "thumb-badge";
        badge.textContent = "Auto-scaled";
        meta.append(title, dims, badge);
      } else {
        meta.append(title, dims);
      }
    } else {
      dims.textContent = "Loading size…";
      meta.append(title, dims);
      if (pInfo.convertedLabel) {
        const badge = document.createElement("span");
        badge.className = "thumb-badge is-done";
        badge.textContent = pInfo.convertedLabel;
        meta.appendChild(badge);
      }
    }

    card.append(checkbox, canvasWrap, meta);
    card.addEventListener("click", () => showPreviewPage(p));
    card.addEventListener("keydown", ev => {
      if (ev.key === "Enter" || ev.key === " ") {
        if (ev.target === checkbox) return;
        ev.preventDefault();
        showPreviewPage(p);
      }
    });

    dom.pageThumbs.appendChild(card);
    pending.set(p, { pageNumber: p, canvas, dims, meta, card });
  }

  let rendering = false;
  const renderQueue = [];

  async function pumpQueue() {
    if (rendering) return;
    rendering = true;
    try {
      while (renderQueue.length && token === state.thumbRenderToken) {
        const item = renderQueue.shift();
        if (!item) continue;
        try {
          const pInfo = await getPageInfo(doc, item.pageNumber);
          if (token !== state.thumbRenderToken) return;
          const geom = computePageGeometry(pInfo.pointSize, autoScale);
          item.dims.textContent = `${Math.round(twipsToMm(geom.width))} × ${Math.round(twipsToMm(geom.height))} mm`;
          if (geom.scaled && !item.meta.querySelector(".thumb-badge")) {
            const badge = document.createElement("span");
            badge.className = "thumb-badge";
            badge.textContent = "Auto-scaled";
            item.meta.appendChild(badge);
          }
          const baseVp = pInfo.page.getViewport({ scale: 1 });
          const thumbScale = Math.min(180 / baseVp.width, 230 / baseVp.height);
          const vp = pInfo.page.getViewport({ scale: thumbScale });
          item.canvas.width = Math.max(1, Math.round(vp.width));
          item.canvas.height = Math.max(1, Math.round(vp.height));
          const ctx = item.canvas.getContext("2d", { alpha: false });
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, item.canvas.width, item.canvas.height);
          const task = pInfo.page.render({
            canvasContext: ctx,
            viewport: vp,
            background: "#fff"
          });
          activeThumbTasks.add(task);
          try {
            await task.promise;
          } catch {
            // Swallow cancellation/render interruption safely
          } finally {
            activeThumbTasks.delete(task);
          }
        } catch {
          // Ignore disposed doc during rapid switching
        }
        await new Promise(r => setTimeout(r, 0));
      }
    } finally {
      rendering = false;
    }
  }

  function enqueue(pNum) {
    const item = pending.get(pNum);
    if (!item) return;
    pending.delete(pNum);
    renderQueue.push(item);
    pumpQueue();
  }

  if ("IntersectionObserver" in window) {
    thumbObserver = new IntersectionObserver(entries => {
      if (token !== state.thumbRenderToken) return;
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const pNum = Number(entry.target.dataset.page);
          thumbObserver.unobserve(entry.target);
          enqueue(pNum);
        }
      }
    }, { root: dom.pageThumbs, rootMargin: "240px" });

    for (const item of pending.values()) {
      thumbObserver.observe(item.card);
    }
    // Always seed initial visible pages immediately in case container isn't laid out yet
    for (let p = 1; p <= Math.min(doc.numPages, 6); p++) {
      enqueue(p);
    }
  } else {
    for (let p = 1; p <= doc.numPages; p++) enqueue(p);
  }
}
