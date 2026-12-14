> Status: planned (this week). Not specced yet. To start, remove this line and run `/opsx:propose research-export`.

## Why

A researcher told us they write on paper and then type it all in at the lab. V1 exports only JSON, which most people cannot open in a spreadsheet, so the re-typing step remains.

## What Changes

- **Export for research** creates a ZIP with a spreadsheet (CSV), plus photos and voice notes as ordinary files.
- Columns use Darwin Core names, the standard used by GBIF: date, latitude, longitude, GPS accuracy, name, behavior, habitat, notes, file names.
- EcoSnap-only fields, such as leaf shape, get clear extra columns.
- Uses the phone's share sheet where available, or downloads the file.
- The backup ZIP stays, for restoring. Consider adding the spreadsheet to it instead of making a second kind of file.

## Reuse

CSV and Darwin Core logic from both earlier prototypes, and the `fflate` ZIP library. Confirm permission and add credit first.

## Notes

- The typed name goes in `verbatimIdentification` unless it was picked from a species list, because it may not be a scientific name.
- Carbon Cycle records are not species sightings and need a separate file.
