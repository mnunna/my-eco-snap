import { useEffect, useRef, useState } from 'react';
import { quickCapture } from '../lib/quick.js';

// Opens the camera, saves the photo, then calls onSaved with the new record's ID.
export default function QuickCaptureButton({ className, label, disabled, onSaved, children }) {
  const [saving, setSaving] = useState(false);
  const camera = useRef(null);
  const here = useRef(false);
  useEffect(() => {
    here.current = true;
    return () => { here.current = false; };
  }, []);

  async function take(e) {
    const files = [...e.target.files];
    e.target.value = ''; // lets the same photo be chosen again
    if (!files.length) return;
    setSaving(true);
    try {
      const id = await quickCapture(files);
      if (here.current) onSaved(id); // do not pull the user back if they moved on
    } catch (e) {
      alert('The photo was not saved: ' + (e.name === 'QuotaExceededError' ? 'device storage is full.' : e.message));
    }
    if (here.current) setSaving(false);
  }

  return (
    <>
      <button type="button" className={className} aria-label={label} disabled={disabled || saving} onClick={() => camera.current.click()}>
        {children(saving)}
      </button>
      <input ref={camera} className="quick-input" type="file" accept="image/*" capture="environment" hidden onChange={take} />
    </>
  );
}
