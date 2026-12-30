import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import 'katex/dist/katex.min.css';
import './index.css';

// Register service worker for offline caching and automatic updates
registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (registration) {
      // Periodically check for updated revision bundles when online
      window.setInterval(() => {
        if (navigator.onLine) {
          void registration.update();
        }
      }, 60 * 60 * 1000);
    }
  },
});

createRoot(document.getElementById('root')!).render(<App />);
