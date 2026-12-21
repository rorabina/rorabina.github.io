// Standalone Web Setting: Centralized Button Appearance (Page Buttons & Popups)
(function applyButtonAppearanceSetting() {
  if (window.__rorabinaButtonAppearanceBound) return;
  window.__rorabinaButtonAppearanceBound = true;

  const STYLE_ID = 'rorabina-button-appearance-styles';

  const NAV_EXCLUSION =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *)';

  const PAGE_BUTTON_SELECTOR = [
    `a.btn:not(.rorabina-install-close):not(.rorabina-install-cta)${NAV_EXCLUSION}`,
    `.mbr-section-btn > a:not(.rorabina-install-close):not(.rorabina-install-cta)${NAV_EXCLUSION}`,
    `.mbr-section-btn > button:not(.rorabina-install-close):not(.rorabina-install-cta)${NAV_EXCLUSION}`,
    `button.btn-android, a.btn-android, #android-install-btn`,
    `button.btn-windows, a.btn-windows, #windows-install-btn`,
    `#rorabina-wip-overlay .wip-action`,
    `html.rorabina-dark-active #rorabina-wip-overlay .wip-action`
  ].join(', ');

  const SECONDARY_POPUP_SELECTOR = [
    `#rorabina-install-popup .rorabina-install-close`,
    `.pwa-popover-box .pwa-no`,
    `#split-download-dropdown .split-dl-no`
  ].join(', ');

  const MULTI_POPUP_CTA_SELECTOR = [
    `#rorabina-install-popup .rorabina-install-cta`,
    `#rorabina-install-popup button.rorabina-install-cta.btn.btn-primary`,
    `.pwa-popover-box .pwa-yes`,
    `.pwa-popover-box #pwa-refresh-btn`,
    `#split-download-dropdown .split-dl-yes`
  ].join(', ');

  function injectStyles() {
    const existing = document.getElementById(STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = STYLE_ID;

    style.textContent = `
      :root {
        --rorabina-btn-border-light: rgba(35, 35, 35, 0.25);
        --rorabina-btn-hover-bg-light: rgba(255, 255, 255, 0.28);
        --rorabina-btn-hover-border-light: rgba(35, 35, 35, 0.35);
        --rorabina-btn-text-light: #232323;

        --rorabina-btn-border-dark: rgba(237, 239, 235, 0.35);
        --rorabina-btn-hover-bg-dark: rgba(237, 239, 235, 0.14);
        --rorabina-btn-hover-border-dark: rgba(237, 239, 235, 0.55);
        --rorabina-btn-text-dark: #edefeb;

        --rorabina-popup-cta-bg: #086784;
        --rorabina-popup-cta-border: rgba(8, 103, 132, 0.85);
        --rorabina-popup-cta-hover-bg: #0d84a8;
        --rorabina-popup-cta-text: #edefeb;
      }

      /* 1. Uniform Page Buttons (geometry, tight text-icon gap, subtle outline, translucent hover) */
      :is(${PAGE_BUTTON_SELECTOR}),
      html.rorabina-dark-active :is(${PAGE_BUTTON_SELECTOR}) {
        padding: 8px 16px !important;
        min-width: 0 !important;
        width: auto !important;
        border-radius: 8px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 6px !important;
        line-height: 1.2 !important;
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
        text-shadow: none !important;
        text-decoration: none !important;
        transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease !important;
      }

      :is(${PAGE_BUTTON_SELECTOR}) {
        color: var(--rorabina-btn-text-light) !important;
        border: 1px solid var(--rorabina-btn-border-light) !important;
      }

      :is(${PAGE_BUTTON_SELECTOR}):is(:hover, :focus-visible, :active) {
        background: var(--rorabina-btn-hover-bg-light) !important;
        background-color: var(--rorabina-btn-hover-bg-light) !important;
        border-color: var(--rorabina-btn-hover-border-light) !important;
        color: var(--rorabina-btn-text-light) !important;
        text-decoration: none !important;
      }

      html.rorabina-dark-active :is(${PAGE_BUTTON_SELECTOR}) {
        color: var(--rorabina-btn-text-dark) !important;
        border: 1px solid var(--rorabina-btn-border-dark) !important;
      }

      html.rorabina-dark-active :is(${PAGE_BUTTON_SELECTOR}):is(:hover, :focus-visible, :active) {
        background: var(--rorabina-btn-hover-bg-dark) !important;
        background-color: var(--rorabina-btn-hover-bg-dark) !important;
        border-color: var(--rorabina-btn-hover-border-dark) !important;
        color: var(--rorabina-btn-text-dark) !important;
        text-decoration: none !important;
      }

      /* Preserve brand / Mobirise / SVG icons inside page buttons and normalize spacing */
      :is(${PAGE_BUTTON_SELECTOR}) :is(span, i, [class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg),
      html.rorabina-dark-active :is(${PAGE_BUTTON_SELECTOR}) :is(span, i, [class*="mobi"], [class*="mbr-iconfont"], [class*="fa"], svg) {
        margin: 0 !important;
        padding: 0 !important;
        flex: 0 0 auto !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        line-height: 1 !important;
        color: currentColor !important;
        fill: currentColor !important;
        stroke: currentColor !important;
        box-shadow: none !important;
        text-shadow: none !important;
      }

      /* 2. Secondary / Dismiss Popup Buttons (Close, No) */
      :is(${SECONDARY_POPUP_SELECTOR}),
      html.rorabina-dark-active :is(${SECONDARY_POPUP_SELECTOR}) {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
        text-shadow: none !important;
        transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease !important;
      }

      :is(${SECONDARY_POPUP_SELECTOR}) {
        color: var(--rorabina-btn-text-light) !important;
        border: 1px solid var(--rorabina-btn-border-light) !important;
      }

      :is(${SECONDARY_POPUP_SELECTOR}):is(:hover, :focus-visible, :active) {
        background: var(--rorabina-btn-hover-bg-light) !important;
        background-color: var(--rorabina-btn-hover-bg-light) !important;
        border-color: var(--rorabina-btn-hover-border-light) !important;
        color: var(--rorabina-btn-text-light) !important;
      }

      html.rorabina-dark-active :is(${SECONDARY_POPUP_SELECTOR}) {
        color: var(--rorabina-btn-text-dark) !important;
        border: 1px solid var(--rorabina-btn-border-dark) !important;
      }

      html.rorabina-dark-active :is(${SECONDARY_POPUP_SELECTOR}):is(:hover, :focus-visible, :active) {
        background: var(--rorabina-btn-hover-bg-dark) !important;
        background-color: var(--rorabina-btn-hover-bg-dark) !important;
        border-color: var(--rorabina-btn-hover-border-dark) !important;
        color: var(--rorabina-btn-text-dark) !important;
      }

      /* 3. Teal Reserved Strictly for Multi-Button Popup Primary CTAs (Download App, Yes, Refresh) */
      :is(${MULTI_POPUP_CTA_SELECTOR}),
      html.rorabina-dark-active :is(${MULTI_POPUP_CTA_SELECTOR}) {
        background: var(--rorabina-popup-cta-bg) !important;
        background-color: var(--rorabina-popup-cta-bg) !important;
        background-image: none !important;
        color: var(--rorabina-popup-cta-text) !important;
        border: 1px solid var(--rorabina-popup-cta-border) !important;
        box-shadow: none !important;
        text-shadow: none !important;
        transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease !important;
      }

      :is(${MULTI_POPUP_CTA_SELECTOR}):is(:hover, :focus-visible, :active),
      html.rorabina-dark-active :is(${MULTI_POPUP_CTA_SELECTOR}):is(:hover, :focus-visible, :active) {
        background: var(--rorabina-popup-cta-hover-bg) !important;
        background-color: var(--rorabina-popup-cta-hover-bg) !important;
        border-color: var(--rorabina-popup-cta-hover-bg) !important;
        color: var(--rorabina-popup-cta-text) !important;
      }
    `;

    if (!existing) {
      (document.head || document.documentElement).appendChild(style);
    } else if (document.head && existing.parentElement === document.head && document.head.lastElementChild !== existing) {
      document.head.appendChild(existing);
    }
  }

  injectStyles();

  new MutationObserver(() => {
    injectStyles();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-rorabina-theme-resolved']
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectStyles, { once: true });
  }
  window.addEventListener('load', injectStyles, { once: true });
})();