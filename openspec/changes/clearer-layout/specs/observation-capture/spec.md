# Spec Delta

## ADDED Requirements

### Requirement: Photo and save within reach
The form SHALL start with photo, voice and GPS, and its save button SHALL stay in view while scrolling.

#### Scenario: Long form
- **WHEN** the user is anywhere in the form
- **THEN** the save button can be tapped without scrolling

### Requirement: No list of missing details on an empty form
The completeness check SHALL appear once something has been entered.

#### Scenario: Opening a new form
- **WHEN** the user opens a form and has not entered anything
- **THEN** it does not say that details are missing
