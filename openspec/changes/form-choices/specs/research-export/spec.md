# Spec Delta

## ADDED Requirements

### Requirement: Count column
The observations spreadsheet SHALL contain the count in the Darwin Core column `individualCount`.

#### Scenario: Not counted
- **WHEN** an observation has no count
- **THEN** the cell is empty, not 0 or 1
