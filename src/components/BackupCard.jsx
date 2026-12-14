import { useRef, useState } from 'react';
import { backupName, compareWithDevice, makeBackup, readBackup } from '../lib/backup.js';
import { listRecords, saveRecords } from '../lib/db.js';
import { downloadFile } from '../lib/download.js';
import { markBackedUp } from '../lib/extras.js';

const count = (n, word = 'observation') => `${n} ${word}${n === 1 ? '' : 's'}`;

// Back up everything to a file, and load a file back. Steps: idle, saved? (after a download), found (before restoring).
export default function BackupCard({ total, unsafe, onChange, startBackup }) {
  const [step, setStep] = useState({ name: 'idle' });
  const [message, setMessage] = useState('');
  const picker = useRef(null);

  async function backUp() {
    setMessage('');
    try {
      const records = await listRecords();
      downloadFile(await makeBackup(records), backupName(), 'application/zip');
      setStep({ name: 'saved?', records });
    } catch (e) {
      setMessage('Backup failed: ' + e.message);
    }
  }
  startBackup.current = backUp;

  async function confirmSaved() {
    try {
      await markBackedUp(step.records);
      setMessage('✓ Backup done.');
    } catch (e) {
      setMessage('Could not update the backup status: ' + e.message);
    }
    setStep({ name: 'idle' });
    onChange();
  }

  async function readFile(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setMessage('');
    try {
      const { records, damaged } = readBackup(new Uint8Array(await file.arrayBuffer()));
      setStep({ name: 'found', damaged, ...compareWithDevice(records, await listRecords()) });
    } catch (e) {
      setStep({ name: 'idle' });
      setMessage(e.message + ' Nothing was changed.');
    }
  }

  async function restore(records) {
    try {
      await saveRecords(records);
    } catch (e) {
      setMessage('Restore failed: ' + e.message + '. Nothing was changed.');
      setStep({ name: 'idle' });
      return;
    }
    await markBackedUp([...records, ...step.same]).catch(() => {}); // these are in the file we just read
    setMessage(`✓ ${count(records.length)} restored.`);
    setStep({ name: 'idle' });
    onChange();
  }

  const { added = [], same = [], different = [], damaged = 0 } = step;
  return (
    <div className={'backup' + (unsafe ? ' warn' : '')}>
      {step.name === 'idle' && <>
        {total > 0 && <p><b>{unsafe ? `${unsafe} of ${count(total)} not in a backup yet` : '✓ Everything is backed up'}</b></p>}
        {unsafe > 0 && <p>Only on this device. Back up to a file to keep a copy.</p>}
        {total > 0 && <p>📊 The file includes a spreadsheet, your photos and voice notes, ready for the lab.</p>}
        <div className="card-btns">
          {total > 0 && <button className="card-btn strong" onClick={backUp}>⬇ Back up</button>}
          <button className="card-btn" onClick={() => picker.current.click()}>⬆ Restore from a file</button>
        </div>
      </>}

      {step.name === 'saved?' && <>
        <p><b>Did the backup file save?</b></p>
        <p>Look for {backupName()} in your Downloads or Files app.</p>
        <div className="card-btns">
          <button className="card-btn strong" onClick={confirmSaved}>Yes, I have it</button>
          <button className="card-btn" onClick={() => setStep({ name: 'idle' })}>No</button>
        </div>
      </>}

      {step.name === 'found' && <>
        <p><b>In this backup</b></p>
        <ul>
          <li>{count(added.length)} not on this device</li>
          {same.length > 0 && <li>{count(same.length)} already here</li>}
          {different.length > 0 && <li>{count(different.length)} with a different version here</li>}
          {damaged > 0 && <li>{count(damaged)} damaged and cannot be restored</li>}
        </ul>
        <div className="card-btns">
          {added.length > 0 && <button className="card-btn strong" onClick={() => restore(added)}>Add {added.length}</button>}
          {different.length > 0 && (
            <button className="card-btn" onClick={() => restore([...added, ...different])}>
              {added.length > 0 ? `Add ${added.length} and replace ${different.length}` : `Replace ${different.length} with the backup`}
            </button>
          )}
          <button className="card-btn" onClick={() => setStep({ name: 'idle' })}>{added.length + different.length ? 'Cancel' : 'Close'}</button>
        </div>
      </>}

      {message && <p role="status">{message}</p>}
      <input ref={picker} type="file" accept=".zip,application/zip" hidden onChange={readFile} />
    </div>
  );
}
