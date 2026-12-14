# Design

## Context

`makeBackup` already gives every photo and voice note a file name. `readBackup` reads only the JSON file and the media it names, so more files in the ZIP do not disturb it, also in versions of the app already on phones.

## Goals / Non-Goals

**Goals:** one file that is both the safe copy and the lab copy.

**Non-Goals:** loading a spreadsheet back in.

## Decisions

### 1. Inside the backup, not a second export
Two similar ZIP files would be easy to mix up, and only one could be restored. *Alternative:* a spreadsheet-only button. Add it if testers ask.

### 2. Times carry the phone's own time zone
`2026-12-14T10:00:00-05:00` shows the local time and is still exact. Plain UTC would look hours wrong. The zone is the phone's at the time of the backup, so after traveling the hour can differ, but the moment is the same.

### 3. Only clear matches use Darwin Core names
Behavior and Habitat match. A reptile's Movement is not quite behavior, so it keeps its own column. Location goes in `verbatimLocality`: it is free text.

### 4. An apostrophe before risky text
Text starting with `=`, `+`, `-` or `@` gets an apostrophe in front, the usual protection. A backup can contain text from someone else.

### 5. A hidden mark at the start of the file
Excel needs it (a byte order mark) to read accented letters.

## Risks / Trade-offs

- [The apostrophe changes notes that start with a dash] → Only in the spreadsheet. The stored observation and the JSON stay exact.
- [People may expect a button named Export] → The notebook says what the file contains. Watch for this in the review on Friday.

## Migration Plan

No data is changed.
