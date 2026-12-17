import { questionsFor, storedDetails, storedType, withAnimalType } from './templates.js';

// What the form holds before it is saved.
export const emptyDraft = type => ({ name: '', location: '', details: withAnimalType(type), count: null, notes: '', photos: [], audio: [], gps: null });

// What was typed as a count: a whole number from 1, or null when it was not counted.
export const readCount = text => Number(String(text).replace(/\D/g, '').slice(0, 6)) || null;

// Turns a filled-in form into the record that is stored. Answers to questions that its type does not ask are left out.
export function buildRecord(template, draft, id = crypto.randomUUID(), now = new Date()) {
  const answers = withAnimalType(template, draft.details);
  const type = storedType(template, answers);
  const details = storedDetails(type, Object.fromEntries(questionsFor(type).map(field => [field, (answers[field] || '').trim()])));
  return {
    id, type,
    species: draft.name.trim(),
    location: draft.location.trim(),
    notes: draft.notes.trim(),
    details,
    count: draft.count || undefined, // left out when it was not counted, as in older records
    gps: draft.gps,
    photos: draft.photos,
    audio: draft.audio,
    createdAt: now.toISOString(),
  };
}

// A Quick Capture: the photo comes first, the template and name later.
export const buildQuickRecord = (photos, now = new Date(), id = crypto.randomUUID()) => ({
  id, type: '', species: '', location: '', notes: '', details: {}, gps: null, photos, audio: [], createdAt: now.toISOString(),
});
export const needsDetails = record => !record.type || !record.species;

// Opens a saved record in the form.
export const recordToDraft = record => ({
  name: record.species, location: record.location || '', details: withAnimalType(record.type, record.details), count: record.count || null, notes: record.notes || '',
  photos: record.photos || [], audio: record.audio || [], gps: record.gps || null,
});

// The answers a saved record already has to questions that the given type does not ask. The form shows them too.
export const keptFields = (record, type) => Object.keys(record?.details || {})
  .filter(field => record.details[field] && !questionsFor(type).includes(field));

// Saves changes to the same record: same ID and creation time, new updated time.
// An answer it already had is only removed when the user clears it.
export function updateRecord(record, draft, now = new Date()) {
  const changed = buildRecord(record.type, draft, record.id, now);
  const kept = keptFields(record, changed.type).map(field => [field, (draft.details[field] ?? record.details[field]).trim()]);
  return {
    ...record, ...changed,
    details: { ...changed.details, ...Object.fromEntries(kept) },
    createdAt: record.createdAt, updatedAt: now.toISOString(),
  };
}

const TEXT = ['name', 'location', 'notes'];
const sameItems = (a, b) => a.length === b.length && a.every((item, i) => item === b[i]);
const filledIn = details => JSON.stringify(Object.entries(details).filter(([, value]) => value).sort());

// True when nothing has been entered or changed, so there is no need for a draft.
export const isUnchanged = (draft, start) =>
  TEXT.every(field => draft[field] === start[field]) && filledIn(draft.details) === filledIn(start.details)
  && draft.count === start.count && draft.gps === start.gps && sameItems(draft.photos, start.photos) && sameItems(draft.audio, start.audio);

export const formatLength = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
