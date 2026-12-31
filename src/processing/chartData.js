// One row per financial year, including years with no accounts (values stay null).
export function buildChartData(trends, missingYears) {
  const gaps = missingYears.map((year) => ({
    year, revenue: null, profit: null, margin: null, flag: 'missing',
  }));
  return [...trends, ...gaps].sort((a, b) => a.year.localeCompare(b.year));
}