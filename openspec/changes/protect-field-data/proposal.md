## Why

Losing a record is the worst thing a field notebook can do. Testing V1 showed that tapping Back discards a half-filled form without warning, saved records cannot be corrected, and the exported backup cannot be loaded back in.

## What Changes

- The form saves itself as a draft while you work, including photos and voice notes. The home screen offers to continue unfinished drafts.
- Saved records can be edited. The original creation time is kept and an updated time is added.
- **Back up** saves one ZIP file with everything: a data file, and the photos and voice notes as ordinary files. **Restore** loads it, skips records already on the device, and never replaces a different version without asking.
- The notebook shows which records are not in a backup yet.
- "Clear all" offers a backup first.
- The phone's Back button goes to the previous screen instead of leaving the app.

## Capabilities

### New Capabilities

- `drafts`: saving unfinished observations automatically and continuing them.
- `backup-and-restore`: saving all records to a file, loading them back, and knowing what is not backed up.

### Modified Capabilities

- `field-notebook`: adds editing, changes deleting all records, and removes the JSON export, which the backup replaces. Its base spec is still in `react-foundation`, which must be archived first.

## Reuse

The ZIP is made with the `fflate` library, which research export will also use. No code is copied from BioGlow Discovery.

## Impact

- New separate database for drafts and backup status. The observations database is unchanged, so going back to an earlier version stays possible.
- JSON files exported by V1 cannot be restored. Records already on a device are not affected.
- Form, home and notebook screens, and moving between screens.

## Not included

Cloud backup, sync between devices, or automatic backups. A browser cannot save a file without the user's tap.
