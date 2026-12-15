# Design

## Context

All colors are written directly in `src/style.css`, and the four templates each have their own rules there. The home screen is one component. `useVoiceRecorder` already delivers a recording when its screen closes, and `addPosition` already adds a late position to a stored record.

## Goals / Non-Goals

**Goals:** one set of screens with two looks; no change to stored data; an accidental touch never creates an empty observation.

**Non-Goals:** a theme system, or following the phone's dark mode.

## Decisions

### 1. A class on the page and a second stylesheet
Field Mode adds the class `field` to the `<html>` element. `src/field.css` holds every Field Mode rule, each starting with `.field`. Normal mode cannot be affected, and students can read it on its own.

*Alternative:* turn all colors into CSS variables. Cleaner in the long run, but it touches every rule three days before the review.

### 2. Remembered in localStorage
A short script in `index.html` reads it before anything is drawn, so the light screen does not flash. IndexedDB is too slow for that. Reading and writing are wrapped, because a browser may refuse. It is a setting, not data, so it is not in backups.

### 3. One home screen for both modes
`Home` is used in both modes, so the options never change with the switch. An earlier version had a separate `FieldHome` with Voice Note and Location buttons. Voice notes and positions are still added on the screen after a photo, and in the form.

### 4. Sizes and contrast are tested, not judged by eye
A browser test visits each screen in both modes and measures every visible button. In Field Mode it also calculates the contrast of all visible text. A new small button then fails the test.

## Risks / Trade-offs

- [A dark screen can be harder to read in direct sunlight] → Contrast is high, and the switch is on the home screen. Compare outdoors on real phones.
- [Larger controls make the form longer] → Quick actions need no form; details can be added later in normal mode.
- [Touchscreens may not respond to some gloves at any size] → Test with the gloves a team member would use, and write down the result.
- [Larger remove buttons cover more of a small photo] → Photos are shown larger in Field Mode.

## Migration Plan

No data is converted. V1 and older backups can already read observations without a photo.
