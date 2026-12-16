# Spec Delta

## Purpose

Options that are needed now and then, kept away from the observations.

## ADDED Requirements

### Requirement: One place for options
Settings SHALL be reachable from every screen and hold glove mode, theme, offline copy, sharing, backup, sample data and deleting all observations. Opening it SHALL NOT lose anything typed in a form.

#### Scenario: From a form
- **WHEN** the user opens Settings while filling in a form, and goes back
- **THEN** the form still has what was typed

### Requirement: Deleting everything asks first
Before deleting all observations, the app SHALL say how many are not in a backup and offer to back up.

#### Scenario: Not backed up
- **WHEN** the user taps Delete all observations while some are not in a backup
- **THEN** the app says how many will be lost, and nothing is deleted until the user confirms
