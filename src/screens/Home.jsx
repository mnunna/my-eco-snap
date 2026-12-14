import { useEffect, useState } from 'react';
import { listDrafts } from '../lib/extras.js';
import { templates } from '../lib/templates.js';

function MenuButton({ label, onClick, children }) {
  return (
    <button className="menu-btn" onClick={onClick}>
      <span className="mi" aria-hidden="true"><svg viewBox="0 0 24 24">{children}</svg></span>
      <span className="ml">{label}</span>
      <span className="chev" aria-hidden="true">›</span>
    </button>
  );
}

export default function Home({ show }) {
  const [drafts, setDrafts] = useState([]);
  useEffect(() => { listDrafts().then(setDrafts).catch(() => {}); }, []);

  return (
    <section id="home" className="screen home">
      <div className="home-hero">
        <h1>EcoSnap</h1>
        <p className="tagline">Ready for field discovery?</p>
      </div>
      <nav className="menu" aria-label="Main menu">
        {drafts.map(draft => (
          <button key={draft.key} className="menu-btn draft-btn"
            onClick={() => show('form', { type: draft.type, recordId: draft.recordId })}>
            <span className="draft-icon" aria-hidden="true">{templates[draft.type]?.icon}</span>
            <span className="ml">
              <small>{draft.recordId ? 'Continue editing' : 'Continue draft'}</small>
              {draft.name.trim() || `${templates[draft.type]?.name} observation`}
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </button>
        ))}
        <MenuButton label="New Observation" onClick={() => show('choose')}>
          <path d="M9 4h6l1.6 2H20a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3.4z" fill="#2e6b30" />
          <circle cx="12" cy="13" r="4.2" fill="#fff" />
          <circle cx="12" cy="13" r="2.6" fill="#2e6b30" />
        </MenuButton>
        <MenuButton label="Saved Records" onClick={() => show('notebook')}>
          <path d="M2 6a1 1 0 0 1 1-1h6l2 2h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" fill="#2e6b30" />
          <path d="M2 10h20v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" fill="#3f8a3c" />
        </MenuButton>
        <MenuButton label="Offline Mode" onClick={() => show('offline')}>
          <path d="M7 18h11a4 4 0 0 0 .6-7.95A6 6 0 0 0 7.2 8.1 5 5 0 0 0 7 18z" fill="none" stroke="#2e6b30" strokeWidth="2" strokeLinejoin="round" />
          <path d="M4 4l16 16" stroke="#d32f2f" strokeWidth="2.4" strokeLinecap="round" />
        </MenuButton>
      </nav>
    </section>
  );
}
