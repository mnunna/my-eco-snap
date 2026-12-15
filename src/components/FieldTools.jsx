import { useRef } from 'react';
import { formatLength } from '../lib/records.js';
import { gpsText, mapUrl } from '../lib/gps.js';
import Icon from './Icon.jsx';
import { Photo, VoiceClip } from './Media.jsx';

// The photo, voice and GPS buttons, and what has been captured so far.
export default function FieldTools({ draft, voice, gpsMessage, online, onPhotos, onRemovePhoto, onRemoveClip, onGps, onRemoveGps }) {
  const camera = useRef(null);
  const gallery = useRef(null);
  const takeFiles = e => {
    onPhotos([...e.target.files]);
    e.target.value = ''; // lets the same photo be chosen again
  };

  return (
    <div className="tools">
      <h3>Field tools <small>work offline</small></h3>
      <div className="tool-btns">
        <button id="addPhoto" type="button" className="tool" onClick={() => camera.current.click()}>
          <Icon name="camera" />Photo
        </button>
        <button type="button" className={'tool' + (voice.recording ? ' recording' : '')} onClick={voice.toggle}>
          <Icon name={voice.recording ? 'stop' : 'mic'} /><b>{voice.recording ? 'Stop' : 'Record'}</b>
        </button>
        <button type="button" className="tool" onClick={onGps}>
          <Icon name="target" />GPS
        </button>
      </div>
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={takeFiles} />
      <input ref={gallery} type="file" accept="image/*" multiple hidden onChange={takeFiles} />
      <button type="button" className="linkish" onClick={() => gallery.current.click()}>or choose photos from gallery</button>

      {gpsMessage && <div className="gps-out">{gpsMessage}</div>}
      {!gpsMessage && draft.gps && (
        <div className="gps-out">
          <b>📍 {gpsText(draft.gps)}</b>{' '}
          {online && <a href={mapUrl(draft.gps)} target="_blank" rel="noopener">Open map</a>}{' '}
          <button type="button" className="rm-a" onClick={onRemoveGps}>Remove</button>
        </div>
      )}
      {voice.recording && (
        <div className="rec-out">
          <span className="rec-dot" /><span>{formatLength(voice.seconds)}</span> recording… tap <b>Stop</b> to finish
        </div>
      )}
      <div className="photo-list">
        {draft.photos.map((photo, i) => (
          <Photo key={photo.takenAt + i} photo={photo} alt={'Captured photo ' + (i + 1)} onRemove={() => onRemovePhoto(photo)} />
        ))}
      </div>
      <div className="audio-list">
        {draft.audio.map(clip => <VoiceClip key={clip.recordedAt} clip={clip} onRemove={() => onRemoveClip(clip)} />)}
      </div>
    </div>
  );
}
