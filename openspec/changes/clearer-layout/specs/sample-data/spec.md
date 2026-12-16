# Spec Delta

## ADDED Requirements

### Requirement: Offered when empty, managed in Settings
Empty Records and Dashboard screens SHALL offer sample data. Settings SHALL load, reset and remove it. While it is loaded, Records and the Dashboard SHALL say so in one line.

#### Scenario: Empty app
- **WHEN** the user opens Records without any observations
- **THEN** one tap loads sample data

### Requirement: Not part of the backup reminder
Sample observations SHALL NOT be counted as not backed up. The backup screen SHALL say when the file will include them.

#### Scenario: One real observation and samples
- **WHEN** sample data is loaded and one real observation is not backed up
- **THEN** the reminder says one
