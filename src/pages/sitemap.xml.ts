import type { APIRoute } from 'astro';
import { breaches, metadata, withBase } from '../lib/breaches';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = ({ site }) => {
  const origin = (site ? site.toString() : 'https://leaklah.sg').replace(/\/$/, '');
  const toUrl = (path: string) => new URL(withBase(path), `${origin}/`).toString();

  const staticPages = [
    { loc: toUrl('/'), lastmod: metadata.last_updated, changefreq: 'daily', priority: '1.0' },
    { loc: toUrl('/tips/'), lastmod: metadata.last_updated, changefreq: 'monthly', priority: '0.8' },
    { loc: toUrl('/about/'), lastmod: metadata.last_updated, changefreq: 'monthly', priority: '0.6' },
    { loc: toUrl('/privacy/'), lastmod: metadata.last_updated, changefreq: 'yearly', priority: '0.3' },
  ];

  const breachPages = breaches.map((breach) => ({
    loc: toUrl(`/breaches/${breach.id}/`),
    lastmod: breach.last_verified || breach.reported_date,
    changefreq: 'monthly',
    priority: '0.7',
  }));

  const urls = [...staticPages, ...breachPages];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
