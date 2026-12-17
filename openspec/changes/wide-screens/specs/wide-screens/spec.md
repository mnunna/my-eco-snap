# Spec Delta

## Purpose

Using the space on tablets and computers, without changing the app on phones.

## ADDED Requirements

### Requirement: Phones keep their layout
On a window narrower than 700 px or lower than 500 px, the app SHALL look and work as it does on a phone.

#### Scenario: A phone on its side
- **WHEN** the window is 956 px wide and 440 px high
- **THEN** the header and the buttons on Home are shown, and there is no side menu

### Requirement: A menu at the side
On a larger window, every screen SHALL have a side menu with Home, Records, Dashboard, backup, Settings, glove mode, New Observation and Quick Capture.

#### Scenario: From any screen
- **WHEN** the user adds a photo from the side menu while on the Dashboard
- **THEN** the photo is saved as a new observation, and the app says so

### Requirement: List and observation together
From 1000 px wide, Records SHALL show the chosen observation next to the list. Search and filters SHALL keep working.

#### Scenario: Deleting the chosen observation
- **WHEN** the user deletes the observation next to the list
- **THEN** it leaves the list, and the next one is shown

### Requirement: Turning a tablet loses nothing
When the window changes size, the app SHALL keep the screen and everything typed in it.

#### Scenario: Filling in a form
- **WHEN** the user turns the tablet while filling in a form
- **THEN** the form still has what was typed
