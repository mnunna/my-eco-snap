# Spec Delta

## Purpose

Makes EcoSnap usable with gloves, wet hands and low light, by giving every control a comfortable size and offering a simpler, larger, high-contrast mode.

## ADDED Requirements

### Requirement: Comfortable controls
Every button, and every link that stands on its own, SHALL be at least 44 px tall and 44 px wide on every screen. The browser's own sound player is excepted.

#### Scenario: Small controls from V1
- **WHEN** the user opens a form with a photo, a voice note and a position
- **THEN** the GPS, gallery, remove photo, delete voice note and remove position buttons are each at least 44 px tall and wide, and none overlap

### Requirement: Field Mode switch
The home screen SHALL have a switch that turns Field Mode on and off at once, without losing anything. It SHALL say whether Field Mode is on, also to a screen reader.

#### Scenario: Switching on
- **WHEN** the user turns on Field Mode, with or without internet
- **THEN** the home screen changes at once, and every other screen opened afterwards is in Field Mode

#### Scenario: Switching off
- **WHEN** the user turns Field Mode off
- **THEN** the normal home screen returns, and all observations and drafts are still there

### Requirement: Field Mode is remembered
The app SHALL remember the choice on the device and SHALL open in that mode without showing the other one first.

#### Scenario: Reopening in airplane mode
- **WHEN** Field Mode is on and the app is closed and reopened with no connection
- **THEN** it opens in Field Mode

#### Scenario: The choice cannot be stored
- **WHEN** the browser refuses to store the choice
- **THEN** Field Mode still works until the app is closed, and no error is shown

### Requirement: Larger controls in Field Mode
In Field Mode, every button and text box SHALL be at least 64 px tall. Content SHALL fit the width of a 320 px screen without scrolling sideways.

#### Scenario: Filling in a form
- **WHEN** the user opens any template in Field Mode
- **THEN** its text boxes and buttons are at least 64 px tall, and labels are not cut off

### Requirement: High contrast in Field Mode
In Field Mode, the app SHALL show light text on a dark background, with a contrast of at least 7 to 1 for text. Decorative art SHALL be hidden.

#### Scenario: Reading a saved record
- **WHEN** the user opens the notebook in Field Mode
- **THEN** all text, including tags, warnings and the completeness line, has a contrast of at least 7 to 1

### Requirement: Field Mode home screen
In Field Mode, the home screen SHALL show four actions first: Quick Photo, Voice Note, Location and Saved Records. Below them it SHALL show only unfinished drafts, observations that need details, the offline button while it is needed, and the switch.

#### Scenario: Four actions on one screen
- **WHEN** the user opens the home screen in Field Mode on a 375 by 667 px screen
- **THEN** all four actions are visible without scrolling

#### Scenario: Work is waiting
- **WHEN** there is an unfinished draft
- **THEN** it is listed below the four actions and can be continued
