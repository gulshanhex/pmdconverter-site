import { TEMPLATE_CATALOG, TEMPLATE_CATEGORIES } from './template-catalog.js';
import { twipsToMm } from './session.js';
import { syncInfoButtonAttrs } from './help-popover.js';

export function renderTemplateGrid(container, filter = "all", showAll = container?.dataset.expanded === "true") {
  if (!container) return;
  container.innerHTML = "";
  const catsToShow = filter === "all" ? ["print", "magazine", "screen"] : [filter];

  let remaining = showAll ? Number.POSITIVE_INFINITY : 3;
  for (const catKey of catsToShow) {
    const catMeta = TEMPLATE_CATEGORIES[catKey];
    const allItems = TEMPLATE_CATALOG.filter(t => t.cat === catKey);
    const items = showAll ? allItems : allItems.slice(0, remaining);
    remaining -= items.length;
    if (!catMeta || !items.length) continue;

    const group = document.createElement("section");
    group.className = "template-group";
    group.setAttribute("aria-label", catMeta.title);

    const head = document.createElement("div");
    head.className = "template-group-head";
    head.innerHTML = `
      <div class="template-group-title">
        <svg class="md3-icon section-head-icon" width="20" height="20"><use href="#${catMeta.headerIcon}"/></svg>
        <h3>${catMeta.title}</h3>
        <span class="template-group-count">${items.length === allItems.length ? items.length : items.length + " of " + allItems.length} presets</span>
        <button type="button" class="info-btn info-btn-sm" data-info="${catMeta.infoKey}" aria-label="Info about ${catMeta.title} templates" aria-expanded="false">
          <svg class="md3-icon" width="14" height="14"><use href="#md3-info"/></svg>
        </button>
      </div>
      <p class="template-group-desc">${catMeta.desc}</p>
    `;

    const grid = document.createElement("div");
    grid.className = "template-grid";
    for (const tpl of items) {
      const card = document.createElement("article");
      card.className = "template-card";
      const mmW = twipsToMm(tpl.w).toFixed(1).replace(/\.0$/, '');
      const mmH = twipsToMm(tpl.h).toFixed(1).replace(/\.0$/, '');
      const cardIcon = tpl.file.includes("compact-disc") ? "md3-album" : catMeta.cardIcon;
      const pageUrl = `/pagemaker-7-blank-templates/${tpl.slug}/`;
      const dlUrl = `/downloads/templates/${tpl.slug}.pmd`;

      card.innerHTML = `
        <div class="template-card-top">
          <div class="template-card-title">
            <svg class="md3-icon template-card-icon" width="18" height="18"><use href="#${cardIcon}"/></svg>
            <h4><a class="template-card-link" href="${pageUrl}"></a></h4>
          </div>
          <div class="template-card-actions">
            <button type="button" class="info-btn info-btn-sm" aria-label="Details about ${tpl.name}" aria-expanded="false">
              <svg class="md3-icon" width="14" height="14"><use href="#md3-info"/></svg>
            </button>
          </div>
        </div>
        <div class="template-dims">${mmW} × ${mmH} mm</div>
        <div class="template-card-footer">
          <a class="template-design-btn" href="/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?template=${tpl.slug}" aria-label="Design with ${tpl.name}">Design</a>
          <a class="tpl-dl-icon-btn" href="${dlUrl}" download="${tpl.slug}-pagemaker-7.pmd" aria-label="Download ${tpl.name} blank .pmd" title="Download ${tpl.name} (.pmd)">
            <svg class="md3-icon" width="16" height="16" aria-hidden="true"><use href="#md3-download"/></svg><span>Download</span>
          </a>
        </div>
      `;
      card.querySelector("h4 a").textContent = tpl.name;
      card.querySelector(".info-btn").dataset.info = `tpl:${tpl.file}`;
      grid.appendChild(card);
    }

    group.append(head, grid);
    container.appendChild(group);
  }
}

export function bindTemplateFilters() {
  const templateGrid = document.getElementById("template-grid");
  const templateFilters = Array.from(document.querySelectorAll("[data-tpl-filter]"));
  const expandButton = document.querySelector("[data-template-expand]");
  if (!templateGrid) return;

  function renderCurrent(filter = "all") {
    renderTemplateGrid(templateGrid, filter, templateGrid.dataset.expanded === "true");
    syncInfoButtonAttrs(templateGrid);
    if (expandButton) {
      const expanded = templateGrid.dataset.expanded === "true";
      expandButton.setAttribute("aria-expanded", String(expanded));
      expandButton.textContent = expanded ? "Show fewer templates" : "Show all " + TEMPLATE_CATALOG.length + " templates";
      expandButton.hidden = filter !== "all";
    }
  }

  expandButton?.addEventListener("click", () => {
    templateGrid.dataset.expanded = String(templateGrid.dataset.expanded !== "true");
    renderCurrent(templateFilters.find(b => b.classList.contains("is-active"))?.dataset.tplFilter || "all");
  });

  templateFilters.forEach(btn => {
    btn.addEventListener("click", () => {
      templateFilters.forEach(b => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      templateGrid.dataset.expanded = "true";
      renderCurrent(btn.dataset.tplFilter);
    });
  });

  renderCurrent("all");
}
