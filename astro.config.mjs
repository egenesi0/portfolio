import { defineConfig } from 'astro/config';
import { oldAddresses, pictureNotes } from './scripts/old-addresses.mjs';

// Static files only: GitHub Pages serves them for free, all day.
export default defineConfig({
  site: 'https://egenesio.com',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'preserve', assets: '_a', inlineStylesheets: 'never' },
  integrations: [oldAddresses(), pictureNotes()],
  devToolbar: { enabled: false },
  server: { port: 4321 },
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
