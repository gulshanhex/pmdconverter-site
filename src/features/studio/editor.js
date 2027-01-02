import { layoutBatch } from "./selection.js";
import {
  CATEGORIES,
  FONTS,
  SCHEMA,
  upgradeProject,
  createProject,
  layer,
  activePage,
  clone,
  uid,
  mm,
  validateProject,
  forkProject,
  pageSize,
  resizeProject,
  pt,
} from "./model.js";
import {
  listDrafts,
  loadDraft,
  deleteDraft,
  acquireDraftLock,
  autosaver,
  ConflictError,
} from "./storage.js";
import { createTextEditor } from "./text-editing.js";
import { createQuickActions } from "./quick-actions.js";
import { createCropDialog, cropField, sameCrop } from "./crop.js";
import { normalizeHex } from "./colors.js";
import { loadFonts, releaseFonts, validateFont } from "./fonts.js";
import { paintPage, loadImages, releaseImages, hitTest } from "./renderer.js";
import { backupBlob, importBackup, downloadBlob } from "./backup.js";
import { exportProject, studioRenderDpi, parsePageRange } from "./export.js";
import { loadCatalog, loadEdition, searchWords, publicationMatches, publicationArtwork } from "./catalog.js";
import { initSheetPicker } from "./sheet-picker.js";
import { TEMPLATE_CATALOG as presets } from "../converter/template-catalog.js";

export async function initStudio() {
  const $ = (key) => document.getElementById(`studio-${key}`);
  const studioPath = "/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/";
  let doc,
    assets = new Map(),
    images = new Map(),
    selected = null,
    saver,
    lock,
    blocked = false,
    zoom = 1,
    fitActive = true,
    history = [],
    future = [],
    gesture = null,
    focusSnapshot = null,
    paintToken = 0;
  let chosen = null;
  let multiple = new Set(), multiMode = false;
  let layerClipboard = null;
  function sizeFields(prefix, onEdit = () => {}) {
    const field = suffix => $(`${prefix}-${suffix}`);
    const factors = { mm: 72 / 25.4, in: 72, pt: 1 };
    let unit = "mm", exact = null;
    const read = () => {
      if (!field("width").value.trim() || !field("height").value.trim()) throw Error("Enter both page dimensions.");
      return exact ? pageSize(exact.width, exact.height, "pt") : pageSize(Number(field("width").value), Number(field("height").value), field("unit").value);
    };
    const format = value => String(Number(value.toFixed(unit === "mm" ? 1 : unit === "in" ? 4 : 2)));
    const display = size => {
      field("width").value = format(size.width / factors[unit]);
      field("height").value = format(size.height / factors[unit]);
    };
    const set = size => {
      exact = { ...size };
      display(size);
      const match = presets.find(p => p.w === Math.round(size.width * 20) && p.h === Math.round(size.height * 20));
      field("preset").value = match?.slug || "custom";
      field("orientation").value = size.width > size.height ? "landscape" : "portrait";
    };
    field("unit").onchange = () => {
      const next = field("unit").value;
      const previous = exact || (field("width").value && field("height").value ? {width:Number(field("width").value)*factors[unit],height:Number(field("height").value)*factors[unit]} : null);
      unit = next;
      if (previous) { exact = previous; display(previous); }
    };
    for (const key of ["width", "height"]) field(key).oninput = () => {
      exact = null;
      field("preset").value = "custom";
      field("orientation").value = Number(field("width").value) > Number(field("height").value) ? "landscape" : "portrait";
      onEdit(null);
    };
    field("preset").onchange = () => {
      const preset = presets.find(p => p.slug === field("preset").value);
      if (preset) set({ width: preset.w / 20, height: preset.h / 20 });
      onEdit(preset || null);
    };
    field("orientation").onchange = () => {
      const wide = Number(field("width").value) > Number(field("height").value);
      if (wide !== (field("orientation").value === "landscape")) {
        const value = field("width").value;
        field("width").value = field("height").value;
        field("height").value = value;
        if (exact) exact = {width:exact.height,height:exact.width};
        field("preset").value = "custom";
        onEdit(null);
      }
    };
    return { read, set };
  }
  const customPreset = size => ({ slug: "custom", name: "Custom page", w: Math.round(size.width * 20), h: Math.round(size.height * 20) });
  const newSize = sizeFields("new-size", preset => {
    chosen = preset || { slug: "custom", name: "Custom page" };
    $("selected-preset").textContent = preset ? `${preset.name} page` : "Custom page dimensions";
    $("size-note").textContent = "Your dimensions set the canvas and PMD output size.";
  });
  const editSize = sizeFields("page-size");
  const message = (text) => ($("message").textContent = text);
  const current = () => doc && activePage(doc);
  const selectedLayers = () => current()?.layers.filter(l => multiple.has(l.id)) || [];
  const selectedLayer = () => multiple.size > 1 ? null : current()?.layers.find((l) => l.id === selected);
  function selectOnly(id) { selected = id; multiple.clear(); if (id) multiple.add(id); multiMode = false; }
  function toggleSelection(id) {
    if (!id) return;
    if (multiple.has(id)) multiple.delete(id); else multiple.add(id);
    selected = multiple.size === 1 ? [...multiple][0] : null;
  }
  function pruneSelection() {
    multiple = new Set(selectedLayers().map(l=>l.id));
    selected = multiple.size === 1 ? [...multiple][0] : null;
  }
  const snapshot = () => clone(doc);
  const inlineEditor = createTextEditor({
    element: $("inline-text"),
    getLayer: (id) => current()?.layers.find((l) => l.id === id),
    getZoom: () => zoom,
    getSnapshot: snapshot,
    canEdit: () => !blocked && !selectedLayer()?.locked && !selectedLayer()?.hidden,
    onInput: (l) => {
      doc.revision++;
      saver.schedule();
      $("text").value = l.text;
      draw();
    },
    onCommit: (before) => {
      remember(before);
      saver.flush();
      updateDisabled();
    },
    onPaint: () => draw(),
  });
  const dirty = () => Boolean(doc && saver && (saver.dirty() || saver.failed));
  let unloadAttached = false;
  function warnBeforeUnload(event) {
    if (dirty()) {
      event.preventDefault();
      event.returnValue = "";
      saver?.flush();
    }
  }
  function syncUnload() {
    const needed = dirty();
    if (needed && !unloadAttached) {
      window.addEventListener("beforeunload", warnBeforeUnload);
      unloadAttached = true;
    } else if (!needed && unloadAttached) {
      window.removeEventListener("beforeunload", warnBeforeUnload);
      unloadAttached = false;
    }
  }
  const saveState = (text) => {
    $("save-state").textContent = text;
    if (text === "Saved on this device" && !blocked)
      $("save-error").hidden = true;
    syncUnload();
  };
  function showError(error) {
    $("save-error").hidden = false;
    $("save-error-text").textContent = error.message;
    if (error instanceof ConflictError) {
      blocked = true;
      updateDisabled();
    }
  }
  function remember(before) {
    history.push(before);
    if (history.length > 60) history.shift();
    future = [];
  }
  function changed(before, { immediate = false, inspector = true } = {}) {
    if (before) remember(before);
    doc.revision++;
    saver.schedule();
    if (immediate) saver.flush();
    render({ inspector });
  }
  function mutate(fn, { immediate = true } = {}) {
    if (blocked || !doc) return;
    const before = snapshot();
    fn();
    try {
      validateProject(doc, presets);
    } catch {
      doc = before;
      message(
        "That change exceeded the document limits. Your previous edit is preserved.",
      );
      render();
      return;
    }
    changed(before, { immediate });
  }
  const cropDialog = createCropDialog({
    root: $("root"),
    onApply: (target, crop) => {
      const l = selectedLayer();
      if (blocked || doc?.id !== target.projectId || current()?.id !== target.pageId ||
          l?.id !== target.layerId || l.type !== "image" || l.locked || l.hidden) {
        message("Select an unlocked, visible photo before applying a crop.");
        return;
      }
      if (!sameCrop(l.crop, crop)) {
        mutate(() => { l.crop = crop; });
        message("Crop applied. Undo restores the previous crop.");
      }
    },
  });
  async function showCrop() {
    inlineEditor.finish();
    const l = selectedLayer();
    if (blocked || l?.type !== "image" || l.locked || l.hidden || cropDialog.open) return;
    const projectId = doc.id, pageId = current().id, layerId = l.id;
    try {
      const bitmaps = await loadImages(assets);
      if (doc?.id !== projectId || current()?.id !== pageId || selected !== layerId ||
          blocked || selectedLayer()?.locked || selectedLayer()?.hidden) return;
      const bitmap = bitmaps.get(l.assetId);
      if (!bitmap) throw Error("The original photo could not be loaded.");
      cropDialog.show(l, bitmap, { projectId, pageId, layerId });
    } catch (error) { message(error.message); }
  }

  function updateDisabled() {
    for (const id of [
      "add-text",
      "image",
      "add-rect",
      "add-ellipse",
      "add-line",
      "font-file",
      "to-front",
      "to-back",
      "delete",
      "duplicate",
      "forward",
      "backward",
      "add-page",
      "remove-page",
      "duplicate-page",
      "page-setup",
    ])
      $(id).disabled = blocked;
    $("title").disabled = blocked;
    if(blocked) document.querySelectorAll("[data-batch-action],[data-batch-layout]").forEach(b=>b.disabled=true);
    const l = selectedLayer(), selectedLocked = l?.locked, selectedHidden = l?.hidden;
    const hiddenActions = ["studio-lock", "studio-hide", "studio-layer-name", "studio-to-front", "studio-to-back", "studio-delete", "studio-duplicate", "studio-forward", "studio-backward"];
    $("edit-text").disabled = blocked || selectedLocked || selectedLayer()?.hidden || selectedLayer()?.type !== "text";
    document
      .querySelectorAll(
        "#studio-inspector input,#studio-inspector select,#studio-inspector textarea,#studio-inspector button",
      )
      .forEach((el) => (el.disabled = blocked ||
        (selectedLocked && !["studio-lock", "studio-hide"].includes(el.id)) ||
        (selectedHidden && !hiddenActions.includes(el.id))));
    for (const id of ["to-front", "to-back", "delete", "duplicate", "forward", "backward"])
      $(id).disabled = blocked || !l || selectedLocked;
    if (l) {
      const index = current().layers.indexOf(l), last = current().layers.length - 1;
      if (index === last) $("forward").disabled = $("to-front").disabled = true;
      if (index === 0) $("backward").disabled = $("to-back").disabled = true;
    }
    $("duplicate-page").disabled = blocked || doc.pages.length >= 50;
    $("add-page").disabled = blocked || doc.pages.length >= 50;
    $("remove-page").disabled = blocked || doc.pages.length <= 1;
    if ($("crop-photo")) $("crop-photo").disabled = blocked || selectedLocked ||
      selectedLayer()?.hidden || selectedLayer()?.type !== "image";
    for (const id of ["page-background", "page-background-hex", "page-background-reset"])
      if ($(id)) $(id).disabled = blocked;
    if ($("page-background-reset")) $("page-background-reset").disabled = blocked ||
      !current().background || current().background.toLowerCase() === "#ffffff";
    $("undo").disabled = blocked || !history.length;
    $("redo").disabled = blocked || !future.length;
  }
  async function draw() {
    const token = ++paintToken;
    try {
      await loadFonts(doc, assets);
      images = await loadImages(assets);
      if (token !== paintToken || !doc) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1),
        w = doc.item.width * zoom,
        h = doc.item.height * zoom;
      // Zoom changes CSS geometry; cap the backing bitmap so 500% stays usable on phones.
      const pixelScale = Math.min(
        zoom * dpr,
        8192 / Math.max(doc.item.width, doc.item.height),
        Math.sqrt(12_000_000 / (doc.item.width * doc.item.height)),
      );
      const canvas = $("canvas");
      canvas.width = Math.max(1, Math.round(doc.item.width * pixelScale));
      canvas.height = Math.max(1, Math.round(doc.item.height * pixelScale));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      $("paper").style.width = `${w}px`;
      $("paper").style.height = `${h}px`;
      const viewPage = inlineEditor.activeId
        ? {
            ...current(),
            layers: current().layers.filter(
              (l) => l.id !== inlineEditor.activeId,
            ),
          }
        : current();
      paintPage(canvas.getContext("2d"), doc, viewPage, images, pixelScale);
      inlineEditor.sync();
      drawSelection();
      drawGuides();
    } catch (error) {
      message(error.message);
    }
  }
  function drawSelection() {
    const l = selectedLayer(),
      box = $("selection");
    box.hidden = !l || l.hidden;
    $("rotate-handle").hidden = !l || l.hidden || l.locked || blocked;
    box.classList.toggle("is-locked",Boolean(l?.locked));
    const overlays = $("multi-outline"); overlays.replaceChildren();
    if (multiple.size > 1) for (const item of selectedLayers().filter(l=>!l.hidden)) {
      const mark = document.createElement("div");
      Object.assign(mark.style,{left:item.x*zoom+"px",top:item.y*zoom+"px",width:item.width*zoom+"px",height:item.height*zoom+"px",transform:"rotate("+item.rotation+"deg)"});
      overlays.append(mark);
    }
    if (l) {
      box.style.left = `${l.x * zoom}px`;
      box.style.top = `${l.y * zoom}px`;
      box.style.width = `${l.width * zoom}px`;
      box.style.height = `${l.height * zoom}px`;
      box.style.transform = `rotate(${l.rotation}deg)`;
    }
  }
  function drawGuides() {
    const root = $("guide-overlay");
    root.replaceChildren();
    root.hidden = !$("guides").checked && !$("snap").checked;
    if (root.hidden) return;
    const grid = Number($("grid-step").value) * zoom;
    root.style.backgroundImage = $("snap").checked && grid >= 4
      ? "linear-gradient(to right,rgba(128,128,128,.18) 1px,transparent 1px),linear-gradient(to bottom,rgba(128,128,128,.18) 1px,transparent 1px)" : "none";
    root.style.backgroundSize = `${grid}px ${grid}px`;
    if (!$("guides").checked) return;
    function guide(x, y, w, h, label) {
      const box = document.createElement("div");
      box.className = "studio-guide";
      Object.assign(box.style, {
        left: `${x}%`,
        top: `${y}%`,
        width: `${w}%`,
        height: `${h}%`,
      });
      const s = document.createElement("span");
      s.textContent = label;
      box.append(s);
      root.append(box);
    }
    if (doc.category === "brochure") {
      for (let i = 0; i < 3; i++)
        guide((i * 100) / 3, 0, 100 / 3, 100, `Panel ${i + 1} · fold guide`);
    } else if (["newspaper", "newsletter"].includes(doc.category)) {
      guide(5, 5, 90, 15, "Headline");
      for (let i = 0; i < 3; i++)
        guide(5 + i * 30, 24, 28, 71, `Column ${i + 1}`);
      guide(65, 25, 25, 20, "Photo");
    } else
      guide(
        5,
        5,
        90,
        90,
        ["visiting-card", "id-card"].includes(doc.category)
          ? "Safe area"
          : "Layout guide",
      );
  }
  function inspector() {
    const l = selectedLayer();
    $("inspector").hidden = !l;
    $("no-selection").hidden = !!l || multiple.size > 1;
    const multi = selectedLayers(), batch = multi.length > 1;
    $("batch").hidden = !batch;
    $("multi-toggle").setAttribute("aria-pressed",String(multiMode));
    $("multi-toggle").textContent = multiMode ? "Done selecting" : "Select multiple";
    $("multi-help").hidden = !multiMode;
    if (batch) {
      const editable = multi.every(l=>!l.locked && !l.hidden);
      $("batch-count").textContent = multi.length + " objects selected";
      $("batch-hint").textContent = editable ? "Align and arrange independent objects together. Drag a selected object on the canvas after finishing selection. Selection is not saved as a group." : "Unlock or show all selected layers before moving or duplicating them.";
      for (const b of document.querySelectorAll("[data-batch-layout]")) {
        const samples = clone(multi);
        b.disabled = blocked || !editable || !layoutBatch(samples,b.dataset.batchLayout);
      }
      for (const b of document.querySelectorAll("[data-batch-action]")) {
        const action=b.dataset.batchAction;
        const all=current().layers, indexes=multi.map(l=>all.indexOf(l));
        const noOrderChange=action==="front" ? indexes.every((v,i)=>v===all.length-multi.length+i) :
          action==="back" ? indexes.every((v,i)=>v===i) : false;
        b.disabled=blocked || (["unlock","show","lock","hide"].includes(action) ?
          !multi.some(l=>action==="unlock"?l.locked:action==="show"?l.hidden:action==="lock"?!l.locked:!l.hidden)
          : !editable || noOrderChange || (action==="duplicate" && all.length+multi.length>500));
      }
    }
    if (!l) return;
    if ($("selection-state")) {
      const state = l.locked ? "This layer is locked. Unlock to edit its artwork." :
        l.hidden ? "This layer is hidden. Show it to edit its artwork." : "";
      $("selection-state").textContent = state;
      $("selection-state").hidden = !state;
    }
    $("lock").setAttribute("aria-pressed", String(Boolean(l.locked)));
    $("lock").textContent = l.locked ? "Unlock layer" : "Lock layer";
    $("hide").setAttribute("aria-pressed", String(Boolean(l.hidden)));
    $("hide").textContent = l.hidden ? "Show layer" : "Hide layer";
    $("layer-name").value = l.name;
    $("layer-opacity").value = String(Math.round(l.opacity * 100));
    $("opacity-value").textContent = `${Math.round(l.opacity * 100)}%`;
    for (const input of document.querySelectorAll("[data-prop]"))
      input.value = String(
        input.dataset.prop === "opacity"
          ? Math.round(l.opacity * 100)
          : +l[input.dataset.prop].toFixed(2),
      );
    $("text-properties").hidden = l.type !== "text";
    $("shape-properties").hidden = l.type !== "shape";
    $("image-properties").hidden = l.type !== "image";
    $("fill-label").hidden = l.type === "image" || l.shape === "line" || l.fillEnabled === false;
    $("transparent").closest("label").hidden = l.shape === "line";
    if ($("fill-caption")) $("fill-caption").textContent = l.type === "text" ? "Text color" : "Fill color";
    if (l.fill) {
      $("fill").value = l.fill;
      if ($("fill-hex")) $("fill-hex").value = l.fill.toUpperCase();
    }
    if (l.type === "text") {
      $("text").value = l.text;
      $("font").replaceChildren();
      for (const name of [
        ...FONTS,
        ...Object.values(doc.assets)
          .filter((a) => a.kind === "font")
          .map((a) => a.family),
      ]) {
        const option = document.createElement("option");
        option.value = name;
        option.textContent =
          Object.values(doc.assets).find((a) => a.family === name)?.name ||
          name;
        $("font").append(option);
      }
      $("font").value = l.fontFamily;
      $("line-height").value = l.lineHeight;
      $("font-size").value = l.fontSize;
      $("text-align").value = l.align;
      $("bold").setAttribute("aria-pressed", String(l.bold));
      $("italic").setAttribute("aria-pressed", String(l.italic));
    }
    if (l.type === "shape") {
      $("stroke").value = l.stroke;
      if ($("stroke-hex")) $("stroke-hex").value = l.stroke.toUpperCase();
      $("stroke-width").value = l.strokeWidth;
      $("transparent").checked = l.fillEnabled === false;
      $("stroke-dash").value = l.strokeDash || "solid";
    }
    if (l.type === "image")
      for (const input of document.querySelectorAll("[data-crop]"))
        input.value = String(Number((l.crop[input.dataset.crop] * 100).toFixed(2)));
  }
  // Separate, keyboard-accessible toggle buttons avoid selecting or moving a layer
  // just to protect it or temporarily hide it.
  function layerToggle(l, key) {
    const isLock = key === "locked", active = Boolean(l[key]);
    const verb = isLock ? (active ? "Unlock" : "Lock") : (active ? "Show" : "Hide");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "studio-layer-toggle";
    b.dataset.layerId = l.id;
    b.dataset.layerAction = key;
    b.disabled = blocked;
    b.setAttribute("aria-label", verb + " layer: " + l.name);
    b.setAttribute("aria-pressed", String(active));
    b.title = verb + " layer";
    // Constant SVG paths only; user-supplied layer names are never interpreted as markup.
    const paths = isLock
      ? (active ? '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>' : '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.8-1M12 14v3"/>')
      : (active ? '<path d="m3 3 18 18M10.7 10.7a2 2 0 0 0 2.6 2.6M9 5.5A11 11 0 0 1 22 12a11 11 0 0 1-3.1 3.8M6.1 6.1A12 12 0 0 0 2 12c2.7 4.4 6 6.5 10 6.5a10 10 0 0 0 4-0.8"/>' : '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>');
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
    b.onclick = () => {
      inlineEditor.finish();
      const target = current()?.layers.find(item => item.id === l.id);
      if (target && !blocked) mutate(() => { target[key] = !target[key]; });
    };
    return b;
  }
  function renderLayers() {
    const query=$("layer-search").value.trim().toLocaleLowerCase();
    const all=[...current().layers].reverse();
    const visible=all.filter(l=>l.name.toLocaleLowerCase().includes(query));
    $("layer-count").textContent=multiple.size+" selected · "+visible.length+" of "+all.length+" layers";
    const focused=document.activeElement?.dataset?.layerId;
    const focusedAction=document.activeElement?.dataset?.layerAction;
    $("layers").replaceChildren();
    for (const l of visible) {
      const b=document.createElement("button");
      b.className="studio-layer-button"; b.dataset.layerId=l.id;
      b.oncontextmenu=event=>showQuickActions(event,{layerId:l.id});
      b.type="button";
      b.textContent=`${l.type === "text" ? "T" : l.type === "image" ? "▧" : "□"}  ${l.name}`;
      b.title=l.name;
      b.setAttribute("aria-pressed",String(multiple.has(l.id)));
      b.onclick=event=>{
        inlineEditor.finish();
        if(multiMode||event.shiftKey||event.ctrlKey||event.metaKey) toggleSelection(l.id); else selectOnly(l.id);
        render();
      };
      const row = document.createElement("div");
      row.className = "studio-layer-row";
      const lockButton = layerToggle(l, "locked"), showButton = layerToggle(l, "hidden");
      row.append(b, lockButton, showButton);
      $("layers").append(row);
      if(focused===l.id) (focusedAction==="locked"?lockButton:focusedAction==="hidden"?showButton:b).focus({preventScroll:true});
    }
    if (!visible.length && query) {
      const p=document.createElement("p");p.className="studio-small";p.textContent="No matching layers."; $("layers").append(p);
    }
  }
  $("layer-search").oninput=()=>{if(doc)renderLayers();};
  function render({ inspector: sync = true } = {}) {
    if (!doc) return;
    pruneSelection();
    $("home").hidden = true;
    $("editor").hidden = false;
    if (document.activeElement !== $("title")) $("title").value = doc.title;
    const preset = presets.find((p) => p.slug === doc.templateId);
    $("dimension-bar").textContent =
      `Page: ${mm(doc.item.width).toFixed(2)} × ${mm(doc.item.height).toFixed(2)} mm · ${preset?.name || "Custom size"}${doc.item.width !== doc.sheet.width || doc.item.height !== doc.sheet.height ? " reference sheet" : ""}`;
    $("page-label").textContent =
      `${current().name} · ${doc.pages.length} page${doc.pages.length > 1 ? "s" : ""} · revision ${doc.revision}`;
    $("pages").replaceChildren();
    for (const page of doc.pages) {
      const b = document.createElement("button");
      b.className = "studio-page-button";
      b.oncontextmenu = event => showQuickActions(event, { pageId: page.id });
      b.textContent = page.name;
      b.setAttribute("aria-pressed", String(page.id === doc.activePageId));
      b.onclick = () =>
        mutate(() => {
          doc.activePageId = page.id;
          $("layer-search").value=""; selectOnly(null);
        });
      $("pages").append(b);
    }
    $("remove-page").disabled = doc.pages.length <= 1 || blocked;
    renderLayers();
    if (sync) {
      inspector();
      if ($("page-background")) $("page-background").value = current().background || "#ffffff";
      if ($("page-background-hex")) $("page-background-hex").value = (current().background || "#ffffff").toUpperCase();
    }
    updateDisabled();
    draw();
  }
  async function openProject(project, projectAssets, existing = false, navigate = true) {
    cropDialog.cancel();
    inlineEditor.finish();
    const storedRevision = project.revision,
      migrated = project.schemaVersion !== SCHEMA;
    project = upgradeProject(project);
    if (existing && migrated) project.revision++;
    if (saver) {
      await saver.flush();
      if (dirty()) throw Error("Save this draft or download a backup before opening another project.");
      saver.dispose();
    }
    lock?.release();
    releaseImages();
    releaseFonts();
    assets = projectAssets;
    $("layer-search").value="";
    doc = project;
    selectOnly(null);
    history = [];
    future = [];
    blocked = false;
    validateProject(doc, presets);
    lock = await acquireDraftLock(doc.id);
    blocked = !lock.available;
    saver = autosaver({
      getProject: () => doc,
      getAssets: () => assets,
      onStatus: saveState,
      onError: showError,
      initialRevision: existing ? storedRevision : -1,
    });
    $("save-error").hidden = true;
    if (blocked) showError(new ConflictError());
    else if (existing && !migrated) saveState("Saved on this device");
    else saver.schedule();
    const projectUrl = studioPath + "?project=" + encodeURIComponent(doc.id);
    if (navigate) {
      window.history.pushState({ studioProject: true }, "", projectUrl);
    }
    zoom = Math.min(
      1,
      Math.max(
        0.5,
        ($("stage").clientWidth || window.innerWidth - 70) / doc.item.width,
      ),
    );
    zoom = [0.5, 0.75, 1, 1.5, 2].reduce(
      (a, b) => (Math.abs(b - zoom) < Math.abs(a - zoom) ? b : a),
      0.5,
    );
    $("zoom").value = String(zoom);
    fitActive = true;
    $("editor").dataset.mobilePanel = "canvas";
    document.querySelectorAll("[data-studio-panel]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.studioPanel === "canvas")));
    render();
    await new Promise(requestAnimationFrame);
    $("fit").click();
    if (navigate) $("editor").scrollIntoView({ block: "start" });
  }
  function selectPreset(slug) {
    chosen = slug === "custom" ? customPreset({ width: pt(210), height: pt(297) }) : presets.find((p) => p.slug === slug);
    if (!chosen) throw Error("Unknown blank sheet preset.");
    $("sheet-picker").open = false;
    $("presets").hidden = true;
    $("create").hidden = false;
    newSize.set({ width: chosen.w / 20, height: chosen.h / 20 });
    $("create-error").textContent = "";
    $("selected-preset").textContent =
      `Selected sheet: ${chosen.name} · ${mm(chosen.w / 20).toFixed(1)} × ${mm(chosen.h / 20).toFixed(1)} mm`;
    $("category").dispatchEvent(new Event("change"));
    $("create").scrollIntoView({ block: "nearest" });
  }
  async function home(navigate = true) {
    cropDialog.cancel();
    inlineEditor.finish();
    if (dirty()) {
      await saver.flush();
      if (dirty()) {
        message(
          "Save failed. Retry or download a project backup before leaving this draft.",
        );
        return false;
      }
    }
    saver?.dispose();
    saver = null;
    lock?.release();
    lock = null;
    doc = null;
    syncUnload();
    selectOnly(null);
    releaseImages();
    releaseFonts();
    $("editor").hidden = true;
    $("home").hidden = false;
    $("create").hidden = true;
    $("presets").hidden = false;
    if (navigate) window.history.replaceState({}, "", studioPath);
    await renderDrafts();
  }
  async function renderDrafts() {
    const root = $("drafts");
    root.replaceChildren();
    try {
      const drafts = await listDrafts();
      if (!drafts.length) {
        const p = document.createElement("p");
        p.textContent =
          "No drafts yet. Choose a sheet above to start your first design.";
        root.append(p);
      }
      for (const draft of drafts) {
        const card = document.createElement("div");
        card.className = "studio-draft-card";
        const content = document.createElement("div"),
          a = document.createElement("a"),
          p = document.createElement("p");
        a.href = `/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?project=${encodeURIComponent(draft.id)}`;
        a.textContent = draft.title;
        p.textContent = `${new Date(draft.lastSaved).toLocaleString()} · ${draft.pages.length} page${draft.pages.length > 1 ? "s" : ""}`;
        a.onclick = async (e) => {
          e.preventDefault();
          try {
            const data = await loadDraft(draft.id);
            await openProject(data.doc, data.assets, true);
          } catch (err) {
            message(err.message);
          }
        };
        content.append(a, p);
        const remove = document.createElement("button");
        remove.textContent = "Delete draft";
        remove.setAttribute("aria-label", `Delete draft ${draft.title}`);
        remove.onclick = async () => {
          if (
            confirm(
              `Delete “${draft.title}” from this device? Download a backup first if you need it.`,
            )
          ) {
            await deleteDraft(draft.id);
            await renderDrafts();
          }
        };
        card.append(content, remove);
        root.append(card);
      }
    } catch (error) {
      message(
        `Device storage is unavailable: ${error.message}. You can still start a design and download a backup.`,
      );
    }
  }
  initSheetPicker();
  document
    .querySelectorAll("[data-studio-preset]")
    .forEach((b) => (b.onclick = () => selectPreset(b.dataset.studioPreset)));
  $("change-size").onclick = () => {
    $("presets").hidden = false;
    $("create").hidden = true;
  };
  $("category").onchange = () => {
    const card = $("category").value === "visiting-card",
      id = $("category").value === "id-card";
    $("sided-label").hidden = !card;
    if (chosen && chosen.slug !== "custom") newSize.set(card ? { width: pt(85), height: pt(55) } : id ? { width: pt(85.6), height: pt(54) } : { width: chosen.w / 20, height: chosen.h / 20 });
    $("size-note").textContent = chosen?.slug === "custom" ? "Custom dimensions apply to every page and side." : card
      ? "Finished card: 85 × 55 mm. Each side exports at this size; the selected sheet is a reference."
      : id
        ? "Finished ID: 85.6 × 54 mm. The selected sheet is a reference."
        : chosen
          ? `PMD output uses the full ${chosen.name} sheet.`
          : "";
  };
  $("create").onsubmit = async (event) => {
    event.preventDefault();
    if (!chosen) return;
    try {
      const size = newSize.read();
      await openProject(
      createProject(chosen.slug === "custom" ? customPreset(size) : chosen, $("category").value, {
        doubleSided: $("double").checked,
        title: $("new-title").value.trim() || undefined,
        itemSize: size,
      }),
      new Map(),
    );
    } catch (error) { $("create-error").textContent = error.message; }
  };
  $("custom-size").onclick = () => selectPreset("custom");
  $("page-setup").onclick = () => {
    inlineEditor.finish();
    editSize.set(doc.item);
    $("scale-artwork").checked = false;
    $("page-setup-error").textContent = "";
    $("page-setup-dialog").showModal();
  };
  $("page-setup-cancel").onclick = () => $("page-setup-dialog").close();
  $("page-setup-form").onsubmit = event => {
    event.preventDefault();
    if (blocked) return;
    try {
      const next = clone(doc);
      resizeProject(next, editSize.read(), presets, { scaleArtwork: $("scale-artwork").checked });
      validateProject(next, presets);
      mutate(() => { doc = next; });
      $("page-setup-dialog").close();
      $("fit").click();
      message("Page size updated. Review the preview before exporting.");
    } catch (error) { $("page-setup-error").textContent = error.message; }
  };
  $("home-btn").onclick = home;
  async function backup() {
    if (!doc) return;
    try {
      downloadBlob(
        await backupBlob(doc, assets),
        `${doc.title.replace(/[^a-z0-9_-]/gi, "-") || "design"}.pmd-studio.json`,
      );
      message(
        "Editable project backup downloaded. It includes your imported images.",
      );
    } catch (error) {
      message(error.message);
    }
  }
  $("backup").onclick = backup;
  $("preview-backup").onclick = backup;
  $("continue-editing").onclick = () => $("preview-dialog").close();
  $("export-new-layout").onclick = async () => { $("preview-dialog").close(); await home(); };
  $("error-backup").onclick = backup;
  $("retry").onclick = async () => {
    if (blocked) return;
    await saver.flush();
    if (!saver.failed) $("save-error").hidden = true;
  };
  $("copy").onclick = async () => {
    const copy = forkProject(doc);
    await openProject(copy, new Map(assets));
    message("A separate copy is open. The previous draft is preserved.");
  };
  async function restoreBackup(event) {
    const input = event.currentTarget;
    try {
      const file = input.files[0];
      if (!file) return;
      const data = await importBackup(file, presets);
      await openProject(data.doc, data.assets);
      message(
        "Backup imported as a new draft. Your other drafts are preserved.",
      );
    } catch (error) {
      message(error.message);
    } finally {
      input.value = "";
    }
  }
  $("import").onchange = restoreBackup;
  $("editor-import").onchange = restoreBackup;
  $("add-text").onclick = () => {
    mutate(() => {
      const l = layer("text", doc.item);
      current().layers.push(l);
      selectOnly(l.id);
    });
    showCanvasForText();
    inlineEditor.begin(selected, { selectAll: true });
  };
  $("edit-text").onclick = () => {
    showCanvasForText();
    inlineEditor.begin(selected);
  };
  $("add-line").onclick = () =>
    mutate(() => {
      const l = layer("shape", doc.item);
      l.shape = "line";
      l.name = "Line";
      l.width = Math.min(150, doc.item.width - 24);
      l.height = 6;
      l.strokeWidth = 2;
      l.fillEnabled = false;
      const offset = current().layers.length % 6 * 8;
      l.x = Math.min(l.x + offset, Math.max(0, doc.item.width - l.width));
      l.y = Math.min(l.y + offset, Math.max(0, doc.item.height - l.height));
      current().layers.push(l);
      selectOnly(l.id);
    });
  for (const [id, shape] of [
    ["add-rect", "rect"],
    ["add-ellipse", "ellipse"],
  ])
    $(id).onclick = () =>
      mutate(() => {
        const l = layer("shape", doc.item);
        l.shape = shape;
        l.name = shape === "rect" ? "Rectangle" : "Ellipse";
        const offset = current().layers.length % 6 * 8;
        l.x = Math.min(l.x + offset, Math.max(0, doc.item.width - l.width));
        l.y = Math.min(l.y + offset, Math.max(0, doc.item.height - l.height));
        current().layers.push(l);
        selectOnly(l.id);
      });
  $("font-file").onchange = async () => {
    try {
      if (blocked) return;
      const target = selectedLayer();
      const file = $("font-file").files[0];
      if (!file) return;
      if (!/\.(ttf|otf)$/i.test(file.name))
        throw Error("Choose a TTF or OTF font.");
      if (
        Object.keys(doc.assets).length >= 100 ||
        [...assets.values()].reduce((n, b) => n + b.size, 0) + file.size >
          50 * 1024 * 1024
      )
        throw Error("This project has reached its asset limit.");
      const key = uid(),
        family = `PMDStudio-${key}`,
        type = /\.otf$/i.test(file.name) ? "font/otf" : "font/ttf",
        blob = new Blob([await file.arrayBuffer()], { type });
      await validateFont(family, blob);
      if (!target || target !== selectedLayer()) return;
      mutate(() => {
        doc.assets[key] = {
          name: file.name.slice(0, 250),
          type,
          kind: "font",
          family,
        };
        assets.set(key, blob);
        const l = selectedLayer();
        if (l?.type === "text") l.fontFamily = family;
      });
      message(`Font imported on this device: ${file.name}`);
    } catch (error) {
      message(error.message);
    } finally {
      $("font-file").value = "";
    }
  };
  $("transparent").onchange = () =>
    mutate(() => {
      const l = selectedLayer();
      if (l?.type !== "shape") return;
      l.fillEnabled = !$("transparent").checked;
      if (!l.fillEnabled && !l.strokeWidth) l.strokeWidth = 1;
    });
  for (const [id, toFront] of [
    ["to-front", true],
    ["to-back", false],
  ])
    $(id).onclick = () =>
      mutate(() => {
        const a = current().layers,
          i = a.findIndex((l) => l.id === selected);
        if (i < 0) return;
        const [l] = a.splice(i, 1);
        toFront ? a.push(l) : a.unshift(l);
      });
  $("image").onchange = async () => {
    try {
      if (blocked) return;
      const page = current();
      const file = $("image").files[0];
      if (!file) return;
      if (
        Object.keys(doc.assets).length >= 100 ||
        [...assets.values()].reduce((n, b) => n + b.size, 0) + file.size >
          50 * 1024 * 1024
      )
        throw Error(
          "This project has reached its asset storage limit (100 assets / 50 MB). Start another project or remove unused originals from a backup.",
        );
      if (
        ![
          "image/png",
          "image/jpeg",
          "image/svg+xml",
        ].includes(file.type) ||
        file.size > 25 * 1024 * 1024
      )
        throw Error("Choose a JPG, JPEG, PNG or SVG image under 25 MB.");
      const bitmap = await createImageBitmap(file);
      if (bitmap.width * bitmap.height > 40_000_000) {
        bitmap.close();
        throw Error("Choose an image under 40 megapixels.");
      }
      const ratio = bitmap.width / bitmap.height;
      bitmap.close();
      // Keep an owned in-memory Blob: WebKit can reject file-backed File data
      // when an IndexedDB transaction prepares the imported asset for storage.
      const original = new Blob([await file.arrayBuffer()], { type: file.type });
      if (page !== current()) return;
      mutate(() => {
        const key = uid();
        doc.assets[key] = {
          name: file.name.slice(0, 250),
          type: file.type,
          kind: "image",
        };
        assets.set(key, original);
        const l = layer("image", doc.item);
        l.width = Math.min(doc.item.width - 24, 150);
        l.height = Math.min(doc.item.height - 24, l.width / ratio);
        l.assetId = key;
        l.name = file.name.slice(0, 100);
        current().layers.push(l);
        selectOnly(l.id);
      });
    } catch (error) {
      message(error.message);
    } finally {
      $("image").value = "";
    }
  };
  $("add-page").onclick = () =>
    mutate(() => {
      if (doc.pages.length >= 50) return;
      const p = { id: uid(), name: `Page ${doc.pages.length + 1}`, layers: [] };
      doc.pages.push(p);
      doc.activePageId = p.id;
      $("layer-search").value=""; selectOnly(null);
    });
  $("duplicate-page").onclick = () =>
    mutate(() => {
      if (doc.pages.length >= 50) return;
      inlineEditor.finish();
      const page = clone(current());
      page.id = uid();
      page.name = `${page.name} copy`.slice(0, 100);
      page.layers.forEach((l) => (l.id = uid()));
      doc.pages.splice(doc.pages.indexOf(current()) + 1, 0, page);
      doc.activePageId = page.id;
      $("layer-search").value=""; selectOnly(null);
    });
  for (const [control, key] of [["lock", "locked"], ["hide", "hidden"]])
    $(control).onclick = () => {
      inlineEditor.finish();
      mutate(() => {
        const l = selectedLayer();
        if (l) l[key] = !l[key];
      });
    };
  $("remove-page").onclick = () => {
    if (
      doc.pages.length > 1 &&
      confirm(`Delete ${current().name} and its layers?`)
    )
      mutate(() => {
        doc.pages = doc.pages.filter((p) => p.id !== doc.activePageId);
        doc.activePageId = doc.pages[0].id;
        $("layer-search").value=""; selectOnly(null);
      });
  };
  $("multi-toggle").onclick = () => {
    inlineEditor.finish();
    if (multiMode) multiMode = false; else multiMode = true;
    render();
  };
  $("batch-clear").onclick = () => { selectOnly(null); render(); };
  for (const b of document.querySelectorAll("[data-batch-layout]"))
    b.onclick = () => { if (!b.disabled && !blocked) mutate(()=>layoutBatch(selectedLayers(), b.dataset.batchLayout)); };
  for (const b of document.querySelectorAll("[data-batch-action]")) b.onclick = () => {
    if (b.disabled || blocked) return;
    const action=b.dataset.batchAction;
    if(action==="delete" && !confirm("Delete all selected objects? Undo can restore them.")) return;
    mutate(()=>{
      const page=current(), items=selectedLayers(), rest=page.layers.filter(l=>!multiple.has(l.id));
      if(action==="delete") { page.layers=rest; selectOnly(null); }
      else if(action==="front") page.layers=[...rest,...items];
      else if(action==="back") page.layers=[...items,...rest];
      else if(action==="duplicate") {
        const copies=items.map(l=>({...clone(l),id:uid(),x:l.x+8,y:l.y+8}));
        page.layers.push(...copies); multiple=new Set(copies.map(l=>l.id)); selected=null;
      } else for (const l of items) {
        if(action==="lock" || action==="unlock") l.locked=action==="lock";
        if(action==="hide" || action==="show") l.hidden=action==="hide";
      }
    });
  };
  $("delete").onclick = () =>
    mutate(() => {
      current().layers = current().layers.filter((l) => l.id !== selected);
      selectOnly(null);
    });
  $("duplicate").onclick = () =>
    mutate(() => {
      const l = selectedLayer();
      if (!l) return;
      const copy = clone(l);
      copy.id = uid();
      copy.x += 8;
      copy.y += 8;
      current().layers.push(copy);
      selectOnly(copy.id);
    });
  for (const [id, delta] of [
    ["forward", 1],
    ["backward", -1],
  ])
    $(id).onclick = () =>
      mutate(() => {
        const a = current().layers,
          i = a.findIndex((l) => l.id === selected),
          j = i + delta;
        if (i >= 0 && j >= 0 && j < a.length) [a[i], a[j]] = [a[j], a[i]];
      });
  function restore(value) {
    const revision = doc.revision;
    doc = value;
    doc.revision = revision + 1;
    pruneSelection();
    if (!multiple.size) multiMode=false;
    saver.schedule();
    saver.flush();
    render();
  }
  $("undo").onclick = () => {
    if (history.length && !blocked) {
      future.push(snapshot());
      restore(history.pop());
    }
  };
  $("redo").onclick = () => {
    if (future.length && !blocked) {
      history.push(snapshot());
      restore(future.pop());
    }
  };
  function bindInput(id, apply) {
    const input = $(id);
    input.addEventListener("focus", () => {
      focusSnapshot = doc ? snapshot() : null;
    });
    input.addEventListener("input", () => {
      const l = selectedLayer();
      if (blocked || !doc || (id !== "title" && l?.locked) ||
          (!["title", "layer-name"].includes(id) && l?.hidden)) return;
      try {
        apply(input);
        changed(null, { inspector: false });
      } catch {}
    });
    input.addEventListener("change", () => {
      if (focusSnapshot) {
        remember(focusSnapshot);
        focusSnapshot = null;
      }
      saver?.flush();
      if (doc) {
        updateDisabled();
        draw();
      }
    });
    input.addEventListener("blur", () => saver?.flush());
  }
  bindInput("title", (input) => (doc.title = input.value.slice(0, 200)));
  bindInput("layer-name", (input) => {
    const l = selectedLayer();
    if (l) l.name = input.value.slice(0, 100);
  });
  for (const input of document.querySelectorAll("[data-prop]"))
    bindInput(input.id.slice(7), (el) => {
      const l = selectedLayer();
      if (!l) return;
      const k = el.dataset.prop,
        n = Number(el.value);
      if (!Number.isFinite(n) || el.value === "") return;
      if (k === "opacity") {
        l[k] = Math.max(0, Math.min(100, n)) / 100;
        $("layer-opacity").value = String(Math.round(l[k] * 100));
        $("opacity-value").textContent = `${Math.round(l[k] * 100)}%`;
      } else if (k === "rotation") l[k] = Math.max(-360, Math.min(360, n));
      else if (k === "width" || k === "height")
        l[k] = Math.max(0.1, Math.min(10000, n));
      else l[k] = Math.max(-10000, Math.min(10000, n));
      drawSelection();
    });
  for (const [id, key] of [
    ["text", "text"],
    ["font", "fontFamily"],
    ["text-align", "align"],
    ["stroke-dash", "strokeDash"],
  ])
    bindInput(id, (input) => {
      const l = selectedLayer();
      if (l) l[key] = input.value;
    });
  bindInput("font-size", (input) => {
    const l = selectedLayer();
    if (l) l.fontSize = Math.max(1, Math.min(500, Number(input.value) || 1));
  });
  bindInput("stroke-width", (input) => {
    const l = selectedLayer();
    if (l) {
      l.strokeWidth = Math.max(0, Math.min(30, Number(input.value) || 0));
      if (l.shape === "line") l.height = Math.max(l.height, l.strokeWidth + 2);
    }
  });
  bindInput("line-height", (input) => {
    const l = selectedLayer();
    if (l?.type === "text")
      l.lineHeight = Math.max(1, Math.min(3, Number(input.value) || 1));
  });
  bindInput("layer-opacity", (input) => {
    const l = selectedLayer();
    if (!l) return;
    l.opacity = Number(input.value) / 100;
    $("prop-opacity").value = input.value;
    $("opacity-value").textContent = `${input.value}%`;
  });
  for (const input of document.querySelectorAll("[data-crop]"))
    bindInput(input.id.slice(7), (el) => {
      const l = selectedLayer();
      if (l?.type !== "image" || !el.value.trim()) return;
      l.crop = cropField(l.crop, el.dataset.crop, Number(el.value) / 100);
      for (const other of document.querySelectorAll("[data-crop]"))
        if (other !== el) other.value = String(Number((l.crop[other.dataset.crop] * 100).toFixed(2)));
    });
  for (const input of document.querySelectorAll("[data-crop]"))
    input.addEventListener("change", () => {
      const l = selectedLayer();
      if (l?.type === "image") input.value = String(Number((l.crop[input.dataset.crop] * 100).toFixed(2)));
    });

  if ($("crop-photo")) $("crop-photo").onclick = showCrop;

  // Native color input previews continuously but contributes one undo entry per
  // picker change. The paired HEX field commits a validated color atomically.
  function bindColor(pickerId, hexId, getTarget, getColor, setColor) {
    const picker = $(pickerId), hex = $(hexId);
    if (!picker) return;
    let before = null, targetAtStart = null;
    const canEdit = target => Boolean(doc && target && !target.locked && !target.hidden && !blocked);
    const syncColor = target => {
      if (!target) return;
      const value = getColor(target);
      picker.value = value;
      if (hex) hex.value = value.toUpperCase();
    };
    const commit = () => {
      if (before) { remember(before); before = targetAtStart = null; }
      saver?.flush();
      if (doc) updateDisabled();
    };
    picker.addEventListener("input", () => {
      const target = getTarget(), color = normalizeHex(picker.value);
      if (!canEdit(target) || !color || color === getColor(target)) return;
      if (targetAtStart && targetAtStart !== target) commit();
      if (!before) { before = snapshot(); targetAtStart = target; }
      setColor(target, color);
      if (hex) hex.value = color.toUpperCase();
      changed(null, { inspector: false });
    });
    picker.addEventListener("change", () => {
      // Some browsers only dispatch the final change from their native picker.
      const target = getTarget(), color = normalizeHex(picker.value);
      if (canEdit(target) && color && getColor(target) !== color) {
        if (!before) before = snapshot();
        setColor(target, color);
        if (hex) hex.value = color.toUpperCase();
        changed(null, { inspector: false });
      }
      commit();
    });
    picker.addEventListener("blur", commit);
    if (!hex) return;
    let hexTarget = null;
    hex.addEventListener("focus", () => { hexTarget = getTarget(); });
    const commitHex = () => {
      const target = getTarget(), color = normalizeHex(hex.value);
      if (!canEdit(target) || (hexTarget && hexTarget !== target)) {
        syncColor(target);
        hexTarget = null;
        return;
      }
      if (!color) {
        message("Use a HEX color such as #336699. Previous color kept.");
        syncColor(target);
        return;
      }
      if (getColor(target) !== color) mutate(() => setColor(target, color));
      syncColor(target);
    };
    hex.addEventListener("change", commitHex);
    hex.addEventListener("blur", () => { commitHex(); hexTarget = null; });
    hex.addEventListener("keydown", event => {
      if (event.key === "Enter") { event.preventDefault(); commitHex(); }
      if (event.key === "Escape") { event.preventDefault(); syncColor(getTarget()); hex.blur(); }
    });
  }
  bindColor("fill", "fill-hex", () => {
    const l = selectedLayer();
    return l && l.type !== "image" && l.shape !== "line" && l.fillEnabled !== false ? l : null;
  }, l => l.fill, (l, color) => { l.fill = color; });
  bindColor("stroke", "stroke-hex", () => selectedLayer()?.type === "shape" ? selectedLayer() : null,
    l => l.stroke, (l, color) => {
      l.stroke = color;
      // A newly chosen border color should be visible, even on an initially unoutlined shape.
      if (!l.strokeWidth) { l.strokeWidth = 1; $("stroke-width").value = "1"; }
    });
  bindColor("page-background", "page-background-hex", current,
    page => page.background || "#ffffff", (page, color) => { page.background = color; });
  if ($("page-background-reset")) $("page-background-reset").onclick = () => {
    if (blocked || !current() || !current().background || current().background === "#ffffff") return;
    mutate(() => { delete current().background; });
    message("This page's background reset to white.");
  };

  for (const k of ["bold", "italic"])
    $(k).onclick = () =>
      mutate(() => {
        const l = selectedLayer();
        if (l?.type === "text") l[k] = !l[k];
      });
  function alignLayer(mode) {
    const l = selectedLayer();
    if (!l || blocked || l.locked || l.hidden || !["left","center","right","top","middle","bottom"].includes(mode)) return;
    // Use the rotated object's axis-aligned bounding box, so visible edges align
    // to the page even when an object has been rotated.
    const angle = l.rotation * Math.PI / 180,
      w = Math.abs(Math.cos(angle)) * l.width + Math.abs(Math.sin(angle)) * l.height,
      h = Math.abs(Math.sin(angle)) * l.width + Math.abs(Math.cos(angle)) * l.height;
    let x = l.x, y = l.y;
    if (mode === "left") x = (w-l.width)/2;
    if (mode === "center") x = (doc.item.width - l.width) / 2;
    if (mode === "right") x = doc.item.width - (w+l.width)/2;
    if (mode === "top") y = (h-l.height)/2;
    if (mode === "middle") y = (doc.item.height - l.height) / 2;
    if (mode === "bottom") y = doc.item.height - (h+l.height)/2;
    if (Math.abs(x-l.x) > 1e-8 || Math.abs(y-l.y) > 1e-8)
      mutate(() => { l.x = x; l.y = y; });
  }
  if ($("align-layer")) $("align-layer").onchange = () => {
    alignLayer($("align-layer").value);
    $("align-layer").value = "";
  };
  document.querySelectorAll("[data-studio-align]").forEach(button => {
    button.onclick = () => alignLayer(button.dataset.studioAlign);
  });
  $("zoom").onchange = () => {
    inlineEditor.finish();
    fitActive = $("zoom").selectedOptions[0]?.dataset.fit === "true";
    zoom = Number($("zoom").value);
    draw();
  };
  $("fit").onclick = () => {
    inlineEditor.finish();
    const stage = $("stage");
    const style = getComputedStyle(stage);
    fitActive = true;
    const width = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    zoom = Math.max(
      0.05,
      Math.min(
        5,
        width / doc.item.width,
        height / doc.item.height,
      ),
    );
    $("zoom").querySelector("[data-fit]")?.remove();
    const option = document.createElement("option");
    option.dataset.fit = "true";
    option.value = String(zoom);
    option.textContent = `Fit (${Math.round(zoom * 100)}%)`;
    $("zoom").append(option);
    $("zoom").value = String(zoom);
    draw();
  };
  $("guides").onchange = drawGuides;
  $("snap").onchange = drawGuides;
  $("grid-step").onchange = drawGuides;
  const coords = (event) => {
    const b = $("canvas").getBoundingClientRect();
    return {
      x: ((event.clientX - b.left) * doc.item.width) / b.width,
      y: ((event.clientY - b.top) * doc.item.height) / b.height,
    };
  };
  function copyLayer(cut = false) {
    inlineEditor.finish();
    const l = selectedLayer();
    if (!l || blocked || l.locked) return;
    layerClipboard = { projectId: doc.id, layer: clone(l), offset: 0 };
    if (cut) $("delete").click();
    message(cut ? "Layer cut. Paste it on any page in this draft." : "Layer copied. Paste it on any page in this draft.");
  }
  function pasteLayer() {
    if (blocked || layerClipboard?.projectId !== doc?.id) return;
    mutate(() => {
      const copy = clone(layerClipboard.layer);
      layerClipboard.offset += 8;
      copy.id = uid(); copy.x += layerClipboard.offset; copy.y += layerClipboard.offset;
      current().layers.push(copy); selectOnly(copy.id);
    });
  }
  const quickActions = createQuickActions({
    trigger: $("quick-actions"),
    getGroups: () => {
      inlineEditor.finish();
      updateDisabled();
      const l = selectedLayer();
      const control = (id, label, danger = false) => ({ id, label, danger, disabled: $(id).disabled, run: () => $(id).click() });
      return [
        ...(multiple.size>1 ? [{label: multiple.size+" selected objects", actions: [
          {id:"batch-properties",label:"Batch properties",disabled:false,run:()=>switchPanel("properties",{scroll:true})},
          ...[["duplicate","Duplicate selected"],["front","Bring selected to front"],["back","Send selected to back"],["delete","Delete selected"]].map(([key,label])=>{
            const button=document.querySelector('[data-batch-action="'+key+'"]');
            return {id:"batch-"+key,label,danger:key==="delete",disabled:button.disabled,run:()=>button.click()};
          })
        ]}] : []),
        { label: l ? l.name : "Layer", actions: [
          ...(l ? [control("edit-text", "Edit text"),
            ...(l.type === "image" && $("crop-photo") ? [control("crop-photo", "Crop photo")] : []),
            { id: "copy-layer", label: "Copy layer", disabled: blocked || l.locked, run: () => copyLayer() },
            { id: "cut-layer", label: "Cut layer", disabled: blocked || l.locked, run: () => copyLayer(true) },
            control("duplicate", "Duplicate layer"), control("lock", l.locked ? "Unlock layer" : "Lock layer"),
            control("hide", l.hidden ? "Show layer" : "Hide layer"), control("to-front", "Bring to front"),
            control("to-back", "Send to back"), control("delete", "Delete layer", true)] : []),
          { id: "paste-layer", label: "Paste layer", disabled: blocked || layerClipboard?.projectId !== doc?.id, run: pasteLayer },
        ] },
        { label: "Insert", actions: [control("add-text", "Add text"), control("image", "Add photo"), control("add-rect", "Add rectangle"), control("add-ellipse", "Add ellipse"), control("add-line", "Add line")] },
        { label: "Page", actions: [control("page-setup", "Page size & orientation"), control("duplicate-page", "Duplicate page"), control("add-page", "Add page")] },
        { label: "Workspace", actions: [control("undo", "Undo"), control("redo", "Redo"), control("fit", "Fit page"), control("preview", "Print preview"), control("export", "Export PMD"), control("backup", "Save editable backup")] },
      ];
    },
  });
  function showQuickActions(event, { layerId, pageId, canvas = false } = {}) {
    if (!doc || $("editor").hidden) return;
    event.preventDefault();
    endGesture();
    inlineEditor.finish();
    if (pageId && pageId !== doc.activePageId && !blocked) mutate(() => { doc.activePageId = pageId; $("layer-search").value=""; selectOnly(null); });
    if (layerId && !multiple.has(layerId)) selectOnly(layerId);
    else if (canvas && event.clientX && event.clientY) {
      const point = coords(event);
      const hit = hitTest(current(), point.x, point.y, { includeLocked: true });
      if (!multiple.has(hit?.id)) selectOnly(hit?.id || null);
    }
    render();
    quickActions.open({ x: event.clientX || undefined, y: event.clientY || undefined, focus: $("canvas") });
  }
  $("canvas").oncontextmenu = event => showQuickActions(event, { canvas: true });
  $("stage").oncontextmenu = event => { if (event.target === $("stage")) showQuickActions(event, { canvas: true }); };
  $("canvas").ondblclick = () => inlineEditor.begin(selected);
  $("canvas").onpointerdown = (event) => {
    if (event.button !== 0 || blocked || !doc) return;
    quickActions.close();
    const point = coords(event), existing = selectedLayer();
    const radius = (event.pointerType === "touch" ? 20 : 12) / zoom;
    function nearHandle(layer) {
      if (!layer || layer.locked || layer.hidden) return false;
      const angle = layer.rotation * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
      const x = layer.x + layer.width/2 + layer.width/2*c - layer.height/2*s;
      const y = layer.y + layer.height/2 + layer.width/2*s + layer.height/2*c;
      return Math.hypot(point.x-x, point.y-y) < radius;
    }
    const hit = nearHandle(existing) ? existing : hitTest(current(), point.x, point.y);
    if (event.shiftKey || event.ctrlKey || event.metaKey || multiMode) {
      inlineEditor.finish(); toggleSelection(hit?.id); render(); return;
    }
    if (hit && multiple.size > 1 && multiple.has(hit.id)) {
      const items=selectedLayers();
      if(items.some(l=>l.locked || l.hidden)) return;
      $("canvas").setPointerCapture(event.pointerId);
      gesture={before:snapshot(),point,batch:items.map(clone),moved:false};
      return;
    }
    selectOnly(hit?.id || null);
    render();
    if (!hit) return;
    $("canvas").setPointerCapture(event.pointerId);
    gesture = {
      before: snapshot(),
      point,
      layer: clone(hit),
      resize: nearHandle(hit),
      moved: false,
    };
  };
  $("canvas").onpointermove = (event) => {
    if (!gesture) return;
    const point = coords(event),
      l = selectedLayer(),
      dx = point.x - gesture.point.x,
      dy = point.y - gesture.point.y;
    const snap = value => $("snap").checked && !event.altKey ? Math.round(value / Number($("grid-step").value)) * Number($("grid-step").value) : value;
    const bounded = (value, min, max) => Math.min(max, Math.max(min, value));
    if (gesture.batch) {
      const first=gesture.batch[0], x=snap(first.x+dx)-first.x,y=snap(first.y+dy)-first.y;
      const tx=bounded(x,Math.max(...gesture.batch.map(l=>-10000-l.x)),Math.min(...gesture.batch.map(l=>10000-l.x)));
      const ty=bounded(y,Math.max(...gesture.batch.map(l=>-10000-l.y)),Math.min(...gesture.batch.map(l=>10000-l.y)));
      for(const initial of gesture.batch) {
        const item=current().layers.find(l=>l.id===initial.id);
        item.x=initial.x+tx;item.y=initial.y+ty;
      }
    } else if (!l) return;
    else if (gesture.rotate) {
      const initial=gesture.layer, cx=initial.x+initial.width/2,cy=initial.y+initial.height/2;
      const delta=(Math.atan2(point.y-cy,point.x-cx)-Math.atan2(gesture.point.y-cy,gesture.point.x-cx))*180/Math.PI;
      let angle=((initial.rotation+delta+180)%360+360)%360-180;
      if(event.shiftKey) angle=Math.round(angle/15)*15;
      l.rotation=Number(angle.toFixed(1));
    } else if (gesture.resize) {
      const initial = gesture.layer, angle = initial.rotation * Math.PI/180,
        c = Math.cos(angle), s = Math.sin(angle);
      l.width = bounded(snap(initial.width + dx*c + dy*s), 2, 10000);
      l.height = bounded(snap(initial.height - dx*s + dy*c), 2, 10000);
      // Resize in the layer's own axes and keep its rotated top-left anchored.
      const dw = (l.width-initial.width)/2, dh = (l.height-initial.height)/2;
      l.x = bounded(initial.x + initial.width/2 + dw*c - dh*s - l.width/2, -10000, 10000);
      l.y = bounded(initial.y + initial.height/2 + dw*s + dh*c - l.height/2, -10000, 10000);
    } else {
      l.x = bounded(snap(gesture.layer.x + dx), -10000, 10000);
      l.y = bounded(snap(gesture.layer.y + dy), -10000, 10000);
    }
    if (!gesture.moved) doc.revision++;
    gesture.moved = true;
    saver.schedule();
    draw();
  };
  const endGesture = () => {
    if (!gesture) return;
    const before = gesture.before,
      moved = gesture.moved;
    gesture = null;
    if (moved) changed(before, { immediate: true });
  };
  const rotateHandle=$("rotate-handle");
  rotateHandle.onpointerdown=event=>{
    if(event.button!==0 || blocked) return;
    const l=selectedLayer(); if(!l || l.hidden || l.locked) return;
    event.preventDefault(); event.stopPropagation(); inlineEditor.finish();
    rotateHandle.setPointerCapture(event.pointerId);
    gesture={before:snapshot(),point:coords(event),layer:clone(l),rotate:true,moved:false};
  };
  rotateHandle.onpointermove=event=>{if(gesture?.rotate) $("canvas").onpointermove(event);};
  rotateHandle.onpointerup=endGesture;
  rotateHandle.onpointercancel=endGesture;
  rotateHandle.onkeydown=event=>{
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key))return;
    const l=selectedLayer();if(!l || l.locked || l.hidden || blocked)return;
    event.preventDefault();
    const step=(event.shiftKey?15:1)*(["ArrowLeft","ArrowDown"].includes(event.key)?-1:1);
    mutate(()=>{l.rotation=((l.rotation+step+180)%360+360)%360-180;});
  };
  $("canvas").onpointerup = endGesture;
  $("canvas").onpointercancel = endGesture;
  $("canvas").addEventListener("keydown", (event) => {
    if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
      event.preventDefault();
      const box = $("canvas").getBoundingClientRect();
      quickActions.open({ x: Math.max(8, box.left + 20), y: Math.max(8, box.top + 20), focus: $("canvas") });
      return;
    }
    if (blocked) return;
    if(event.key==="Escape" && multiple.size>1) { selectOnly(null);render();return; }
    const l = selectedLayer();
    if (multiple.size>1) {
      const items=selectedLayers();
      if(items.some(l=>l.locked || l.hidden)) return;
      if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key)) {
        event.preventDefault();
        const step=event.shiftKey?10:1;
        mutate(()=>{for(const item of items) {
          if(event.key==="ArrowLeft") item.x-=step;
          if(event.key==="ArrowRight") item.x+=step;
          if(event.key==="ArrowUp") item.y-=step;
          if(event.key==="ArrowDown") item.y+=step;
        }});
      }
      if(event.key==="Delete"||event.key==="Backspace") {
        event.preventDefault(); document.querySelector('[data-batch-action="delete"]').click();
      }
      return;
    }
    if (!l || l.locked || l.hidden) return;
    if (event.key === "Enter" && l.type === "text") {
      event.preventDefault();
      inlineEditor.begin(selected);
      return;
    }
    if (
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
    ) {
      event.preventDefault();
      mutate(() => {
        const step = event.shiftKey ? 10 : 1;
        if (event.key === "ArrowLeft") l.x -= step;
        if (event.key === "ArrowRight") l.x += step;
        if (event.key === "ArrowUp") l.y -= step;
        if (event.key === "ArrowDown") l.y += step;
      });
    }
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      $("delete").click();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (!doc || event.target.closest?.("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    if ((event.ctrlKey || event.metaKey) && event.target.closest?.("#studio-canvas,#studio-layers,#studio-pages")) {
      const key = event.key.toLowerCase();
      if (["c", "x", "v"].includes(key) && (key==="v" || selectedLayer())) {
        event.preventDefault();
        key === "v" ? pasteLayer() : copyLayer(key === "x");
        return;
      }
    }
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "d" &&
      (selectedLayer() || multiple.size>1)
    ) {
      event.preventDefault();
      if(multiple.size>1) document.querySelector('[data-batch-action="duplicate"]').click(); else $("duplicate").click();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      quickActions.close();
      $(event.shiftKey ? "redo" : "undo").click();
    }
  });
  async function preview(exportMode = false) {
    inlineEditor.finish();
    await loadFonts(doc, assets);
    await document.fonts.ready;
    images = await loadImages(assets);
    const c = $("preview-canvas"),
      scale = Math.min(2, 900 / Math.max(doc.item.width,doc.item.height));
    c.width = Math.round(doc.item.width * scale);
    c.height = Math.round(doc.item.height * scale);
    paintPage(c.getContext("2d"), doc, current(), images, scale);
    $("export-dimensions").textContent =
      `${current().name} preview · Each PMD: ${Number(mm(doc.item.width).toFixed(1))} × ${Number(mm(doc.item.height).toFixed(1))} mm. ${doc.pages.length} page(s).`;
    $("preview-heading").textContent = exportMode ? "Export PageMaker 7 PMD" : "Print preview";
    $("export-next").hidden = true;
    $("export-range").value = "";
    $("export-filename").value = "";
    $("export-dpi").textContent = `Adaptive render target: ${studioRenderDpi(doc.item)} DPI. Output is fitted to the physical page size.`;
    $("export-status").textContent = "";
    $("preview-dialog").showModal();
  }
  $("preview").onclick = () => preview().catch((e) => message(e.message));
  $("export").onclick = () => preview(true).catch((e) => message(e.message));
  $("confirm-export").onclick = async () => {
    const button = $("confirm-export");
    button.disabled = true;
    try {
      const range = $("export-range").value;
      parsePageRange(range,doc.pages.length);
      await saver.flush();
      const result = await exportProject(
        snapshot(),
        new Map(assets),
        (s) => ($("export-status").textContent = s),
        {range,filename:$("export-filename").value},
      );
      downloadBlob(result.blob, result.filename);
      $("export-status").textContent =
        `Downloaded ${result.entries.length} PMD page(s). Your editable draft is still here.`;
      $("export-next").hidden = false;
    } catch (error) {
      $("export-status").textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saver?.flush();
  });
  document.addEventListener("click", async (event) => {
    const a = event.target.closest("a[href]");
    if (
      !a ||
      a.hasAttribute("download") ||
      a.target === "_blank" ||
      !dirty() ||
      event.defaultPrevented
    )
      return;
    event.preventDefault();
    await saver.flush();
    if (
      !dirty() ||
      confirm(
        "This draft could not be saved. Leave anyway? Download a project backup to keep your latest edits.",
      )
    )
      location.assign(a.href);
  });
  function switchPanel(panel, { scroll = false } = {}) {
    inlineEditor.finish();
    $("editor").dataset.mobilePanel = panel;
    const buttons = [...document.querySelectorAll("[data-studio-panel]")];
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.studioPanel === panel)));
    // Fit remains responsive; an explicitly selected zoom survives panel changes.
    if (panel === "canvas" && fitActive) $("fit").click();
    if (scroll) buttons.find(b => b.dataset.studioPanel === panel)?.closest(".studio-mobile-panels")?.scrollIntoView({ block: "nearest" });
  }
  function showCanvasForText() {
    const mobilePanels = document.querySelector(".studio-mobile-panels");
    if (mobilePanels && getComputedStyle(mobilePanels).display !== "none" && $("editor").dataset.mobilePanel !== "canvas")
      switchPanel("canvas");
  }
  document.querySelectorAll("[data-studio-panel]").forEach(button => {
    button.onclick = () => switchPanel(button.dataset.studioPanel, { scroll: true });
  });
  let resizeFrame = 0;
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      if (doc && fitActive && !$("editor").hidden && $("stage").clientWidth && $("stage").clientHeight && !inlineEditor.activeId)
        $("fit").click();
    });
  }).observe($("stage"));
  let navigation = Promise.resolve();
  let restoreGalleryPurpose = () => {};
  const purposeFromHash = hash => hash.startsWith("#purpose-") ? decodeURIComponent(hash.slice("#purpose-".length)) : null;
  const editionFromHash = hash => hash.startsWith("#design-") ? decodeURIComponent(hash.slice("#design-".length)) : null;
  const presetFromHash = hash => hash.startsWith("#template-") ? decodeURIComponent(hash.slice("#template-".length)) : null;
  window.addEventListener("popstate", () => {
    const target = new URL(location.href);
    navigation = navigation.then(async () => {
      const projectId = target.searchParams.get("project");
      if (projectId && projectId === doc?.id) return;
      if (projectId) {
        const data = await loadDraft(projectId);
        await openProject(data.doc, data.assets, true, false);
      } else {
        if (await home(false) === false) {
          window.history.pushState({ studioProject: true }, "", studioPath + "?project=" + encodeURIComponent(doc.id));
          return;
        }
        if (target.hash === "#studio-designs" || purposeFromHash(target.hash) || editionFromHash(target.hash)) {
          restoreGalleryPurpose(purposeFromHash(target.hash));
          requestAnimationFrame(() => $("designs").scrollIntoView({ block: "start" }));
        }
      }
    }).catch(error => {
      message(error.message);
      if (doc) window.history.replaceState({ studioProject: true }, "", studioPath + "?project=" + encodeURIComponent(doc.id));
    });
  });
  const query = new URLSearchParams(location.search);
  try {
    if (query.has("project")) {
      const data = await loadDraft(query.get("project"));
      await openProject(data.doc, data.assets, true, false);
      if (!window.history.state?.studioProject) {
        // Direct project links get a gallery entry, preserved across reloads.
        window.history.replaceState({}, "", studioPath + "#studio-designs");
        window.history.pushState(
          { studioProject: true }, "", studioPath + "?project=" + encodeURIComponent(doc.id),
        );
      }
    } else {
      await renderDrafts();
      const preset = presetFromHash(location.hash);
      if (preset) selectPreset(preset);
    }
  } catch (error) {
    message(error.message);
    await renderDrafts();
  }
  loadCatalog(presets)
    .then((designs) => {
      if (!designs.length) return;
      $("designs").hidden = false;
      const purposeFilter = $("design-purpose");
      const purposes = new Set(designs.flatMap(d => [d.purpose, d.alternate?.purpose]).filter(Boolean));
      for (const purpose of [...purposes].sort()) purposeFilter.add(new Option(purpose, purpose));
      function showDesigns() {
        const category = $("design-category").value;
        const words = searchWords($("design-search").value);
        let matches = 0;
        const list = $("design-list");
        list.replaceChildren();
        for (const design of designs) {
          if (category !== "all" && design.category !== category) continue;
          const editions = [design, design.alternate].filter(e => e &&
            (purposeFilter.value === "all" || e.purpose === purposeFilter.value) && publicationMatches(e, design, words));
          if (!editions.length) continue;
          matches += editions.length;
          const card = document.createElement("article"),
            image = document.createElement("img"),
            title = document.createElement("h3"),
            detail = document.createElement("p"),
            edition = document.createElement("select"),
            pdf = document.createElement("a"),
            use = document.createElement("button");
          const name = design.document.title;
          card.className = "studio-design-card";
          image.loading = "lazy";
          image.width = 400;
          image.height = 320;
          title.textContent = name;
          edition.setAttribute("aria-label", name + " edition");
          for (const e of editions) edition.add(new Option(e.label || "Original", e.id));
          const requestedEdition = editionFromHash(location.hash) || query.get("edition");
          if (editions.some(e => e.id === requestedEdition)) edition.value = requestedEdition;
          pdf.textContent = "Print PDF";
          pdf.className = "studio-edition-pdf";
          const update = () => {
            const choice = editions[edition.selectedIndex];
            pdf.href = "/downloads/publications/" + encodeURIComponent(choice.id) + ".pdf";
            pdf.download = choice.id + ".pdf";
            pdf.setAttribute("aria-label", "Download " + name + " — " + choice.label + " print PDF");
            image.src = choice.thumbnail;
            image.alt = name + " — " + choice.label + " preview";
            const categoryName = CATEGORIES.find(([id]) => id === design.category)[1];
            detail.textContent = [categoryName, choice.purpose, design.sideCount === 2 ? "2 sides" : "1 page"].filter(Boolean).join(" · ");
          };
          edition.onchange = update;
          update();
          use.type = "button";
          use.textContent = "Use this design";
          use.setAttribute("aria-label", "Use " + name + " design");
          use.onclick = async () => {
            use.disabled = edition.disabled = true;
            try {
              const selected = await loadEdition(design, edition.value, presets);
              const file = Object.keys(selected.assets || {}).length
                ? new Blob([JSON.stringify({ format: "pmd-studio-backup", version: 1, document: selected.document, assets: selected.assets })])
                : await backupBlob(selected.document, await publicationArtwork(selected.document));
              const data = await importBackup(file, presets);
              data.doc.title = selected.document.title;
              const activePurpose = purposeFilter.value;
              window.history.replaceState({}, "", studioPath + (activePurpose === "all" ? "#studio-designs" : "#purpose-" + encodeURIComponent(activePurpose)));
              await openProject(data.doc, data.assets);
              $("editor").scrollIntoView({ block: "start" });
            } catch (error) { message(error.message); }
            finally { use.disabled = edition.disabled = false; }
          };
          card.append(image, title, detail, edition, use, pdf);
          list.append(card);
        }
        $("design-count").textContent = matches ? matches + (matches === 1 ? " edition" : " editions") + " in " + list.childElementCount + (list.childElementCount === 1 ? " publication" : " publications") : "No matching editions. Try another search or clear the filters.";
      }
      const requestedEdition = editionFromHash(location.hash) || query.get("edition");
      const selectedFamily = designs.find(d => d.id === requestedEdition || d.alternate?.id === requestedEdition);
      if (selectedFamily) $("design-search").value = selectedFamily.document.title;
      $("design-search").oninput = showDesigns;
      $("design-reset").onclick = () => {
        $("design-search").value = "";
        $("design-category").value = purposeFilter.value = "all";
        showDesigns();
        $("design-search").focus();
      };
      purposeFilter.onchange = $("design-category").onchange = showDesigns;
      restoreGalleryPurpose = purpose => {
        purposeFilter.value = purpose && purposes.has(purpose) ? purpose : "all";
        showDesigns();
      };
      restoreGalleryPurpose(purposeFromHash(location.hash));
      if (location.hash === "#studio-designs" || purposeFromHash(location.hash) || editionFromHash(location.hash))
        requestAnimationFrame(() => $("designs").scrollIntoView({ block: "start" }));
    })
    .catch(() => {});
}
