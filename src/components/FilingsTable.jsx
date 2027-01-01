import { useState } from 'react';
import { formatDate } from '../processing/company.js';
import { filingSummary } from '../processing/summary.js';
import { STATUS } from '../processing/filingDetails.js';
import FilingDetails from './FilingDetails.jsx';

const PAGE_SIZE = 25;

export default function FilingsTable({ filings, duplicates, findings, query = '' }) {
  const [selected, setSelected] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const rows = [...filings, ...duplicates.map((f) => ({ ...f, status: 'duplicate' }))]
    .filter((f) => `${f.id} ${f.form} ${f.financialYear ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (a.filedDate ?? '9999').localeCompare(b.filedDate ?? '9999'));

  return (
    <section id="filings" className="card">
      <h2>Filing records</h2>
      {rows.length === 0 && <p className="muted">No filings match.</p>}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Form</th><th>Filed</th><th>Year</th>
              <th>Details</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((f, index) => (
              <tr key={`${f.id}-${index}`}>
                <td data-label="ID">{f.id ?? 'Not available'}</td>
                <td data-label="Form">{f.form}</td>
                <td data-label="Filed">{formatDate(f.filedDate)}</td>
                <td data-label="Year">{f.financialYear ?? '-'}</td>
                <td data-label="Details">{filingSummary(f)}</td>
                <td data-label="Status">
                  {STATUS[f.status]}{f.status === 'superseded' && ` by ${f.supersededBy}`}
                </td>
                <td data-label="Actions">
                  <button type="button" aria-haspopup="dialog" onClick={() => setSelected(f)}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > limit && (
        <button className="more" onClick={() => setLimit(limit + PAGE_SIZE)}>
          Show more ({rows.length - limit} left)
        </button>
      )}
      {selected && (
        <FilingDetails filing={selected} filings={filings} duplicates={duplicates} findings={findings}
          onSelect={setSelected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}