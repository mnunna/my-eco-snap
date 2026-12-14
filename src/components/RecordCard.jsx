import { gpsText, mapUrl } from '../lib/gps.js';
import { LOCATION_FIELD, templates } from '../lib/templates.js';
import { Photo, VoiceClip } from './Media.jsx';

export default function RecordCard({ record, online, backedUp, hasDraft, onEdit, onDelete }) {
  const template = templates[record.type];
  return (
    <article className="record">
      <h3>{template?.icon || '🌿'} {record.species}</h3>
      <small>{new Date(record.createdAt).toLocaleString()} · {template?.name || record.type}</small>
      {record.updatedAt && <small className="edited">Edited {new Date(record.updatedAt).toLocaleString()}</small>}
      <div className="tags">
        {!backedUp && <span className="tag">Not backed up</span>}
        {hasDraft && <span className="tag warn">Unsaved changes</span>}
      </div>
      {record.location && <p>{LOCATION_FIELD}: {record.location}</p>}
      {Object.entries(record.details || {}).map(([field, value]) => value && <p key={field}>{field}: {value}</p>)}
      {record.gps && (
        <p className="gps-line">
          📍 {gpsText(record.gps)}{' '}
          {online && <a href={mapUrl(record.gps)} target="_blank" rel="noopener">Open map</a>}
        </p>
      )}
      {record.notes && <p>Notes: {record.notes}</p>}
      {record.photos?.length > 0 && (
        <div className="photo-list">
          {record.photos.map((photo, i) => <Photo key={i} photo={photo} alt={`${record.species} photo ${i + 1}`} />)}
        </div>
      )}
      {record.audio?.map((clip, i) => <VoiceClip key={i} clip={clip} />)}
      <div className="card-btns">
        {template && <button className="card-btn" onClick={onEdit}>{hasDraft ? 'Continue editing' : 'Edit'}</button>}
        <button className="card-btn del-one" onClick={onDelete}>Delete</button>
      </div>
    </article>
  );
}
