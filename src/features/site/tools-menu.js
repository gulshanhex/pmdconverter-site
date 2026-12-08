/** Manages the navbar Tools dropdown menu with accessible keyboard and outside-click behavior. */
export function initToolsMenu() {
  const trigger = document.getElementById('tools-menu-btn');
  const menu = document.getElementById('tools-dropdown-menu');
  if (!trigger || !menu || trigger.dataset.bound === 'true') return;
  trigger.dataset.bound = 'true';

  function setOpen(open) {
    trigger.setAttribute('aria-expanded', String(open));
    menu.dataset.open = String(open);
    menu.inert = !open;
  }

  trigger.addEventListener('click', ev => {
    ev.stopPropagation();
    setOpen(menu.inert);
  });

  menu.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && !menu.inert) {
      setOpen(false);
      trigger.focus();
    }
  });

  document.addEventListener('click', ev => {
    if (ev.target instanceof Node && !menu.contains(ev.target) && !trigger.contains(ev.target)) {
      setOpen(false);
    }
  });
}
