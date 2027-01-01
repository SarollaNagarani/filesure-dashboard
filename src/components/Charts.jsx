import { useState } from 'react';
import {
  CartesianGrid, LabelList, Legend, Line, LineChart, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { buildChartData } from '../processing/chartData.js';
import { formatLakhs } from '../processing/company.js';
import Icon from './Icon.jsx';

const PURPLE = '#7b1fa2';
const LILAC = '#c79be8';
const AMBER = '#b45309';
const TABS = [['money', 'Revenue & Profit'], ['margin', 'Profit Margin']];

export default function Charts({ trends, missingYears }) {
  const [tab, setTab] = useState('money');
  const rows = buildChartData(trends, missingYears);
  const suspect = trends.filter((row) => row.flag === 'suspect').map((row) => row.year);

  if (trends.length === 0) {
    return (
      <section id="performance" className="card">
        <h2>Financial Performance</h2>
        <p className="muted">There are no accounts to chart.</p>
      </section>
    );
  }

  return (
    <section id="performance" className="card">
      <div className="card-title">
        <span className="tile small-tile"><Icon name="bars" /></span>
        <h2>Financial Performance</h2>
        <div className="tabs">
          {TABS.map(([key, name]) => (
            <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{name}</button>
          ))}
        </div>
      </div>
      {suspect.length > 0 && (
        <p className="warning-note small">⚠ FY {suspect.join(', ')} may be a data error. It is shown as reported.</p>
      )}
      {missingYears.length > 0 && (
        <p className="muted small">No accounts in this data for FY {missingYears.join(', ')}.</p>
      )}

      <ResponsiveContainer width="100%" height={320}>
        {tab === 'money' ? (
          <LineChart data={rows} margin={{ top: 20, right: 24 }}>
            {axes(<Details rows={rows} />)}
            <Legend verticalAlign="top" height={32} iconType="circle" itemSorter={null} />
            <ReferenceLine y={0} stroke="#64748b" />
            {gapMarkers(missingYears)}
            <Line name="Revenue (₹ lakhs)" dataKey="revenue" stroke={PURPLE} strokeWidth={2.5}
              dot={<Dot />} isAnimationActive={false}>
              <LabelList dataKey="revenue" position="top" offset={10} fontSize={11} />
            </Line>
            <Line name="Profit (₹ lakhs)" dataKey="profit" stroke={LILAC} strokeWidth={2.5}
              dot={<Dot color={LILAC} />} isAnimationActive={false} />
          </LineChart>
        ) : (
          <LineChart data={rows} margin={{ top: 20, right: 24 }}>
            {axes(<Details rows={rows} />)}
            <ReferenceLine y={0} stroke="#64748b" />
            {gapMarkers(missingYears)}
            <Line dataKey="margin" stroke={PURPLE} strokeWidth={2.5} dot={<Dot />} isAnimationActive={false}>
              <LabelList dataKey="margin" position="top" offset={10} fontSize={11} formatter={percent} />
            </Line>
          </LineChart>
        )}
      </ResponsiveContainer>
    </section>
  );
}

const percent = (value) => (value === null || value === undefined ? '' : `${value}%`);

// A plain function, not a component, so Recharts can see the axes.
function axes(details) {
  return [
    <CartesianGrid key="grid" stroke="#ece6f5" />,
    <XAxis key="x" dataKey="year" tick={{ fontSize: 12 }} />,
    <YAxis key="y" tick={{ fontSize: 12 }} width={48} />,
    <Tooltip key="tip" content={details} />,
  ];
}

// A dashed line labelled "No data" on each year without accounts.
function gapMarkers(years) {
  return years.map((year) => (
    <ReferenceLine key={year} x={year} stroke={AMBER} strokeDasharray="4 4"
      label={{ value: 'No data', angle: -90, fill: AMBER, fontSize: 11, position: 'insideLeft' }} />
  ));
}

// Amber, larger dot for a suspicious year.
function Dot({ cx, cy, payload, value, color = PURPLE }) {
  if (value === null || value === undefined || cy === null || cy === undefined) return null;
  const bad = payload.flag === 'suspect';
  return <circle cx={cx} cy={cy} r={bad ? 7 : 4} fill={bad ? AMBER : color} stroke="#fff" strokeWidth={2} />;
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