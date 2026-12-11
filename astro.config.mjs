import { defineConfig } from 'astro/config';

const site = process.env.ASTRO_SITE || 'https://ecolecurie.fr';
const base = process.env.ASTRO_BASE || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
