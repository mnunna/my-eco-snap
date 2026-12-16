# Spec Delta

## MODIFIED Requirements

### Requirement: Observations by category
The dashboard SHALL show a bar with its number for each template, and for observations without one. Bars SHALL start at zero. Below Animal it SHALL show the number for each type of animal that has observations. Animals with another type or none SHALL be counted together as Other animals.

#### Scenario: Animals
- **WHEN** there are two birds, one reptile and one animal without a type
- **THEN** Animal shows 4, and below it Bird shows 2, Reptile 1 and Other animals 1

#### Scenario: Opening a category
- **WHEN** the user taps Animal
- **THEN** the notebook shows all animals, including reptiles and amphibians

#### Scenario: Opening a type
- **WHEN** the user taps Reptile below Animal
- **THEN** the notebook shows only reptile observations
