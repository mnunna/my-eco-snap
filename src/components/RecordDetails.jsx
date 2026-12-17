import { useState } from 'react';
import RecordCard from './RecordCard.jsx';
import { useRecordsChanged } from './useRecordsChanged.js';
import { deleteRecord, getRecord } from '../lib/db.js';
import { deleteEdits, draftKey, listDrafts, notBackedUp } from '../lib/extras.js';
import { editScreen } from '../lib/unfinished.js';

// Loads one observation and shows everything about it, with ways to edit and delete it.
export default function RecordDetails({ recordId, online, show, onDeleted }) {
  const [found, setFound] = useState(null); // null until loaded
  useRecordsChanged(async () => {
    const record = await getRecord(recordId).catch(() => undefined);
    // If the extras cannot be read, still show the observation.
    const unsafe = record ? await notBackedUp([record]).catch(() => [record]) : [];
    const drafts = await listDrafts().catch(() => []);
    setFound({ record, backedUp: !unsafe.length, drafts });
  });

  if (!found) return null;
  const { record, backedUp, drafts } = found;
  if (!record) return <p>This observation is no longer on this device.</p>;

  async function remove() {
    if (!confirm('Delete this observation?')) return;
    try {
      await deleteRecord(recordId);
    } catch (e) {
      alert('Could not delete: ' + e.message);
      return;
    }
    await deleteEdits([record]).catch(() => {});
    onDeleted();
  }
  return <RecordCard record={record} online={online} backedUp={backedUp} hasDraft={drafts.some(draft => draft.key === draftKey(record.type, record.id))}
    onEdit={focus => show(...editScreen(record, drafts, focus))} onDelete={remove} />;
}
