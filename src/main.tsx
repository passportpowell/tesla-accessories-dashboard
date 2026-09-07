import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import StudioPreview from './StudioPreview';
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {import.meta.env.DEV && new URLSearchParams(location.search).has('studio') ? <StudioPreview /> : <App />}
  </React.StrictMode>,
);
