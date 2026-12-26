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
    '.card, .card-wrapper, .item-wrapper, .content-wrapper, .embla__slide > div, .carousel-item > div';

  const OUTLINE_TARGET_SELECTOR = `:is(${DARK_CARD_SECTION_SELECTOR}) :is(${CARD_OUTER_SELECTOR})${NAV_EXCLUSION}${POPUP_EXCLUSION}`;

  const SLIDE_SHELL_SELECTOR = `:is(${DARK_CARD_SECTION_SELECTOR}) :is(.embla__slide, .carousel-item)${NAV_EXCLUSION}${POPUP_EXCLUSION}`;

  const INNER_IMAGE_SELECTOR = `:is(${DARK_CARD_SECTION_SELECTOR}) :is(img, picture, .image-wrapper, .mbr-figure, .item-img, .item-wrapper > a, .card > a, .card-wrapper > a, .embla__slide img, .carousel-item img)${NAV_EXCLUSION}${POPUP_EXCLUSION}`;

  const CAROUSEL_VIEWPORT_SELECTOR = `:is(${DARK_CARD_SECTION_SELECTOR}) .embla__viewport${NAV_EXCLUSION}`;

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

      /* Prevent bottom outline clipping inside Embla/carousel viewports */
      :is(${CAROUSEL_VIEWPORT_SELECTOR}) {
        padding-top: 2px !important;
        padding-bottom: 2px !important;
      }

      /* Do not outline outer slide shells */
      :is(${SLIDE_SHELL_SELECTOR}),
      html.rorabina-dark-active :is(${SLIDE_SHELL_SELECTOR}) {
        outline: none !important;
        outline-offset: 0 !important;
      }

      /* Outline only the card (which frames the image inside it) */
      :is(${OUTLINE_TARGET_SELECTOR}) {
        outline: var(--rorabina-card-outline-width) solid var(--rorabina-btn-border-light, rgba(35, 35, 35, 0.25)) !important;
        outline-offset: var(--rorabina-card-outline-offset) !important;
        border-radius: var(--rorabina-card-outline-radius) !important;
        overflow: hidden !important;
      }

      html.rorabina-dark-active :is(${OUTLINE_TARGET_SELECTOR}) {
        outline-color: var(--rorabina-btn-border-dark, rgba(237, 239, 235, 0.35)) !important;
      }

      /* Strip outlines, borders, shadows, and separate radii from images/wrappers inside cards */
      :is(${INNER_IMAGE_SELECTOR}),
      html.rorabina-dark-active :is(${INNER_IMAGE_SELECTOR}) {
        outline: none !important;
        outline-offset: 0 !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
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