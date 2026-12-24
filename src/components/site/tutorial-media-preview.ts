// Enlarge annotated tutorial media without replacing its source or playback state.
// The original node (including existing loop controls) remains in the document.
const tutorialFigures = Array.from(document.querySelectorAll<HTMLElement>('figure.compatibility-figure'));
const hoverCapable = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
const lang = document.documentElement.lang.toLowerCase();
const words = lang === 'hi' ? { open: 'बड़ा करके देखें', close: 'पूर्वावलोकन बंद करें', preview: 'बड़ा पूर्वावलोकन' } :
  lang === 'hi-latn' ? { open: 'Bada karke dekho', close: 'Preview band karo', preview: 'Bada preview' } :
  { open: 'Enlarge preview', close: 'Close preview', preview: 'Enlarged tutorial preview' };

interface TutorialMedia {
  figure: HTMLElement;
  media: HTMLImageElement | HTMLVideoElement;
  open: HTMLButtonElement;
  close: HTMLButtonElement;
  title: string;
}
interface PreviewState {
  item: TutorialMedia;
  mode: 'hover' | 'manual';
  placeholder: HTMLDivElement;
  trigger: HTMLElement;
  popover: boolean;
  restorePage?: () => void;
  oldRole: string | null;
  oldLabel: string | null;
  oldModal: string | null;
}
const items = new Map<HTMLElement, TutorialMedia>();
let active: PreviewState | null = null;
let pending: TutorialMedia | null = null;
let timer = 0;
let suppressed: TutorialMedia | null = null;
let lastX = 0;
let lastY = 0;

function resetPending() {
  if (timer) window.clearTimeout(timer);
  timer = 0;
  pending = null;
}
function within(rect: DOMRect, x: number, y: number) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}
function getItem(target: EventTarget | null) {
  if (!(target instanceof Element)) return null;
  const media = target.closest<HTMLImageElement | HTMLVideoElement>('img, video');
  if (!media) return null;
  const figure = media.closest<HTMLElement>('figure.compatibility-figure');
  const item = figure ? items.get(figure) : undefined;
  return item && item.media === media ? item : null;
}
function restoreAttribute(element: HTMLElement, name: string, value: string | null) {
  if (value === null) element.removeAttribute(name);
  else element.setAttribute(name, value);
}

// Only explicitly opened previews are modal/focus-managed. Hover never steals focus.
function activateManual(state: PreviewState, trigger: HTMLElement) {
  state.mode = 'manual';
  state.trigger = trigger;
  const { figure, close } = state.item;
  figure.setAttribute('aria-modal', 'true');
  // Keep the foreground panel interactive and make siblings under it inert.
  const inerted: HTMLElement[] = [];
  let node: HTMLElement | null = figure;
  while (node && node !== document.body) {
    const parent: HTMLElement | null = node.parentElement;
    if (!parent) break;
    for (const sibling of Array.from(parent.children)) {
      if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
        sibling.inert = true;
        inerted.push(sibling);
      }
    }
    node = parent;
  }
  const root = document.documentElement;
  const oldOverflow = root.style.overflow;
  const oldGutter = root.style.scrollbarGutter;
  root.style.scrollbarGutter = 'stable';
  root.style.overflow = 'hidden';
  state.restorePage = () => {
    for (const el of inerted) el.inert = false;
    root.style.overflow = oldOverflow;
    root.style.scrollbarGutter = oldGutter;
  };
  close.focus({ preventScroll: true });
}

function openPreview(item: TutorialMedia, mode: 'hover' | 'manual', trigger: HTMLElement = item.open) {
  resetPending();
  if (active?.item === item) {
    if (mode === 'manual' && active.mode !== 'manual') activateManual(active, trigger);
    return;
  }
  if (active) closePreview(false);
  const { figure } = item;
  const rect = figure.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const computed = window.getComputedStyle(figure);
  const placeholder = document.createElement('div');
  placeholder.className = 'tutorial-media-preview-placeholder';
  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.inert = true;
  Object.assign(placeholder.style, { height: rect.height + 'px', margin: computed.margin });
  figure.before(placeholder);
  const state: PreviewState = {
    item, mode, placeholder, trigger, popover: false,
    oldRole: figure.getAttribute('role'), oldLabel: figure.getAttribute('aria-label'), oldModal: figure.getAttribute('aria-modal'),
  };
  active = state;
  figure.setAttribute('role', 'dialog');
  figure.setAttribute('aria-label', words.preview + ': ' + item.title);
  figure.classList.add('tutorial-media-preview-open');
  item.open.setAttribute('aria-expanded', 'true');
  // Use the browser top layer where available; fixed positioning is a no-dependency fallback.
  if (typeof figure.showPopover === 'function') {
    try {
      figure.setAttribute('popover', 'manual');
      figure.showPopover();
      state.popover = true;
    } catch {
      figure.removeAttribute('popover');
    }
  }
  if (mode === 'manual') activateManual(state, trigger);
}
function closePreview(blockReopen = true) {
  resetPending();
  if (!active) return;
  const state = active;
  active = null;
  const { figure, open } = state.item;
  if (blockReopen) suppressed = state.item;
  state.restorePage?.();
  if (state.popover) {
    try { figure.hidePopover(); } catch { /* already closed */ }
    figure.removeAttribute('popover');
  }
  figure.classList.remove('tutorial-media-preview-open');
  restoreAttribute(figure, 'role', state.oldRole);
  restoreAttribute(figure, 'aria-label', state.oldLabel);
  restoreAttribute(figure, 'aria-modal', state.oldModal);
  open.setAttribute('aria-expanded', 'false');
  state.placeholder.remove();
  if (state.mode === 'manual' || figure.contains(document.activeElement)) {
    state.trigger.focus({ preventScroll: true });
  }
}

for (const [index, figure] of tutorialFigures.entries()) {
  const media = figure.querySelector<HTMLImageElement | HTMLVideoElement>('img, video');
  if (!media) continue;
  figure.id ||= 'tutorial-media-preview-' + (index + 1);
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'tutorial-media-preview-trigger';
  open.textContent = words.open;
  open.setAttribute('aria-controls', figure.id);
  open.setAttribute('aria-haspopup', 'dialog');
  open.setAttribute('aria-expanded', 'false');
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'tutorial-media-preview-close';
  close.textContent = words.close;
  const item: TutorialMedia = {
    figure, media, open, close,
    title: media.getAttribute('alt') || media.getAttribute('aria-label') || figure.querySelector('figcaption')?.textContent?.trim() || words.preview,
  };
  items.set(figure, item);
  const row = figure.querySelector<HTMLElement>('.compatibility-controls') || document.createElement('div');
  if (!row.parentElement) {
    row.className = 'compatibility-controls';
    const caption = figure.querySelector('figcaption');
    if (caption) caption.before(row);
    else figure.append(row);
  }
  row.append(open);
  figure.prepend(close);
  open.addEventListener('click', () => openPreview(item, 'manual', open));
  close.addEventListener('click', () => closePreview());
  // An ordinary click/tap enlarges the media. A modified link click keeps its original behavior.
  const anchor = media.closest<HTMLAnchorElement>('a');
  if (anchor && figure.contains(anchor)) {
    anchor.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openPreview(item, 'manual', anchor);
    });
  } else if (!(media instanceof HTMLVideoElement) || !media.controls) {
    media.addEventListener('click', () => openPreview(item, 'manual', open));
  }
}

if (items.size) {
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !hoverCapable.matches) return;
    const item = getItem(event.target);
    if (active) {
      if (active.mode === 'hover' &&
          !within(active.item.figure.getBoundingClientRect(), event.clientX, event.clientY) &&
          !within(active.placeholder.getBoundingClientRect(), event.clientX, event.clientY)) closePreview(false);
      return;
    }
    if (suppressed && item !== suppressed) suppressed = null;
    if (!item || item === suppressed) { resetPending(); return; }
    // Deliberate dwell, rather than opening while the mouse is still moving over the content.
    if (pending === item && Math.hypot(event.clientX - lastX, event.clientY - lastY) < 4) return;
    resetPending();
    pending = item;
    lastX = event.clientX;
    lastY = event.clientY;
    timer = window.setTimeout(() => {
      if (pending === item && !active && item !== suppressed) openPreview(item, 'hover');
    }, 550);
  }, { passive: true });
  document.addEventListener('pointerout', event => {
    if (event.relatedTarget === null) {
      resetPending();
      if (active?.mode === 'hover') closePreview(false);
    }
  }, { passive: true });
  document.addEventListener('pointerdown', event => {
    resetPending();
    if (!active || within(active.item.figure.getBoundingClientRect(), event.clientX, event.clientY)) return;
    const modal = active.mode === 'manual';
    closePreview();
    if (modal) { event.preventDefault(); event.stopPropagation(); }
  }, true);
  document.addEventListener('scroll', event => {
    resetPending();
    if (active?.mode === 'hover' && !(event.target instanceof Node && active.item.figure.contains(event.target))) closePreview();
  }, { capture: true, passive: true });
  window.addEventListener('blur', () => { resetPending(); if (active?.mode === 'hover') closePreview(false); });
  hoverCapable.addEventListener('change', () => { resetPending(); if (active?.mode === 'hover') closePreview(false); });
  document.addEventListener('keydown', event => {
    if (!active) return;
    if (event.key === 'Escape') { event.preventDefault(); closePreview(); return; }
    if (event.key !== 'Tab' || active.mode !== 'manual') return;
    const focusable = Array.from(active.item.figure.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])',
    )).filter(el => el.getClientRects().length > 0 && !el.hidden && !el.inert);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !active.item.figure.contains(document.activeElement))) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !active.item.figure.contains(document.activeElement))) {
      event.preventDefault(); first.focus();
    }
  });
}
