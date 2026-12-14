import { Fragment, useEffect, useRef, useState } from 'react';
import { Choices, Count } from '../components/Answers.jsx';
import { FormCompleteness } from '../components/Completeness.jsx';
import FieldTools from '../components/FieldTools.jsx';
import { useDraft } from '../components/useDraft.js';
import { useVoiceRecorder } from '../components/useVoiceRecorder.js';
import { completeness } from '../lib/completeness.js';
import { changeRecord, getRecord, saveRecord } from '../lib/db.js';
import { settled, track } from '../lib/extras.js';
import { findPosition, gpsLocationText } from '../lib/gps.js';
import { readPhotos } from '../lib/photos.js';
import { addPosition } from '../lib/quick.js';
import { buildRecord, emptyDraft, isUnchanged, recordToDraft, updateRecord } from '../lib/records.js';
import { artwork, choicesFor, hasCount, locationLabel, NAME_FIELD, templates } from '../lib/templates.js';

// The picture next to a label.
function Icon({ type, number }) {
  const { emoji } = templates[type];
  return emoji
    ? <span className="j-emoji" aria-hidden="true">{emoji[number]}</span>
    : <img src={artwork(type, `i${number}.png`)} alt="" />;
}

// One labeled line of the journal. `number` picks the icon artwork.
function Row({ type, number, label, id, invalid, children }) {
  return (
    <div className={'j-row' + (invalid ? ' invalid' : '')}>
      <label className="j-label" htmlFor={id}>
        <Icon type={type} number={number} />
        <span>{templates[type].colon ? label + ':' : label}</span>
      </label>
      <div className="j-input">{children}</div>
    </div>
  );
}

// Scrolls to one part of the form. Pictures above it must have their size first, or it moves away again.
async function goTo(field) {
  const target = document.getElementById(field);
  target?.focus({ preventScroll: true }); // at once: iPhones open the keyboard only right after a tap
  await Promise.allSettled([...document.querySelectorAll('.journal img')].map(image => image.decode()));
  target?.scrollIntoView({ block: 'center' });
}

// Loads the saved record first when editing.
export default function ObservationForm({ type, recordId, focus, online, back, replace }) {
  const [record, setRecord] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    // Waits for a voice note that is still being stored.
    if (recordId) settled().then(() => getRecord(recordId)).then(found => (found ? setRecord(found) : setMissing(true)), () => setMissing(true));
  }, [recordId]);

  if (missing) {
    return (
      <section className="screen">
        <button className="back" onClick={back}>← Back</button>
        <p>This observation is no longer on this device.</p>
      </section>
    );
  }
  if (recordId && !record) return null;
  // A template that is already saved wins, also when going back to the template list.
  return <Form type={record?.type || type} record={record} focus={focus} online={online} back={back} replace={replace} />;
}

function Form({ type, record, focus, online, back, replace }) {
  const template = templates[type];
  const [start] = useState(() => (record ? recordToDraft(record) : emptyDraft()));
  const form = useDraft(type, record?.id, start);
  const { draft, update } = form;
  const [nameMissing, setNameMissing] = useState(false);
  const [gpsMessage, setGpsMessage] = useState('');
  const nameInput = useRef(null);
  const saving = useRef(false);
  const photoWork = useRef(null); // photos still being shrunk

  // Opened from a missing item in the notebook: go to it once the form is shown.
  const ready = Boolean(draft);
  useEffect(() => { if (ready && focus) goTo(focus); }, [ready, focus]);

  const voice = useVoiceRecorder(clip => update(old => ({ audio: [...old.audio, clip] })));

  function addPhotos(files) {
    const earlier = photoWork.current;
    const work = (async () => {
      await earlier;
      const photos = await readPhotos(files);
      update(old => ({ photos: [...old.photos, ...photos] }));
    })();
    photoWork.current = track(work);
  }

  async function addGps() {
    setGpsMessage('📡 Finding your location… (works without internet, best outdoors)');
    try {
      const gps = await findPosition();
      update(old => ({ gps, location: old.location.trim() ? old.location : gpsLocationText(gps) }));
      setGpsMessage('');
    } catch (e) {
      setGpsMessage(e.message);
    }
  }

  function startOver() {
    if (confirm(record ? 'Discard your unsaved changes?' : 'Clear this form and start over?')) {
      setNameMissing(false);
      form.startOver();
    }
  }

  async function save(event) {
    event.preventDefault();
    if (saving.current) return;
    if (voice.recording) { alert('Stop the voice recording before saving.'); return; }
    const nameless = record && !record.species; // a Quick Capture may stay without a name
    if (!draft.name.trim() && !nameless) {
      setNameMissing(true);
      nameInput.current.focus();
      return;
    }
    saving.current = true;
    try {
      await photoWork.current;
      form.pause();
      const latest = form.latest();
      let id = record?.id;
      if (record) {
        await changeRecord(record.id, (stored = record) => updateRecord({ ...stored, type }, {
          ...latest,
          gps: latest.gps || (latest.gpsRemoved ? null : stored.gps), // may have arrived while the form was open
        }));
      } else {
        const added = buildRecord(type, latest);
        await saveRecord(added);
        id = added.id;
        // Not waited for. A draft from earlier may be finished somewhere else, so its position is never guessed.
        if (!added.gps && !latest.gpsRemoved && !form.continued) addPosition(id);
      }
      await form.remove();
      navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear our data
      replace('saved', { edited: Boolean(record), recordId: id });
    } catch (e) {
      form.resume();
      alert('Saving failed: ' + e.message + (e.name === 'QuotaExceededError' ? ' — device storage is full.' : ''));
    } finally {
      saving.current = false;
    }
  }

  if (!draft) return null; // still loading, only for a moment
  const unsaved = !isUnchanged(draft, start);

  return (
    <section id="formScreen" className="screen">
      <button className="back" onClick={back}>← Back</button>
      {record && <p className="notice">Editing an observation from {new Date(record.createdAt).toLocaleString()}</p>}
      {form.continued && <p className="notice">Your unsaved {record ? 'changes are' : 'draft is'} back.</p>}
      <form className={'journal j-' + type} noValidate onSubmit={save}>
        <h2 className="sr-only form-title">{template.name} observation</h2>
        {template.emoji
          ? <div className="j-head j-plain" aria-hidden="true"><span>{template.icon}</span> {template.name} observation</div>
          : <img className="j-head" src={artwork(type, 'head.jpg')} alt={`EcoSnap Field Journal — ${template.name} observation`} />}
        <div className="j-body">
          <div className="j-main">
            <div className="j-fields">
              <Row type={type} number={0} label={NAME_FIELD} id="name" invalid={nameMissing}>
                <input id="name" ref={nameInput} maxLength={120} autoComplete="off" value={draft.name}
                  onChange={e => { update({ name: e.target.value }); setNameMissing(false); }} />
              </Row>
              <Row type={type} number={1} label={locationLabel(type)} id="loc">
                <input id="loc" maxLength={160} autoComplete="off" value={draft.location}
                  onChange={e => update({ location: e.target.value })} />
                <button type="button" className="gps-mini" title="Use GPS location" aria-label="Use GPS location" onClick={addGps}>📍</button>
              </Row>
              {template.details.map((field, i) => {
                const options = choicesFor(type, field);
                const value = draft.details[field] || '';
                const change = text => update(old => ({ details: { ...old.details, [field]: text } }));
                return (
                  <Fragment key={field}>
                    <Row type={type} number={i + 2} label={field} id={'detail' + i}>
                      <input id={'detail' + i} maxLength={160} autoComplete="off" value={value} onChange={e => change(e.target.value)} />
                    </Row>
                    {options && <Choices field={field} options={options} value={value} onChange={change} />}
                  </Fragment>
                );
              })}
            </div>
            {!template.emoji && <img className="j-side" src={artwork(type, 'art.png')} alt="" />}
          </div>
          {hasCount(type) && <Count value={draft.count} onChange={count => update({ count })} />}
          <div className="j-notes-wrap">
            <div className="j-notes">
              <label htmlFor="notes" className="j-notes-label">
                <Icon type={type} number={5} />
                <span>Field notes<span className="colon">:</span></span>
              </label>
              <textarea id="notes" rows="6" maxLength={4000} placeholder="What did you observe?" value={draft.notes}
                onChange={e => update({ notes: e.target.value })} />
            </div>
            {!template.emoji && <img className="j-art" src={artwork(type, 'art.png')} alt="" />}
          </div>
          <FieldTools draft={draft} voice={voice} gpsMessage={gpsMessage} online={online}
            onPhotos={addPhotos} onGps={addGps}
            onRemoveGps={() => update({ gps: null, gpsRemoved: true })}
            onRemovePhoto={photo => update(old => ({ photos: old.photos.filter(p => p !== photo) }))}
            onRemoveClip={clip => update(old => ({ audio: old.audio.filter(c => c !== clip) }))} />
          <FormCompleteness score={completeness(type, draft)} onPick={goTo} />
          <button className="btn primary" type="submit">{record ? '✓ Save changes' : '✓ Save observation'}</button>
          {unsaved && <button className="btn secondary" type="button" disabled={voice.recording} onClick={startOver}>{record ? 'Discard changes' : 'Start over'}</button>}
          {form.problem
            ? <p className="fine problem" role="alert">This draft could not be saved. Your device may be full. Save the observation before leaving.</p>
            : <p className="fine">{unsaved ? 'Draft kept on this device until you save.' : 'Saved on this device — works with or without internet.'}</p>}
        </div>
        {template.footArt && <img className="j-foot" src={artwork(type, 'art.png')} alt="" />}
      </form>
    </section>
  );
}
