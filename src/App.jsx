import { useState } from 'react';
import { useOfflineCopy } from './components/useOfflineCopy.js';
import { useOnline } from './components/useOnline.js';
import { useScreens } from './components/useScreens.js';
import { isFieldMode, setFieldMode } from './lib/fieldMode.js';
import FieldHome from './screens/FieldHome.jsx';
import Home from './screens/Home.jsx';
import ChooseTemplate from './screens/ChooseTemplate.jsx';
import ObservationForm from './screens/ObservationForm.jsx';
import Captured from './screens/Captured.jsx';
import Saved from './screens/Saved.jsx';
import Notebook from './screens/Notebook.jsx';
import Dashboard from './screens/Dashboard.jsx';

export default function App() {
  const online = useOnline();
  const { view, show, replace, back, home } = useScreens();
  const { screen } = view;
  const copy = useOfflineCopy(screen);
  const [field, setField] = useState(isFieldMode);
  const switchField = () => { setFieldMode(!field); setField(!field); window.scrollTo(0, 0); };
  const HomeScreen = field ? FieldHome : Home;

  return (
    <div className={'shell' + (screen === 'home' ? ' on-home' : '')}>
      <header>
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="15" fill="#fff" stroke="#2e7d32" strokeWidth="2" />
              <path d="M8 23C9 13 15 8 25 8c-1 10-7 15-16 15 4-2 8-6 11-11-5 5-9 8-12 11" fill="#2e7d32" />
            </svg>
          </span>
          <span>EcoSnap</span>
        </div>
        <span className={'status' + (!online ? ' off' : copy.state === 'ready' ? ' ready' : '')} aria-live="polite">
          {!online ? 'OFFLINE' : copy.state === 'ready' ? '✓ Ready for offline' : 'ONLINE'}
        </span>
      </header>
      <div role="status">
        {!online && copy.state !== 'checking' && (
          <p className="off-note">{copy.state === 'ready'
            ? 'No internet. EcoSnap still works, and everything saves on this device.'
            : 'No internet, and EcoSnap is not saved on this device. Keep this page open.'}</p>
        )}
      </div>
      <main>
        {screen === 'home' && <HomeScreen online={online} copy={copy} show={show} field={field} switchField={switchField} />}
        {screen === 'choose' && <ChooseTemplate recordId={view.recordId} home={home} back={back} show={show} />}
        {screen === 'form' && <ObservationForm type={view.type} recordId={view.recordId} focus={view.focus} online={online} back={back} replace={replace} />}
        {screen === 'captured' && <Captured key={view.recordId} recordId={view.recordId} home={home} show={show} replace={replace} />}
        {screen === 'saved' && <Saved edited={view.edited} recordId={view.recordId} home={home} show={show} />}
        {screen === 'notebook' && <Notebook key={`${view.waiting} ${view.category}`} waiting={view.waiting} category={view.category} online={online} home={home} back={back} show={show} replace={replace} />}
        {screen === 'dashboard' && <Dashboard back={back} show={show} />}
      </main>
      <footer>EcoSnap • FLL BioGlow student prototype</footer>
    </div>
  );
}
