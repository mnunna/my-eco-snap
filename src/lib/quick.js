import { changeRecord, saveRecord } from './db.js';
import { addClipToDraft, draftKey, track } from './extras.js';
import { findPosition } from './gps.js';
import { readPhotos } from './photos.js';
import { buildQuickRecord } from './records.js';

// Quick Capture: save the photo first, then add to it.
// Screens listen for this event, because a position can arrive after the user has moved on.
export const RECORDS_CHANGED = 'ecosnap-records-changed';
const tellScreens = () => window.dispatchEvent(new Event(RECORDS_CHANGED));

export async function quickCapture(files) {
  const takenAt = new Date(); // before shrinking, which can take a moment
  const photos = await readPhotos(files);
  if (!photos.length) throw new Error('that file is not a photo.');
  const record = buildQuickRecord(photos, takenAt);
  await saveRecord(record);
  navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear our data
  addPosition(record.id); // not waited for
  tellScreens();
  return record.id;
}

// Changes only the given part of the stored record. `change` returns null to leave it alone.
// The new updated time tells the backup status that an earlier backup is out of date.
async function addTo(id, change) {
  await track(changeRecord(id, stored => {
    const extra = stored && change(stored);
    return extra && { ...stored, ...extra, updatedAt: new Date().toISOString() };
  }));
  tellScreens();
}

export const addVoiceNote = (id, clip) => track((async () => {
  await addTo(id, stored => ({ audio: [...(stored.audio || []), clip] }));
  await addClipToDraft(draftKey('', id), clip);
})());

// What happened with each search: 'finding', or why there is no position.
const searches = new Map();
export const positionSearch = id => searches.get(id);

export async function addPosition(id) {
  if (searches.get(id) === 'finding') return;
  searches.set(id, 'finding');
  tellScreens();
  try {
    const gps = await findPosition();
    await addTo(id, stored => (stored.gps ? null : { gps })); // one set by hand is kept
    searches.delete(id);
  } catch (e) {
    searches.set(id, e.message);
  }
  tellScreens();
}
