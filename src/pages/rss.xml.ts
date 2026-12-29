import type { APIRoute } from 'astro';
import { breaches, metadata, getNricLabel, withBase } from '../lib/breaches';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc2822(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0)).toUTCString();
}

export const GET: APIRoute = ({ site }) => {
  const origin = (site ? site.toString() : 'https://leaklah.sg').replace(/\/$/, '');
  const toUrl = (path: string) => new URL(withBase(path), `${origin}/`).toString();
  const homeUrl = toUrl('/');
  const feedUrl = toUrl('/rss.xml');

  const items = breaches
    .map((breach) => {
      const link = toUrl(`/breaches/${breach.id}/`);
      const nric = getNricLabel(breach.nric_exposed).text;
      const metaLine = `Sector: ${breach.sector} | Records: ${breach.records_affected.display} | ${nric}`;
      const description = `${metaLine}. ${breach.summary}`;
      const categories = [breach.sector, ...breach.data_categories]
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join('\n');

      return `    <item>
      <title>${escapeXml(`${breach.organization} Data Breach`)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${toRfc2822(breach.reported_date)}</pubDate>
      <description>${escapeXml(description)}</description>
${categories}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>leaklah.sg — Singapore Data Breach Tracker</title>
    <link>${escapeXml(homeUrl)}</link>
    <description>Public-interest tracker of confirmed data breaches and PDPC enforcement decisions in Singapore, backed strictly by authoritative sources.</description>
    <language>en-sg</language>
    <lastBuildDate>${toRfc2822(metadata.last_updated)}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
