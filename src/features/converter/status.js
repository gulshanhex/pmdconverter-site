import { dom } from './session.js';
import { setShellOpen } from './collapse-shell.js';

/** Updates the global status banner message, style, and spinner state. */
export function setStatus(message, type = "info", spinning = false) {
  if (!message) {
    setShellOpen(dom.statusShell, false);
    dom.statusSpinner.hidden = true;
    dom.statusBanner.classList.remove("is-error", "is-success");
    return;
  }
  setShellOpen(dom.statusShell, true);
  dom.statusBanner.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
  dom.statusBanner.classList.toggle("is-error", type === "error");
  dom.statusBanner.classList.toggle("is-success", type === "success");
  dom.statusSpinner.hidden = !spinning;
  dom.statusText.textContent = message;
}
