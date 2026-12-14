# Spec Delta

## MODIFIED Requirements

### Requirement: Saving an observation
The app SHALL save an observation on the device when it has a discovery name, and SHALL confirm that it was saved. An observation that was stored without a name SHALL be allowed to stay without one.

#### Scenario: Saving with a name only
- **WHEN** the user enters only a discovery name and saves
- **THEN** the observation is stored with the time it was created, and a confirmation is shown

#### Scenario: Saving without a name
- **WHEN** the user saves a new observation, or one that had a name, with the discovery name empty
- **THEN** nothing is stored, and the name field is highlighted and focused

#### Scenario: Completing a quick capture without a name
- **WHEN** the user fills in other details of a quick capture and saves without a name
- **THEN** the details are stored and the observation is still marked Needs details

#### Scenario: Device storage is full
- **WHEN** saving fails
- **THEN** the app says so and the form keeps everything the user entered
