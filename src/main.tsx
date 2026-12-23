import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/lexend';
import '@fontsource-variable/unbounded';
import './ui/styles.css';
import { loadLanguage } from './i18n/language';

async function start() {
  await loadLanguage();
  // Loaded after the language, because some screens build their texts once.
  const { App } = await import('./ui/App');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
