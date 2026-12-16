# Spec Delta

## ADDED Requirements

### Requirement: Type of animal in the spreadsheet
Every animal observation SHALL have `Animal` in the column `ecosnapTemplate` and its type in the column `animalType`, also reptiles and amphibians from before this change. The columns for earlier answers, such as Movement, SHALL stay.

#### Scenario: A reptile from V1
- **WHEN** the user exports a V1 reptile observation with Movement "Climbing"
- **THEN** its row has `Animal`, `Reptile` and "Climbing" in their columns
