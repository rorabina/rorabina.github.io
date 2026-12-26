// Standalone Web Setting: Outer Card Outline (Independent of Dark-Mode Rules)
(function applyCardOutlineSetting() {
  if (window.__rorabinaCardOutlineBound) return;
  window.__rorabinaCardOutlineBound = true;

  const STYLE_ID = 'rorabina-card-outline-styles';
  const OUTLINE_WIDTH = '1px';
  const OUTLINE_OFFSET = '0px';
  const OUTLINE_RADIUS = '8px';

  const NAV_EXCLUSION =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *)';

  const POPUP_EXCLUSION =
    ':not(#split-download-dropdown):not(#split-dark-mode-dropdown):not(.split-more-dropdown):not(.rorabina-glass-popover):not(#rorabina-install-popup):not(#rorabina-install-popup *)';

  // Mirrors the exact sections that receive #0f172a cards in dark-mode-rules-setting.js,
  // while excluding features012 (Timeline), features038, background-image sections, and ignored blocks.
  const DARK_CARD_SECTION_SELECTOR = [
    'section[id^="features017"]',
    'section[id^="contacts01"]',
    'section[id^="features"]:not([id^="features012"]):not([id^="features12"]):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"])',
    'section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"])'
  ].join(', ');

  const CARD_OUTER_SELECTOR =
    '.card, .card-wrapper, .item-wrapper, .content-wrapper, .embla__slide, .carousel-item';

  const OUTLINE_TARGET_SELECTOR = `:is(${DARK_CARD_SECTION_SELECTOR}) :is(${CARD_OUTER_SELECTOR})${NAV_EXCLUSION}${POPUP_EXCLUSION}`;

  const INNER_MEDIA_EXCLUSION_SELECTOR = `:is(${DARK_CARD_SECTION_SELECTOR}) :is(img, .image-wrapper, .mbr-figure, .item-img, .embla__slide > div, .carousel-item > div)${NAV_EXCLUSION}${POPUP_EXCLUSION}`;

  function injectStyles() {
    const existing = document.getElementById(STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = STYLE_ID;

    style.textContent = `
      :root {
        --rorabina-card-outline-width: ${OUTLINE_WIDTH};
        --rorabina-card-outline-offset: ${OUTLINE_OFFSET};
        --rorabina-card-outline-radius: ${OUTLINE_RADIUS};
      }

      :is(${OUTLINE_TARGET_SELECTOR}) {
        outline: var(--rorabina-card-outline-width) solid var(--rorabina-btn-border-light, rgba(35, 35, 35, 0.25)) !important;
        outline-offset: var(--rorabina-card-outline-offset) !important;
        border-radius: var(--rorabina-card-outline-radius) !important;
      }

      html.rorabina-dark-active :is(${OUTLINE_TARGET_SELECTOR}) {
        outline-color: var(--rorabina-btn-border-dark, rgba(237, 239, 235, 0.35)) !important;
      }

      /* Avoid double-outlining images or inner media wrappers inside cards/carousels */
      :is(${INNER_MEDIA_EXCLUSION_SELECTOR}),
      html.rorabina-dark-active :is(${INNER_MEDIA_EXCLUSION_SELECTOR}) {
        outline: none !important;
        outline-offset: 0 !important;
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

  const observer = new MutationObserver(() => {
    injectStyles();
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-rorabina-theme-resolved']
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectStyles, { once: true });
  }
  window.addEventListener('load', injectStyles, { once: true });
})();