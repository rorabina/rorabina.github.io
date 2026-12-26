// Standalone Web Setting: Full-Width Card / Feature Blocks Across Viewports
(function applyFullWidthCardSetting() {
  if (window.__rorabinaFullWidthCardBound) return;
  window.__rorabinaFullWidthCardBound = true;

  const STYLE_ID = 'rorabina-full-width-card-styles';

  const NAV_EXCLUSION =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *)';

  const POPUP_EXCLUSION =
    ':not(#split-download-dropdown):not(#split-dark-mode-dropdown):not(.split-more-dropdown):not(.rorabina-glass-popover):not(#rorabina-install-popup):not(#rorabina-install-popup *)';

  function injectStyles() {
    const existing = document.getElementById(STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = STYLE_ID;

    style.textContent = `
      section[id^="features05"] .row${NAV_EXCLUSION}${POPUP_EXCLUSION} {
        display: flex !important;
        flex-wrap: wrap !important;
      }

      section[id^="features05"] :is([class*="col-"], .item, .item-wrapper, .card, .card-wrapper, .content-wrapper, .alert)${NAV_EXCLUSION}${POPUP_EXCLUSION} {
        flex: 0 0 100% !important;
        width: 100% !important;
        max-width: 100% !important;
      }
    `;

    if (!existing) {
      (document.head || document.documentElement).appendChild(style);
    } else if (
      document.head &&
      existing.parentElement === document.head &&
      document.head.lastElementChild !== existing
    ) {
      document.head.appendChild(existing);
    }
  }

  injectStyles();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectStyles, { once: true });
  }
  window.addEventListener('load', injectStyles, { once: true });
})();