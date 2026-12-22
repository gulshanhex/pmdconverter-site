export function initAppControls() {
  if (document.querySelector('meta[name="pmd-runtime"]')?.content === 'installed') return;
  const root = document.querySelector('[data-app-controls]');
  if (!root || root.dataset.initialized) return;
  const install = root.querySelector('[data-app-install]');
  const update = root.querySelector('[data-app-update]');
  const status = root.querySelector('[data-app-status]');
  if (!install || !update || !status) return;
  root.dataset.initialized = 'true';

  const displayModes = [matchMedia('(display-mode: standalone)'), matchMedia('(display-mode: window-controls-overlay)')];
  const supportsWorker = window.isSecureContext && 'serviceWorker' in navigator;
  // New Web Install API where available; otherwise use the one-shot native prompt.
  const supportsWebInstall = window.isSecureContext && typeof navigator.install === 'function';
  const installState = window.__pmdInstallState ?? { prompt: null, installed: false };
  let installing = false;
  let installNotice = '';
  let registration;
  let offeredUpdate;
  let restarting = false;
  let reloadStarted = false;
  let restartTimer;
  let updateError = '';
  let workerFailed = false;
  let lastCheck = 0;

  function sync() {
    const standalone = installState.installed || displayModes.some(mode => mode.matches) || navigator.standalone === true;
    const hideInstall = standalone || (!supportsWebInstall && !installState.prompt);
    if (hideInstall && document.activeElement === install) status.focus();
    install.hidden = hideInstall;
    if (installing) install.setAttribute('aria-disabled', 'true');
    else install.removeAttribute('aria-disabled');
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
      const editor=document.getElementById("studio-editor");
      const activeWork=document.body.classList.contains("has-loaded-pdf") || (editor && !editor.hidden);
      status.textContent = activeWork ? "Update ready. Save your work before restarting." : "Update ready. Restart when convenient.";
    } else if (installNotice) {
      status.textContent = installNotice;
    } else if (!standalone && !hideInstall) {
      status.textContent = 'Optional: install as an app';
    } else if (navigator.serviceWorker?.controller) {
      status.textContent = 'Ready offline';
    } else if (workerFailed || !supportsWorker) {
      status.textContent = 'Offline mode unavailable';
    } else {
      status.textContent = 'Preparing offline files…';
    }
    // Ordinary browsing does not need an always-visible app-status banner.
    root.hidden = !standalone && hideInstall && update.hidden && navigator.onLine && !installNotice && !updateError;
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
    installState.prompt = event;
    installNotice = '';
    sync();
  });
  window.addEventListener('appinstalled', () => {
    installState.prompt = null;
    installState.installed = true;
    installNotice = 'App installed.';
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
    if (installing || install.hidden) return;
    installing = true;
    installNotice = '';
    install.setAttribute('aria-disabled', 'true');
    try {
      if (supportsWebInstall) {
        // Browser-owned installation consent; call directly within the user click.
        await navigator.install();
        installState.installed = true;
        installState.prompt = null;
        installNotice = 'App installed or opened.';
      } else if (installState.prompt) {
        const event = installState.prompt;
        installState.prompt = null; // The event can only be used once.
        const result = await event.prompt();
        const choice = await (event.userChoice ?? result);
        if (choice?.outcome === 'accepted') installState.installed = true;
        installNotice = choice?.outcome === 'accepted' ? 'App installed.' : 'Installation canceled.';
      }
    } catch (error) {
      installNotice = error?.name === 'AbortError' ? 'Installation canceled.' : 'Browser could not start installation.';
    } finally {
      installing = false;
      sync();
      const notice = installNotice;
      setTimeout(() => { if (installNotice === notice) { installNotice = ''; sync(); } }, 3500);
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
  const observer = new MutationObserver(sync);
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  const editor=document.getElementById('studio-editor');
  if(editor)observer.observe(editor,{attributes:true,attributeFilter:['hidden']});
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
