> Status: planned (this week). Not specced yet. To start, remove this line and run `/opsx:propose quick-capture`.

## Why

A butterfly can leave in seconds. V1 asks for a template and a typed name before anything can be saved.

## What Changes

- A large **Quick Capture** button on the home screen opens the camera straight away.
- The record is saved as soon as the photo is taken, with the time. GPS is added when it arrives; if it doesn't, the record is kept and marked "no position".
- An optional voice note can be added with one more tap.
- The record is marked **Needs details**. The home screen shows how many are waiting, and opening one lets you choose a template and fill it in.

## Reuse

"Save first, attach position later" from BioGlow Discovery; the Quick Photo + Voice idea from Eco Note.

## Depends on

`protect-field-data` (editing saved records).

## Impact

Home screen, form and notebook. Records can now exist without a name or template, so the notebook, export and dashboard must handle that.
