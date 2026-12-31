import { useEffect, useState } from 'react';
import { loadCompanyData } from './processing/load.js';
import { Header, Sidebar } from './components/Header.jsx';
import Overview from './components/Overview.jsx';
import { Insights, DataQuality } from './components/Findings.jsx';
import FilingsTable from './components/FilingsTable.jsx';
import Charts from './components/Charts.jsx';
import Timeline from './components/Timeline.jsx';

export default function App() {
  const [data, setData] = useState(null);

  useEffect(() => {
    loadCompanyData().then(setData);
  }, []);

  return (
    <>
      <Header />
      {!data && <p className="state">Loading filings...</p>}
      {data?.error && <p className="state" role="alert">{data.error}</p>}
            {data?.filings?.length === 0 && (
        <p className="state">The file loaded, but it has no filings to show.</p>
      )}
      {data?.filings?.length > 0 && (
        <div className="layout">
          <Sidebar />
          <main>
            <Overview data={data} />
            <Insights insights={data.insights} />
                        <Charts trends={data.trends} missingYears={data.missingYears} />
                        <Timeline events={data.timeline} />
            <DataQuality findings={data.findings} />
            <FilingsTable filings={data.filings} duplicates={data.duplicates} />
          </main>
        </div>
      )}
    </>
  );
}