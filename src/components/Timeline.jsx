import { useState } from 'react';
import { formatDate } from '../processing/company.js';

const PAGE_SIZE = 25;

export default function Timeline({ events }) {
  const [limit, setLimit] = useState(PAGE_SIZE);

  return (
    <section id="timeline" className="card">
      <h2>Company timeline</h2>
      <p className="muted small">
        Dates are filing dates. An event may have happened earlier than it was filed.
      </p>
      {events.length === 0 && <p className="muted">No events to show.</p>}
      <ol className="timeline">
        {events.slice(0, limit).map((event, index) => (
          <li key={`${event.id}-${index}`}>
            <time>{formatDate(event.date)}</time>
            <strong>{event.text}</strong>
            <span className="muted small">{event.type} · {event.id}</span>
          </li>
        ))}
      </ol>
      {events.length > limit && (
        <button className="more" onClick={() => setLimit(limit + PAGE_SIZE)}>
          Show more ({events.length - limit} left)
        </button>
      )}
    </section>
  );
}