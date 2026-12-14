# Spec Delta

## Purpose

Lets a researcher keep a copy of every observation outside the browser and load it back, so a lost phone or cleared browser does not mean lost data.

## ADDED Requirements

### Requirement: Backup file
The app SHALL save all observations, with their photos and voice notes, as one dated ZIP file, with or without a connection. Photos and voice notes in it SHALL be ordinary files that open without the app.

#### Scenario: Backing up
- **WHEN** the user taps Back up
- **THEN** a file containing every observation is downloaded, and the app asks whether it was saved

### Requirement: Backup status
The app SHALL show which observations are not in a backup. An observation counts as backed up only after the user confirms the file was saved, and stops counting when it is edited.

#### Scenario: File not saved
- **WHEN** the user backs up and answers that the file was not saved
- **THEN** the observations still show as not backed up

#### Scenario: Editing after a backup
- **WHEN** a backed-up observation is edited
- **THEN** it shows as not backed up again

### Requirement: Restoring
The app SHALL load observations from a backup file. It SHALL show what it found before changing anything.

#### Scenario: New phone
- **WHEN** the user restores a backup on a device with no observations
- **THEN** every observation returns with its details, photos, voice notes and position

#### Scenario: Observation already on the device
- **WHEN** the file contains an observation that is on the device in the same version
- **THEN** it is skipped and no copy is made

#### Scenario: Different version on the device
- **WHEN** the file contains a different version of an observation on the device
- **THEN** the device's version is kept unless the user chooses to replace it

### Requirement: Damaged or wrong files
The app SHALL NOT change any stored observation when a file cannot be read. It SHALL report observations in a file that it cannot restore.

#### Scenario: Not a backup file
- **WHEN** the user chooses a file that is not an EcoSnap backup
- **THEN** the app says so and the notebook is unchanged

#### Scenario: Newer backup
- **WHEN** the file was made by a version of the app with a newer backup format
- **THEN** the app says so and the notebook is unchanged

#### Scenario: One damaged observation
- **WHEN** one observation in a file is damaged
- **THEN** the app says how many cannot be restored and offers to restore the others
