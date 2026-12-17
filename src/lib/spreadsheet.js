import { needsDetails } from './records.js';
import { animalTypes, EARLIER, templateOf, templates, withAnimalType } from './templates.js';

// Turns observations into spreadsheets (CSV) for the lab. They go into the backup file.
// Column names are Darwin Core terms where one fits: https://dwc.tdwg.org/terms/
// In these records, each photo and voice note has the name of its `file` in the ZIP.

// EcoSnap fields that mean the same as a Darwin Core term. The others keep their own name.
const STANDARD = { Behavior: 'behavior', Habitat: 'habitat' };
// "Leaf shape" gives "leafShape".
const columnName = field => STANDARD[field]
  || field.toLowerCase().replace(/[^\p{L}\p{N}]+(.)?/gu, (_, next) => next?.toUpperCase() ?? '');

// The phone's local time, with its distance from UTC: 2026-12-14T10:00:00-05:00
export function localTime(text) {
  const date = new Date(text);
  const two = n => String(Math.trunc(Math.abs(n))).padStart(2, '0');
  const ahead = -date.getTimezoneOffset(); // minutes
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
    + `T${two(date.getHours())}:${two(date.getMinutes())}:${two(date.getSeconds())}`
    + `${ahead < 0 ? '-' : '+'}${two(ahead / 60)}:${two(ahead % 60)}`;
}

// One cell. Text that a spreadsheet would run as a formula gets an apostrophe in front.
function cell(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'number') return String(value);
  const text = /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function toCsv(rows) {
  const columns = [...new Set(rows.flatMap(Object.keys))];
  const lines = [columns, ...rows.map(row => columns.map(column => row[column]))];
  return '\uFEFF' + lines.map(line => line.map(cell).join(',') + '\r\n').join(''); // Excel needs the first mark for é and ñ
}

// What both spreadsheets have in common.
const start = record => ({
  eventDate: localTime(record.createdAt),
  decimalLatitude: record.gps?.lat,
  decimalLongitude: record.gps?.lon,
  coordinateUncertaintyInMeters: record.gps?.acc || undefined, // zero is not allowed
  geodeticDatum: record.gps ? 'EPSG:4326' : '', // what GPS uses
  verbatimLocality: record.location,
});
const end = record => ({
  occurrenceRemarks: record.notes,
  associatedMedia: [...record.photos, ...record.audio].map(item => item.file).join(' | '),
  modified: record.updatedAt && localTime(record.updatedAt),
});
// Every field of the given templates, so that the columns are always the same, then what this record has.
const fieldsOf = id => [
  ...templates[id].details,
  ...(id === 'animal' ? Object.values(animalTypes).flatMap(type => type.details || []) : []),
  ...(EARLIER[id] || []),
];
const details = (record, ids) => Object.fromEntries([
  ...ids.flatMap(fieldsOf).map(field => [columnName(field), '']),
  ...Object.entries(withAnimalType(record.type, record.details)).map(([field, value]) => [columnName(field), value]),
]);

const SPECIES = Object.keys(templates).filter(id => !templates[id].sheet);
const sighting = record => ({
  occurrenceID: record.id,
  basisOfRecord: 'HumanObservation',
  verbatimIdentification: record.species, // as typed, it may not be a scientific name
  individualCount: record.count, // empty when it was not counted
  ...start(record),
  ecosnapTemplate: templateOf(record.type)?.name || record.type,
  ...details(record, SPECIES),
  ...end(record),
  needsDetails: needsDetails(record) ? 'yes' : 'no',
});
// For the templates that are not about one species.
const other = record => ({ id: record.id, name: record.species, ...start(record), ...details(record, [record.type]), ...end(record) });

// File names and contents. A spreadsheet without rows is left out.
// With sample data in it, the first column says of every row whether it is made up.
export function makeSpreadsheets(records) {
  const mixed = records.some(record => record.sample);
  const label = row => record => ({ ...(mixed && { sampleData: record.sample ? 'yes' : 'no' }), ...row(record) });
  const inSheet = name => records.filter(record => templateOf(record.type)?.sheet === name);
  const sheets = { 'observations.csv': inSheet(undefined).map(label(sighting)) };
  for (const { sheet } of Object.values(templates)) if (sheet) sheets[sheet] = inSheet(sheet).map(label(other));
  return Object.fromEntries(Object.entries(sheets).filter(([, rows]) => rows.length).map(([name, rows]) => [name, toCsv(rows)]));
}
