# Spec Delta

## Purpose

Shows at a glance what has been found and what still needs attention, calculated on the device from the stored observations.

## ADDED Requirements

### Requirement: Totals
The dashboard SHALL show the number of observations, of different names, of observations that need details and of observations not in a backup, with or without a connection.

#### Scenario: The same name written differently
- **WHEN** three observations are named "Tree fern", "tree fern" and " Tree  Fern "
- **THEN** they count as one name

#### Scenario: Something needs attention
- **WHEN** the user taps the number that need details
- **THEN** the notebook shows only those

#### Scenario: Nothing recorded yet
- **WHEN** there are no observations
- **THEN** the dashboard says so and shows no empty charts

### Requirement: Observations by category
The dashboard SHALL show a bar with its number for each template, and for observations without one. Bars SHALL start at zero.

#### Scenario: Opening a category
- **WHEN** the user taps Reptile
- **THEN** the notebook shows only reptile observations

### Requirement: Observations per day
The dashboard SHALL show a bar with its number for each of the latest seven days that have observations, using the phone's local date. It SHALL say when there are earlier days.

#### Scenario: A break between field trips
- **WHEN** the latest observations were made a month apart
- **THEN** both days are shown with their dates

### Requirement: Sample data
The dashboard SHALL be able to add made-up observations to its charts and remove them in one tap. While they are shown, a label SHALL say so. They SHALL NOT be stored, listed in the notebook, backed up or exported.

#### Scenario: A demo
- **WHEN** the user shows sample data, then saves an observation and returns to the dashboard
- **THEN** the sample data is still labeled, and the total is one higher

#### Scenario: Making a backup
- **WHEN** the user backs up while sample data is shown
- **THEN** the file contains only real observations

#### Scenario: Closing the app
- **WHEN** the app is closed and opened again
- **THEN** no sample data is shown
