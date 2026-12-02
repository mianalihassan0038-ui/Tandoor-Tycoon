import { app } from './ui/app.js';

app.init();
window.__app = app; // handy for debugging on device

const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

if (native) {
  // Android back button: close popup → go home → exit.
  const App = window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (App) {
    App.addListener('backButton', () => {
      if (document.querySelector('.ad-overlay')) return;
      if (app.modalEl) {
        if (app.modalEl.querySelector('.modal-x')) app.closeModal();
        return;
      }
      if (app.screen !== 'home') app.go('home');
      else App.exitApp();
    });
    App.addListener('pause', () => app.save());
  }
} else if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
