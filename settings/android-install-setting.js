// Standalone Web Setting: Scoped Android Install Button Handling
(function applyAndroidInstallSetting() {
  if (window.__rorabinaAndroidInstallBound) return;
  window.__rorabinaAndroidInstallBound = true;

  let deferredPrompt;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.location.pathname.includes('app.html')) return;
    document
      .querySelectorAll('a[href*="android"], .btn-android, #android-install-btn, .btn')
      .forEach((btn) => {
        if (btn.textContent?.includes('Android')) {
          btn.style.cursor = 'pointer';
          btn.addEventListener('click', async (evt) => {
            evt.preventDefault();
            evt.stopPropagation();
            if (deferredPrompt) {
              deferredPrompt.prompt();
              await deferredPrompt.userChoice;
              deferredPrompt = null;
            } else {
              alert('PWA install prompt is ready or app is already installed!');
            }
          });
        }
      });
  });
})();
