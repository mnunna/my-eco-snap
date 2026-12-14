import { templates } from './templates.js';

// What the form holds before it is saved.
export const emptyDraft = () => ({ name: '', location: '', details: {}, notes: '', photos: [], audio: [], gps: null });

// Turns a filled-in form into the record that is stored.
export function buildRecord(type, draft, id = crypto.randomUUID(), now = new Date()) {
  const details = {};
  for (const field of templates[type].details) details[field] = (draft.details[field] || '').trim();
  return {
    id, type,
    species: draft.name.trim(),
    location: draft.location.trim(),
    notes: draft.notes.trim(),
    details,
    gps: draft.gps,
    photos: draft.photos,
    audio: draft.audio,
    createdAt: now.toISOString(),
  };
}

export const formatLength = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
