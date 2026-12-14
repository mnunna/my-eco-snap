import { useEffect, useRef, useState } from 'react';
import { FieldModeSwitch, Reminders, SaveOffline } from '../components/HomeParts.jsx';
import QuickCaptureButton from '../components/QuickCaptureButton.jsx';
import { useRecordsChanged } from '../components/useRecordsChanged.js';
import { useVoiceRecorder } from '../components/useVoiceRecorder.js';
import { forgetLocationResult, locationCapture, quickLocation, quickVoiceNote } from '../lib/quick.js';
import { formatLength } from '../lib/records.js';

function Label({ icon, title, children }) {
  return (
    <>
      <span className="draft-icon" aria-hidden="true">{icon}</span>
      <span className="ml">{title}<small>{children}</small></span>
    </>
  );
}

// The home screen in Field Mode. Each of the first three buttons starts its own observation.
export default function FieldHome({ online, copy, show, field, switchField }) {
  const here = useRef(false);
  useEffect(() => {
    here.current = true;
    return () => { here.current = false; forgetLocationResult(); };
  }, []);

  // Also called when the user leaves while recording. Then they stay where they went.
  const voice = useVoiceRecorder(async clip => {
    try {
      const recordId = await quickVoiceNote(clip);
      if (here.current) show('captured', { recordId });
    } catch (e) {
      alert('The voice note was not saved: ' + (e.name === 'QuotaExceededError' ? 'device storage is full.' : e.message));
    }
  });

  // The result is shown on the button. Opening a screen when a position arrives could close the camera or stop a recording.
  const [location, setLocation] = useState(locationCapture);
  useRecordsChanged(() => setLocation(locationCapture()));
  const finding = location.state === 'finding';

  return (
    <section id="home" className="screen home">
      <h1 className="sr-only">EcoSnap</h1>
      <nav className="menu" aria-label="Main menu">
        <QuickCaptureButton className="menu-btn quick-btn" disabled={voice.recording} onSaved={recordId => show('captured', { recordId })}>
          {saving => <Label icon="📷" title={saving ? 'Saving photo…' : 'Quick Photo'}>Saved at once</Label>}
        </QuickCaptureButton>
        <button type="button" className={'menu-btn' + (voice.recording ? ' recording' : '')} onClick={voice.toggle}>
          {voice.recording
            ? <Label icon="⏹️" title={`Stop (${formatLength(voice.seconds)})`}>Recording… tap to save</Label>
            : <Label icon="🎙️" title="Voice Note">Tap, speak, tap again</Label>}
        </button>
        <button type="button" className="menu-btn" disabled={finding || voice.recording} onClick={quickLocation}>
          <Label icon="📍" title={finding ? 'Finding location…' : 'Location'}>
            <span role="status">{location.text || 'Save where you are'}</span>
          </Label>
        </button>
        <button type="button" className="menu-btn" onClick={() => show('notebook')}>
          <Label icon="📁" title="Saved Records">Your field notebook</Label>
        </button>
        <Reminders show={show} />
        <FieldModeSwitch field={field} switchField={switchField} />
        <SaveOffline online={online} copy={copy} />
      </nav>
    </section>
  );
}
