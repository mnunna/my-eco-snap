> Status: planned (this week, first). Not specced yet. To start, remove this line and run `/opsx:propose react-foundation`.

## Why

V2 adds drafts, editing, scores, a dashboard and later a map. The best reusable code for these is in BioGlow Discovery, which is React. Moving EcoSnap first, while it is still about 290 lines of JavaScript, is cheaper than moving it later.

## What Changes

- EcoSnap is rebuilt with React and Vite, doing **everything V1 does and nothing new**: four illustrated templates, photos, voice, GPS, notebook, JSON export, offline screen, share page, visit counter page.
- Templates are described as data, so a new one needs no new screen.
- Netlify builds the app and publishes only the result.

## Must not break

- **Existing records.** Same web address, same database (`EcoSnapFieldNotebook`), same record format. A phone with V1 records shows all of them after the update.
- **Updates.** The service worker keeps the name `service-worker.js`, so phones with V1 installed move to V2 without reinstalling.
- **Links.** The QR code, `/share`, `/stats` and `/api/*` keep working.
- **Offline.** Works in airplane mode after one visit.

## Rollout

Build on a branch and review on a separate preview link. A preview link has its own storage and will not show V1 records, so the upgrade needs its own test: load V1, add records, then load V2 at the same address. Publish to myecosnap.com only after the team approves.

## Checkpoint

If this is not done by Tuesday night, December 15, stop and add the core features to the V1 code instead.

## Reuse

Vite and offline setup from BioGlow Discovery; artwork, styles and capture code from V1.
