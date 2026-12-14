## Why

V1 saves a record that has only a name and gives no hint that a photo, place or notes are missing. Back at the lab it is too late to add them. We found this by testing V1 ourselves.

## What Changes

- Each observation gets a score, such as 67%, and a list of what is missing. Tapping an item jumps to it.
- It checks: name, photo, location (GPS or typed), field notes (written or a voice note), and the template's own three fields. Date and time are automatic.
- Shown on the form before saving, and on each notebook card.
- It **never blocks saving**.
- Animal and Reptile forms no longer ask for habitat twice: the second line is now "Location", next to the separate "Habitat" field.

## Capabilities

### New Capabilities

- `completeness-check`: scoring an observation and showing what is missing.

### Modified Capabilities

- `observation-capture`: the label of the location field on two templates. Its base spec is still in `react-foundation`, which must be archived first.

## Open questions

- Which details matter most to an ecologist? Ask an expert, then change the list. Until then every item counts the same.
- Should we add weather or light conditions? There is no field for them yet.

## Impact

One small scoring function with its own tests, plus the form and notebook screens. Nothing new is stored. No AI and no internet.
