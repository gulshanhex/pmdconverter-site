import { dom } from './session.js';
import { setStatus } from './status.js';
import { savePendingImages } from '../site/image-handoff.js';

const IMAGE_EXT_RE = /\.(?:png|jpe?g|webp|gif|bmp|svg|avif|ico|tiff?|heic|heif|jfif|apng)$/i;
let redirectTimer = null;
let redirectInterval = null;
let actionControls = null;

export function isImageFile(file) {
  if (!file) return false;
  return Boolean((file.type && file.type.startsWith('image/')) || IMAGE_EXT_RE.test(file.name || ''));
}

function clearActionControls() {
  if (actionControls && actionControls.isConnected) {
    actionControls.remove();
  }
  actionControls = null;
}

export function cancelImageRedirect() {
  if (redirectTimer) {
    clearTimeout(redirectTimer);
    redirectTimer = null;
  }
  if (redirectInterval) {
    clearInterval(redirectInterval);
    redirectInterval = null;
  }
  clearActionControls();
}

/** Announces an image upload on the PDF page, saves files locally, and redirects in 5 seconds. */
export async function startImageRedirect(imageFiles, targetUrl = '/image-to-pmd-converter/') {
  cancelImageRedirect();

  try {
    await savePendingImages(imageFiles);
  } catch {
    // Fallback cleanly to redirect even if IndexedDB is restricted
  }

  const label = imageFiles.length === 1 ? `"${imageFiles[0].name}"` : `${imageFiles.length} images`;
  let remaining = 5;

  const renderMessage = sec => {
    setStatus(
      `Image detected (${label}). Redirecting to Image to PMD Converter in ${sec}s…`,
      'info',
      true
    );
  };

  renderMessage(remaining);

  if (dom.statusBanner) {
    clearActionControls();
    const wrap = document.createElement('span');
    wrap.className = 'redirect-actions';

    const goLink = document.createElement('a');
    goLink.className = 'chip-mini';
    goLink.href = targetUrl;
    goLink.textContent = 'Open now →';
    goLink.addEventListener('click', () => cancelImageRedirect());

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'chip-mini';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => {
      cancelImageRedirect();
      setStatus('Redirect cancelled. Drop a PDF file (.pdf) here or open Image to PMD from Tools.', 'info');
    });

    wrap.append(goLink, cancelBtn);
    dom.statusBanner.appendChild(wrap);
    actionControls = wrap;
  }

  redirectInterval = setInterval(() => {
    remaining -= 1;
    if (remaining > 0) {
      renderMessage(remaining);
    }
  }, 1000);

  redirectTimer = setTimeout(() => {
    cancelImageRedirect();
    window.location.assign(`${targetUrl}?from=pdf-converter`);
  }, 5000);
}
