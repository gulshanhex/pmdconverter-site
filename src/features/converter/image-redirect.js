// Compatibility exports for integrations using the previous image-only dispatcher.
import { fileKind, routeIncomingFiles } from '../site/image-handoff.js';
import { setStatus } from './status.js';
export const isImageFile = file => fileKind(file) === 'image';
export function cancelImageRedirect() {}
export async function startImageRedirect(files) {
  return routeIncomingFiles('pdf', files, setStatus);
}
