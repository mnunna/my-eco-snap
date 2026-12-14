import { changeRecord, saveRecord } from './db.js';
import { addClipToDraft, draftKey, track } from './extras.js';
import { findPosition, gpsText } from './gps.js';
import { readPhotos } from './photos.js';
import { buildQuickRecord } from './records.js';

// Quick Capture: save the photo first, then add to it.
// Screens listen for this event, because a position can arrive after the user has moved on.
export const RECORDS_CHANGED = 'ecosnap-records-changed';
export const tellScreens = () => window.dispatchEvent(new Event(RECORDS_CHANGED));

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

// Field Mode: a voice note without a photo. It stops when the clip ends, so the start is worked out from its length.
export const quickVoiceNote = clip => track((async () => {
  const startedAt = new Date(new Date(clip.recordedAt) - clip.duration * 1000);
  const record = { ...buildQuickRecord([], startedAt), audio: [clip] };
  await saveRecord(record);
  navigator.storage?.persist?.().catch(() => {});
  addPosition(record.id); // not waited for
  tellScreens();
  return record.id;
})());

// Field Mode: a position without a photo. Nothing is stored until it is found, so there are no empty observations.
// Kept here and not on the screen, because the search goes on when the user opens another screen.
const NO_LOCATION = { state: 'idle', text: '' };
let location = NO_LOCATION;
export const locationCapture = () => location;
function setLocation(state, text) {
  location = { state, text };
  tellScreens();
}
export const forgetLocationResult = () => { if (location.state !== 'finding') location = NO_LOCATION; };

export async function quickLocation() {
  if (location.state === 'finding') return;
  const tappedAt = new Date();
  setLocation('finding', 'You can carry on.');
  try {
    const gps = await findPosition();
    await saveRecord({ ...buildQuickRecord([], tappedAt), gps });
    navigator.storage?.persist?.().catch(() => {});
    setLocation('saved', '✓ Saved: ' + gpsText(gps));
  } catch (e) {
    setLocation('failed', 'Not saved. ' + (e.name === 'QuotaExceededError' ? 'Device storage is full.' : e.message));
  }
}

// Changes only the given part of the stored record. `change` returns null to leave it alone.
// The new updated time tells the backup status that an earlier backup is out of date.
// `addedAt` is the same time, so the notebook does not call the observation edited.
async function addTo(id, change) {
  await track(changeRecord(id, stored => {
    const extra = stored && change(stored);
    const now = new Date().toISOString();
    return extra && { ...stored, ...extra, updatedAt: now, addedAt: now };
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
