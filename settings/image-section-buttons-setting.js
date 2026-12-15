// Standalone Web Setting Module: Transparent #edefeb Buttons on Background-Image Sections
(function initImageSectionButtonsSetting() {
  const STYLE_ID = 'rorabina-image-section-button-styles';

  const NAV_EXCLUSION_SELECTOR =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *)';

  const IMAGE_SECTION_SELECTOR =
    ':is(section[data-rorabina-has-bg-image="true"], section.header15:not([data-rorabina-first-header15="true"]))';

  const TARGET_BUTTON_SELECTOR =
    `${IMAGE_SECTION_SELECTOR} :is(a.btn, .mbr-section-btn > a, .mbr-section-btn > button, button)${NAV_EXCLUSION_SELECTOR}`;

  function injectStyles() {
    const existing = document.getElementById(STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      ${TARGET_BUTTON_SELECTOR} {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        border: 1px solid #edefeb !important;
        outline: none !important;
        box-shadow: none !important;
        text-shadow: none !important;
        color: #edefeb !important;
      }

      ${TARGET_BUTTON_SELECTOR}::before,
      ${TARGET_BUTTON_SELECTOR}::after {
        content: none !important;
        display: none !important;
      }

      ${TARGET_BUTTON_SELECTOR} *,
      ${TARGET_BUTTON_SELECTOR} [class*="mobi"],
      ${TARGET_BUTTON_SELECTOR} [class*="mbr-iconfont"],
      ${TARGET_BUTTON_SELECTOR} svg {
        color: #edefeb !important;
        fill: #edefeb !important;
        stroke: #edefeb !important;
        box-shadow: none !important;
        text-shadow: none !important;
      }

      ${TARGET_BUTTON_SELECTOR}:is(:hover, :focus, :active) {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        border-color: #edefeb !important;
        outline: none !important;
        box-shadow: none !important;
        text-shadow: none !important;
        color: #edefeb !important;
      }
    `;

    if (!existing) {
      (document.head || document.documentElement).appendChild(style);
    }
  }

  injectStyles();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectStyles, { once: true });
  }
  window.addEventListener('load', injectStyles, { once: true });

  new MutationObserver(injectStyles).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-rorabina-has-bg-image', 'data-rorabina-first-header15', 'class']
  });
})();