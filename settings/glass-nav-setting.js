// Add inside settings/glass-nav-setting.js (before closing IIFE)
function injectSharedPopoverStyles() {
  const STYLE_ID = 'rorabina-shared-popover-styles';
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .rorabina-glass-popover {
      --pop-bg: rgba(255, 255, 255, 0.78);
      --pop-border: rgba(255, 255, 255, 0.45);
      --pop-shadow: 0 14px 34px rgba(15, 23, 42, 0.16);
      --pop-blur: blur(18px) saturate(160%);
      --pop-padding: 14px 16px;
      --pop-text: #181818;
      --pop-muted: #52525b;
      --pop-accent: #ffa600;
      --pop-hover-bg: rgba(0, 0, 0, 0.05);
      --pop-active-bg: rgba(255, 166, 0, 0.14);

      padding: var(--pop-padding);
      border-radius: 20px;
      background: var(--pop-bg);
      backdrop-filter: var(--pop-blur);
      -webkit-backdrop-filter: var(--pop-blur);
      border: 1px solid var(--pop-border);
      box-shadow: var(--pop-shadow);
      color: var(--pop-text);
      font-family: var(--rorabina-nav-font, inherit);
    }

    html.rorabina-dark-active .rorabina-glass-popover {
      --pop-bg: rgba(20, 24, 33, 0.78);
      --pop-border: rgba(255, 255, 255, 0.22);
      --pop-shadow: 0 14px 34px rgba(0, 0, 0, 0.36);
      --pop-text: #edefeb;
      --pop-muted: #a6a99c;
      --pop-hover-bg: rgba(255, 255, 255, 0.08);
      --pop-active-bg: rgba(255, 166, 0, 0.16);
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

function closeAllNavPopovers(exceptWrapperId = '') {
  document
    .querySelectorAll('#split-top-nav-bar .is-open, #split-bottom-nav-bar .is-open, #split-download-wrapper.is-open, #split-dark-mode-wrapper.is-open')
    .forEach((el) => {
      if (exceptWrapperId && el.id === exceptWrapperId) return;
      el.classList.remove('is-open');
      el.querySelectorAll('[aria-expanded="true"]').forEach((trigger) => {
        trigger.setAttribute('aria-expanded', 'false');
      });
    });

  if (exceptWrapperId !== 'split-download-wrapper') {
    document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
  }
  if (exceptWrapperId !== 'split-dark-mode-wrapper') {
    document.getElementById('split-dark-mode-btn')?.setAttribute('aria-expanded', 'false');
  }
}

injectSharedPopoverStyles();

window.rorabinaGlassNav = Object.assign({}, window.rorabinaGlassNav, {
  closeAllPopovers: closeAllNavPopovers,
  positionDropdownBelowTopBar:
    window.rorabinaGlassNav?.positionDropdownBelowTopBar ||
    function positionDropdownBelowTopBar(wrapper, dropdown) {
      if (!wrapper || !dropdown) return;
      const topBar = document.getElementById('split-top-nav-bar');
      const barRect = topBar ? topBar.getBoundingClientRect() : null;
      const wrapRect = wrapper.getBoundingClientRect();
      if (barRect) {
        const offsetTop = Math.max(12, Math.round(barRect.bottom - wrapRect.top + 10));
        dropdown.style.top = offsetTop + 'px';
      }
    }
});