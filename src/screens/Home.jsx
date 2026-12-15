import Icon from '../components/Icon.jsx';
import { Reminders, SaveOffline } from '../components/HomeParts.jsx';
import QuickCaptureButton from '../components/QuickCaptureButton.jsx';

function MenuButton({ label, icon, onClick }) {
  return (
    <button className="menu-btn" onClick={onClick}>
      <span className="mi"><Icon name={icon} /></span>
      <span className="ml">{label}</span>
      <span className="chev"><Icon name="chevron" /></span>
    </button>
  );
}

export default function Home({ online, copy, show }) {
  return (
    <section id="home" className="screen home">
      <div className="home-hero">
        <p className="eyebrow">Field notebook</p>
        <h1>Ready for field discovery?</h1>
      </div>
      <nav className="menu" aria-label="Main menu">
        <QuickCaptureButton className="menu-btn quick-btn" onSaved={recordId => show('captured', { recordId })}>
          {saving => <>
            <span className="mi"><Icon name="bolt" /></span>
            <span className="ml">{saving ? 'Saving photo…' : 'Quick Capture'}<small>Photo first, details later</small></span>
          </>}
        </QuickCaptureButton>
        <Reminders show={show} />
        <MenuButton label="New Observation" icon="camera" onClick={() => show('choose')} />
        <MenuButton label="Saved Records" icon="notebook" onClick={() => show('notebook')} />
        <MenuButton label="Dashboard" icon="chart" onClick={() => show('dashboard')} />
        <a className="menu-btn" href="/share.html">
          <span className="mi"><Icon name="qr" /></span>
          <span className="ml">Share EcoSnap</span>
          <span className="chev"><Icon name="chevron" /></span>
        </a>
        {/* Last, so the other buttons do not move when it goes away. */}
        <SaveOffline online={online} copy={copy} />
      </nav>
    </section>
  );
}
