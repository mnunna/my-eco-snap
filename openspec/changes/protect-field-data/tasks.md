# Tasks

## 1. Drafts

- [x] 1.1 Add the extras database with drafts and media; verify tests save, list, load and delete, and that the observations database stays at version 1
- [x] 1.2 Save drafts from the form, including photos, voice notes and position; verify leaving, reloading, leaving while recording and a full device
- [x] 1.3 Show drafts on the home screen and template list, with Start over; verify two drafts at once and that blank forms leave none

## 2. Moving between screens

- [x] 2.1 Use browser history for screens; verify Back from each screen, and that Back does not return to a finished form

## 3. Editing

- [x] 3.1 Open a saved record in the form and save changes to the same record; verify creation time, media, and that no copy is made
- [x] 3.2 Keep unsaved edits as a draft; verify the saved record is unchanged until Save

## 4. Backup and restore

- [x] 4.1 Add backup status and the confirm step; verify "not saved" and editing both leave a record as not backed up
- [x] 4.2 Read and check backup files; verify a round trip, wrong files, newer formats, damaged records and unsafe attachments
- [x] 4.3 Restore with a summary first; verify new, same and different versions, and that a failed write changes nothing
- [x] 4.4 Offer a backup before deleting everything; verify all three choices

## 5. Whole-app checks

- [x] 5.1 Run the V1 upgrade test and all earlier tests in Chromium and WebKit
- [ ] 5.2 On a real iPhone and a real Android phone, in airplane mode: leave and continue a draft, edit a record, back up, delete a record and restore it

## Workflow follow-up

- Archive `react-foundation` first, after its phone check, then this change.
