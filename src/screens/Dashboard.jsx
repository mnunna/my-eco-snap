import { useState } from 'react';
import { MapPanel } from '../components/Overview.jsx';
import { SampleNote, TrySampleData } from '../components/SampleData.jsx';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { listRecords } from '../lib/db.js';
import { listDrafts, notBackedUp } from '../lib/extras.js';
import { isSample } from '../lib/sample.js';
import { summarize } from '../lib/summary.js';
import { unfinished } from '../lib/unfinished.js';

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

// Horizontal bars that start at zero, each with its number. `open` makes a bar a button. `part` marks a part of the row above: only its number, so it doesn't look like a category of its own.
function Bars({ title, rows, open }) {
  const longest = Math.max(...rows.map(row => row.count));
  return (
    <section className="bars">
      <h3>{title}</h3>
      <ul>
        {rows.map(({ id, label, count, part }) => {
          const Row = open && count ? 'button' : 'div';
          return (
            <li key={id} className={part ? 'part' : undefined}>
              <Row className="bar-row" onClick={open && count ? () => open(id) : undefined}>
                <span className="bar-text"><span>{label}</span> <b>{count}{open && count ? ' ›' : ''}</b></span>
                {!part && <span className="bar" style={{ width: `${100 * count / longest}%` }} aria-hidden="true" />}
              </Row>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Dashboard({ home, show, wide, open: openRecord }) {
  const [records, setRecords] = useState(null); // null until loaded
  const [unsafe, setUnsafe] = useState(0);
  const [drafts, setDrafts] = useState([]);
  const [problem, setProblem] = useState('');
  useRecordsChanged(async () => {
    try {
      const list = await listRecords();
      setUnsafe((await notBackedUp(list).catch(() => list)).length);
      setDrafts(await listDrafts().catch(() => []));
      setRecords(list);
    } catch (e) {
      setProblem('Could not load your observations: ' + e.message);
    }
  });

  const samples = records?.filter(isSample).length;
  const summary = records && summarize(records);
  const waiting = records && unfinished(records, drafts).count; // the same number as on the home screen
  const open = (screen, extra) => show(screen, { ...extra, from: 'Dashboard' });
  return (
    <section className="screen roomy">
      <button className="back to-home" onClick={home}>← Home</button>
      <h2>Dashboard</h2>
      {problem && <p className="problem">{problem}</p>}
      {samples > 0 && <SampleNote count={samples} show={show} />}
      {summary?.total === 0 && <>
        <p className="muted">No observations yet. Your totals and charts will appear here.</p>
        <TrySampleData />
      </>}
      {summary?.total > 0 && <>
        <div className="tiles">
          <Tile count={summary.total} label={summary.total === 1 ? 'observation' : 'observations'} />
          <Tile count={summary.names} label={summary.names === 1 ? 'name' : 'different names'} />
          <Tile count={waiting} label={waiting === 1 ? 'needs details' : 'need details'} onClick={waiting ? () => open('notebook', { pick: 'waiting' }) : undefined} />
          <Tile count={unsafe} label="not backed up" onClick={unsafe ? () => open('backup') : undefined} />
        </div>
        {!wide && <button className="card-btn wide" onClick={() => open('notebook', { map: true })}>🗺️ See them on the map<span aria-hidden="true">›</span></button>}
        <div className="charts">
        <Bars title="By category" open={category => open('notebook', { pick: category })}
          rows={summary.categories.flatMap(category => [category, ...(category.id === 'animal' ? summary.animals.map(type => ({ ...type, part: true })) : [])])
            .map(({ icon, name, ...row }) => ({ ...row, label: `${icon} ${name}` }))} />
        <div>
        <Bars title="Latest days with observations"
          rows={summary.days.map(({ day, count }) => ({ id: day.getTime(), count, label: day.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) }))} />
        {summary.earlierDays > 0 && <p className="muted">And {summary.earlierDays} earlier {summary.earlierDays === 1 ? 'day' : 'days'}.</p>}
        {wide && <MapPanel records={records} show={show} onOpen={openRecord} from="Dashboard" />}
        </div>
        </div>
      </>}
    </section>
  );
}
