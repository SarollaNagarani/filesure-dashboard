// The compact cards. Each links to the full section further down the page.
import { formatDate } from '../processing/company.js';
import { buildJourney, filingSummary } from '../processing/summary.js';
import Icon from './Icon.jsx';

const SHOWN = 5;

function Title({ icon, children, href }) {
  return (
    <div className="card-title">
      <span className="tile small-tile"><Icon name={icon} /></span>
      <h2>{children}</h2>
      {href && <a href={href}>View all →</a>}
    </div>
  );
}

export function Journey({ timeline }) {
  const years = buildJourney(timeline);
  return (
    <section className="card">
      <Title icon="clock" href="#timeline">Company Journey</Title>
      <p className="muted small">By filing year</p>
      {years.length === 0 && <p className="muted">No events to show.</p>}
      <ol className="journey">
        {years.map(({ year, events }) => (
          <li key={year}>
            <strong>{year}</strong>
            <span>{events.join('. ')}.</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function FindingsSummary({ findings }) {
  return (
    <section className="card tint-amber">
      <Title icon="alert" href="#quality">Data Quality</Title>
      {findings.length === 0 && <p className="muted">No issues detected.</p>}
      <ul className="dots">
        {findings.slice(0, SHOWN).map((item, index) => (
          <li key={`${item.title}-${index}`}>
            <strong>{item.title}</strong> <span className="muted">({item.level})</span>: {item.detected}
          </li>
        ))}
      </ul>
      {findings.length > SHOWN && <p className="small muted">{findings.length - SHOWN} more below.</p>}
    </section>
  );
}

export function RecentFilings({ filings }) {
  const recent = filings.filter((f) => f.filedDate && f.status === 'active').slice(-4).reverse();
  return (
    <section className="card">
      <Title icon="file" href="#filings">Recent Filings</Title>
      <ul className="recent">
        {recent.map((f, index) => (
          <li key={`${f.id}-${index}`}>
            <strong>{f.form}</strong>
            <span className="muted small">{formatDate(f.filedDate)}</span>
            <span className="small">{filingSummary(f)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}