// Field Mode: larger controls on a dark screen, for gloves, wet hands and low light.
// It is the class "field" on the page. Its looks are in field.css.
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
