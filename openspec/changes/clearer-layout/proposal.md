## Why

A review on December 16, 2026 found that all features work, but some are hard to find. Saved Records had become the place for everything: list, map, backup, restore, sample data and delete all. With 14 observations, the first one started near the bottom of the screen, the page was about eight screens long, and there was no search.

## What Changes

- **Records** replaces Saved Records. Short rows, grouped by day, with search and filters. **List** and **Map** are two views of the same observations. Tapping a row or a pin opens everything about one observation. Back returns to the same place.
- **Back up & export** is its own screen, with a button on Home that says how many observations are not backed up.
- **Settings** is new, in the header: glove mode, theme, offline copy, sharing, sample data and deleting everything.
- **Sample data** is offered as a link on empty screens and managed in Settings. While it is loaded, Records and the Dashboard say so in one line.
- **The form** starts with photo, voice and GPS. The save button stays in view. An empty form no longer lists everything that is missing.
- **Labels:** each Home button says what is inside, the glove button has a word, and the camera icon is on Quick Capture.

## Decisions (December 16, 2026)

- **One map, in Records.** The Dashboard links to it, so there is one place to learn.
- **Share EcoSnap moves to Settings.** Getting data to the lab is needed more often than the QR code.
- **No tab bar at the bottom.** The large Home buttons work better with gloves, and the form needs that space for its save button.
- **Sample observations do not count as "not backed up".** Nobody has to keep them safe. They are still in the file, labeled, and the backup screen says so.

## Capabilities

### New Capabilities
- `settings`: rarely needed options in one place.

### Modified Capabilities
- `field-notebook`: search, filters, rows and a page per observation; backup on its own screen.
- `observation-map`: a view of Records instead of a section on two screens.
- `sample-data`: offered when empty, managed in Settings, left out of the backup reminder.
- `observation-capture`: order of the form, and a save button that stays in view.

## Impact

Nothing about stored observations, backups or spreadsheets changes.
