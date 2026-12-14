# Spec Delta

## ADDED Requirements

### Requirement: Editing records
The app SHALL let the user change any detail of a saved observation, including its photos, voice notes and position. The creation time SHALL stay the same and the time of the change SHALL be recorded.

#### Scenario: Correcting a name
- **WHEN** the user edits an observation's name and saves
- **THEN** the notebook shows the new name in the same place in the list, marked as edited, and there is no second copy

#### Scenario: Leaving without saving
- **WHEN** the user changes an observation and leaves without saving
- **THEN** the saved observation is unchanged and the changes are kept as a draft

## MODIFIED Requirements

### Requirement: Deleting records
The app SHALL let the user delete one observation or all of them, and SHALL ask for confirmation first. Before deleting all, it SHALL say how many are not in a backup and offer to back up.

#### Scenario: Cancelling a delete
- **WHEN** the user taps Delete and then cancels
- **THEN** the observation is kept

#### Scenario: Deleting everything without a backup
- **WHEN** the user taps Clear all and some observations are not backed up
- **THEN** the app says how many, and offers to back up, delete everything or cancel

## REMOVED Requirements

### Requirement: JSON export
**Reason**: Replaced by the ZIP backup, which is smaller and holds photos and voice notes as ordinary files.
**Migration**: Use Back up in the notebook. JSON files from earlier versions cannot be restored; records on the device can be backed up again.
