// @ts-check
import {defineConfig} from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import react from '@astrojs/react';

import sitemap from '@astrojs/sitemap';

import cloudflare from '@astrojs/cloudflare';

// The adapter forwards these options to the Cloudflare Vite plugin.
// Keep HTMLRewriter's global Element out of the browser's DOM types.
/** @type {import('@astrojs/cloudflare').Options & Pick<import('@cloudflare/vite-plugin').PluginConfig, 'types'>} */
const cloudflareOptions = {
  imageService: 'compile',
  types: { includeRuntime: false },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://feriados-chile.com',
  vite: {
    plugins: [tailwindcss()]
  },
  integrations: [
    react(),
    sitemap({
      serialize(item) {
        if (new URL(item.url).pathname !== '/') item.url = item.url.replace(/\/$/, '');
        return item;
      },
    })
  ],
  adapter: cloudflare(cloudflareOptions),
  session: false,
  server: {
    host: '0.0.0.0'
  },
});
