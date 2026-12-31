// Data quality findings: what was detected, why it matters, what we did.

export function buildFindings({ filings, duplicates, rejected, years, missingYears }, trends) {
  const findings = [];
  const add = (severity, title, detected, why, handled) =>
    findings.push({ severity, title, detected, why, handled });

  for (const copy of duplicates) {
    add('info', 'Duplicate filing', `${copy.id} appears more than once with the same information.`,
      'Counting it twice would distort totals.', 'One copy kept, the other logged.');
  }

  const units = [...new Set(filings.map((f) => f.reportedUnit).filter(Boolean))];
  if (units.length > 1) {
    add('info', 'Mixed units', `Accounts use ${units.join(', ')}.`,
      'Figures in different units cannot be compared.', 'All converted to ₹ lakhs.');
  }

  for (const { financialYear, primary, superseded } of years) {
    for (const old of superseded) {
      add('info', 'Revised accounts', `${financialYear}: ${primary.id} replaces ${old.id}.`,
        `Revenue changed from ${old.revenueLakhs} to ${primary.revenueLakhs} lakhs, profit from ${old.profitLakhs} to ${primary.profitLakhs}.`,
        'Latest revision used. The original is kept.');
    }
  }

  if (missingYears.length > 0) {
    add('warning', 'Missing accounts', `No accounts in this data for ${missingYears.join(', ')}.`,
      'Trends are incomplete. This does not prove nothing was filed.',
      'Shown as a gap, never as zero.');
  }

  for (const row of trends.filter((item) => item.flag === 'suspect')) {
    add('warning', 'Possible data error', `${row.year} revenue is ${row.revenue} lakhs (${row.revenueChange}% on the year before).`,
      'A 10x movement often means a wrong unit or typing mistake.',
      'Reported figure shown unchanged. Please verify it with the source filing.');
  }

  // A repayment dated before its matching loan was registered.
  const sameLoan = (a, b) => a.lender === b.lender && a.amount_inr === b.amount_inr;
  const loans = filings.filter((f) => f.form === 'Loan registered');
  for (const repaid of filings.filter((f) => f.form === 'Loan repaid')) {
    const matches = loans.filter((loan) => sameLoan(loan.raw, repaid.raw));
    if (matches.length === 0) {
      add('warning', 'Unmatched repayment', `${repaid.id} has no matching loan registration.`,
        'The loan history is incomplete.', 'Shown as filed.');
    } else if (matches.every((loan) => repaid.filedDate < loan.filedDate)) {
      add('warning', 'Loan dates out of order', `${repaid.id} (repaid, ${repaid.filedDate}) is earlier than ${matches[0].id} (registered, ${matches[0].filedDate}).`,
        'A loan cannot normally be repaid before it exists. One date may be wrong, or it may be another loan.',
        'Both dates kept unchanged.');
    }
  }

  for (const filing of filings.filter((f) => f.issues.length > 0)) {
    add('warning', `Check filing ${filing.id ?? '(no ID)'}`, filing.issues.join(' '),
      'This record may be incomplete or unreliable.', 'Kept, without guessing values.');
  }

  if (rejected.length > 0) {
    add('warning', 'Unreadable records', `${rejected.length} record(s) could not be read.`,
      'Information may be missing.', 'Skipped.');
  }

  return findings;
}