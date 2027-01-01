import { isFinancialYear, amountProblem } from './validate.js';

// How many lakhs one unit is worth.
const TO_LAKHS = {
  rupees: (value) => value / 100000,
  lakhs: (value) => value,
  crores: (value) => value * 100,
};

// Other spellings of the same three units.
const UNIT_NAMES = {
  rupee: 'rupees', rupees: 'rupees', inr: 'rupees',
  lakh: 'lakhs', lakhs: 'lakhs', lac: 'lakhs', lacs: 'lakhs',
  crore: 'crores', crores: 'crores', cr: 'crores',
};

export function normalizeUnit(unit) {
  const key = String(unit ?? '').trim().toLowerCase();
  return Object.hasOwn(UNIT_NAMES, key) ? UNIT_NAMES[key] : null;
}

// Returns null when we cannot convert safely. We never guess a unit.
export function toLakhs(value, unitName) {
  const unit = normalizeUnit(unitName);
  if (!Number.isFinite(value) || !unit) return null;
  // Rounding removes floating point noise such as 637.9999999999999.
  return Number(TO_LAKHS[unit](value).toFixed(5));
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Splits the supported layouts into year, month and day.
function readParts(text) {
  // 2019-10-29 or 2019/10/29
  let m = /^(\d{4})([-/])(\d{1,2})\2(\d{1,2})$/.exec(text);
  if (m) return { year: m[1], month: m[3], day: m[4], dayFirst: false };

  // 29/10/2019, 29-10-2019 or 29.10.2019 (day first, the Indian convention)
  m = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{4})$/.exec(text);
  if (m) return { year: m[4], month: m[3], day: m[1], dayFirst: true };

  // 29 Oct 2019, 29-October-2019
  m = /^(\d{1,2})[ -]([A-Za-z]{3,9})[ -](\d{4})$/.exec(text);
  const month = m ? MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1 : 0;
  return month ? { year: m[3], month: String(month), day: m[1], dayFirst: false } : null;
}

// Returns the date as YYYY-MM-DD, or null if it cannot be read.
export function normalizeDate(text) {
  const parts = typeof text === 'string' ? readParts(text.trim()) : null;
  if (!parts) return { date: null, ambiguous: false };

  const day = parts.day.padStart(2, '0');
  const month = parts.month.padStart(2, '0');
  const date = `${parts.year}-${month}-${day}`;

  // Rejects impossible dates such as 2021-02-30.
  const check = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(check.getTime()) || check.toISOString().slice(0, 10) !== date) {
    return { date: null, ambiguous: false };
  }

  // 03/04/2021 could be read two ways. 29/10/2019 cannot.
  const ambiguous = parts.dayFirst && Number(day) <= 12 && day !== month;
  return { date, ambiguous };
}

// Turns "FY 2021-22", "2021-2022" or "2021/22" into "2021-22".
export function normalizeFinancialYear(value) {
  if (typeof value !== 'string') return null;
  const m = /^(?:FY\s*)?(\d{4})\s*[-/\u2013]\s*(\d{2}|\d{4})$/i.exec(value.trim());
  if (!m) return null;
  if (m[2].length === 4 && Number(m[2]) !== Number(m[1]) + 1) return null;
  const label = `${m[1]}-${m[2].slice(-2)}`;
  return isFinancialYear(label) ? label : null;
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
    financialYear = normalizeFinancialYear(raw.financial_year);
    if (!financialYear) issues.push(`Financial year "${raw.financial_year}" is not valid.`);
  }

  // An invalid value becomes null (never 0) and the reason is recorded.
  const money = (value, unit, label, options) => {
    const problem = amountProblem(value, options);
    if (problem) {
      issues.push(`${label} ${problem}.`);
      return null;
    }
    const lakhs = toLakhs(value, unit);
    if (lakhs === null) issues.push(`${label} has an unknown unit (${unit ?? 'none given'}).`);
    return lakhs;
  };

  // Fields ending in _inr are always rupees. They are optional.
  const rupees = (field) => (raw[field] == null ? null : money(raw[field], 'rupees', `Field "${field}"`));

  const isAccounts = raw.form === 'Accounts';

  const filing = {
    id: raw.id ?? null,
    form: raw.form ?? 'Unknown',
    filedDate: date,
    financialYear,
    reportedUnit: raw.unit ?? null,
    revenueLakhs: isAccounts ? money(raw.revenue, raw.unit, 'Revenue') : null,
    profitLakhs: isAccounts ? money(raw.profit, raw.unit, 'Profit', { allowNegative: true }) : null,
    capitalLakhs: rupees('capital_inr'),
    raisedLakhs: rupees('raised_inr'),
    amountLakhs: rupees('amount_inr'),
    // "Unrevised" and "not revised" must not count.
    isRevised: /\brevised\b/i.test(raw.note ?? '') && !/\bnot\s+revised\b/i.test(raw.note ?? ''),
    status: 'active',
    issues,
    raw,
    original,
  };

  if (filing.form === 'Accounts') {
    if (!financialYear) issues.push('Accounts filing has no usable financial year.');
    const { revenueLakhs: revenue, profitLakhs: profit } = filing;
    if (revenue !== null && profit !== null && Math.abs(profit) > revenue) {
      issues.push(`Profit or loss (${profit} lakhs) is larger than revenue (${revenue} lakhs). Please verify.`);
    }
    // An Indian financial year ends on 31 March.
    if (date && financialYear && date <= `${Number(financialYear.slice(0, 4)) + 1}-03-31`) {
      issues.push(`Filed on ${date}, before financial year ${financialYear} had ended.`);
    }
  }

  return filing;
}