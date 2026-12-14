"use strict";
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

// Journal templates — artwork and field labels follow the reference designs.
const templates = {
  plant: { icon: '🌱', name: 'Plant', fields: ['Discovery name', 'Location / habitat', 'Leaf shape', 'Leaf color', 'Plant height'] },
  animal: { icon: '🐾', name: 'Animal', fields: ['Discovery name', 'Location / habitat', 'Animal type', 'Behavior', 'Habitat'] },
  reptile: { icon: '🦎', name: 'Reptile', fields: ['Discovery name', 'Location / habitat', 'Skin pattern', 'Habitat', 'Movement'] },
  carbon: { icon: '🌎', name: 'Carbon Cycle', fields: ['Discovery name', 'Location / habitat', 'Observation type', 'Carbon source', 'Environmental impact'] }
};
let selected = 'plant';
let draft = { photos: [], audio: [], gps: null };
const liveUrls = new Set();
function blobUrl(blob) { const u = URL.createObjectURL(blob); liveUrls.add(u); return u; }
function freeUrls() { liveUrls.forEach(u => URL.revokeObjectURL(u)); liveUrls.clear(); }

function show(view) {
  const target = view === 'notebook' ? 'notebookScreen' : view;
  if (view !== 'formScreen') stopRecording(true);
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('hidden', s.id !== target));
  if (view === 'notebook') renderNotebook();
  if (view === 'offline') renderOffline();
  document.querySelector('.shell').classList.toggle('on-home', view === 'home');
  window.scrollTo(0, 0);
}

/* ---------- Template form ---------- */
function openForm(type) {
  selected = type;
  const t = templates[type];
  freeUrls();
  draft = { photos: [], audio: [], gps: null };
  $('form').reset();
  $('form').className = 'journal j-' + type;
  $('formTitle').textContent = t.name + ' observation';
  $('jHead').src = `./img/tpl/${type}-head.jpg`;
  $('jHead').alt = 'EcoSnap Field Journal — ' + t.name + ' observation';
  $('jSide').src = `./img/tpl/${type}-art.png`;
  $('jArt').src = $('jSide').src;
  $('jFoot').src = type === 'reptile' || type === 'animal' ? $('jSide').src : '';
  $('jFoot').hidden = !$('jFoot').getAttribute('src');
  $('jNotesIcon').src = `./img/tpl/${type}-i5.png`;
  const box = $('jFields');
  box.replaceChildren();
  t.fields.forEach((field, i) => {
    const id = i === 0 ? 'name' : i === 1 ? 'loc' : 'extra' + i;
    const label = el('label', { htmlFor: id, className: 'j-label' },
      el('img', { src: `./img/tpl/${type}-i${i}.png`, alt: '' }),
      el('span', { textContent: field + (type === 'plant' || type === 'reptile' ? ':' : '') }));
    const input = el('input', { id, maxLength: i === 0 ? 120 : 160, autocomplete: 'off' });
    if (i >= 2) input.dataset.field = field;
    const wrap = el('div', { className: 'j-input' }, input);
    if (i === 1) {
      const g = el('button', { type: 'button', className: 'gps-mini', title: 'Use GPS location', textContent: '📍' });
      g.setAttribute('aria-label', 'Use GPS location');
      g.onclick = getGps;
      wrap.append(g);
    }
    box.append(el('div', { className: 'j-row' }, label, wrap));
  });
  renderDraftMedia();
  $('gpsOut').hidden = true;
  show('formScreen');
}

/* ---------- Camera ---------- */
async function compressImage(file) {
  // Shrinks large photos so many fit in device storage; falls back to the original file.
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const max = 1600, scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = el('canvas', { width: Math.round(bmp.width * scale), height: Math.round(bmp.height * scale) });
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close?.();
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
    return blob && blob.size < file.size ? blob : file;
  } catch { return file; }
}
async function addPhotos(files) {
  for (const f of files) {
    if (!f.type.startsWith('image/')) continue;
    const blob = await compressImage(f);
    draft.photos.push({ blob, type: blob.type || 'image/jpeg', takenAt: new Date().toISOString() });
  }
  renderDraftMedia();
}
$('photoBtn').onclick = () => $('photoInput').click();
$('galleryBtn').onclick = () => $('galleryInput').click();
$('photoInput').onchange = e => { addPhotos([...e.target.files]); e.target.value = ''; };
$('galleryInput').onchange = e => { addPhotos([...e.target.files]); e.target.value = ''; };

/* ---------- Voice recording ---------- */
let recorder = null, recStream = null, recChunks = [], recStart = 0, recTimer = null, recDiscard = false;
function pickMime() {
  if (!window.MediaRecorder?.isTypeSupported) return '';
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(m => MediaRecorder.isTypeSupported(m)) || '';
}
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
async function startRecording() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { alert('Voice recording is not supported in this browser.'); return; }
  try { recStream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { alert('Microphone unavailable: please allow microphone access. (' + e.message + ')'); return; }
  const mime = pickMime();
  recorder = new MediaRecorder(recStream, mime ? { mimeType: mime } : undefined);
  recChunks = []; recDiscard = false;
  recorder.ondataavailable = e => e.data.size && recChunks.push(e.data);
  recorder.onstop = () => {
    recStream.getTracks().forEach(t => t.stop());
    clearInterval(recTimer);
    $('recOut').hidden = true;
    $('voiceLabel').textContent = 'Record';
    $('voiceBtn').classList.remove('recording');
    if (!recDiscard && recChunks.length) {
      const blob = new Blob(recChunks, { type: recorder.mimeType || mime || 'audio/webm' });
      draft.audio.push({ blob, type: blob.type, duration: Math.round((Date.now() - recStart) / 1000), recordedAt: new Date().toISOString() });
      renderDraftMedia();
    }
    recorder = null;
  };
  recorder.start(1000);
  recStart = Date.now();
  $('recOut').hidden = false; $('recTime').textContent = '0:00';
  $('voiceLabel').textContent = 'Stop';
  $('voiceBtn').classList.add('recording');
  recTimer = setInterval(() => $('recTime').textContent = fmt((Date.now() - recStart) / 1000), 500);
}
function stopRecording(discard = false) { if (recorder && recorder.state !== 'inactive') { recDiscard = discard; recorder.stop(); } }
$('voiceBtn').onclick = () => recorder ? stopRecording() : startRecording();

/* ---------- GPS ---------- */
function gpsText(g) { return `${g.lat.toFixed(6)}, ${g.lon.toFixed(6)}` + (g.acc ? ` (±${Math.round(g.acc)} m)` : ''); }
function mapLink(g) { return el('a', { href: `https://www.openstreetmap.org/?mlat=${g.lat}&mlon=${g.lon}#map=17/${g.lat}/${g.lon}`, target: '_blank', rel: 'noopener', textContent: 'Open map' }); }
function getGps() {
  const out = $('gpsOut');
  out.hidden = false;
  if (!navigator.geolocation) { out.textContent = 'GPS is not available on this device.'; return; }
  out.textContent = '📡 Finding your location… (works without internet, best outdoors)';
  navigator.geolocation.getCurrentPosition(p => {
    const c = p.coords;
    draft.gps = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, alt: c.altitude, time: new Date(p.timestamp).toISOString() };
    out.replaceChildren(el('b', { textContent: '📍 ' + gpsText(draft.gps) }), ' ');
    if (navigator.onLine) out.append(mapLink(draft.gps));
    const loc = $('loc');
    if (loc && !loc.value.trim()) loc.value = `GPS ${draft.gps.lat.toFixed(5)}, ${draft.gps.lon.toFixed(5)}`;
  }, e => {
    out.textContent = e.code === 1 ? 'Location permission denied. Allow location access in your browser settings.' : 'Could not get a GPS fix (' + e.message + '). Try again outdoors.';
  }, { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 });
}
$('gpsBtn').onclick = getGps;

/* ---------- Draft media preview ---------- */
function renderDraftMedia() {
  const pl = $('photoList'), al = $('audioList');
  pl.replaceChildren(); al.replaceChildren();
  draft.photos.forEach((p, i) => {
    const rm = el('button', { type: 'button', className: 'rm', textContent: '×', title: 'Remove photo' });
    rm.onclick = () => { draft.photos.splice(i, 1); renderDraftMedia(); };
    pl.append(el('div', { className: 'thumb' }, el('img', { src: blobUrl(p.blob), alt: 'Captured photo ' + (i + 1) }), rm));
  });
  draft.audio.forEach((a, i) => {
    const rm = el('button', { type: 'button', className: 'rm-a', textContent: 'Delete' });
    rm.onclick = () => { draft.audio.splice(i, 1); renderDraftMedia(); };
    al.append(el('div', { className: 'clip' }, el('span', { textContent: '🎙️ ' + fmt(a.duration) }), el('audio', { controls: true, src: blobUrl(a.blob), preload: 'metadata' }), rm));
  });
}

/* ---------- Save ---------- */
$('form').onsubmit = async event => {
  event.preventDefault();
  if (recorder) { alert('Stop the voice recording before saving.'); return; }
  const species = $('name').value.trim();
  if (!species) { $('name').focus(); $('name').closest('.j-row').classList.add('invalid'); return; }
  const details = {};
  document.querySelectorAll('#jFields [data-field]').forEach(input => details[input.dataset.field] = input.value.trim());
  const record = {
    id: crypto.randomUUID(), type: selected, species, location: $('loc').value.trim(),
    notes: $('notes').value.trim(), details, gps: draft.gps,
    photos: draft.photos, audio: draft.audio, createdAt: new Date().toISOString()
  };
  try {
    await EcoDB.save(record);
    navigator.storage?.persist?.().catch(() => {});
    freeUrls();
    show('saved');
  } catch (e) { alert('Saving failed: ' + e.message + (e.name === 'QuotaExceededError' ? ' — device storage is full.' : '')); }
};
document.addEventListener('input', e => e.target.id === 'name' && e.target.closest('.j-row')?.classList.remove('invalid'));

/* ---------- Template chooser ---------- */
for (const [key, t] of Object.entries(templates)) {
  const b = el('button', { type: 'button', className: 'choice' },
    el('span', { className: 'emoji', textContent: t.icon }), el('span', { textContent: t.name + ' observation' }), el('span', { className: 'arrow', textContent: '›' }));
  b.addEventListener('click', () => openForm(key));
  $('choices').append(b);
}
$('new').onclick = () => show('choose');
$('notebook').onclick = () => show('notebook');
$('offlineBtn').onclick = () => show('offline');
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => show(b.dataset.view));

/* ---------- Notebook ---------- */
async function renderNotebook() {
  const box = $('records');
  freeUrls();
  box.replaceChildren();
  try {
    const records = await EcoDB.list();
    if (!records.length) box.append(el('p', { className: 'muted', textContent: 'No observations yet. Tap New Observation to start.' }));
    for (const r of records) {
      const card = el('article', { className: 'record' },
        el('h3', { textContent: (templates[r.type]?.icon || '🌿') + ' ' + r.species }),
        el('small', { textContent: new Date(r.createdAt).toLocaleString() + ' · ' + (templates[r.type]?.name || r.type) }));
      if (r.location) card.append(el('p', { textContent: 'Location / habitat: ' + r.location }));
      for (const [k, v] of Object.entries(r.details || {})) if (v) card.append(el('p', { textContent: k + ': ' + v }));
      if (r.gps) { const p = el('p', { className: 'gps-line', textContent: '📍 ' + gpsText(r.gps) + ' ' }); if (navigator.onLine) p.append(mapLink(r.gps)); card.append(p); }
      if (r.notes) card.append(el('p', { textContent: 'Notes: ' + r.notes }));
      if (r.photos?.length) {
        const g = el('div', { className: 'photo-list' });
        r.photos.forEach((p, i) => { const u = blobUrl(p.blob); g.append(el('a', { className: 'thumb', href: u, target: '_blank' }, el('img', { src: u, alt: r.species + ' photo ' + (i + 1), loading: 'lazy' }))); });
        card.append(g);
      }
      (r.audio || []).forEach(a => card.append(el('div', { className: 'clip' }, el('span', { textContent: '🎙️ ' + fmt(a.duration || 0) }), el('audio', { controls: true, preload: 'metadata', src: blobUrl(a.blob) }))));
      const del = el('button', { className: 'del-one', textContent: 'Delete' });
      del.onclick = async () => { if (confirm('Delete this observation?')) { await EcoDB.remove(r.id); renderNotebook(); } };
      card.append(del);
      box.append(card);
    }
  } catch (e) { box.textContent = 'Could not load notebook: ' + e.message; }
}
const toDataUrl = blob => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(fr.error); fr.readAsDataURL(blob); });
$('export').onclick = async () => {
  try {
    const data = await EcoDB.list();
    for (const r of data) {
      for (const p of r.photos || []) p.blob = await toDataUrl(p.blob);
      for (const a of r.audio || []) a.blob = await toDataUrl(a.blob);
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = el('a', { href: url, download: 'ecosnap-field-notebook.json' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch (e) { alert('Export failed: ' + e.message); }
};
$('clear').onclick = async () => { if (!confirm('Delete ALL EcoSnap observations stored in this browser?')) return; try { await EcoDB.clear(); renderNotebook(); } catch (e) { alert(e.message); } };

/* ---------- Online / offline ---------- */
function updateStatus() {
  const on = navigator.onLine;
  $('status').textContent = on ? 'ONLINE' : 'OFFLINE';
  if (!$('offline').classList.contains('hidden')) renderOffline();
}
window.addEventListener('online', updateStatus);
window.addEventListener('offline', updateStatus);
updateStatus();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(e => console.warn('Service worker:', e)));

function setVal(id, text, ok) { const n = $(id); n.textContent = text; n.className = ok === undefined ? '' : ok ? 'good' : 'bad'; }
async function isCached() {
  if (!('caches' in window)) return false;
  for (const f of self.ECO_FILES) if (!(await caches.match(new URL(f, location.href).href, { ignoreSearch: true }))) return false;
  return true;
}
async function renderOffline() {
  setVal('offConn', navigator.onLine ? 'Online' : 'Offline', navigator.onLine);
  try { const ok = await isCached(); setVal('offCache', ok ? 'Ready ✓' : 'Not yet', ok); } catch { setVal('offCache', 'Unavailable', false); }
  try { setVal('offCount', String((await EcoDB.list()).length)); } catch { setVal('offCount', '—'); }
}
$('offPrepare').onclick = async () => {
  const btn = $('offPrepare');
  if (!navigator.onLine) { alert('Connect to the internet once to download EcoSnap for offline use.'); return; }
  btn.disabled = true; btn.textContent = 'Downloading…';
  try { const c = await caches.open(self.ECO_CACHE); await c.addAll(self.ECO_FILES); btn.textContent = '✓ Ready for offline use'; }
  catch (e) { btn.textContent = '⟳ Make app available offline'; alert('Could not prepare offline mode: ' + e.message); }
  finally { btn.disabled = false; renderOffline(); }
};
document.querySelector('.shell').classList.add('on-home');

// Visit counter: tells the server each time EcoSnap is opened online, with an anonymous
// random ID kept on this device so repeat opens are counted as the same person.
(function trackVisit() {
  if (!navigator.onLine) return;
  try {
    let id = localStorage.getItem('ecosnap-visitor');
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('ecosnap-visitor', id); }
    const src = (new URLSearchParams(location.search).get('src') || 'direct').toLowerCase().slice(0, 32);
    const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    fetch('/api/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visitorId: id, source: src, installed }), keepalive: true }).catch(() => {});
  } catch { /* counting is best-effort and must never break the app */ }
})();
