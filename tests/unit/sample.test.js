import 'fake-indexeddb/auto';
import { strFromU8, unzipSync } from 'fflate';
import { expect, test } from 'vitest';
import { makeBackup, readBackup } from '../../src/lib/backup.js';
import { recordToDraft, updateRecord } from '../../src/lib/records.js';
import { isSample, sampleRecords } from '../../src/lib/sample.js';
import { summarize } from '../../src/lib/summary.js';
import { animalTypes, questionsFor } from '../../src/lib/templates.js';

const now = new Date(2026, 11, 14, 12);
const blob = type => new Blob(['x'], { type });
const samples = sampleRecords({ 'tree-frog.jpg': blob('image/jpeg'), 'glowing-fungi.jpg': blob('image/jpeg'), 'field-note.m4a': blob('audio/mp4') }, now);
const real = { ...samples[0], id: 'real', sample: undefined, species: 'Real fern' };

test('sample data covers every template and type of animal, quick captures, photos, a voice note and more than seven days', () => {
  const { animals, categories, earlierDays } = summarize(samples);
  expect(categories.filter(({ count }) => !count)).toEqual([]);
  expect(animals.map(({ id }) => id)).toEqual(Object.keys(animalTypes));
  expect(categories.map(({ id }) => id)).toContain('none');
  expect(earlierDays).toBeGreaterThan(0);
  expect(samples.some(record => record.photos.length) && samples.some(record => record.audio.length)).toBe(true);
});

test('every sample is marked, has its own ID, is not in the future and uses real fields', () => {
  expect(samples.every(isSample)).toBe(true);
  expect(new Set(samples.map(record => record.id)).size).toBe(samples.length);
  for (const { type, species, details, createdAt } of samples) {
    expect(species === '' || species.startsWith('Sample: ')).toBe(true);
    expect(new Date(createdAt) <= now).toBe(true);
    if (type) for (const field of Object.keys(details)) expect(questionsFor(type)).toContain(field);
  }
});

test('samples are labeled in the backup and in every spreadsheet, even after editing', async () => {
  const edited = updateRecord(samples[0], { ...recordToDraft(samples[0]), name: 'Changed' });
  const bytes = await makeBackup([real, edited, ...samples.slice(1)]);
  expect(readBackup(bytes).records.filter(isSample)).toHaveLength(samples.length); // and still after restoring
  const files = unzipSync(bytes);
  const rows = name => strFromU8(files[name]).trim().split('\r\n');
  const [columns, first, second, ...rest] = rows('observations.csv');
  expect(columns).toMatch(/^\uFEFF?sampleData,occurrenceID,/);
  expect(first).toMatch(/^no,real,/);
  expect(second).toMatch(/^yes,sample-1,.*Changed/);
  for (const row of [...rest, ...rows('carbon-cycle.csv').slice(1)]) expect(row).toMatch(/^yes,/);
});

test('without samples the spreadsheet has no extra column', async () => {
  const files = unzipSync(await makeBackup([real]));
  expect(strFromU8(files['observations.csv'])).not.toContain('sampleData');
});
