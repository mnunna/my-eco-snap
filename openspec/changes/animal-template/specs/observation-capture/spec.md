# Spec Delta

## MODIFIED Requirements

### Requirement: Illustrated templates
The app SHALL offer four templates: Plant, Animal, Fungi and Carbon Cycle. Each SHALL show its icon and name, an icon for each question, and a field notes box. No template SHALL ask for the habitat twice.

#### Scenario: Choosing a template
- **WHEN** the user taps New Observation
- **THEN** the list shows Plant, Animal, Fungi and Carbon Cycle, and not Reptile or Amphibian

#### Scenario: Template without a habitat field
- **WHEN** the user picks Plant
- **THEN** the second field is Location / habitat

#### Scenario: Fungi
- **WHEN** the user picks Fungi
- **THEN** the form has the fields Discovery name, Location / habitat, Growing on, Nearby tree and Specimen kept

### Requirement: Count
Every template except Carbon Cycle SHALL have an optional count. It SHALL start empty.

#### Scenario: Counting
- **WHEN** the user taps + twice and saves
- **THEN** the notebook shows Count: 2

#### Scenario: Not counted
- **WHEN** the user leaves the count empty
- **THEN** the observation is saved without a count, and its completeness score does not change

## ADDED Requirements

### Requirement: Questions follow the type of animal
The Animal form SHALL ask Animal type before its other animal questions, with the answers Bird, Mammal, Insect, Fish, Reptile and Amphibian to tap. It SHALL always ask Behavior and Habitat. It SHALL also ask Skin pattern for a reptile, and Life stage and Seen or heard for an amphibian. The questions SHALL change at once, with or without a connection.

#### Scenario: A reptile
- **WHEN** the user picks Animal and taps Reptile
- **THEN** Skin pattern appears below Behavior and Habitat

#### Scenario: A frog that was heard
- **WHEN** the user picks Animal, taps Amphibian, Adult, Pond edge and Heard, enters a name and saves with no signal
- **THEN** the notebook shows all four answers

#### Scenario: A bird
- **WHEN** the user taps Bird
- **THEN** the form asks only Behavior and Habitat after the type

#### Scenario: Another type
- **WHEN** the user types "Spider" as the type and saves
- **THEN** the form asks Behavior and Habitat, and "Spider" is saved

#### Scenario: Type not known
- **WHEN** the user leaves Animal type empty and saves
- **THEN** the observation is saved

### Requirement: Changing the type keeps answers
When the type changes, answers to questions that are still asked SHALL stay. Answers to questions that are no longer asked SHALL be hidden, and SHALL return when the user goes back to that type. A new observation SHALL be saved without the hidden answers.

#### Scenario: Wrong type tapped
- **WHEN** the user taps Reptile, fills in Habitat and Skin pattern, taps Amphibian and then Reptile again
- **THEN** both answers are there

#### Scenario: Saved as another type
- **WHEN** the user fills in Skin pattern for a reptile, changes the type of this new observation to Amphibian and saves
- **THEN** the saved observation is an amphibian and has no skin pattern

### Requirement: Earlier animal observations
Reptile and amphibian observations from before this change, also from V1 or a restored backup, SHALL open in the Animal form with their type chosen. The update SHALL NOT change them. Every answer a saved observation already has SHALL stay until the user clears it, also when its type does not ask that question.

#### Scenario: Editing an old reptile
- **WHEN** the user opens an earlier reptile observation that has Movement "Climbing"
- **THEN** the Animal form shows Reptile and Movement "Climbing", and saving keeps both

#### Scenario: Correcting the type of a saved observation
- **WHEN** the user changes a saved reptile with a skin pattern to Amphibian
- **THEN** the skin pattern is still shown and can be cleared
