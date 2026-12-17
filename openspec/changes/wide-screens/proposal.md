## Why

On an iPad or a computer, EcoSnap was a phone-sized column in the middle of an empty screen. Making that column wider would only give long rows with nothing in them.

## What Changes

- **From 700 px wide and 500 px high**, the menu moves to the side: a narrow strip of icons, and from 1200 px a menu with words. It takes the place of the header and of the buttons on Home.
- **Home** shows what needs details, the latest finds, totals and a map.
- **Records**, from 1000 px, shows the list and the chosen observation next to each other. Below that, an observation opens on its own, as on a phone.
- **The form** has photo, voice, position and notes on the left and the questions on the right. Save stays at the top.
- **Dashboard** has its totals in one row and its charts next to each other.

## Decisions (December 16, 2026)

- **Phones do not change, also on their side.** A phone on its side is wide enough, but too low for the menu. That is why there is a minimum height.
- **The size of the window decides, not the kind of device.** So it also fits split screen on an iPad.
- **Only the menu is replaced when a tablet is turned.** A form stays as it is, with a voice recording that is still going.
- **With a mouse, New Observation comes first; with touch, Quick Capture.** In the field people take photos. At a desk they finish observations.
- **The small maps follow the "Map background" choice.** With it off, they ask nothing from the map provider either.

## Capabilities

### New Capabilities
- `wide-screens`: how the app uses the space on tablets and computers.

## Impact

Nothing about stored observations, backups or spreadsheets changes. `src/components/useLayout.js` has the sizes, and `src/wide.css` the looks.
