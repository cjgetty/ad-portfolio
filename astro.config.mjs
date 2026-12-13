import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://camerongetty.com',
  output: 'static',
  integrations: [mdx()],
  image: { layout: 'constrained' },
});
