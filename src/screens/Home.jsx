import { useState } from 'react';
import QuickCaptureButton from '../components/QuickCaptureButton.jsx';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { listRecords } from '../lib/db.js';
import { listDrafts } from '../lib/extras.js';
import { needsDetails } from '../lib/records.js';
import { templates } from '../lib/templates.js';

function MenuButton({ label, onClick, children }) {
  return (
    <button className="menu-btn" onClick={onClick}>
      <span className="mi" aria-hidden="true"><svg viewBox="0 0 24 24">{children}</svg></span>
      <span className="ml">{label}</span>
      <span className="chev" aria-hidden="true">›</span>
    </button>
  );
}

// Shown only until EcoSnap is saved on this device. After that, the header says it is ready.
function SaveOffline({ online, copy }) {
  const saving = copy.state === 'saving';
  return (
    <button className="menu-btn" disabled={saving || !online} onClick={copy.save}>
      <span className="mi" aria-hidden="true"><svg viewBox="0 0 24 24">
        <path d="M7 18h11a4 4 0 0 0 .6-7.95A6 6 0 0 0 7.2 8.1 5 5 0 0 0 7 18z" fill="none" stroke="#2e6b30" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12.5 10.5v5m-2.3-2.2l2.3 2.3 2.3-2.3" fill="none" stroke="#2e6b30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg></span>
      <span className="ml">
        {saving ? `Saving for offline… ${copy.percent}%` : 'Save for offline'}
        {saving && <progress max="100" value={copy.percent} aria-label="Saving for offline" />}
        {!saving && <small className={copy.problem && online ? 'problem' : ''}>{
          !online ? 'Connect to the internet once to save it'
            : copy.problem ? `Could not finish: ${copy.problem}. Tap to try again.`
              : 'One tap, then no internet needed'
        }</small>}
      </span>
    </button>
  );
}

export default function Home({ online, copy, show }) {
  const [drafts, setDrafts] = useState([]);
  const [waiting, setWaiting] = useState(0); // quick captures that need details
  useRecordsChanged(() => {
    listDrafts().then(setDrafts).catch(() => {});
    listRecords().then(list => setWaiting(list.filter(needsDetails).length)).catch(() => {});
  });

  return (
    <section id="home" className="screen home">
      <div className="home-hero">
        <h1>EcoSnap</h1>
        <p className="tagline">Ready for field discovery?</p>
      </div>
      <nav className="menu" aria-label="Main menu">
        <QuickCaptureButton className="menu-btn quick-btn" onSaved={recordId => show('captured', { recordId })}>
          {saving => <>
            <span className="mi" aria-hidden="true"><svg viewBox="0 0 24 24">
              <path d="M13.5 2L4.5 13.5h6L9 22l10-12.5h-6.5z" fill="#fff" />
            </svg></span>
            <span className="ml">{saving ? 'Saving photo…' : 'Quick Capture'}<small>Photo first, details later</small></span>
          </>}
        </QuickCaptureButton>
        {waiting > 0 && (
          <button className="menu-btn draft-btn" onClick={() => show('notebook', { waiting: true })}>
            <span className="draft-icon" aria-hidden="true">📝</span>
            <span className="ml">{waiting === 1 ? '1 observation needs details' : `${waiting} observations need details`}</span>
            <span className="chev" aria-hidden="true">›</span>
          </button>
        )}
        {drafts.map(draft => (
          <button key={draft.key} className="menu-btn draft-btn"
            onClick={() => show('form', { type: draft.type, recordId: draft.recordId })}>
            <span className="draft-icon" aria-hidden="true">{templates[draft.type]?.icon}</span>
            <span className="ml">
              <small>{draft.recordId ? 'Continue editing' : 'Continue draft'}</small>
              {draft.name.trim() || `${templates[draft.type]?.name} observation`}
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </button>
        ))}
        <MenuButton label="New Observation" onClick={() => show('choose')}>
          <path d="M9 4h6l1.6 2H20a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3.4z" fill="#2e6b30" />
          <circle cx="12" cy="13" r="4.2" fill="#fff" />
          <circle cx="12" cy="13" r="2.6" fill="#2e6b30" />
        </MenuButton>
        <MenuButton label="Saved Records" onClick={() => show('notebook')}>
          <path d="M2 6a1 1 0 0 1 1-1h6l2 2h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" fill="#2e6b30" />
          <path d="M2 10h20v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" fill="#3f8a3c" />
        </MenuButton>
        <a className="menu-btn" href="/share.html">
          <span className="mi" aria-hidden="true"><svg viewBox="0 0 24 24">
            <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5z" fill="none" stroke="#2e6b30" strokeWidth="2" strokeLinejoin="round" />
          </svg></span>
          <span className="ml">Share EcoSnap</span>
          <span className="chev" aria-hidden="true">›</span>
        </a>
        {/* Last, so the other buttons do not move when it goes away. */}
        {(copy.state === 'no' || copy.state === 'saving') && <SaveOffline online={online} copy={copy} />}
      </nav>
    </section>
  );
}
