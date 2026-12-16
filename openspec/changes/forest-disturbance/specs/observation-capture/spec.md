# Spec Delta

## MODIFIED Requirements

### Requirement: Illustrated templates
The app SHALL offer five templates: Plant, Animal, Fungi, Carbon Cycle and Forest Disturbance. Each SHALL show its icon and name, an icon for each question, and a field notes box. No template SHALL ask for the habitat twice.

#### Scenario: Choosing a template
- **WHEN** the user taps New Observation
- **THEN** the list shows Plant, Animal, Fungi, Carbon Cycle and Forest Disturbance

#### Scenario: Template without a habitat field
- **WHEN** the user picks Plant
- **THEN** the second field is Location / habitat

#### Scenario: Fungi
- **WHEN** the user picks Fungi
- **THEN** the form has the fields Discovery name, Location / habitat, Growing on, Nearby tree and Specimen kept

### Requirement: Count
Every template except Carbon Cycle and Forest Disturbance SHALL have an optional count. It SHALL start empty.

#### Scenario: Counting
- **WHEN** the user taps + twice and saves
- **THEN** the notebook shows Count: 2

#### Scenario: Not counted
- **WHEN** the user leaves the count empty
- **THEN** the observation is saved without a count, and its completeness score does not change

## ADDED Requirements

### Requirement: Forest Disturbance
The Forest Disturbance form SHALL ask Disturbance type, Area affected and Stage, each with answers to tap. The user SHALL be able to type any other answer or leave it empty.

#### Scenario: A clearing
- **WHEN** the user picks Forest Disturbance, taps Cut trees, About a tennis court and Fresh, enters a name and saves with no signal
- **THEN** the notebook shows all three answers

#### Scenario: Cause not known
- **WHEN** the user leaves Disturbance type empty and saves
- **THEN** the observation is saved, and Disturbance type is listed as missing

### Requirement: Safety note
The Forest Disturbance form SHALL say, before its questions, to stay away from active cutting or fire and not to photograph people. The note SHALL NOT need a tap and SHALL be readable in Glove Mode.

#### Scenario: Opening the form
- **WHEN** the user opens the Forest Disturbance form
- **THEN** the note is shown, and the form can be used at once
