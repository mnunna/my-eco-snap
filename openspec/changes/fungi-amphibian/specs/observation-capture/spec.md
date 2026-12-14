# Spec Delta

## MODIFIED Requirements

### Requirement: Illustrated templates
The app SHALL offer six templates: Plant, Animal, Reptile, Fungi, Amphibian and Carbon Cycle. Each SHALL show its own artwork, or a plain header and emoji where there is no artwork yet, five labeled fields and a field notes box. No template SHALL ask for the habitat twice. In Field Mode the artwork and emoji next to the fields SHALL be hidden, and the template's name SHALL be shown as text.

#### Scenario: Choosing a template
- **WHEN** the user taps New Observation and picks Reptile
- **THEN** the form shows the reptile artwork and the fields Discovery name, Location, Skin pattern, Habitat and Movement

#### Scenario: Template without a habitat field
- **WHEN** the user picks Plant
- **THEN** the second field is Location / habitat

#### Scenario: Field Mode
- **WHEN** the user picks Reptile for a waiting observation in Field Mode
- **THEN** the form shows the title "Reptile observation" and the same five fields and notes box, without artwork

#### Scenario: Fungi
- **WHEN** the user picks Fungi
- **THEN** the form has the fields Discovery name, Location / habitat, Growing on, Nearby tree and Specimen kept

#### Scenario: A frog that was heard
- **WHEN** the user picks Amphibian, taps Adult, Pond edge and Heard, enters a name and saves with no signal
- **THEN** the notebook shows all three answers
