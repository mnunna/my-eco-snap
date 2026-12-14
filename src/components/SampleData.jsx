import { useState } from 'react';
import { loadSampleData, removeSampleData } from '../lib/sample.js';

// A button that loads the sample observations. Once they are loaded, a label with ways to reset or remove them.
export default function SampleData({ count }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  async function run(action) {
    setBusy(true);
    setProblem('');
    try {
      await action();
    } catch (e) {
      setProblem('Sample data was not changed: ' + (e.name === 'QuotaExceededError' ? 'device storage is full.' : e.message));
    }
    setBusy(false);
  }

  const message = problem && <p className="problem" role="status">{problem}</p>;
  if (!count) {
    return <>
      <button className="btn secondary" disabled={busy} onClick={() => run(loadSampleData)}>{busy ? 'Loading sample data…' : 'Load sample data'}</button>
      {message}
    </>;
  }
  return (
    <div className="backup warn">
      <p><b>Sample data is loaded</b></p>
      <p>{count} made-up {count === 1 ? 'observation' : 'observations'}, for testing and demos. Backups and spreadsheets include them, marked as sample data. Remove them before you send real observations to the lab.</p>
      <div className="card-btns">
        <button className="card-btn" disabled={busy} onClick={() => run(removeSampleData)}>Remove sample data</button>
        <button className="card-btn" disabled={busy} onClick={() => run(loadSampleData)}>Reset sample data</button>
      </div>
      {message}
    </div>
  );
}
