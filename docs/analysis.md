# What we compared, and what we learned

Written December 14, 2026. Sources: the EcoSnap V1 code and live site, the "EcoSnap Enhancements" document, and our two earlier prototypes.

| Project | What it is | When |
|---|---|---|
| **BioGlow Discovery** (web) | Search, quiz, Ripple Lab, and **Field Notes**: 12 survey forms, map, species suggestions, science-standard export | September to November 2026 |
| **Eco Note** (iPhone/Android) | Native field notebook: 6 templates, Rain/Glove Mode, map, research ZIP export | November 2026 |
| **EcoSnap V1** (web) | Installable offline journal with 4 illustrated templates | December 2026 |

## What V1 does well

Keep these: opens from a QR code with no app store, works offline after one visit, friendly illustrated templates, several photos per record, voice recording and GPS. It also has very little code, so moving it to React is a small job.

## Gaps in V1

We ran V1 on a local copy and read the code.

| Gap | How we know |
|---|---|
| Tapping Back loses everything typed in the form, with no warning | Tested |
| A saved record cannot be edited, only deleted | Tested |
| A record saves with only a name: no photo, place or notes, and no hint that they are missing | Tested |
| A record cannot be saved without a typed name, so there is no fast capture | Tested |
| Export is JSON only, and there is no way to load a backup back in | Tested |
| No search, filter, map or summary | Tested |
| Back, Delete, GPS and gallery buttons are 18 to 32 px tall. 44 px is a common minimum for touch | Measured |
| GPS is captured only if you tap the button | Read in code |
| Opening the Share page with no signal shows the home page instead | Read in code, not tested |
| Animal and Reptile forms ask for habitat twice ("Location / habitat" and "Habitat") | Read in code |

## Feature comparison

| Enhancement idea | V1 | BioGlow Discovery | Eco Note | What we do |
|---|---|---|---|---|
| 1. Quick Capture | No | Saves first, attaches GPS when it arrives | Photo + voice template | Build. Reuse the "save first" idea |
| 2. Offline map | Link to an online map | Yes: Leaflet, filters, plain grid when offline | Yes, native | After Friday's review. Adapt from Discovery |
| 3. Rainforest Field Mode | No | Large touch targets | Rain / Glove Mode | Build in CSS. Reuse the idea, not the code |
| 4. Completeness checker | Name only | Required fields and warnings | No | Build. Small and new |
| 5. Dashboard | Record count only | No | Counts per notebook | Build. New |
| 6. Data protection | JSON export only | Instant saves, "not exported" badges | Durable media, edit, ZIP, archive | Build first |
| 7. Species library | No | Name suggestions, no photos | Planned, never started | Suggestions after Friday's review, cards later |
| *Not in the document:* science-standard export | No | Yes | Yes | Add. Our strongest researcher evidence |
| *Not in the document:* editing records | No | Yes | Yes | Add. Quick Capture needs it |

## Where we disagree with the enhancement document

Its author says they had not looked at the deployed app, so we checked its advice against the code.

- **Its top three** are Field Mode, completeness checker and dashboard. We keep all three, but **data protection goes first**: the document lists losing records as a possibility, and our test shows V1 loses drafts easily.
- **It rates the map "high" effort.** For us it is medium, because we have a working one to adapt. It comes after Friday's review because the demo does not depend on it.
- **It misses the export problem.** A researcher told us they write on paper and then type it all in again. JSON does not fix that; a spreadsheet does.

## Why React

V1 is plain JavaScript with no build step. That was right for a small first version. For V2 we move to React and Vite, the same tools BioGlow Discovery uses.

**What we gain**
- The map, species box and forms from Discovery can be adapted instead of rewritten.
- V2 has many connected screens: drafts, editing, scores, dashboard. React keeps them in step when a record changes.
- Netlify would publish only the built app, not every file in the repo.

**What React does not do**
- It does not make the app look better by itself. Good design does. We keep V1's illustrated templates, which people will recognize.

**Risks, and what we do about them**

| Risk | Answer |
|---|---|
| Existing records disappear | Keep the same web address and the same on-device database, and test with real V1 records |
| Phones keep showing the old version | Keep the same service worker file name, and test updating from V1 |
| The move uses up the week | Checkpoint on Tuesday night, with a fallback to the V1 code |
| The code is harder to explain | Small files, one job each. Each team member learns one feature well |

## How easy is it to port?

| Piece | From | Porting to React |
|---|---|---|
| CSV writer and Darwin Core columns | Discovery `exportCsv.js`, Eco Note `export.ts` | Easy: map EcoSnap's fields to columns |
| ZIP with media | Both, using `fflate` | Easy: one small library |
| Offline app setup | EcoSnap V1 `service-worker.js` | Easy: keep it, and generate its file list when the app is built |
| Photo, voice and GPS code | EcoSnap V1 `app.js` | Easy: already works, move it into small modules |
| Distance and GPS accuracy rules | Discovery `geo.js` | Easy: copy |
| Map | Discovery `FieldNotesMap.jsx`, `mapData.js` | Medium: simplify, EcoSnap has no survey sessions |
| Species matching, box and list (about 300 KB) | Discovery `species.js`, `FieldInputs.jsx`, `speciesList.json` | Medium. Credit GBIF |
| Data-driven forms | Discovery `fieldTemplates.js` | Copy the idea; keep EcoSnap's own templates |
| Tap-to-choose answers | Eco Note `templates.ts` | Easy: the option lists can be reused |
| Rain / Glove Mode | Eco Note | Rewrite as CSS |
| Quiz, Ripple Lab, search | Discovery | Not porting |

**Before copying code:** BioGlow Discovery is a private repo and EcoSnap is public, and neither earlier project has a license file. Check with everyone who wrote that code, and credit them.

## Lessons from the earlier prototypes

1. **Save first, ask questions later.** Discovery writes the record at once and adds GPS when it arrives.
2. **Never block saving for missing information.** Warn instead.
3. **Forms as data, not code**, so adding a form does not mean adding a screen.
4. **The map must not depend on the internet.** Pins on a plain grid are still useful.
5. **Show GPS accuracy.** Signal is weak under trees.
6. **Mark sample data as sample data**, and make it easy to remove.
7. **Test on a real phone early.** Eco Note needed a fix for photo capture that only showed up on a physical iPhone.
8. **Content is slower than code.** The species guide stalled on choosing a region, photo licenses and a reviewer.

## Risks

- **Updating the app must not delete anyone's records.** Changing the storage format needs a tested upgrade from V1 data.
- **Clearing site data still erases everything.** Backup reduces this risk; it does not remove it.
- **Time.** The core features are planned for one week, December 14 to 18. The roadmap lists what moves first if we fall behind.
