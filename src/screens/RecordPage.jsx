import RecordDetails from '../components/RecordDetails.jsx';

// Everything about one observation.
export default function RecordPage({ recordId, from, online, back, show }) {
  return (
    <section className="screen">
      <button className="back" onClick={back}>← {from || 'Records'}</button>
      <RecordDetails recordId={recordId} online={online} show={show} onDeleted={back} />
    </section>
  );
}
