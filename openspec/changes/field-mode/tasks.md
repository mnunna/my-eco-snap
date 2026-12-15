# Tasks

## 1. Comfortable controls in normal mode

- [x] 1.1 Add a browser test that visits every screen and lists buttons and standalone links under 44 px; verify it fails on today's GPS, gallery, remove and delete buttons
- [x] 1.2 Enlarge them, also the Back link on the Share page; verify the test passes at 320 and 390 px wide, nothing overlaps, and the four templates still look right in screenshots

## 2. Field Mode

- [x] 2.1 Add the remembered setting and the switch; verify on, off, reopening with no internet, and a browser that refuses to store it
- [x] 2.2 Add `src/field.css` for all screens, with larger controls, dark colors and no artwork; verify 64 px controls, 7 to 1 contrast and no sideways scrolling at 320 px with the browser test

## 3. Field Mode home screen

- [x] 3.1 Add the four-action home screen, with drafts, waiting observations and the offline button below; verify all four actions are visible at 375 by 667 px and a draft can be continued
- [x] 3.2 Add Voice Note first; verify Stop, leaving while recording, a refused microphone, a full device, and that the other captures are disabled while recording
- [x] 3.3 Add Location first; verify found, refused, moving on while waiting, a position that arrives during a recording, and that nothing is stored without a position
- [x] 3.4 Show the right title after a photo or voice note, and the right icon in the notebook; verify a backup round trip of an observation without a photo
- [x] 3.5 Replace the four-action home screen, Voice Note first and Location first (3.1 to 3.3) with the normal home screen; verify both modes show the same options

## 4. Whole-app checks

- [x] 4.1 Run the V1 upgrade test and all earlier tests in Chromium and WebKit
- [ ] 4.2 On a real iPhone and a real Android phone, in airplane mode: turn on Field Mode, take a Quick Capture, reopen the app, and fill in the details of one observation
- [ ] 4.3 With gloves on, time the same task in normal mode and Field Mode, and write the real numbers in `docs/story.md`

## Workflow follow-up

- Archive `react-foundation`, `protect-field-data`, `quick-capture` and `completeness-check` first, then this change.
