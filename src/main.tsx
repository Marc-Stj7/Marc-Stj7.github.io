import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { VaultProvider } from './context/VaultContext';
import { ViewProvider } from './context/ViewContext';
import './index.css';
import { applyPalette, readPalette } from './utils/palette';

const root = document.getElementById('root');
if (!root) throw new Error('Élément #root introuvable');

applyPalette(readPalette());
createRoot(root).render(
  <StrictMode>
    <VaultProvider>
      <ViewProvider>
        <App />
      </ViewProvider>
    </VaultProvider>
  </StrictMode>,
);
