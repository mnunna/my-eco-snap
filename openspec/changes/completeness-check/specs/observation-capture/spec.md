# Spec Delta

## MODIFIED Requirements

### Requirement: Illustrated templates
The app SHALL offer four templates: Plant, Animal, Reptile and Carbon Cycle. Each SHALL show its own artwork, five labeled fields and a field notes box. No template SHALL ask for the habitat twice.

#### Scenario: Choosing a template
- **WHEN** the user taps New Observation and picks Reptile
- **THEN** the form shows the reptile artwork and the fields Discovery name, Location, Skin pattern, Habitat and Movement

#### Scenario: Template without a habitat field
- **WHEN** the user picks Plant
- **THEN** the second field is Location / habitat
