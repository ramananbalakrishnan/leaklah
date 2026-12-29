import dataset from '../../data/breaches.json';

const rawBase = import.meta.env.BASE_URL || '/';
export const BASE_PATH = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export function withBase(path: string): string {
  const clean = path.replace(/^\/+/, '');
  return `${BASE_PATH}${clean}`;
}

export interface BreachDate {
  start: string | null;
  end: string | null;
  display: string;
  precision: 'day' | 'month' | 'range' | 'unknown';
}

export interface RecordsAffected {
  count: number | null;
  display: string;
  unit: string;
  is_estimate: boolean;
}

export interface RegulatorAction {
  regulator: string | null;
  status:
    | 'Under Investigation'
    | 'Notified'
    | 'Financial Penalty'
    | 'Directions Issued'
    | 'Voluntary Undertaking'
    | 'Warning'
    | 'None Reported';
  fine_sgd?: number | null;
  decision_date?: string | null;
  case_ref?: string | null;
  notes?: string | null;
}

export interface BreachSource {
  type: 'regulator' | 'primary_org' | 'news';
  publisher: string;
  title: string;
  url: string;
  published_date: string;
}

export interface Breach {
  id: string;
  organization: string;
  aliases?: string[];
  vendor_involved?: string | null;
  sector: string;
  breach_date: BreachDate;
  discovered_date?: string | null;
  reported_date: string;
  data_categories: string[];
  data_fields_exposed: string[];
  data_confirmed_unaffected?: string[];
  nric_exposed: 'yes' | 'encrypted' | 'no' | 'unknown';
  records_affected: RecordsAffected;
  breach_vector: string;
  summary: string;
  regulator_action: RegulatorAction;
  recommended_actions: string[];
  status: 'Confirmed' | 'Developing' | 'PDPC Decision Published';
  last_verified: string;
  sources: BreachSource[];
}

export const metadata = dataset.metadata;

export const breaches: Breach[] = [...(dataset.breaches as Breach[])].sort((a, b) =>
  b.reported_date.localeCompare(a.reported_date)
);

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return 'Unknown';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatMonthYear(iso: string): string {
  const [y, m] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return dt.toLocaleDateString('en-SG', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatNumberCompact(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return num.toLocaleString('en-SG');
}

export function formatCurrencySGD(amount: number): string {
  return `S$${amount.toLocaleString('en-SG')}`;
}

export function getSourceTierLabel(type: BreachSource['type']): string {
  switch (type) {
    case 'regulator':
      return 'Regulator / Gov';
    case 'primary_org':
      return 'Official Notice';
    case 'news':
      return 'News Report';
  }
}

export function getNricLabel(val: Breach['nric_exposed']): { text: string; tone: string } {
  switch (val) {
    case 'yes':
      return { text: 'NRIC / FIN Exposed', tone: 'danger' };
    case 'encrypted':
      return { text: 'NRIC Exposed (Encrypted)', tone: 'warn' };
    case 'no':
      return { text: 'No NRIC Exposed', tone: 'safe' };
    case 'unknown':
      return { text: 'NRIC Exposure Unknown', tone: 'neutral' };
  }
}

export function computeSummaryStats(list: Breach[]) {
  const totalIncidents = list.length;
  const totalKnownRecords = list.reduce((sum, b) => sum + (b.records_affected.count ?? 0), 0);
  const disclosedCountIncidents = list.filter((b) => b.records_affected.count !== null).length;
  const nricIncidents = list.filter((b) => b.nric_exposed === 'yes' || b.nric_exposed === 'encrypted').length;
  const totalFinesSgd = list.reduce((sum, b) => sum + (b.regulator_action.fine_sgd ?? 0), 0);
  const finedCount = list.filter((b) => (b.regulator_action.fine_sgd ?? 0) > 0).length;

  const sectorCounts = new Map<string, { count: number; records: number }>();
  for (const b of list) {
    const prev = sectorCounts.get(b.sector) ?? { count: 0, records: 0 };
    sectorCounts.set(b.sector, {
      count: prev.count + 1,
      records: prev.records + (b.records_affected.count ?? 0),
    });
  }

  const categoryCounts = new Map<string, number>();
  for (const b of list) {
    for (const c of b.data_categories) {
      categoryCounts.set(c, (categoryCounts.get(c) ?? 0) + 1);
    }
  }

  return {
    totalIncidents,
    totalKnownRecords,
    disclosedCountIncidents,
    nricIncidents,
    totalFinesSgd,
    finedCount,
    sectors: [...sectorCounts.entries()].sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0])),
    categories: [...categoryCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
  };
}
