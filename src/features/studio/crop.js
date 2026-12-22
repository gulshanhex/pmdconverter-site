import { paintPhoto } from "./renderer.js";

export const FULL_CROP = Object.freeze({ x: 0, y: 0, width: 1, height: 1 });
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// Keep the original image in its asset, and only record a rectangle in normalized coordinates.
export function cropField(rect, key, value) {
  const next = { ...rect };
  const n = Number(value);
  if (!Number.isFinite(n) || !Object.hasOwn(FULL_CROP, key)) return next;
  if (key === "x" || key === "y") {
    const extent = key === "x" ? "width" : "height";
    next[key] = clamp(n, 0, 0.99);
    next[extent] = Math.max(0.01, Math.min(next[extent], 1 - next[key]));
  } else {
    const offset = key === "width" ? "x" : "y";
    next[key] = clamp(n, 0.01, Math.max(0.01, 1 - next[offset]));
  }
  return next;
}

export function moveCrop(rect, dx, dy) {
  return { ...rect, x: clamp(rect.x + dx, 0, Math.min(0.99, 1 - rect.width)), y: clamp(rect.y + dy, 0, Math.min(0.99, 1 - rect.height)) };
}
export function resizeCrop(rect, dx, dy) {
  return cropField(cropField(rect, "width", rect.width + dx), "height", rect.height + dy);
}
// Presets crop the source, not the page frame; ratios use original image pixels.
export function cropPreset(rect, preset, imageWidth, imageHeight) {
  if (preset === "original") return {...FULL_CROP};
  const aspect = {square:1, portrait:3/4, landscape:4/3}[preset];
  if (!aspect || !(imageWidth > 0 && imageHeight > 0)) return {...rect};
  const ratio = aspect * imageHeight / imageWidth;
  const w = Math.min(1,ratio), h = Math.min(1,1/ratio);
  if (w < .01 || h < .01) return null;
  return {x:clamp(rect.x+rect.width/2-w/2,0,1-w),y:clamp(rect.y+rect.height/2-h/2,0,1-h),width:w,height:h};
}
export function sameCrop(a, b) {
  return Object.keys(FULL_CROP).every(key => Math.abs(a[key] - b[key]) < 1e-8);
}

/** Crop editing is transactional: the source preview and numbers edit a detached draft. */
export function createCropDialog({ root, onApply }) {
  const dialog = document.createElement("dialog");
  dialog.id = "studio-crop-dialog";
  dialog.className = "studio-dialog";
  dialog.setAttribute("aria-labelledby", "studio-crop-heading");
  dialog.innerHTML = `
    <style>
      #studio-crop-dialog { max-height: min(92vh, 92dvh); width: min(780px,calc(100% - 20px)); padding: clamp(12px, 3vw, 24px); }
      #studio-crop-dialog h2 { font-size:1.2rem; margin:0 0 6px; }
      #studio-crop-dialog .crop-help { font-size:.875rem; line-height:1.45; margin:6px 0 12px; }
      #studio-crop-dialog .crop-previews { display:grid; grid-template-columns: minmax(0,1.3fr) minmax(0,1fr); gap:14px; margin:12px 0; }
      #studio-crop-dialog .crop-previews section { min-width:0; padding:12px; border:1px solid var(--border); border-radius:10px; background:var(--surface); text-align:center; }
      #studio-crop-dialog .crop-previews h3 { font-size:.85rem; margin:0 0 8px; }
      #studio-crop-dialog .crop-source { position:relative; margin:auto; line-height:0; overflow:hidden; touch-action:none; user-select:none; cursor:grab; }
      #studio-crop-dialog .crop-source canvas { width:100%; display:block; height:auto; box-shadow:none; pointer-events:none; }
      #studio-crop-dialog .crop-rect { position:absolute; border:2px solid white; outline:1px solid black; box-shadow:0 0 0 1000px #0009; pointer-events:none; }
      #studio-crop-dialog .crop-handle { position:absolute; bottom:-14px; right:-14px; width:28px; height:28px; border:3px solid white; background:#174e91; border-radius:5px; pointer-events:auto; cursor:nwse-resize; }
      #studio-crop-dialog .crop-handle::after { content:""; position:absolute; inset:-6px; }
      #studio-crop-dialog .crop-output { background:repeating-conic-gradient(#dedede 0 25%,#ffffff 0 50%) 0/16px 16px; display:block; margin:auto; height:auto; max-height:190px; max-width:100%; object-fit:contain; }
      #studio-crop-dialog .crop-fields { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; }
      #studio-crop-dialog label { display:grid; gap:5px; font-size:.82rem; }
      #studio-crop-dialog input { width:100%; min-width:0; min-height:44px; border:1px solid var(--border); border-radius:6px; color:var(--ink); background:var(--surface); padding:8px; font:inherit; }
      #studio-crop-dialog .crop-presets { display:flex; flex-wrap:wrap; gap:6px; }
      #studio-crop-dialog .crop-presets button { min-height:44px; padding-inline:10px; font-size:.84rem; }
      #studio-crop-dialog .crop-presets button[aria-pressed=true] { outline:2px solid var(--accent, #ca9c25); background:var(--accent-soft); font-weight:700; }
      #studio-crop-dialog .crop-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; }
      #studio-crop-dialog .crop-actions button { min-height:44px; }
      @media(max-width:520px) {
        #studio-crop-dialog .crop-previews { grid-template-columns:1fr 1fr; gap:7px; }
        #studio-crop-dialog .crop-previews section { padding:6px; }
        #studio-crop-dialog .crop-fields { grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; }
        #studio-crop-dialog .crop-actions { position:sticky; bottom:0; padding:8px 0; background:var(--surface-elevated); z-index:2; border-top:1px solid var(--border); }
        #studio-crop-dialog .crop-actions button { flex:1; padding-inline:10px; }
      }
    </style>
    <h2 id="studio-crop-heading" tabindex="-1" autofocus>Crop photo</h2>
    <p class="crop-help">Drag inside the selection to move it, or drag its bottom-right handle to resize. The result fills your current photo frame; page preview also includes opacity, rotation and other layers. Your original photo stays unchanged.</p>
    <div class="crop-presets" role="group" aria-label="Source crop ratio">
      ${[["original","Original"],["square","Square (1:1)"],["portrait","Portrait (3:4)"],["landscape","Landscape (4:3)"],["freeform","Freeform"]].map(([value,label])=>`<button type="button" class="btn-secondary" data-crop-preset="${value}" aria-pressed="false">${label}</button>`).join("")}
    </div><p class="crop-help">Ratios crop the original photo; the existing frame may trim further to fill. Drag to reposition; resizing or typing a new size switches to Freeform.</p>
    <div class="crop-previews">
      <section aria-label="Original photo and crop selection">
        <h3>Original · crop area</h3>
        <div class="crop-source" id="studio-crop-source" aria-hidden="true">
          <canvas></canvas><div class="crop-rect"><span class="crop-handle"></span></div>
        </div>
      </section>
      <section aria-label="Visible photo preview">
        <h3>Visible in photo frame</h3><canvas class="crop-output" id="studio-crop-result" aria-label="Preview of the cropped photo"></canvas>
      </section>
    </div>
    <p class="crop-help">Adjust the crop precisely using percentages of the original photo (0–100%). Width and height are at least 1%.</p>
    <div class="crop-fields">
      <label>Left (%) <input id="studio-crop-draft-x" type="number" inputmode="decimal" min="0" max="99" step="0.1" data-crop-draft="x"></label>
      <label>Top (%) <input id="studio-crop-draft-y" type="number" inputmode="decimal" min="0" max="99" step="0.1" data-crop-draft="y"></label>
      <label>Width (%) <input id="studio-crop-draft-width" type="number" inputmode="decimal" min="1" max="100" step="0.1" data-crop-draft="width"></label>
      <label>Height (%) <input id="studio-crop-draft-height" type="number" inputmode="decimal" min="1" max="100" step="0.1" data-crop-draft="height"></label>
    </div>
    <div class="crop-actions">
      <button type="button" id="studio-crop-apply" class="btn-primary">Apply crop</button>
      <button type="button" id="studio-crop-cancel" class="btn-secondary">Cancel</button>
      <button type="button" id="studio-crop-reset" class="btn-secondary">Reset crop</button>
    </div>`;
  root.append(dialog);
  const stage = dialog.querySelector(".crop-source"), source = stage.querySelector("canvas"),
    rect = stage.querySelector(".crop-rect"), handle = rect.querySelector(".crop-handle"),
    result = dialog.querySelector(".crop-output"),
    inputs = [...dialog.querySelectorAll("[data-crop-draft]")];
  let draft, layer, image, context, drag = null, activePreset = "freeform";
  const presets = [...dialog.querySelectorAll("[data-crop-preset]")];
  for (const button of presets) button.onclick = () => {
    if (!draft || !image) return;
    const next = cropPreset(draft, button.dataset.cropPreset, image.width, image.height);
    if (!next) return;
    draft=next; activePreset=button.dataset.cropPreset; redraw();
  };
  const format = n => String(Number((n * 100).toFixed(2)));
  function redraw(skip = null) {
    if (!draft || !image) return;
    for(const b of presets) {
      b.setAttribute("aria-pressed",String(b.dataset.cropPreset===activePreset));
      b.disabled=!cropPreset(draft,b.dataset.cropPreset,image.width,image.height);
    }
    Object.assign(rect.style, { left: format(draft.x) + "%", top: format(draft.y) + "%", width: format(draft.width) + "%", height: format(draft.height) + "%" });
    // Keep the resize handle inside the image (also at 100% crop).
    handle.style.right = draft.x + draft.width > 0.94 ? "0" : "-14px";
    handle.style.bottom = draft.y + draft.height > 0.94 ? "0" : "-14px";
    for (const input of inputs) if (input !== skip) input.value = format(draft[input.dataset.cropDraft]);
    const ctx = result.getContext("2d");
    ctx.clearRect(0, 0, result.width, result.height);
    // The same cover fit used by page rendering, including when the source
    // rectangle and destination photo frame have different aspect ratios.
    ctx.save();
    ctx.scale(result.width / layer.width, result.height / layer.height);
    paintPhoto(ctx, { ...layer, crop: draft }, image);
    ctx.restore();
  }
  for (const input of inputs) {
    input.addEventListener("input", () => {
      if (!draft || !input.value || !Number.isFinite(Number(input.value))) return;
      activePreset="freeform";
      draft = cropField(draft, input.dataset.cropDraft, Number(input.value) / 100);
      redraw(input);
    });
    input.addEventListener("change", () => redraw());
    input.addEventListener("blur", () => redraw());
  }
  function relative(event) {
    const r = stage.getBoundingClientRect();
    return { x: (event.clientX-r.left)/r.width, y: (event.clientY-r.top)/r.height };
  }
  stage.addEventListener("pointerdown", event => {
    if (!draft || event.button !== 0 || drag) return;
    event.preventDefault();
    const point = relative(event);
    const resize = event.target === handle;
    if (!resize && (point.x < draft.x || point.y < draft.y || point.x > draft.x+draft.width || point.y > draft.y+draft.height)) {
      draft = moveCrop(draft, point.x - draft.x - draft.width/2, point.y - draft.y - draft.height/2);
      redraw();
    }
    drag = { id: event.pointerId, point, before: { ...draft }, resize };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const point = relative(event), dx = point.x - drag.point.x, dy = point.y - drag.point.y;
    if(drag.resize) activePreset="freeform";
    draft = drag.resize ? resizeCrop(drag.before, dx, dy) : moveCrop(drag.before, dx, dy);
    redraw();
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) stage.addEventListener(event, e => {
    if (drag?.id === e.pointerId) drag = null;
  });
  dialog.querySelector("#studio-crop-reset").onclick = () => { draft = {...FULL_CROP}; activePreset="original"; redraw(); };
  dialog.querySelector("#studio-crop-cancel").onclick = () => dialog.close();
  dialog.querySelector("#studio-crop-apply").onclick = () => {
    if (draft && context) onApply(context, { ...draft });
    dialog.close();
  };
  function close() {
    if (dialog.open) dialog.close();
    draft = layer = image = context = drag = null;
  }
  dialog.addEventListener("close", () => {
    if (!dialog.open) draft = layer = image = context = drag = null;
  });
  return {
    get open() { return dialog.open; },
    cancel: close,
    show(target, bitmap, targetContext) {
      if (dialog.open) return;
      layer = target; image = bitmap; context = targetContext; draft = { ...target.crop }; activePreset=sameCrop(draft,FULL_CROP)?"original":"freeform";
      const sourceScale = Math.min(420 / image.width, 230 / image.height);
      source.width = Math.max(1, Math.round(image.width * sourceScale));
      source.height = Math.max(1, Math.round(image.height * sourceScale));
      stage.style.width = `min(100%, ${source.width}px)`;
      source.getContext("2d").drawImage(image, 0, 0, source.width, source.height);
      // Keep the preview proportional to the frame; never stretch the actual image.
      const outputScale = Math.min(320 / layer.width, 190 / layer.height);
      result.width = Math.max(1, Math.round(layer.width * outputScale));
      result.height = Math.max(1, Math.round(layer.height * outputScale));
      redraw();
      dialog.showModal();
      dialog.querySelector("#studio-crop-heading").focus({ preventScroll: true });
    },
  };
}
