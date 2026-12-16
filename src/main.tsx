/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Two self-hosted OFL families: Marcellus (the display face: a flared roman drawn from carved
// inscriptions, like the lettering over a mission doorway) and Instrument Sans (every other word
// and every number, with its italic for the printed card's descriptions and captions).
import '@fontsource/marcellus/latin-400.css';
import '@fontsource-variable/instrument-sans/wdth.css';
import '@fontsource-variable/instrument-sans/wdth-italic.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
