import { readCount } from '../lib/records.js';

// Answers to tap, under a text box. Tapping the chosen one again clears it.
// Hidden while the box holds other words, so a stray tap cannot replace what was typed.
export function Choices({ field, options, value, onChange }) {
  if (value.trim() && !options.includes(value)) return null;
  return (
    <div className="picks" role="group" aria-label={`Choices for ${field}`}>
      {options.map(option => (
        <button key={option} type="button" className="pick" aria-pressed={value === option}
          onClick={() => onChange(value === option ? '' : option)}>{option}</button>
      ))}
    </div>
  );
}

// Starts empty and not at 1: an empty count means that nobody counted.
export function Count({ value, onChange }) {
  return (
    <div className="count">
      <label htmlFor="count">How many?</label>
      <button type="button" aria-label="One less" disabled={!value} onClick={() => onChange(readCount(value - 1))}>−</button>
      <input id="count" inputMode="numeric" autoComplete="off" placeholder="–" value={value ?? ''} onChange={e => onChange(readCount(e.target.value))} />
      <button type="button" aria-label="One more" onClick={() => onChange(readCount((value || 0) + 1))}>+</button>
    </div>
  );
}
