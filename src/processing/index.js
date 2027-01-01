// Runs the cleaning steps in order:  validate -> normalize -> reconcile
import { checkFile, isObject } from './validate.js';
import { normalizeFiling } from './normalize.js';
import { removeDuplicates, pickAccountsByYear, findMissingYears, buildAuditTrail } from './reconcile.js';
import { buildTrends } from './financials.js';
import { buildFindings } from './findings.js';
import { buildShareholders, buildInsights, buildTimeline } from './story.js';

export function processFilings(data) {
  const error = checkFile(data);
  if (error) return { error };

  const rejected = data.filings.filter((record) => !isObject(record));
  const normalized = data.filings.filter(isObject).map(normalizeFiling);

  const { kept, duplicates } = removeDuplicates(normalized);
  const years = pickAccountsByYear(kept);

  // Oldest first. Records without a valid date go last.
  kept.sort((a, b) => (a.filedDate ?? '9999').localeCompare(b.filedDate ?? '9999'));

  const cleaned = {
    error: null,
    company: data.company ?? 'Unnamed company',
    note: data.note ?? null,
    totalRecords: data.filings.length,
    filings: kept,
    duplicates,
    rejected,
    years,
    auditTrail: buildAuditTrail(duplicates, years),
    missingYears: findMissingYears(years),
  };

  const trends = buildTrends(years);
  const shareholders = buildShareholders(kept);

  return {
    ...cleaned,
    trends,
    shareholders,
    findings: buildFindings(cleaned, trends),
    insights: buildInsights(trends, shareholders),
    timeline: buildTimeline(kept),
  };
}