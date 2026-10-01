import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { initSoundtrack } from './audio/soundtrack';

import '@fontsource/rye/latin-400.css';
import '@fontsource-variable/fredoka';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/spectral/latin-400.css';
import '@fontsource/spectral/latin-400-italic.css';
import './styles/app.css';

initSoundtrack();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
