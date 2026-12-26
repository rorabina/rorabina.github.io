// Standalone Web Setting: Centralized Rounded Corners (Cards, Media & Video Blocks)
(function applyRoundedCornersSetting() {
  if (window.__rorabinaRoundedCornersBound) return;
  window.__rorabinaRoundedCornersBound = true;

  const STYLE_ID = 'rorabina-rounded-corners-styles';
  const POPUP_RADIUS = '8px';
  const VIDEO_BLOCK_RADIUS = '8px';

  const NAV_EXCLUSION =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *)';

  const POPUP_SELECTOR = [
    '#split-download-dropdown',
    '#split-download-dropdown.rorabina-glass-popover',
    '#split-dark-mode-dropdown',
    '#split-dark-mode-dropdown.rorabina-glass-popover',
    '.split-more-dropdown',
    '.rorabina-glass-popover:not(#rorabina-install-popup *)'
  ].join(', ');

  const CARD_BLOCK_SELECTOR = [
    `.item-wrapper${NAV_EXCLUSION}`,
    `.card-wrapper${NAV_EXCLUSION}`,
    `.card${NAV_EXCLUSION}`,
    `.content-wrapper${NAV_EXCLUSION}`,
    `.embla__viewport${NAV_EXCLUSION}`,
    `.embla__slide > div${NAV_EXCLUSION}`,
    `.carousel-item > div${NAV_EXCLUSION}`,
    `.image-wrapper img${NAV_EXCLUSION}`,
    `.mbr-figure img${NAV_EXCLUSION}`,
    `.item-img img${NAV_EXCLUSION}`,
    `.card-img-top${NAV_EXCLUSION}`
  ].join(', ');

  const CARD_IMAGE_SELECTOR = [
    `.item-wrapper img${NAV_EXCLUSION}`,
    `.card-wrapper img${NAV_EXCLUSION}`,
    `.card img${NAV_EXCLUSION}`,
    `.item-img${NAV_EXCLUSION}`,
    `.image-wrapper${NAV_EXCLUSION}`,
    `.mbr-figure${NAV_EXCLUSION}`
  ].join(', ');

  const CAROUSEL_MEDIA_FLAT_BOTTOM_SELECTOR = [
    `:is(.embla__slide, .carousel-item) :is(img, picture, .item-img, .image-wrapper, .mbr-figure, .item-box > a, .card-box > a)${NAV_EXCLUSION}`
  ].join(', ');

  const OVERFLOW_CONTAINER_SELECTOR = [
    `.item-wrapper${NAV_EXCLUSION}`,
    `.card-wrapper${NAV_EXCLUSION}`,
    `.card${NAV_EXCLUSION}`,
    `.embla__viewport${NAV_EXCLUSION}`,
    `.image-wrapper${NAV_EXCLUSION}`,
    `.mbr-figure${NAV_EXCLUSION}`
  ].join(', ');

  const VIDEO_BLOCK_SELECTOR = [
    '.video-block',
    '.video-block .mbr-figure',
    '.video-block .mbr-media',
    '.video-block .embed-responsive',
    '.video-block .ratio',
    '.video-block iframe',
    '.video-block video'
  ].join(', ');

  function injectStyles() {
    const existing = document.getElementById(STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = STYLE_ID;

    style.textContent = `
      :root {
        --rorabina-popup-radius: ${POPUP_RADIUS};
        --rorabina-card-radius: ${POPUP_RADIUS};
        --rorabina-video-radius: ${VIDEO_BLOCK_RADIUS};
      }

      :is(${POPUP_SELECTOR}),
      html.rorabina-dark-active :is(${POPUP_SELECTOR}),
      :is(${CARD_BLOCK_SELECTOR}),
      html.rorabina-dark-active :is(${CARD_BLOCK_SELECTOR}) {
        border-radius: var(--rorabina-card-radius) !important;
      }

      :is(${CARD_IMAGE_SELECTOR}),
      html.rorabina-dark-active :is(${CARD_IMAGE_SELECTOR}) {
        border-radius: var(--rorabina-card-radius) !important;
        max-height: none !important;
      }

      /* Flatten bottom corners on carousel card media to match standard cards */
      :is(${CAROUSEL_MEDIA_FLAT_BOTTOM_SELECTOR}),
      html.rorabina-dark-active :is(${CAROUSEL_MEDIA_FLAT_BOTTOM_SELECTOR}) {
        border-bottom-left-radius: 0 !important;
        border-bottom-right-radius: 0 !important;
      }

      :is(${OVERFLOW_CONTAINER_SELECTOR}),
      html.rorabina-dark-active :is(${OVERFLOW_CONTAINER_SELECTOR}) {
        overflow: hidden !important;
      }

      :is(${VIDEO_BLOCK_SELECTOR}),
      html.rorabina-dark-active :is(${VIDEO_BLOCK_SELECTOR}) {
        border-radius: var(--rorabina-video-radius) !important;
        overflow: hidden !important;
      }
    `;

    if (!existing) {
      (document.head || document.documentElement).appendChild(style);
    } else if (document.head && existing.parentElement === document.head && document.head.lastElementChild !== existing) {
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