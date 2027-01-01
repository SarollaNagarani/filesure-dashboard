import { useEffect, useRef } from 'react';
import { formatDate } from '../processing/company.js';
import { describeFiling } from '../processing/filingDetails.js';

// A native <dialog> gives Escape to close and keeps keyboard focus inside.
export default function FilingDetails({ filing, filings, duplicates, findings, onSelect, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const { status, explanation, cards, notes } = describeFiling(filing, filings, duplicates, findings);
  const close = () => ref.current.close();

  return (
    <dialog ref={ref} className="details" aria-labelledby="details-title" onClose={onClose}
      onClick={(event) => { if (event.target === ref.current) close(); }}>
      <div className="details-body">
        <header className="details-header">
          <div>
            <p className="label">Filing {filing.id ?? 'Not available'}</p>
            <h2 id="details-title">{filing.form === 'Unknown' ? 'Form not available' : filing.form}</h2>
            <span className={`status ${filing.status}`}>{status}</span>
          </div>
          <button type="button" onClick={close}>Close</button>
        </header>

        <dl className="facts">
          <Fact label="Filing ID" value={filing.id} />
          <Fact label="Form" value={filing.form === 'Unknown' ? null : filing.form} />
          <Fact label="Filing date" value={filing.filedDate && formatDate(filing.filedDate)} />
          <Fact label="Financial year" value={filing.financialYear} />
          <Fact label="Filing status" value={status} />
        </dl>

        {explanation && (
          <div className="notice">
            <h3>{explanation.title}</h3>
            <p>{explanation.text}</p>
            {explanation.related && (
              <button type="button" onClick={() => onSelect(explanation.related)}>
                {explanation.action}
              </button>
            )}
          </div>
        )}

        {cards.length > 0 && (
          <>
            <h3>{filing.form === 'Accounts' ? 'Financial information' : 'Filing information'}</h3>
            <div className="metrics">
              {cards.map((item) => (
                <div key={item.label} className="card">
                  <p className="label">{item.label}</p>
                  <p className="value">{item.value}</p>
                  {item.note && <p className="muted small">{item.note}</p>}
                </div>
              ))}
            </div>
          </>
        )}

        <h3>Data quality</h3>
        {notes.length === 0 && <p className="muted">No issues found for this filing.</p>}
        {notes.map((note) => (
          <div key={note.text} className={`finding ${note.severity}`}>
            {note.title && <strong>{note.title}</strong>}
            <p>{note.text}</p>
          </div>
        ))}

        <details className="raw-source">
          <summary>View raw source</summary>
          <pre>{JSON.stringify(filing.original, null, 2)}</pre>
        </details>
      </div>
    </dialog>
  );
}

function Fact({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || 'Not available'}</dd>
    </div>
  );
}