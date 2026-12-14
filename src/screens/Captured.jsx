import { useState } from 'react';
import { Photo, VoiceClip } from '../components/Media.jsx';
import QuickCaptureButton from '../components/QuickCaptureButton.jsx';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { useVoiceRecorder } from '../components/useVoiceRecorder.js';
import { getRecord } from '../lib/db.js';
import { gpsText } from '../lib/gps.js';
import { addPosition, addVoiceNote, positionSearch } from '../lib/quick.js';
import { formatLength } from '../lib/records.js';

function Position({ record }) {
  const search = positionSearch(record.id);
  if (record.gps) return <p className="gps-out"><b>📍 {gpsText(record.gps)}</b></p>;
  if (search === 'finding') return <p className="gps-out">📡 Finding your location… You can carry on.</p>;
  return (
    <div className="gps-out">
      <b>No position.</b> {search}
      <div className="card-btns"><button className="card-btn" onClick={() => addPosition(record.id)}>Try again</button></div>
    </div>
  );
}

// Shown after a photo or voice note. It is already saved, so every step here is optional.
export default function Captured({ recordId, home, show, replace }) {
  const [record, setRecord] = useState(null); // null until loaded, undefined if deleted
  useRecordsChanged(() => { getRecord(recordId).then(setRecord, () => setRecord(undefined)); });
  const voice = useVoiceRecorder(clip => addVoiceNote(recordId, clip)
    .catch(e => alert('The voice note was not saved: ' + e.message)));

  if (record === null) return null;
  if (!record) {
    return (
      <section className="screen">
        <button className="back" onClick={home}>← Home</button>
        <p>This observation is no longer on this device.</p>
      </section>
    );
  }
  return (
    <section className="screen captured">
      <button className="back" onClick={home}>← Home</button>
      <h2>✓ {record.photos.length ? 'Photo' : 'Voice note'} saved!</h2>
      <p className="muted">{new Date(record.createdAt).toLocaleString()} · stored on this device</p>
      <div className="photo-list">
        {record.photos.map((photo, i) => <Photo key={i} photo={photo} alt={'Captured photo ' + (i + 1)} />)}
      </div>
      <div role="status"><Position record={record} /></div>
      <button type="button" className={'tool' + (voice.recording ? ' recording' : '')} onClick={voice.toggle}>
        <span aria-hidden="true">🎙️</span>
        <b>{voice.recording ? `Stop (${formatLength(voice.seconds)})` : 'Add a voice note'}</b>
      </button>
      {record.audio.map(clip => <VoiceClip key={clip.recordedAt} clip={clip} />)}
      <QuickCaptureButton className="btn primary" onSaved={id => replace('captured', { recordId: id })}>
        {saving => (saving ? 'Saving photo…' : '📷 Capture another')}
      </QuickCaptureButton>
      <button className="btn secondary" onClick={() => show('choose', { recordId })}>Add details now</button>
      <button className="btn secondary" onClick={home}>Add details later</button>
    </section>
  );
}
