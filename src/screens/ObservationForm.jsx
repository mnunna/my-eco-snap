import { useRef, useState } from 'react';
import FieldTools from '../components/FieldTools.jsx';
import { useVoiceRecorder } from '../components/useVoiceRecorder.js';
import { saveRecord } from '../lib/db.js';
import { findPosition, gpsLocationText } from '../lib/gps.js';
import { readPhotos } from '../lib/photos.js';
import { buildRecord, emptyDraft } from '../lib/records.js';
import { artwork, LOCATION_FIELD, NAME_FIELD, templates } from '../lib/templates.js';

// One labeled line of the journal. `number` picks the icon artwork.
function Row({ type, number, label, id, invalid, children }) {
  return (
    <div className={'j-row' + (invalid ? ' invalid' : '')}>
      <label className="j-label" htmlFor={id}>
        <img src={artwork(type, `i${number}.png`)} alt="" />
        <span>{templates[type].colon ? label + ':' : label}</span>
      </label>
      <div className="j-input">{children}</div>
    </div>
  );
}

export default function ObservationForm({ type, online, show }) {
  const template = templates[type];
  const [draft, setDraft] = useState(emptyDraft);
  const [nameMissing, setNameMissing] = useState(false);
  const [gpsMessage, setGpsMessage] = useState('');
  const nameInput = useRef(null);
  const saving = useRef(false);

  const change = changes => setDraft(old => ({ ...old, ...changes }));
  const voice = useVoiceRecorder(clip => setDraft(old => ({ ...old, audio: [...old.audio, clip] })));

  async function addPhotos(files) {
    const photos = await readPhotos(files);
    setDraft(old => ({ ...old, photos: [...old.photos, ...photos] }));
  }

  async function addGps() {
    setGpsMessage('📡 Finding your location… (works without internet, best outdoors)');
    try {
      const gps = await findPosition();
      setDraft(old => ({ ...old, gps, location: old.location.trim() ? old.location : gpsLocationText(gps) }));
      setGpsMessage('');
    } catch (e) {
      setGpsMessage(e.message);
    }
  }

  async function save(event) {
    event.preventDefault();
    if (saving.current) return;
    if (voice.recording) { alert('Stop the voice recording before saving.'); return; }
    if (!draft.name.trim()) {
      setNameMissing(true);
      nameInput.current.focus();
      return;
    }
    saving.current = true;
    try {
      await saveRecord(buildRecord(type, draft));
      navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear our data
      show('saved');
    } catch (e) {
      alert('Saving failed: ' + e.message + (e.name === 'QuotaExceededError' ? ' — device storage is full.' : ''));
    } finally {
      saving.current = false;
    }
  }

  return (
    <section id="formScreen" className="screen">
      <button className="back" onClick={() => show('choose')}>← Templates</button>
      <form className={'journal j-' + type} noValidate onSubmit={save}>
        <h2 className="sr-only">{template.name} observation</h2>
        <img className="j-head" src={artwork(type, 'head.jpg')} alt={`EcoSnap Field Journal — ${template.name} observation`} />
        <div className="j-body">
          <div className="j-main">
            <div className="j-fields">
              <Row type={type} number={0} label={NAME_FIELD} id="name" invalid={nameMissing}>
                <input id="name" ref={nameInput} maxLength={120} autoComplete="off" value={draft.name}
                  onChange={e => { change({ name: e.target.value }); setNameMissing(false); }} />
              </Row>
              <Row type={type} number={1} label={LOCATION_FIELD} id="loc">
                <input id="loc" maxLength={160} autoComplete="off" value={draft.location}
                  onChange={e => change({ location: e.target.value })} />
                <button type="button" className="gps-mini" title="Use GPS location" aria-label="Use GPS location" onClick={addGps}>📍</button>
              </Row>
              {template.details.map((field, i) => (
                <Row key={field} type={type} number={i + 2} label={field} id={'detail' + i}>
                  <input id={'detail' + i} maxLength={160} autoComplete="off" value={draft.details[field] || ''}
                    onChange={e => change({ details: { ...draft.details, [field]: e.target.value } })} />
                </Row>
              ))}
            </div>
            <img className="j-side" src={artwork(type, 'art.png')} alt="" />
          </div>
          <div className="j-notes-wrap">
            <div className="j-notes">
              <label htmlFor="notes" className="j-notes-label">
                <img src={artwork(type, 'i5.png')} alt="" />
                <span>Field notes<span className="colon">:</span></span>
              </label>
              <textarea id="notes" rows="6" maxLength={4000} placeholder="What did you observe?" value={draft.notes}
                onChange={e => change({ notes: e.target.value })} />
            </div>
            <img className="j-art" src={artwork(type, 'art.png')} alt="" />
          </div>
          <FieldTools draft={draft} voice={voice} gpsMessage={gpsMessage} online={online}
            onPhotos={addPhotos} onGps={addGps}
            onRemovePhoto={photo => setDraft(old => ({ ...old, photos: old.photos.filter(p => p !== photo) }))}
            onRemoveClip={clip => setDraft(old => ({ ...old, audio: old.audio.filter(c => c !== clip) }))} />
          <button className="btn primary" type="submit">✓ Save observation</button>
          <p className="fine">Saved on this device — works with or without internet.</p>
        </div>
        {template.footArt && <img className="j-foot" src={artwork(type, 'art.png')} alt="" />}
      </form>
    </section>
  );
}
