// Growth, margins and unusual movements.

const BIG_JUMP = 10; // 10x up or down: possible data error
export const LARGE_CHANGE = 50; // percent: a real but noteworthy movement

const round = (value) => Number(value.toFixed(1));
const startYear = (label) => Number(label.slice(0, 4));

export const profitMargin = (revenue, profit) =>
  (revenue > 0 && profit !== null ? round((profit / revenue) * 100) : null);

export function buildTrends(years) {
  const rows = [];
  for (const { financialYear, primary } of years) {
    const { revenueLakhs: revenue, profitLakhs: profit } = primary;
    const last = rows.at(-1);
    // Compare only with the year immediately before. Gaps are not bridged.
    const previous = last && startYear(financialYear) - startYear(last.year) === 1 ? last : null;

    // Why there is no revenue growth figure, so the screen can say so.
    let growthNote = null;
    if (!last) growthNote = 'No earlier year to compare';
    else if (!previous) growthNote = 'Previous year has no accounts';
    else if (revenue === null || previous.revenue === null) growthNote = 'Revenue figure not available';
    else if (previous.revenue === 0) growthNote = 'Previous revenue was zero';

    const row = {
      year: financialYear,
      sourceId: primary.id,
      revenue,
      profit,
      margin: profitMargin(revenue, profit),
      revenueChange: null,
      profitChange: null,
      flag: null, // 'suspect', 'after-suspect' or 'large'
      growthNote,
    };

    if (previous && profit !== null && previous.profit !== null) {
      row.profitChange = Number((profit - previous.profit).toFixed(2));
    }
    if (previous && revenue !== null && previous.revenue > 0) {
      const ratio = revenue / previous.revenue;
      row.revenueChange = round((ratio - 1) * 100);

      if (previous.flag === 'suspect') row.flag = 'after-suspect';
      else if (ratio >= BIG_JUMP || ratio <= 1 / BIG_JUMP) row.flag = 'suspect';
      else if (Math.abs(row.revenueChange) > LARGE_CHANGE) row.flag = 'large';
    }
    rows.push(row);
  }
  return rows;
}