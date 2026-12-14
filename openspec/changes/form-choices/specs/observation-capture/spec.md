# Spec Delta

## ADDED Requirements

### Requirement: Answers to tap
The form SHALL offer answers to tap for Leaf shape, Animal type, Behavior, Movement and Observation type. The user SHALL be able to type any other answer.

#### Scenario: Tapping an answer
- **WHEN** the user taps Feeding under Behavior
- **THEN** the field contains Feeding, and tapping it again clears the field

#### Scenario: Typing another answer
- **WHEN** the user types "Feeding on nectar"
- **THEN** the answers are hidden, and the typed words are saved

### Requirement: Count
Plant, Animal and Reptile observations SHALL have an optional count. It SHALL start empty.

#### Scenario: Counting
- **WHEN** the user taps + twice and saves
- **THEN** the notebook shows Count: 2

#### Scenario: Not counted
- **WHEN** the user leaves the count empty
- **THEN** the observation is saved without a count, and its completeness score does not change

### Requirement: Automatic position
When a new observation is saved without a position, the app SHALL save it first and then look for the position. It SHALL NOT do so for a draft from earlier, an edited observation, or a position the user removed.

#### Scenario: Position arrives later
- **WHEN** the user saves a new observation without tapping GPS
- **THEN** it is stored at once, and the position is added when it is found, also on another screen

#### Scenario: Draft finished later
- **WHEN** the user returns to a draft and saves it without a position
- **THEN** no position is added, and the user can add one with a button
