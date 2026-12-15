// Light or dark. With no choice made, the phone's own setting decides.
// The choice is data-theme on the page; its colors are at the top of style.css.
// index.html sets it again when the app opens, before anything is drawn.
const KEY = 'ecosnap-theme';
const BAR = { light: '#f4f7ef', dark: '#0a1614' }; // --bg of each theme, for the phone's status bar

const page = () => document.documentElement;
const phoneTheme = () => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export const currentTheme = () => page().dataset.theme || phoneTheme();

// Keeps the phone's status bar the color of the app. index.html has one for each phone setting.
export function colorStatusBar() {
  const chosen = page().dataset.theme;
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.content = BAR[chosen || (meta.media.includes('dark') ? 'dark' : 'light')];
  }
}

export function setTheme(theme) {
  page().dataset.theme = theme;
  colorStatusBar();
  try {
    localStorage.setItem(KEY, theme);
  } catch { /* some browsers refuse; it then lasts until the app is closed */ }
}
