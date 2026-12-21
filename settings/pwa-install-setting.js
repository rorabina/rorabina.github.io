// Standalone Web Setting: Cross-Platform PWA Install Popup Handling
(function applyPwaInstallSetting() {
  if (window.__rorabinaPwaInstallBound) return;
  window.__rorabinaPwaInstallBound = true;

  const POPUP_ID = 'rorabina-install-popup';
  const BACKDROP_ID = 'rorabina-install-backdrop';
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

  function findPageIconHtml(platform) {
    const candidates = Array.from(document.querySelectorAll('a, button'));
    const match = candidates.find((el) => {
      const txt = (el.textContent || '').toLowerCase();
      return platform === 'android' ? txt.includes('android') : txt.includes('windows');
    });
    const iconEl = match?.querySelector('span[class*="mobi"], span[class*="mbr-iconfont"], i, svg');
    if (iconEl) {
      const clone = iconEl.cloneNode(true);
      clone.style.margin = '0';
      clone.style.padding = '0';
      clone.style.display = 'inline-flex';
      clone.style.alignItems = 'center';
      clone.style.lineHeight = '1';
      return clone.outerHTML;
    }
    return '';
  }

  function closePopup() {
    document.getElementById(POPUP_ID)?.remove();
    document.getElementById(BACKDROP_ID)?.remove();
  }

  function showGlassPopup({ title, message, actionBtn = null, onAction = null }) {
    closePopup();

    const backdrop = document.createElement('div');
    backdrop.id = BACKDROP_ID;
    backdrop.style.cssText = [
      'position: fixed',
      'inset: 0',
      'background: rgba(0, 0, 0, 0.28)',
      'z-index: 1055',
      'display: flex',
      'align-items: center',
      'justify-content: center',
      'padding: 16px'
    ].join(';');

    const popup = document.createElement('div');
    popup.id = POPUP_ID;
    popup.className = 'rorabina-glass-popover';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-modal', 'true');
    popup.style.cssText = [
      'position: relative',
      'width: 100%',
      'max-width: 420px',
      'padding: 20px 22px',
      'border-radius: 12px',
      'z-index: 1060'
    ].join(';');

    const heading = document.createElement('div');
    heading.textContent = title;
    heading.style.cssText = 'font-weight: 700; font-size: 1.05rem; margin-bottom: 8px;';

    const body = document.createElement('p');
    body.textContent = message;
    body.style.cssText = 'margin: 0 0 16px 0; font-size: 0.95rem; line-height: 1.45;';

    const actions = document.createElement('div');
    actions.style.cssText = 'display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; align-items: center;';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = 'Close';
    closeBtn.className = 'btn btn-sm';
    closeBtn.style.cssText = 'padding: 8px 16px; min-width: 0; border-radius: 8px; cursor: pointer;';
    closeBtn.addEventListener('click', closePopup);
    actions.appendChild(closeBtn);

    if (actionBtn) {
      const cta = document.createElement('button');
      cta.type = 'button';
      cta.className = 'btn btn-primary btn-sm';
      cta.style.cssText = [
        'padding: 8px 16px',
        'min-width: 0',
        'border-radius: 8px',
        'cursor: pointer',
        'display: inline-flex',
        'align-items: center',
        'justify-content: center',
        'gap: 8px'
      ].join(';');

      const labelSpan = document.createElement('span');
      labelSpan.textContent = actionBtn.label;
      labelSpan.style.cssText = 'margin: 0; padding: 0; line-height: 1;';

      cta.appendChild(labelSpan);
      if (actionBtn.iconHtml) {
        const iconWrapper = document.createElement('span');
        iconWrapper.innerHTML = actionBtn.iconHtml;
        iconWrapper.style.cssText = 'display: inline-flex; align-items: center; margin: 0; padding: 0; line-height: 1;';
        cta.appendChild(iconWrapper);
      }

      cta.addEventListener('click', async () => {
        if (typeof onAction === 'function') {
          await onAction();
        }
      });
      actions.appendChild(cta);
    }

    popup.append(heading, body, actions);
    backdrop.appendChild(popup);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closePopup();
    });
    document.body.appendChild(backdrop);
  }

  async function triggerPwaInstall(platformLabel) {
    if (deferredPrompt) {
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      showGlassPopup({
        title: 'App Install',
        message:
          outcome === 'accepted'
            ? `Installing rorabina for ${platformLabel}...`
            : 'Install dismissed. You can also install anytime from your browser menu.'
      });
      return;
    }

    const fallbackMsg =
      platformLabel === 'Android'
        ? "Install prompt isn't ready yet or you have already installed the Web App on your device. On Android Chrome, open the menu (⋮) → Install app or Add to Home screen."
        : "Install prompt isn't ready yet (common right after uninstalling) or you have already installed the Web App on your device. On desktop Chrome/Edge, open the menu → Cast, save, and share → Install page as app.";

    showGlassPopup({
      title: 'App Install',
      message: fallbackMsg
    });
  }

  function findTargetButton(platform) {
    const candidates = Array.from(
      document.querySelectorAll('a, button, .btn, .btn-android, .btn-windows, #android-install-btn, #windows-install-btn')
    );
    return candidates.find((el) => {
      const text = (el.textContent || '').trim().toLowerCase();
      return platform === 'android'
        ? /\bandroid\b/.test(text) || el.matches('.btn-android, #android-install-btn')
        : /\bwindows\b/.test(text) || el.matches('.btn-windows, #windows-install-btn');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.location.pathname.includes('app.html')) return;

    const androidBtn = findTargetButton('android');
    const windowsBtn = findTargetButton('windows');

    [
      { btn: androidBtn, targetPlatform: 'android', label: 'Android' },
      { btn: windowsBtn, targetPlatform: 'windows', label: 'Windows' }
    ].forEach(({ btn, targetPlatform, label }) => {
      if (!btn) return;
      btn.style.cursor = 'pointer';

      btn.addEventListener('click', async (evt) => {
        evt.preventDefault();
        evt.stopPropagation();

        if (isStandaloneApp()) {
          showGlassPopup({
            title: 'Installed App',
            message: 'You are already using the installed rorabina app.'
          });
          return;
        }

        if (targetPlatform === 'android' && !isAndroidDevice()) {
          const counterpartBtn = windowsBtn;
          showGlassPopup({
            title: 'Windows PC Detected',
            message: 'Install the lightweight Web App on your PC',
            actionBtn: {
              label: 'Windows',
              iconHtml: findPageIconHtml('windows')
            },
            onAction: async () => {
              closePopup();
              if (counterpartBtn) {
                counterpartBtn.click();
              } else {
                await triggerPwaInstall('Windows');
              }
            }
          });
          return;
        }

        if (targetPlatform === 'windows' && !isWindowsDevice()) {
          const counterpartBtn = androidBtn;
          showGlassPopup({
            title: 'Android Device Detected',
            message: 'Install the lightweight Web App on your Android device',
            actionBtn: {
              label: 'Android',
              iconHtml: findPageIconHtml('android')
            },
            onAction: async () => {
              closePopup();
              if (counterpartBtn) {
                counterpartBtn.click();
              } else {
                await triggerPwaInstall('Android');
              }
            }
          });
          return;
        }

        await triggerPwaInstall(label);
      });
    });
  });
})();