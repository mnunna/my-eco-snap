# Spec Delta

## MODIFIED Requirements

### Requirement: Completeness score
The app SHALL show each observation's score as a percentage, counting name, photo, location, field notes and three template answers equally. A GPS position or typed text SHALL count as location. Written text or a voice note SHALL count as field notes. For an animal, the three answers SHALL be:
- Animal type, Behavior and Habitat in general
- Skin pattern, Habitat and Behavior for a reptile, where an earlier Movement answer counts as Behavior
- Life stage, Habitat and Seen or heard for an amphibian

#### Scenario: Partly filled in
- **WHEN** an observation has a name, a photo and a GPS position only
- **THEN** its score is 43%

#### Scenario: Quick Capture without a template
- **WHEN** an observation has only a photo and no template
- **THEN** its score is 14%, and choosing a template does not lower it

#### Scenario: Earlier complete reptile
- **WHEN** a reptile observation was 100% complete with a Movement answer before the update
- **THEN** it is still 100% complete

#### Scenario: Type not given
- **WHEN** an animal observation has no type
- **THEN** Animal type is listed as missing

#### Scenario: Earlier Animal observation that says Amphibian
- **WHEN** an observation saved with the old Animal template has the type "Amphibian", Behavior and Habitat
- **THEN** its score is the same as before the update, until it is edited and saved
