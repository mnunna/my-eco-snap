# Design

## Context

A record stores its template as `type`. Reptile and amphibian records already exist on phones and in backup files, also from V1. The form, drafts, score, dashboard, map, search and spreadsheets all read that type.

## Goals / Non-Goals

**Goals:** one place to tap for any animal, and no change to what is already stored.

**Non-Goals:** identifying species, or a scientific classification.

## Decisions

### 1. The stored types stay
A reptile is still stored as `reptile` and an amphibian as `amphibian`; every other animal is `animal`. Only the choice on the screen changes. So nothing is converted, and an older version of the app can still open and edit new records.

*Instead of:* storing every animal as `animal`. That means converting records on every phone and in every restored backup.

### 2. One function decides the type of an animal
It returns the stored type for reptile and amphibian records, and otherwise the Animal type answer. The form, dashboard, map, search and spreadsheets all use it. An earlier Animal record with the answer "Amphibian" is therefore shown as an amphibian without being changed.

### 3. The type can be typed or skipped
Animal type stays an ordinary question with answers to tap. Other words, such as "Spider", are kept and get the general questions.

### 4. Switching type hides answers, it does not delete them
While the form is open, and in its draft, hidden answers are kept and return with the type. A new observation is saved without them. On a saved observation, every answer it already had stays and is shown, so the user can clear it. This also keeps old Movement answers.

### 5. The score still has seven items
Four are the same for every template. The other three are:

| Type | Counted |
|---|---|
| General | Animal type, Behavior, Habitat |
| Reptile | Skin pattern, Habitat, Behavior (or an earlier Movement) |
| Amphibian | Life stage, Habitat, Seen or heard |

These are what reptile and amphibian records are scored on today, so no score drops after the update. An earlier Animal record that says "Amphibian" is scored on the general three until it is edited and saved. Behavior is asked for amphibians but not counted.

### 6. One draft for Animal
The type can change while typing, so the draft belongs to the template. Unfinished Reptile and Amphibian drafts from before the update keep their own place and open in the Animal form with their type chosen.

## Risks / Trade-offs

- [One more tap for reptiles and amphibians] → Other animals need no extra tap, and nobody has to choose between templates.
- [Questions that move can confuse] → Animal type, Behavior and Habitat never move. Extra questions appear below them.
- [Someone filters the spreadsheet on the template "Reptile"] → `animalType` has it. Mention this in the release notes.
- [Our questions are a first guess] → Ask an ecologist, see tasks.

## Migration Plan

No data is changed. Going back to the earlier version is safe; it keeps a reptile's Behavior answer but does not show it in the form.
