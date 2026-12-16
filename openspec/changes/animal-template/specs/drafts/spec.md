# Spec Delta

## ADDED Requirements

### Requirement: One draft for all animals
The Animal template SHALL keep one draft, also when the type of animal changes. Reptile and Amphibian drafts from before this change SHALL stay available in the list of unfinished work and SHALL open in the Animal form with their type chosen.

#### Scenario: Leaving after choosing a type
- **WHEN** the user picks Animal, taps Reptile, enters a skin pattern, leaves, and picks Animal again
- **THEN** the form shows Reptile and the skin pattern

#### Scenario: Draft from before the update
- **WHEN** the app is updated while a Reptile draft with a photo and an Animal draft are unfinished
- **THEN** both are listed and can be finished and saved, with the photo
