const SECTIONS = [
  ['overview', 'Overview'],
  ['insights', 'Key insights'],
  ['performance', 'Financials'],
  ['timeline', 'Timeline'],
  ['quality', 'Data quality'],
  ['filings', 'Filings'],
];

export function Header() {
  return (
    <header className="header">
      <span className="logo">FILESURE</span>
      <nav>
        <a href="#overview">Company Story</a>
        <a href="#filings">Filings</a>
      </nav>
    </header>
  );
}

export function Sidebar() {
  return (
    <aside className="sidebar">
      <p className="label">On this page</p>
      {SECTIONS.map(([id, name]) => (
        <a key={id} href={`#${id}`}>{name}</a>
      ))}
    </aside>
  );
}