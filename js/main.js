import { app } from './ui/app.js';

app.init();
window.__app = app; // handy for debugging on device

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
