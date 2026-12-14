## Why

A butterfly can leave in seconds. Testing V1 showed that nothing can be saved until a template is chosen and a name is typed.

## What Changes

- A large **Quick Capture** button on the home screen opens the camera straight away.
- The observation is saved as soon as the photo is taken, with the time. GPS is added when it arrives. If it doesn't, the observation is kept and marked "No position".
- A voice note can be added with one more tap.
- The observation is marked **Needs details**. The home screen shows how many are waiting. Opening one lets you choose a template and fill it in.
- An observation that started without a name can be saved again without one. It stays marked Needs details.

## Capabilities

### New Capabilities

- `quick-capture`: saving a photo first, and adding the position, voice note and details later.

### Modified Capabilities

- `observation-capture`: the name is no longer required when completing an observation that has none.
- `field-notebook`: shows which observations need details or have no position, and can list only those that need details.

Their base specs are still in `react-foundation` and `protect-field-data`, which must be archived first.

## Reuse

"Save first, attach position later" from BioGlow Discovery; the Quick Photo + Voice idea from Eco Note. Ideas only, no code is copied.

## Impact

- Home, notebook, template list and form screens, and one new screen after a capture.
- Records can now exist without a name or template. The database and backup format do not change, and V1 can still read them.
- Research export and the dashboard must handle records without a name or template.

## Not included

Field Mode's larger controls, video, and a camera built into the app.
