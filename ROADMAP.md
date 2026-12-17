# EcoSnap roadmap: from V1 to V2

EcoSnap V1 is an offline field notebook. V2 makes it a **field research assistant**: it protects the data, captures in seconds, checks quality, and shows what was found.

- Why these items, and what we compared: [docs/analysis.md](docs/analysis.md)
- The story for judges, and the feedback log behind it: [docs/story.md](docs/story.md)
- Details of each item: one proposal per item in [openspec/changes/](openspec/changes/)

## Key dates

| Date | What |
|---|---|
| **Friday, December 18** | Team reviews the core V2 features on their own phones |
| December 19 to January 8 | Collect feedback, improve, add the map and species suggestions |
| **January 8** | Feature freeze |
| January 9 to 15 | Phone testing, fixes, rehearsal |
| **January 16, 2027** | Championship round |

## Decisions (December 14, 2026)

1. **Web app only.** EcoSnap runs in any modern mobile browser. App store review takes too long for our schedule, and a QR code gets someone started in seconds. Eco Note, our native app, stays a source of ideas.
2. **Move to React and Vite.** Our best reusable work (map, species suggestions, export) is already in React, and V2 has many more screens than V1. Reasons and risks are in [docs/analysis.md](docs/analysis.md#why-react).
3. **V2 is live on myecosnap.com.** We first planned to keep V1 live until the team approved V2, and changed that on December 14. Netlify publishes `main` automatically, so every merge reaches people using the QR code. Test on the pull request's preview link before merging. V1 is kept as the `v1.0` tag.

## This week: core V2, ready for Friday

| Day | Build | Proposal | Done when |
|---|---|---|---|
| Mon 14 | Tag V1 as `v1.0`, take screenshots, start the React version | [react-foundation](openspec/changes/react-foundation/proposal.md) | V1 is preserved for comparison |
| Tue 15 | Finish React with everything V1 does, then drafts and editing | [react-foundation](openspec/changes/react-foundation/proposal.md), [protect-field-data](openspec/changes/protect-field-data/proposal.md) | V1 records open in the new app; it works in airplane mode |
| Wed 16 | Backup and restore, Quick Capture, completeness check | [protect-field-data](openspec/changes/protect-field-data/proposal.md), [quick-capture](openspec/changes/quick-capture/proposal.md), [completeness-check](openspec/changes/completeness-check/proposal.md) | Photo saved without typing; missing details listed |
| Thu 17 | Field Mode, dashboard, spreadsheet export, then test on phones | [field-mode](openspec/changes/field-mode/proposal.md), [biodiversity-dashboard](openspec/changes/biodiversity-dashboard/proposal.md), [research-export](openspec/changes/research-export/proposal.md) | The demo script runs from start to end |
| **Fri 18** | Fix what Thursday's testing found, then **team review** | | Feedback is written in the log |

**This is a tight week.** If we fall behind, we move things to next week in this order, first to go at the top:

1. Dashboard charts (keep the totals)
2. ZIP with photos (keep the spreadsheet)
3. Backup reminders (keep backup and restore)

Drafts, editing, Quick Capture, the completeness check and Field Mode are the core. They stay.

**React checkpoint, Tuesday night:** if the React version cannot yet do everything V1 does, stop and add the core features to the V1 code instead. A working review on Friday matters more than the framework.

### Friday review checklist

Each person uses their own phone, with both iPhone and Android covered:

- [ ] Open myecosnap.com, then turn on airplane mode and reopen it
- [ ] Quick Capture something, then fill in the details later
- [ ] Start a form, leave it, come back: nothing is lost
- [ ] Use Field Mode with gloves or wet hands
- [ ] Back up, delete one record, restore it
- [ ] Open the exported spreadsheet on a computer
- [ ] Write down one thing that was confusing and one thing to add

## December 19 to January 8: feedback and depth

| Item | Proposal | Effort |
|---|---|---|
| Fix what the team review and outside testers found | Feedback log in [docs/story.md](docs/story.md) | First priority |
| Observation map inside Saved Records and the Dashboard: online background, pins on a grid offline | [observation-map](openspec/changes/observation-map/proposal.md) | Medium |
| Clearer layout: searchable Records with a list and a map, a Back up & export screen, Settings, and a shorter path through the form | [clearer-layout](openspec/changes/clearer-layout/proposal.md) | Medium |
| Layouts for tablets and computers: a menu at the side, an overview on Home, and Records with the list and an observation next to each other | [wide-screens](openspec/changes/wide-screens/proposal.md) | Medium |
| One Animal template: choosing the type, such as Reptile or Amphibian, changes the questions | [animal-template](openspec/changes/animal-template/proposal.md) | Medium |
| Forest Disturbance template, after the Animal template. First to move to a later round if time is short | [forest-disturbance](openspec/changes/forest-disturbance/proposal.md) | Low |
| Species name suggestions, offline | [species-suggestions](openspec/changes/species-suggestions/proposal.md) | Medium |
| Compare V1 and V2 with three to five people | Table in [docs/story.md](docs/story.md) | Low |

## After this round

- **Species reference cards.** Needs licensed photos and an expert to review the facts. Start with about 20 species.
- **Own artwork for Fungi and Amphibian.** They use the Animal layout, and mostly pictures from the other templates. To replace one, swap the file in `public/img/tpl`.
- **Sample collection template** (soil, water, leaf). Needs its own spreadsheet, because a sample is not a sighting.
- **Insect questions.** Insect is a type in the Animal template. Give it its own questions once an ecologist tells us what to ask.
- **Survey forms based on published methods**, such as a butterfly transect walk. Twelve exist in an earlier prototype.
- **Voice to text.** On-device models are a large download; cloud ones need a connection and a key.
- **Sharing between team phones, cloud backup.** Needs accounts and privacy work.

## Not doing

- **Native iPhone or Android apps.** See decision 1.
- **Automatic AI species identification.** It can be confidently wrong, and it usually needs a connection.
- **Copying the quiz, search and Ripple Lab from the earlier prototype.** Good ideas, but they teach the public; EcoSnap serves researchers.

## How we manage this

We use [OpenSpec](https://github.com/Fission-AI/OpenSpec). Each proposal starts with a status line. To build one: remove that line, run `/opsx:propose <name>` to add specs, design and tasks, then `/opsx:apply`, then `/opsx:archive`. The archive becomes our dated record of what changed and why.
