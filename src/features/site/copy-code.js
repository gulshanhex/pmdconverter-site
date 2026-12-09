export function initCopyCode() {
  document.querySelectorAll('pre > code').forEach(code => {
    const pre = code.parentElement;
    if (!pre || pre.dataset.copyReady) return;
    pre.dataset.copyReady = 'true';
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'copy-code-button'; button.textContent = 'Copy';
    button.addEventListener('click', async () => {
      await navigator.clipboard.writeText(code.textContent || '');
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = 'Copy'; }, 1200);
    });
    pre.append(button);
  });
}
