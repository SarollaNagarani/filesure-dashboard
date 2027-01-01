// Short versions of processed data for the dashboard cards. No React here.
import { formatLakhs } from './company.js';

export function filingSummary(f) {
  if (f.form === 'Accounts') {
    return `Revenue ${formatLakhs(f.revenueLakhs)}, profit ${formatLakhs(f.profitLakhs)}`;
  }
  if (f.form === 'Annual return') return `${f.raw.shareholders ?? 'Unknown'} shareholders`;
  const money = f.capitalLakhs ?? f.raisedLakhs ?? f.amountLakhs;
  if (money !== null) return formatLakhs(money);
  return f.raw.name ?? '-';
}

// One line per calendar year of company events. Routine yearly filings are left out.
export function buildJourney(timeline) {
  const years = new Map();
  for (const event of timeline) {
    if (!event.date || event.type === 'Accounts' || event.type === 'Annual return') continue;
    const year = event.date.slice(0, 4);
    years.set(year, [...(years.get(year) ?? []), event.text]);
  }
  return [...years].map(([year, events]) => ({ year, events }));
}