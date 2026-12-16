# Spec Delta

## Purpose

Keeps unfinished observations safe, so that leaving a form, closing the app or running out of battery does not lose what was entered.

## ADDED Requirements

### Requirement: Drafts save automatically
While an observation is being entered or edited, the app SHALL save everything entered so far on the device, including photos, voice notes and position, without the user asking.

#### Scenario: Leaving the form
- **WHEN** the user enters details and goes back without saving, then opens the same template
- **THEN** everything they entered is still there

#### Scenario: App closed while typing
- **WHEN** the app is closed or reloaded at least one second after the last change
- **THEN** the draft is still available when the app is opened again

#### Scenario: Leaving while recording
- **WHEN** the user leaves the form while a voice note is recording
- **THEN** the recording stops and is kept in the draft

#### Scenario: Draft cannot be saved
- **WHEN** the device has no room for the draft
- **THEN** the form says that the draft is not saved

### Requirement: Continuing a draft
The home screen SHALL count drafts and unsaved changes together with the observations that need details, in one button. It SHALL open a list where the user can continue each of them. Each template and each edited record SHALL keep its own draft.

#### Scenario: Two drafts at once
- **WHEN** the user leaves a Plant form unfinished and then starts an Animal form
- **THEN** both drafts are kept and both are counted on the home screen and listed when the user taps the number

#### Scenario: Nothing entered
- **WHEN** the user opens a form and leaves without entering anything
- **THEN** no draft is kept

### Requirement: Finishing or discarding a draft
A draft SHALL be removed when its observation is saved, or when the user chooses to discard it and confirms.

#### Scenario: Saving the observation
- **WHEN** the user saves an observation that was a draft
- **THEN** it appears in the notebook and is no longer listed as a draft

#### Scenario: Starting over
- **WHEN** the user taps Start over and confirms
- **THEN** the form is empty and the draft is gone

### Requirement: Phone Back button
The phone's Back button or gesture SHALL go to the previous screen in the app. From the home screen it SHALL leave the app.

#### Scenario: Back from the form
- **WHEN** the user presses the phone's Back button on a form opened from the template list
- **THEN** the template list is shown and the draft is kept
