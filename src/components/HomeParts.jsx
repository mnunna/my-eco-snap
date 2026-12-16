import { useState } from 'react';
import Icon from './Icon.jsx';
import { listRecords } from '../lib/db.js';
import { listDrafts } from '../lib/extras.js';
import { unfinished } from '../lib/unfinished.js';
import { useRecordsChanged } from './useRecordsChanged.js';

// Parts of the home screen.

// All unfinished work in one button: quick captures that need details, drafts and unsaved changes.
export function Reminders({ show }) {
  const [waiting, setWaiting] = useState(0);
  useRecordsChanged(async () => {
    // If one of the two cannot be read, still count the other.
    const [records, drafts] = await Promise.all([listRecords().catch(() => []), listDrafts().catch(() => [])]);
    setWaiting(unfinished(records, drafts).count);
  });

  if (!waiting) return null;
  return (
    <button className="menu-btn draft-btn" onClick={() => show('notebook', { pick: 'waiting' })}>
      <span className="draft-icon" aria-hidden="true">📝</span>
      <span className="ml">{waiting === 1 ? '1 observation needs details' : `${waiting} observations need details`}</span>
      <span className="chev"><Icon name="chevron" /></span>
    </button>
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
