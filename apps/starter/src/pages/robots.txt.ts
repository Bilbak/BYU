import type { APIRoute } from 'astro';
import { site } from '@config/site';

// robots.txt généré dynamiquement pour pointer vers le sitemap avec l'URL canonique.
export const GET: APIRoute = () => {
  const body = `User-agent: *
Allow: /

Sitemap: ${new URL('sitemap-index.xml', site.url).href}
`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
