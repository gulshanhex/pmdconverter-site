import { TEMPLATE_CATALOG, TEMPLATE_CATEGORIES } from './template-catalog.js';
import { twipsToMm } from './session.js';
import { syncInfoButtonAttrs } from './help-popover.js';

export function renderTemplateGrid(container, filter = "all") {
  if (!container) return;
  container.innerHTML = "";
  const catsToShow = filter === "all" ? ["print", "magazine", "screen"] : [filter];

  for (const catKey of catsToShow) {
    const catMeta = TEMPLATE_CATEGORIES[catKey];
    const items = TEMPLATE_CATALOG.filter(t => t.cat === catKey);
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
        <span class="template-group-count">${items.length} presets</span>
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
      const mmW = twipsToMm(tpl.w).toFixed(0);
      const mmH = twipsToMm(tpl.h).toFixed(0);
      const ptW = (tpl.w / 20).toFixed(0);
      const ptH = (tpl.h / 20).toFixed(0);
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
            <span class="template-cat"></span>
            <button type="button" class="info-btn info-btn-sm" aria-label="Details about ${tpl.name}" aria-expanded="false">
              <svg class="md3-icon" width="14" height="14"><use href="#md3-info"/></svg>
            </button>
          </div>
        </div>
        <div class="template-dims">${mmW} × ${mmH} mm · ${ptW} × ${ptH} pt</div>
        <div class="template-card-footer">
          <a class="chip-mini" href="/pmd-design-studio/?template=${tpl.slug}">Start designing</a>
          <span class="template-twips">${tpl.w}, ${tpl.h} twips</span>
          <a class="tpl-dl-icon-btn" href="${dlUrl}" download="${tpl.slug}-pagemaker-7.pmd" aria-label="Download ${tpl.name} blank .pmd" title="Download ${tpl.name} (.pmd)">
            <svg class="md3-icon" width="16" height="16" aria-hidden="true"><use href="#md3-download"/></svg>
          </a>
        </div>
      `;
      card.querySelector("h4 a").textContent = tpl.name;
      card.querySelector(".template-cat").textContent = catMeta.badge;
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

  templateFilters.forEach(btn => {
    btn.addEventListener("click", () => {
      templateFilters.forEach(b => b.classList.toggle("is-active", b === btn));
      renderTemplateGrid(templateGrid, btn.dataset.tplFilter);
      syncInfoButtonAttrs(templateGrid);
    });
  });

  syncInfoButtonAttrs(document);
}
