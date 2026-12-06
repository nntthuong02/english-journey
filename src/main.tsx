import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { assetUrl } from './app/assets';
import { App } from './app/App';
import './styles/global.css';

if (typeof document !== 'undefined') {
  document.documentElement.style.setProperty('--sea-sky-bg', `url("${assetUrl('img/sea_sky.png')}")`);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
