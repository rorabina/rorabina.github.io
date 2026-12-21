// Standalone Web Setting: Cross-Platform PWA Install Button Handling
(function applyPwaInstallSetting() {
  if (window.__rorabinaPwaInstallBound) return;
  window.__rorabinaPwaInstallBound = true;

  const STATUS_ID = 'rorabina-install-status';
  let deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  function isAndroidDevice() {
    const ua = navigator.userAgent || '';
    const uaDataPlatform = navigator.userAgentData?.platform || '';
    return /android/i.test(ua) || /android/i.test(uaDataPlatform);
  }

  function isWindowsDevice() {
    const ua = navigator.userAgent || '';
    const uaDataPlatform = navigator.userAgentData?.platform || '';
    return /windows|win32|win64/i.test(ua) || /windows/i.test(uaDataPlatform);
  }

  function isStandaloneApp() {
    return Boolean(
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.matchMedia?.('(display-mode: fullscreen)').matches ||
      window.navigator?.standalone
    );
  }

  function showStatus(message, anchorEl) {
    let box = document.getElementById(STATUS_ID);
    if (!box) {
      box = document.createElement('div');
      box.id = STATUS_ID;
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      box.style.cssText = [
        'margin-top: 14px',
        'padding: 12px 16px',
        'border-radius: 8px',
        'font-size: 0.95rem',
        'line-height: 1.45',
        'border: 1px solid rgba(148, 163, 184, 0.35)',
        'background: rgba(15, 23, 42, 0.08)',
        'color: inherit'
      ].join(';');

      const container =
        anchorEl?.closest('.mbr-section-btn, .btn-container, .row') || anchorEl?.parentElement;
      if (container) {
        container.insertAdjacentElement('afterend', box);
      } else {
        document.body.appendChild(box);
      }
    }
    box.textContent = message;
    box.style.display = 'block';
  }

  async function triggerPwaInstall(platformLabel, btn) {
    if (isStandaloneApp()) {
      showStatus('You are already using the installed rorabina app.', btn);
      return;
    }

    if (deferredPrompt) {
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      showStatus(
        outcome === 'accepted'
          ? `Installing rorabina for ${platformLabel}...`
          : 'Install dismissed. You can also install anytime from your browser menu.',
        btn
      );
      return;
    }

    if (platformLabel === 'Android') {
      showStatus(
        "Install prompt isn't ready yet. On Android Chrome, open the menu (⋮) → Install app or Add to Home screen.",
        btn
      );
    } else {
      showStatus(
        "Install prompt isn't ready yet (common right after uninstalling). On desktop Chrome/Edge, open the menu → Cast, save, and share → Install page as app.",
        btn
      );
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.location.pathname.includes('app.html')) return;

    const candidates = document.querySelectorAll(
      'a[href*="android"], a[href*="windows"], .btn-android, .btn-windows, #android-install-btn, #windows-install-btn, .btn'
    );

    candidates.forEach((btn) => {
      const text = (btn.textContent || '').trim();
      const isAndroidBtn =
        /\bandroid\b/i.test(text) || btn.matches('a[href*="android"], .btn-android, #android-install-btn');
      const isWindowsBtn =
        /\bwindows\b/i.test(text) || btn.matches('a[href*="windows"], .btn-windows, #windows-install-btn');

      if (!isAndroidBtn && !isWindowsBtn) return;

      btn.style.cursor = 'pointer';
      btn.addEventListener('click', async (evt) => {
        evt.preventDefault();
        evt.stopPropagation();

        if (isAndroidBtn) {
          if (!isAndroidDevice()) {
            showStatus(
              'The Android install button is for Android devices only. Use the Windows button on a PC.',
              btn
            );
            return;
          }
          await triggerPwaInstall('Android', btn);
          return;
        }

        if (isWindowsBtn) {
          if (!isWindowsDevice()) {
            showStatus(
              'The Windows install button is for Windows PCs. Use the Android button on an Android device.',
              btn
            );
            return;
          }
          await triggerPwaInstall('Windows', btn);
        }
      });
    });
  });
})();