import { Fragment, useEffect, useRef, useState } from 'react';
import { Choices, Count } from '../components/Answers.jsx';
import { FormCompleteness } from '../components/Completeness.jsx';
import FieldTools from '../components/FieldTools.jsx';
import Icon, { fieldIcon } from '../components/Icon.jsx';
import { useDraft } from '../components/useDraft.js';
import { useVoiceRecorder } from '../components/useVoiceRecorder.js';
import { completeness } from '../lib/completeness.js';
import { changeRecord, getRecord, saveRecord } from '../lib/db.js';
import { settled, track } from '../lib/extras.js';
import { findPosition, gpsLocationText } from '../lib/gps.js';
import { readPhotos } from '../lib/photos.js';
import { addPosition } from '../lib/quick.js';
import { buildRecord, emptyDraft, isUnchanged, keptFields, recordToDraft, updateRecord } from '../lib/records.js';
import { choicesFor, hasCount, locationLabel, NAME_FIELD, questionsFor, storedType, templateOf } from '../lib/templates.js';

// One question of the form, with its icon.
function Row({ icon, label, id, invalid, children }) {
  return (
    <div className={'j-row' + (invalid ? ' invalid' : '')}>
      <label className="j-label" htmlFor={id}>
        <Icon name={icon} />
        <span>{label}</span>
      </label>
      <div className="j-input">{children}</div>
    </div>
  );
}

// Scrolls to one part of the form.
function goTo(field) {
  const target = document.getElementById(field);
  target?.focus({ preventScroll: true }); // at once: iPhones open the keyboard only right after a tap
  target?.scrollIntoView({ block: 'center' });
}

// Loads the saved record first when editing.
export default function ObservationForm({ type, recordId, focus, online, back, replace, wide }) {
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
  return <Form type={record?.type || type} record={record} focus={focus} online={online} back={back} replace={replace} wide={wide} />;
}

// `type` is a template, or 'reptile' or 'amphibian' for an earlier observation or draft: those open as an Animal.
function Form({ type, record, focus, online, back, replace, wide }) {
  const template = templateOf(type);
  const [start] = useState(() => (record ? recordToDraft(record) : emptyDraft(type)));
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
  const kind = storedType(type, draft.details); // follows the type of animal, and so do the questions

  const title = <h2 className="form-title"><span className="form-icon" aria-hidden="true">{template.icon}</span>{template.name} observation</h2>;
  const saveButton = <button className="btn primary" type="submit">{record ? '✓ Save changes' : '✓ Save observation'}</button>;

  return (
    <section id="formScreen" className="screen roomy">
      <button className="back" onClick={back}>← Back</button>
      {record && <p className="notice">Editing an observation from {new Date(record.createdAt).toLocaleString()}</p>}
      {form.continued && <p className="notice">Your unsaved {record ? 'changes are' : 'draft is'} back.</p>}
      <form className={'j-' + type} noValidate onSubmit={save}>
        {wide && <div className="form-bar">{title}{saveButton}</div>}
        <div className="journal">
          {!wide && title}
          {template.note && <p className="notice">{template.note}</p>}
          <FieldTools draft={draft} voice={voice} gpsMessage={gpsMessage} online={online}
            onPhotos={addPhotos} onGps={addGps}
            onRemoveGps={() => update({ gps: null, gpsRemoved: true })}
            onRemovePhoto={photo => update(old => ({ photos: old.photos.filter(p => p !== photo) }))}
            onRemoveClip={clip => update(old => ({ audio: old.audio.filter(c => c !== clip) }))} />
          <div className="card j-fields">
            <Row icon="tag" label={NAME_FIELD} id="name" invalid={nameMissing}>
              <input id="name" ref={nameInput} maxLength={120} autoComplete="off" value={draft.name}
                onChange={e => { update({ name: e.target.value }); setNameMissing(false); }} />
            </Row>
            <Row icon="pin" label={locationLabel(type)} id="loc">
              <input id="loc" maxLength={160} autoComplete="off" value={draft.location}
                onChange={e => update({ location: e.target.value })} />
            </Row>
            {[...questionsFor(kind), ...keptFields(record, kind)].map((field, i) => {
              const options = choicesFor(kind, field);
              const value = draft.details[field] || '';
              const change = text => update(old => ({ details: { ...old.details, [field]: text } }));
              return (
                <Fragment key={field}>
                  <Row icon={fieldIcon(field)} label={field} id={'detail' + i}>
                    <input id={'detail' + i} maxLength={160} autoComplete="off" value={value} onChange={e => change(e.target.value)} />
                  </Row>
                  {options && <Choices field={field} options={options} value={value} onChange={change} />}
                </Fragment>
              );
            })}
            {hasCount(type) && <Count value={draft.count} onChange={count => update({ count })} />}
          </div>
          <div className="card j-notes">
            <label htmlFor="notes" className="j-label"><Icon name="notes" /><span>Field notes</span></label>
            <textarea id="notes" rows="6" maxLength={4000} placeholder="What did you observe?" value={draft.notes}
              onChange={e => update({ notes: e.target.value })} />
          </div>
          {/* An empty form needs no list of everything that is missing. */}
          {(record || unsaved) && <FormCompleteness score={completeness(kind, draft)} onPick={goTo} />}
        </div>
        {!wide && <div className="save-bar">{saveButton}</div>}
        {unsaved && <button className="btn secondary" type="button" disabled={voice.recording} onClick={startOver}>{record ? 'Discard changes' : 'Start over'}</button>}
        {form.problem
          ? <p className="fine problem" role="alert">This draft could not be saved. Your device may be full. Save the observation before leaving.</p>
          : <p className="fine">{unsaved ? 'Draft kept on this device until you save.' : 'Saved on this device — works with or without internet.'}</p>}
      </form>
    </section>
  );
}
