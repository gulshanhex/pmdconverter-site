import {
  CATEGORIES,
  createProject,
  layer,
  activePage,
  clone,
  uid,
  mm,
  validateProject,
  forkProject,
} from "./model.js";
import {
  listDrafts,
  loadDraft,
  deleteDraft,
  acquireDraftLock,
  autosaver,
  ConflictError,
} from "./storage.js";
import { paintPage, loadImages, releaseImages, hitTest } from "./renderer.js";
import { backupBlob, importBackup, downloadBlob } from "./backup.js";
import { exportProject } from "./export.js";
import { loadCatalog, draftFromDesign } from "./catalog.js";
import { TEMPLATE_CATALOG as presets } from "../converter/template-catalog.js";

export async function initStudio() {
  const $ = (key) => document.getElementById(`studio-${key}`);
  let doc,
    assets = new Map(),
    images = new Map(),
    selected = null,
    saver,
    lock,
    blocked = false,
    zoom = 1,
    history = [],
    future = [],
    gesture = null,
    focusSnapshot = null,
    paintToken = 0;
  let chosen = null;
  const message = (text) => ($("message").textContent = text);
  const current = () => doc && activePage(doc);
  const selectedLayer = () => current()?.layers.find((l) => l.id === selected);
  const snapshot = () => clone(doc);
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
    changed(before, { immediate });
  }
  function updateDisabled() {
    for (const id of [
      "add-text",
      "image",
      "add-rect",
      "add-ellipse",
      "delete",
      "duplicate",
      "forward",
      "backward",
      "add-page",
      "remove-page",
    ])
      $(id).disabled = blocked;
    $("title").disabled = blocked;
    document
      .querySelectorAll(
        "#studio-inspector input,#studio-inspector select,#studio-inspector textarea,#studio-inspector button",
      )
      .forEach((el) => (el.disabled = blocked));
    $("remove-page").disabled = blocked || doc.pages.length <= 1;
    $("undo").disabled = blocked || !history.length;
    $("redo").disabled = blocked || !future.length;
  }
  async function draw() {
    const token = ++paintToken;
    try {
      images = await loadImages(assets);
      if (token !== paintToken || !doc) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1),
        w = doc.item.width * zoom,
        h = doc.item.height * zoom;
      const canvas = $("canvas");
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      $("paper").style.width = `${w}px`;
      $("paper").style.height = `${h}px`;
      paintPage(canvas.getContext("2d"), doc, current(), images, zoom * dpr);
      drawSelection();
      drawGuides();
    } catch (error) {
      message(error.message);
    }
  }
  function drawSelection() {
    const l = selectedLayer(),
      box = $("selection");
    box.hidden = !l;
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
    root.hidden = !$("guides").checked;
    if (root.hidden) return;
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
    $("no-selection").hidden = !!l;
    if (!l) return;
    $("layer-name").value = l.name;
    for (const input of document.querySelectorAll("[data-prop]"))
      input.value = String(
        input.dataset.prop === "opacity"
          ? Math.round(l.opacity * 100)
          : +l[input.dataset.prop].toFixed(2),
      );
    $("text-properties").hidden = l.type !== "text";
    $("shape-properties").hidden = l.type !== "shape";
    $("image-properties").hidden = l.type !== "image";
    $("fill-label").hidden = l.type === "image";
    if (l.fill) $("fill").value = l.fill;
    if (l.type === "text") {
      $("text").value = l.text;
      $("font").value = l.fontFamily;
      $("font-size").value = l.fontSize;
      $("text-align").value = l.align;
      $("bold").setAttribute("aria-pressed", String(l.bold));
      $("italic").setAttribute("aria-pressed", String(l.italic));
    }
    if (l.type === "shape") {
      $("stroke").value = l.stroke;
      $("stroke-width").value = l.strokeWidth;
    }
    if (l.type === "image")
      for (const input of document.querySelectorAll("[data-crop]"))
        input.value = String(Math.round(l.crop[input.dataset.crop] * 100));
  }
  function render({ inspector: sync = true } = {}) {
    if (!doc) return;
    $("home").hidden = true;
    $("editor").hidden = false;
    if (document.activeElement !== $("title")) $("title").value = doc.title;
    const preset = presets.find((p) => p.slug === doc.templateId);
    $("dimension-bar").textContent =
      `Sheet: ${preset.name} · ${mm(doc.sheet.width).toFixed(1)} × ${mm(doc.sheet.height).toFixed(1)} mm  |  PMD output: ${mm(doc.item.width).toFixed(2)} × ${mm(doc.item.height).toFixed(2)} mm`;
    $("page-label").textContent =
      `${current().name} · ${doc.pages.length} page${doc.pages.length > 1 ? "s" : ""} · revision ${doc.revision}`;
    $("pages").replaceChildren();
    for (const page of doc.pages) {
      const b = document.createElement("button");
      b.className = "studio-page-button";
      b.textContent = page.name;
      b.setAttribute("aria-pressed", String(page.id === doc.activePageId));
      b.onclick = () =>
        mutate(() => {
          doc.activePageId = page.id;
          selected = null;
        });
      $("pages").append(b);
    }
    $("remove-page").disabled = doc.pages.length <= 1 || blocked;
    $("layers").replaceChildren();
    for (const l of [...current().layers].reverse()) {
      const b = document.createElement("button");
      b.className = "studio-layer-button";
      b.textContent = `${l.type === "text" ? "T" : l.type === "image" ? "▧" : "□"}  ${l.name}`;
      b.setAttribute("aria-pressed", String(selected === l.id));
      b.onclick = () => {
        selected = l.id;
        inspector();
        drawSelection();
        render();
      };
      $("layers").append(b);
    }
    if (sync) inspector();
    updateDisabled();
    draw();
  }
  async function openProject(project, projectAssets, existing = false) {
    if (saver) {
      await saver.flush();
      saver.dispose();
    }
    lock?.release();
    releaseImages();
    assets = projectAssets;
    doc = project;
    selected = null;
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
      initialRevision: existing ? doc.revision : -1,
    });
    $("save-error").hidden = true;
    if (blocked) showError(new ConflictError());
    else if (existing) saveState("Saved on this device");
    else saver.schedule();
    window.history.replaceState(
      {},
      "",
      `/pmd-design-studio/?project=${encodeURIComponent(doc.id)}`,
    );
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
    render();
  }
  function selectPreset(slug) {
    chosen = presets.find((p) => p.slug === slug);
    if (!chosen) throw Error("Unknown blank sheet preset.");
    $("presets").hidden = true;
    $("create").hidden = false;
    $("selected-preset").textContent =
      `Selected sheet: ${chosen.name} · ${mm(chosen.w / 20).toFixed(1)} × ${mm(chosen.h / 20).toFixed(1)} mm`;
    $("category").dispatchEvent(new Event("change"));
    $("create").scrollIntoView({ block: "nearest" });
  }
  async function home() {
    if (dirty()) {
      await saver.flush();
      if (dirty()) {
        message(
          "Save failed. Retry or download a project backup before leaving this draft.",
        );
        return;
      }
    }
    saver?.dispose();
    saver = null;
    lock?.release();
    lock = null;
    doc = null;
    syncUnload();
    selected = null;
    releaseImages();
    $("editor").hidden = true;
    $("home").hidden = false;
    $("create").hidden = true;
    $("presets").hidden = false;
    window.history.replaceState({}, "", "/pmd-design-studio/");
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
        a.href = `/pmd-design-studio/?project=${encodeURIComponent(draft.id)}`;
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
    $("size-note").textContent = card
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
    await openProject(
      createProject(chosen, $("category").value, {
        doubleSided: $("double").checked,
        title: $("new-title").value.trim() || undefined,
      }),
      new Map(),
    );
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
  $("import").onchange = async () => {
    try {
      const file = $("import").files[0];
      if (!file) return;
      const data = await importBackup(file, presets);
      await openProject(data.doc, data.assets);
      message(
        "Backup imported as a new draft. Your other drafts are preserved.",
      );
    } catch (error) {
      message(error.message);
    } finally {
      $("import").value = "";
    }
  };
  $("add-text").onclick = () =>
    mutate(() => {
      const l = layer("text", doc.item);
      current().layers.push(l);
      selected = l.id;
    });
  for (const [id, shape] of [
    ["add-rect", "rect"],
    ["add-ellipse", "ellipse"],
  ])
    $(id).onclick = () =>
      mutate(() => {
        const l = layer("shape", doc.item);
        l.shape = shape;
        current().layers.push(l);
        selected = l.id;
      });
  $("image").onchange = async () => {
    try {
      if (blocked) return;
      const file = $("image").files[0];
      if (!file) return;
      if (
        Object.keys(doc.assets).length >= 100 ||
        [...assets.values()].reduce((n, b) => n + b.size, 0) + file.size >
          50 * 1024 * 1024
      )
        throw Error(
          "This project has reached its image storage limit (100 images / 50 MB). Start another project or remove unused originals from a backup.",
        );
      if (
        ![
          "image/png",
          "image/jpeg",
          "image/webp",
          "image/gif",
          "image/avif",
        ].includes(file.type) ||
        file.size > 25 * 1024 * 1024
      )
        throw Error("Choose a PNG, JPEG, WebP, GIF or AVIF image under 25 MB.");
      const bitmap = await createImageBitmap(file);
      if (bitmap.width * bitmap.height > 40_000_000) {
        bitmap.close();
        throw Error("Choose an image under 40 megapixels.");
      }
      const ratio = bitmap.width / bitmap.height;
      bitmap.close();
      mutate(() => {
        const key = uid();
        doc.assets[key] = { name: file.name.slice(0, 250), type: file.type };
        assets.set(key, file);
        const l = layer("image", doc.item);
        l.width = Math.min(doc.item.width - 24, 150);
        l.height = Math.min(doc.item.height - 24, l.width / ratio);
        l.assetId = key;
        l.name = file.name.slice(0, 100);
        current().layers.push(l);
        selected = l.id;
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
      selected = null;
    });
  $("remove-page").onclick = () => {
    if (
      doc.pages.length > 1 &&
      confirm(`Delete ${current().name} and its layers?`)
    )
      mutate(() => {
        doc.pages = doc.pages.filter((p) => p.id !== doc.activePageId);
        doc.activePageId = doc.pages[0].id;
        selected = null;
      });
  };
  $("delete").onclick = () =>
    mutate(() => {
      current().layers = current().layers.filter((l) => l.id !== selected);
      selected = null;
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
      selected = copy.id;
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
    selected = null;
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
      if (blocked || !doc) return;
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
      if (k === "opacity") l[k] = Math.max(0, Math.min(100, n)) / 100;
      else if (k === "rotation") l[k] = Math.max(-360, Math.min(360, n));
      else if (k === "width" || k === "height")
        l[k] = Math.max(0.1, Math.min(10000, n));
      else l[k] = Math.max(-10000, Math.min(10000, n));
      drawSelection();
    });
  for (const [id, key] of [
    ["text", "text"],
    ["font", "fontFamily"],
    ["text-align", "align"],
    ["fill", "fill"],
    ["stroke", "stroke"],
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
    if (l) l.strokeWidth = Math.max(0, Math.min(30, Number(input.value) || 0));
  });
  for (const input of document.querySelectorAll("[data-crop]"))
    bindInput(input.id.slice(7), (el) => {
      const l = selectedLayer();
      if (l?.type !== "image") return;
      const k = el.dataset.crop,
        v = Math.max(0, Math.min(100, Number(el.value))) / 100;
      if (k === "x" || k === "y") {
        l.crop[k] = Math.min(0.99, v);
        l.crop[k === "x" ? "width" : "height"] = Math.min(
          l.crop[k === "x" ? "width" : "height"],
          1 - l.crop[k],
        );
      } else
        l.crop[k] = Math.max(
          0.01,
          Math.min(v, 1 - l.crop[k === "width" ? "x" : "y"]),
        );
    });
  for (const k of ["bold", "italic"])
    $(k).onclick = () =>
      mutate(() => {
        const l = selectedLayer();
        if (l?.type === "text") l[k] = !l[k];
      });
  $("align-layer").onchange = () => {
    const mode = $("align-layer").value;
    mutate(() => {
      const l = selectedLayer();
      if (!l) return;
      if (mode === "left") l.x = 0;
      if (mode === "center") l.x = (doc.item.width - l.width) / 2;
      if (mode === "right") l.x = doc.item.width - l.width;
      if (mode === "top") l.y = 0;
      if (mode === "middle") l.y = (doc.item.height - l.height) / 2;
      if (mode === "bottom") l.y = doc.item.height - l.height;
    });
    $("align-layer").value = "";
  };
  $("zoom").onchange = () => {
    zoom = Number($("zoom").value);
    draw();
  };
  $("guides").onchange = drawGuides;
  const coords = (event) => {
    const b = $("canvas").getBoundingClientRect();
    return {
      x: ((event.clientX - b.left) * doc.item.width) / b.width,
      y: ((event.clientY - b.top) * doc.item.height) / b.height,
    };
  };
  $("canvas").onpointerdown = (event) => {
    if (blocked || !doc) return;
    const point = coords(event),
      hit = hitTest(current(), point.x, point.y);
    selected = hit?.id || null;
    render();
    if (!hit) return;
    $("canvas").setPointerCapture(event.pointerId);
    gesture = {
      before: snapshot(),
      point,
      layer: clone(hit),
      resize:
        Math.hypot(point.x - hit.x - hit.width, point.y - hit.y - hit.height) <
        12 / zoom,
      moved: false,
    };
  };
  $("canvas").onpointermove = (event) => {
    if (!gesture) return;
    const point = coords(event),
      l = selectedLayer(),
      dx = point.x - gesture.point.x,
      dy = point.y - gesture.point.y;
    if (!l) return;
    if (gesture.resize) {
      l.width = Math.max(2, gesture.layer.width + dx);
      l.height = Math.max(2, gesture.layer.height + dy);
    } else {
      l.x = gesture.layer.x + dx;
      l.y = gesture.layer.y + dy;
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
  $("canvas").onpointerup = endGesture;
  $("canvas").onpointercancel = endGesture;
  $("canvas").addEventListener("keydown", (event) => {
    if (blocked) return;
    const l = selectedLayer();
    if (!l) return;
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
    if (!doc || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      $(event.shiftKey ? "redo" : "undo").click();
    }
  });
  async function preview() {
    await document.fonts.ready;
    images = await loadImages(assets);
    const c = $("preview-canvas"),
      scale = Math.min(2, 650 / doc.item.width);
    c.width = Math.round(doc.item.width * scale);
    c.height = Math.round(doc.item.height * scale);
    paintPage(c.getContext("2d"), doc, current(), images, scale);
    $("export-dimensions").textContent =
      `${current().name} preview · Each PMD: ${mm(doc.item.width).toFixed(2)} × ${mm(doc.item.height).toFixed(2)} mm (${Math.round(doc.item.width * 20)} × ${Math.round(doc.item.height * 20)} twips). ${doc.pages.length} page(s).`;
    $("export-status").textContent = "";
    $("preview-dialog").showModal();
  }
  $("preview").onclick = () => preview().catch((e) => message(e.message));
  $("export").onclick = () => preview().catch((e) => message(e.message));
  $("confirm-export").onclick = async () => {
    const button = $("confirm-export");
    button.disabled = true;
    try {
      await saver.flush();
      const result = await exportProject(
        snapshot(),
        new Map(assets),
        (s) => ($("export-status").textContent = s),
      );
      downloadBlob(result.blob, result.filename);
      $("export-status").textContent =
        `Downloaded ${result.entries.length} PMD page(s). Your editable draft is still here.`;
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
  const query = new URLSearchParams(location.search);
  try {
    if (query.has("project")) {
      const data = await loadDraft(query.get("project"));
      await openProject(data.doc, data.assets, true);
    } else {
      await renderDrafts();
      if (query.has("template")) selectPreset(query.get("template"));
    }
  } catch (error) {
    message(error.message);
    await renderDrafts();
  }
  loadCatalog(presets)
    .then((designs) => {
      if (!designs.length) return;
      $("designs").hidden = false;
      for (const design of designs) {
        const button = document.createElement("button");
        button.textContent = `Start ${design.id}`;
        button.onclick = async () => {
          const d = draftFromDesign(design, presets),
            data = await importBackup(
              new File(
                [
                  JSON.stringify({
                    format: "pmd-studio-backup",
                    version: 1,
                    document: d,
                    assets: design.assets || {},
                  }),
                ],
                "design.json",
              ),
              presets,
            );
          await openProject(data.doc, data.assets);
        };
        $("design-list").append(button);
      }
    })
    .catch(() => {});
}
