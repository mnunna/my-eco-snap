> Status: planned (this week). Not specced yet. To start, remove this line and run `/opsx:propose completeness-check`.

## Why

V1 saves a record that has only a name and gives no hint that a photo, place or notes are missing. Back at the lab it is too late to add them.

## What Changes

- Each record gets a score, such as 67%, and a list of what is missing. Tapping an item jumps to it.
- It checks: name, photo, location (GPS or typed), habitat, field notes, and the template's own fields. Date and time are automatic.
- Shown on the form before saving, and on each notebook card.
- It **never blocks saving**.
- The duplicate habitat question on the Animal and Reptile forms is resolved.

## Open questions

- Which details matter most to an ecologist? Ask an expert, then set the checklist.
- Should we add weather or light conditions? V1 has no field for them.

## Impact

One small scoring function with its own tests, plus the form and notebook screens. No AI and no internet.
