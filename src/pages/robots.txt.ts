import type { APIRoute } from 'astro';
import { withBase } from '../lib/breaches';

export const GET: APIRoute = ({ site }) => {
  const origin = (site ? site.toString() : 'https://leaklah.sg').replace(/\/$/, '');
  const sitemapUrl = new URL(withBase('/sitemap.xml'), `${origin}/`).toString();

  const body = `User-agent: *
Allow: /

Sitemap: ${sitemapUrl}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
