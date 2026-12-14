import { expect, test } from 'vitest';
import { sampleRecords } from '../../src/lib/sample.js';
import { summarize } from '../../src/lib/summary.js';

// Local times, so that the tests work in every time zone.
const at = (day, hour = 12, minute = 0) => new Date(2026, 10, day, hour, minute).toISOString();
const record = (type, species, createdAt = at(1)) => ({ type, species, createdAt });

test('names written differently count once, and missing names not at all', () => {
  const { total, names } = summarize([record('plant', 'Tree fern'), record('plant', 'tree fern'), record('animal', ' Tree  Fern '), record('plant', 'Kapok'), record('', '')]);
  expect({ total, names }).toEqual({ total: 5, names: 2 });
});

test('the templates are always listed, the rest only when used', () => {
  const list = records => summarize(records).categories.map(({ id, count }) => [id, count]);
  expect(list([record('plant', 'a')])).toEqual([['plant', 1], ['animal', 0], ['reptile', 0], ['fungi', 0], ['amphibian', 0], ['carbon', 0]]);
  expect(list([record('', ''), record('insect', 'b'), record('toString', 'c')]).slice(6)).toEqual([['none', 1], ['other', 2]]);
});

test('days follow the local date, newest first, with gaps left out', () => {
  const { days, earlierDays } = summarize([record('plant', 'a', at(3, 23, 59)), record('plant', 'b', at(4, 0, 1)), record('plant', 'c', at(4, 23, 59)), record('plant', 'd', at(28))]);
  expect(days.map(({ day, count }) => [day.getDate(), count])).toEqual([[28, 1], [4, 2], [3, 1]]);
  expect(earlierDays).toBe(0);
});

test('only the latest seven days are shown, and the rest are mentioned', () => {
  const { days, earlierDays } = summarize(Array.from({ length: 9 }, (_, i) => record('plant', 'x', at(i + 1))));
  expect(days.map(({ day }) => day.getDate())).toEqual([9, 8, 7, 6, 5, 4, 3]);
  expect(earlierDays).toBe(2);
});

test('nothing recorded', () => {
  expect(summarize([])).toMatchObject({ total: 0, names: 0, days: [], earlierDays: 0 });
});

test('sample data fills every chart and is not in the future', () => {
  const now = new Date();
  const summary = summarize(sampleRecords(now));
  expect(summary.categories.every(({ count }) => count > 0)).toBe(true);
  expect(summary.days.length).toBeGreaterThan(3);
  for (const { createdAt } of sampleRecords(now)) expect(new Date(createdAt) <= now).toBe(true);
});
