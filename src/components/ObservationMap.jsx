import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { legendFor, pinsFor, setBackground, wantsBackground, WEAK_METERS } from '../lib/mapPins.js';
import { useOnline } from './useOnline.js';

// The online background. Its rules: https://operations.osmfoundation.org/policies/tiles/
// They ask for credit on the map, and forbid saving map images for offline use.
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const CREDIT = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener"><span>© OpenStreetMap contributors</span></a>';

// Plain squares that need no connection. They are always there, under the online background.
const Grid = L.GridLayer.extend({ createTile: () => L.DomUtil.create('div', 'grid-tile') });

const spot = pin => [pin.lat, pin.lon];

// With `at`, that observation is already picked. `compact` leaves out the list of colors and the buttons.
// Without onOpen, nothing is said about a pin: it is already on the screen.
export default function ObservationMap({ records, at: first, compact, onOpen }) {
  const online = useOnline();
  const box = useRef(null); // the element that Leaflet draws in
  const map = useRef(null);
  const markers = useRef(new Map()); // record ID to marker
  const seen = useRef(new Set()); // places the map was already zoomed to fit
  const [background, setBackgroundState] = useState(wantsBackground);
  const [failed, setFailed] = useState(false); // the background did not load
  const [picked, setPicked] = useState({ ids: first ? [first] : [], at: 0 }); // the pins under the last tap, and which one is shown

  const pins = pinsFor(records);
  const hidden = records.length - pins.length;
  const choices = picked.ids.map(id => pins.find(pin => pin.id === id)).filter(Boolean); // without deleted ones
  const at = Math.min(picked.at, choices.length - 1);
  const pin = choices[at];
  const pinsKey = JSON.stringify(pins);

  // Zooms to fit every pin, and keeps them clear of the zoom buttons and the credit.
  function showAll() {
    const part = name => box.current.querySelector(name);
    const pinSize = part('.pin').offsetWidth;
    map.current.invalidateSize(); // the box has no size while there are no pins
    map.current.fitBounds(pins.map(spot), {
      paddingTopLeft: [part('.leaflet-bar').offsetWidth + 10 + pinSize, pinSize],
      paddingBottomRight: [pinSize, part('.leaflet-control-attribution').offsetHeight + pinSize],
      maxZoom: 17,
    });
  }

  // The map itself: made once, removed when it is closed.
  useEffect(() => {
    const leaflet = L.map(box.current, { center: [0, 0], zoom: 2, maxZoom: 19, scrollWheelZoom: false });
    leaflet.attributionControl.setPrefix(false);
    L.control.scale({ imperial: false, position: 'topright', maxWidth: 150 }).addTo(leaflet);
    new Grid({ maxZoom: 19 }).addTo(leaflet);
    // A wheel scrolls the page. A pinch on a trackpad arrives as a wheel with Ctrl, and zooms the map.
    const onWheel = e => leaflet.scrollWheelZoom[e.ctrlKey ? 'enable' : 'disable']();
    box.current.addEventListener('wheel', onWheel, { capture: true, passive: true });
    leaflet.on('click', () => setPicked({ ids: [], at: 0 }));
    map.current = leaflet;
    return () => { leaflet.remove(); markers.current.clear(); seen.current.clear(); };
  }, []);

  // The online background. When it is off, nothing is asked from the map provider.
  useEffect(() => {
    if (!online || !background) return;
    setFailed(false);
    const tiles = L.tileLayer(TILES, { maxZoom: 19, attribution: CREDIT });
    tiles.on('tileerror', () => setFailed(true)).on('tileload', () => setFailed(false));
    tiles.addTo(map.current);
    return () => { tiles.remove(); tiles.off(); };
  }, [online, background]);

  // The pins.
  useEffect(() => {
    // Every pin that touches the tapped one on the screen, with the tapped one first.
    function pick(tapped) {
      const place = p => map.current.latLngToContainerPoint(spot(p));
      const reach = markers.current.get(tapped.id).getElement().offsetWidth * 0.75;
      const near = pins.filter(p => p !== tapped && place(p).distanceTo(place(tapped)) < reach);
      setPicked({ ids: [tapped, ...near].map(p => p.id), at: 0 });
    }
    for (const p of pins) {
      const html = `<span style="border-color:${p.color}">${p.icon}</span>`; // both come from our own lists
      const icon = L.divIcon({ className: 'pin' + (p.weak ? ' weak' : ''), html, iconSize: null });
      markers.current.set(p.id, L.marker(spot(p), { icon, title: p.title }).on('click', () => pick(p)).addTo(map.current));
    }
    const isNew = pins.filter(p => !seen.current.has(String(spot(p))));
    for (const p of isNew) seen.current.add(String(spot(p)));
    if (isNew.length) showAll();
    return () => { for (const marker of markers.current.values()) marker.remove(); markers.current.clear(); };
  }, [pinsKey]);

  // The chosen pin comes to the front, with a circle for how far off it may be.
  useEffect(() => {
    if (!pin) return;
    const marker = markers.current.get(pin.id);
    marker.setZIndexOffset(10000).getElement().classList.add('picked');
    const circle = pin.acc && L.circle(spot(pin), { radius: pin.acc, color: pin.color, weight: 2, fillOpacity: 0.12, interactive: false }).addTo(map.current);
    return () => {
      marker.setZIndexOffset(0).getElement()?.classList.remove('picked');
      if (circle) circle.remove();
    };
  }, [pin?.id, pinsKey]);

  function switchBackground() {
    setBackground(!background);
    setBackgroundState(!background);
  }
  const note = !background ? 'Background off. Nothing is requested from the map provider.'
    : !online ? 'No internet. Your pins are on a plain grid. Connect to see the map background.'
      : failed ? 'The map background could not load. Your pins still work.'
        : 'The background comes from OpenStreetMap, which can see the area you view. Your observations are not sent.';

  return (
    <section className={'map-section' + (compact ? ' compact' : '')} aria-label="Map">
      <div className="map-frame" ref={box} hidden={!pins.length} />
      {!pins.length && <p className="muted">{compact && !onOpen ? 'No position saved.' : 'None of these observations has a position yet.'}</p>}
      {pin && onOpen && (
        <div className="map-pick" role="status">
          <b>{pin.icon} {pin.title}</b>
          <small>{pin.about}</small>
          {pin.acc > 0 && <small>Position ±{Math.round(pin.acc)} m{pin.weak && ' (weak signal)'}</small>}
          <div className="card-btns">
            <button className="card-btn strong" onClick={() => onOpen(pin.id)}>Open observation</button>
            {choices.length > 1 && <button className="card-btn" onClick={() => setPicked({ ids: picked.ids, at: (at + 1) % choices.length })}>Next ({at + 1} of {choices.length} here)</button>}
          </div>
        </div>
      )}
      {compact && onOpen && pins.length > 0 && <p className="muted" role="status">{note}</p>}
      {!compact && pins.length > 0 && <>
        <ul className="map-legend">
          {legendFor(pins).map(({ category, icon, color, name }) => <li key={category}><i style={{ borderColor: color }} />{icon} {name}</li>)}
          {pins.some(p => p.weak) && <li><i className="weak" />May be off by more than {WEAK_METERS} m</li>}
        </ul>
        {hidden > 0 && <p className="muted">{hidden} without a position {hidden === 1 ? 'is' : 'are'} not on the map.</p>}
        <p className="muted" role="status">{note}</p>
        <div className="card-btns">
          <button className="card-btn" onClick={showAll}>Show all pins</button>
          <button className="card-btn" aria-pressed={background} onClick={switchBackground}>Map background: {background ? 'on' : 'off'}</button>
        </div>
      </>}
    </section>
  );
}
