import { gpsText } from '../lib/gps.js';
import { addPosition, positionSearch } from '../lib/quick.js';

// The position of a saved observation, which may still be on its way.
export default function Position({ record }) {
  const search = positionSearch(record.id);
  if (record.gps) return <p className="gps-out"><b>📍 {gpsText(record.gps)}</b></p>;
  if (search === 'finding') return <p className="gps-out">📡 Finding your location… You can carry on.</p>;
  return (
    <div className="gps-out">
      <b>No position.</b> {search}
      <div className="card-btns">
        <button className="card-btn" onClick={() => addPosition(record.id)}>{search ? 'Try again' : 'Add where I am now'}</button>
      </div>
    </div>
  );
}
