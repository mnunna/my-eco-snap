> Status: planned (after the December 18 review). Not specced yet. To start, remove this line and run `/opsx:propose observation-map`.

## Why

V1 stores GPS but only links to an online map, one record at a time. Researchers cannot see where finds cluster.

## What Changes

- A map of every record with a position, with an icon and color per category.
- Tapping a pin shows the record and opens it. A list of the same records sits next to the map.
- With no signal, pins still show on a plain grid with a scale bar. Map images already viewed are reused.
- The map says how many records have no position, and marks weak GPS fixes.

## Reuse

Pin, bounds and accuracy logic from BioGlow Discovery, and Leaflet. Its React map screen is adapted and simplified.

## Notes

- Respect map provider rules: credit them, and do not bulk-download tiles.
- Map providers can see which area is viewed. Offer a "no background" choice.
- Exact locations of rare species can be sensitive. Do not add public map sharing.
