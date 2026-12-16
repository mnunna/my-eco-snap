import { draftKey } from './extras.js';
import { needsDetails } from './records.js';

// Everything the user still has to finish, each observation once:
//   started  drafts of new observations, not saved yet
//   saved    observations that need details or have unsaved changes
export function unfinished(records, drafts) {
  const keys = new Set(drafts.map(draft => draft.key));
  const started = drafts.filter(draft => !draft.recordId);
  const saved = records.filter(record => needsDetails(record) || keys.has(draftKey(record.type, record.id)));
  return { started, saved, count: started.length + saved.length };
}
