import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteDraft, draftKey, loadDraft, saveDraft } from '../lib/extras.js';
import { isUnchanged } from '../lib/records.js';
import { withAnimalType } from '../lib/templates.js';

const WAIT = 400; // milliseconds after the last change

// Holds what is in the form and keeps a copy on the device while the user works.
// `start` is the form before any changes: empty, or the saved record being edited.
export function useDraft(type, recordId, start) {
  const key = draftKey(type, recordId);
  const [draft, setDraft] = useState(null); // null until loaded
  const [continued, setContinued] = useState(false);
  const [problem, setProblem] = useState(false);
  // The newest values, also usable after the form has closed.
  const now = useRef({ draft: null, start, media: null, timer: null, changed: false, left: false, done: false });

  const write = useCallback(() => {
    const box = now.current;
    clearTimeout(box.timer);
    if (!box.changed || box.done) return;
    box.changed = false;
    const { photos, audio, ...text } = box.draft;
    if (isUnchanged(box.draft, box.start)) {
      box.media = null;
      deleteDraft(key).catch(() => {});
      return;
    }
    const newMedia = box.media?.photos !== photos || box.media?.audio !== audio;
    const before = box.media;
    box.media = { photos, audio };
    saveDraft({ ...text, key, type, recordId, savedAt: new Date().toISOString() }, newMedia && { photos, audio })
      .then(() => setProblem(false))
      .catch(() => {
        if (newMedia) box.media = before;
        box.changed = true; // try again with the next change
        setProblem(true);
      });
  }, [key, type, recordId]);

  const update = useCallback(change => {
    const box = now.current;
    if (box.done || !box.draft) return;
    box.draft = { ...box.draft, ...(typeof change === 'function' ? change(box.draft) : change) };
    box.changed = true;
    setDraft(box.draft);
    clearTimeout(box.timer);
    if (box.left) write();
    else box.timer = setTimeout(write, WAIT);
  }, [write]);

  useEffect(() => {
    const box = now.current;
    box.left = false;
    let current = true;
    loadDraft(key).catch(() => null).then(stored => {
      if (!current) return;
      if (stored) {
        const { name, location, details, count = null, notes, gps, gpsRemoved, photos, audio } = stored;
        // A position can be added to the saved record after this draft was written.
        box.draft = { name, location, details: withAnimalType(stored.type, details), count, notes, gps: gps || (gpsRemoved ? null : box.start.gps), gpsRemoved, photos, audio };
        box.media = { photos, audio };
      } else {
        box.draft = box.start;
      }
      setContinued(Boolean(stored));
      setDraft(box.draft);
    });
    const onHide = () => { if (document.visibilityState === 'hidden') write(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', write);
    return () => {
      current = false;
      box.left = true;
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', write);
      write();
    };
  }, [key, write]);

  return {
    draft, continued, problem, update,
    latest: () => now.current.draft,
    // Call around saving the observation: no more draft writes, then remove the draft.
    pause: () => { clearTimeout(now.current.timer); now.current.done = true; },
    resume: () => { now.current.done = false; now.current.changed = true; write(); },
    remove: () => deleteDraft(key).catch(() => {}),
    async startOver() {
      const box = now.current;
      clearTimeout(box.timer);
      box.changed = false;
      box.draft = box.start;
      box.media = null;
      setDraft(box.start);
      setContinued(false);
      await deleteDraft(key).catch(() => {});
    },
  };
}
