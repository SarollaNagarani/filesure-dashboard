// Turns one processed filing into what the details panel shows. No React here.
import { formatLakhs } from './company.js';
import { profitMargin } from './financials.js';

export const STATUS = { active: 'Active', superseded: 'Superseded', duplicate: 'Duplicate, removed' };

const NOT_AVAILABLE = 'Not available';
const known = (value) => (value === null || value === undefined || value === '' ? NOT_AVAILABLE : value);
const count = (value) => (Number.isFinite(value) ? value.toLocaleString('en-IN') : NOT_AVAILABLE);
const card = (label, value, note) => ({ label, value, note });

// Which figures each kind of filing is expected to carry.
const loanCards = (f) => [
  card('Loan amount', formatLakhs(f.amountLakhs)),
  card('Lender', known(f.raw.lender)),
];
const directorCards = (f) => [card('Director', known(f.raw.name))];

const CARDS = {
  Accounts: (f) => {
    const margin = profitMargin(f.revenueLakhs, f.profitLakhs);
    const converted = f.reportedUnit ? `Reported in ${f.reportedUnit}` : 'Unit not stated';
    return [
      card('Revenue', formatLakhs(f.revenueLakhs), converted),
      card(f.profitLakhs < 0 ? 'Loss' : 'Profit', formatLakhs(f.profitLakhs), converted),
      card('Profit margin', margin === null ? NOT_AVAILABLE : `${margin}%`, 'Profit divided by revenue'),
    ];
  },
  Incorporation: (f) => [
    card('Capital', formatLakhs(f.capitalLakhs)),
    card('Directors', known(f.raw.directors?.join(', '))),
  ],
  'Annual return': (f) => [card('Shareholders', count(f.raw.shareholders))],
  'Share allotment': (f) => [
    card('Shares allotted', count(f.raw.shares)),
    card('Amount raised', formatLakhs(f.raisedLakhs)),
  ],
  'Loan registered': loanCards,
  'Loan repaid': loanCards,
  'Director joined': directorCards,
  'Director left': directorCards,
};

// Plain names for the raw field names that can appear in validation messages.
const FIELD_NAMES = {
  id: 'Filing ID', form: 'Form type', name: 'Director name', lender: 'Lender', shares: 'Share count',
  shareholders: 'Shareholder count', directors: 'Director list',
  capital_inr: 'Capital', raised_inr: 'Amount raised', amount_inr: 'Loan amount',
};
const plain = (text) => text.replace(/Field "(\w+)"/g, (match, field) => FIELD_NAMES[field] ?? match);

// Why a record is not counted, and which record is used instead.
function explainStatus(filing, filings) {
  if (filing.status === 'duplicate') {
    const original = filing.duplicateOf ?? null;
    const source = original?.original.filed;
    return {
      title: 'Why this record was removed',
      text: `It repeats filing ${known(filing.id)}: same ID and same information once dates and units are written the same way. Counting both would count it twice. The copy that was kept${source ? ` (filed date written as "${source}")` : ''} is the one used.`,
      related: original,
      action: 'View the retained filing',
    };
  }
  if (filing.status === 'superseded') {
    const replacement = filings.find((other) => other.status === 'active' && other.form === 'Accounts'
      && other.financialYear === filing.financialYear && other.id === filing.supersededBy) ?? null;
    const kind = replacement?.isRevised ? 'revised filing' : 'filing';
    return {
      title: 'This filing was replaced',
      text: `Filing ${known(filing.supersededBy)}, a ${kind} for financial year ${known(filing.financialYear)}, is used instead. ${filing.supersededReason ?? ''} This record is kept for reference and its figures are not counted.`,
      related: replacement,
      action: 'View the replacement filing',
    };
  }
  return null;
}

export function describeFiling(filing, filings, duplicates, findings) {
  const isActive = filing.status === 'active';
  const notes = filing.issues.map((text) => ({ severity: 'warning', text: plain(text) }));

  // Trend and loan findings are about records that count, not removed copies.
  if (isActive) {
    for (const item of findings) {
      if (filing.id && item.filingIds.includes(filing.id)) {
        notes.push({ severity: item.severity, title: item.title, text: `${item.detected} ${item.why}` });
      }
    }
  }

  const copies = duplicates.filter((copy) => copy.duplicateOf?.original === filing.original).length;
  if (copies > 0) {
    notes.push({ severity: 'info', text: `${copies} duplicate ${copies === 1 ? 'copy' : 'copies'} of this filing removed.` });
  }

  return {
    status: STATUS[filing.status],
    explanation: explainStatus(filing, filings),
    cards: CARDS[filing.form]?.(filing) ?? [],
    notes,
  };
}