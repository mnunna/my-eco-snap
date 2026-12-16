# Tasks

## 1. Before building

- [ ] 1.1 In the December 18 review, ask each person "You found a frog. Where would you tap?" and write the answers in `docs/story.md`
- [ ] 1.2 Ask an ecologist whether the questions for each type fit their work

## 2. Templates and form

- [x] 2.1 `templates.js`: four templates to choose from, the questions for each type, and one function that gives the type of an animal; unit tests with V1 records and an old Animal record that says "Amphibian"
- [x] 2.2 `ObservationForm.jsx`: questions follow the type; verify switching back and forth, typing another type and leaving it empty
- [x] 2.3 `records.js`: store the right type, leave out hidden answers of a new observation, keep every answer of a saved one
- [x] 2.4 Drafts: one for Animal; verify Reptile and Amphibian drafts made by the current version
- [x] 2.5 `completeness.js`: the three counted answers; verify that no existing score drops

## 3. Everywhere else

- [x] 3.1 Dashboard types below Animal, and the Records filters
- [x] 3.2 Map: one color for Animal
- [x] 3.3 Records list, search and sample data: "animal" and "reptile" both find a reptile
- [x] 3.4 Spreadsheet: `Animal` with its type; the columns stay

## 4. Check

- [ ] 4.1 Update from V1 and from the current version, with records, drafts and a restored backup
- [x] 4.2 Measure the form in normal mode and Glove Mode, in both themes, at 320 and 390 px
- [x] 4.3 Run all tests in Chromium and WebKit
- [ ] 4.4 On a real iPhone and a real Android phone, in airplane mode: save a bird, a reptile and an amphibian, and edit an old reptile
