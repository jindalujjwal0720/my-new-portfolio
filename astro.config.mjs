import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ujindal.in',
  output: 'static',
  build: {
    format: 'directory',
  },
});
