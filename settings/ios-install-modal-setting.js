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
        padding: 20px;
        background: rgba(0, 0, 0, 0.62);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }

      #${MODAL_ID}.is-open {
        display: flex;
      }

      #${MODAL_ID} .rorabina-ios-dialog {
        width: min(860px, 100%);
        max-height: min(88dvh, 760px);
        overflow: auto;
        border-radius: var(--rorabina-popup-radius, 8px);
        padding: 24px;
        box-sizing: border-box;
        background: var(--rorabina-popup-bg, #edefeb);
        color: var(--rorabina-btn-text-light, #232323);
        border: 1px solid var(--rorabina-btn-border-light, rgba(35, 35, 35, 0.25));
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);
      }

      html.rorabina-dark-active #${MODAL_ID} .rorabina-ios-dialog {
        background: var(--rorabina-popup-bg-dark, #000000);
        color: var(--rorabina-btn-text-dark, #edefeb);
        border-color: var(--rorabina-btn-border-dark, rgba(237, 239, 235, 0.35));
      }

      #${MODAL_ID} .rorabina-ios-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 18px;
      }

      #${MODAL_ID} .rorabina-ios-title {
        margin: 0;
        font-size: 1.2rem;
        font-weight: 700;
        line-height: 1.3;
      }

      #${MODAL_ID} .rorabina-ios-close {
        padding: 8px 14px;
        border-radius: 8px;
        border: 1px solid currentColor;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
        flex: 0 0 auto;
      }

      #${MODAL_ID} .rorabina-ios-body {
        display: grid;
        grid-template-columns: 1fr;
        gap: 20px;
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
        padding: 12px;
        border-radius: 8px;
        background: #ffffff;
        border: 1px solid rgba(35, 35, 35, 0.16);
      }

      #${MODAL_ID} .rorabina-ios-qr {
        display: block;
        width: 100%;
        max-width: 220px;
        height: auto;
        border-radius: 4px;
      }

      #${MODAL_ID} .rorabina-ios-steps {
        margin: 0;
        padding-left: 20px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        line-height: 1.5;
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
      <div class="rorabina-ios-dialog">
        <div class="rorabina-ios-header">
          <h2 id="rorabina-ios-modal-title" class="rorabina-ios-title">For iOS Users (via Apple Safari)</h2>
          <button type="button" class="rorabina-ios-close" data-ios-close>Close</button>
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
    return modal;
  }

  function openModal(triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    injectStyles();
    const modal = ensureModal();
    modal.classList.add('is-open');
    modal.querySelector('[data-ios-close]')?.focus();
  }

  function closeModal() {
    const modal = document.getElementById(MODAL_ID);
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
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