// Standalone Web Setting Module: Block Classification & Scoped Dark Mode CSS Rules
(function initDarkModeRulesSetting() {
  const core = window.rorabinaDarkMode || {};
  const DARK_CLASS = core.DARK_CLASS || 'rorabina-dark-active';
  const STYLE_ID = 'rorabina-dark-mode-styles';
  const WRAPPER_ID = 'split-dark-mode-wrapper';

  const NAV_EXCLUSION_SELECTOR =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *):not(#rorabina-install-popup):not(#rorabina-install-popup *)';

  const BUTTON_SELECTOR =
    `a.btn:not(.btn-android):not(.btn-windows):not(.wip-action):not(.rorabina-install-close):not(.rorabina-install-cta), ` +
    `.mbr-section-btn > a:not(.btn-android):not(.btn-windows):not(.wip-action):not(.rorabina-install-close):not(.rorabina-install-cta), ` +
    `.mbr-section-btn > button:not(.btn-android):not(.btn-windows):not(.wip-action):not(.rorabina-install-close):not(.rorabina-install-cta), ` +
    `button:not(.split-nav-item):not(.rorabina-dm-option):not(.split-dl-no):not(.split-dl-yes):not(.embla__button):not(.rorabina-install-cta):not(.rorabina-install-close):not(.pwa-yes):not(.pwa-no):not(#pwa-refresh-btn):not(.btn-android):not(.btn-windows):not(#android-install-btn):not(#windows-install-btn)${NAV_EXCLUSION_SELECTOR}`;

  const LINK_EXCLUSION = ':not(.btn):not(.mbr-section-btn):not(.wip-action)';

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
      el.querySelector(':scope > .mbr-background-image, :scope > .mbr-parallax-background, :scope > img, :scope > .mbr-figure > img, :scope > .image-wrapper > img')
    );
  }

  function markIgnoredSubtree(rootEl) {
    if (!rootEl) return;
    rootEl.setAttribute('data-rorabina-ignore-dark', 'true');
    rootEl.querySelectorAll('*').forEach((child) => {
      child.setAttribute('data-rorabina-ignore-dark', 'true');
    });
  }

  function clearInlineLinkUnderlines() {
    try {
      document.querySelectorAll(`a${LINK_EXCLUSION}${NAV_EXCLUSION_SELECTOR}`).forEach((link) => {
        if (link.matches(':hover, :focus-visible')) return;
        const targets = [link, ...link.querySelectorAll('*')];
        targets.forEach((node) => {
          if (node.style?.textDecoration) node.style.textDecoration = 'none';
          if (node.style?.textDecorationLine) node.style.textDecorationLine = 'none';
        });
      });
    } catch (_) {}
  }

  function markSectionsAndIgnoredBlocks() {
    try {
      document.querySelectorAll('[data-rorabina-ignore-dark]').forEach((el) => {
        el.removeAttribute('data-rorabina-ignore-dark');
      });

      const firstHeader15 = document.querySelector('section[id^="header15"]');
      if (firstHeader15) {
        firstHeader15.setAttribute('data-rorabina-first-header15', 'true');
        firstHeader15.querySelectorAll('*').forEach((child) => {
          child.setAttribute('data-rorabina-ignore-dark', 'true');
        });
      }

      document.querySelectorAll('section, header, [class*="cid-"]').forEach((sec) => {
        if (sec.closest(`#split-top-nav-bar, #split-bottom-nav-bar, #${WRAPPER_ID}`)) return;

        const id = (sec.id || '').toLowerCase();
        if (id.includes('adaptive-below-section7') || id.includes('adaptive-below-display7') || sec.matches('section.display-7')) {
          sec.removeAttribute('data-rorabina-has-bg-image');
          return;
        }

        const isFeatures38Block = id.startsWith('features038') || id.startsWith('features38');
        const hasParallax = Boolean(sec.querySelector('.mbr-parallax-background'));
        const hasFullBgAttr = !isFeatures38Block && Boolean(sec.getAttribute('data-bg-video') || sec.classList.contains('mbr-fullscreen'));
        const secHasBgImg = !isFeatures38Block && (hasBackgroundImage(sec) || hasParallax || hasFullBgAttr);

        if (secHasBgImg) {
          sec.setAttribute('data-rorabina-has-bg-image', 'true');
        } else {
          sec.removeAttribute('data-rorabina-has-bg-image');
        }

        if (id.startsWith('header')) {
          sec.querySelectorAll('.card, .card-wrapper, .item-wrapper, .embla__slide, .carousel-item').forEach((cardEl) => {
            const inlineBg = (cardEl.getAttribute('style') || '').toLowerCase();
            if (hasBackgroundImage(cardEl) || inlineBg.includes('background-color') || inlineBg.includes('background:') || id.startsWith('header15')) {
              markIgnoredSubtree(cardEl);
            }
          });
        }
      });

      clearInlineLinkUnderlines();
    } catch (_) {}
  }

  function injectDarkModeStyles() {
    const existing = document.getElementById(STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      html.${DARK_CLASS},
      html.${DARK_CLASS} body {
        background-color: #000000 !important;
        color: #edefeb !important;
      }

      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container,
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container-fluid,
      html.${DARK_CLASS} section.display-7,
      html.${DARK_CLASS} section.display-7 > div,
      html.${DARK_CLASS} section.display-7 > .container,
      html.${DARK_CLASS} section.display-7 > .container-fluid,
      html.${DARK_CLASS} section.display-7 .row,
      html.${DARK_CLASS} section.display-7 [class*="col-"],
      html.${DARK_CLASS} section[id*="adaptive-below-section7"],
      html.${DARK_CLASS} section[id*="adaptive-below-section7"] > .container,
      html.${DARK_CLASS} section[id*="adaptive-below-section7"] > .container-fluid,
      html.${DARK_CLASS} section[id*="adaptive-below-section7"] .card,
      html.${DARK_CLASS} section[id*="adaptive-below-section7"] .card-wrapper,
      html.${DARK_CLASS} #adaptive-below-display7-block,
      html.${DARK_CLASS} section.display-7 + section,
      html.${DARK_CLASS} section.display-7 + section > .container,
      html.${DARK_CLASS} section.display-7 + section > .container-fluid,
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) {
        background-color: #000000 !important;
        transition: none !important;
      }

      html.${DARK_CLASS} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) > .container,
      html.${DARK_CLASS} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) > .container-fluid,
      html.${DARK_CLASS} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) .mbr-overlay {
        background-color: #000000 !important;
      }

      /* Base dark-mode button fallback (yields to settings/button-appearance-setting.js) */
      @layer rorabina-base {
        html.${DARK_CLASS} :is(${BUTTON_SELECTOR}) {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
          border: 1px solid rgba(237, 239, 235, 0.35) !important;
          outline: none !important;
          box-shadow: none !important;
          text-shadow: none !important;
          color: #edefeb !important;
        }

        html.${DARK_CLASS} :is(${BUTTON_SELECTOR})::before,
        html.${DARK_CLASS} :is(${BUTTON_SELECTOR})::after {
          content: none !important;
          display: none !important;
        }

        html.${DARK_CLASS} :is(${BUTTON_SELECTOR}) *,
        html.${DARK_CLASS} :is(${BUTTON_SELECTOR}) [class*="mobi"],
        html.${DARK_CLASS} :is(${BUTTON_SELECTOR}) [class*="mbr-iconfont"],
        html.${DARK_CLASS} :is(${BUTTON_SELECTOR}) svg {
          color: currentColor !important;
          fill: currentColor !important;
          stroke: currentColor !important;
          box-shadow: none !important;
          text-shadow: none !important;
        }

        html.${DARK_CLASS} :is(${BUTTON_SELECTOR}):is(:hover, :focus, :active) {
          background: rgba(237, 239, 235, 0.14) !important;
          background-color: rgba(237, 239, 235, 0.14) !important;
          background-image: none !important;
          border-color: rgba(237, 239, 235, 0.55) !important;
          outline: none !important;
          box-shadow: none !important;
          text-shadow: none !important;
          color: #edefeb !important;
        }
      }

      /* Title 1 (.display-1) and Title 2 (.display-2) inside H1 are set to #ffa600 in dark mode */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) :is(h1.display-1, h1.display-2, h1.mbr-section-title.display-1, h1.mbr-section-title.display-2)${NAV_EXCLUSION_SELECTOR} {
        color: #ffa600 !important;
      }

      html.${DARK_CLASS} :is(body[data-page*="conscious-dining"], body[data-page*="data-annotation"], body[data-page*="insights"], body[data-page*="portfolio"], main[class*="insights"], main[class*="portfolio"], section[id*="insights"], section[id*="portfolio"], section.article) h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR} {
        color: #edefeb !important;
      }

      /* Other titles (H2, H3, H4, H5, H6 and non-H1 Title 1/2) and text/list elements set to #edefeb in dark mode */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) :is(h2, h3, h4, h5, h6, .display-1:not(h1):not(section), .display-2:not(h1):not(section), .display-3:not(section), .display-4:not(section), .display-5:not(section), .display-7:not(section), p, li, .mbr-text):not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR} {
        color: #edefeb !important;
      }

      /* Ordered list counter numbers inside div.mbr-text.counter-container.mbr-fonts-style.display-7 ol set to #edefeb in dark mode */
      html.${DARK_CLASS} div.mbr-text.counter-container.mbr-fonts-style.display-7 ol,
      html.${DARK_CLASS} div.mbr-text.counter-container.mbr-fonts-style.display-7 ol > li,
      html.${DARK_CLASS} div.mbr-text.counter-container.mbr-fonts-style.display-7 ol > li::before,
      html.${DARK_CLASS} div.mbr-text.counter-container.mbr-fonts-style.display-7 ol > li::after,
      html.${DARK_CLASS} div.mbr-text.counter-container.mbr-fonts-style.display-7 ol > li::marker,
      html.${DARK_CLASS} .counter-container ol > li::before,
      html.${DARK_CLASS} .counter-container ol > li::marker {
        color: #edefeb !important;
      }

      /* Hyperlinks use #2aa1c0 in dark mode, adding an underline on hover/focus without shifting color */
      html.${DARK_CLASS} a${LINK_EXCLUSION}${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a${LINK_EXCLUSION} *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section.display-7 a:not(.wip-action),
      html.${DARK_CLASS} section.display-7 a:not(.wip-action) * {
        color: #2aa1c0 !important;
        text-decoration: none !important;
        text-decoration-line: none !important;
        text-decoration-skip-ink: none !important;
        border-bottom: none !important;
        box-shadow: none !important;
        transition: none !important;
      }

      html.${DARK_CLASS} a${LINK_EXCLUSION}:is(:hover, :focus-visible)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a${LINK_EXCLUSION}:is(:hover, :focus-visible) *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section.display-7 a:not(.wip-action):is(:hover, :focus-visible),
      html.${DARK_CLASS} section.display-7 a:not(.wip-action):is(:hover, :focus-visible) * {
        color: #2aa1c0 !important;
        text-decoration: underline !important;
        text-decoration-line: underline !important;
        text-underline-offset: 3px;
      }

      html.${DARK_CLASS} a${LINK_EXCLUSION}:is(:hover, :active, :focus)::after${NAV_EXCLUSION_SELECTOR} {
        content: none !important;
        display: none !important;
        border: none !important;
      }

      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) :is(small, label, .mbr-caption, .caption):not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR} {
        color: #a6a99c !important;
      }

      html.${DARK_CLASS} :is(section[id^="features012"]:not([data-rorabina-has-bg-image="true"]), section[id^="features12"]:not([data-rorabina-has-bg-image="true"]), section[id^="features038"], section[id^="features38"], section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]), section[id^="article21"]:not([data-rorabina-has-bg-image="true"]), section[id^="article021"]:not([data-rorabina-has-bg-image="true"]), section[id^="articles21"]:not([data-rorabina-has-bg-image="true"])) :is(.container, .container-fluid, .row, .card, .card-wrapper, .item-wrapper, .content-wrapper, .timeline-panel) {
        background-color: #000000 !important;
        background: #000000 !important;
      }

      html.${DARK_CLASS} :is(section[id^="features017"], section[id^="contacts01"], section[id^="features"]:not([id^="features012"]):not([id^="features12"]):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]), section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"])) :is(.card, .card-wrapper, .item-wrapper, .content-wrapper, .embla__slide > div, .carousel-item > div) {
        background-color: #000000 !important;
        background: #000000 !important;
        color: #edefeb !important;
      }

      html.${DARK_CLASS} :is(section[id^="features"]:not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]), section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"])) :is(.card-text, .item-text, .card-price, .price-text) {
        color: #edefeb !important;
      }

      html.${DARK_CLASS} :is(section[id^="features030"], section[id^="features30"]) ol > li:is(::before, ::marker) {
        color: #edefeb !important;
        background: none !important;
      }

      html.${DARK_CLASS} :is(section[id^="articles21"], section[id^="article21"], section[id^="article021"]) li :is(::before, ::after, ::marker, [class*="mobi"], [class*="mbr-iconfont"], svg) {
        color: #000000 !important;
        background-color: #000000 !important;
        border-color: #000000 !important;
        fill: #000000 !important;
      }
    `;

    if (!existing) {
      (document.head || document.documentElement).appendChild(style);
    } else if (document.head && existing.parentElement === document.head && document.head.lastElementChild !== existing) {
      document.head.appendChild(existing);
    }
  }

  let bodyObserver = null;
  let resyncTimer = null;

  function scheduleDomResync() {
    if (resyncTimer) return;
    resyncTimer = requestAnimationFrame(() => {
      resyncTimer = null;
      markSectionsAndIgnoredBlocks();
    });
  }

  function observeBodySections() {
    if (bodyObserver || !document.body) return;
    bodyObserver = new MutationObserver((mutations) => {
      if (mutations.some((m) => m.addedNodes && m.addedNodes.length > 0)) {
        scheduleDomResync();
      }
    });
    bodyObserver.observe(document.body, { childList: true, subtree: true });
  }

  function syncRules() {
    injectDarkModeStyles();
    markSectionsAndIgnoredBlocks();
    observeBodySections();
  }

  syncRules();

  if (typeof core.onChange === 'function') {
    core.onChange(() => {
      injectDarkModeStyles();
      markSectionsAndIgnoredBlocks();
    });
  }

  new MutationObserver(() => {
    injectDarkModeStyles();
    clearInlineLinkUnderlines();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-rorabina-theme-pref', 'data-rorabina-theme-resolved']
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncRules, { once: true });
  }
  window.addEventListener('load', syncRules, { once: true });
})();