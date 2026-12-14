import { useSyncExternalStore } from 'react';

function listen(onChange) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

// True or false, and updates the screen when the connection changes.
export const useOnline = () => useSyncExternalStore(listen, () => navigator.onLine);
