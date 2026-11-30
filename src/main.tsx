import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
// Dev-only 3D harness; lazy so production never bundles it into the entry chunk.
const StudioPreview = lazy(() => import('./StudioPreview'));
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {import.meta.env.DEV && new URLSearchParams(location.search).has('studio') ? (
      <Suspense fallback={null}>
        <StudioPreview />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
);
