import { deleteRecords, listRecords, saveRecords } from './db.js';
import { deleteEdits } from './extras.js';
import { tellScreens } from './quick.js';

// Made-up observations for testing and demos. They are stored like real ones, so every screen can be tried,
// but each is marked with `sample: true`. The mark stays after editing, and is in backups and spreadsheets.
// The first five, the photos and the voice note come from Eco Note, our iPhone app.
export const isSample = record => record.sample === true;
const PREFIX = 'Sample: ';
// For lists that already say which ones are samples.
export const shortName = record => (isSample(record) && record.species.startsWith(PREFIX) ? record.species.slice(PREFIX.length) : record.species);

const FROG = 'tree-frog.jpg';
const FUNGI = 'glowing-fungi.jpg';
const VOICE = 'field-note.m4a';
const VOICE_SECONDS = 8;

// `gps` is latitude, longitude and accuracy in meters.
const SAMPLES = [
  {
    type: 'plant', species: 'Broadleaf understory plant', daysAgo: 0, count: 4, location: 'North transect, marker 3', gps: [9.1542, -79.7351, 6],
    details: { 'Leaf shape': 'Oval', 'Leaf color': 'Dark green, glossy', 'Plant height': 'About 80 cm' },
    notes: 'Leaves about 18 cm long. Small white flowers, growing on the forest floor.',
  },
  {
    type: 'amphibian', species: 'Small green tree frog', daysAgo: 0, count: 1, location: 'Stream survey point', gps: [9.1538, -79.7346, 9], photo: FROG,
    details: { 'Life stage': 'Adult', Habitat: 'Stream edge', 'Seen or heard': 'Both' },
    notes: 'About 5 cm. Heard calling from leaves roughly one meter above the stream.',
  },
  {
    type: 'fungi', species: 'Green glow on fallen log', daysAgo: 0, count: 14, location: 'Night trail, fallen log', gps: [9.1529, -79.7339, 12], photo: FUNGI,
    details: { 'Growing on': 'Dead wood', 'Nearby tree': 'Not known', 'Specimen kept': 'No' },
    notes: 'Several faint points of green light along the underside of the bark. Visible after full darkness, after rain.',
  },
  {
    type: 'carbon', species: 'Well-rotted log', daysAgo: 1, location: 'Forest floor plot B', gps: [9.155, -79.736, 7],
    details: { 'Observation type': 'Decay', 'Carbon source': 'Fallen log', 'Environmental impact': 'Feeds fungi, beetles and two seedlings' },
    notes: 'Smells damp and earthy. The wood breaks apart by hand.',
  },
  // Quick captures: no template yet. One is only a voice note, one is only a photo.
  { type: '', species: 'Frog call beside stream', daysAgo: 1, location: 'Stream trail junction', voice: VOICE },
  { type: '', species: '', daysAgo: 2, gps: [9.1536, -79.7344, 15], photo: FROG },
  {
    type: 'animal', species: 'Blue morpho', daysAgo: 1, count: 2, location: 'Canopy gap by the trail', gps: [9.1547, -79.7342, 8],
    details: { 'Animal type': 'Insect', Behavior: 'Moving', Habitat: 'Sunny opening in the forest' },
    notes: 'Two flew along the trail. They kept their wings closed when they landed.',
  },
  {
    type: 'animal', species: 'Howler monkey', daysAgo: 4, count: 7, location: 'Ridge lookout', gps: [9.1561, -79.7368, 22],
    details: { 'Animal type': 'Mammal', Behavior: 'Calling', Habitat: 'High in the canopy' },
    notes: 'Calling at sunrise. At least one young one was riding on its mother.',
  },
  {
    type: 'reptile', species: 'Green iguana', daysAgo: 2, count: 1, location: 'River bank, sunny branch', gps: [9.1523, -79.7331, 5],
    details: { 'Skin pattern': 'Green with dark bands on the tail', Habitat: 'Branch above the water', Behavior: 'Resting' },
    notes: 'About one meter long with its tail. It stayed while we walked past.',
  },
  // Not finished, so that the completeness check has something to say. No position, no count.
  { type: 'reptile', species: 'Anole', daysAgo: 4, location: 'Field station wall', details: { Behavior: 'Moving' } },
  {
    type: 'plant', species: 'Heliconia', daysAgo: 6, count: 3, location: 'Wet ground near the stream', gps: [9.1533, -79.7349, 10],
    details: { 'Leaf shape': 'Long', 'Leaf color': 'Bright green', 'Plant height': 'About 2 m' },
    notes: 'Red and yellow flowers. A hummingbird visited twice in ten minutes.',
  },
  {
    type: 'plant', species: 'Heliconia', daysAgo: 9, count: 5, location: 'North transect, marker 1', gps: [9.1545, -79.7356, 7],
    details: { 'Leaf shape': 'Long', 'Leaf color': 'Green, torn by wind', 'Plant height': 'About 1.5 m' },
    notes: '',
  },
  {
    type: 'fungi', species: 'Bracket fungus', daysAgo: 12, count: 6, location: 'Forest floor plot A', gps: [9.1552, -79.7357, 9],
    details: { 'Growing on': 'Living tree', 'Nearby tree': 'Kapok', 'Specimen kept': 'No' },
    notes: 'Hard brown shelves, the largest about 12 cm wide.',
  },
  {
    type: 'carbon', species: 'Leaf litter layer', daysAgo: 15, location: 'Forest floor plot A', gps: [9.1552, -79.7358, 9],
    details: { 'Observation type': 'Soil', 'Carbon source': 'Fallen leaves', 'Environmental impact': 'Returns carbon and nutrients to the soil' },
    notes: 'About 4 cm deep. The lower leaves are already breaking down.',
  },
  {
    type: 'disturbance', species: 'Gap left by a fallen kapok', daysAgo: 3, location: 'Ridge trail, marker 7', gps: [9.1558, -79.7363, 11],
    details: { 'Disturbance type': 'Storm damage', 'Area affected': 'About a tennis court', Stage: 'Regrowing' },
    notes: 'The fall took smaller trees with it. Seedlings are already growing in the light.',
  },
  {
    type: 'animal', species: 'Keel-billed toucan', daysAgo: 3, count: 2, location: 'Ridge trail, marker 5', gps: [9.1556, -79.7361, 14],
    details: { 'Animal type': 'Bird', Behavior: 'Feeding', Habitat: 'Fruiting tree in the canopy' },
    notes: 'Both were eating small fruits. Large bill with green, orange and red.',
  },
  {
    type: 'animal', species: 'Small silver stream fish', daysAgo: 2, count: 12, location: 'Stream survey point', gps: [9.1538, -79.7346, 8],
    details: { 'Animal type': 'Fish', Behavior: 'Moving', Habitat: 'Shallow pool with a sandy bottom' },
    notes: 'A group, each about 4 cm long. They hid under a root when our shadow crossed the water.',
  },
];

// `files` has the photos and the voice note by file name.
export function sampleRecords(files, now = new Date()) {
  return SAMPLES.map(({ species, daysAgo, gps, photo, voice, ...rest }, i) => {
    const day = new Date(now);
    day.setDate(day.getDate() - daysAgo);
    const createdAt = new Date(day - i * 60_000).toISOString(); // a minute apart, to keep this order
    return {
      location: '', notes: '', details: {}, ...rest,
      id: `sample-${i + 1}`, // always the same, so loading again replaces them
      sample: true,
      species: species && PREFIX + species,
      gps: gps ? { lat: gps[0], lon: gps[1], acc: gps[2] } : null,
      photos: photo ? [{ blob: files[photo], type: files[photo].type, takenAt: createdAt }] : [],
      audio: voice ? [{ blob: files[voice], type: files[voice].type, duration: VOICE_SECONDS, recordedAt: createdAt }] : [],
      createdAt,
    };
  });
}

// The files are saved with the app, so this works offline.
async function readFile(name, type) {
  const answer = await fetch('/sample/' + name);
  if (!answer.ok) throw new Error('a sample file is missing.');
  return [name, new Blob([await answer.arrayBuffer()], { type })];
}

// Adds the sample observations, or puts them back as they were.
export async function loadSampleData() {
  const files = Object.fromEntries(await Promise.all([readFile(FROG, 'image/jpeg'), readFile(FUNGI, 'image/jpeg'), readFile(VOICE, 'audio/mp4')]));
  const records = sampleRecords(files);
  await saveRecords(records);
  await deleteEdits(records);
  tellScreens();
}

export async function removeSampleData() {
  const records = (await listRecords()).filter(isSample);
  await deleteRecords(records.map(record => record.id));
  await deleteEdits(records);
  tellScreens();
}
