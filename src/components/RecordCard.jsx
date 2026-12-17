import { gpsText, mapUrl } from '../lib/gps.js';
import { completeness } from '../lib/completeness.js';
import { needsDetails, recordToDraft } from '../lib/records.js';
import { iconOf, locationLabel, templateOf } from '../lib/templates.js';
import { CardCompleteness } from './Completeness.jsx';
import { Photo, VoiceClip } from './Media.jsx';
import ObservationMap from './ObservationMap.jsx';
import { useLayout } from './useLayout.js';

// An observation without a template shows what it started from.
export const captureIcon = record => (record.photos?.length ? '📷' : record.audio?.length ? '🎙️' : '📍');

export default function RecordCard({ record, online, backedUp, hasDraft, onEdit, onDelete }) {
  const { wide } = useLayout();
  const template = templateOf(record.type);
  const draft = recordToDraft(record);
  const waiting = needsDetails(record);
  const title = record.species || 'Quick Capture';
  const facts = [[locationLabel(record.type), record.location], ['Count', record.count], ...Object.entries(draft.details)].filter(([, value]) => value);

  const head = <>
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
  </>;
  const score = (template || !record.type) && <CardCompleteness score={completeness(record.type, draft)} onPick={onEdit} />;
  const position = record.gps && (
    <p className="gps-line">
      📍 {gpsText(record.gps)}{' '}
      {online && <a href={mapUrl(record.gps)} target="_blank" rel="noopener">Open map</a>}
    </p>
  );
  const photos = record.photos?.length > 0 && (
    <div className="photo-list">
      {record.photos.map((photo, i) => <Photo key={i} photo={photo} alt={`${title} photo ${i + 1}`} />)}
    </div>
  );
  const voice = record.audio?.map((clip, i) => <VoiceClip key={i} clip={clip} />);
  const buttons = (
    <div className="card-btns">
      {(template || !record.type) && <button className="card-btn" onClick={() => onEdit()}>{hasDraft ? 'Continue editing' : waiting ? 'Add details' : 'Edit'}</button>}
      <button className="card-btn del-one" onClick={onDelete}>Delete</button>
    </div>
  );

  // With room to spare: buttons at the top, photos and map side by side, answers in columns.
  if (wide) {
    return (
      <article className="record large">
        <div className="record-top"><div>{head}</div>{buttons}</div>
        {score}
        {(photos || record.gps) && (
          <div className="record-media">
            {photos}
            {record.gps && <div><ObservationMap compact records={[record]} at={record.id} />{position}</div>}
          </div>
        )}
        {voice}
        {facts.length > 0 && <dl className="facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        {record.notes && <div className="facts"><div><h3>Notes</h3><p>{record.notes}</p></div></div>}
      </article>
    );
  }
  return (
    <article className="record">
      {head}
      {score}
      {facts.map(([label, value]) => <p key={label}>{label}: {value}</p>)}
      {position}
      {record.notes && <p>Notes: {record.notes}</p>}
      {photos}
      {voice}
      {buttons}
    </article>
  );
}
