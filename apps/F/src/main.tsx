/**
 * main.tsx - Application Entry Point
 *
 * Mounts the root React component into the DOM and loads global styles.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
