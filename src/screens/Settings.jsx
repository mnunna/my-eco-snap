import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import SampleData from '../components/SampleData.jsx';
import { useTotals } from '../components/useTotals.js';
import { clearRecords } from '../lib/db.js';
import { deleteEdits } from '../lib/extras.js';
import { tellScreens } from '../lib/quick.js';

function Switch({ icon, label, note, on, onClick }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="set" onClick={onClick}>
      <Icon name={icon} />
      <span className="ml">{label}{note && <small>{note}</small>}</span>
      <span className="switch" aria-hidden="true" />
    </button>
  );
}

function OfflineCopy({ online, copy }) {
  if (copy.state === 'ready') return <div className="set"><Icon name="check" /><span className="ml">Ready for offline<small>EcoSnap works without internet</small></span></div>;
  const saving = copy.state === 'saving';
  return (
    <button type="button" className="set" disabled={!online || copy.state !== 'no'} onClick={copy.save}>
      <Icon name="download" />
      <span className="ml">
        {saving ? `Saving for offline… ${copy.percent}%` : 'Save for offline'}
        <small>{copy.state === 'unavailable' ? 'This browser cannot save it'
          : !online ? 'Connect to the internet once to save it'
            : copy.problem ? `Could not finish: ${copy.problem}. Tap to try again.` : 'One tap, then no internet needed'}</small>
      </span>
    </button>
  );
}

function DeleteAll({ records, unsafe, show }) {
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState('');
  async function remove() {
    try {
      await clearRecords();
      await deleteEdits(records).catch(() => {});
      setMessage('✓ Everything is deleted.');
    } catch (e) {
      setMessage('Could not delete: ' + e.message);
    }
    setAsking(false);
    tellScreens();
  }
  if (!asking) {
    return <>
      {records.length > 0 && <button className="btn danger" onClick={() => { setMessage(''); setAsking(true); }}>Delete all observations</button>}
      {message && <p role="status">{message}</p>}
    </>;
  }
  return (
    <div className="backup warn">
      <p><b>Delete all {records.length} from this device?</b></p>
      <p>{unsafe ? `${unsafe} not in a backup will be lost for good.` : 'You can restore the ones in your backup file.'}</p>
      <div className="card-btns">
        {unsafe > 0 && <button className="card-btn strong" onClick={() => show('backup', { from: 'Settings' })}>Back up first</button>}
        <button className="card-btn del-one" onClick={remove}>Delete everything</button>
        <button className="card-btn" onClick={() => setAsking(false)}>Cancel</button>
      </div>
    </div>
  );
}

// What people need now and then, kept away from the observations.
export default function Settings({ online, copy, field, switchField, dark, switchTheme, back, show }) {
  const { records, samples, unsafe, problem } = useTotals();
  return (
    <section className="screen">
      <button className="back" onClick={back}>← Back</button>
      <h2>Settings</h2>
      <h3 className="set-title">Display</h3>
      <div className="set-box">
        <Switch icon="glove" label="Glove mode" note="Big buttons for gloves and rain" on={field} onClick={switchField} />
        <Switch icon="moon" label="Dark theme" on={dark} onClick={switchTheme} />
      </div>
      <h3 className="set-title">App</h3>
      <div className="set-box">
        <OfflineCopy online={online} copy={copy} />
        <a className="set" href="/share.html">
          <Icon name="qr" />
          <span className="ml">Share EcoSnap<small>QR code to open it on another phone</small></span>
          <span className="chev"><Icon name="chevron" /></span>
        </a>
      </div>
      <h3 className="set-title">Data on this device</h3>
      {problem && <p className="problem">{problem}</p>}
      {records && <>
        <div className="set-box">
          <button type="button" className="set" onClick={() => show('backup', { from: 'Settings' })}>
            <Icon name="export" />
            <span className="ml">Back up & export<small>{unsafe ? `${unsafe} not backed up yet` : 'Spreadsheet and photos for the lab'}</small></span>
            <span className="chev"><Icon name="chevron" /></span>
          </button>
          <SampleData count={samples} />
        </div>
        <DeleteAll records={records} unsafe={unsafe} show={show} />
      </>}
    </section>
  );
}
