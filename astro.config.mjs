import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://leaklah.sg',
  output: 'static',
  build: {
    format: 'directory',
  },
});
