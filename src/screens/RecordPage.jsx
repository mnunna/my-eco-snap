import { useState } from 'react';
import RecordCard from '../components/RecordCard.jsx';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { deleteRecord, getRecord } from '../lib/db.js';
import { deleteEdits, draftKey, listDrafts, notBackedUp } from '../lib/extras.js';

// Everything about one observation.
export default function RecordPage({ recordId, online, back, show }) {
  const [found, setFound] = useState(null); // null until loaded
  useRecordsChanged(async () => {
    const record = await getRecord(recordId).catch(() => undefined);
    // If the extras cannot be read, still show the observation.
    const unsafe = record ? await notBackedUp([record]).catch(() => [record]) : [];
    const drafts = await listDrafts().catch(() => []);
    setFound({ record, backedUp: !unsafe.length, draft: record && drafts.find(draft => draft.key === draftKey(record.type, record.id)) });
  });

  if (!found) return null;
  const { record, backedUp, draft } = found;

  // A Quick Capture has no template yet, unless one was chosen for its unsaved details.
  function edit(focus) {
    const type = record.type || draft?.type;
    show(type ? 'form' : 'choose', { type, recordId, focus });
  }
  async function remove() {
    if (!confirm('Delete this observation?')) return;
    try {
      await deleteRecord(recordId);
    } catch (e) {
      alert('Could not delete: ' + e.message);
      return;
    }
    await deleteEdits([record]).catch(() => {});
    back();
  }
  return (
    <section className="screen">
      <button className="back" onClick={back}>← Records</button>
      {record
        ? <RecordCard record={record} online={online} backedUp={backedUp} hasDraft={Boolean(draft)} onEdit={edit} onDelete={remove} />
        : <p>This observation is no longer on this device.</p>}
    </section>
  );
}
