import { strFromU8, unzipSync } from 'fflate';
import { expect, test } from 'vitest';
import { makeBackup, readBackup } from '../../src/lib/backup.js';
import { localTime, makeSpreadsheets } from '../../src/lib/spreadsheet.js';

const record = changes => ({
  id: 'a', type: 'plant', species: 'Fern', location: '', notes: '', details: {}, gps: null,
  photos: [], audio: [], createdAt: '2026-12-12T10:00:00.000Z', ...changes,
});
// Reads a spreadsheet the way a spreadsheet program does.
function read(csv) {
  expect(csv[0]).toBe('\uFEFF');
  const rows = [[]];
  for (const [, quoted, plain, stop] of csv.slice(1).matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n)/g)) {
    rows.at(-1).push(quoted?.replaceAll('""', '"') ?? plain);
    if (stop !== ',') rows.push([]);
  }
  const [columns, ...data] = rows.slice(0, -1);
  return data.map(cells => {
    expect(cells).toHaveLength(columns.length);
    return Object.fromEntries(columns.map((column, i) => [column, cells[i]]));
  });
}
const sightings = (...records) => read(makeSpreadsheets(records)['observations.csv']);

test('uses standard columns, and its own for the rest', () => {
  const [row] = sightings(record({
    type: 'animal', species: 'Morpho', location: 'River', notes: 'Blue', details: { 'Animal type': 'Insect', Behavior: 'Flying', Habitat: 'Canopy' },
    gps: { lat: -3.1, lon: -60.02, acc: 9 }, updatedAt: '2026-12-13T10:00:00.000Z',
  }));
  expect(row).toMatchObject({
    occurrenceID: 'a', basisOfRecord: 'HumanObservation', verbatimIdentification: 'Morpho', verbatimLocality: 'River',
    decimalLatitude: '-3.1', decimalLongitude: '-60.02', coordinateUncertaintyInMeters: '9', geodeticDatum: 'EPSG:4326',
    ecosnapTemplate: 'Animal', animalType: 'Insect', behavior: 'Flying', habitat: 'Canopy', occurrenceRemarks: 'Blue', needsDetails: 'no',
  });
  expect(new Date(row.eventDate)).toEqual(new Date('2026-12-12T10:00:00Z'));
  expect(new Date(row.modified)).toEqual(new Date('2026-12-13T10:00:00Z'));
});

test('a count has the standard column, and is empty when nobody counted', () => {
  const [counted, not] = sightings(record({ count: 12 }), record({ id: 'b' }));
  expect(counted.individualCount).toBe('12');
  expect(not.individualCount).toBe('');
  const carbon = read(makeSpreadsheets([record({ type: 'carbon' })])['carbon-cycle.csv'])[0];
  expect(carbon).not.toHaveProperty('individualCount');
});

test('Fungi and Amphibian are rows in the observations spreadsheet', () => {
  const [fungus, frog] = sightings(
    record({ type: 'fungi', details: { 'Growing on': 'Dead wood', 'Nearby tree': 'Kapok', 'Specimen kept': 'Yes' } }),
    record({ id: 'b', type: 'amphibian', details: { 'Life stage': 'Adult', Habitat: 'Pond edge', 'Seen or heard': 'Heard' } }),
  );
  expect(fungus).toMatchObject({ ecosnapTemplate: 'Fungi', growingOn: 'Dead wood', nearbyTree: 'Kapok', specimenKept: 'Yes', lifeStage: '' });
  expect(frog).toMatchObject({ ecosnapTemplate: 'Animal', animalType: 'Amphibian', lifeStage: 'Adult', habitat: 'Pond edge', seenOrHeard: 'Heard' });
});

test('times show the local hour and stay exact', () => {
  for (const time of ['2026-12-14T15:04:05.000Z', '2026-07-01T00:30:00.000Z']) {
    const text = localTime(time);
    expect(text).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/);
    expect(new Date(text)).toEqual(new Date(time));
    expect(Number(text.slice(11, 13))).toBe(new Date(time).getHours());
  }
});

test('commas, quotes, lines and accents stay in one cell', () => {
  const notes = 'Says "hi", then\nflies — señal é';
  expect(sightings(record({ notes }), record({ id: 'b' }))[0].occurrenceRemarks).toBe(notes);
});

test('text is never run as a formula, but coordinates stay numbers', () => {
  for (const notes of ['=1+1', '+1', '-1', '@x', ' =1', '\t=1']) expect(sightings(record({ notes }))[0].occurrenceRemarks).toBe("'" + notes);
  expect(sightings(record({ gps: { lat: -3, lon: 0 } }))[0]).toMatchObject({ decimalLatitude: '-3', decimalLongitude: '0', coordinateUncertaintyInMeters: '' });
});

test('a quick capture has a row, and columns do not depend on what was saved', () => {
  const [quick] = sightings(record({ type: '', species: '' }));
  expect(quick).toMatchObject({ verbatimIdentification: '', ecosnapTemplate: '', decimalLatitude: '', needsDetails: 'yes' });
  expect(Object.keys(quick)).toEqual(Object.keys(sightings(record({ type: 'reptile', details: { Movement: 'Slow' } }))[0]));
});

test('fields we do not know are kept', () => {
  const [known, unknown] = sightings(record(), record({ type: 'insect', details: { 'Wing color': 'Red' } }));
  expect(unknown).toMatchObject({ ecosnapTemplate: 'insect', wingColor: 'Red' });
  expect(known.wingColor).toBe('');
});

test('Carbon Cycle has its own spreadsheet, and empty ones are left out', () => {
  const carbon = record({ type: 'carbon', species: 'Log', details: { 'Carbon source': 'Wood' } });
  expect(Object.keys(makeSpreadsheets([record()]))).toEqual(['observations.csv']);
  const sheets = makeSpreadsheets([carbon]);
  expect(Object.keys(sheets)).toEqual(['carbon-cycle.csv']);
  expect(read(sheets['carbon-cycle.csv'])[0]).toMatchObject({ name: 'Log', carbonSource: 'Wood', environmentalImpact: '' });
  expect(makeSpreadsheets([])).toEqual({});
});

test('a reptile from V1 keeps its Movement column', () => {
  expect(sightings(record({ type: 'reptile', details: { 'Skin pattern': '', Habitat: '', Movement: 'Climbing' } }))[0])
    .toMatchObject({ ecosnapTemplate: 'Animal', animalType: 'Reptile', movement: 'Climbing' });
});

test('Forest Disturbance is only in its own spreadsheet', () => {
  const sheets = makeSpreadsheets([record(), record({ id: 'b', type: 'disturbance', species: 'Clearing', details: { 'Disturbance type': 'Burned' } })]);
  expect(Object.keys(sheets)).toEqual(['observations.csv', 'forest-disturbance.csv']);
  expect(sheets['observations.csv']).not.toContain('Clearing');
  expect(read(sheets['forest-disturbance.csv'])).toMatchObject([{ id: 'b', name: 'Clearing', disturbanceType: 'Burned', areaAffected: '', stage: '' }]);
});

test('in a backup, the rows name files that are there, and restoring still works', async () => {
  const photo = { blob: new Blob(['p'], { type: 'image/jpeg' }), type: 'image/jpeg', takenAt: 'x' };
  const sound = { blob: new Blob(['s'], { type: 'audio/mp4' }), type: 'audio/mp4', duration: 3 };
  const { photos, audio, ...v1 } = record({ id: 'b', species: 'Old' }); // a record without media lists
  const bytes = await makeBackup([record({ photos: [photo, photo], audio: [sound] }), v1]);
  const files = unzipSync(bytes);
  const rows = read(new TextDecoder('utf-8', { ignoreBOM: true }).decode(files['observations.csv']));
  expect(strFromU8(files['observations.json'])).not.toContain('eventDate');
  const named = rows[0].associatedMedia.split(' | ');
  expect(named).toHaveLength(3);
  for (const file of named) expect(Object.keys(files)).toContain(file);
  expect(rows[1].associatedMedia).toBe('');
  expect(readBackup(bytes)).toMatchObject({ damaged: 0, records: [{ id: 'a' }, { id: 'b' }] });
});
