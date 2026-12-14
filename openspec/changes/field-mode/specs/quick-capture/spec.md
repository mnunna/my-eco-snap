# Spec Delta

## ADDED Requirements

### Requirement: Voice note first
In Field Mode, the Voice Note button SHALL start recording with one tap and stop with the next. The app SHALL then save a new observation with the voice note and the time recording started, and look for its position.

#### Scenario: Recording from the home screen
- **WHEN** the user taps Voice Note, speaks, and taps Stop
- **THEN** a new observation holds the voice note, is marked Needs details, and a confirmation is shown

#### Scenario: Leaving while recording
- **WHEN** the user opens Saved Records or turns Field Mode off while recording
- **THEN** the recording stops and is saved as a new observation, and the user stays where they went

#### Scenario: Microphone refused
- **WHEN** the user refuses microphone access
- **THEN** the app explains the problem and nothing is stored

#### Scenario: Saving fails
- **WHEN** the device has no room for the voice note
- **THEN** the app says that the voice note was not saved

### Requirement: Location first
In Field Mode, the Location button SHALL look for the device position and, when it is found, save a new observation with the position and the time of the tap.

#### Scenario: Position found
- **WHEN** the user taps Location and a position is found, with or without internet
- **THEN** a new observation holds the position and its accuracy, is marked Needs details, and a confirmation is shown

#### Scenario: Position found during another capture
- **WHEN** the position is found while the camera is open or a voice note is being recorded
- **THEN** the observation is saved, and the photo or recording is not interrupted

#### Scenario: No position
- **WHEN** access is refused or no position is found within 30 seconds
- **THEN** nothing is stored, the app says why, and the user can try again

#### Scenario: Moving on while waiting
- **WHEN** the user opens another screen before the position is found
- **THEN** the observation is still saved when it arrives, and the user stays where they went

### Requirement: One action at a time
While a voice note is being recorded on the home screen, the Quick Photo and Location buttons SHALL be disabled.

#### Scenario: Recording
- **WHEN** a voice note is being recorded
- **THEN** only Stop, and leaving the screen, end the recording
