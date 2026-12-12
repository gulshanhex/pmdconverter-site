export function setupAccordion() {
  const faqFilters = Array.from(document.querySelectorAll("[data-faq-filter]"));
  const faqItems = Array.from(document.querySelectorAll(".accordion-item[data-faq-cat]"));
  const toggleAllFaq = document.getElementById("toggle-all-faq");
  const toggleAllFaqLabel = document.getElementById("toggle-all-faq-label");
  const faqTriggers = Array.from(document.querySelectorAll(".accordion-trigger"));
  if (!faqTriggers.length) return;

  let allOpen = false;
  let activeFilter = "all";

  function visibleItems() {
    return faqItems.filter(item => !item.hidden);
  }

  function syncExpandLabel() {
    const vis = visibleItems();
    const anyClosed = vis.some(item => item.querySelector(".accordion-trigger")?.getAttribute("aria-expanded") !== "true");
    allOpen = vis.length > 0 && !anyClosed;
    if (toggleAllFaqLabel) {
      toggleAllFaqLabel.textContent = allOpen ? "Collapse all" : "Expand all";
    }
  }

  faqTriggers.forEach(btn => {
    const panel = btn.closest(".accordion-item")?.querySelector(".accordion-panel");
    if (!panel) return;
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      panel.classList.toggle("is-open", !expanded);
      panel.hidden = expanded;
      panel.inert = expanded;
      panel.setAttribute("aria-hidden", String(expanded));
      syncExpandLabel();
    });
  });

  faqFilters.forEach(chip => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.faqFilter || "all";
      faqFilters.forEach(c => c.classList.toggle("is-active", c === chip));
      faqItems.forEach(item => {
        item.hidden = activeFilter !== "all" && item.dataset.faqCat !== activeFilter;
      });
      syncExpandLabel();
    });
  });

  if (toggleAllFaq) {
    toggleAllFaq.addEventListener("click", () => {
      allOpen = !allOpen;
      visibleItems().forEach(item => {
        const btn = item.querySelector(".accordion-trigger");
        const panel = item.querySelector(".accordion-panel");
        if (!btn || !panel) return;
        btn.setAttribute("aria-expanded", String(allOpen));
        panel.classList.toggle("is-open", allOpen);
        panel.hidden = !allOpen;
        panel.inert = !allOpen;
        panel.setAttribute("aria-hidden", String(!allOpen));
      });
      if (toggleAllFaqLabel) {
        toggleAllFaqLabel.textContent = allOpen ? "Collapse all" : "Expand all";
      }
    });
  }
}
