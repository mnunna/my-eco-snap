## Why

A researcher told us they write on paper and then type it all in at the lab (feedback log). Back up already saves every photo and voice note as an ordinary file, but the observations are in a JSON file that most people cannot open. The re-typing step remains.

## What Changes

- The backup file also contains a **spreadsheet** (CSV) that opens in Excel, Numbers and Google Sheets. There is still one button and one file.
- Columns use Darwin Core names, the standard used by GBIF: date, latitude, longitude, GPS accuracy, name, behavior, habitat and notes. Each row names its photos and voice notes in the same ZIP.
- EcoSnap-only fields, such as leaf shape, get their own columns.
- Carbon Cycle observations are not species sightings, so they get a separate spreadsheet.

| In the file | Before | Now |
|---|---|---|
| Photos and voice notes | Yes | Yes |
| Data for restoring (JSON) | Yes | Yes |
| Spreadsheets for the lab (CSV) | No | Yes |

## Capabilities

### New Capabilities

- `research-export`: the spreadsheets and what their columns mean.

### Modified Capabilities

None. Restoring and the backup status work as before.

## Reuse

Only the idea and the Darwin Core standard. The code is new, so no permission from the earlier prototypes is needed.

## Impact

One new file that builds the spreadsheets, and the backup. The backup format does not change: older versions of the app can still restore the file.

## Not included

- A separate export button or file, and opening the phone's share sheet. Android Chrome does not share ZIP files.
- A ready-to-publish GBIF dataset. That needs checked scientific names.
