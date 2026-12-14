import { useState } from 'react';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { listRecords } from '../lib/db.js';
import { notBackedUp } from '../lib/extras.js';
import { needsDetails } from '../lib/records.js';
import { sampleRecords } from '../lib/sample.js';
import { summarize } from '../lib/summary.js';

// Kept while the app is open, so a demo can save an observation and come back.
let sampleShown = false;

// A number with its meaning. With onClick it is a button.
function Tile({ count, label, onClick }) {
  const Box = onClick ? 'button' : 'div';
  return (
    <Box className="tile" onClick={onClick}>
      <b>{count}</b>
      <span>{label}{onClick && ' ›'}</span>
    </Box>
  );
}

// Horizontal bars that start at zero, each with its number. `open` makes a bar a button.
function Bars({ title, rows, open }) {
  const longest = Math.max(...rows.map(row => row.count));
  return (
    <section className="bars">
      <h3>{title}</h3>
      <ul>
        {rows.map(({ id, label, count }) => {
          const Row = open && count ? 'button' : 'div';
          return (
            <li key={id}>
              <Row className="bar-row" onClick={open && count ? () => open(id) : undefined}>
                <span className="bar-text"><span>{label}</span> <b>{count}{open && count ? ' ›' : ''}</b></span>
                <span className="bar" style={{ width: `${100 * count / longest}%` }} aria-hidden="true" />
              </Row>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Dashboard({ back, show }) {
  const [own, setOwn] = useState(null); // null until loaded
  const [unsafe, setUnsafe] = useState(0);
  const [problem, setProblem] = useState('');
  const [sample, setSample] = useState(sampleShown);
  useRecordsChanged(async () => {
    try {
      const list = await listRecords();
      setUnsafe((await notBackedUp(list).catch(() => list)).length);
      setOwn(list);
    } catch (e) {
      setProblem('Could not load your observations: ' + e.message);
    }
  });
  function switchSample() {
    sampleShown = !sample;
    setSample(sampleShown);
  }

  const made = sample ? sampleRecords() : [];
  const summary = own && summarize([...own, ...made]);
  const waiting = own?.filter(needsDetails).length;
  return (
    <section className="screen">
      <button className="back" onClick={back}>← Back</button>
      <h2>Dashboard</h2>
      {problem && <p className="problem">{problem}</p>}
      {sample && own && (
        <div className="backup warn" role="status">
          <p><b>Sample data is shown</b></p>
          <p>{made.length} made-up observations are added to your {own.length}, on this screen only. They are never saved or exported.</p>
          <div className="card-btns"><button className="card-btn" onClick={switchSample}>Remove sample data</button></div>
        </div>
      )}
      {summary?.total === 0 && <p className="muted">No observations yet. Your totals and charts will appear here.</p>}
      {summary?.total > 0 && <>
        <div className="tiles">
          <Tile count={summary.total} label={summary.total === 1 ? 'observation' : 'observations'} />
          <Tile count={summary.names} label={summary.names === 1 ? 'name' : 'different names'} />
          <Tile count={waiting} label={waiting === 1 ? 'needs details' : 'need details'} onClick={waiting ? () => show('notebook', { waiting: true }) : undefined} />
          <Tile count={unsafe} label="not backed up" onClick={unsafe ? () => show('notebook') : undefined} />
        </div>
        {/* With sample data the notebook would show a different number, so the bars do not open it. */}
        <Bars title="By category" open={sample ? undefined : category => show('notebook', { category })}
          rows={summary.categories.map(({ id, icon, name, count }) => ({ id, label: `${icon} ${name}`, count }))} />
        <Bars title="Latest days with observations"
          rows={summary.days.map(({ day, count }) => ({ id: day.getTime(), count, label: day.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) }))} />
        {summary.earlierDays > 0 && <p className="muted">And {summary.earlierDays} earlier {summary.earlierDays === 1 ? 'day' : 'days'}.</p>}
      </>}
      {own && !sample && <button className="btn secondary" onClick={switchSample}>Show sample data for a demo</button>}
    </section>
  );
}
