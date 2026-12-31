// Company profile facts, worked out from the filings (sorted by date).

export function buildProfile(filings) {
  const incorporation = filings.find((f) => f.form === 'Incorporation');

  // Start with the first directors, then apply each joining and leaving.
  const directors = new Set(incorporation?.raw.directors ?? []);
  for (const { form, raw } of filings) {
    if (form === 'Director joined' && raw.name) directors.add(raw.name);
    if (form === 'Director left') directors.delete(raw.name);
  }

  return {
    incorporated: incorporation?.filedDate ?? null,
    capitalLakhs: incorporation?.capitalLakhs ?? null,
    directors: [...directors],
  };
}

export function formatDate(date) {
  if (!date) return 'Date not available';
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
}

export function formatLakhs(value) {
  if (value === null || value === undefined) return 'Not available';
  const sign = value < 0 ? '-' : '';
  return `${sign}₹${Math.abs(value).toLocaleString('en-IN', { maximumFractionDigits: 5 })} L`;
}