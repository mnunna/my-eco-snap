import { draftKey } from './extras.js';
import { needsDetails } from './records.js';

// Where an observation is edited, as [screen, extra]. A Quick Capture has no template yet, unless one was chosen for its unsaved details.
export function editScreen(record, drafts, focus) {
  const type = record.type || drafts.find(draft => draft.key === draftKey(record.type, record.id))?.type;
  return [type ? 'form' : 'choose', { type, recordId: record.id, focus }];
}

// Everything the user still has to finish, each observation once:
//   started  drafts of new observations, not saved yet
//   saved    observations that need details or have unsaved changes
export function unfinished(records, drafts) {
  const keys = new Set(drafts.map(draft => draft.key));
  const started = drafts.filter(draft => !draft.recordId);
  const saved = records.filter(record => needsDetails(record) || keys.has(draftKey(record.type, record.id)));
  return { started, saved, count: started.length + saved.length };
}
