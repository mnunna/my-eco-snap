# Spec Delta

## Purpose

Lets a researcher record what they found using an illustrated template, with photos, voice notes and a GPS position, with or without internet.

## ADDED Requirements

### Requirement: Illustrated templates
The app SHALL offer four templates: Plant, Animal, Reptile and Carbon Cycle. Each SHALL show its own artwork, five labeled fields and a field notes box.

#### Scenario: Choosing a template
- **WHEN** the user taps New Observation and picks Reptile
- **THEN** the form shows the reptile artwork and the fields Discovery name, Location / habitat, Skin pattern, Habitat and Movement

### Requirement: Saving an observation
The app SHALL save an observation on the device when it has a discovery name, and SHALL confirm that it was saved.

#### Scenario: Saving with a name only
- **WHEN** the user enters only a discovery name and saves
- **THEN** the observation is stored with the time it was created, and a confirmation is shown

#### Scenario: Saving without a name
- **WHEN** the user saves with the discovery name empty
- **THEN** nothing is stored, and the name field is highlighted and focused

#### Scenario: Device storage is full
- **WHEN** saving fails
- **THEN** the app says so and the form keeps everything the user entered

### Requirement: Photos
The user SHALL be able to add several photos from the camera or the gallery, preview them, and remove them before saving. Large photos SHALL be reduced to at most 1600 pixels on the longest side.

#### Scenario: Adding a large photo
- **WHEN** the user adds a 4000 by 3000 pixel photo
- **THEN** a preview appears and the stored photo is 1600 by 1200 pixels

### Requirement: Voice notes
The user SHALL be able to record, play and delete voice notes on the form.

#### Scenario: Recording a note
- **WHEN** the user taps Record and then Stop
- **THEN** the clip appears on the form with its length and a player

#### Scenario: Saving while recording
- **WHEN** the user saves while a recording is running
- **THEN** the app asks them to stop the recording first, and nothing is lost

#### Scenario: Microphone refused
- **WHEN** the user refuses microphone access
- **THEN** the app explains the problem and the rest of the form still works

### Requirement: GPS position
The user SHALL be able to attach the device position, with its accuracy, without an internet connection.

#### Scenario: Position found
- **WHEN** the user taps GPS and a position is found
- **THEN** the coordinates and accuracy are shown, and an empty location field is filled in

#### Scenario: Position unavailable
- **WHEN** access is refused or no position is found within 30 seconds
- **THEN** the app explains why, and the observation can still be saved
