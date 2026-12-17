import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import ObservationMap from '../components/ObservationMap.jsx';
import RecordDetails from '../components/RecordDetails.jsx';
import { DraftRow, RecordRow } from '../components/RecordRow.jsx';
import { SampleNote, TrySampleData } from '../components/SampleData.jsx';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { listRecords } from '../lib/db.js';
import { draftKey, listDrafts } from '../lib/extras.js';
import { tellScreens } from '../lib/quick.js';
import { isSample } from '../lib/sample.js';
import { matches } from '../lib/search.js';
import { animalGroups, belongsTo, categories } from '../lib/summary.js';
import { unfinished } from '../lib/unfinished.js';

function dayOf(record) {
  const date = new Date(record.createdAt);
  const year = date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric';
  return date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year });
}

// Everything that was saved, as a list or on a map. `start` is how to open it:
//   pick  'all', 'waiting' (unfinished work: drafts, and observations that need details or have unsaved changes) a category, or a type of animal
//   find  what was typed in the search box
//   map   true for the map
//   at    the observation to show first
//   from  the screen to go back to, if it is not home
// With `split`, the chosen observation is shown next to the list.
export default function Notebook({ start, split, online, home, back, show, remember }) {
  const [records, setRecords] = useState(null); // null until loaded
  const [drafts, setDrafts] = useState([]);
  const [problem, setProblem] = useState('');
  const [pick, setPick] = useState(start.pick || 'all');
  const [find, setFind] = useState(start.find || '');
  const [map, setMap] = useState(Boolean(start.map));
  const [chosen, setChosen] = useState(start.at);
  const chips = useRef(null);

  useRecordsChanged(async () => {
    try {
      const list = await listRecords();
      setDrafts(await listDrafts().catch(() => [])); // if they cannot be read, still show the observations
      setRecords(list);
    } catch (e) {
      setProblem('Could not load your records: ' + e.message);
    }
  });
  const loaded = records !== null;
  useEffect(() => { // not on every letter: Safari refuses too many changes of the history
    const timer = setTimeout(() => remember({ pick, find, map }), 300);
    return () => clearTimeout(timer);
  }, [pick, find, map]);
  useEffect(() => {
    if (!loaded || !start.at) return;
    const row = document.getElementById('record-' + start.at);
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: 'center' });
  }, [loaded]);
  useEffect(() => { // a filter chosen on another screen may be past the edge
    const chosen = chips.current?.querySelector('[aria-pressed=true]');
    if (chosen) chips.current.scrollLeft = chosen.offsetLeft - 18;
  }, [loaded]);

  function open(record) {
    remember({ pick, find, map, at: record.id });
    if (!split) show('record', { recordId: record.id });
    else if (map) show('notebook', { pick, find, at: record.id, from: 'Map' }); // Back returns to the map
    else {
      setChosen(record.id);
      window.scrollTo(0, 0);
    }
  }

  const work = unfinished(records ?? [], drafts);
  const samples = records?.filter(isSample).length;
  const hasDraft = record => drafts.some(draft => draft.key === draftKey(record.type, record.id));
  const started = pick === 'waiting' && !map ? work.started.filter(draft => matches({ ...draft, species: draft.name }, find)) : [];
  const shown = (pick === 'waiting' ? work.saved : (records ?? []).filter(record => pick === 'all' || belongsTo(record, pick)))
    .filter(record => matches(record, find));
  const beside = split && !map; // the list on the left, one observation on the right
  const current = beside ? shown.find(record => record.id === chosen) || shown[0] : null;
  function afterDelete() {
    const i = shown.indexOf(current);
    setChosen((shown[i + 1] || shown[i - 1])?.id);
    tellScreens();
  }
  const empty = loaded && !records.length && !work.count;

  const has = id => records?.some(record => belongsTo(record, id));
  const chip = ([id, { icon, name }]) => [id, `${icon} ${name}`];
  const animals = pick === 'animal' || Object.hasOwn(animalGroups, pick); // then the types can be chosen too
  const filters = [
    ['all', `All ${records?.length}`],
    ...(work.count || pick === 'waiting' ? [['waiting', `📝 Needs details ${work.count}`]] : []),
    // Quick captures without a template are under "Needs details", unless the dashboard asked for exactly those.
    ...Object.entries(categories)
      .filter(([id]) => id === pick || (id !== 'none' && has(id)) || (id === 'animal' && animals))
      .flatMap(entry => [chip(entry), ...(entry[0] === 'animal' && animals
        ? Object.entries(animalGroups).filter(([id]) => id === pick || has(id)).map(chip) : [])]),
  ];

  const list = <>
      <button className={'back' + (start.from ? '' : ' to-home')} onClick={start.from ? back : home}>← {start.from || 'Home'}</button>
      <div className="rec-head">
        <h2>Records</h2>
        {loaded && !empty && (
          <div className="seg" role="group" aria-label="Show as">
            <button aria-pressed={!map} onClick={() => setMap(false)}>List</button>
            <button aria-pressed={map} onClick={() => setMap(true)}>Map</button>
          </div>
        )}
      </div>
      {problem && <p className="problem">{problem}</p>}
      {empty && (
        <div className="empty">
          <Icon name="notebook" />
          <h3>No observations yet</h3>
          <p className="muted">What you save shows up here, as a list and on a map.</p>
          <button className="btn primary" onClick={() => show('choose')}>Make your first observation</button>
          <TrySampleData />
        </div>
      )}
      {loaded && !empty && <>
        <div className="find">
          <Icon name="search" />
          <input type="search" aria-label="Search records" placeholder="Name, place or notes" autoComplete="off" value={find} onChange={e => setFind(e.target.value)} />
        </div>
        <div className="chips" ref={chips} role="group" aria-label="Filter">
          {filters.map(([id, label]) => <button key={id} className="pick" aria-pressed={pick === id} onClick={() => setPick(id)}>{label}</button>)}
        </div>
        {samples > 0 && <SampleNote count={samples} show={show} />}
        {!shown.length && !started.length && (
          <p className="muted" role="status">{find.trim() ? 'Nothing matches your search.' : pick === 'waiting' ? '✓ Nothing is waiting for details.' : 'No observations here yet.'}</p>
        )}
        {/* A new filter zooms to its own pins. */}
        {map && shown.length > 0 && <ObservationMap key={pick} records={shown} at={start.at} onOpen={id => open({ id })} />}
        {started.map(draft => <DraftRow key={draft.key} draft={draft} onOpen={() => show('form', { type: draft.type })} />)}
        {!map && shown.map((record, i) => [
          (!i || dayOf(shown[i - 1]) !== dayOf(record)) && <h3 key={'day ' + record.id} className="day">{dayOf(record)}</h3>,
          <RecordRow key={record.id} record={record} hasDraft={hasDraft(record)} chosen={record === current} onOpen={() => open(record)} />,
        ])}
      </>}
  </>;
  if (!beside || empty) return <section className={'screen' + (map ? ' roomy' : '')}>{list}</section>;
  return (
    <section className="screen beside">
      <div className="pane-list">{list}</div>
      <div className="pane-record">
        {current ? <RecordDetails key={current.id} recordId={current.id} online={online} show={show} onDeleted={afterDelete} />
          : loaded && <p className="muted">Choose an observation from the list to see it here.</p>}
      </div>
    </section>
  );
}
