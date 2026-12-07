import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Ensure window.fetch is safely assignable in case browser extensions attempt to wrap it
try {
  const baseFetch = window.fetch ? window.fetch.bind(window) : undefined;
  let activeFetch = baseFetch;
  const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
  if (!desc || desc.configurable !== false) {
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      enumerable: true,
      get() {
        return activeFetch;
      },
      set(fn) {
        if (typeof fn === 'function') {
          activeFetch = fn;
        }
      },
    });
  }
} catch {
  // Ignore if non-configurable
}

createRoot(document.getElementById('root')!).render(<App />);
