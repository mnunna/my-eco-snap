# Spec Delta

## Purpose

Lets a researcher read, delete and export the observations stored on their device, and protects the records already there when the app is updated.

## ADDED Requirements

### Requirement: Notebook list
The app SHALL list every saved observation, newest first, with its details, position, notes, photos and playable voice notes.

#### Scenario: Reading a saved record
- **WHEN** the user opens Saved Records
- **THEN** each observation shows its template, name, date and everything that was entered

#### Scenario: Nothing saved yet
- **WHEN** there are no observations
- **THEN** the app explains how to start one

### Requirement: Deleting records
The app SHALL let the user delete one observation or all of them, and SHALL ask for confirmation first.

#### Scenario: Cancelling a delete
- **WHEN** the user taps Delete and then cancels
- **THEN** the observation is kept

### Requirement: JSON export
The app SHALL export all observations, including photos and voice notes, as one JSON file in the same format as V1.

#### Scenario: Exporting offline
- **WHEN** the user exports with no internet connection
- **THEN** `ecosnap-field-notebook.json` is downloaded with every observation and its media

### Requirement: Records survive the update from V1
Observations saved with V1 SHALL remain on the device, unchanged and readable, after the app updates.

#### Scenario: Updating a phone that has V1 records
- **WHEN** a device with V1 observations opens the new version at the same address
- **THEN** every observation is listed with its details, photos, voice notes and position

#### Scenario: Going back to V1
- **WHEN** V1 is put back at the same address
- **THEN** V1 can read all observations, including those saved by the new version
