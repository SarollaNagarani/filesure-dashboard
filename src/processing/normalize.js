import { isFinancialYear } from './validate.js';

// How many lakhs one unit is worth.
const TO_LAKHS = {
  rupees: (value) => value / 100000,
  lakhs: (value) => value,
  crores: (value) => value * 100,
};

// Returns null when we cannot convert safely. We never guess a unit.
export function toLakhs(value, unit) {
  if (!Number.isFinite(value) || !Object.hasOwn(TO_LAKHS, unit)) return null;
  // Rounding removes floating point noise such as 637.9999999999999.
  return Number(TO_LAKHS[unit](value).toFixed(5));
}

// Accepts YYYY-MM-DD and DD/MM/YYYY (the Indian convention).
export function normalizeDate(text) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const slash = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!iso && !slash) return { date: null, ambiguous: false };

  const [year, month, day] = iso ? [iso[1], iso[2], iso[3]] : [slash[3], slash[2], slash[1]];
  const date = `${year}-${month}-${day}`;

  // Rejects impossible dates such as 2021-02-30.
  const check = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(check.getTime()) || check.toISOString().slice(0, 10) !== date) {
    return { date: null, ambiguous: false };
  }

  // 03/04/2021 could be read two ways. 29/10/2019 cannot.
  const ambiguous = Boolean(slash) && Number(day) <= 12 && day !== month;
  return { date, ambiguous };
}

const isText = (value) => typeof value === 'string' || typeof value === 'number';

// What each displayed field must look like. Anything else could break the screen.
const FIELD_CHECKS = {
  id: isText,
  form: isText,
  name: isText,
  lender: isText,
  shares: Number.isFinite,
  shareholders: Number.isFinite,
  directors: (value) => Array.isArray(value) && value.every(isText),
};

// Returns a safe copy without badly formed fields, and notes what was ignored.
function removeBadFields(original, issues) {
  const safe = { ...original };
  for (const [field, isValid] of Object.entries(FIELD_CHECKS)) {
    if (safe[field] != null && !isValid(safe[field])) {
      delete safe[field];
      issues.push(`Field "${field}" has an unexpected format and was ignored.`);
    }
  }
  return safe;
}

// Turns one raw record into a clean one. The original is kept untouched.
export function normalizeFiling(original) {
  const issues = [];
  const raw = removeBadFields(original, issues);
  const { date, ambiguous } = normalizeDate(raw.filed);

  if (!raw.id) issues.push('Filing ID is missing.');
  if (!raw.form) issues.push('Filing form is missing.');
  if (!date) issues.push(`Filing date "${raw.filed ?? ''}" is missing or invalid.`);
  if (ambiguous) issues.push(`Date "${raw.filed}" was read as day/month/year.`);

  let financialYear = null;
  if (raw.financial_year != null) {
    if (isFinancialYear(raw.financial_year)) financialYear = raw.financial_year;
    else issues.push(`Financial year "${raw.financial_year}" is not valid.`);
  }

  // Fields ending in _inr are always rupees.
  const rupees = (value) => (value == null ? null : toLakhs(value, 'rupees'));

  const filing = {
    id: raw.id ?? null,
    form: raw.form ?? 'Unknown',
    filedDate: date,
    financialYear,
    reportedUnit: raw.unit ?? null,
    revenueLakhs: toLakhs(raw.revenue, raw.unit),
    profitLakhs: toLakhs(raw.profit, raw.unit),
    capitalLakhs: rupees(raw.capital_inr),
    raisedLakhs: rupees(raw.raised_inr),
    amountLakhs: rupees(raw.amount_inr),
    isRevised: /revised/i.test(raw.note ?? ''),
    status: 'active',
    issues,
    raw,
    original,
  };

  if (filing.form === 'Accounts') {
    if (!financialYear) issues.push('Accounts filing has no usable financial year.');
    if (filing.revenueLakhs === null) issues.push('Revenue is missing or has an unknown unit.');
    if (filing.profitLakhs === null) issues.push('Profit is missing or has an unknown unit.');
  }

  return filing;
}