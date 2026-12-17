import { useSyncExternalStore } from 'react';

// How much room there is. It follows the window, so it also fits split screen on an iPad.
//   wide   the menu is at the side, and screens can have two columns. Not for a phone on its side: too low for the menu.
//   split  Records shows the list and one observation next to each other
//   full   the side menu has room for words next to its icons
//   mouse  a computer, where people more often finish observations than take photos
const queries = {
  wide: '(min-width:700px) and (min-height:500px)',
  split: '(min-width:1000px) and (min-height:500px)',
  full: '(min-width:1200px) and (min-height:500px)',
  mouse: '(hover:hover) and (pointer:fine)',
};
const lists = Object.entries(queries).map(([name, query]) => [name, window.matchMedia(query)]);
const read = () => Object.fromEntries(lists.map(([name, list]) => [name, list.matches]));
let layout = read();

function subscribe(tell) {
  const update = () => {
    const next = read();
    if (Object.keys(queries).every(name => next[name] === layout[name])) return; // React compares the object itself
    layout = next;
    tell();
  };
  for (const [, list] of lists) list.addEventListener('change', update);
  update(); // it may have changed before this screen was shown
  return () => { for (const [, list] of lists) list.removeEventListener('change', update); };
}

export const useLayout = () => useSyncExternalStore(subscribe, () => layout);
