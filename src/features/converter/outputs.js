import { dom, state } from './session.js';
import { setShellOpen } from './collapse-shell.js';

/** Revokes generated PMD/ZIP object URLs and resets the results container. */
export function revokeOutputs() {
  for (const url of state.outputUrls) {
    URL.revokeObjectURL(url);
  }
  state.outputUrls = [];
  state.lastZipBlob = null;
  state.lastZipName = "";
  dom.resultsList.innerHTML = "";
  setShellOpen(dom.resultsShell, false);
  dom.downloadZipBtn.hidden = true;
}
