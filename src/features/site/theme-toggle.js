/** Initializes the Light/Dark theme toggle button and persists preference locally. */
export function initThemeToggle() {
  const button = document.querySelector('#theme-toggle');
  if (!button || button.dataset.bound === 'true') return;
  button.dataset.bound = 'true';

  const root = document.documentElement;
  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    button.setAttribute('title', dark ? 'Switch to light theme' : 'Switch to dark theme');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0c1117' : '#ffffff');
  };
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
