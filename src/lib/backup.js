import { versionOf } from './extras.js';

// Reads a backup file made by this app or by V1. Nothing is stored here.
// Files can come from anyone, so every part is checked first.

const isText = value => typeof value === 'string';
const isDate = value => isText(value) && !Number.isNaN(Date.parse(value));
const isNumber = value => typeof value === 'number' && Number.isFinite(value);
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const optional = (value, check) => value === undefined || value === null || check(value);

function check(ok, part) {
  if (!ok) throw new Error('Damaged ' + part);
}

// "data:image/jpeg;base64,AAAA" back into a photo or voice note.
function readMedia(text, kind) {
  check(isText(text) && text.startsWith('data:'), kind);
  const comma = text.indexOf(',');
  const header = text.slice(5, comma);
  check(comma > 0 && header.endsWith(';base64'), kind);
  const type = header.slice(0, -';base64'.length);
  // Only real photos and sound. SVG is left out because it can contain code.
  check(type.startsWith(kind + '/') && !type.startsWith('image/svg'), kind);
  const bytes = Uint8Array.from(atob(text.slice(comma + 1)), char => char.charCodeAt(0));
  return new Blob([bytes], { type });
}

function readRecord(raw) {
  check(isObject(raw), 'record');
  check(isText(raw.id) && raw.id && isText(raw.type) && isText(raw.species), 'record');
  check(isDate(raw.createdAt) && optional(raw.updatedAt, isDate), 'date');
  check(optional(raw.location, isText) && optional(raw.notes, isText), 'text');
  check(optional(raw.details, d => isObject(d) && Object.values(d).every(isText)), 'details');
  check(optional(raw.gps, g => isObject(g) && isNumber(g.lat) && isNumber(g.lon) && optional(g.acc, isNumber)), 'position');
  check(optional(raw.photos, Array.isArray) && optional(raw.audio, Array.isArray), 'media');
  const media = (items, kind) => (items || []).map(item => {
    check(isObject(item) && optional(item.duration, isNumber), kind);
    const blob = readMedia(item.blob, kind);
    return { ...item, blob, type: blob.type };
  });
  return { ...raw, photos: media(raw.photos, 'image'), audio: media(raw.audio, 'audio') };
}

export function readBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { data = null; }
  if (!Array.isArray(data)) throw new Error('This is not an EcoSnap backup file.');
  const records = new Map();
  let damaged = 0;
  for (const raw of data) {
    try {
      const record = readRecord(raw);
      records.set(record.id, record);
    } catch { damaged++; }
  }
  if (data.length && !records.size) throw new Error('No observations in this file can be read.');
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

export const backupName = (now = new Date()) => {
  const part = n => String(n).padStart(2, '0');
  return `ecosnap-backup-${now.getFullYear()}-${part(now.getMonth() + 1)}-${part(now.getDate())}.json`;
};
