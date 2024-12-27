import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initializeOneSignal } from './utils/oneSignal';
import { registerSW } from 'virtual:pwa-register';

// Initialize OneSignal
initializeOneSignal();

// Register Service Worker
const updateSW = registerSW({
  onNeedRefresh() {},
  onOfflineReady() {},
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
