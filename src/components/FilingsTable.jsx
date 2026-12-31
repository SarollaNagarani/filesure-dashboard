import { useState } from 'react';
import { formatDate, formatLakhs } from '../processing/company.js';

function summary(f) {
  if (f.form === 'Accounts') {
    return `Revenue ${formatLakhs(f.revenueLakhs)}, profit ${formatLakhs(f.profitLakhs)}`;
  }
  if (f.form === 'Annual return') return `${f.raw.shareholders ?? 'Unknown'} shareholders`;
  const money = f.capitalLakhs ?? f.raisedLakhs ?? f.amountLakhs;
  if (money !== null) return formatLakhs(money);
  return f.raw.name ?? '-';
}

const PAGE_SIZE = 25;
const STATUS = { active: 'Active', superseded: 'Superseded', duplicate: 'Duplicate, removed' };

export default function FilingsTable({ filings, duplicates }) {
  const [openKey, setOpenKey] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const rows = [...filings, ...duplicates.map((f) => ({ ...f, status: 'duplicate' }))]
    .sort((a, b) => (a.filedDate ?? '9999').localeCompare(b.filedDate ?? '9999'));

  return (
    <section id="filings" className="card">
      <h2>Filing records</h2>
      {rows.length === 0 && <p className="muted">There are no filings in this file.</p>}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Form</th><th>Filed</th><th>Year</th>
              <th>Details</th><th>Status</th><th>Source</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((f, index) => {
              const key = `${f.id}-${index}`;
              return [
                <tr key={key}>
                  <td data-label="ID">{f.id ?? '-'}</td>
                  <td data-label="Form">{f.form}</td>
                  <td data-label="Filed">{formatDate(f.filedDate)}</td>
                  <td data-label="Year">{f.financialYear ?? '-'}</td>
                  <td data-label="Details">{summary(f)}</td>
                  <td data-label="Status">{STATUS[f.status]}</td>
                  <td data-label="Source">
                    <button aria-expanded={openKey === key}
                      onClick={() => setOpenKey(openKey === key ? null : key)}>
                      {openKey === key ? 'Hide' : 'View'}
                    </button>
                  </td>
                </tr>,
                openKey === key && (
                  <tr key={`${key}-raw`} className="raw-row">
                    <td colSpan="7"><pre>{JSON.stringify(f.original, null, 2)}</pre></td>
                  </tr>
                ),
              ];
            })}
          </tbody>
        </table>
      </div>
      {rows.length > limit && (
        <button className="more" onClick={() => setLimit(limit + PAGE_SIZE)}>
          Show more ({rows.length - limit} left)
        </button>
      )}
    </section>
  );
}