import { defineConfig } from 'astro/config';
import { discoveryHeaders, origin } from './src/config/site.ts';

export default defineConfig({
  site: origin,
  output: 'static',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hi', { path: 'hinglish', codes: ['hi-Latn'] }],
    // The language landing pages are new; keep existing article and converter URLs.
    routing: 'manual',
  },
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [discoveryHeaders],
  build: { format: 'directory', inlineStylesheets: 'never' },
});
