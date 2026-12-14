// Journal templates. To add one, add it here and put its artwork in public/img/tpl.
// Every template starts with the name and the location; the other fields are its own.
export const NAME_FIELD = 'Discovery name';
export const LOCATION_FIELD = 'Location / habitat';

export const templates = {
  plant: { icon: '🌱', name: 'Plant', details: ['Leaf shape', 'Leaf color', 'Plant height'], colon: true },
  animal: { icon: '🐾', name: 'Animal', details: ['Animal type', 'Behavior', 'Habitat'], footArt: true },
  reptile: { icon: '🦎', name: 'Reptile', details: ['Skin pattern', 'Habitat', 'Movement'], colon: true, footArt: true },
  carbon: { icon: '🌎', name: 'Carbon Cycle', details: ['Observation type', 'Carbon source', 'Environmental impact'] },
};

export const artwork = (type, file) => `/img/tpl/${type}-${file}`;
