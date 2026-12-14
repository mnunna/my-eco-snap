# Spec Delta

## Purpose

Lets a researcher open their observations in an ordinary spreadsheet program, with standard column names, so nothing has to be typed in again at the lab.

## ADDED Requirements

### Requirement: Spreadsheet in the backup file
The backup file SHALL contain a spreadsheet with one row for each observation that is not a Carbon Cycle observation, with or without a connection. The notebook SHALL say that the file contains it.

#### Scenario: Opening it at the lab
- **WHEN** the user opens `observations.csv` from the backup in a spreadsheet program
- **THEN** each observation is one row under named columns, and letters such as é and ñ are correct

#### Scenario: Text with commas, quotes and line breaks
- **WHEN** the notes contain commas, quotation marks or several lines
- **THEN** they stay together in one cell

#### Scenario: Restoring
- **WHEN** the user restores a backup that contains spreadsheets
- **THEN** every observation returns as before, and changes made to the spreadsheet are ignored

### Requirement: Standard columns
The spreadsheet SHALL use Darwin Core names for the date, coordinates, accuracy, name, locality, habitat, behavior, notes and media. Fields that exist only in EcoSnap SHALL have their own columns.

#### Scenario: The typed name
- **WHEN** an observation has a name
- **THEN** it is in the column `verbatimIdentification`, because it may not be a scientific name

#### Scenario: Details are missing
- **WHEN** an observation has no name, template or position
- **THEN** it still has a row, with those cells empty and a column saying that it needs details

### Requirement: Media can be found
Each row SHALL list the file names of its photos and voice notes as they are in the same ZIP.

#### Scenario: Finding a photo
- **WHEN** a row lists `photos/1-tree-fern-1.jpg`
- **THEN** that file is in the ZIP and is a photo of that observation

### Requirement: Carbon Cycle observations
Carbon Cycle observations SHALL be in a separate spreadsheet with their own columns. A spreadsheet without rows SHALL be left out.

#### Scenario: Only plants
- **WHEN** there are no Carbon Cycle observations
- **THEN** the file has no `carbon-cycle.csv`

### Requirement: Text is never run as a formula
Text that a spreadsheet program would run as a formula SHALL be written so that it is shown as text.

#### Scenario: Notes that start with an equals sign
- **WHEN** the notes are `=1+1`
- **THEN** the cell shows the text, not 2
