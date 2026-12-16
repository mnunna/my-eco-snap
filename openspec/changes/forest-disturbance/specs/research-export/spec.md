# Spec Delta

## MODIFIED Requirements

### Requirement: Spreadsheet in the backup file
The backup file SHALL contain a spreadsheet with one row for each observation that is not a Carbon Cycle or Forest Disturbance observation, with or without a connection. The backup screen SHALL say that the file contains it.

#### Scenario: Opening it at the lab
- **WHEN** the user opens `observations.csv` from the backup in a spreadsheet program
- **THEN** each observation is one row under named columns, and letters such as é and ñ are correct

#### Scenario: Text with commas, quotes and line breaks
- **WHEN** the notes contain commas, quotation marks or several lines
- **THEN** they stay together in one cell

#### Scenario: Restoring
- **WHEN** the user restores a backup that contains spreadsheets
- **THEN** every observation returns as before, and changes made to the spreadsheet are ignored

## ADDED Requirements

### Requirement: Forest Disturbance observations
Forest Disturbance observations SHALL be in a separate spreadsheet, `forest-disturbance.csv`, with their own columns. It SHALL be left out when it has no rows.

#### Scenario: Both kinds
- **WHEN** the user exports a bird and a clearing
- **THEN** the bird is only in `observations.csv` and the clearing only in `forest-disturbance.csv`

#### Scenario: No disturbances
- **WHEN** there are no Forest Disturbance observations
- **THEN** the file has no `forest-disturbance.csv`
