import { expect, test } from 'vitest';
import { matches } from '../../src/lib/search.js';

const eagle = { type: 'animal', species: 'Águila arpía', location: 'Ridge', notes: 'High up', details: { Habitat: 'Canopy', Behavior: '' } };

test('finds words in the name, place, notes, answers and template', () => {
  for (const text of ['', ' ', 'aguila', 'ÁGUILA', 'ridge high', 'canopy', 'animal arpia']) expect(matches(eagle, text), text).toBe(true);
});
test('every word has to be there', () => {
  expect(matches(eagle, 'ridge river')).toBe(false);
});
test('a quick capture has almost nothing to search', () => {
  const capture = { type: '', species: '', location: '', notes: '' };
  expect(matches(capture, '')).toBe(true);
  expect(matches(capture, 'x')).toBe(false);
});
