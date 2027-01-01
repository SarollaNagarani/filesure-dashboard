import Icon from './Icon.jsx';

const LINKS = [
  ['overview', 'Company Story', 'home'],
  ['filings', 'Filings', 'file'],
  ['timeline', 'Timeline', 'clock'],
  ['quality', 'Data quality', 'alert'],
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <a href="#overview" className="logo">FILESURE</a>
      <nav>
        {LINKS.map(([id, name, icon]) => (
          <a key={id} href={`#${id}`}><Icon name={icon} />{name}</a>
        ))}
      </nav>
      <div className="promo">
        <Icon name="bars" size={36} />
        <strong>Turn filings into insights</strong>
        <span>Understand. Analyse. Decide.</span>
      </div>
    </aside>
  );
}

// The data holds one company, so the box searches its filing records.
export function SearchBar({ query, onChange }) {
  return (
    <form className="search" role="search" onSubmit={(event) => {
      event.preventDefault();
      document.getElementById('filings')?.scrollIntoView();
    }}>
      <Icon name="search" />
      <input type="search" value={query} onChange={(event) => onChange(event.target.value)}
        placeholder="Search filings by ID, form or year, then press Enter" aria-label="Search filings" />
    </form>
  );
}