import { getInfoEntry } from './help-content.js';

export function syncInfoButtonAttrs(root = document) {
  root.querySelectorAll(".info-btn[data-info]").forEach(btn => {
    if (!btn.hasAttribute("aria-expanded")) btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "floating-info-popover");
    btn.setAttribute("aria-haspopup", "dialog");
  });
}

export function setupFloatingInfoPopovers() {
  const pop = document.getElementById("floating-info-popover");
  const titleEl = document.getElementById("popover-title");
  const bodyEl = document.getElementById("popover-body");
  const closeBtn = document.getElementById("popover-close");
  if (!pop || !titleEl || !bodyEl) return;
  syncInfoButtonAttrs(document);
  if (pop.dataset.bound === "true") return;
  pop.dataset.bound = "true";

  let activeBtn = null;
  let pinnedBtn = null;
  let closeTimer = null;

  function clearCloseTimer() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  }

  function positionPopover(btn) {
    if (!btn || !btn.isConnected || pop.dataset.open !== "true") return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = btn.getBoundingClientRect();

    if (rect.bottom < 0 || rect.top > vh || rect.right < 0 || rect.left > vw) {
      closePopover();
      return;
    }

    const margin = 12;
    const gap = 10;
    const topMin = rect.top < 66 ? Math.max(margin, rect.bottom + 8) : 72;
    const popW = pop.offsetWidth || Math.min(356, vw - margin * 2);
    const popH = Math.min(pop.scrollHeight || 180, 410, vh - margin * 2);

    let left;
    let top;

    const fitsRight = rect.right + gap + popW <= vw - margin;
    const fitsLeft = rect.left - gap - popW >= margin;
    const allowSide = vw >= 640 && (fitsRight || fitsLeft);

    if (allowSide && !btn.closest(".topbar")) {
      left = fitsRight ? rect.right + gap : rect.left - gap - popW;
      top = Math.min(vh - popH - margin, Math.max(topMin, rect.top - 16));
    } else {
      left = Math.min(vw - popW - margin, Math.max(margin, rect.left + rect.width / 2 - popW / 2));
      if (rect.bottom + gap + popH <= vh - margin) {
        top = rect.bottom + gap;
      } else {
        top = Math.max(margin, rect.top - gap - popH);
      }
    }

    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
  }

  function openPopover(btn, pin = false) {
    const entry = getInfoEntry(btn.dataset.info);
    if (!entry) return;

    clearCloseTimer();

    if (activeBtn && activeBtn !== btn) {
      activeBtn.classList.remove("is-active");
      activeBtn.setAttribute("aria-expanded", "false");
    }

    activeBtn = btn;
    if (pin) pinnedBtn = btn;
    btn.classList.add("is-active");
    btn.setAttribute("aria-expanded", "true");

    titleEl.textContent = entry.title;
    bodyEl.innerHTML = entry.html;
    pop.scrollTop = 0;
    pop.dataset.open = "true";
    pop.setAttribute("aria-hidden", "false");
    if ("inert" in pop) pop.inert = false;

    positionPopover(btn);
    requestAnimationFrame(() => positionPopover(btn));
  }

  function closePopover(restoreFocus = false) {
    clearCloseTimer();
    const target = activeBtn;
    if (activeBtn) {
      activeBtn.classList.remove("is-active");
      activeBtn.setAttribute("aria-expanded", "false");
    }
    activeBtn = null;
    pinnedBtn = null;
    pop.dataset.open = "false";
    pop.setAttribute("aria-hidden", "true");
    if ("inert" in pop) pop.inert = true;
    if (restoreFocus && target && target.isConnected) {
      target.focus();
    }
  }

  function scheduleClose(delayMs = 180) {
    if (pinnedBtn) return;
    clearCloseTimer();
    closeTimer = setTimeout(() => {
      if (!pinnedBtn) closePopover(false);
    }, delayMs);
  }

  document.addEventListener("mouseover", ev => {
    const btn = ev.target.closest?.(".info-btn[data-info]");
    if (!btn || (ev.relatedTarget && btn.contains(ev.relatedTarget))) return;
    if (pinnedBtn && pinnedBtn !== btn) return;
    openPopover(btn, false);
  });

  document.addEventListener("mouseout", ev => {
    const btn = ev.target.closest?.(".info-btn[data-info]");
    if (!btn || (ev.relatedTarget && (btn.contains(ev.relatedTarget) || pop.contains(ev.relatedTarget)))) return;
    scheduleClose(180);
  });

  document.addEventListener("click", ev => {
    const btn = ev.target.closest?.(".info-btn[data-info]");
    if (btn) {
      ev.preventDefault();
      ev.stopPropagation();
      if (pinnedBtn === btn && pop.dataset.open === "true") {
        closePopover(true);
      } else {
        openPopover(btn, true);
        requestAnimationFrame(() => {
          if (pinnedBtn === btn) closeBtn?.focus({ preventScroll: true });
        });
      }
      return;
    }
    if (pop.dataset.open === "true" && !pop.contains(ev.target)) {
      closePopover(false);
    }
  });

  pop.addEventListener("mouseenter", clearCloseTimer);
  pop.addEventListener("mouseleave", () => scheduleClose(160));
  pop.addEventListener("click", ev => ev.stopPropagation());

  if (closeBtn) {
    closeBtn.addEventListener("click", ev => {
      ev.stopPropagation();
      closePopover(true);
    });
  }

  document.addEventListener("keydown", ev => {
    if (ev.key === "Escape" && pop.dataset.open === "true") {
      ev.preventDefault();
      closePopover(true);
    }
  });

  const reposition = () => {
    if (pop.dataset.open === "true" && activeBtn) {
      positionPopover(activeBtn);
    }
  };
  window.addEventListener("scroll", reposition, { passive: true });
  window.addEventListener("resize", reposition, { passive: true });
}
