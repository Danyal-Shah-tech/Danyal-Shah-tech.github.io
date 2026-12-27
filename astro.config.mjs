import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  // The main address. The same files also go to danyal-shah-tech.github.io, which points search engines here.
  site: 'https://danyal-shah.vercel.app',
  integrations: [sitemap({ filter: (page) => !page.includes('404') })],
  // Plain files (/data-loss.html), so links people already have keep working on both hosts.
  build: { format: 'file', inlineStylesheets: 'auto' },
  // The default drops the space between a word and a link that starts on the next line.
  compressHTML: true,
  devToolbar: { enabled: false },
});
