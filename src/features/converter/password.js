import { dom, state } from './session.js';
import { setStatus } from './status.js';
import { setShellOpen } from './collapse-shell.js';

export function promptPdfPassword(filename, isRetry) {
  return new Promise((resolve, reject) => {
    state.pendingPasswordResolve = resolve;
    state.pendingPasswordReject = reject;
    setShellOpen(dom.passwordShell, true);
    dom.passwordMessage.textContent = isRetry
      ? `Incorrect password for "${filename}". Please try again.`
      : `"${filename}" is password-protected. Enter the password to unlock it locally.`;
    dom.passwordInput.value = "";
    dom.passwordInput.focus();
  });
}

export function closePasswordPrompt(cancelReason) {
  setShellOpen(dom.passwordShell, false);
  dom.passwordInput.value = "";
  if (cancelReason) {
    state.isOpening = false;
  }
  if (cancelReason && state.pendingPasswordReject) {
    const rej = state.pendingPasswordReject;
    state.pendingPasswordResolve = null;
    state.pendingPasswordReject = null;
    rej(new Error(cancelReason));
  }
}

export function bindPassword(onCancel) {
  dom.passwordBox.addEventListener("submit", ev => {
    ev.preventDefault();
    if (state.pendingPasswordResolve) {
      const res = state.pendingPasswordResolve;
      const pw = dom.passwordInput.value;
      state.pendingPasswordResolve = null;
      state.pendingPasswordReject = null;
      setShellOpen(dom.passwordShell, false);
      res(pw);
    }
  });

  dom.passwordCancel.addEventListener("click", () => {
    onCancel();
    closePasswordPrompt("Password unlock cancelled.");
    setStatus("Password unlock cancelled.", "error");
  });
}
