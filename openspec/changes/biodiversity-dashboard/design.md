# Design

## Context

All records are read at once by the notebook already, so the dashboard can do the same.

## Goals / Non-Goals

**Goals:** honest numbers that a student can check by counting.

**Non-Goals:** statistics, or comparing places.

## Decisions

### 1. Sample data is never stored
It exists only on the dashboard while the app is open. It therefore cannot end up in a backup, an export or the notebook. *Alternative:* store it with a mark. Rejected: every feature would have to remember to leave it out.

### 2. Sample data is added to real data
In a demo, a new observation must visibly change the numbers. The label says how many are made up. The two numbers about work to do count only real observations, and bars cannot be tapped, because the notebook would show a different number.

### 3. Horizontal bars in one color, each with its number
Names fit on a narrow phone, no legend is needed, and it can be read without seeing color. They are plain page elements, so there is no library to download.

### 4. Days with observations, not a calendar
Field trips have long gaps. A calendar of the last two weeks would often be empty. Every bar has its date, and the title says what is shown.

### 5. "Different names", not "species"
Names are typed by hand. Capitals and extra spaces are ignored, nothing else.

## Risks / Trade-offs

- [Days without observations are not visible] → The title says "days with observations".
- [A spelling mistake counts as another name] → Species suggestions, planned for January, will help.

## Migration Plan

No data is changed.
