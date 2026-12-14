import { useEffect, useRef } from 'react';
import { RECORDS_CHANGED } from '../lib/quick.js';

// Runs `load` now, and again when a photo, position or voice note is added in the background.
export function useRecordsChanged(load) {
  const latest = useRef(load);
  useEffect(() => { latest.current = load; });
  useEffect(() => {
    const run = () => latest.current();
    run();
    window.addEventListener(RECORDS_CHANGED, run);
    return () => window.removeEventListener(RECORDS_CHANGED, run);
  }, []);
}
