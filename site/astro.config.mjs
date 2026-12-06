// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { zabraniPlaceholdere } from './scripts/placeholderi.mjs';

const MOTION = ['motion', 'framer-motion', 'motion-dom', 'motion-utils'];

export default defineConfig({
  site: 'https://podovi-gjp.hr',
  trailingSlash: 'always',
  integrations: [preact({ compat: true }), sitemap({ filter: (page) => !page.includes('/hvala/') && !page.includes('/404') && !page.includes('/konfigurator/') }), zabraniPlaceholdere()],
  // Motion uvozi 'react'; u SSR-u mora proći kroz Vite da ga preact/compat alias preusmjeri.
  vite: { plugins: [tailwindcss()], resolve: { noExternal: MOTION }, ssr: { noExternal: MOTION } },
});
