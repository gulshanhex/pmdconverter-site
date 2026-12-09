/** Initializes the responsive mobile navigation drawer and Escape/outside-click closing. */
export function initMobileNav() {
  const menu = document.getElementById('mobile-nav');
  const toggle = document.getElementById('menu-toggle');
  if (!menu || !toggle || toggle.dataset.bound === 'true') return;
  toggle.dataset.bound = 'true';

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.dataset.open = String(open);
    menu.inert = !open;
  }

  toggle.addEventListener('click', () => setOpen(menu.inert));
  menu.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.inert) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (event.target instanceof Node && !menu.contains(event.target) && !toggle.contains(event.target)) {
      setOpen(false);
    }
  });
  matchMedia('(min-width: 1281px)').addEventListener('change', () => setOpen(false));
}
