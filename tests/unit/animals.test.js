import { expect, test } from 'vitest';
import { completeness } from '../../src/lib/completeness.js';
import { buildRecord, emptyDraft, isUnchanged, keptFields, recordToDraft, updateRecord } from '../../src/lib/records.js';
import { matches } from '../../src/lib/search.js';
import { belongsTo, summarize } from '../../src/lib/summary.js';
import { animalTypeOf, hasCount, iconOf, questionsFor, storedType } from '../../src/lib/templates.js';

const draft = details => ({ ...emptyDraft('animal'), name: 'Find', details });
// As V1 and earlier versions of V2 stored them.
const oldReptile = { id: 'r', type: 'reptile', species: 'Anole', location: 'Wall', notes: 'Small', photos: ['p'], audio: [], gps: null,
  details: { 'Skin pattern': 'Brown', Habitat: 'Wall', Movement: 'Climbing' }, createdAt: '2026-12-12T10:00:00.000Z' };
const oldFrog = { ...oldReptile, id: 'f', type: 'animal', details: { 'Animal type': 'Amphibian', Behavior: 'Calling', Habitat: 'Pond' } };

test('the questions follow the type of animal', () => {
  const asked = type => questionsFor(storedType('animal', { 'Animal type': type }));
  for (const type of ['Bird', 'Mammal', 'Insect', 'Fish', 'Spider', '']) expect(asked(type)).toEqual(['Animal type', 'Behavior', 'Habitat']);
  expect(asked('Reptile')).toEqual(['Animal type', 'Behavior', 'Habitat', 'Skin pattern']);
  expect(asked(' amphibian ')).toEqual(['Animal type', 'Behavior', 'Habitat', 'Life stage', 'Seen or heard']);
});

test('a new reptile is stored as before, without the answers of another type', () => {
  const record = buildRecord('animal', draft({ 'Animal type': 'Reptile', 'Skin pattern': ' Green ', 'Life stage': 'Adult' }));
  expect(record).toMatchObject({ type: 'reptile', details: { Behavior: '', Habitat: '', 'Skin pattern': 'Green' } });
  expect(Object.keys(record.details)).toHaveLength(3);
  expect(recordToDraft(record).details['Animal type']).toBe('Reptile');
  expect(buildRecord('animal', draft({ 'Animal type': 'Spider' }))).toMatchObject({ type: 'animal', details: { 'Animal type': 'Spider' } });
});

test('editing an old reptile keeps every answer until the user clears it', () => {
  const start = recordToDraft(oldReptile);
  expect(isUnchanged(start, recordToDraft(oldReptile))).toBe(true);
  expect(keptFields(oldReptile, 'reptile')).toEqual(['Movement']);
  expect(updateRecord(oldReptile, start)).toMatchObject({ type: 'reptile', details: { ...oldReptile.details, Behavior: '' } });
  const cleared = updateRecord(oldReptile, { ...start, details: { ...start.details, Movement: '' } });
  expect(cleared.details.Movement).toBe('');
});

test('correcting the type of a saved animal', () => {
  const start = recordToDraft(oldReptile);
  const frog = updateRecord(oldReptile, { ...start, details: { ...start.details, 'Animal type': 'Amphibian', 'Life stage': 'Adult' } });
  expect(frog).toMatchObject({ type: 'amphibian', details: { 'Skin pattern': 'Brown', Movement: 'Climbing', 'Life stage': 'Adult' } });
  expect(frog.details).not.toHaveProperty('Animal type');
  expect(keptFields(frog, 'amphibian').sort()).toEqual(['Movement', 'Skin pattern']);
  const bird = updateRecord(frog, { ...recordToDraft(frog), details: { ...recordToDraft(frog).details, 'Animal type': 'Bird' } });
  expect(bird).toMatchObject({ type: 'animal', details: { 'Animal type': 'Bird' } });
  const none = updateRecord(oldReptile, { ...start, details: { ...start.details, 'Animal type': '' } });
  expect(none.type).toBe('animal');
});

test('no earlier score drops', () => {
  const score = record => completeness(record.type, recordToDraft(record)).percent;
  expect(score(oldReptile)).toBe(100);
  expect(score(oldFrog)).toBe(100);
  expect(score({ ...oldReptile, type: 'amphibian', details: { 'Life stage': 'Adult', Habitat: 'Pond', 'Seen or heard': 'Seen' } })).toBe(100);
});

test('a missing item leads to its own question', () => {
  const fields = Object.fromEntries(completeness('amphibian', emptyDraft('amphibian')).missing.map(({ label, field }) => [label, field]));
  expect(fields).toMatchObject({ Habitat: 'detail2', 'Life stage': 'detail3', 'Seen or heard': 'detail4' });
});

test('an old Animal record that says Amphibian is one, without being changed', () => {
  expect(animalTypeOf(oldFrog)).toBe('amphibian');
  expect(iconOf(oldFrog)).toBe('🐸');
  expect(belongsTo(oldFrog, 'amphibian') && belongsTo(oldFrog, 'animal')).toBe(true);
});

test('animals are counted together and per type', () => {
  const animal = type => ({ ...oldFrog, details: { 'Animal type': type } });
  const { categories, animals } = summarize([animal('Bird'), animal('Bird'), oldReptile, animal(''), { ...oldFrog, type: 'plant', details: {} }]);
  expect(categories.find(({ id }) => id === 'animal').count).toBe(4);
  expect(animals.map(({ name, count }) => [name, count])).toEqual([['Bird', 2], ['Reptile', 1], ['Other animals', 1]]);
});

test('a reptile is found as an animal and as a reptile', () => {
  for (const text of ['animal', 'reptile', 'animal anole']) expect(matches(oldReptile, text), text).toBe(true);
  expect(matches(oldReptile, 'amphibian')).toBe(false);
});

test('Forest Disturbance has no count and is not an animal', () => {
  expect(hasCount('disturbance')).toBe(false);
  expect(['plant', 'animal', 'reptile', 'amphibian', 'fungi'].every(hasCount)).toBe(true);
  expect(belongsTo({ type: 'disturbance' }, 'animal')).toBe(false);
});
