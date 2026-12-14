import { useEffect, useState } from 'react';

const HOME = { screen: 'home', depth: 0 };

// Moves between screens and keeps them in the browser's history, so the phone's Back button works.
export function useScreens() {
  const [view, setView] = useState(() => (history.state?.screen ? history.state : HOME));

  useEffect(() => {
    history.scrollRestoration = 'manual';
    const onBack = e => setView(e.state?.screen ? e.state : HOME);
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  function open(next, how) {
    history[how](next, '');
    setView(next);
  }
  return {
    view,
    show: (screen, extra) => open({ ...extra, screen, depth: view.depth + 1 }, 'pushState'),
    // Takes the place of this screen, so Back does not return to it.
    replace: (screen, extra) => open({ ...extra, screen, depth: view.depth }, 'replaceState'),
    back: () => (view.depth ? history.back() : setView(HOME)),
    home: () => (view.depth ? history.go(-view.depth) : setView(HOME)),
  };
}
