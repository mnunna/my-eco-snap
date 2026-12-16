// Journal templates. A template is a kind of thing to observe.
// To add one, add it here, and give its new questions an icon in src/components/Icon.jsx.
// Every template starts with the name and the location; the other questions are its own.
// A template with a `sheet` is not about one species: there is nothing to count, and it has its own spreadsheet.
export const NAME_FIELD = 'Discovery name';
const ANIMAL_TYPE = 'Animal type';

export const templates = {
  plant: { icon: '🌱', name: 'Plant', details: ['Leaf shape', 'Leaf color', 'Plant height'] },
  animal: { icon: '🐾', name: 'Animal', details: [ANIMAL_TYPE, 'Behavior', 'Habitat'] },
  fungi: { icon: '🍄', name: 'Fungi', details: ['Growing on', 'Nearby tree', 'Specimen kept'] },
  carbon: { icon: '🌎', name: 'Carbon Cycle', details: ['Observation type', 'Carbon source', 'Environmental impact'], sheet: 'carbon-cycle.csv' },
  disturbance: {
    icon: '🪵', name: 'Forest Disturbance', details: ['Disturbance type', 'Area affected', 'Stage'], sheet: 'forest-disturbance.csv',
    note: '⚠️ Stay away from active cutting or fire. Do not photograph people.',
  },
};

// The answers to "Animal type". A type gets its own questions only when ecologists would write down something different.
// `counted` are the three answers for the completeness score; without it, those of the template.
export const animalTypes = {
  bird: { icon: '🐦', name: 'Bird' },
  mammal: { icon: '🐒', name: 'Mammal' },
  insect: { icon: '🦋', name: 'Insect' },
  fish: { icon: '🐟', name: 'Fish' },
  reptile: { icon: '🦎', name: 'Reptile', details: ['Skin pattern'], counted: ['Skin pattern', 'Habitat', 'Behavior'] },
  amphibian: {
    icon: '🐸', name: 'Amphibian', details: ['Life stage', 'Seen or heard'], counted: ['Life stage', 'Habitat', 'Seen or heard'],
    choices: { Habitat: ['Leaf litter', 'Log or rock', 'Plants', 'Stream edge', 'Pond edge', 'Water'] },
  },
};
// Questions that are no longer asked. Saved answers stay, and so do their columns in the spreadsheet.
export const EARLIER = { animal: ['Movement'] };

// Reptile and Amphibian used to be templates. They are still stored that way, so that no observation has to be converted:
// a reptile has the type 'reptile', and every animal without its own questions has the type 'animal'.
const STORED = ['reptile', 'amphibian'];
export const templateId = type => (STORED.includes(type) ? 'animal' : type);
export const templateOf = type => templates[templateId(type)];

// The answers as the form shows them: for a stored reptile, "Animal type" is Reptile.
export const withAnimalType = (type, details = {}) =>
  (STORED.includes(type) && details[ANIMAL_TYPE] === undefined ? { [ANIMAL_TYPE]: animalTypes[type].name, ...details } : { ...details });

// Which of the animal types it is, such as 'bird'. Undefined for another type, for none, and for what is not an animal.
export function animalTypeOf({ type, details }) {
  if (templateId(type) !== 'animal') return undefined;
  const answer = withAnimalType(type, details)[ANIMAL_TYPE]?.trim().toLowerCase();
  return Object.keys(animalTypes).find(id => animalTypes[id].name.toLowerCase() === answer);
}
export const iconOf = record => (animalTypes[animalTypeOf(record)] || templateOf(record.type))?.icon;

// What an observation with these answers is stored as, and the details that go with it.
export function storedType(type, details) {
  if (templateId(type) !== 'animal') return type;
  const animal = animalTypeOf({ type, details });
  return STORED.includes(animal) ? animal : 'animal';
}
export function storedDetails(type, details) {
  const { [ANIMAL_TYPE]: answer, ...rest } = details;
  return STORED.includes(type) ? rest : details; // the stored type already says it
}

// The questions of the form, in order, for a stored type.
export const questionsFor = type => [...templateOf(type).details, ...(animalTypes[type]?.details || [])];
export const countedFor = type => animalTypes[type]?.counted || templateOf(type).details;

// Answers to tap instead of typing. They are suggestions: any other text can still be typed.
// The chosen words are stored like typed text, so changing a list never changes saved observations.
const choices = {
  'Leaf shape': ['Oval', 'Heart', 'Long', 'Lobed', 'Needle'],
  [ANIMAL_TYPE]: Object.values(animalTypes).map(({ name }) => name),
  Behavior: ['Feeding', 'Resting', 'Moving', 'Calling', 'Nesting'],
  Movement: ['Still', 'Crawling', 'Climbing', 'Running', 'Swimming'],
  'Observation type': ['Plant growth', 'Decay', 'Soil', 'Burning'],
  'Growing on': ['Soil', 'Leaf litter', 'Dead wood', 'Living tree', 'Dung'],
  'Specimen kept': ['Yes', 'No'],
  'Life stage': ['Egg', 'Tadpole', 'Juvenile', 'Adult'],
  'Seen or heard': ['Seen', 'Heard', 'Both'],
  'Disturbance type': ['Cut trees', 'Burned', 'Cleared land', 'Storm damage', 'New road or trail'],
  'Area affected': ['One tree', 'A few trees', 'About a tennis court', 'About a football field', 'Larger'],
  Stage: ['Fresh', 'Old', 'Regrowing'],
};
// A type of animal can have its own list for a question that others have too.
export const choicesFor = (type, field) => animalTypes[type]?.choices?.[field] || choices[field];

export const hasCount = type => !templateOf(type).sheet;

// Templates with their own Habitat question ask only for the location here.
export const locationLabel = type => (templateOf(type)?.details.includes('Habitat') ? 'Location' : 'Location / habitat');
