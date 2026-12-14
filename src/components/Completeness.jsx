// The missing details as buttons. onPick gets the ID of the form field.
export function MissingItems({ missing, onPick }) {
  return (
    <div className="missing">
      {missing.map(item => (
        <button key={item.label} type="button" className="missing-btn" onClick={() => onPick(item.field)}>+ {item.label}</button>
      ))}
    </div>
  );
}

// On the form, above the save button.
export function FormCompleteness({ score: { percent, missing }, onPick }) {
  return (
    <div className="complete">
      <b>{percent}% complete</b>
      <progress max="100" value={percent} aria-label="Completeness" />
      {missing.length > 0
        ? <><p>Still missing. You can save without these.</p><MissingItems missing={missing} onPick={onPick} /></>
        : <p>✓ Nothing is missing.</p>}
    </div>
  );
}

// On a notebook card: one line that opens the list.
export function CardCompleteness({ score: { percent, missing }, onPick }) {
  if (!missing.length) return <p className="complete-line">✓ 100% complete</p>;
  return (
    <details className="complete-line">
      <summary>{percent}% complete · {missing.length} missing</summary>
      <MissingItems missing={missing} onPick={onPick} />
    </details>
  );
}
