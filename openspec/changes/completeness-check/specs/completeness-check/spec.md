# Spec Delta

## Purpose

Shows a researcher what an observation still lacks while they can still add it.

## ADDED Requirements

### Requirement: Completeness score
The app SHALL show each observation's score as a percentage, counting name, photo, location, field notes and the template's three fields equally. A GPS position or typed text SHALL count as location. Written text or a voice note SHALL count as field notes.

#### Scenario: Partly filled in
- **WHEN** an observation has a name, a photo and a GPS position only
- **THEN** its score is 43%

#### Scenario: Quick Capture without a template
- **WHEN** an observation has only a photo and no template
- **THEN** its score is 14%, and choosing a template does not lower it

### Requirement: Missing items
The form and each notebook card SHALL list what is missing. Tapping an item SHALL go to the place where it can be added.

#### Scenario: On the form
- **WHEN** the user taps a missing item on the form
- **THEN** the form scrolls to that field

#### Scenario: On a notebook card
- **WHEN** the user taps a missing item on a card
- **THEN** the observation opens at that field, or at the template list if it has no template

### Requirement: Never blocks saving
Missing items SHALL NOT prevent an observation from being saved.

#### Scenario: Saving an incomplete observation
- **WHEN** the user saves an observation that has only a name
- **THEN** it is saved without a further question
