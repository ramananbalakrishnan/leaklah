import type { APIRoute } from 'astro';
import {
  breaches,
  metadata,
  computeSummaryStats,
  formatCurrencySGD,
  formatNumberCompact,
  withBase,
} from '../lib/breaches';

export const GET: APIRoute = ({ site }) => {
  const origin = (site ? site.toString() : 'https://leaklah.sg').replace(/\/$/, '');
  const toUrl = (path: string) => new URL(withBase(path), `${origin}/`).toString();
  const stats = computeSummaryStats(breaches);

  const incidentLines = breaches
    .map(
      (b) =>
        `- [${b.organization}](${toUrl(`/breaches/${b.id}/`)}) (${b.reported_date}, ${b.sector}): ${b.records_affected.display} records; NRIC/FIN: ${b.nric_exposed}.`
    )
    .join('\n');

  const content = `# leaklah.sg

> Independent, open-source public education tracker documenting confirmed data breaches and PDPC enforcement decisions in Singapore since ${metadata.coverage_start}. Every incident is backed strictly by authoritative primary disclosures, Singapore government/regulators (PDPC, MAS, CSA, AskGov), or established newsrooms (CNA, The Straits Times, The Business Times).

Dataset last updated: ${metadata.last_updated}
Summary stats: ${stats.totalIncidents} incidents, ${formatNumberCompact(stats.totalKnownRecords)}+ known records across ${stats.disclosedCountIncidents} disclosed counts, ${stats.nricIncidents} incidents involving NRIC/FIN, and ${formatCurrencySGD(stats.totalFinesSgd)} in published PDPC fines.

## Core Pages

- [Breach Explorer](${toUrl('/')}): Searchable, filterable directory of confirmed Singapore data breaches by date reported, sector, data type, NRIC exposure, PDPC fines, and third-party vendor.
- [Protect Yourself](${toUrl('/tips/')}): Singapore-specific post-breach defense guide (ScamShield, 1799, Bank Money Lock, SMS Sender ID Registry, CBS/MLCB self-exclusion, Singpass).
- [About & Sources](${toUrl('/about/')}): Three-tier authoritative source policy, open data schema, and contribution guidelines.
- [Privacy Policy](${toUrl('/privacy/')}): Static zero-account privacy posture, local browser storage, and analytics details.
- [RSS Feed](${toUrl('/rss.xml')}): Machine-readable feed of newly reported Singapore data breaches.
- [XML Sitemap](${toUrl('/sitemap.xml')}): Full URL index with last-verified dates.

## Open Data & Source Code

- [GitHub Repository](https://github.com/ramananbalakrishnan/leaklah)
- [JSON Dataset](https://raw.githubusercontent.com/ramananbalakrishnan/leaklah/main/data/breaches.json)
- [JSON Schema](https://raw.githubusercontent.com/ramananbalakrishnan/leaklah/main/data/schema.json)

## Documented Incidents (${stats.totalIncidents})

${incidentLines}
`;

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
