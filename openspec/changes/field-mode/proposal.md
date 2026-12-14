> Status: planned (this week). Not specced yet. To start, remove this line and run `/opsx:propose field-mode`.

## Why

Rainforest work means wet hands, gloves, low light and limited battery. In V1 the Back, Delete, GPS and gallery buttons are only 18 to 32 px tall.

## What Changes

- All buttons become at least 44 px tall in normal mode.
- A **Field Mode** switch on the home screen gives larger controls (about 64 px), high contrast on a dark background, and no decorative art.
- Its home screen shows four actions: Quick Photo, Voice Note, Location, Saved Records.
- The choice is remembered on the device.

## Reuse

Rain / Glove Mode from Eco Note: the idea and sizes. The code must be rewritten as CSS.

## Depends on

`quick-capture` for the Quick Photo and Voice Note actions.

## Evidence to collect

Time the same task with gloves on, in normal mode and Field Mode. Do not claim battery savings unless we measure them.
