// Made-up observations for demos. Only the dashboard uses them, and they are never stored,
// so they cannot end up in the notebook, a backup or a spreadsheet.
const NAMES = {
  plant: ['Tree fern', 'Heliconia', 'Bromeliad', 'Tree fern', 'Kapok', 'Orchid', 'Heliconia', 'Strangler fig'],
  animal: ['Blue morpho', 'Howler monkey', 'Toucan', 'Blue morpho', 'Leafcutter ant', 'Toucan'],
  reptile: ['Green iguana', 'Anole', 'Anole', 'Boa', 'Gecko'],
  fungi: ['Bracket fungus', 'Veiled lady', 'Bracket fungus'],
  amphibian: ['Glass frog', 'Cane toad', 'Glass frog'],
  carbon: ['Fallen log', 'Leaf litter', 'Forest soil', 'Fallen log'],
};
const DAYS_AGO = [0, 1, 1, 2, 2, 2, 4, 4, 5, 5, 5, 5]; // repeated, so that some days have more

export function sampleRecords(now = new Date()) {
  const names = Object.entries(NAMES).flatMap(([type, list]) => list.map(species => ({ type, species })));
  return names.map((record, i) => {
    const day = new Date(now);
    day.setDate(day.getDate() - DAYS_AGO[i % DAYS_AGO.length]);
    return { ...record, createdAt: day.toISOString() };
  });
}
