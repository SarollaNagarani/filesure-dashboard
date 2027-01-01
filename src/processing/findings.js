// Data quality findings: what was detected, why it matters, what we did.
import { LARGE_CHANGE } from './financials.js';

// How important each kind of finding is. Anything not listed is Medium.
const LEVELS = {
  'Possible data error': 'High',
  'Loan dates out of order': 'High',
  'Unmatched repayment': 'High',
  'Duplicate filing': 'Low',
  'Mixed units': 'Low',
  'Large revenue change': 'Low',
  'Reported loss': 'Low',
};
const ORDER = { High: 0, Medium: 1, Low: 2 };

export function buildFindings({ filings, duplicates, rejected, years, missingYears }, trends) {
  const findings = [];
  // filingIds links a finding to the records it is about.
  // severity is the status (needs attention or handled). level is the importance.
  const add = (severity, title, detected, why, handled, filingIds = []) => {
    const item = { severity, level: LEVELS[title] ?? 'Medium', title, detected, why, handled,
      verify: null, filingIds };
    findings.push(item);
    return item; // so a verification step can be added
  };

  for (const copy of duplicates) {
    add('info', 'Duplicate filing', `${copy.id} appears more than once with the same information.`,
      'Counting it twice would distort totals.', 'One copy kept, the other logged.');
  }

  const units = [...new Set(filings.map((f) => f.reportedUnit).filter(Boolean))];
  if (units.length > 1) {
    add('info', 'Mixed units', `Accounts use ${units.join(', ')}.`,
      'Figures in different units cannot be compared.', 'All converted to ₹ lakhs.');
  }

  const shown = (value) => (value === null ? 'not available' : `${value} lakhs`);
  for (const { financialYear, primary, superseded } of years) {
    for (const old of superseded) {
      const change = `Revenue: ${shown(old.revenueLakhs)} then ${shown(primary.revenueLakhs)}. Profit: ${shown(old.profitLakhs)} then ${shown(primary.profitLakhs)}.`;
      add('info', primary.isRevised ? 'Revised accounts' : 'Multiple accounts for one year',
        `${financialYear}: ${primary.id} replaces ${old.id}.`, change,
        `${old.supersededReason} The earlier filing is kept.`)
        .verify = `FY ${financialYear}: Compare ${primary.id} with ${old.id} and confirm which figures are final.`;
    }
  }

  if (missingYears.length > 0) {
    add('warning', 'Missing accounts', `No accounts in this data for ${missingYears.join(', ')}.`,
      'Trends are incomplete. This does not prove nothing was filed.',
      'Shown as a gap, never as zero.')
      .verify = `FY ${missingYears.join(', ')}: Check whether an accounts filing exists outside the supplied dataset.`;
  }

  for (const row of trends) {
    if (row.flag === 'suspect') {
      add('warning', 'Possible data error', `${row.year} revenue is ${row.revenue} lakhs (${row.revenueChange}% on the year before).`,
        'A 10x movement often means a wrong unit or typing mistake, in this year or the one before.',
        'Reported figure shown unchanged.', [row.sourceId])
        .verify = `FY ${row.year}: Verify the reported revenue against the original accounts filing (${row.sourceId}).`;
    }
    if (row.flag === 'large') {
      add('info', 'Large revenue change', `${row.year} revenue ${row.revenueChange > 0 ? 'rose' : 'fell'} ${Math.abs(row.revenueChange)}% to ${row.revenue} lakhs.`,
        `A change above ${LARGE_CHANGE}% can be genuine, but is worth checking.`, 'Shown as reported.', [row.sourceId])
        .verify = `FY ${row.year}: Check the revenue against the accounts notes to see what explains the change.`;
    }
    if (row.profit !== null && row.profit < 0) {
      add('info', 'Reported loss', `${row.year} shows a loss of ${Math.abs(row.profit)} lakhs.`,
        'A negative profit is a valid business result, not a data error.', 'Kept as a negative value.', [row.sourceId]);
    }
  }

  // A repayment dated before its matching loan was registered.
  const sameLoan = (a, b) => a.lender === b.lender && a.amount_inr === b.amount_inr;
  const loans = filings.filter((f) => f.form === 'Loan registered');
  for (const repaid of filings.filter((f) => f.form === 'Loan repaid')) {
    const matches = loans.filter((loan) => sameLoan(loan.raw, repaid.raw));
    if (matches.length === 0) {
      add('warning', 'Unmatched repayment', `${repaid.id} has no matching loan registration.`,
        'The loan history is incomplete.', 'Shown as filed.', [repaid.id])
        .verify = `Loan repayment ${repaid.id}: Check whether the loan registration exists outside the supplied dataset.`;
    } else if (matches.every((loan) => repaid.filedDate < loan.filedDate)) {
      add('warning', 'Loan dates out of order', `${repaid.id} (repaid, ${repaid.filedDate}) is earlier than ${matches[0].id} (registered, ${matches[0].filedDate}).`,
        'A loan cannot normally be repaid before it exists. One date may be wrong, or it may be another loan.',
        'Both dates kept unchanged.', [repaid.id, matches[0].id])
        .verify = `Loan dates: Verify whether ${repaid.id} and ${matches[0].id} refer to the same loan.`;
    }
  }

  for (const filing of filings.filter((f) => f.issues.length > 0)) {
    add('warning', `Check filing ${filing.id ?? '(no ID)'}`, filing.issues.join(' '),
      'This record may be incomplete or unreliable.', 'Kept, without guessing values.')
      .verify = `Check filing ${filing.id ?? '(no ID)'} against the original document.`;
  }

  if (rejected.length > 0) {
    add('warning', 'Unreadable records', `${rejected.length} record(s) could not be read.`,
      'Information may be missing.', 'Skipped.')
      .verify = 'Check the skipped entries in filings.json against the source records.';
  }

  // Most important first.
  return findings.sort((a, b) => ORDER[a.level] - ORDER[b.level]);
}