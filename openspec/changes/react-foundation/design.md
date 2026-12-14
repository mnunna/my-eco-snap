# Design

## Context

V1 is one page (`index.html`), one script (`app.js`, 290 lines) and small files for storage and caching. Three parts of it are already relied on by people's phones, so they are fixed points:

- The `EcoSnapFieldNotebook` database, version 1, with one `observations` store. Photos and audio are stored inside each record as Blobs.
- The service worker at `/service-worker.js`. It deletes every cache except its own when a new version activates.
- The `ecosnap-visitor` ID in local storage.

See proposal.md for the reasons for this change.

## Goals / Non-Goals

**Goals:** phones move from V1 to the new version, and back if needed, without losing anything; files small enough for a student to explain.

**Non-Goals:** visual redesign, TypeScript in the app, a router, a state library, or new features. Those wait for later changes.

## Decisions

### 1. React 19 and Vite, in plain JSX
A current setup with few dependencies: `react`, `react-dom`, and Vite with its React plugin. TypeScript was considered, but plain JSX is easier for the team to read. The Netlify functions stay as they are.

### 2. Files

```
index.html               page shell and metadata
public/                  copied as is: icons, artwork, manifest, share.html, stats.html, service-worker.js
src/App.jsx              header, current screen, footer
src/screens/             Home, ChooseTemplate, ObservationForm, Saved, Notebook, Offline
src/components/          FieldTools, RecordCard, Media, and hooks for recording, connection status and media addresses
src/lib/                 db, templates, photos, records, exportJson, gps, offline, visits
src/style.css            V1 styles
```

`src/lib` has no React in it, so it can be tested on its own.

### 3. Storage: same database, same version, same record format
No upgrade step means nothing to go wrong, and V1 can still read the data if we roll back. Later changes must add separate databases rather than raise this version, because V1 cannot open a newer one.

### 4. Keep V1's service worker, generate its file list
V1's worker is short, proven and already clears old caches. Vite gives files new names on every build, so a small build step writes `files.js` (the list of files and a cache name based on their contents) and stamps the same ID into `service-worker.js`, so browsers notice each update.

*Alternative:* `vite-plugin-pwa`. It is the common choice, but it leaves V1's cache behind unless customized, and it is harder to explain.

Two changes to the worker: when offline it looks for the requested page before falling back to the home page, so Share works; and `/stats` stays online only.

### 5. Screens are chosen by state, not by web address
This matches V1. It also means the phone's Back button leaves the app, as it does today. We can revisit that with `protect-field-data`.

### 6. Share and counter pages stay as plain HTML
They work, they have no shared state with the app, and `/share` and `/stats` keep their addresses.

### 7. Netlify publishes `dist/` only
A `netlify.toml` sets the build command, publish folder, functions folder and Node version. Source files, docs and database code are no longer public on the site.

### 8. Testing
- **Vitest**, with an in-memory database, for storage, templates, record building and export.
- **Playwright** in Chromium and WebKit (Safari's engine) for the screens.
- **Upgrade test:** serve the `v1.0` tag, save records with a photo and audio, then serve the new build at the same address with the same browser profile. Check the records, go offline, then go back to V1 and check again.

## Risks / Trade-offs

- [A phone keeps showing V1] → Same worker address, a new ID on every build, and the upgrade test.
- [WebKit on a computer is not exactly iPhone Safari] → Camera, microphone, GPS and install are checked on real phones before publishing.
- [A preview link has separate storage, so it shows no V1 records] → Tell reviewers, and rely on the upgrade test for that behavior.
- [If the site is uploaded by hand, uploading the repo folder would no longer work] → Upload `dist/` through the Netlify command line so the functions are included, or connect the repo. Confirm how the site is deployed before publishing.

## Migration Plan

1. Build and test on the `react-foundation` branch.
2. Publish a preview link for the team review.
3. After approval, publish to myecosnap.com and check an existing phone.
4. **Rollback:** republish the V1 deploy in Netlify. Records stay readable because the database is unchanged.

## Differences from V1

Checked December 14, 2026 with the automated tests and by comparing the code.

- **Looks:** all eight main screens match V1 pixel for pixel at phone size, in Chromium and WebKit.
- **Share page opens offline.** Planned.
- **A little safer:** tapping Save twice quickly saves one record, and leaving the form while the microphone permission question is open no longer leaves the microphone on.
- **Not checked by the automated tests:** recording audio in Safari, the real camera, real GPS, installing to the home screen, and the visit counter's database. Task 5.4 covers the phone checks; the functions are unchanged.

## Open Questions

- Is myecosnap.com deployed from GitHub or uploaded by hand? This decides how we publish, not what we build.
