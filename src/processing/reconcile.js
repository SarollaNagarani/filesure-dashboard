// Handles duplicate filings and revised accounts.

import { normalizeFinancialYear } from './normalize.js';

// A comparable "fingerprint": the raw record with date and money in one format.
function fingerprint(filing) {
    const content = { ...filing.original };
  content.filed = filing.filedDate ?? content.filed;
  if (filing.financialYear) content.financial_year = normalizeFinancialYear(content.financial_year);
  if (filing.revenueLakhs !== null && filing.profitLakhs !== null) {
    content.revenue = filing.revenueLakhs;
    content.profit = filing.profitLakhs;
    delete content.unit;
  }
  return JSON.stringify(Object.keys(content).sort().map((key) => [key, content[key]]));
}

export function removeDuplicates(filings) {
  const kept = [];
  const duplicates = [];

  const isIso = (filing) => /^\d{4}-\d{2}-\d{2}$/.test(filing.raw.filed);

  // Look at YYYY-MM-DD copies first, so that is the copy we keep.
  const isoFirst = [...filings].sort((a, b) => Number(isIso(b)) - Number(isIso(a)));

  for (const filing of isoFirst) {
    const sameId = filing.id ? kept.filter((other) => other.id === filing.id) : [];
    const original = sameId.find((other) => fingerprint(other) === fingerprint(filing));
    if (original) {
      filing.duplicateOf = original; // the record that was kept
      duplicates.push(filing);
      continue;
    }
    if (sameId.length > 0) {
      // Same ID, different content: keep both and ask a human to check.
      const message = `Filing ID ${filing.id} is used by records with different content.`;
      [...sameId, filing].forEach((item) => {
        if (!item.issues.includes(message)) item.issues.push(message);
      });
    }
    kept.push(filing);
  }

  return { kept, duplicates };
}

// Picks one accounts filing per year. The others stay, marked "superseded".
export function pickAccountsByYear(filings) {
  const groups = {};
  for (const filing of filings) {
    if (filing.form !== 'Accounts' || !filing.financialYear) continue;
    (groups[filing.financialYear] ??= []).push(filing);
  }

  return Object.keys(groups)
    .sort()
    .map((year) => {
      // Best first: marked revised, then latest filing date.
      const [primary, ...others] = [...groups[year]].sort(
        (a, b) =>
          Number(b.isRevised) - Number(a.isRevised) ||
          (b.filedDate ?? '').localeCompare(a.filedDate ?? ''),
      );
      others.forEach((other) => {
        other.status = 'superseded';
        other.supersededBy = primary.id;
        other.supersededReason = supersedeReason(primary, other);
      });
      checkConflicts(year, primary, others);
      return { financialYear: year, primary, superseded: others };
    });
}

const sameFigures = (a, b) =>
  a.revenueLakhs === b.revenueLakhs && a.profitLakhs === b.profitLakhs;

function supersedeReason(primary, old) {
  if (primary.isRevised && !old.isRevised) return 'Replaced by revised accounts.';
  if (sameFigures(primary, old)) return 'Same figures filed again.';
  return 'A later filing for the same year was used.';
}

// Records on the chosen filing anything a person should double check.
function checkConflicts(year, primary, others) {
  if (others.length === 0) return;

  if (!primary.isRevised && others.some((old) => !sameFigures(primary, old))) {
    primary.issues.push(`Conflicting accounts for ${year}, none marked revised. Latest one used.`);
  }

  // A value the chosen filing lacks is reported, not silently copied across.
  for (const [field, label] of [['revenueLakhs', 'revenue'], ['profitLakhs', 'profit']]) {
    const old = others.find((item) => item[field] !== null);
    if (primary[field] === null && old) {
      primary.issues.push(`${old.id} reported ${label} of ${old[field]} lakhs for ${year}, but the filing used has none.`);
    }
  }

  for (const later of others) {
    if (primary.isRevised && !later.isRevised && !sameFigures(primary, later)
      && later.filedDate > primary.filedDate) {
      primary.issues.push(`${later.id} was filed after the revision, has different figures and is not marked revised.`);
    }
  }
}

// One list of every record that does not count towards the totals, and why.
export function buildAuditTrail(duplicates, years) {
  return [
    ...duplicates.map((f) => ({
      id: f.id, year: f.financialYear, action: 'duplicate', replacedBy: f.id,
      reason: 'Same ID and same content as a kept record.', original: f.original,
    })),
    ...years.flatMap((item) => item.superseded.map((f) => ({
      id: f.id, year: item.financialYear, action: 'superseded', replacedBy: f.supersededBy,
      reason: f.supersededReason, original: f.original,
    }))),
  ];
}

// Years between the first and last accounts that have no accounts filing.
export function findMissingYears(years) {
  if (years.length === 0) return [];
  const present = new Set(years.map((item) => item.financialYear));
  const first = Number(years[0].financialYear.slice(0, 4));
  const last = Number(years.at(-1).financialYear.slice(0, 4));
  const missing = [];
  for (let start = first; start <= last; start += 1) {
    const label = `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
    if (!present.has(label)) missing.push(label);
  }
  return missing;
}