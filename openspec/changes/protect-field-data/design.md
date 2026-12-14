# Design

## Context

Forms keep their contents in memory and lose them on leaving. Screens are chosen by React state, so the phone's Back button leaves the app. The observations database must stay at version 1 so an earlier version of the app can still read it.

## Goals / Non-Goals

**Goals:** nothing entered is lost by leaving, closing or updating; a bad backup file can never damage existing records.

**Non-Goals:** keeping a recording that is still running when the phone shuts down, merging two versions of one record, or supporting the same form open in two tabs.

## Decisions

### 1. A second database, `EcoSnapExtras`
It holds `drafts` (text and position), `draftMedia` (photos and voice notes) and `backups` (which version of each record was backed up). Keeping these apart leaves the observations database untouched. Text and media are separate so typing does not rewrite every photo.

### 2. One draft per template and per edited record
The key is the template (`plant`) or `edit:<record id>`. Starting an Animal form cannot overwrite a Plant draft. A blank form, or an edit with no changes, has no draft.

### 3. Save shortly after each change, and when leaving
Drafts are written 400 ms after the last change, and at once when the form closes or the app goes to the background. Writes run one after another, and opening a form waits for earlier writes, so an old draft cannot replace a newer one. Photos still being shrunk, and a recording stopped by leaving, are added to the draft when they finish.

### 4. Back button through browser history
Each screen adds a history entry holding the screen name and record. Links to Home return to the first entry, so history does not pile up. Reloading returns to the same screen, with its draft.

### 5. The backup is a ZIP file, not V1's JSON
It holds `observations.json`, `photos/` and `voice-notes/`. V1 wrote photos into the JSON as text, which makes them about a third larger and impossible to open without the app. Now a researcher can open a photo straight from the backup. The data file has a format number, so we can change the layout later and say so clearly.

*Alternative:* keep V1's JSON so old exports can be restored. Rejected in review on December 14, 2026: V1 was live for only a few days, and records on phones do not depend on the file format.

### 6. The user confirms the file was saved
A web page cannot tell whether a download succeeded. Marking records as backed up without asking would be a false promise.

### 7. Restore checks everything first, then writes once
The whole file is read and checked before any change, then written in a single step that either fully succeeds or does nothing. Records are matched by ID, and by their updated or created time. Attached files are only accepted as images or audio, because a file could come from anyone.

## Risks / Trade-offs

- [Safari on a Mac may unzip downloads by itself, and Restore needs the ZIP] → Phones keep the ZIP. On a Mac, turn off opening safe files or compress the folder again.
- [A very large notebook has to fit in the phone's memory while the ZIP is made] → Photos are already shrunk.
- [A person says the file was saved when it was not] → The question names where to look.
- [Going back to an earlier app version] → Records stay readable. Drafts are ignored until the app is updated again.

## Migration Plan

No data is converted. Records from before this change simply show as not backed up.
