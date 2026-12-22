export function initAppControls() {
  if (document.querySelector('meta[name="pmd-runtime"]')?.content === 'installed') return;
  const root = document.querySelector('[data-app-controls]');
  if (!root || root.dataset.initialized) return;
  const install = root.querySelector('[data-app-install]');
  const update = root.querySelector('[data-app-update]');
  const status = root.querySelector('[data-app-status]');
  // The dialog is a separate sibling of <main>, not a child of the app controls.
  const dialog = document.querySelector('[data-app-dialog]');
  if (!install || !update || !status) return;
  root.dataset.initialized = 'true';

  const displayModes = [matchMedia('(display-mode: standalone)'), matchMedia('(display-mode: window-controls-overlay)')];
  const supportsWorker = window.isSecureContext && 'serviceWorker' in navigator;
  let promptEvent;
  let registration;
  let offeredUpdate;
  let restarting = false;
  let reloadStarted = false;
  let restartTimer;
  let updateError = '';
  let installedHere = false;
  let workerFailed = false;
  let lastCheck = 0;

  function sync() {
    const standalone = installedHere || displayModes.some(mode => mode.matches) || navigator.standalone === true;
    install.hidden = standalone;
    const waiting = registration?.waiting;
    if (waiting) offeredUpdate = waiting;
    update.hidden = !waiting || !navigator.serviceWorker?.controller;
    if (restarting) update.hidden = false;
    update.disabled = restarting;
    update.textContent = restarting ? 'Updating…' : 'Restart to update';
    if (restarting) {
      status.textContent = 'Applying update. Restarting shortly…';
    } else if (updateError) {
      status.textContent = updateError;
    } else if (!navigator.onLine) {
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

  function showInstallHelp() {
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === 'function') {
      try { dialog.showModal(); return; } catch { /* Older browser fallback. */ }
    }
    dialog.setAttribute('open', '');
  }

  function reloadOnce() {
    if (reloadStarted) return;
    reloadStarted = true;
    clearTimeout(restartTimer);
    window.location.reload();
  }

  function updateFailed() {
    if (reloadStarted) return;
    clearTimeout(restartTimer);
    restarting = false;
    updateError = 'Update could not finish. Try again or reopen the app.';
    sync();
  }

  function checkForUpdate() {
    if (!registration || !navigator.onLine || restarting || Date.now() - lastCheck < 30_000) return;
    lastCheck = Date.now();
    registration.update().then(() => sync()).catch(() => sync());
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
  for (const mode of displayModes) {
    if (typeof mode.addEventListener === 'function') mode.addEventListener('change', sync);
    else mode.addListener?.(sync);
  }
  window.addEventListener('online', () => { updateError = ''; sync(); checkForUpdate(); });
  window.addEventListener('offline', sync);
  window.addEventListener('focus', checkForUpdate);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForUpdate();
  });

  install.addEventListener('click', async () => {
    if (!promptEvent) { showInstallHelp(); return; }
    const event = promptEvent;
    promptEvent = undefined;
    try {
      const result = await event.prompt();
      const choice = await (event.userChoice ?? result);
      installedHere = choice?.outcome === 'accepted';
      sync();
    } catch {
      showInstallHelp();
    }
  });

  update.addEventListener('click', () => {
    if (restarting) return;
    updateError = '';
    const target = registration?.waiting;
    if (!target) {
      // Another tab may have activated the worker while this button was visible.
      if (offeredUpdate && (offeredUpdate.state === 'activated' || registration?.active === offeredUpdate)) {
        reloadOnce();
      } else {
        sync();
        checkForUpdate();
      }
      return;
    }
    restarting = true;
    sync();
    const onStateChange = () => {
      if (!restarting) return;
      if (target.state === 'activated') reloadOnce();
      else if (target.state === 'redundant') updateFailed();
    };
    target.addEventListener('statechange', onStateChange);
    restartTimer = setTimeout(() => {
      if (target.state === 'activated' || (registration?.active === target && navigator.serviceWorker.controller === target)) reloadOnce();
      else updateFailed();
    }, 15_000);
    try {
      target.postMessage({ type: 'PMD_ACTIVATE_UPDATE' });
      onStateChange();
    } catch {
      updateFailed();
    }
  });

  root.hidden = false;
  sync();
  if (!supportsWorker) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (restarting) reloadOnce();
    else sync();
  });
  navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then((result) => {
    registration = result;
    const watch = (worker) => {
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !navigator.serviceWorker.controller) workerFailed = true;
        // On some browsers registration.waiting is set after the installed state event.
        sync();
        setTimeout(sync, 0);
      });
    };
    watch(result.installing);
    result.addEventListener('updatefound', () => watch(result.installing));
    sync();
    checkForUpdate();
  }).catch(() => {
    workerFailed = true;
    sync();
  });
}
