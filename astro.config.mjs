import { defineConfig } from 'astro/config';
import { discoveryHeaders, origin } from './src/config/site.ts';

export default defineConfig({
  site: origin,
  output: 'static',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [discoveryHeaders],
  build: { format: 'directory', inlineStylesheets: 'never' },
});
