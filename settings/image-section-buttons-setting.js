// Standalone Web Setting Module: Transparent #edefeb Buttons on Background-Image Sections
(function initImageSectionButtonsSetting() {
  const STYLE_ID = 'rorabina-image-section-button-styles';
  const BG_ATTR = 'data-rorabina-bg-image-section';
  const IGNORE_CONTAINERS_SELECTOR =
    '#split-top-nav-bar, #split-bottom-nav-bar, #split-dark-mode-wrapper';

  const NAV_EXCLUSION_SELECTOR =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *)';

  const IMAGE_SECTION_SELECTOR =
    `:is(section[${BG_ATTR}="true"], section[data-rorabina-has-bg-image="true"], section.header15:not([data-rorabina-first-header15="true"]))`;

  const TARGET_BUTTON_SELECTOR =
    `${IMAGE_SECTION_SELECTOR} :is(a.btn, .mbr-section-btn > a, .mbr-section-btn > button, button)${NAV_EXCLUSION_SELECTOR}`;

  function hasBackgroundImage(el) {
    if (!el) return false;
    const inlineStyle = (el.getAttribute('style') || '').toLowerCase();
    if (inlineStyle.includes('background-image') && !inlineStyle.includes('background-image: none')) {
      return true;
    }
    try {
      const computedBg = window.getComputedStyle(el).backgroundImage || '';
      if (computedBg && computedBg !== 'none' && computedBg.includes('url(')) {
        return true;
      }
    } catch (_) {}
    return Boolean(
      el.querySelector(
        ':scope > .mbr-background-image, :scope > .mbr-parallax-background, :scope > img, :scope > .mbr-figure > img, :scope > .image-wrapper > img'
      )
    );
  }

  function markImageSections() {
    try {
      document.querySelectorAll('section, header, [class*="cid-"]').forEach((sec) => {
        if (sec.closest(IGNORE_CONTAINERS_SELECTOR)) return;

        const id = (sec.id || '').toLowerCase();
        if (
          id.includes('adaptive-below-section7') ||
          id.includes('adaptive-below-display7') ||
          sec.matches('section.display-7')
        ) {
          sec.removeAttribute(BG_ATTR);
          return;
        }

        const isFeatures38Block = id.startsWith('features038') || id.startsWith('features38');
        const hasParallax = Boolean(sec.querySelector('.mbr-parallax-background'));
        const hasFullBgAttr =
          !isFeatures38Block &&
          Boolean(sec.getAttribute('data-bg-video') || sec.classList.contains('mbr-fullscreen'));
        const secHasBgImg =
          !isFeatures38Block && (hasBackgroundImage(sec) || hasParallax || hasFullBgAttr);

        if (secHasBgImg) {
          sec.setAttribute(BG_ATTR, 'true');
        } else {
          sec.removeAttribute(BG_ATTR);
        }
      });
    } catch (_) {}
  }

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
    } else if (
      document.head &&
      existing.parentElement === document.head &&
      document.head.lastElementChild !== existing
    ) {
      document.head.appendChild(existing);
    }
  }

  let syncFrame = null;
  function syncImageSectionButtons() {
    if (syncFrame) return;
    syncFrame = requestAnimationFrame(() => {
      syncFrame = null;
      markImageSections();
      injectStyles();
    });
  }

  markImageSections();
  injectStyles();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncImageSectionButtons, { once: true });
  }
  window.addEventListener('load', syncImageSectionButtons, { once: true });

  new MutationObserver((mutations) => {
    const shouldResync = mutations.some(
      (m) =>
        m.type === 'childList' ||
        (m.type === 'attributes' &&
          (m.attributeName === 'style' ||
            m.attributeName === 'class' ||
            m.attributeName === 'data-rorabina-has-bg-image' ||
            m.attributeName === 'data-rorabina-first-header15'))
    );
    if (shouldResync) {
      syncImageSectionButtons();
    }
  }).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class', 'data-rorabina-has-bg-image', 'data-rorabina-first-header15']
  });
})();