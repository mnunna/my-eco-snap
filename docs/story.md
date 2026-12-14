# The EcoSnap story

## In one sentence

We built a field notebook, shared it, found out where it fell short, and turned it into a research assistant that protects, checks and explains what ecologists find.

## The journey

1. **The problem.** A researcher told us they take notes on paper in the field, then type them into a computer at the lab. Published studies back this up: one re-typed a 34-year survey and 2.5% of the values differed (Bull et al., 2024).
2. **We explored.** BioGlow Discovery tested survey forms, maps and science-standard export. Eco Note tested a native app with Rain / Glove Mode. We chose the web instead, because app store review would take too long and a QR code reaches any phone.
3. **We focused: EcoSnap V1.** One idea: open it from a QR code, no app store, works with no signal.
4. **We listened and tested.** See the log below.
5. **EcoSnap V2.** Each improvement answers something we heard or measured.

**Say step 2 out loud.** Some V2 features, such as the map, export and glove mode, first appeared in our earlier prototypes. "We learned what worked, then brought back the best parts" is true, and it shows more iteration than "V1 then V2".

## Feedback log

**Only real feedback goes here.** Write who said it (role, not full name), when, and their words. Leave a feature's feedback blank if nobody asked for it, and say so if a judge asks.

| Date | From (role) | What they said | What we changed |
|---|---|---|---|
| 2026, date to add | Researcher | Takes notes on paper in the field, then types them in at the lab | Science-standard spreadsheet export |
| *to fill in* | *Judge, last round* | | |
| *to fill in* | *Ecologist or expert* | | |
| *to fill in* | *Someone who tried V1 from the QR code* | | |

## What we found by testing V1 ourselves (December 14, 2026)

| We found | V2 answer |
|---|---|
| Tapping Back loses the whole form | Drafts save by themselves |
| Saved records cannot be fixed | Editing |
| A backup file cannot be loaded back in | Restore |
| You must type a name before saving | Quick Capture |
| A record with only a name is accepted silently | Completeness check |
| "Offline Mode" looked like a switch but only showed a status, and weak signal could stop the app from opening | One-tap "Save for offline" with a clear Ready message |
| Some buttons are only 18 to 32 px tall | Field Mode |
| Records are just a list | Dashboard |

**Next entry:** the team review on December 18. Add each comment to the feedback log that day.

The enhancement document is a list of **ideas**, not user feedback. Describe it that way.

## Before and after: evidence to collect

V1 is kept as the `v1.0` tag so we can still run it. Run the same task on V1 and V2 with three to five people and write down the real numbers.

| Measure | V1 | V2 |
|---|---|---|
| Seconds from opening the app to a saved photo | | |
| Taps to save a first observation | | |
| Records with name, photo, place and notes filled in, out of 5 | | |
| Saves completed while wearing gloves, out of 5 | | |
| Form text still there after tapping Back | No (tested) | |

## Demo script (about 2 minutes)

1. A judge picks an animal from the miniature rainforest.
2. Show "Ready for offline" on the home screen, then turn on airplane mode and show the OFFLINE label.
3. Switch on Field Mode. Quick Capture: photo, then a short voice note. Saved.
4. Open the record. The completeness check shows what is missing. Fill in one or two details and watch the score rise.
5. Open the dashboard. The new observation is counted.
6. Show the spreadsheet a scientist would receive.
7. Close: "Our first version was a notebook. People's feedback and our own tests made it a research assistant."

Before the demo: charge the phone, open the app once online, allow camera, microphone and location, and load sample data that is **labeled as sample**. GPS may not work indoors; the app should say so and save anyway. Bring a screen recording as a backup.

## Questions judges may ask

- **What did you change, and why?** Point to a row in the tables above.
- **How is this different from iNaturalist or ODK?** iNaturalist suits single sightings; ODK asks you to build your own forms. EcoSnap gives ready-made forms, with no app store or account.
- **Why a web app and not an App Store app?** It opens on any phone from a QR code, works offline after the first visit, and we can fix it the same day.
- **Why did you move to React?** V2 has many more screens, and our earlier prototype already had parts we could reuse.
- **What happens if the phone breaks?** Records live on the phone, so anything since the last backup is lost. That is why the app reminds you to back up.
- **What doesn't work yet?** Answer honestly from the "After this round" list in the [roadmap](../ROADMAP.md).
- **Who built it, and did you use AI tools?** Agree on a true answer as a team. Everyone should be able to explain the parts they present.

Check this season's official Innovation Project rubric and match each section of the talk to it.
