// Journal templates. To add one, add it here and put its artwork in public/img/tpl.
// Without artwork, give it `emoji` instead: one for each line of the form, the last for the field notes.
// Every template starts with the name and the location; the other fields are its own.
export const NAME_FIELD = 'Discovery name';

export const templates = {
  plant: { icon: '🌱', name: 'Plant', details: ['Leaf shape', 'Leaf color', 'Plant height'], colon: true },
  animal: { icon: '🐾', name: 'Animal', details: ['Animal type', 'Behavior', 'Habitat'], footArt: true },
  reptile: { icon: '🦎', name: 'Reptile', details: ['Skin pattern', 'Habitat', 'Movement'], colon: true, footArt: true },
  fungi: {
    icon: '🍄', name: 'Fungi', details: ['Growing on', 'Nearby tree', 'Specimen kept'],
    emoji: ['🔎', '📍', '🍂', '🌳', '🏷️', '📝'],
  },
  amphibian: {
    icon: '🐸', name: 'Amphibian', details: ['Life stage', 'Habitat', 'Seen or heard'],
    emoji: ['🔎', '📍', '🥚', '🌿', '👂', '📝'],
    choices: { Habitat: ['Leaf litter', 'Log or rock', 'Plants', 'Stream edge', 'Pond edge', 'Water'] },
  },
  carbon: { icon: '🌎', name: 'Carbon Cycle', details: ['Observation type', 'Carbon source', 'Environmental impact'] },
};

// Answers to tap instead of typing. They are suggestions: any other text can still be typed.
// The chosen words are stored like typed text, so changing a list never changes saved observations.
const choices = {
  'Leaf shape': ['Oval', 'Heart', 'Long', 'Lobed', 'Needle'],
  'Animal type': ['Bird', 'Mammal', 'Insect', 'Fish'],
  Behavior: ['Feeding', 'Resting', 'Moving', 'Calling', 'Nesting'],
  Movement: ['Still', 'Crawling', 'Climbing', 'Running', 'Swimming'],
  'Observation type': ['Plant growth', 'Decay', 'Soil', 'Burning'],
  'Growing on': ['Soil', 'Leaf litter', 'Dead wood', 'Living tree', 'Dung'],
  'Specimen kept': ['Yes', 'No'],
  'Life stage': ['Egg', 'Tadpole', 'Juvenile', 'Adult'],
  'Seen or heard': ['Seen', 'Heard', 'Both'],
};
// A template can have its own list for a field that others have too.
export const choicesFor = (type, field) => templates[type].choices?.[field] || choices[field];

// Carbon Cycle is about a process, so there is nothing to count.
export const hasCount = type => type !== 'carbon';

// Templates with their own Habitat field ask only for the location here.
export const locationLabel = type => (templates[type]?.details.includes('Habitat') ? 'Location' : 'Location / habitat');

export const artwork = (type, file) => `/img/tpl/${type}-${file}`;
