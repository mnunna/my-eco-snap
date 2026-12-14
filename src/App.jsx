import { useState } from 'react';
import { useOnline } from './components/useOnline.js';
import Home from './screens/Home.jsx';
import ChooseTemplate from './screens/ChooseTemplate.jsx';
import ObservationForm from './screens/ObservationForm.jsx';
import Saved from './screens/Saved.jsx';
import Notebook from './screens/Notebook.jsx';
import Offline from './screens/Offline.jsx';

export default function App() {
  const online = useOnline();
  const [screen, setScreen] = useState('home');
  const [template, setTemplate] = useState('plant');

  function show(next) {
    setScreen(next);
    window.scrollTo(0, 0);
  }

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
        <span className="status" aria-live="polite">{online ? 'ONLINE' : 'OFFLINE'}</span>
      </header>
      <main>
        {screen === 'home' && <Home show={show} />}
        {screen === 'choose' && <ChooseTemplate show={show} onChoose={type => { setTemplate(type); show('form'); }} />}
        {screen === 'form' && <ObservationForm type={template} online={online} show={show} />}
        {screen === 'saved' && <Saved show={show} />}
        {screen === 'notebook' && <Notebook online={online} show={show} />}
        {screen === 'offline' && <Offline online={online} show={show} />}
      </main>
      <footer>EcoSnap • FLL BioGlow student prototype</footer>
    </div>
  );
}
