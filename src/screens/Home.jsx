import Icon from '../components/Icon.jsx';
import { Reminders, SaveOffline } from '../components/HomeParts.jsx';
import QuickCaptureButton from '../components/QuickCaptureButton.jsx';
import Overview from '../components/Overview.jsx';
import { useTotals } from '../components/useTotals.js';

function MenuButton({ label, note, icon, onClick }) {
  return (
    <button className="menu-btn" onClick={onClick}>
      <span className="mi"><Icon name={icon} /></span>
      <span className="ml">{label}<small>{note}</small></span>
      <span className="chev"><Icon name="chevron" /></span>
    </button>
  );
}

export default function Home({ online, copy, show, wide, open }) {
  const { records, unsafe } = useTotals();
  const total = records?.length;
  if (wide) {
    return (
      <section id="home" className="screen home roomy">
        <div className="home-hero">
          <p className="eyebrow">Field notebook</p>
          <h1>Ready for field discovery?</h1>
        </div>
        <SaveOffline online={online} copy={copy} />
        {records && <Overview records={records} unsafe={unsafe} show={show} open={open} />}
      </section>
    );
  }
  return (
    <section id="home" className="screen home">
      <div className="home-hero">
        <p className="eyebrow">Field notebook</p>
        <h1>Ready for field discovery?</h1>
      </div>
      <nav className="menu" aria-label="Main menu">
        <QuickCaptureButton className="menu-btn quick-btn" onSaved={recordId => show('captured', { recordId })}>
          {saving => <>
            <span className="mi"><Icon name="camera" /></span>
            <span className="ml">{saving ? 'Saving photo…' : 'Quick Capture'}<small>Photo first, details later</small></span>
          </>}
        </QuickCaptureButton>
        <Reminders show={show} />
        <MenuButton label="New Observation" note="Pick a type and fill in the form" icon="pencil" onClick={() => show('choose')} />
        <MenuButton label="Records" note={total ? `${total} saved · list and map` : 'List and map of your finds'} icon="notebook" onClick={() => show('notebook')} />
        <MenuButton label="Dashboard" note="Totals and charts" icon="chart" onClick={() => show('dashboard')} />
        <MenuButton label="Back up & export" note={unsafe ? `${unsafe} not backed up yet` : 'Spreadsheet and photos for the lab'} icon="export" onClick={() => show('backup')} />
        {/* Last, so the other buttons do not move when it goes away. */}
        <SaveOffline online={online} copy={copy} />
      </nav>
    </section>
  );
}
