import { formatLength } from '../lib/records.js';
import { useBlobUrl } from './useBlobUrl.js';

// A small photo. With onRemove it shows a remove button; without it, tapping opens the photo.
export function Photo({ photo, alt, onRemove }) {
  const url = useBlobUrl(photo.blob);
  if (!url) return <div className="thumb" />;
  if (!onRemove) return <a className="thumb" href={url} target="_blank"><img src={url} alt={alt} loading="lazy" /></a>;
  return (
    <div className="thumb">
      <img src={url} alt={alt} />
      <button type="button" className="rm" title="Remove photo" onClick={onRemove}>×</button>
    </div>
  );
}

export function VoiceClip({ clip, onRemove }) {
  const url = useBlobUrl(clip.blob);
  return (
    <div className="clip">
      <span>🎙️ {formatLength(clip.duration || 0)}</span>
      <audio controls preload="metadata" src={url ?? undefined} />
      {onRemove && <button type="button" className="rm-a" onClick={onRemove}>Delete</button>}
    </div>
  );
}
