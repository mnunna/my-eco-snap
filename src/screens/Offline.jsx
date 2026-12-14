import { useEffect, useState } from 'react';
import { listRecords } from '../lib/db.js';
import { isSavedForOffline, saveForOffline } from '../lib/offline.js';

const SAVED_TEXT = { checking: 'Checking…', yes: 'Ready ✓', no: 'Not yet', unknown: 'Unavailable' };

export default function Offline({ online, show }) {
  const [saved, setSaved] = useState('checking');
  const [count, setCount] = useState('—');
  const [button, setButton] = useState('⟳ Make app available offline');
  const [busy, setBusy] = useState(false);

  const check = () => isSavedForOffline().then(ok => setSaved(ok ? 'yes' : 'no')).catch(() => setSaved('unknown'));
  useEffect(() => {
    check();
    listRecords().then(records => setCount(records.length)).catch(() => {});
  }, [online]);

  async function prepare() {
    if (!online) { alert('Connect to the internet once to download EcoSnap for offline use.'); return; }
    setBusy(true);
    setButton('Downloading…');
    try {
      await saveForOffline();
      setButton('✓ Ready for offline use');
    } catch (e) {
      setButton('⟳ Make app available offline');
      alert('Could not prepare offline mode: ' + e.message);
    }
    setBusy(false);
    check();
  }

  return (
    <section className="screen">
      <button className="back" onClick={() => show('home')}>← Home</button>
      <h2>Offline Mode</h2>
      <p className="muted">EcoSnap works without internet. Observations are saved on this device.</p>
      <div className="off-card">
        <div className="off-row"><span>Connection</span><b className={online ? 'good' : 'bad'}>{online ? 'Online' : 'Offline'}</b></div>
        <div className="off-row">
          <span>App saved for offline use</span>
          <b className={saved === 'yes' ? 'good' : saved === 'checking' ? '' : 'bad'}>{SAVED_TEXT[saved]}</b>
        </div>
        <div className="off-row"><span>Records on this device</span><b>{count}</b></div>
      </div>
      <button className="btn primary" disabled={busy} onClick={prepare}>{button}</button>
      <div className="hint">
        Tip: open EcoSnap once with internet, then you can use it in the field with no signal. On Android Chrome, use
        menu → <b>Install app</b> to add it to your home screen. On iPhone Safari, tap <b>Share</b> → <b>Add to Home Screen</b>.
      </div>
      <a className="btn secondary" href="/share.html" style={{ textAlign: 'center', textDecoration: 'none' }}>▦ Share EcoSnap with a QR code</a>
    </section>
  );
}
