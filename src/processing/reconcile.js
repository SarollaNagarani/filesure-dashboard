// Handles duplicate filings and revised accounts.

// A comparable "fingerprint": the raw record with date and money in one format.
function fingerprint(filing) {
    const content = { ...filing.original };
  content.filed = filing.filedDate ?? content.filed;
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

  // Look at YYYY-MM-DD copies first, so that is the copy we keep.
  const isoFirst = [...filings].sort(
    (a, b) => Number(String(a.raw.filed).includes('/')) - Number(String(b.raw.filed).includes('/')),
  );

  for (const filing of isoFirst) {
    const sameId = filing.id ? kept.filter((other) => other.id === filing.id) : [];
    if (sameId.some((other) => fingerprint(other) === fingerprint(filing))) {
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
      });
      if (others.length > 0 && !primary.isRevised) {
        primary.issues.push(`Several accounts for ${year}, none marked revised. Latest one used.`);
      }
      return { financialYear: year, primary, superseded: others };
    });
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