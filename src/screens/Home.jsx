import { FieldModeSwitch, Reminders, SaveOffline } from '../components/HomeParts.jsx';
import QuickCaptureButton from '../components/QuickCaptureButton.jsx';

function MenuButton({ label, onClick, children }) {
  return (
    <button className="menu-btn" onClick={onClick}>
      <span className="mi" aria-hidden="true"><svg viewBox="0 0 24 24">{children}</svg></span>
      <span className="ml">{label}</span>
      <span className="chev" aria-hidden="true">›</span>
    </button>
  );
}

export default function Home({ online, copy, show, field, switchField }) {
  return (
    <section id="home" className="screen home">
      <div className="home-hero">
        <h1>EcoSnap</h1>
        <p className="tagline">Ready for field discovery?</p>
      </div>
      <nav className="menu" aria-label="Main menu">
        <QuickCaptureButton className="menu-btn quick-btn" onSaved={recordId => show('captured', { recordId })}>
          {saving => <>
            <span className="mi" aria-hidden="true"><svg viewBox="0 0 24 24">
              <path d="M13.5 2L4.5 13.5h6L9 22l10-12.5h-6.5z" fill="#fff" />
            </svg></span>
            <span className="ml">{saving ? 'Saving photo…' : 'Quick Capture'}<small>Photo first, details later</small></span>
          </>}
        </QuickCaptureButton>
        <Reminders show={show} />
        <MenuButton label="New Observation" onClick={() => show('choose')}>
          <path d="M9 4h6l1.6 2H20a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3.4z" fill="#2e6b30" />
          <circle cx="12" cy="13" r="4.2" fill="#fff" />
          <circle cx="12" cy="13" r="2.6" fill="#2e6b30" />
        </MenuButton>
        <MenuButton label="Saved Records" onClick={() => show('notebook')}>
          <path d="M2 6a1 1 0 0 1 1-1h6l2 2h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" fill="#2e6b30" />
          <path d="M2 10h20v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" fill="#3f8a3c" />
        </MenuButton>
        <MenuButton label="Dashboard" onClick={() => show('dashboard')}>
          <path d="M3 20V11h4.5v9zM9.8 20V4h4.5v16zM16.5 20v-6H21v6z" fill="#2e6b30" />
        </MenuButton>
        <a className="menu-btn" href="/share.html">
          <span className="mi" aria-hidden="true"><svg viewBox="0 0 24 24">
            <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5z" fill="none" stroke="#2e6b30" strokeWidth="2" strokeLinejoin="round" />
          </svg></span>
          <span className="ml">Share EcoSnap</span>
          <span className="chev" aria-hidden="true">›</span>
        </a>
        <FieldModeSwitch field={field} switchField={switchField} />
        {/* Last, so the other buttons do not move when it goes away. */}
        <SaveOffline online={online} copy={copy} />
      </nav>
    </section>
  );
}
