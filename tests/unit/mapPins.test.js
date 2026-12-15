import { expect, test } from 'vitest';
import { legendFor, pinsFor } from '../../src/lib/mapPins.js';

const record = (id, more) => ({ id, type: 'plant', species: 'Fern', createdAt: '2026-12-15T10:00:00.000Z', gps: { lat: 9, lon: -79, acc: 5 }, ...more });

test('only records with a position get a pin', () => {
  const pins = pinsFor([record('a'), record('b', { gps: null }), record('c', { gps: undefined }), record('d', { gps: { lat: 'x', lon: 1 } })]);
  expect(pins.map(pin => pin.id)).toEqual(['a']);
});

test('the equator and the prime meridian are real places', () => {
  expect(pinsFor([record('a', { gps: { lat: 0, lon: 0, acc: 3 } })])).toHaveLength(1);
});

test('a position that may be off by more than 50 m is weak', () => {
  const weak = acc => pinsFor([record('a', { gps: { lat: 1, lon: 1, acc } })])[0].weak;
  expect(weak(50)).toBe(false);
  expect(weak(51)).toBe(true);
  expect(weak(undefined)).toBe(false); // not known
});

test('quick captures and unknown templates get a pin too', () => {
  const pins = pinsFor([record('a', { type: '', species: '' }), record('b', { type: 'mystery' })]);
  expect(pins.map(pin => pin.category)).toEqual(['none', 'other']);
  expect(pins[0].title).toBe('Quick Capture');
});

test('every category has its own color, and is explained once', () => {
  const types = ['plant', 'animal', 'reptile', 'fungi', 'amphibian', 'carbon', '', 'mystery'];
  const legend = legendFor(pinsFor([...types, ...types].map((type, i) => record(String(i), { type }))));
  expect(legend).toHaveLength(types.length);
  expect(new Set(legend.map(entry => entry.color)).size).toBe(types.length);
});
