import { expect, test } from 'vitest';
import { completeness } from '../../src/lib/completeness.js';
import { buildQuickRecord, emptyDraft, recordToDraft } from '../../src/lib/records.js';
import { locationLabel } from '../../src/lib/templates.js';

const score = (type, changes) => completeness(type, { ...emptyDraft(), ...changes });
const labels = result => result.missing.map(item => item.label);
const gps = { lat: 0, lon: 0 };

test('an empty form misses everything, and spaces do not count', () => {
  expect(score('plant').percent).toBe(0);
  expect(labels(score('plant', { name: '  ', details: { 'Leaf shape': ' ' } })))
    .toEqual(['Name', 'Photo', 'Location / habitat', 'Leaf shape', 'Leaf color', 'Plant height', 'Field notes']);
});

test('a full observation is 100%', () => {
  const details = { 'Animal type': 'Frog', Behavior: 'Calling', Habitat: 'Pond' };
  expect(score('animal', { name: 'Frog', photos: ['p'], gps, details, notes: 'Loud' })).toEqual({ percent: 100, missing: [] });
});

test('GPS or typed text is a location, and a voice note is a field note', () => {
  expect(labels(score('plant', { gps }))).not.toContain('Location / habitat');
  expect(labels(score('plant', { location: 'Stream' }))).not.toContain('Location / habitat');
  expect(labels(score('plant', { audio: ['a'] }))).not.toContain('Field notes');
  expect(score('plant', { name: 'Fern', photos: ['p'], gps }).percent).toBe(43);
});

test('choosing a template for a Quick Capture does not change the score', () => {
  const draft = recordToDraft(buildQuickRecord(['p']));
  expect(completeness('', draft).percent).toBe(14);
  expect(completeness('reptile', draft).percent).toBe(14);
  expect(labels(completeness('', draft))).toContain('Template');
});

test('scores a record with parts left out', () => {
  expect(completeness('plant', recordToDraft({ id: 'a', type: 'plant', species: 'Fern' })).percent).toBe(14);
});

test('habitat is asked once', () => {
  expect(['plant', 'animal', 'reptile', 'carbon'].map(locationLabel))
    .toEqual(['Location / habitat', 'Location', 'Location', 'Location / habitat']);
});
