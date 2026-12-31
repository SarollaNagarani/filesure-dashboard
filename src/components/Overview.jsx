import { buildProfile, formatDate, formatLakhs } from '../processing/company.js';

export default function Overview({ data }) {
  const profile = buildProfile(data.filings);
  const latest = data.trends.at(-1);
  const holders = data.shareholders.at(-1);
  const suspectBefore = latest?.flag === 'after-suspect';

  let revenueNote = 'No earlier year to compare';
  if (suspectBefore) revenueNote = 'Growth hidden: previous year needs checking';
  else if (latest?.revenueChange != null) revenueNote = `${latest.revenueChange}% on the year before`;

  let profitNote = 'No earlier year to compare';
  if (suspectBefore) profitNote = 'Change hidden: previous year needs checking';
  else if (latest?.profitChange != null) profitNote = `${formatLakhs(latest.profitChange)} on the year before`;

  return (
    <section id="overview">
      <div className="card">
        <h1>{data.company}</h1>
        <p className="muted">{data.note}</p>
        <dl className="facts">
          <Fact label="Incorporated" value={formatDate(profile.incorporated)} />
          <Fact label="CIN" value="Not in source data" />
          <Fact label="Latest accounts" value={latest ? `FY ${latest.year}` : 'None'} />
          <Fact label="Capital at incorporation" value={formatLakhs(profile.capitalLakhs)} />
          <Fact label="Directors (from filings)" value={profile.directors.join(', ') || 'Not available'} />
        </dl>
      </div>

      <div className="metrics">
        <Metric label="Latest revenue" value={formatLakhs(latest?.revenue)} note={revenueNote} />
        <Metric label="Latest profit" value={formatLakhs(latest?.profit)} note={profitNote} />
        <Metric label="Shareholders" value={holders?.count ?? 'Not available'}
          note={holders ? `As of FY ${holders.year}` : 'No annual return'} />
        <Metric label="Incorporation year" value={profile.incorporated?.slice(0, 4) ?? 'Not available'}
          note="From the incorporation filing" />      </div>
    </section>
  );
}

function Fact({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Metric({ label, value, note }) {
  return (
    <div className="card">
      <p className="label">{label}</p>
      <p className="value">{value}</p>
      <p className="muted small">{note}</p>
    </div>
  );
}