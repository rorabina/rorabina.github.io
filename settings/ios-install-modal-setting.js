// Standalone Web Setting: iOS Safari Install Instructions Modal
(function initIosInstallModalSetting() {
  if (window.__rorabinaIosInstallModalBound) return;
  window.__rorabinaIosInstallModalBound = true;

  const STYLE_ID = 'rorabina-ios-install-modal-styles';
  const MODAL_ID = 'rorabina-ios-install-modal';
  const PRIMARY_QR_SRC = 'assets/images/rorabina-qr.png';
  const FALLBACK_QR_SRC = 'assets/images/20261220-455-579x326.png';

  const IOS_STEPS = [
    'Scan the QR code using your Camera app or open Safari on your iPhone or iPad and go to rorabina.github.io.',
    'Tap the Share button (the square icon with an arrow pointing upward at the bottom of your screen).',
    'Scroll down the menu options and tap Add to Home Screen.',
    'Confirm the app title (rorabina app) and tap Add in the top-right corner.',
    'The logo icon will immediately appear on your iPhone home screen and open in full-screen mode without browser bars.'
  ];

  let lastTriggerEl = null;

  function isDarkTheme() {
    const root = document.documentElement;
    const resolved = root.getAttribute('data-rorabina-theme-resolved');
    if (resolved === 'dark') return true;
    if (resolved === 'light') return false;
    return root.classList.contains('rorabina-dark-active');
  }

  function resolveBodyFontSize(sample) {
    const rootVal = document.documentElement.style.getPropertyValue('--rorabina-body-font-size')?.trim();
    if (rootVal) return rootVal;
    const bodyCs = document.body ? window.getComputedStyle(document.body) : null;
    if (bodyCs?.fontSize) return bodyCs.fontSize;
    return sample ? window.getComputedStyle(sample).fontSize : '';
  }

  function syncModalThemeAndTypography() {
    const modal = document.getElementById(MODAL_ID);
    if (!modal) return;

    const dialog = modal.querySelector('.rorabina-ios-dialog');
    if (!dialog) return;

    modal.dataset.iosTheme = isDarkTheme() ? 'dark' : 'light';
    window.rorabinaGlassNavTypography?.syncAllNavTypography?.();

    const sample =
      document.querySelector('#split-download-dropdown, .split-download-dropdown, .rorabina-glass-popover:not(.rorabina-ios-dialog)') ||
      document.querySelector('nav.navbar .nav-link');
    const bodyFontSize = resolveBodyFontSize(sample);
    const cs = sample ? window.getComputedStyle(sample) : null;

    const title = dialog.querySelector('.rorabina-ios-title');
    const steps = dialog.querySelector('.rorabina-ios-steps');
    const closeBtn = dialog.querySelector('.rorabina-ios-close');

    if (cs?.fontFamily) {
      [dialog, title, steps, closeBtn].forEach((el) => {
        el?.style.setProperty('font-family', cs.fontFamily, 'important');
      });
    }
    if (cs?.letterSpacing) {
      [dialog, title, steps, closeBtn].forEach((el) => {
        el?.style.setProperty('letter-spacing', cs.letterSpacing, 'important');
      });
    }
    if (bodyFontSize) {
      [steps, closeBtn].forEach((el) => {
        el?.style.setProperty('font-size', bodyFontSize, 'important');
      });
    }
  }

  function injectStyles() {
    const existing = document.getElementById(STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = STYLE_ID;

    style.textContent = `
      #${MODAL_ID} {
        position: fixed;
        inset: 0;
        z-index: 2000;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        background: rgba(0, 0, 0, 0.35);
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }

      #${MODAL_ID}.is-open {
        display: flex;
      }

      #${MODAL_ID} .rorabina-ios-dialog.rorabina-glass-popover {
        width: min(860px, 100%);
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
        margin: auto;
        border-radius: var(--rorabina-popup-radius, 8px) !important;
        padding: 20px 18px !important;
        box-sizing: border-box;
        background: rgba(247, 247, 247, 0.78) !important;
        color: #232323 !important;
        border: 1px solid rgba(255, 255, 255, 0.65) !important;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.18) !important;
        backdrop-filter: blur(16px) saturate(145%) !important;
        -webkit-backdrop-filter: blur(16px) saturate(145%) !important;
        font-family: var(--rorabina-nav-font, inherit) !important;
        font-size: var(--rorabina-body-font-size, var(--rorabina-nav-font-size, 0.95rem)) !important;
        letter-spacing: var(--rorabina-nav-letter-spacing, normal) !important;
      }

      #${MODAL_ID}[data-ios-theme="dark"] .rorabina-ios-dialog.rorabina-glass-popover {
        background: rgba(15, 23, 42, 0.78) !important;
        color: #edefeb !important;
        border: 1px solid rgba(237, 239, 235, 0.24) !important;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45) !important;
      }

      #${MODAL_ID} .rorabina-ios-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 14px;
      }

      #${MODAL_ID} .rorabina-ios-title {
        margin: 0;
        font-family: var(--rorabina-nav-font, inherit) !important;
        font-size: calc(var(--rorabina-body-font-size, var(--rorabina-nav-font-size, 0.95rem)) * 1.12) !important;
        font-weight: 700 !important;
        letter-spacing: var(--rorabina-nav-letter-spacing, normal) !important;
        line-height: 1.3;
        color: inherit !important;
      }

      #${MODAL_ID} .rorabina-ios-close {
        padding: 6px 14px !important;
        border-radius: 8px !important;
        border: 1px solid var(--rorabina-btn-border-light, rgba(35, 35, 35, 0.25)) !important;
        background: transparent !important;
        background-color: transparent !important;
        color: inherit !important;
        font-family: var(--rorabina-nav-font, inherit) !important;
        font-size: var(--rorabina-body-font-size, var(--rorabina-nav-font-size, 0.95rem)) !important;
        font-weight: 600 !important;
        line-height: 1.25;
        cursor: pointer;
        flex: 0 0 auto;
        margin-left: auto;
        outline: none !important;
        box-shadow: none !important;
        transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
      }

      #${MODAL_ID}[data-ios-theme="dark"] .rorabina-ios-close {
        border-color: var(--rorabina-btn-border-dark, rgba(237, 239, 235, 0.35)) !important;
      }

      #${MODAL_ID} .rorabina-ios-close:focus,
      #${MODAL_ID} .rorabina-ios-close:focus-visible,
      #${MODAL_ID} .rorabina-ios-close:active {
        background: transparent !important;
        background-color: transparent !important;
        outline: none !important;
        box-shadow: none !important;
      }

      #${MODAL_ID} .rorabina-ios-close:hover {
        background: rgba(35, 35, 35, 0.12) !important;
        background-color: rgba(35, 35, 35, 0.12) !important;
      }

      #${MODAL_ID}[data-ios-theme="dark"] .rorabina-ios-close:hover {
        background: rgba(237, 239, 235, 0.14) !important;
        background-color: rgba(237, 239, 235, 0.14) !important;
      }

      #${MODAL_ID} .rorabina-ios-body {
        display: grid;
        grid-template-columns: 1fr;
        gap: 14px;
        align-items: center;
      }

      @media (orientation: landscape) and (min-width: 720px) {
        #${MODAL_ID} .rorabina-ios-body {
          grid-template-columns: 240px minmax(0, 1fr);
          gap: 28px;
        }
      }

      #${MODAL_ID} .rorabina-ios-qr-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        margin: 0;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
      }

      #${MODAL_ID} .rorabina-ios-qr {
        display: block;
        width: 100%;
        max-width: 150px;
        height: auto;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        border-radius: 0 !important;
      }

      @media (orientation: landscape) and (min-width: 720px) {
        #${MODAL_ID} .rorabina-ios-qr {
          max-width: 220px;
        }
      }

      #${MODAL_ID} .rorabina-ios-steps {
        margin: 0;
        padding-left: 18px;
        display: flex;
        flex-direction: column;
        gap: 7px;
        font-family: var(--rorabina-nav-font, inherit) !important;
        font-size: var(--rorabina-body-font-size, var(--rorabina-nav-font-size, 0.95rem)) !important;
        font-weight: 400 !important;
        letter-spacing: var(--rorabina-nav-letter-spacing, normal) !important;
        line-height: 1.4;
        color: inherit !important;
      }

      #${MODAL_ID} .rorabina-ios-steps li {
        font-weight: 400 !important;
      }
    `;

    if (!existing) {
      (document.head || document.documentElement).appendChild(style);
    }
  }

  function ensureModal() {
    let modal = document.getElementById(MODAL_ID);
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = MODAL_ID;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'rorabina-ios-modal-title');

    const stepsHtml = IOS_STEPS.map((step) => `<li>${step}</li>`).join('');

    modal.innerHTML = `
      <div class="rorabina-ios-dialog rorabina-glass-popover">
        <div class="rorabina-ios-header">
          <h2 id="rorabina-ios-modal-title" class="rorabina-ios-title">For iOS Users (via Apple Safari)</h2>
          <button type="button" class="rorabina-ios-close" data-ios-close aria-label="Close iOS instructions">Close</button>
        </div>
        <div class="rorabina-ios-body">
          <div class="rorabina-ios-qr-wrap">
            <img class="rorabina-ios-qr" src="${PRIMARY_QR_SRC}" alt="Rorabina QR Code">
          </div>
          <ol class="rorabina-ios-steps">${stepsHtml}</ol>
        </div>
      </div>
    `;

    const img = modal.querySelector('.rorabina-ios-qr');
    if (img) {
      img.addEventListener('error', () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = 'true';
        img.src = FALLBACK_QR_SRC;
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-ios-close]')) {
        closeModal();
      }
    });

    (document.body || document.documentElement).appendChild(modal);
    syncModalThemeAndTypography();

    if (typeof window.rorabinaDarkMode?.onChange === 'function') {
      window.rorabinaDarkMode.onChange(syncModalThemeAndTypography);
    }

    new MutationObserver(syncModalThemeAndTypography).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-rorabina-theme-resolved']
    });

    return modal;
  }

  function openModal(triggerEl) {
    lastTriggerEl = triggerEl || null;
    injectStyles();
    const modal = ensureModal();
    syncModalThemeAndTypography();
    modal.classList.add('is-open');
  }

  function closeModal() {
    const modal = document.getElementById(MODAL_ID);
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');

    const active = document.activeElement;
    if (active && modal.contains(active) && typeof active.blur === 'function') {
      active.blur();
    }
    if (lastTriggerEl && typeof lastTriggerEl.blur === 'function') {
      lastTriggerEl.blur();
    }
    lastTriggerEl = null;
  }

  function isIosInstallTrigger(target) {
    const el = target?.closest?.('a, button');
    if (!el) return false;
    if (el.closest(`#${MODAL_ID}, nav, [class*="menu"], #split-top-nav-bar, #split-bottom-nav-bar`)) {
      return false;
    }
    const href = (el.getAttribute('href') || '').toLowerCase();
    const text = (el.textContent || '').trim().toLowerCase();
    return href.includes('features030') || text === 'ios' || text.includes('ios');
  }

  document.addEventListener(
    'click',
    (e) => {
      if (!isIosInstallTrigger(e.target)) return;
      const trigger = e.target.closest('a, button');
      e.preventDefault();
      e.stopPropagation();
      openModal(trigger);
    },
    true
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  injectStyles();
})();