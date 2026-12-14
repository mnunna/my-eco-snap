# Spec Delta

## Purpose

Lets people open EcoSnap from a QR code and lets the team count how many people tried it, without collecting observation data.

## ADDED Requirements

### Requirement: Share page
The app SHALL provide a page at `/share` with a QR code for myecosnap.com and instructions for iPhone and Android.

#### Scenario: Existing QR codes
- **WHEN** someone scans a printed EcoSnap QR code
- **THEN** the app opens

### Requirement: Visit counting
The app SHALL report each online opening with a random device ID, the link source and whether the app is installed. It SHALL NOT send observation data. Counting SHALL never interrupt the app.

#### Scenario: Returning visitor after the update
- **WHEN** a device already counted by V1 opens the new version
- **THEN** it keeps the same device ID and is not counted as a new person

#### Scenario: Counter unavailable
- **WHEN** the visit cannot be reported
- **THEN** the app works normally and shows no error

### Requirement: Live counter page
The app SHALL keep the live counter page at `/stats`.

#### Scenario: Opening the counter
- **WHEN** someone opens `/stats` online
- **THEN** it shows the number of people and total opens
