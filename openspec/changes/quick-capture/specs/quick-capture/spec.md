# Spec Delta

## Purpose

Lets a researcher save a photo in seconds, before an animal leaves, and add the details when there is time.

## ADDED Requirements

### Requirement: Photo first
The home screen SHALL have a Quick Capture button that opens the camera directly. The app SHALL save the observation with its time as soon as the photo is taken, without asking for anything else.

#### Scenario: Capturing
- **WHEN** the user taps Quick Capture and takes a photo, with or without internet
- **THEN** the observation is stored on the device and a confirmation shows the photo

#### Scenario: Camera cancelled
- **WHEN** the user closes the camera without taking a photo
- **THEN** nothing is stored and the same screen is shown

#### Scenario: Saving fails
- **WHEN** the device has no room for the photo
- **THEN** the app says that the photo was not saved

### Requirement: Position added later
After saving, the app SHALL look for the device position and add it to the observation, also when the user has moved to another screen.

#### Scenario: Position arrives
- **WHEN** a position is found after the observation was saved
- **THEN** it is added, and nothing else in the observation changes

#### Scenario: No position
- **WHEN** access is refused or no position is found within 30 seconds
- **THEN** the observation is kept, marked "No position", and the user can try again

### Requirement: Voice note in one tap
After a capture, the user SHALL be able to record a voice note for that observation with one tap.

#### Scenario: Leaving while recording
- **WHEN** the user goes to another screen while recording
- **THEN** the recording stops and is kept with the observation

### Requirement: Adding details later
An observation without a template or a name SHALL be marked Needs details. The home screen SHALL show how many are waiting.

#### Scenario: Filling in a quick capture
- **WHEN** the user opens an observation that needs details, chooses a template, enters a name and saves
- **THEN** the same observation holds the details, photo, voice notes and original time, and is no longer marked

#### Scenario: Position arrives while the form is open
- **WHEN** a position is found while the user is filling in the details, and they save
- **THEN** the saved observation has both the details and the position
