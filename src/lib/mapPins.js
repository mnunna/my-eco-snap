import { categories, categoryOf } from './summary.js';
import { iconOf } from './templates.js';

// Turns records into pins for the map. Nothing here is stored.

const COLORS = {
  plant: '#2e7d32', animal: '#b45309', fungi: '#be185d', carbon: '#57534e', disturbance: '#7c3aed',
  none: '#1d4ed8', other: '#4b5563',
};
export const WEAK_METERS = 50; // a position that may be further off than this is marked as weak

const hasPosition = ({ gps }) => Number.isFinite(gps?.lat) && Number.isFinite(gps?.lon);

export function pinsFor(records) {
  return records.filter(hasPosition).map(record => {
    const category = categoryOf(record);
    const { icon, name } = categories[category];
    const { lat, lon, acc } = record.gps;
    return {
      id: record.id, lat, lon, acc, category, icon: iconOf(record) || icon,
      color: COLORS[category] || COLORS.other,
      weak: acc > WEAK_METERS,
      title: record.species || 'Quick Capture',
      about: `${name} · ${new Date(record.createdAt).toLocaleString()}`,
    };
  });
}

// The categories that have a pin, each once, for the list that explains the colors.
export const legendFor = pins => Object.keys(categories)
  .map(category => pins.find(pin => pin.category === category)).filter(Boolean)
  .map(({ category, color }) => ({ category, color, ...categories[category] }));

// Whether to load the online background. Remembered on this device.
const KEY = 'ecosnap-map-background';
export function wantsBackground() {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}
export function setBackground(on) {
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, 'off');
  } catch { /* some browsers refuse; it then lasts until the map is closed */ }
}
