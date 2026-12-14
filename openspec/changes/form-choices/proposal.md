## Why

Every answer on the form is typed, which is slow with wet hands, and the same thing gets written in different ways. There is no place for how many were seen. A position is stored only if the user taps GPS, although Quick Capture already finds it by itself. We found these gaps on December 14, 2026 by comparing our form with Field Notes in BioGlow Discovery, by reading the code of both.

## What Changes

- Five fields get answers to tap: Leaf shape, Animal type, Behavior, Movement, Observation type. Any other text can still be typed.
- Plant, Animal and Reptile get **How many?** with − and + buttons. It starts empty.
- A new observation without a position is saved first, and the position is added when it is found.
- The spreadsheet gets the standard column `individualCount`.

## Decisions

- **Choices fill the text box.** They are stored like typed text, so old observations, backups and the spreadsheet keep working. They are hidden while the box holds other words, so a stray tap cannot replace them.
- **A count starts empty, not at 1.** An empty count means that nobody counted.
- **A draft from earlier gets no automatic position.** It may be finished at home, and a wrong position is worse than none. Editing never adds one either, and a position the user removed is not put back.
- **The count is not part of the completeness score,** so older observations keep theirs.

## Capabilities

### Modified Capabilities

- `observation-capture`: answers to tap, a count, and an automatic position.
- `research-export`: the count column.

## Reuse

Ideas from Field Notes in BioGlow Discovery. No code is copied.

## Impact

An observation can have two new optional parts, `count` and `addedAt` (when a position or voice note was last added in the background). The database and backup format do not change.

## Not included

Survey forms, species suggestions, the recorder's name, and "add another like this".

## To review

The lists of answers are our first guess. Ask the team and a researcher.
