# Design

## Context

The form needs a template and a name before it can save. Records can now be edited, so missing details can be added later. The observations database must stay at version 1 so V1 can still read it.

## Goals / Non-Goals

**Goals:** the photo is on the device before anything else is asked; a late position or voice note never overwrites details, and details never overwrite them.

**Non-Goals:** finding a position after the app is closed, or a camera inside the app.

## Decisions

### 1. An ordinary record with an empty template and name
`type` and `species` are empty text. Backups accept this already, and V1 shows it with a plain leaf icon. "Needs details" is worked out from those two fields, not stored, so it can never be out of date.

*Alternative:* keep quick captures as drafts. Rejected: drafts are not in backups or the notebook.

### 2. The phone's own camera
A file input with `capture` opens the camera app. It works offline, needs no camera permission and gives full-quality photos. On a computer it opens a file picker.

### 3. Look for the position after the photo
Asking for location while the camera is opening could show two prompts at once. The search continues when the user moves to another screen, for up to 30 seconds.

### 4. Late additions change only their own part
A position or voice note is added by reading and writing the stored record in one step. The form saves the same way, and keeps a position that arrived while it was open. Opening the form waits for a voice note that is still being stored. Unsaved details from an earlier visit also receive late additions, unless the user removed the position themselves.

### 5. Late additions count as a new version
They set the updated time. Otherwise a backup made a second earlier would still count as complete.

### 6. The template is chosen once
After an observation is saved with a template, going Back to the template list cannot change it.

## Risks / Trade-offs

- [Some phones close the browser while the camera is open, if memory is low] → The photo is lost before the app receives it. Check on real phones.
- [The position is where the phone was up to 30 seconds after the photo] → Its own time is stored with it.
- [Changing the template while details are an unsaved draft drops fields the new template does not have] → Name, place, notes, photos and voice notes are kept.

## Migration Plan

No data is converted.
