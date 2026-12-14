// Journal templates. To add one, add it here and put its artwork in public/img/tpl.
// Every template starts with the name and the location; the other fields are its own.
export const NAME_FIELD = 'Discovery name';

export const templates = {
  plant: { icon: '🌱', name: 'Plant', details: ['Leaf shape', 'Leaf color', 'Plant height'], colon: true },
  animal: { icon: '🐾', name: 'Animal', details: ['Animal type', 'Behavior', 'Habitat'], footArt: true },
  reptile: { icon: '🦎', name: 'Reptile', details: ['Skin pattern', 'Habitat', 'Movement'], colon: true, footArt: true },
  carbon: { icon: '🌎', name: 'Carbon Cycle', details: ['Observation type', 'Carbon source', 'Environmental impact'] },
};

// Answers to tap instead of typing. They are suggestions: any other text can still be typed.
// The chosen words are stored like typed text, so changing a list never changes saved observations.
export const choices = {
  'Leaf shape': ['Oval', 'Heart', 'Long', 'Lobed', 'Needle'],
  'Animal type': ['Bird', 'Mammal', 'Insect', 'Amphibian', 'Fish'],
  Behavior: ['Feeding', 'Resting', 'Moving', 'Calling', 'Nesting'],
  Movement: ['Still', 'Crawling', 'Climbing', 'Running', 'Swimming'],
  'Observation type': ['Plant growth', 'Decay', 'Soil', 'Burning'],
};

// Carbon Cycle is about a process, so there is nothing to count.
export const hasCount = type => type !== 'carbon';

// Templates with their own Habitat field ask only for the location here.
export const locationLabel = type => (templates[type]?.details.includes('Habitat') ? 'Location' : 'Location / habitat');

export const artwork = (type, file) => `/img/tpl/${type}-${file}`;
