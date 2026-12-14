import { useCallback, useEffect, useRef, useState } from 'react';
import { offlineState, saveForOffline } from '../lib/offline.js';

// Is the app saved on this device? Checked on every screen change, and again
// when the background save finishes. Lives in App so a download survives moving around.
// state: 'checking', 'no', 'saving', 'ready' or 'unavailable'.
export function useOfflineCopy(screen) {
  const [copy, setCopy] = useState({ state: 'checking', percent: 0, problem: '' });
  const saving = useRef(false);
  const latest = useRef(0);

  const check = useCallback(async () => {
    const mine = ++latest.current;
    const state = await offlineState();
    // Checks can overlap. Only the newest one counts, and none during a download.
    if (!saving.current && mine === latest.current) setCopy(c => ({ ...c, state, problem: state === 'ready' ? '' : c.problem }));
  }, []);

  useEffect(() => { check(); }, [check, screen]);
  useEffect(() => {
    const worker = navigator.serviceWorker;
    worker?.ready.then(check);
    worker?.addEventListener('controllerchange', check);
    return () => worker?.removeEventListener('controllerchange', check);
  }, [check]);

  async function save() {
    if (saving.current) return;
    saving.current = true;
    setCopy({ state: 'saving', percent: 0, problem: '' });
    let problem = '';
    try {
      await saveForOffline(percent => setCopy(c => ({ ...c, percent })));
    } catch (e) {
      problem = e.name === 'QuotaExceededError' ? 'this device is out of storage space'
        : e.name === 'TypeError' || e.name === 'TimeoutError' ? 'the internet connection stopped' : e.message;
    }
    const state = await offlineState();
    latest.current++; // ignore any check that started before the download ended
    saving.current = false;
    if (state !== 'ready' && !problem) problem = 'some files are still missing';
    setCopy({ state, percent: 0, problem: state === 'ready' ? '' : problem });
  }

  return { ...copy, save };
}
