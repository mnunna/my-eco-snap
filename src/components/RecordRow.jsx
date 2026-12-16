import { needsDetails } from '../lib/records.js';
import { shortName } from '../lib/sample.js';
import { templates } from '../lib/templates.js';
import Icon from './Icon.jsx';
import { captureIcon } from './RecordCard.jsx';
import { useBlobUrl } from './useBlobUrl.js';

function Thumb({ photo }) {
  const url = useBlobUrl(photo.blob);
  return <span className="row-pic">{url && <img src={url} alt="" loading="lazy" decoding="async" />}</span>;
}

function Row({ id, picture, title, about, tag, onOpen }) {
  return (
    <button className="row" id={id} onClick={onOpen}>
      {picture}
      <span className="ml">
        {title}
        {about && <small>{about}</small>}
        {tag && <span className="tag warn">{tag}</span>}
      </span>
      <span className="chev"><Icon name="chevron" /></span>
    </button>
  );
}

// One observation in the list. Tapping it opens everything about it.
export function RecordRow({ record, hasDraft, onOpen }) {
  const icon = templates[record.type]?.icon || (record.type ? '🌿' : captureIcon(record));
  return (
    <Row id={'record-' + record.id} title={shortName(record) || 'Quick Capture'} onOpen={onOpen}
      picture={record.photos?.length ? <Thumb photo={record.photos[0]} /> : <span className="row-pic" aria-hidden="true">{icon}</span>}
      about={[record.sample && 'Sample', record.location].filter(Boolean).join(' · ')}
      tag={hasDraft ? 'Unsaved changes' : needsDetails(record) ? 'Needs details' : ''} />
  );
}

// A new observation that was started but not saved yet.
export function DraftRow({ draft, onOpen }) {
  const template = templates[draft.type];
  return (
    <Row title={draft.name.trim() || `${template?.name} observation`} tag="Draft, not saved yet" onOpen={onOpen}
      picture={<span className="row-pic" aria-hidden="true">{template?.icon}</span>} />
  );
}
