# Spec Delta

## Purpose

Keeps EcoSnap usable in the field with no signal, installable from the browser, and able to update itself without losing data.

## ADDED Requirements

### Requirement: Works offline after one visit
After one complete visit with a connection, the app SHALL open and run with no connection, including capture, the notebook, all template artwork and the Share page.

#### Scenario: Reopening in airplane mode
- **WHEN** the user has opened the app once online, then reopens it in airplane mode
- **THEN** the app opens, and an observation can be saved and read back

#### Scenario: Share page offline
- **WHEN** the user opens the Share page with no connection
- **THEN** the QR code is shown

### Requirement: Connection and offline status
The app SHALL always show whether it is online or offline. The Offline Mode screen SHALL show whether the app is saved for offline use and how many records are on the device.

#### Scenario: Losing the connection
- **WHEN** the connection drops while the app is open
- **THEN** the status changes to OFFLINE without a reload

#### Scenario: Preparing for the field
- **WHEN** the user taps "Make app available offline" while online
- **THEN** all app files are stored and the screen shows that the app is ready

### Requirement: Installable
The app SHALL provide what iPhone Safari and Android Chrome need to add it to the home screen and open it full screen.

#### Scenario: Opening from the home screen
- **WHEN** the user opens the installed app
- **THEN** it opens full screen, without the browser address bar

### Requirement: Updates without reinstalling
A device running V1, or an earlier version of this app, SHALL get the new version by opening the app with a connection.

#### Scenario: Updating from V1
- **WHEN** a device with V1 saved for offline use opens the new version online
- **THEN** the new version is shown, and it also works on the next offline launch
