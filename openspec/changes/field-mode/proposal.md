## Why

Rainforest work means wet hands, gloves and low light. We measured V1: the Back, Delete, GPS and gallery buttons are only 18 to 32 px tall, and 44 px is a common minimum for touch. Some are still that small in V2.

## What Changes

- Every button is at least 44 px tall in normal mode.
- A **Field Mode** switch on the home screen gives controls at least 64 px tall, high contrast on a dark background, and no decorative art.
- Its home screen has the same options as normal mode. (It first had its own four actions, with Voice Note and Location. Removed on December 15, 2026, because the options changed when the mode did.)
- The choice is remembered on the device.

## Capabilities

### New Capabilities

- `field-mode`: control sizes, the Field Mode switch and its look.

### Modified Capabilities

- `observation-capture`: template artwork is hidden in Field Mode.

Their base specs are in `quick-capture`, `react-foundation` and `completeness-check`, which must be archived first.

## Reuse

Rain / Glove Mode from Eco Note: the idea and sizes. No code is copied.

## Impact

- Styles for every screen, the home screen, and the screen shown after a capture.
- The database and backup format do not change. Observations already started from a voice note or a position still open, export and back up.

## Evidence to collect

Time the same task with gloves on, in normal mode and Field Mode. Do not claim battery savings unless we measure them.

## Not included

Adding a photo straight to an observation that started from a voice note or position (the form can do it), automatic switching at night, and a lock against accidental touches.
