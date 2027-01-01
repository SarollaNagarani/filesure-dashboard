// Key insights and the company timeline, built from processed data.

const byForm = (filings, form) => filings.filter((f) => f.form === form);

export function buildShareholders(filings) {
  return byForm(filings, 'Annual return')
    .filter((f) => Number.isFinite(f.raw.shareholders))
    .map((f) => ({ year: f.financialYear, count: f.raw.shareholders }));
}

export function buildInsights(trends, shareholders) {
  const insights = [];
  const latest = trends.at(-1);

  if (latest) {
    insights.push(`Latest accounts (${latest.year}): revenue ₹${latest.revenue ?? 'n/a'} lakhs, profit ₹${latest.profit ?? 'n/a'} lakhs.`);
    if (latest.flag === 'after-suspect') {
      insights.push(`Growth for ${latest.year} is not reliable because the year before looks wrong.`);
    } else if (latest.revenueChange !== null) {
      insights.push(`Revenue ${latest.revenueChange >= 0 ? 'rose' : 'fell'} ${Math.abs(latest.revenueChange)}% in ${latest.year}.`);
    }
  }

  trends.forEach((row, index) => {
    const before = trends[index - 1];
    if (!before || row.profit === null || before.profit === null) return;
    const gap = Number(row.year.slice(0, 4)) - Number(before.year.slice(0, 4)) > 1
      ? ' Accounts are missing in between.' : '';
    if (before.profit >= 0 && row.profit < 0) {
      insights.push(gap
        ? `Reported a loss in ${row.year}, after a profit in ${before.year}.${gap}`
        : `Moved from profit to loss in ${row.year}.`);
    }
    if (before.profit < 0 && row.profit >= 0) {
      insights.push(`Reported a profit in ${row.year}, after a loss in ${before.year}.${gap}`);
    }
  });

  const suspect = trends.filter((row) => row.flag === 'suspect');
  suspect.forEach((row) => insights.push(`${row.year} revenue needs verification.`));

  const first = shareholders[0];
  const last = shareholders.at(-1);
  if (first && first.count !== last.count) {
    insights.push(`Shareholders went from ${first.count} (${first.year}) to ${last.count} (${last.year}).`);
  }

  return insights;
}

// One sentence per event. Filings arrive already sorted by date.
export function buildTimeline(filings) {
  const describe = {
    Incorporation: (f) => `Incorporated with directors ${f.raw.directors?.join(' and ') ?? 'not listed'}`,
    Accounts: (f) => `Accounts filed for ${f.financialYear ?? 'an unstated year'}${f.status === 'superseded' ? ` (replaced by ${f.supersededBy})` : ''}`,
    'Annual return': (f) => `Annual return filed for ${f.financialYear ?? 'an unstated year'}`,
    'Share allotment': (f) => `${f.raw.shares ?? 'Unknown number of'} shares allotted, raising ₹${f.raisedLakhs ?? 'n/a'} lakhs`,
    'Director joined': (f) => `${f.raw.name ?? 'A director'} joined the board`,
    'Director left': (f) => `${f.raw.name ?? 'A director'} left the board`,
    'Loan registered': (f) => `Loan of ₹${f.amountLakhs ?? 'n/a'} lakhs from ${f.raw.lender ?? 'unknown lender'} registered`,
    'Loan repaid': (f) => `Loan of ₹${f.amountLakhs ?? 'n/a'} lakhs from ${f.raw.lender ?? 'unknown lender'} repaid`,
  };

  return filings.map((f) => ({
    id: f.id,
    date: f.filedDate,
    type: f.form,
    text: Object.hasOwn(describe, f.form) ? describe[f.form](f) : f.form,
  }));
}