// Growth, margins and unusual movements.

const BIG_JUMP = 10; // 10x up or down: possible data error
const LARGE_CHANGE = 50; // percent: a real but noteworthy movement

const round = (value) => Number(value.toFixed(1));
const startYear = (label) => Number(label.slice(0, 4));

export function buildTrends(years) {
  const rows = [];
  for (const { financialYear, primary } of years) {
    const { revenueLakhs: revenue, profitLakhs: profit } = primary;
    const last = rows.at(-1);
    // Compare only with the year immediately before. Gaps are not bridged.
    const previous = last && startYear(financialYear) - startYear(last.year) === 1 ? last : null;

    const row = {
      year: financialYear,
      sourceId: primary.id,
      revenue,
      profit,
      margin: revenue > 0 && profit !== null ? round((profit / revenue) * 100) : null,
      revenueChange: null,
      profitChange: null,
      flag: null, // 'suspect', 'after-suspect' or 'large'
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