// Standalone Web Setting: Outer Card & Carousel Outline (Excludes Insights/Specializations Subcategories & Timeline)
(function applyCardOutlineSetting() {
  if (window.__rorabinaCardOutlineBound) return;
  window.__rorabinaCardOutlineBound = true;

  const STYLE_ID = 'rorabina-card-outline-styles';
  const OUTLINE_WIDTH = '1px';
  const OUTLINE_OFFSET = '4px';
  const OUTLINE_RADIUS = '8px';

  const EXCLUDED_PAGE_PATTERNS = [
    /\/timeline(?:\.html)?$/i,
    /\/conscious-dining(?:\.html)?$/i,
    /\/data-annotation(?:\.html)?$/i,
    /\/insights(?:[-/]|$)/i,
    /\/specializations(?:[-/]|$)/i,
    /\/animal-welfare(?:\.html)?$/i,
    /\/environmental-welfare(?:\.html)?$/i,
    /\/social-welfare(?:\.html)?$/i,
    /\/photography(?:\.html)?$/i,
    /\/visual-artworks(?:\.html)?$/i,
    /\/design-concepts(?:\.html)?$/i,
    /\/web-dev(?:\.html)?$/i,
    /\/defense-tech(?:\.html)?$/i,
    /\/space-tech(?:\.html)?$/i,
    /\/local-travels(?:\.html)?$/i
  ];

  function isExcludedPage() {
    const path = (window.location.pathname || '').toLowerCase();
    return EXCLUDED_PAGE_PATTERNS.some((rx) => rx.test(path));
  }

  const NAV_EXCLUSION =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *)';

  const SECTION_EXCLUSION =
    ':not([class*="features012"]):not([class*="features12"]):not(#features012-7k):not(#features012-7k *):not(#features012-a0):not(#features012-a0 *):not([class*="cid-vtQM66IzXo"]):not([class*="cid-vtQM66IzXo"] *):not([class*="cid-vuYE0hiXeb"]):not([class*="cid-vuYE0hiXeb"] *)';

  const POPUP_EXCLUSION =
    ':not(#split-download-dropdown):not(#split-dark-mode-dropdown):not(.split-more-dropdown):not(.rorabina-glass-popover):not(#rorabina-install-popup):not(#rorabina-install-popup *)';

  const OUTLINE_TARGET_SELECTOR = [
    `.embla__slide > div${NAV_EXCLUSION}${SECTION_EXCLUSION}${POPUP_EXCLUSION}`,
    `.carousel-item > div${NAV_EXCLUSION}${SECTION_EXCLUSION}${POPUP_EXCLUSION}`,
    `[class*="features04"] .item-wrapper${NAV_EXCLUSION}${SECTION_EXCLUSION}${POPUP_EXCLUSION}`,
    `[class*="features04"] .card-wrapper${NAV_EXCLUSION}${SECTION_EXCLUSION}${POPUP_EXCLUSION}`,
    `[class*="features04"] .card${NAV_EXCLUSION}${SECTION_EXCLUSION}${POPUP_EXCLUSION}`,
    `.item-wrapper${NAV_EXCLUSION}${SECTION_EXCLUSION}${POPUP_EXCLUSION}`,
    `.card-wrapper${NAV_EXCLUSION}${SECTION_EXCLUSION}${POPUP_EXCLUSION}`,
    `.card${NAV_EXCLUSION}${SECTION_EXCLUSION}${POPUP_EXCLUSION}`,
    `.content-wrapper${NAV_EXCLUSION}${SECTION_EXCLUSION}${POPUP_EXCLUSION}`
  ].join(', ');

  function injectStyles() {
    const existing = document.getElementById(STYLE_ID);
    if (isExcludedPage()) {
      if (existing) existing.remove();
      return;
    }

    const style = existing || document.createElement('style');
    style.id = STYLE_ID;

    style.textContent = `
      :root {
        --rorabina-card-outline-width: ${OUTLINE_WIDTH};
        --rorabina-card-outline-offset: ${OUTLINE_OFFSET};
        --rorabina-card-outline-radius: ${OUTLINE_RADIUS};
        --rorabina-card-outline-light: rgba(35, 35, 35, 0.22);
        --rorabina-card-outline-dark: rgba(237, 239, 235, 0.26);
      }

      :is(${OUTLINE_TARGET_SELECTOR}) {
        outline: var(--rorabina-card-outline-width) solid var(--rorabina-card-outline-light) !important;
        outline-offset: var(--rorabina-card-outline-offset) !important;
        border-radius: var(--rorabina-card-outline-radius) !important;
      }

      html.rorabina-dark-active :is(${OUTLINE_TARGET_SELECTOR}) {
        outline-color: var(--rorabina-card-outline-dark) !important;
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
  window.addEventListener('popstate', injectStyles);
})();