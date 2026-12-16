import { useState } from 'react';
import { listRecords } from '../lib/db.js';
import { notBackedUp } from '../lib/extras.js';
import { isSample } from '../lib/sample.js';
import { useRecordsChanged } from './useRecordsChanged.js';

// What is on this device: all `records`, how many are `samples`, how many are `real`,
// and how many real ones are `unsafe` (not in a backup). `records` is null until loaded.
export function useTotals() {
  const [totals, setTotals] = useState({ records: null, samples: 0, real: 0, unsafe: 0, problem: '' });
  async function load() {
    try {
      const records = await listRecords();
      const samples = records.filter(isSample).length;
      const real = records.length - samples;
      const unsafe = await notBackedUp(records).then(list => list.length, () => real);
      setTotals({ records, samples, real, unsafe, problem: '' });
    } catch (e) {
      setTotals(old => ({ ...old, problem: 'Could not load your observations: ' + e.message }));
    }
  }
  useRecordsChanged(load);
  return { ...totals, reload: load };
}
