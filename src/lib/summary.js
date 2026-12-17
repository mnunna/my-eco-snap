import { animalTypeOf, animalTypes, templateId, templates } from './templates.js';

// The numbers on the dashboard. Nothing here is stored.

// Every record belongs to one category: its template, 'none' (a quick capture) or 'other' (a template we do not know).
export const categoryOf = record => (!record.type ? 'none' : Object.hasOwn(templates, templateId(record.type)) ? templateId(record.type) : 'other');
export const categories = {
  ...Object.fromEntries(Object.entries(templates).map(([type, { icon, name }]) => [type, { icon, name }])),
  none: { icon: '📝', name: 'No template yet' },
  other: { icon: '🌿', name: 'Other' },
};
// Animals are also grouped by type.
export const animalGroups = { ...animalTypes, otherAnimal: { icon: '🐾', name: 'Other animals' } };
const animalGroupOf = record => (categoryOf(record) === 'animal' ? animalTypeOf(record) || 'otherAnimal' : null);
// `id` is a category or a group of animals.
export const belongsTo = (record, id) => categoryOf(record) === id || animalGroupOf(record) === id;

const DAYS = 7;
const dayOf = record => new Date(record.createdAt).toDateString(); // the phone's own date
const sameName = name => name.trim().replace(/\s+/g, ' ').toLowerCase();

// How many there are of each, such as Map { 'plant' => 3, 'animal' => 1 }. Keeps the order in which they were met.
function countBy(records, groupOf) {
  const counts = new Map();
  for (const record of records) counts.set(groupOf(record), (counts.get(groupOf(record)) || 0) + 1);
  return counts;
}

export function summarize(records) {
  const perCategory = countBy(records, categoryOf);
  const perAnimal = countBy(records, animalGroupOf);
  const newestFirst = [...records].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const days = [...countBy(newestFirst, dayOf)].map(([day, count]) => ({ day: new Date(day), count }));
  return {
    total: records.length,
    names: new Set(records.map(record => sameName(record.species)).filter(Boolean)).size,
    categories: Object.entries(categories)
      .map(([id, { icon, name }]) => ({ id, icon, name, count: perCategory.get(id) || 0 }))
      .filter(({ id, count }) => count || Object.hasOwn(templates, id)), // every template is always shown
    animals: Object.entries(animalGroups)
      .map(([id, { icon, name }]) => ({ id, icon, name, count: perAnimal.get(id) || 0 })).filter(({ count }) => count),
    days: days.slice(0, DAYS),
    earlierDays: Math.max(0, days.length - DAYS),
  };
}
