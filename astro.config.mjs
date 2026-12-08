import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://www.loughsideboatsales.co.uk',
  trailingSlash: 'ignore',
  build: { format: 'file' },
  scopedStyleStrategy: 'class',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // Old URLs are on-demand 301s in src/pages (serviceinhg.ts, detailing.ts, servicing.ts, about.ts, 2025/…, category/…)
  // so trailing slashes match.
  // Listing pages, the homepage, Brokerage, Services and Trailers render on demand from the QuantWeb CRM; everything else is prerendered.
  adapter: vercel(),
  server: { port: 4353 },
  integrations: [sitemap({
    filter: (p) => !p.includes('/404') && !p.includes('/wow-'),
    // on-demand pages aren't discovered automatically; boat pages are listed in /sitemap-boats.xml
    customPages: ['https://www.loughsideboatsales.co.uk/', 'https://www.loughsideboatsales.co.uk/boats-for-sale', 'https://www.loughsideboatsales.co.uk/contact', 'https://www.loughsideboatsales.co.uk/brokerage', 'https://www.loughsideboatsales.co.uk/trailers', 'https://www.loughsideboatsales.co.uk/services'],
  })],
  vite: { optimizeDeps: { include: ['gsap', 'gsap/ScrollTrigger', 'lenis'] } },
});
