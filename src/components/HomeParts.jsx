import { useState } from 'react';
import { listRecords } from '../lib/db.js';
import { listDrafts } from '../lib/extras.js';
import { needsDetails } from '../lib/records.js';
import { templates } from '../lib/templates.js';
import { useRecordsChanged } from './useRecordsChanged.js';

// Parts that the normal home screen and the Field Mode home screen share.

// Unfinished work: quick captures that need details, and drafts.
export function Reminders({ show }) {
  const [drafts, setDrafts] = useState([]);
  const [waiting, setWaiting] = useState(0);
  useRecordsChanged(() => {
    listDrafts().then(setDrafts).catch(() => {});
    listRecords().then(list => setWaiting(list.filter(needsDetails).length)).catch(() => {});
  });

  return (
    <>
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
    </>
  );
}

export function FieldModeSwitch({ field, switchField }) {
  return (
    <button type="button" role="switch" aria-checked={field} className="menu-btn" onClick={switchField}>
      <span className="draft-icon" aria-hidden="true">🧤</span>
      <span className="ml">Field Mode<small>{field ? 'Tap for the normal screen' : 'Big buttons for gloves and rain'}</small></span>
      <span className={'switch' + (field ? ' on' : '')} aria-hidden="true">{field ? 'ON' : 'OFF'}</span>
    </button>
  );
}

// Shown only until EcoSnap is saved on this device. After that, the header says it is ready.
export function SaveOffline({ online, copy }) {
  if (copy.state !== 'no' && copy.state !== 'saving') return null;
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
