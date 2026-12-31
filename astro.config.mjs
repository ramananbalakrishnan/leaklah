import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL || 'https://ramananbalakrishnan.github.io';
const base = process.env.SITE_BASE !== undefined ? process.env.SITE_BASE || '/' : '/leaklah';

export default defineConfig({
  site,
  base,
  output: 'static',
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
});
