import { useRef, useState } from 'react';
import BackupCard from '../components/BackupCard.jsx';
import RecordCard from '../components/RecordCard.jsx';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { clearRecords, deleteRecord, listRecords } from '../lib/db.js';
import { deleteDraft, draftKey, listDrafts, notBackedUp } from '../lib/extras.js';
import { needsDetails } from '../lib/records.js';

const editKey = record => draftKey(record.type, record.id);

// With `waiting`, shows only the observations that need details.
export default function Notebook({ waiting, online, home, show, replace }) {
  const [records, setRecords] = useState(null); // null until loaded
  const [unsafe, setUnsafe] = useState(new Set()); // IDs not in a backup
  const [drafts, setDrafts] = useState(new Map()); // draft key to template
  const [clearing, setClearing] = useState(false);
  const [problem, setProblem] = useState('');
  const startBackup = useRef(null);

  async function load() {
    try {
      const list = await listRecords();
      // If the extras cannot be read, still show the observations.
      const missing = await notBackedUp(list).catch(() => list);
      const unfinished = await listDrafts().catch(() => []);
      setUnsafe(new Set(missing.map(record => record.id)));
      setDrafts(new Map(unfinished.map(draft => [draft.key, draft.type])));
      setRecords(list);
    } catch (e) {
      setProblem('Could not load notebook: ' + e.message);
    }
  }
  useRecordsChanged(load);

  async function remove(action, removed) {
    try {
      await action();
      for (const record of removed) await deleteDraft(editKey(record)).catch(() => {});
    } catch (e) {
      alert('Could not delete: ' + e.message);
    }
    setClearing(false);
    load();
  }

  // A Quick Capture has no template yet, unless one was chosen for its unsaved details.
  function edit(record, focus) {
    const type = record.type || drafts.get(editKey(record));
    show(type ? 'form' : 'choose', { type, recordId: record.id, focus });
  }
  const shown = waiting ? records?.filter(needsDetails) : records;

  return (
    <section className="screen">
      <button className="back" onClick={home}>← Home</button>
      <h2>{waiting ? 'Needs details' : 'My field notebook'}</h2>
      <p className="muted">{waiting ? 'Choose a template and fill in what you remember' : 'Saved observations on this device'}</p>
      {waiting && <button className="card-btn" onClick={() => replace('notebook')}>Show all observations</button>}
      {problem && <p>{problem}</p>}
      {records && !waiting && <BackupCard total={records.length} unsafe={unsafe.size} onChange={load} startBackup={startBackup} />}
      {shown?.length === 0 && <p className="muted">{waiting ? '✓ Nothing is waiting for details.' : 'No observations yet. Go to the home screen to start.'}</p>}
      {shown?.map(record => (
        <RecordCard key={record.id} record={record} online={online}
          backedUp={!unsafe.has(record.id)} hasDraft={drafts.has(editKey(record))}
          onEdit={focus => edit(record, focus)}
          onDelete={() => confirm('Delete this observation?') && remove(() => deleteRecord(record.id), [record])} />
      ))}
      {records?.length > 0 && !waiting && !clearing && (
        <button className="btn danger" onClick={() => setClearing(true)}>Clear all local observations</button>
      )}
      {clearing && (
        <div className="backup warn">
          <p><b>Delete all {records.length} from this device?</b></p>
          <p>{unsafe.size ? `${unsafe.size} not in a backup will be lost for good.` : 'You can restore them from your backup file.'}</p>
          <div className="card-btns">
            {unsafe.size > 0 && (
              <button className="card-btn strong" onClick={() => { setClearing(false); window.scrollTo(0, 0); startBackup.current(); }}>Back up first</button>
            )}
            <button className="card-btn del-one" onClick={() => remove(clearRecords, records)}>Delete everything</button>
            <button className="card-btn" onClick={() => setClearing(false)}>Cancel</button>
          </div>
        </div>
      )}
    </section>
  );
}
