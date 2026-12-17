import { needsDetails } from '../lib/records.js';
import { shortName } from '../lib/sample.js';
import { iconOf, templateOf } from '../lib/templates.js';
import Icon from './Icon.jsx';
import { captureIcon } from './RecordCard.jsx';
import { useBlobUrl } from './useBlobUrl.js';

function Thumb({ photo }) {
  const url = useBlobUrl(photo.blob);
  return <span className="row-pic">{url && <img src={url} alt="" loading="lazy" decoding="async" />}</span>;
}

function Row({ id, picture, title, about, tag, action, chosen, onOpen }) {
  return (
    <button className="row" id={id} aria-current={chosen || undefined} onClick={onOpen}>
      {picture}
      <span className="ml">
        {title}
        {about && <small>{about}</small>}
        {tag && <span className="tag warn">{tag}</span>}
      </span>
      {action ? <span className="row-action">{action}</span> : <span className="chev"><Icon name="chevron" /></span>}
    </button>
  );
}

// One observation in the list. Tapping it opens everything about it. With `action`, it says what tapping does.
// `chosen` marks the one that is shown next to the list.
export function RecordRow({ record, hasDraft, action, chosen, onOpen }) {
  const icon = iconOf(record) || (record.type ? '🌿' : captureIcon(record));
  return (
    <Row id={'record-' + record.id} title={shortName(record) || 'Quick Capture'} onOpen={onOpen} action={action} chosen={chosen}
      picture={record.photos?.length ? <Thumb photo={record.photos[0]} /> : <span className="row-pic" aria-hidden="true">{icon}</span>}
      about={[record.sample && 'Sample', record.location].filter(Boolean).join(' · ')}
      tag={action ? '' : hasDraft ? 'Unsaved changes' : needsDetails(record) ? 'Needs details' : ''} />
  );
}

// A new observation that was started but not saved yet.
export function DraftRow({ draft, onOpen }) {
  return (
    <Row title={draft.name.trim() || `${templateOf(draft.type)?.name} observation`} tag="Draft, not saved yet" onOpen={onOpen}
      picture={<span className="row-pic" aria-hidden="true">{iconOf(draft)}</span>} />
  );
}
