import { templates } from '../lib/templates.js';

// A new observation that was started but not saved yet.
export default function DraftCard({ draft, onContinue }) {
  const template = templates[draft.type];
  return (
    <article className="record draft">
      <h3>{template?.icon} {draft.name.trim() || `${template?.name} observation`}</h3>
      <small>{new Date(draft.savedAt).toLocaleString()} · {template?.name}</small>
      <div className="tags"><span className="tag warn">Draft, not saved yet</span></div>
      <div className="card-btns"><button className="card-btn" onClick={onContinue}>Continue draft</button></div>
    </article>
  );
}
