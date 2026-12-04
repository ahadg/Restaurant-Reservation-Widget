import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Dashboard from './dashboard-source/App';
import dashboardCss from './dashboard-source/index.css?raw';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <style>{dashboardCss.replace(/@import\s+['"]tailwindcss['"];?/, '')}</style>
    <Dashboard />
  </StrictMode>,
);
