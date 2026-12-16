import { expect, test } from 'vitest';
import { unfinished } from '../../src/lib/unfinished.js';

test('counts drafts, missing details and unsaved changes, each observation once', () => {
  const records = [
    { id: 'done', type: 'plant', species: 'Fern' },
    { id: 'quick', type: '', species: '' },
    { id: 'quick-edited', type: '', species: '' },
    { id: 'edited', type: 'animal', species: 'Frog' },
  ];
  const drafts = [
    { key: 'plant', type: 'plant' },
    { key: 'edit:quick-edited', type: 'plant', recordId: 'quick-edited' },
    { key: 'edit:edited', type: 'animal', recordId: 'edited' },
    { key: 'edit:gone', type: 'animal', recordId: 'gone' }, // its observation was deleted
  ];
  const work = unfinished(records, drafts);
  expect(work.started.map(draft => draft.key)).toEqual(['plant']);
  expect(work.saved.map(record => record.id)).toEqual(['quick', 'quick-edited', 'edited']);
  expect(work.count).toBe(4);
});
