# Spec Delta

## MODIFIED Requirements

### Requirement: Connection and offline status
Every screen SHALL show one label: OFFLINE with no connection, "Ready for offline" when connected and saved, or ONLINE when connected and not saved. Until the app is saved, the home screen SHALL let the user save it with one tap. The app SHALL say it is ready only when every app file is saved and the service worker that opens them is running.

#### Scenario: Losing the connection
- **WHEN** the connection drops while the app is open
- **THEN** the status changes to OFFLINE without a reload, and a message says whether the app keeps working

#### Scenario: Preparing for the field
- **WHEN** the user taps "Save for offline" while online
- **THEN** all app files are stored, progress is shown, and the app then says it is ready

#### Scenario: Download interrupted
- **WHEN** the download fails
- **THEN** the app says why, does not say it is ready, and offers another try

#### Scenario: Not saved and no connection
- **WHEN** the app is not saved and there is no connection
- **THEN** the app says that internet is needed once

#### Scenario: Updated while open
- **WHEN** a new version replaces the saved files while the app is open, and the user moves between screens
- **THEN** the app checks the new version's files, and still says it is ready

## ADDED Requirements

### Requirement: Opens with a weak signal
When a saved page gets no answer from the network, the app SHALL open the saved copy within about 4 seconds.

#### Scenario: One bar of signal
- **WHEN** the user opens the saved app and the network does not answer
- **THEN** the saved app opens
