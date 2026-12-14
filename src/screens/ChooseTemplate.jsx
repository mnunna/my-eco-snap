import { useEffect, useState } from 'react';
import { listDrafts } from '../lib/extras.js';
import { templates } from '../lib/templates.js';

export default function ChooseTemplate({ home, show }) {
  const [drafts, setDrafts] = useState([]); // templates with an unfinished draft
  useEffect(() => { listDrafts().then(list => setDrafts(list.map(draft => draft.key))).catch(() => {}); }, []);

  return (
    <section className="screen">
      <button className="back" onClick={home}>← Home</button>
      <h2>Choose a template</h2>
      <p className="muted">What did you discover?</p>
      <div className="choices">
        {Object.entries(templates).map(([type, template]) => (
          <button key={type} type="button" className="choice" onClick={() => show('form', { type })}>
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
