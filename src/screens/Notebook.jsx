import { useEffect, useRef, useState } from 'react';
import BackupCard from '../components/BackupCard.jsx';
import DraftCard from '../components/DraftCard.jsx';
import { ShowMap } from '../components/ObservationMap.jsx';
import RecordCard from '../components/RecordCard.jsx';
import SampleData from '../components/SampleData.jsx';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { clearRecords, deleteRecord, listRecords } from '../lib/db.js';
import { deleteDraft, draftKey, listDrafts, notBackedUp } from '../lib/extras.js';
import { isSample } from '../lib/sample.js';
import { categories, categoryOf } from '../lib/summary.js';
import { unfinished } from '../lib/unfinished.js';

const editKey = record => draftKey(record.type, record.id);

// Goes to one observation in the list.
function goTo(id) {
  const card = document.getElementById('record-' + id);
  card?.focus({ preventScroll: true });
  card?.scrollIntoView();
}

// With `at`, starts at that observation. With `waiting`, shows only unfinished work: drafts, and observations that need details or have unsaved changes. With `category`, only that category.
export default function Notebook({ at, waiting, category, online, home, back, show, replace }) {
  const [records, setRecords] = useState(null); // null until loaded
  const [unsafe, setUnsafe] = useState(new Set()); // IDs not in a backup
  const [drafts, setDrafts] = useState([]);
  const [clearing, setClearing] = useState(false);
  const [problem, setProblem] = useState('');
  const startBackup = useRef(null);

  async function load() {
    try {
      const list = await listRecords();
      // If the extras cannot be read, still show the observations.
      const missing = await notBackedUp(list).catch(() => list);
      const kept = await listDrafts().catch(() => []);
      setUnsafe(new Set(missing.map(record => record.id)));
      setDrafts(kept);
      setRecords(list);
    } catch (e) {
      setProblem('Could not load notebook: ' + e.message);
    }
  }
  useRecordsChanged(load);
  const loaded = records !== null;
  useEffect(() => { if (loaded && at) goTo(at); }, [loaded, at]);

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

  const draftOf = record => drafts.find(draft => draft.key === editKey(record));
  // A Quick Capture has no template yet, unless one was chosen for its unsaved details.
  function edit(record, focus) {
    const type = record.type || draftOf(record)?.type;
    show(type ? 'form' : 'choose', { type, recordId: record.id, focus });
  }
  const samples = records?.filter(isSample).length;
  const filtered = Boolean(waiting || category);
  const work = records && waiting ? unfinished(records, drafts) : null;
  const started = work?.started ?? [];
  const shown = work ? work.saved : records?.filter(record => !category || categoryOf(record) === category);

  return (
    <section className="screen">
      {category
        ? <button className="back" onClick={back}>← Back</button>
        : <button className="back" onClick={home}>← Home</button>}
      <h2>{waiting ? 'Needs details' : category ? `${categories[category].icon} ${categories[category].name}` : 'My field notebook'}</h2>
      <p className="muted">{waiting ? 'Fill in what you remember, then save' : 'Saved observations on this device'}</p>
      {filtered && <button className="card-btn" onClick={() => replace('notebook')}>Show all observations</button>}
      {!filtered && records?.length > 0 && <button className="card-btn" onClick={() => show('dashboard')}>📊 Dashboard</button>}
      {shown?.length > 0 && <> <ShowMap records={shown} onOpen={goTo} /></>}
      {problem && <p>{problem}</p>}
      {samples > 0 && !filtered && <SampleData count={samples} />}
      {records && !filtered && <BackupCard total={records.length} unsafe={unsafe.size} onChange={load} startBackup={startBackup} />}
      {shown?.length === 0 && !started.length && <p className="muted">{waiting ? '✓ Nothing is waiting for details.' : category ? 'No observations in this category.' : 'No observations yet. Go to the home screen to start.'}</p>}
      {started.map(draft => <DraftCard key={draft.key} draft={draft} onContinue={() => show('form', { type: draft.type })} />)}
      {shown?.map(record => (
        <RecordCard key={record.id} record={record} online={online}
          backedUp={!unsafe.has(record.id)} hasDraft={Boolean(draftOf(record))}
          onEdit={focus => edit(record, focus)}
          onDelete={() => confirm('Delete this observation?') && remove(() => deleteRecord(record.id), [record])} />
      ))}
      {samples === 0 && !filtered && <SampleData count={0} />}
      {records?.length > 0 && !filtered && !clearing && (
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
