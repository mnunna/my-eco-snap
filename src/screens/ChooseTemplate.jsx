import { useEffect, useState } from 'react';
import { draftKey, listDrafts } from '../lib/extras.js';
import { templateId, templates } from '../lib/templates.js';

// With a recordId, the template is for a Quick Capture that is already saved.
export default function ChooseTemplate({ recordId, home, back, show }) {
  const [drafts, setDrafts] = useState([]); // templates with an unfinished draft
  useEffect(() => { listDrafts().then(list => setDrafts(list
    .filter(draft => draft.key === draftKey(draft.type, recordId)).map(draft => (recordId ? templateId(draft.type) : draft.type)))).catch(() => {}); }, [recordId]);

  return (
    <section className="screen">
      {recordId
        ? <button className="back" onClick={back}>← Back</button>
        : <button className="back to-home" onClick={home}>← Home</button>}
      <h2>Choose a template</h2>
      <p className="muted">What did you discover?</p>
      <div className="choices">
        {Object.entries(templates).map(([type, template]) => (
          <button key={type} type="button" className="choice" onClick={() => show('form', { type, recordId })}>
            <span className="emoji">{template.icon}</span>
            <span>{`${template.name} observation`}</span>
            {drafts.includes(type) && <span className="tag warn">Draft</span>}
            <span className="arrow">›</span>
          </button>
        ))}
      </div>
    </section>
  );
}
