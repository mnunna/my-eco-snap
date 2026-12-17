// Line icons, drawn in the text color so they follow the theme. 24 by 24, like Tabler icons.
const paths = {
  sliders: 'M4 8h4M12 8h8M8 8a2 2 0 1 0 4 0 2 2 0 1 0-4 0M4 16h8M16 16h4M12 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  pencil: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4',
  export: 'M12 15V4M8 8l4-4 4 4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4',
  search: 'M4 10.5a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0M15.5 15.5L20 20',
  leaf: 'M5 21c.5-4.5 2.5-8 7-10M9 18c6.2 0 10.5-3.3 11-12V4h-4.1C9 4 5 8 5 14c0 1.3.3 2.6 1 4z',
  camera: 'M5 7h1a2 2 0 0 0 2-2 1 1 0 0 1 1-1h6a1 1 0 0 1 1 1 2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2M9 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  notebook: 'M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 4v16M13 8h2M13 12h2',
  chart: 'M3 13a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM15 9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM9 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM4 20h14',
  qr: 'M4 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM7 17v.01M14 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM7 7v.01M4 15a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM17 7v.01M14 14h3M20 14v.01M14 14v3M14 20h3M17 17h3M20 17v3',
  download: 'M19 18a3.5 3.5 0 0 0 0-7h-1A5 4.5 0 0 0 7.5 9.5 4 4 0 0 0 6 18M12 13v9M9 19l3 3 3-3',
  chevron: 'M9 6l6 6-6 6',
  sun: 'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M3 12h1m8-9v1m8 8h1m-9 8v1M5.6 5.6l.7.7m12.1-.7-.7.7m0 11.4.7.7m-12.1-.7-.7.7',
  moon: 'M12 3h.4a7.5 7.5 0 0 0 7.9 12.3A9 9 0 1 1 12 3z',
  glove: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 5.5v-2a1.5 1.5 0 1 1 3 0V12M14 5.5a1.5 1.5 0 0 1 3 0V12M17 7.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-2 .2a6 6 0 0 1-5-2.7L7 19c-.3-.5-1.4-2.3-3.3-5.7a1.5 1.5 0 0 1 .5-2 1.9 1.9 0 0 1 2.3.3L8 13',
  tag: 'M6.5 7.5a1 1 0 1 0 2 0 1 1 0 1 0-2 0M3 6v5.2a2 2 0 0 0 .6 1.4l8.6 8.6a2.1 2.1 0 0 0 3 0l5.4-5.4a2.1 2.1 0 0 0 0-3L12 4.6A2 2 0 0 0 10.6 4H5a2 2 0 0 0-2 2',
  pin: 'M9 11a3 3 0 1 0 6 0 3 3 0 0 0-6 0M17.7 16.7L13.4 21a2 2 0 0 1-2.8 0l-4.3-4.3a8 8 0 1 1 11.3 0z',
  target: 'M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 2v3M2 12h3M12 19v3M19 12h3',
  mic: 'M9 5a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M8 21h8M12 17v4',
  notes: 'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM9 7h6M9 11h6M9 15h4',
  palette: 'M12 21a9 9 0 0 1 0-18c4.97 0 9 3.58 9 8 0 1.06-.47 2.08-1.32 2.83S17.69 15 16.5 15H14a2 2 0 0 0-1 3.75A1.3 1.3 0 0 1 12 21M7.5 10.5a1 1 0 1 0 2 0 1 1 0 1 0-2 0M11.5 7.5a1 1 0 1 0 2 0 1 1 0 1 0-2 0M15.5 10.5a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  ruler: 'M12 3v18M9 6l3-3 3 3M9 18l3 3 3-3',
  paw: 'M14.7 13.5c-1.1-2-1.4-2.5-2.7-2.5s-1.6.5-2.7 2.5c-1.1 2.2-3.3 2.4-3 4.5.3 1.6 1.9 1.5 3 1.5s1.9-.5 2.7-.5 1.6.5 2.7.5 2.7.1 3-1.5c.3-2.1-1.9-2.3-3-4.5M15.6 6.6a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0M5.4 10.6a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0M8.5 5a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0M12.5 5a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0',
  activity: 'M3 12h4l3 8 4-16 3 8h4',
  home: 'M5 12H3l9-9 9 9h-2M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  tree: 'M12 13l-2-2M12 12l2-2M12 21V8M9.8 17A5 5 0 0 1 6 12a5 5 0 0 1 1.2-3.3A4 4 0 0 1 12 3a4 4 0 0 1 4.8 5.7A5 5 0 0 1 18 12a5 5 0 0 1-3.8 5',
  jar: 'M8 4h8M9 4v3.2a7 7 0 0 0-3 5.8v6a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-6a7 7 0 0 0-3-5.8V4M6 13h12',
  cycle: 'M20 11A8.1 8.1 0 0 0 4.5 9M4 5v4h4M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4',
  eye: 'M10 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0M21 12c-2.4 4-5.4 6-9 6s-6.6-2-9-6c2.4-4 5.4-6 9-6s6.6 2 9 6',
  flame: 'M12 10.9c-1.3 1.2-2 2.6-2 4.1a2 2 0 1 0 4 0c0-1.5-.7-2.9-2-4.1M12 3c3 2.6 6 6.4 6 11a6 6 0 1 1-12 0c0-2.8 1.4-5.2 3-7 .2 1.6 1 2.9 2.3 3.6C11.7 7.6 11.3 5 12 3z',
  globe: 'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M3.6 9h16.8M3.6 15h16.8M11.5 3a17 17 0 0 0 0 18M12.5 3a17 17 0 0 1 0 18',
  check: 'M5 12l5 5L20 7',
  back: 'M5 12h14M5 12l6 6M5 12l6-6',
  stop: 'M7 6h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z',
  dot: 'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
};

export default function Icon({ name, className = 'icon' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name] || paths.dot} />
    </svg>
  );
}

// The icon next to each question of a form.
const fieldIcons = {
  'Leaf shape': 'leaf', 'Leaf color': 'palette', 'Plant height': 'ruler',
  'Animal type': 'paw', Behavior: 'activity', Habitat: 'home', Movement: 'activity', 'Skin pattern': 'grid',
  'Growing on': 'home', 'Nearby tree': 'tree', 'Specimen kept': 'jar',
  'Life stage': 'cycle', 'Seen or heard': 'eye',
  'Disturbance type': 'tree', 'Area affected': 'ruler', Stage: 'cycle',
  'Observation type': 'eye', 'Carbon source': 'flame', 'Environmental impact': 'globe',
};
export const fieldIcon = field => fieldIcons[field] || 'dot';
