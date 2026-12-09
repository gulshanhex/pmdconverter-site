export function initAppControls() {
  if (document.querySelector('meta[name="pmd-runtime"]')?.content === 'installed') return;
  const root = document.querySelector('[data-app-controls]');
  if (!root) return;
  const install = root.querySelector('[data-app-install]');
  const update = root.querySelector('[data-app-update]');
  const status = root.querySelector('[data-app-status]');
  const dialog = root.querySelector('[data-app-dialog]');
  const displayMode = matchMedia('(display-mode: standalone)');
  const supportsWorker = window.isSecureContext && 'serviceWorker' in navigator;
  let promptEvent;
  let registration;
  let approvedReload = false;
  let installedHere = false;
  let workerFailed = false;

  function sync() {
    const standalone = installedHere || displayMode.matches || navigator.standalone === true;
    install.hidden = standalone;
    update.hidden = !registration?.waiting || !navigator.serviceWorker?.controller;
    if (!navigator.onLine) {
      status.textContent = navigator.serviceWorker?.controller ? 'Offline mode' : 'Offline setup not finished';
    } else if (!update.hidden) {
      status.textContent = 'Update ready. Save your work before restarting.';
    } else if (navigator.serviceWorker?.controller) {
      status.textContent = 'Ready offline';
    } else if (workerFailed || !supportsWorker) {
      status.textContent = 'Offline mode unavailable';
    } else {
      status.textContent = 'Preparing offline files…';
    }
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    promptEvent = event;
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = undefined;
    installedHere = true;
    sync();
  });
  displayMode.addEventListener('change', sync);
  window.addEventListener('online', sync);
  window.addEventListener('offline', sync);
  install.addEventListener('click', async () => {
    if (!promptEvent) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      return;
    }
    const event = promptEvent;
    promptEvent = undefined;
    try {
      await event.prompt();
      const choice = await event.userChoice;
      installedHere = choice.outcome === 'accepted';
      sync();
    } catch {
      if (typeof dialog.showModal === 'function') dialog.showModal();
    }
  });
  update.addEventListener('click', () => {
    if (!registration?.waiting) return;
    approvedReload = true;
    registration.waiting.postMessage({ type: 'PMD_ACTIVATE_UPDATE' });
  });

  root.hidden = false;
  sync();
  if (!supportsWorker) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (approvedReload) window.location.reload();
    else sync();
  });
  navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then((result) => {
    registration = result;
    const watch = (worker) => {
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !navigator.serviceWorker.controller) workerFailed = true;
        sync();
      });
    };
    watch(result.installing);
    result.addEventListener('updatefound', () => watch(result.installing));
    sync();
  }).catch(() => {
    workerFailed = true;
    sync();
  });
}
