import { dom } from './session.js';
import { setShellOpen } from './collapse-shell.js';

export function setProgress(pct, label) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  setShellOpen(dom.progressShell, true);
  dom.progressFill.style.width = `${clamped}%`;
  dom.progressPct.textContent = `${clamped}%`;
  dom.progressTrack.setAttribute("aria-valuenow", String(clamped));
  if (label) dom.progressLabel.textContent = label;
}

export function hideProgress() {
  setShellOpen(dom.progressShell, false);
  dom.progressFill.style.width = "0%";
  dom.progressPct.textContent = "0%";
}
