/** Contextual editing actions, shared by right-click and the visible touch button. */
export function createQuickActions({ trigger, getGroups }) {
  const menu = document.createElement('div');
  menu.id = 'studio-quick-menu';
  menu.className = 'studio-quick-menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', 'Studio quick actions');
  menu.hidden = true;
  document.body.append(menu);
  let returnFocus;
  function close(restore = false) {
    if (menu.hidden) return;
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restore && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  }
  function open({ x, y, focus = trigger } = {}) {
    close();
    returnFocus = focus;
    menu.replaceChildren();
    const bar = document.createElement('div');
    bar.className = 'studio-quick-bar';
    const caption = document.createElement('strong');
    caption.textContent = 'Quick actions';
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'studio-quick-close';
    dismiss.setAttribute('role', 'menuitem');
    dismiss.setAttribute('aria-label', 'Close quick actions');
    dismiss.textContent = '×';
    dismiss.onclick = () => close(true);
    bar.append(caption, dismiss);
    menu.append(bar);
    for (const { label, actions } of getGroups()) {
      if (!actions.length) continue;
      const group = document.createElement('div');
      group.className = 'studio-quick-group';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', label);
      const heading = document.createElement('div');
      heading.className = 'studio-quick-heading';
      heading.textContent = label;
      group.append(heading);
      for (const action of actions) {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('role', 'menuitem');
        button.dataset.action = action.id;
        button.textContent = action.label;
        button.disabled = Boolean(action.disabled);
        if (action.danger) button.className = 'studio-quick-danger';
        button.onclick = () => { close(true); action.run(); };
        group.append(button);
      }
      menu.append(group);
    }
    menu.hidden = false;
    menu.scrollTop = 0;
    const anchor = trigger.getBoundingClientRect();
    const width = menu.offsetWidth, height = menu.offsetHeight;
    menu.style.left = `${Math.max(8, Math.min(x ?? anchor.left, innerWidth - width - 8))}px`;
    menu.style.top = `${Math.max(8, Math.min(y ?? anchor.bottom + 6, innerHeight - height - 8))}px`;
    trigger.setAttribute('aria-expanded', 'true');
    menu.querySelector('button[data-action]:not(:disabled)')?.focus({ preventScroll: true });
  }
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); return; }
    if (event.key === 'Tab') { close(); return; }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = [...menu.querySelectorAll('button:not(:disabled)')];
    const i = items.indexOf(document.activeElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (i + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  });
  document.addEventListener('pointerdown', event => {
    if (!menu.contains(event.target) && !trigger.contains(event.target)) close();
  });
  document.addEventListener('scroll', event => { if (!menu.contains(event.target)) close(); }, true);
  window.addEventListener('resize', () => close());
  trigger.onclick = () => menu.hidden ? open() : close(true);
  return { open, close };
}
