import { gpsText, mapUrl } from '../lib/gps.js';
import { completeness } from '../lib/completeness.js';
import { needsDetails, recordToDraft } from '../lib/records.js';
import { iconOf, locationLabel, templateOf } from '../lib/templates.js';
import { CardCompleteness } from './Completeness.jsx';
import { Photo, VoiceClip } from './Media.jsx';

// An observation without a template shows what it started from.
export const captureIcon = record => (record.photos?.length ? '📷' : record.audio?.length ? '🎙️' : '📍');

export default function RecordCard({ record, online, backedUp, hasDraft, onEdit, onDelete }) {
  const template = templateOf(record.type);
  const draft = recordToDraft(record);
  const waiting = needsDetails(record);
  const title = record.species || 'Quick Capture';
  return (
    <article className="record">
      <h2>{iconOf(record) || (record.type ? '🌿' : captureIcon(record))} {title}</h2>
      <small>{new Date(record.createdAt).toLocaleString()}{record.type && ` · ${template?.name || record.type}`}</small>
      {record.type && record.updatedAt && record.updatedAt !== record.addedAt && <small className="edited">Edited {new Date(record.updatedAt).toLocaleString()}</small>}
      <div className="tags">
        {record.sample && <span className="tag warn">Sample</span>}
        {waiting && <span className="tag warn">Needs details</span>}
        {waiting && !record.gps && <span className="tag">No position</span>}
        {!backedUp && !record.sample && <span className="tag">Not backed up</span>}
        {hasDraft && <span className="tag warn">Unsaved changes</span>}
      </div>
      {(template || !record.type) && <CardCompleteness score={completeness(record.type, draft)} onPick={onEdit} />}
      {record.location && <p>{locationLabel(record.type)}: {record.location}</p>}
      {record.count && <p>Count: {record.count}</p>}
      {Object.entries(draft.details).map(([field, value]) => value && <p key={field}>{field}: {value}</p>)}
      {record.gps && (
        <p className="gps-line">
          📍 {gpsText(record.gps)}{' '}
          {online && <a href={mapUrl(record.gps)} target="_blank" rel="noopener">Open map</a>}
        </p>
      )}
      {record.notes && <p>Notes: {record.notes}</p>}
      {record.photos?.length > 0 && (
        <div className="photo-list">
          {record.photos.map((photo, i) => <Photo key={i} photo={photo} alt={`${title} photo ${i + 1}`} />)}
        </div>
      )}
      {record.audio?.map((clip, i) => <VoiceClip key={i} clip={clip} />)}
      <div className="card-btns">
        {(template || !record.type) && <button className="card-btn" onClick={() => onEdit()}>{hasDraft ? 'Continue editing' : waiting ? 'Add details' : 'Edit'}</button>}
        <button className="card-btn del-one" onClick={onDelete}>Delete</button>
      </div>
    </article>
  );
}
