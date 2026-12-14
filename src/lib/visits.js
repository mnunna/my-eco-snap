// Counts how many people open EcoSnap, using a random ID kept on this device.
// No observation data is sent. A problem here must never interrupt the app.
export function reportVisit() {
  try {
    if (!navigator.onLine) return;
    let id = localStorage.getItem('ecosnap-visitor');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('ecosnap-visitor', id);
    }
    const source = (new URLSearchParams(location.search).get('src') || 'direct').toLowerCase().slice(0, 32);
    const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId: id, source, installed }),
      keepalive: true,
    }).catch(() => {});
  } catch { /* counting is best effort */ }
}
