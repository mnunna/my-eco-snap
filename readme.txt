ECOSNAP

An offline field notebook for ecologists. Live at https://myecosnap.com
Plans: ROADMAP.md. Why and how: docs/ and openspec/.

RUN IT ON YOUR COMPUTER (needs Node.js 22 or newer)
  npm install
  npm run dev        Opens a development copy. Offline mode is off here.
  npm run build      Makes the real app in the dist folder.
  npm run preview    Shows the built app at http://localhost:4173, with offline mode.

TEST IT
  npm test                                    Quick checks of storage and logic.
  npx playwright install chromium webkit      Needed once.
  npm run build && npm run test:e2e           Uses the app like a phone would, including
                                              updating from V1. Needs the v1.0 git tag.

PUBLISH IT
  Netlify builds the app using netlify.toml and publishes only the dist folder.
  Do not upload the repository folder by hand: it is source code, not the app.
  Uploading only dist by hand leaves out the visit counter functions.

WHERE THINGS ARE
  src/screens       One file per screen.
  src/components    Parts shared by screens.
  src/lib           Storage, templates, photos, GPS, export. No screen code.
  public            Artwork, icons, share page, counter page, service worker.
  netlify/functions Visit counter.

IMPORTANT
  Observations, photos, voice notes and positions are stored only on the device.
  Clearing the browser's site data deletes them. Back up first (Saved Records > Back up).
  Keep the database name and version in src/lib/db.js and the file name
  service-worker.js. Phones that already have EcoSnap depend on them.
