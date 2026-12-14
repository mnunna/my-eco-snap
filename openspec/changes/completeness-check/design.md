# Design

## Context

A normal observation only needs a name, and a Quick Capture needs nothing. Both may lack a photo, place or notes.

## Goals / Non-Goals

**Goals:** show what is missing while it can still be added.

**Non-Goals:** judging whether an answer is correct, or requiring anything.

## Decisions

### 1. Worked out, not stored
The score is calculated each time it is shown, so old records get one too, and the list can change after we talk to an expert.

### 2. Seven items, counted the same
Name, photo, location, field notes and the template's three fields. We have no evidence yet that one matters more.

### 3. Without a template, its three fields count as missing
A Quick Capture is also scored out of seven. Choosing a template therefore never makes the score drop.

### 4. A voice note counts as field notes
In the field, speaking is often the only way to take notes.

### 5. Habitat is asked once
Animal and Reptile have their own Habitat field, so their location line is labeled "Location". Plant and Carbon Cycle keep "Location / habitat" and have no separate habitat item. Only the label changes: records store the same fields as V1.

### 6. Closed on cards, open on the form
A card shows one line, such as "57% complete · 3 missing", that opens the list. This keeps the notebook short.

## Risks / Trade-offs

- [People may type anything to reach 100%] → The wording is neutral, and nothing is blocked.
- [On Plant and Carbon Cycle, a GPS position completes "Location / habitat" without a habitat] → Ask the expert whether those need their own field.
- [A card scores the saved record, not unsaved changes] → The card already says "Unsaved changes".

## Migration Plan

No data is changed.
