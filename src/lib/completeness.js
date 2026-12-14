import { locationLabel, templates } from './templates.js';

// What an observation should have. Change the list here; nothing about it is stored.
// `field` is the ID of the place on the form where it can be added.
// Takes the same shape as the form: see emptyDraft and recordToDraft.
export function completeness(type, draft) {
  const filled = text => Boolean(text?.trim());
  const template = templates[type];
  const items = [
    { label: 'Name', field: 'name', done: filled(draft.name) },
    { label: 'Photo', field: 'addPhoto', done: draft.photos.length > 0 },
    { label: locationLabel(type), field: 'loc', done: Boolean(draft.gps) || filled(draft.location) },
    ...(template
      ? template.details.map((label, i) => ({ label, field: 'detail' + i, done: filled(draft.details[label]) }))
      // Counts as the three fields every template adds, so choosing one does not lower the score.
      : [{ label: 'Template', field: null, done: false, counts: 3 }]),
    { label: 'Field notes', field: 'notes', done: filled(draft.notes) || draft.audio.length > 0 },
  ];
  const total = list => list.reduce((sum, item) => sum + (item.counts || 1), 0);
  return {
    percent: Math.round(100 * total(items.filter(item => item.done)) / total(items)),
    missing: items.filter(item => !item.done),
  };
}
