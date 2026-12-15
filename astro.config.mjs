// @ts-check
import { defineConfig } from 'astro/config';

// Custom domain on GitHub Pages (CNAME in public/)
export default defineConfig({
  site: 'https://rover.kuonolf.ch',
  base: '/',
  trailingSlash: 'always',
});
