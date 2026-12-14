ECOSNAP COMPLETE STEP 1 — ANDROID + NETLIFY

FILES: index.html, style.css, files.js, db.js, app.js, service-worker.js, manifest.webmanifest, forest.svg, icon.svg, icon-192.png, icon-512.png and the img/tpl folder (template artwork).

EASIEST DEPLOYMENT:
1. Download EcoSnap_Complete_Netlify.zip.
2. On Netlify, create a new deployment by uploading the ZIP if the upload interface supports ZIP archives, or extract the ZIP and deploy the entire contents of the folder.
3. IMPORTANT: index.html, style.css, db.js, and app.js must all be at the SITE ROOT, not buried inside a nested folder.
4. After deployment, open https://YOUR-SITE.netlify.app/style.css and https://YOUR-SITE.netlify.app/app.js. Both should show source code rather than a 404 page.
5. Refresh the app in Chrome. If an old version persists, clear site storage/cache (this can delete local observations).
6. Test New Observation > Save > Field Notebook.
7. Load the site once online, then disconnect internet and reload to verify offline use.
8. In Android Chrome, menu > Install app or Add to Home screen.

This version saves observations, photos (camera), voice recordings and GPS coordinates locally in IndexedDB. Everything works offline. Cloud sync is NOT included yet. Records are local to the browser/device; export JSON for backup.

For local computer testing, run python -m http.server 8000 from this folder and visit http://localhost:8000.
