import Icon from './Icon.jsx';
import QuickCaptureButton from './QuickCaptureButton.jsx';

// The menu on a wide screen. It takes the place of the header and of the buttons on Home.
// `full` has words next to the icons; without it, it is a narrow strip with the words below them.
export default function SideMenu({ screen, status, ready, offline, field, switchField, full, mouse, home, show, onCaptured }) {
  const item = (icon, label, at, onClick, short = label) => (
    <button type="button" className="side-btn" aria-label={label} aria-current={at.includes(screen) ? 'page' : undefined} onClick={onClick}>
      <Icon name={icon} /><span>{full ? label : short}</span>
    </button>
  );
  const main = on => 'side-btn ' + (on ? 'side-main' : 'side-second');
  const add = (
    <button key="new" type="button" className={main(mouse)} aria-label="New Observation" onClick={() => show('choose')}>
      <Icon name="pencil" /><span>{full ? 'New Observation' : 'New'}</span>
    </button>
  );
  const capture = (
    <QuickCaptureButton key="capture" label={mouse ? 'Add a photo' : 'Quick Capture'} className={main(!mouse)} onSaved={onCaptured}>
      {saving => <><Icon name="camera" /><span>{saving ? 'Saving…' : mouse ? (full ? 'Add a photo' : 'Photo') : (full ? 'Quick Capture' : 'Capture')}</span></>}
    </QuickCaptureButton>
  );
  return (
    <div className={'side' + (full ? ' full' : '')}>
      <div className="brand">
        <span className="logo"><Icon name="leaf" /></span>
        <span className="brand-text">
          {full && <span className="brand-name">EcoSnap</span>}
          <span className={'status' + (offline ? ' off' : ready ? ' ready' : '')} aria-live="polite" title={status}>{!full && ready && !offline ? '✓ Ready' : status}</span>
        </span>
      </div>
      <div className="side-group">{mouse ? [add, capture] : [capture, add]}</div>
      <nav className="side-group" aria-label="Main menu">
        {item('home', 'Home', ['home'], home)}
        {item('notebook', 'Records', ['notebook', 'record'], () => show('notebook'))}
        {item('chart', 'Dashboard', ['dashboard'], () => show('dashboard'))}
        {item('export', 'Back up & export', ['backup'], () => show('backup'), 'Back up')}
      </nav>
      <div className="side-group side-end">
        <button type="button" role="switch" aria-checked={field} aria-label={full ? 'Glove mode' : 'Gloves'} className={'side-btn' + (field ? ' on' : '')} title="Big buttons for gloves and rain" onClick={switchField}>
          <Icon name="glove" /><span>{full ? 'Glove mode' : 'Gloves'}</span>
        </button>
        {item('sliders', 'Settings', ['settings'], () => screen !== 'settings' && show('settings'))}
      </div>
    </div>
  );
}
