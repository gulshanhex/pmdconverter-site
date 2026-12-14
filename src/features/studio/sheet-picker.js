import { TEMPLATE_CATALOG, TEMPLATE_USE_CASES } from "../converter/template-catalog.js";

export function initSheetPicker() {
  const picker = document.getElementById("studio-sheet-picker");
  const options = [...picker.querySelectorAll("[data-sheet-preview]")];
  const paper = document.getElementById("studio-sheet-paper");
  const grid = document.getElementById("studio-sheet-grid");
  const all = document.getElementById("studio-see-sheets");

  function preview(button) {
    const preset = TEMPLATE_CATALOG.find(p => p.slug === button.dataset.sheetPreview);
    const width = preset.w / 1440 * 25.4;
    const height = preset.h / 1440 * 25.4;
    const compact = window.matchMedia("(max-width: 540px)").matches;
    const scale = Math.min((compact ? 105 : 168) / width, (compact ? 145 : 190) / height);
    paper.style.width = width * scale + "px";
    paper.style.height = height * scale + "px";
    document.getElementById("studio-sheet-preview-name").textContent = preset.name;
    document.getElementById("studio-sheet-preview-size").textContent =
      width.toFixed(1) + " × " + height.toFixed(1) + " mm";
    document.getElementById("studio-sheet-preview-use").textContent =
      TEMPLATE_USE_CASES[preset.file] || "";
    for (const option of options)
      option.classList.toggle("is-previewed", option === button);
  }

  for (const option of options) {
    option.addEventListener("pointerenter", () => preview(option));
    option.addEventListener("focus", () => preview(option));
  }
  preview(options[0]);
  window.addEventListener("resize", () => preview(picker.querySelector(".is-previewed") || options[0]));

  all.onclick = () => {
    grid.hidden = !grid.hidden;
    all.setAttribute("aria-expanded", String(!grid.hidden));
    all.textContent = grid.hidden ? "See all" : "Show less";
    picker.open = false;
  };
  document.addEventListener("pointerdown", event => {
    if (!picker.contains(event.target)) picker.open = false;
  });
  picker.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      picker.open = false;
      picker.querySelector("summary").focus();
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const index = options.indexOf(document.activeElement);
      const next = event.key === "ArrowDown" ? index + 1 : index < 0 ? options.length - 1 : index - 1;
      picker.open = true;
      options[(next + options.length) % options.length].focus();
    }
  });
}
