# Tasks

## 1. Project setup

- [x] 1.1 Add React, Vite, Vitest and Playwright, and `dev`, `build`, `preview` and `test` scripts; verify `npm install` and `npm run build` succeed and the Netlify function dependencies are unchanged
- [x] 1.2 Move V1's static files into `public/` and styles into `src/`, and remove the replaced V1 files; verify the build contains all artwork, icons, the manifest, `share.html` and `stats.html`
- [x] 1.3 Add `netlify.toml`; verify `dist/` contains no source, docs or database files

## 2. Data and logic

- [x] 2.1 Add the storage module with V1's database name, version and format; verify tests save, list newest first, delete and clear, and read a record written in V1's exact format
- [x] 2.2 Add templates as data and record building; verify tests cover all four templates and that the saved record matches V1's fields
- [x] 2.3 Add photo reduction, JSON export, GPS formatting and visit reporting; verify tests cover export with media, and that a failed visit report is ignored

## 3. Screens

- [x] 3.1 Build Home, Choose Template, Saved and the app frame with live connection status; verify each screen against a V1 screenshot at phone size
- [x] 3.2 Build the observation form for all four templates; verify name-only save, missing-name highlight, and that a failed save keeps the form
- [x] 3.3 Add photo, voice and GPS tools; verify with a test image and simulated microphone and position, including refused permissions
- [x] 3.4 Build the notebook with media, delete and export; verify cancel keeps a record and the exported file matches V1's format
- [x] 3.5 Build the Offline Mode screen; verify it reports connection, saved files and record count correctly

## 4. Offline and updates

- [x] 4.1 Generate the offline file list and stamp the service worker at build time; verify every listed file exists and that changing a file changes the ID
- [x] 4.2 Serve the requested page when offline; verify the app and the Share page both open with the network off

## 5. Whole-app checks

- [x] 5.1 Run the V1 upgrade test in Chromium and WebKit: records survive, the new version works offline, and V1 can still read everything after a rollback
- [x] 5.2 Compare every V1 feature side by side with the new app and record any differences in this change
- [x] 5.3 Update `readme.txt` with the new build and deploy steps; verify the commands run as written
- [ ] 5.4 On a real iPhone and a real Android phone, open the preview link, install it, turn on airplane mode, and save an observation with a photo, voice note and GPS

## Workflow follow-up

- Publish to myecosnap.com only after the team approves.
- Archive this change once it is live.
