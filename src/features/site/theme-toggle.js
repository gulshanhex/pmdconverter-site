/** Initializes the Light/Dark theme toggle button and persists preference locally. */
export function initThemeToggle() {
  const button = document.querySelector('#theme-toggle');
  if (!button || button.dataset.bound === 'true') return;
  button.dataset.bound = 'true';

  const root = document.documentElement;
  const sync = () => button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  sync();

  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('pdf-pmd-theme', root.dataset.theme);
    } catch {
      // Ignore storage failures in restricted browsing contexts
    }
    sync();
  });
}
