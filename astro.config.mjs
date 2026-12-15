// @ts-check
import { defineConfig } from 'astro/config';

// Custom domain: https://rover.kuonolf.ch/
// (While a Pages custom domain is set, github.io/rover redirects there.)
export default defineConfig({
  site: 'https://rover.kuonolf.ch',
  base: '/',
  trailingSlash: 'always',
});
