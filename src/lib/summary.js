import { templates } from './templates.js';

// The numbers on the dashboard. Nothing here is stored.

// Every record belongs to one category: its template, 'none' (a quick capture) or 'other' (a template we do not know).
export const categoryOf = record => (!record.type ? 'none' : Object.hasOwn(templates, record.type) ? record.type : 'other');
export const categories = {
  ...Object.fromEntries(Object.entries(templates).map(([type, { icon, name }]) => [type, { icon, name }])),
  none: { icon: '📝', name: 'No template yet' },
  other: { icon: '🌿', name: 'Other' },
};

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
  const newestFirst = [...records].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const days = [...countBy(newestFirst, dayOf)].map(([day, count]) => ({ day: new Date(day), count }));
  return {
    total: records.length,
    names: new Set(records.map(record => sameName(record.species)).filter(Boolean)).size,
    categories: Object.entries(categories)
      .map(([id, { icon, name }]) => ({ id, icon, name, count: perCategory.get(id) || 0 }))
      .filter(({ id, count }) => count || Object.hasOwn(templates, id)), // the four templates are always shown
    days: days.slice(0, DAYS),
    earlierDays: Math.max(0, days.length - DAYS),
  };
}
