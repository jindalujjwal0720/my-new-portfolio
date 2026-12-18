import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://jindalujjwal0720.github.io',
  base: '/my-new-portfolio',
  output: 'static',
  build: {
    format: 'directory',
  },
});
