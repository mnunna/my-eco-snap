## Why

Using the app ourselves, it was not clear how online and offline work. "Offline Mode" looked like a switch but opened a status page, and nothing on the home screen said whether the app was safe to take into the field. We also found that with a very weak signal the app could wait on the network instead of opening its saved copy.

## What Changes

- The label at the top right of every screen says **✓ Ready for offline** once the app is saved. Until then it says ONLINE, and home shows a **Save for offline** button: one tap downloads everything, with progress, and a failure is explained with another try.
- The Offline Mode screen is removed. It had nothing left to do. Its QR code link moves to the home menu.
- "Ready" means the app would really open with no internet, not only that files were saved.
- When the connection drops, a line under the header says whether EcoSnap keeps working.
- With a weak signal, a saved page opens after 4 seconds at most.

There is no mode to switch on. Once saved, the app works with or without a connection, so nobody can forget the switch.

## Capabilities

### Modified Capabilities

- `offline-app`: changes the status and preparation requirement, and adds weak signal. Its base spec is still in `react-foundation`, which must be archived first.

## Impact

- Home screen, offline storage code and the service worker. Records are not touched.

## Not included

The printable PDF (11 MB) and the visit counter page stay online only. Map links need internet.
