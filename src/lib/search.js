import { templates } from './templates.js';

const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); // "Águila" is found with "aguila"

// True when every typed word is somewhere in the observation.
export function matches(record, search) {
  const text = plain([
    record.species, record.location, record.notes, templates[record.type]?.name, ...Object.values(record.details || {}),
  ].filter(Boolean).join('\n'));
  return plain(search).split(/\s+/).every(word => text.includes(word));
}
