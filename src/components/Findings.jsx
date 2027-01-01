import Icon from './Icon.jsx';

export function Insights({ insights }) {
  return (
    <section id="insights" className="card">
      <div className="card-title">
        <span className="tile small-tile"><Icon name="bulb" /></span>
        <h2>Key Insights</h2>
      </div>
      {insights.length === 0 && <p className="muted">Not enough data for insights.</p>}
      <ul>
        {insights.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </section>
  );
}

export function DataQuality({ findings }) {
  return (
    <section id="quality" className="card">
      <h2>Data quality and notable findings</h2>
      {findings.length === 0 && <p className="muted">No issues detected.</p>}
      {findings.map((item, index) => (
        <article key={`${item.title}-${index}`} className={`finding level-${item.level.toLowerCase()}`}>
          <div className="finding-header">
            <h3>{item.title}</h3>
            <div className="finding-tags">
              <span className={`badge level-${item.level.toLowerCase()}`}>{item.level} severity</span>
              <span className="badge">{item.severity === 'warning' ? 'Needs attention' : 'Handled'}</span>
            </div>
          </div>
          <p><strong>Detected:</strong> {item.detected}</p>
          <p><strong>Why it matters:</strong> {item.why}</p>
          <p><strong>How we handled it:</strong> {item.handled}</p>
          {item.verify && <p className="verify"><strong>Recommended check:</strong> {item.verify}</p>}
        </article>
      ))}
    </section>
  );
}