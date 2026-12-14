export const gpsText = gps =>
  `${gps.lat.toFixed(6)}, ${gps.lon.toFixed(6)}` + (gps.acc ? ` (±${Math.round(gps.acc)} m)` : '');

export const gpsLocationText = gps => `GPS ${gps.lat.toFixed(5)}, ${gps.lon.toFixed(5)}`;

export const mapUrl = gps =>
  `https://www.openstreetmap.org/?mlat=${gps.lat}&mlon=${gps.lon}#map=17/${gps.lat}/${gps.lon}`;

// Asks the device for its position. Works without internet, best outdoors.
export function findPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('GPS is not available on this device.'));
    navigator.geolocation.getCurrentPosition(
      ({ coords, timestamp }) => resolve({
        lat: coords.latitude, lon: coords.longitude, acc: coords.accuracy, alt: coords.altitude,
        time: new Date(timestamp).toISOString(),
      }),
      error => reject(new Error(error.code === 1
        ? 'Location permission denied. Allow location access in your browser settings.'
        : `Could not get a GPS fix (${error.message}). Try again outdoors.`)),
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 },
    );
  });
}
