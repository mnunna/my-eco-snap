import { useEffect, useState } from 'react';
import RecordCard from '../components/RecordCard.jsx';
import { clearRecords, deleteRecord, listRecords } from '../lib/db.js';
import { downloadFile, recordsToJson } from '../lib/exportJson.js';

export default function Notebook({ online, show }) {
  const [records, setRecords] = useState(null); // null until loaded
  const [problem, setProblem] = useState('');

  const load = () => listRecords().then(setRecords).catch(e => setProblem('Could not load notebook: ' + e.message));
  useEffect(() => { load(); }, []);

  async function remove(question, action) {
    if (!confirm(question)) return;
    try {
      await action();
      await load();
    } catch (e) {
      alert('Could not delete: ' + e.message);
    }
  }

  async function exportAll() {
    try {
      downloadFile(await recordsToJson(await listRecords()), 'ecosnap-field-notebook.json', 'application/json');
    } catch (e) {
      alert('Export failed: ' + e.message);
    }
  }

  return (
    <section className="screen">
      <button className="back" onClick={() => show('home')}>← Home</button>
      <h2>My field notebook</h2>
      <p className="muted">Saved observations on this device</p>
      {problem && <p>{problem}</p>}
      {records?.length === 0 && <p className="muted">No observations yet. Tap New Observation to start.</p>}
      {records?.map(record => (
        <RecordCard key={record.id} record={record} online={online}
          onDelete={() => remove('Delete this observation?', () => deleteRecord(record.id))} />
      ))}
      <button className="btn secondary" onClick={exportAll}>⬇ Export observations (JSON)</button>
      <button className="btn danger" onClick={() => remove('Delete ALL EcoSnap observations stored in this browser?', clearRecords)}>
        Clear all local observations
      </button>
    </section>
  );
}
