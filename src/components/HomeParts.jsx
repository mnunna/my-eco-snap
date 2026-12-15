import { useState } from 'react';
import Icon from './Icon.jsx';
import { listRecords } from '../lib/db.js';
import { listDrafts } from '../lib/extras.js';
import { needsDetails } from '../lib/records.js';
import { templates } from '../lib/templates.js';
import { useRecordsChanged } from './useRecordsChanged.js';

// Parts that the normal home screen and the Glove Mode home screen share.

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
            <span className="chev"><Icon name="chevron" /></span>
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
            <span className="chev"><Icon name="chevron" /></span>
          </button>
        ))}
    </>
  );
}

// Shown only until EcoSnap is saved on this device. After that, the header says it is ready.
export function SaveOffline({ online, copy }) {
  if (copy.state !== 'no' && copy.state !== 'saving') return null;
  const saving = copy.state === 'saving';
  return (
    <button className="menu-btn" disabled={saving || !online} onClick={copy.save}>
      <span className="mi"><Icon name="download" /></span>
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
