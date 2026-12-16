import { useState } from 'react';
import Position from '../components/Position.jsx';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { getRecord } from '../lib/db.js';

export default function Saved({ edited, recordId, home, show }) {
  const [record, setRecord] = useState(null);
  useRecordsChanged(() => { getRecord(recordId).then(setRecord, () => {}); });
  return (
    <section className="screen">
      <div className="check">✓</div>
      <h2 className="center">{edited ? 'Changes saved!' : 'Observation saved!'}</h2>
      <p className="muted center">Stored on this device. You can reopen it without internet.</p>
      {!edited && <div role="status">{record && <Position record={record} />}</div>}
      <button className="btn primary" onClick={() => show('notebook', { at: recordId })}>View records</button>
      <button className="btn secondary" onClick={home}>Back to home</button>
    </section>
  );
}
