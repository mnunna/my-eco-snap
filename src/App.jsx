import { useEffect, useRef, useState } from 'react';
import Icon from './components/Icon.jsx';
import SideMenu from './components/SideMenu.jsx';
import { useLayout } from './components/useLayout.js';
import { useOfflineCopy } from './components/useOfflineCopy.js';
import { useOnline } from './components/useOnline.js';
import { useScreens } from './components/useScreens.js';
import { isFieldMode, setFieldMode } from './lib/fieldMode.js';
import { colorStatusBar, currentTheme, setTheme } from './lib/theme.js';
import Home from './screens/Home.jsx';
import ChooseTemplate from './screens/ChooseTemplate.jsx';
import ObservationForm from './screens/ObservationForm.jsx';
import Captured from './screens/Captured.jsx';
import Saved from './screens/Saved.jsx';
import Notebook from './screens/Notebook.jsx';
import RecordPage from './screens/RecordPage.jsx';
import Dashboard from './screens/Dashboard.jsx';
import Backup from './screens/Backup.jsx';
import Settings from './screens/Settings.jsx';

export default function App() {
  const online = useOnline();
  const { view, show, replace, remember, back, home } = useScreens();
  const { screen } = view;
  const { wide, split, full, mouse } = useLayout();
  const now = useRef(view);
  useEffect(() => { now.current = view; });
  const copy = useOfflineCopy(screen);
  const [field, setField] = useState(isFieldMode);
  const switchField = () => { setFieldMode(!field); setField(!field); window.scrollTo(0, 0); };
  const [theme, setThemeState] = useState(currentTheme);
  const switchTheme = () => { const next = theme === 'dark' ? 'light' : 'dark'; setTheme(next); setThemeState(next); };
  useEffect(colorStatusBar, []);
  const status = !online ? 'Offline' : copy.state === 'ready' ? '✓ Ready for offline' : 'Online';

  // From an overview to one observation: next to the list if there is room, or on its own.
  const from = screen === 'dashboard' ? 'Dashboard' : 'Home';
  const open = recordId => (split ? show('notebook', { at: recordId, from }) : show('record', { recordId, from }));

  return (
    <div className={'shell' + (screen === 'home' ? ' on-home' : '') + (wide ? ' wide' : '')}>
      {/* Only the menu changes when a tablet is turned. The screen stays, with everything typed in it. */}
      {wide ? (
        <SideMenu screen={screen} status={status} ready={copy.state === 'ready'} offline={!online} field={field} switchField={switchField}
          full={full} mouse={mouse} home={home} show={show}
          onCaptured={recordId => { if (now.current === view) show('captured', { recordId }); }} />
      ) : <header>
        <div className="brand">
          <span className="logo"><Icon name="leaf" /></span>
          <span className="brand-text">
            <span className="brand-name">EcoSnap</span>
            <span className={'status' + (!online ? ' off' : copy.state === 'ready' ? ' ready' : '')} aria-live="polite">{status}</span>
          </span>
        </div>
        <div className="toggles">
          <button type="button" role="switch" aria-checked={field} className={'toggle gloves' + (field ? ' on' : '')}
            title={field ? 'Glove mode is on: big buttons' : 'Glove mode: big buttons for gloves and rain'} onClick={switchField}>
            <Icon name="glove" /><span>Gloves</span>
          </button>
          <button type="button" className="toggle" aria-label="Settings" title="Settings" aria-current={screen === 'settings' ? 'page' : undefined}
            onClick={() => (screen === 'settings' ? back() : show('settings'))}>
            <Icon name="sliders" />
          </button>
        </div>
      </header>}
      <div role="status">
        {!online && copy.state !== 'checking' && (
          <p className="off-note">{copy.state === 'ready'
            ? 'No internet. EcoSnap still works, and everything saves on this device.'
            : 'No internet, and EcoSnap is not saved on this device. Keep this page open.'}</p>
        )}
      </div>
      <main>
        {screen === 'home' && <Home online={online} copy={copy} show={show} wide={wide} open={open} />}
        {screen === 'choose' && <ChooseTemplate recordId={view.recordId} home={home} back={back} show={show} />}
        {screen === 'form' && <ObservationForm type={view.type} recordId={view.recordId} focus={view.focus} online={online} back={back} replace={replace} wide={wide} />}
        {screen === 'captured' && <Captured key={view.recordId} recordId={view.recordId} home={home} show={show} replace={replace} />}
        {screen === 'saved' && <Saved edited={view.edited} recordId={view.recordId} home={home} show={show} />}
        {screen === 'notebook' && <Notebook key={view.depth} start={view} split={split} online={online} home={home} back={back} show={show} remember={remember} />}
        {screen === 'record' && <RecordPage recordId={view.recordId} from={view.from} online={online} back={back} show={show} />}
        {screen === 'dashboard' && <Dashboard home={home} show={show} wide={wide} open={open} />}
        {screen === 'backup' && <Backup from={view.from} home={home} back={back} />}
        {screen === 'settings' && <Settings online={online} copy={copy} field={field} switchField={switchField} dark={theme === 'dark'} switchTheme={switchTheme} back={back} show={show} />}
      </main>
      <footer>EcoSnap · FLL BioGlow student prototype</footer>
    </div>
  );
}
