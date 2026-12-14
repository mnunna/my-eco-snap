## Why

V2 adds drafts, editing, scores, a dashboard and later a map. The best reusable code for these is in BioGlow Discovery, which is React. Moving EcoSnap first, while it is still about 290 lines of JavaScript, is cheaper than moving it later.

## What Changes

- EcoSnap is rebuilt with React and Vite, doing **everything V1 does and nothing new**: four illustrated templates, photos, voice, GPS, notebook, JSON export, offline screen, share page, visit counter page.
- Templates are described as data, so a new one needs no new screen.
- Netlify builds the app and publishes only the result.
- One fix: the Share page opens offline. In V1 the code shows the home page instead.

## Capabilities

### New Capabilities

These describe what V1 already does, so later changes have a baseline.

- `observation-capture`: templates, form fields, photos, voice and GPS.
- `field-notebook`: listing, deleting and exporting records, and keeping V1 records.
- `offline-app`: offline use, installing, updating and connection status.
- `sharing-and-visits`: the QR share page and the visit counter.

### Modified Capabilities

None. No specs exist yet.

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

Artwork, styles, capture code and service worker from V1. Nothing is copied from BioGlow Discovery in this change, so it does not wait on permission to reuse that code.
