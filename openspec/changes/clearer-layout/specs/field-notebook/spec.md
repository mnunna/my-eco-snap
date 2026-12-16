# Spec Delta

## ADDED Requirements

### Requirement: Finding an observation
Records SHALL show each observation as a short row, newest first and grouped by day. The user SHALL be able to search the name, place, notes and answers, and to filter by category or unfinished work. Search and filter SHALL work together, without a connection.

#### Scenario: Searching
- **WHEN** the user types several words
- **THEN** only observations that contain every word are shown

### Requirement: One page per observation
Tapping a row SHALL open everything about that observation, with ways to edit and delete it. Going back SHALL return to the same row, search and filter.

#### Scenario: Coming back
- **WHEN** the user opens an observation from a filtered list and goes back
- **THEN** the list has the same filter and shows that observation

### Requirement: Backup has its own screen
Home SHALL lead to a screen for backing up and restoring, and SHALL say how many observations are not backed up.

#### Scenario: Something is not backed up
- **WHEN** two observations are not in a backup
- **THEN** the button on Home says two
