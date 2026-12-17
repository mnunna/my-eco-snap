import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { versionOf } from './extras.js';
import { makeSpreadsheets } from './spreadsheet.js';

// A backup is a ZIP file:
//   observations.json    every observation, pointing to its photos and voice notes by file name
//   photos/              ordinary picture files, so they can be opened without EcoSnap
//   voice-notes/         ordinary sound files
//   observations.csv and others           spreadsheets for the lab. Restoring does not read them.
// Raise FORMAT if the layout changes, so older versions of the app can say they cannot read it.
const FORMAT = 1;
const DATA_FILE = 'observations.json';
const MEDIA = { photos: { folder: 'photos', kind: 'image' }, audio: { folder: 'voice-notes', kind: 'audio' } };
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/svg+xml': 'svg', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3' };

// "image/png" gives "png", "audio/webm;codecs=opus" gives "webm".
function extension(type) {
  const plain = type.split(';')[0];
  return EXTENSIONS[plain] || plain.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'bin';
}
// "Tree fern!" gives "tree-fern", to make the files easy to recognize.
const fileLabel = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'observation';

export async function makeBackup(records, now = new Date()) {
  const files = {};
  const observations = [];
  for (const [index, record] of records.entries()) {
    const copy = { ...record };
    for (const [list, { folder }] of Object.entries(MEDIA)) {
      copy[list] = [];
      for (const [i, { blob, ...item }] of (record[list] || []).entries()) {
        // The record's number keeps two observations with the same name apart.
        const file = `${folder}/${index + 1}-${fileLabel(record.species)}-${i + 1}.${extension(blob.type)}`;
        files[file] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }]; // already compressed
        copy[list].push({ ...item, type: blob.type, file });
      }
    }
    observations.push(copy);
  }
  const data = { app: 'EcoSnap', format: FORMAT, savedAt: now.toISOString(), observations };
  files[DATA_FILE] = strToU8(JSON.stringify(data, null, 2));
  for (const [name, text] of Object.entries(makeSpreadsheets(observations))) files[name] = strToU8(text);
  return zipSync(files);
}

export const backupName = (now = new Date()) => {
  const part = n => String(n).padStart(2, '0');
  return `ecosnap-backup-${now.getFullYear()}-${part(now.getMonth() + 1)}-${part(now.getDate())}.zip`;
};

// --- Reading a backup. Nothing is stored here. Files can come from anyone, so every part is checked. ---

const isText = value => typeof value === 'string';
const isDate = value => isText(value) && !Number.isNaN(Date.parse(value));
const isNumber = value => typeof value === 'number' && Number.isFinite(value);
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const optional = (value, test) => value === undefined || value === null || test(value);

function check(ok, part) {
  if (!ok) throw new Error('Damaged ' + part);
}

function readMedia(items, kind, files) {
  check(optional(items, Array.isArray), kind);
  return (items || []).map(entry => {
    check(isObject(entry) && isText(entry.type) && optional(entry.duration, isNumber), kind);
    // Only real photos and sound. SVG is left out because it can contain code.
    check(entry.type.startsWith(kind + '/') && !entry.type.startsWith('image/svg'), kind);
    check(Object.hasOwn(files, entry.file), kind);
    const { file, ...item } = entry;
    return { ...item, blob: new Blob([files[file]], { type: entry.type }) };
  });
}

function readRecord(raw, files) {
  check(isObject(raw), 'record');
  check(isText(raw.id) && raw.id && isText(raw.type) && isText(raw.species), 'record');
  check(isDate(raw.createdAt) && optional(raw.updatedAt, isDate), 'date');
  check(optional(raw.location, isText) && optional(raw.notes, isText), 'text');
  check(optional(raw.details, d => isObject(d) && Object.values(d).every(isText)), 'details');
  check(optional(raw.sample, s => typeof s === 'boolean'), 'record');
  check(optional(raw.count, n => Number.isInteger(n) && n > 0), 'count');
  check(optional(raw.gps, g => isObject(g) && isNumber(g.lat) && isNumber(g.lon) && optional(g.acc, isNumber)), 'position');
  return {
    ...raw,
    photos: readMedia(raw.photos, MEDIA.photos.kind, files),
    audio: readMedia(raw.audio, MEDIA.audio.kind, files),
  };
}

export function readBackup(bytes) {
  let files, data;
  try {
    files = unzipSync(bytes);
    data = JSON.parse(strFromU8(files[DATA_FILE]));
  } catch { /* handled below */ }
  if (data?.app !== 'EcoSnap' || !Array.isArray(data.observations)) throw new Error('This is not an EcoSnap backup file.');
  if (data.format !== FORMAT) throw new Error('This backup was made by a different version of EcoSnap. Update the app and try again.');

  const records = new Map();
  let damaged = 0;
  for (const raw of data.observations) {
    try {
      const record = readRecord(raw, files);
      records.set(record.id, record);
    } catch { damaged++; }
  }
  if (damaged && !records.size) throw new Error('No observations in this file can be read.');
  return { records: [...records.values()], damaged };
}

// Sorts a backup's records by what restoring them would do to this device.
export function compareWithDevice(records, onDevice) {
  const versions = new Map(onDevice.map(record => [record.id, versionOf(record)]));
  return {
    added: records.filter(r => !versions.has(r.id)),
    same: records.filter(r => versions.get(r.id) === versionOf(r)),
    different: records.filter(r => versions.has(r.id) && versions.get(r.id) !== versionOf(r)),
  };
}
