import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import './styles.css';
import App from './App.jsx';

const root = document.getElementById('root');
// Production HTML is prerendered (scripts/prerender.mjs), so hydrate it; the dev server renders from scratch.
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
