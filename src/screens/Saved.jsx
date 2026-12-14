export default function Saved({ edited, home, show }) {
  return (
    <section className="screen">
      <div className="check">✓</div>
      <h2 className="center">{edited ? 'Changes saved!' : 'Observation saved!'}</h2>
      <p className="muted center">Stored on this device. You can reopen it without internet.</p>
      <button className="btn primary" onClick={() => show('notebook')}>View field notebook</button>
      <button className="btn secondary" onClick={home}>Back to home</button>
    </section>
  );
}
