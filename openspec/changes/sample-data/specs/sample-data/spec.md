# Spec Delta

## Purpose

Made-up observations to test and demonstrate every screen, kept apart from real ones.

## ADDED Requirements

### Requirement: Loading sample data
The app SHALL add made-up observations that cover every template in one tap, with or without a connection. Loading SHALL NOT change real observations.

#### Scenario: No signal
- **WHEN** the user taps Load sample data without a connection
- **THEN** the sample observations are in the notebook, with their photos and voice note

### Requirement: Labeled
Each sample observation SHALL be labeled in the notebook, also after it is edited. The notebook and dashboard SHALL say that sample data is loaded.

### Requirement: Reset and remove
The app SHALL put the sample observations back as they were, or remove them all, in one tap.

#### Scenario: Removing
- **WHEN** the user removes sample data
- **THEN** only the real observations are left

### Requirement: Labeled in exports
Backups and spreadsheets SHALL include sample observations and label each one. The label SHALL remain after restoring.

#### Scenario: Real and sample observations together
- **WHEN** the user backs up while sample data is loaded
- **THEN** the first spreadsheet column says for every row whether it is sample data

#### Scenario: Only real observations
- **WHEN** no sample data is loaded
- **THEN** the spreadsheet has no such column
