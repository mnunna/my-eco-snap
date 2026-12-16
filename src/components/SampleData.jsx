import { useState } from 'react';
import { loadSampleData, removeSampleData } from '../lib/sample.js';

// Runs one action at a time, and keeps the reason when it fails.
function useActions() {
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
  return { busy, run, message: problem && <p className="problem" role="status">{problem}</p> };
}

// In Settings: load the sample observations, or reset and remove them.
export default function SampleData({ count }) {
  const { busy, run, message } = useActions();
  return (
    <div className="set-block">
      <b>Sample data</b>
      <p>{count ? `${count} made-up ${count === 1 ? 'observation is' : 'observations are'} loaded. Remove them before you send real observations to the lab.`
        : 'Made-up observations, for testing and demos. Your own observations do not change.'}</p>
      <div className="card-btns">
        {count ? <>
          <button className="card-btn" disabled={busy} onClick={() => run(removeSampleData)}>Remove sample data</button>
          <button className="card-btn" disabled={busy} onClick={() => run(loadSampleData)}>Reset sample data</button>
        </> : <button className="card-btn" disabled={busy} onClick={() => run(loadSampleData)}>{busy ? 'Loading sample data…' : 'Load sample data'}</button>}
      </div>
      {message}
    </div>
  );
}

// On an empty screen: a quiet way to see what it looks like with something in it.
export function TrySampleData() {
  const { busy, run, message } = useActions();
  return <>
    <button className="linkish" disabled={busy} onClick={() => run(loadSampleData)}>{busy ? 'Loading sample data…' : 'Just looking around? Try sample data'}</button>
    {message}
  </>;
}

// One line on the screens whose numbers include sample observations.
export function SampleNote({ count, show }) {
  return (
    <div className="sample-note">
      <span>Includes {count} sample {count === 1 ? 'observation' : 'observations'}</span>
      <button onClick={() => show('settings')}>Manage</button>
    </div>
  );
}
