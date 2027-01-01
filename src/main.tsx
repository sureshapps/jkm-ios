import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fortawesome/fontawesome-svg-core/styles.css';
import '@fontsource/anton/latin-400.css';
import '@fontsource-variable/inter/wght.css';
import { config } from '@fortawesome/fontawesome-svg-core';
import { registerSW } from 'virtual:pwa-register';
import './styles.css';
import App from './App';

config.autoAddCss = false;
registerSW({ immediate: true });
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
