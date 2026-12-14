> Status: planned (after the December 18 review). Not specced yet. To start, remove this line and run `/opsx:propose species-suggestions`.

## Why

In a published check of re-typed field data, differences clustered in the species name (Bull et al., 2024). V1's name box is free text, so spelling mistakes go unnoticed.

## What Changes

- Suggestions appear after two letters, from names used before and a bundled offline list.
- Matches common and scientific names. Choosing one stores the scientific name.
- Unknown names get a gentle "check the spelling" note. Any text can still be saved.

## Reuse

Matching logic, the React input box and the Amazon species list (about 300 KB, built from GBIF) from BioGlow Discovery. Credit GBIF.

## Notes

This is a smaller first step towards the offline species library. Cards with photos come later, because they need licensed images and expert review.
