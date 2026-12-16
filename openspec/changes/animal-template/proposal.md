## Why

Birds, mammals, insects and fish share the Animal template, but reptiles and amphibians have their own, although they are animals too. A team member asked why on December 16, 2026, and we found no rule behind it. Someone who finds a frog has to guess between Animal and Amphibian.

Field studies also survey reptiles and amphibians together, with the same methods, such as the [visual encounter survey](https://pubs.usgs.gov/publication/81573). No researcher has asked for this change yet. The December 18 review is the first test: "You found a frog. Where would you tap?"

## What Changes

- **One Animal template** instead of Animal, Reptile and Amphibian. Plant, Fungi and Carbon Cycle stay.
- **The type comes first:** Bird, Mammal, Insect, Fish, Reptile or Amphibian. The questions below follow it.
- **A rule for templates.** A template is a kind of thing to observe. A type inside it gets its own question only when ecologists would write down something different.

| Type | Questions after Animal type |
|---|---|
| Bird, Mammal, Insect, Fish, another answer, or none | Behavior, Habitat |
| Reptile | Behavior, Habitat, Skin pattern |
| Amphibian | Behavior, Habitat, Life stage, Seen or heard |

- The dashboard shows one Animal total with its types below it.
- Movement is no longer asked, because Behavior covers it. Answers already given stay.

## Capabilities

### Modified Capabilities

- `observation-capture`: four templates instead of six, and questions that follow the type of animal.
- `completeness-check`: which answers count for an animal.
- `drafts`: one Animal draft, and drafts from before the update.
- `biodiversity-dashboard`: types below Animal.
- `research-export`: the type of animal for reptiles and amphibians.

Archive the earlier changes first.

## Impact

Stored observations, the database and the backup format do not change. In the spreadsheet, a reptile or amphibian now has `Animal` as its template and its type in `animalType`. The columns stay.

## Not included

Questions for insects, birds, mammals or fish. Forest Disturbance is its own change: `forest-disturbance`.

## When

After the December 18 review and the fixes it asks for, before the January 8 freeze.
