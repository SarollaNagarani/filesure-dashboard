import { buildProfile, formatDate, formatLakhs } from '../processing/company.js';
import Icon from './Icon.jsx';

<button type="button" className="primary" onClick={() => window.print()}>
  <Icon name="download" />Save or Print Report
</button>

export default function Overview({ data }) {
  const profile = buildProfile(data.filings);
  const latest = data.trends.at(-1);
  const firstHolders = data.shareholders[0];
  const holders = data.shareholders.at(-1);
  // Growth against a suspicious year would mislead, so it is not shown.
  const suspectBefore = latest?.flag === 'after-suspect';

  let revenue = { text: latest?.growthNote ?? 'Not available' };
  let profit = { text: latest?.growthNote === 'Previous year has no accounts'
    ? latest.growthNote : 'No earlier figure to compare' };
  if (suspectBefore) {
    revenue = { text: 'Growth hidden: previous year needs checking' };
    profit = { text: 'Change hidden: previous year needs checking' };
  } else {
    if (latest?.revenueChange != null) {
      revenue = trend(latest.revenueChange, `${Math.abs(latest.revenueChange)}% vs previous year`);
    }
    if (latest?.profitChange != null) {
      profit = trend(latest.profitChange, `${formatLakhs(Math.abs(latest.profitChange))} vs previous year`);
    }
  }

  return (
    <section id="overview">
      <div className="hero">
        <span className="hero-icon"><Icon name="bank" size={48} /></span>
        <div className="hero-text">
          <p className="eyebrow">Company intelligence</p>
          <h1>{data.company}</h1>
          <p className="muted">Company overview • Financial history • Key insights</p>
        </div>
        {/* The browser's print window can save the page as a PDF. */}
        <button type="button" className="primary" onClick={() => window.print()}>
          <Icon name="download" />Download Report
        </button>
      </div>
      {data.note && <p className="muted small">{data.note}</p>}

      <div className="stats">
        <Stat icon="bars" label="Latest Revenue" value={formatLakhs(latest?.revenue)} note={revenue} />
        <Stat icon="coins" label="Latest Profit" value={formatLakhs(latest?.profit)} note={profit} />
        <Stat icon="people" label="Total Shareholders" value={holders?.count ?? 'Not available'}
          note={{ text: holders
            ? `FY ${holders.year}${firstHolders !== holders ? `, was ${firstHolders.count} in FY ${firstHolders.year}` : ''}`
            : 'No annual return' }} />
        <Stat icon="calendar" label="Company Since" value={profile.incorporated?.slice(0, 4) ?? 'Not available'}
          note={{ text: `${data.trends.length} financial years of accounts` }} />
      </div>

      <dl className="card facts">
        <Fact label="Incorporated" value={formatDate(profile.incorporated)} />
        <Fact label="CIN" value="Not in source data" />
        <Fact label="Latest accounts" value={latest ? `FY ${latest.year}` : 'None'} />
        <Fact label="Capital at incorporation" value={formatLakhs(profile.capitalLakhs)} />
        <Fact label="Directors (from filings)" value={profile.directors.join(', ') || 'Not available'} />
      </dl>
    </section>
  );
}

const trend = (change, text) => (change >= 0
  ? { text: `↑ ${text}`, tone: 'up' } : { text: `↓ ${text}`, tone: 'down' });

function Stat({ icon, label, value, note }) {
  return (
    <div className="card stat">
      <span className="tile"><Icon name={icon} size={26} /></span>
      <div>
        <p className="stat-label">{label}</p>
        <p className="value">{value}</p>
        <p className={`small ${note.tone ?? 'muted'}`}>{note.text}</p>
      </div>
    </div>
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