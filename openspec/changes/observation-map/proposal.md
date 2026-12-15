## Why

V1 stores GPS but only links to an online map, one record at a time. Researchers cannot see where finds cluster.

## What Changes

- A **Show map** button in Saved Records and on the Dashboard. It opens a map section inside the same page, not a new tab or another app. **Hide map** closes it.
- The map shows a pin for every record with a position, with an icon and color per category, and starts zoomed to fit them all. When Saved Records shows only one category, the map shows the same records as the list.
- The map has its own zoom in and zoom out buttons, pinch and drag. Zooming the map does not zoom the page.
- Tapping a pin shows a short summary of the record, with a button to open it.
- With a connection, pins sit on an online map background. With no signal, the same pins show on a plain grid with a scale bar, and a note says that the background needs a connection.
- The map says how many records have no position, and marks weak GPS fixes.

## Decisions (December 15, 2026)

- **No offline map images.** EcoSnap does not download or save them. This keeps the app small and leaves nothing for people to set up.
- **No Apple Maps or Google Maps.** A web app cannot show the phone's own map inside its page, and opening another app takes people out of EcoSnap.
- The "Open map" link on each record stays as it is: online only.

## Capabilities

### New Capabilities
- `observation-map`: pins for all records with a position, inside Saved Records and the Dashboard.

## Reuse

Ideas from BioGlow Discovery: pins over a grid that needs no connection, marking weak GPS, and a background that can be turned off. No code is copied. Leaflet (about 150 KB, BSD license) is saved with the app, so pins work offline.

## Notes

- Map images come from OpenStreetMap. Its rules (read December 15, 2026) ask for credit on the map and forbid saving images for offline use.
- Map providers can see which area is viewed. Offer a "no background" choice.
- Exact locations of rare species can be sensitive. Do not add public map sharing.
- The map must not trap scrolling: on a phone, people still need to move past it down the page.
- Several records can share one spot. Each of them must still be reachable.
- Zoom buttons and pins need to be large enough for glove mode.
