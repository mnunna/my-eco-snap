// Glove Mode: larger controls and stronger contrast, for gloves, wet hands and rain.
// It works with both themes. It is the class "field" on the page (its older name). Its looks are in field.css.
// index.html turns it on again when the app opens.
const page = () => document.documentElement.classList;

export const isFieldMode = () => page().contains('field');

export function setFieldMode(on) {
  page().toggle('field', on);
  try {
    if (on) localStorage.setItem('ecosnap-field-mode', 'on');
    else localStorage.removeItem('ecosnap-field-mode');
  } catch { /* some browsers refuse; it then lasts until the app is closed */ }
}
