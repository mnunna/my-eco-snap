import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { registerServiceWorker } from './lib/offline.js';
import { reportVisit } from './lib/visits.js';
import './style.css';
import './wide.css';
import './field.css';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
registerServiceWorker();
reportVisit();
