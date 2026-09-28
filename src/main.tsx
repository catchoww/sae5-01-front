import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';
import App from './App.tsx';

import '@fontsource/rye/400.css';
import '@fontsource-variable/fredoka';
import '@fontsource/caveat/700.css';
import '@fontsource/spectral/400.css';
import '@fontsource/spectral/400-italic.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
