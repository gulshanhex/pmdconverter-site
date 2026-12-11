import { defineMiddleware } from 'astro:middleware';

// The locale landing pages and translated articles are static. Respect the
// requested URL without redirecting other routes or guessing a preference.
export const onRequest = defineMiddleware((_context, next) => next());
