> Status: planned (this week). Not specced yet. To start, remove this line and run `/opsx:propose protect-field-data`.

## Why

Losing a record is the worst thing a field notebook can do. Testing V1 showed that tapping Back discards a half-filled form without warning, saved records cannot be corrected, and the exported backup cannot be loaded back in.

## What Changes

- The form saves itself as a draft while you work, including photos and voice clips. Reopening EcoSnap offers to continue it.
- Saved records can be edited. The original creation time is kept and an updated time is added.
- **Back up** saves one file with everything. **Restore** loads it, skips records already on the device, and never overwrites without asking.
- The notebook shows which records are not in a backup yet, with a gentle reminder.
- "Clear all" offers a backup first.

## Reuse

- V1's JSON export already contains photos and audio, so Restore can read files people exported from V1.
- "Not exported" badges from BioGlow Discovery.

## Impact

- Storage module, form and notebook screens.
- Keep drafts in a separate database. Raising the version of V1's database would stop V1 from opening it, so we could not roll back.
- Risk: upgrading must keep every V1 record. Test with real V1 data first.

## Depends on

`react-foundation`.

## Not included

Cloud backup or sync between devices.
