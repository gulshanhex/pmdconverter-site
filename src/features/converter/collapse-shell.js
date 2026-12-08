/** Opens or collapses an animated `.collapse-shell` region while syncing `aria-hidden` and `inert`. */
export function setShellOpen(shell, open) {
  if (!shell) return;
  shell.dataset.open = open ? "true" : "false";
  shell.setAttribute("aria-hidden", String(!open));
  if ("inert" in shell) {
    shell.inert = !open;
  }
}
