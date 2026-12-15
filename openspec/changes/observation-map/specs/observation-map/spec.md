# Spec Delta

## Purpose

Shows where observations were made, inside the page, with or without a connection.

## ADDED Requirements

### Requirement: Map inside the page
Saved Records and the Dashboard SHALL have a button that shows and hides a map section in the same page. The map SHALL show a pin for every listed observation with a position, and start zoomed to fit them all.

#### Scenario: From the dashboard
- **WHEN** the user taps Show map on the dashboard
- **THEN** pins for all observations with a position appear in the same page

#### Scenario: One category
- **WHEN** the notebook shows only reptiles and the user taps Show map
- **THEN** only reptiles have a pin

#### Scenario: Records without a position
- **WHEN** some listed observations have no position
- **THEN** the map says how many are not shown

### Requirement: Own zoom
The map SHALL have zoom in and zoom out buttons, and SHALL be movable without moving or zooming the page. The page SHALL remain scrollable past the map.

#### Scenario: Zooming in
- **WHEN** the user taps zoom in
- **THEN** the map shows a smaller area and the page keeps its size

### Requirement: Opening an observation
Tapping a pin SHALL show a summary with a button that goes to the observation in Saved Records. Every observation SHALL be reachable when pins overlap.

#### Scenario: Two finds at one spot
- **WHEN** two observations have the same position and the user taps the pin
- **THEN** the summary says there are two, and the user can step to the other one

#### Scenario: A weak position
- **WHEN** an observation's accuracy is worse than 50 meters
- **THEN** its pin looks different and the summary says the position is weak

### Requirement: Background only with a connection
With a connection, the map SHALL show a credited online background. Without one, the same pins SHALL show on a plain grid with a scale bar and a note. Map images SHALL NOT be saved by the app. The user SHALL be able to turn the background off, and then nothing SHALL be requested from the map provider.

#### Scenario: No signal
- **WHEN** the user opens the map with no connection
- **THEN** all pins, the grid and the scale bar are shown, and a note says the background needs a connection

#### Scenario: Background turned off
- **WHEN** the user turns the background off and opens the map again later
- **THEN** it is still off and the map provider is not contacted
