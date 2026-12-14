import { templates } from '../lib/templates.js';

export default function ChooseTemplate({ show, onChoose }) {
  return (
    <section className="screen">
      <button className="back" onClick={() => show('home')}>← Home</button>
      <h2>Choose a template</h2>
      <p className="muted">What did you discover?</p>
      <div className="choices">
        {Object.entries(templates).map(([type, template]) => (
          <button key={type} type="button" className="choice" onClick={() => onChoose(type)}>
            <span className="emoji">{template.icon}</span>
            <span>{`${template.name} observation`}</span>
            <span className="arrow">›</span>
          </button>
        ))}
      </div>
    </section>
  );
}
