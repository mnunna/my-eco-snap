import { useState } from 'react';
import { listDrafts } from '../lib/extras.js';
import { summarize } from '../lib/summary.js';
import { editScreen, unfinished } from '../lib/unfinished.js';
import { useRecordsChanged } from './useRecordsChanged.js';
import ObservationMap from './ObservationMap.jsx';
import { DraftRow, RecordRow } from './RecordRow.jsx';
import { TrySampleData } from './SampleData.jsx';

const UNFINISHED = 3;
const LATEST = 6;

function Section({ title, className = '', action, onAction, children }) {
  return (
    <section className={'panel ' + className}>
      <div className="panel-head">
        <h2>{title}</h2>
        {action && <button type="button" className="panel-link" onClick={onAction}>{action}</button>}
      </div>
      {children}
    </section>
  );
}

// A small map that leads to the one in Records.
export function MapPanel({ records, show, onOpen, from }) {
  return (
    <Section title="Map of your finds" className="map-panel" action="Open map" onAction={() => show('notebook', { map: true, from })}>
      <ObservationMap compact records={records} onOpen={onOpen} />
    </Section>
  );
}

// Home on a wide screen. The menu is at the side, so there is room for what is going on.
export default function Overview({ records, unsafe, show, open }) {
  const [drafts, setDrafts] = useState([]);
  useRecordsChanged(() => { listDrafts().then(setDrafts, () => {}); }); // if they cannot be read, still show the observations
  const work = unfinished(records, drafts);
  if (!records.length && !work.count) {
    return (
      <Section title="No observations yet" className="start">
        <p className="muted">Your finds, totals and a map will appear here.</p>
        <button className="btn primary" onClick={() => show('choose')}>Make your first observation</button>
        <TrySampleData />
      </Section>
    );
  }
  const started = work.started.slice(0, UNFINISHED);
  const saved = work.saved.slice(0, UNFINISHED - started.length);
  const latest = records.filter(record => !work.saved.includes(record)).slice(0, LATEST);
  const { total, names } = summarize(records);
  const numbers = [[total, total === 1 ? 'observation' : 'observations'], [names, names === 1 ? 'name' : 'different names'], [unsafe, 'not backed up']];
  return (
    <div className="overview">
      <div>
        {work.count > 0 && (
          <Section title={work.count === 1 ? '1 observation needs details' : `${work.count} observations need details`} className="todo"
            action={work.count > UNFINISHED ? 'See all' : ''} onAction={() => show('notebook', { pick: 'waiting' })}>
            {started.map(draft => <DraftRow key={draft.key} draft={draft} onOpen={() => show('form', { type: draft.type })} />)}
            {saved.map(record => <RecordRow key={record.id} record={record} action="Add details" onOpen={() => show(...editScreen(record, drafts))} />)}
          </Section>
        )}
        {latest.length > 0 && (
          <Section title="Latest finds" action="All records" onAction={() => show('notebook')}>
            {latest.map(record => <RecordRow key={record.id} record={record} onOpen={() => open(record.id)} />)}
          </Section>
        )}
      </div>
      <div>
        <dl className="numbers">
          {numbers.map(([count, label]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}
        </dl>
        {records.length > 0 && <MapPanel records={records} show={show} onOpen={open} from="Home" />}
      </div>
    </div>
  );
}
