// Basic checks. A bad record is reported, never allowed to crash the app.

export function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Problems with the file as a whole. Returns a message, or null if usable.
export function checkFile(data) {
  if (!isObject(data)) return 'The data file does not contain a JSON object.';
  if (!Array.isArray(data.filings)) return 'The data file has no "filings" list.';
  return null;
}

// "2021-22" is valid. "2021-23" or "2021" is not.
export function isFinancialYear(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  return Boolean(match) && (Number(match[1]) + 1) % 100 === Number(match[2]);
}