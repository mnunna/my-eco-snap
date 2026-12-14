export default function Saved({ show }) {
  return (
    <section className="screen">
      <div className="check">✓</div>
      <h2 className="center">Observation saved!</h2>
      <p className="muted center">Stored on this device. You can reopen it without internet.</p>
      <button className="btn primary" onClick={() => show('notebook')}>View field notebook</button>
      <button className="btn secondary" onClick={() => show('home')}>Back to home</button>
    </section>
  );
}
