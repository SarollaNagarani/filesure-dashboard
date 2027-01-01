import { useEffect, useState } from 'react';
import { loadCompanyData } from './processing/load.js';
import { Sidebar, SearchBar } from './components/Header.jsx';
import Overview from './components/Overview.jsx';
import { Insights, DataQuality } from './components/Findings.jsx';
import { Journey, FindingsSummary, RecentFilings } from './components/Summary.jsx';
import FilingsTable from './components/FilingsTable.jsx';
import Charts from './components/Charts.jsx';
import Timeline from './components/Timeline.jsx';

export default function App() {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    loadCompanyData().then(setData);
  }, []);

  if (!data) return <p className="state">Loading filings...</p>;
  if (data.error) return <p className="state" role="alert">{data.error}</p>;
  if (data.filings.length === 0) return <p className="state">The file loaded, but it has no filings to show.</p>;

  return (
    <div className="layout">
      <Sidebar />
      <main>
        <SearchBar query={query} onChange={setQuery} />
        <Overview data={data} />
        <div className="grid-main">
          <Charts trends={data.trends} missingYears={data.missingYears} />
          <Journey timeline={data.timeline} />
        </div>
        <div className="grid-three">
          <Insights insights={data.insights} />
          <FindingsSummary findings={data.findings} />
          <RecentFilings filings={data.filings} />
        </div>
        <DataQuality findings={data.findings} />
        <Timeline events={data.timeline} />
        <FilingsTable filings={data.filings} duplicates={data.duplicates}
          findings={data.findings} query={query} />
      </main>
    </div>
  );
}