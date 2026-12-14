## Why

The dashboard could show made-up numbers, but the notebook, cards, photos, editing and filters could only be tested by typing observations first. On December 14, 2026 the project owner asked for the sample data of Eco Note, our iPhone app, because it was very helpful for testing.

## What Changes

- **Load sample data**, in the notebook and on the dashboard, adds 14 made-up observations: all six templates, two quick captures, photos, a voice note, positions, counts, unfinished ones, and more than seven days.
- A label says that they are loaded, with **Remove** and **Reset**.
- This replaces "Show sample data for a demo", which existed only on the dashboard.

## Decisions

- **They are stored, with a mark.** The dashboard design rejected this, because every feature would have to leave them out. Now no feature does: they behave like real ones, so everything can be tested.
- **They are in backups and spreadsheets, labeled.** The owner chose this on December 14, so that exporting can be tested. The spreadsheet's first column, `sampleData`, says yes or no for every row. It is only there when samples are. The mark stays after editing and restoring, and the app says to remove samples before sending real data.
- **Their names start with "Sample:"** and their cards have a label.
- **The IDs are always the same**, so loading again resets them and never makes doubles.
- **The dashboard counts them**, and its bars open the notebook again, because the numbers now match.

## Capabilities

### New Capabilities

- `sample-data`: loading, resetting and removing made-up observations.

### Modified Capabilities

- `biodiversity-dashboard`: no sample data of its own.

## Reuse

Five observations, two synthetic photos and the voice note from Eco Note, by the same owner. The media were made smaller.

## Impact

A stored observation can have `sample: true`. The database version and backup format number do not change. The offline download grows by about 330 KB.
