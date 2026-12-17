import BackupCard from '../components/BackupCard.jsx';
import { useTotals } from '../components/useTotals.js';

// Getting observations off this device, and back onto it.
export default function Backup({ from, home, back }) {
  const { records, samples, real, unsafe, problem, reload } = useTotals();
  return (
    <section className="screen">
      <button className={'back' + (from ? '' : ' to-home')} onClick={from ? back : home}>← {from || 'Home'}</button>
      <h2>Back up & export</h2>
      <p className="muted">One file with a spreadsheet, your photos and voice notes, ready for the lab</p>
      {problem && <p className="problem">{problem}</p>}
      {records && <BackupCard total={real} samples={samples} unsafe={unsafe} onChange={reload} />}
    </section>
  );
}
