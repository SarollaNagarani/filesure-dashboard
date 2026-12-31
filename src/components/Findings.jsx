export function Insights({ insights }) {
  return (
    <section id="insights" className="card">
      <h2>Key insights</h2>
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
        <article key={`${item.title}-${index}`} className={`finding ${item.severity}`}>
          <h3>
            {item.title}
            <span className="badge">{item.severity === 'warning' ? 'Needs attention' : 'Handled'}</span>
          </h3>
          <p><strong>Detected:</strong> {item.detected}</p>
          <p><strong>Why it matters:</strong> {item.why}</p>
          <p><strong>How we handled it:</strong> {item.handled}</p>
        </article>
      ))}
    </section>
  );
}