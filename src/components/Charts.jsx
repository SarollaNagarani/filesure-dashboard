import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { buildChartData } from '../processing/chartData.js';
import { formatLakhs } from '../processing/company.js';

const PURPLE = '#a75fb6';
const RED = '#c2413b';
const AMBER = '#b45309';

export default function Charts({ trends, missingYears }) {
  const rows = buildChartData(trends, missingYears);
  const suspect = trends.filter((row) => row.flag === 'suspect').map((row) => row.year);

  if (trends.length === 0) {
    return (
      <section id="performance" className="card">
        <h2>Financial performance</h2>
        <p className="muted">There are no accounts to chart.</p>
      </section>
    );
  }

  return (
    <section id="performance" className="card">
      <h2>Financial performance</h2>
      {suspect.length > 0 && (
        <p className="warning-note">⚠ FY {suspect.join(', ')} may be a data error. It is shown as reported.</p>
      )}
      {missingYears.length > 0 && (
        <p className="muted small">Gaps mean no accounts in this data: FY {missingYears.join(', ')}.</p>
      )}

      <Chart title="Revenue (₹ lakhs)">
        <LineChart data={rows}>
          {axes(rows)}
          <Line dataKey="revenue" stroke={PURPLE} strokeWidth={2} dot={<Dot />}
            connectNulls={false} isAnimationActive={false} />
        </LineChart>
      </Chart>

      <Chart title="Profit and loss (₹ lakhs)">
        <BarChart data={rows}>
          {axes(rows)}
          <ReferenceLine y={0} stroke="#64748b" />
          <Bar dataKey="profit" maxBarSize={36} isAnimationActive={false}>
            {rows.map((row) => (
              <Cell key={row.year}
                fill={row.flag === 'suspect' ? AMBER : row.profit < 0 ? RED : PURPLE} />
            ))}
          </Bar>
        </BarChart>
      </Chart>

      <Chart title="Profit margin (%)">
        <LineChart data={rows}>
          {axes(rows)}
          <ReferenceLine y={0} stroke="#64748b" />
          <Line dataKey="margin" stroke={PURPLE} strokeWidth={2} dot={<Dot />}
            connectNulls={false} isAnimationActive={false} />
        </LineChart>
      </Chart>
    </section>
  );
}

function Chart({ title, children }) {
  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <ResponsiveContainer width="100%" height={230}>{children}</ResponsiveContainer>
    </figure>
  );
}

// A plain function, not a component, so Recharts can see the axes.
function axes(rows) {
  return [
    <CartesianGrid key="grid" stroke="#eef0f3" vertical={false} />,
    <XAxis key="x" dataKey="year" tick={{ fontSize: 12 }} />,
    <YAxis key="y" tick={{ fontSize: 12 }} width={48} />,
    <Tooltip key="tip" content={<Details rows={rows} />} />,
  ];
}

// Amber, larger dot for a suspicious year.
function Dot({ cx, cy, payload, value }) {
  if (value === null || cy === null || cy === undefined) return null;
  const bad = payload.flag === 'suspect';
  return <circle cx={cx} cy={cy} r={bad ? 7 : 4} fill={bad ? AMBER : PURPLE} stroke="#fff" strokeWidth={2} />;
}

function Details({ active, label, rows }) {
  const row = rows.find((item) => item.year === label);
  if (!active || !row) return null;
  return (
    <div className="tooltip">
      <strong>FY {row.year}</strong>
      {row.flag === 'missing' ? (
        <p>No accounts in this data</p>
      ) : (
        <>
          <p>Revenue: {formatLakhs(row.revenue)}</p>
          <p>Profit: {formatLakhs(row.profit)}</p>
          <p>Margin: {row.margin === null ? 'Not available' : `${row.margin}%`}</p>
          {row.flag === 'suspect' && <p className="warning-note">Needs verification</p>}
        </>
      )}
    </div>
  );
}