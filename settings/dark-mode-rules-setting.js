// Standalone Web Setting Module: Block Classification & Scoped Dark Mode CSS Rules
(function initDarkModeRulesSetting() {
  const DARK_CLASS = (window.rorabinaDarkMode && window.rorabinaDarkMode.DARK_CLASS) || 'rorabina-dark-active';
  const STYLE_ID = 'rorabina-dark-mode-styles';
  const WRAPPER_ID = 'split-dark-mode-wrapper';
  const NAV_EXCLUSION_SELECTOR =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *)';

  const CARD_SELECTOR =
    '.card, .card-wrapper, .item-wrapper, .item, .item-content, .item-box, .content-wrapper, .card-box, .embla__slide, .carousel-item';
  const ORIGINAL_BG_ATTR = 'data-rorabina-orig-bg';
  const CARD_SURFACE_ATTR = 'data-rorabina-card-surface';

  let isSyncing = false;
  let styleEl = null;
  let bodyObserver = null;
  let htmlObserver = null;
  let resyncTimer = null;

  function isDarkActive() {
    return (
      document.documentElement.classList.contains(DARK_CLASS) ||
      Boolean(document.body && document.body.classList.contains(DARK_CLASS))
    );
  }

  function normalizeHexOrRgb(val) {
    if (!val) return '';
    const cleaned = String(val).trim().toLowerCase().replace(/\s+/g, '');
    if (cleaned === '#f7f7f7' || cleaned === 'rgb(247,247,247)' || cleaned === 'rgba(247,247,247,1)') {
      return 'f7f7f7';
    }
    if (cleaned === '#edefeb' || cleaned === 'rgb(237,239,235)' || cleaned === 'rgba(237,239,235,1)') {
      return 'edefeb';
    }
    return '';
  }

  function extractInlineBgToken(el) {
    if (!el) return '';
    const inlineStyle = el.getAttribute('style') || '';
    const match = inlineStyle.match(/(?:background-color|background)\s*:\s*([^;]+)/i);
    if (!match) return '';
    const raw = match[1].trim();
    if (raw.includes('url(') || raw.includes('gradient(')) return '';
    return normalizeHexOrRgb(raw.split(/\s+/)[0]);
  }

  function applySurfaceToken(card, token) {
    if (token === 'f7f7f7') {
      card.setAttribute(CARD_SURFACE_ATTR, 'f7f7f7-to-slate');
    } else if (token === 'edefeb') {
      card.setAttribute(CARD_SURFACE_ATTR, 'edefeb-to-slate');
    } else {
      card.removeAttribute(CARD_SURFACE_ATTR);
    }
  }

  function classifyCardSurfaces() {
    try {
      const cards = document.querySelectorAll(CARD_SELECTOR);
      const darkNow = isDarkActive();

      cards.forEach((card) => {
        if (card.closest('#split-top-nav-bar, #split-bottom-nav-bar, #' + WRAPPER_ID)) return;

        let token = extractInlineBgToken(card);
        const hasCachedAttr = card.hasAttribute(ORIGINAL_BG_ATTR);
        const cachedToken = hasCachedAttr ? card.getAttribute(ORIGINAL_BG_ATTR) || '' : '';

        if (!token && !darkNow) {
          try {
            const compBg = window.getComputedStyle(card).backgroundColor;
            token = normalizeHexOrRgb(compBg);
          } catch (_) {
            token = '';
          }
          if (token || !hasCachedAttr) {
            card.setAttribute(ORIGINAL_BG_ATTR, token);
          }
        } else if (token) {
          card.setAttribute(ORIGINAL_BG_ATTR, token);
        } else if (cachedToken) {
          token = cachedToken;
        } else if (!hasCachedAttr) {
          card.setAttribute(ORIGINAL_BG_ATTR, '');
        }

        applySurfaceToken(card, token);
      });
    } catch (_) {}
  }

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

  function markIgnoredSubtree(rootEl) {
    if (!rootEl) return;
    rootEl.setAttribute('data-rorabina-ignore-dark', 'true');
    rootEl.querySelectorAll('*').forEach((child) => {
      child.setAttribute('data-rorabina-ignore-dark', 'true');
    });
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
        if (sec.closest('#split-top-nav-bar, #split-bottom-nav-bar, #' + WRAPPER_ID)) return;
        const id = (sec.id || '').toLowerCase();
        if (
          id === 'adaptive-below-section7-block' ||
          id === 'adaptive-below-display7-block' ||
          id.includes('adaptive-below-section7') ||
          id.includes('adaptive-below-display7') ||
          sec.matches('section.display-7')
        ) {
          sec.removeAttribute('data-rorabina-has-bg-image');
          return;
        }
        const isFeatures38Block = id.startsWith('features038') || id.startsWith('features38');
        const hasParallax = Boolean(sec.querySelector('.mbr-parallax-background'));
        const hasFullBgAttr =
          !isFeatures38Block && Boolean(sec.getAttribute('data-bg-video') || sec.classList.contains('mbr-fullscreen'));
        const secHasBgImg = !isFeatures38Block && (hasBackgroundImage(sec) || hasParallax || hasFullBgAttr);
        if (secHasBgImg) {
          sec.setAttribute('data-rorabina-has-bg-image', 'true');
        } else {
          sec.removeAttribute('data-rorabina-has-bg-image');
        }
        if (id.startsWith('header')) {
          sec.querySelectorAll('.card, .card-wrapper, .item-wrapper, .embla__slide, .carousel-item').forEach((cardEl) => {
            const inlineBg = (cardEl.getAttribute('style') || '').toLowerCase();
            const hasCardBgColor = inlineBg.includes('background-color') || inlineBg.includes('background:');
            if (hasBackgroundImage(cardEl) || hasCardBgColor || id.startsWith('header15')) {
              markIgnoredSubtree(cardEl);
            }
          });
        }
      });
    } catch (_) {}
  }

  function buildDarkModeCss() {
    const D = `html.${DARK_CLASS}, body.${DARK_CLASS}`;
    return `
      ${D}, ${D} body {
        background-color: #000000 !important;
        color: #edefeb !important;
      }
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]),
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container,
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container-fluid,
      ${D} section.display-7,
      ${D} section.display-7 > div,
      ${D} section.display-7 > .container,
      ${D} section.display-7 > .container-fluid,
      ${D} section.display-7 .row,
      ${D} section.display-7 [class*="col-"],
      ${D} section#adaptive-below-section7-block,
      ${D} section#adaptive-below-section7-block > .container,
      ${D} section#adaptive-below-section7-block > .container-fluid,
      ${D} section#adaptive-below-section7-block .card,
      ${D} section#adaptive-below-section7-block .card-wrapper,
      ${D} #adaptive-below-display7-block,
      ${D} section[id*="adaptive-below-section7"],
      ${D} section[id*="adaptive-below-section7"] > .container,
      ${D} section[id*="adaptive-below-section7"] > .container-fluid,
      ${D} section.display-7 + section,
      ${D} section.display-7 + section > .container,
      ${D} section.display-7 + section > .container-fluid,
      ${D} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) {
        background-color: #000000 !important;
      }
      ${D} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]),
      ${D} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) > .container,
      ${D} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) > .container-fluid,
      ${D} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) .mbr-overlay {
        background-color: #000000 !important;
      }

      /* Primary accent titles (#ffa600), including App/Mobile App display-2 headings */
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h1:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h2:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-1:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-2:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      ${D} h1.mbr-section-title.mbr-fonts-style.mb-0.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} h1.mbr-section-title.mbr-fonts-style.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} h5.mbr-section-title.mbr-fonts-style.display-7${NAV_EXCLUSION_SELECTOR},
      ${D} h5.mbr-section-title[class*="display-"]${NAV_EXCLUSION_SELECTOR},
      ${D} h3.mbr-section-title.mbr-fonts-style.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} h4.mbr-section-title.mbr-fonts-style.display-2${NAV_EXCLUSION_SELECTOR} {
        color: #ffa600 !important;
      }

      /* Sub-pages under Insights and Portfolio (e.g. Conscious Dining, Data Annotation): h1.mbr-section-title.mbr-fonts-style.mb-4.display-2 turns #edefeb */
      ${D} body[data-page*="conscious-dining"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} body[data-page*="data-annotation"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} body[data-page*="insights"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} body[data-page*="portfolio"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} main[class*="insights"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} main[class*="portfolio"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} section[id*="insights"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} section[id*="portfolio"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      ${D} section.article h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR} {
        color: #edefeb !important;
      }

      /* Body text and display-7 card/item titles in #edefeb (excluding nav bars, section titles, and links) */
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h3:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(.mbr-section-title.display-2):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h4:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(.mbr-section-title.display-2):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h5:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(.mbr-section-title):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h6:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-section-subtitle:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-title:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-3:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-4:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-5:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-7:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(.mbr-section-title):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) p:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) li:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-text:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR} {
        color: #edefeb !important;
      }

      /* Explicit card/item heading & subtitle classes in display-7 font size */
      ${D} h5.item-title.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} h5.item-title.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} h5.card-title.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} h5.card-title.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} h6.item-subtitle.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} h6.item-subtitle.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} h5.mbr-card-title.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} h5.mbr-card-title.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} h6.mbr-card-subtitle.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} h6.mbr-card-subtitle.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR} {
        color: #edefeb !important;
      }

      /* Hyperlinks in dark mode: #ffa600 across states */
      ${D} a:not(.btn):not(.mbr-section-btn)${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn) *${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):visited${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):visited *${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):hover${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):hover *${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):active${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):active *${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):focus${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):focus *${NAV_EXCLUSION_SELECTOR},
      ${D} section.display-7 a:hover,
      ${D} section.display-7 a:hover *,
      ${D} section.display-7 a:active,
      ${D} section.display-7 a:active *,
      ${D} section.display-7 a:focus,
      ${D} section.display-7 a:focus * {
        color: #ffa600 !important;
        text-decoration: none !important;
        text-decoration-line: none !important;
        text-decoration-skip-ink: none !important;
        border-bottom: none !important;
        box-shadow: none !important;
      }

      ${D} a:not(.btn):not(.mbr-section-btn):hover::after${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):active::after${NAV_EXCLUSION_SELECTOR},
      ${D} a:not(.btn):not(.mbr-section-btn):focus::after${NAV_EXCLUSION_SELECTOR} {
        content: none !important;
        display: none !important;
        border: none !important;
      }

      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) small:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) label:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-caption:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      ${D} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .caption:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR} {
        color: #a6a99c !important;
      }

      /* Cards (including carousel slides/items) whose original background color is #f7f7f7 switch to #0f172a in dark mode */
      ${D} [${CARD_SURFACE_ATTR}="f7f7f7-to-slate"],
      ${D} .embla__slide[${CARD_SURFACE_ATTR}="f7f7f7-to-slate"] .card,
      ${D} .embla__slide[${CARD_SURFACE_ATTR}="f7f7f7-to-slate"] .card-wrapper,
      ${D} .embla__slide[${CARD_SURFACE_ATTR}="f7f7f7-to-slate"] .item-wrapper,
      ${D} .carousel-item[${CARD_SURFACE_ATTR}="f7f7f7-to-slate"] .card,
      ${D} .carousel-item[${CARD_SURFACE_ATTR}="f7f7f7-to-slate"] .card-wrapper,
      ${D} [${CARD_SURFACE_ATTR}="edefeb-to-slate"] {
        background-color: #0f172a !important;
        background: #0f172a !important;
      }

      /* Dark mode buttons: #0f172a background with #edefeb text and icons */
      ${D} .btn${NAV_EXCLUSION_SELECTOR},
      ${D} button.btn${NAV_EXCLUSION_SELECTOR},
      ${D} a.btn${NAV_EXCLUSION_SELECTOR},
      ${D} .mbr-section-btn > a${NAV_EXCLUSION_SELECTOR},
      ${D} .mbr-section-btn > button${NAV_EXCLUSION_SELECTOR} {
        background-color: #0f172a !important;
        background-image: none !important;
        color: #edefeb !important;
        border-color: #0f172a !important;
      }
      ${D} .btn${NAV_EXCLUSION_SELECTOR} *,
      ${D} button.btn${NAV_EXCLUSION_SELECTOR} *,
      ${D} a.btn${NAV_EXCLUSION_SELECTOR} *,
      ${D} .mbr-section-btn > a${NAV_EXCLUSION_SELECTOR} *,
      ${D} .mbr-section-btn > button${NAV_EXCLUSION_SELECTOR} * {
        color: #edefeb !important;
        fill: #edefeb !important;
        stroke: #edefeb !important;
      }
    `;
  }

  function ensureStyleElement() {
    const nextCss = buildDarkModeCss();
    if (!styleEl) {
      styleEl = document.getElementById(STYLE_ID) || document.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = nextCss;
      (document.head || document.documentElement).appendChild(styleEl);
      return;
    }
    if (styleEl.textContent !== nextCss) {
      styleEl.textContent = nextCss;
    }
    if (document.head && styleEl.parentElement !== document.head) {
      document.head.appendChild(styleEl);
    }
  }

  function runSync(classifyCards) {
    if (isSyncing) return;
    isSyncing = true;
    try {
      ensureStyleElement();
      if (classifyCards) {
        classifyCardSurfaces();
      }
      markSectionsAndIgnoredBlocks();
    } finally {
      isSyncing = false;
    }
  }

  function scheduleDomResync() {
    if (resyncTimer) return;
    resyncTimer = setTimeout(() => {
      resyncTimer = null;
      runSync(true);
    }, 300);
  }

  function isIgnoredMutationTarget(target) {
    if (!target || !(target instanceof Element)) return false;
    if (target.id === STYLE_ID) return true;
    return Boolean(
      target.closest(
        '#split-top-nav-bar, #split-bottom-nav-bar, #glass-top-nav-pill, #glass-bottom-nav-pill, #rorabina-top-glass-bar, #rorabina-bottom-glass-bar'
      )
    );
  }

  function observeBodySections() {
    if (bodyObserver || !document.body) return;
    bodyObserver = new MutationObserver((mutations) => {
      if (isSyncing) return;
      for (const m of mutations) {
        if (!m.addedNodes || m.addedNodes.length === 0) continue;
        if (isIgnoredMutationTarget(m.target)) continue;
        scheduleDomResync();
        break;
      }
    });
    bodyObserver.observe(document.body, { childList: true, subtree: true });
  }

  function observeHtmlTheme() {
    if (htmlObserver) return;
    htmlObserver = new MutationObserver(() => {
      if (isSyncing) return;
      runSync(true);
    });
    htmlObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-rorabina-theme-pref', 'data-rorabina-theme-resolved']
    });
  }

  runSync(true);
  observeHtmlTheme();

  if (window.rorabinaDarkMode && typeof window.rorabinaDarkMode.onChange === 'function') {
    window.rorabinaDarkMode.onChange(() => {
      runSync(true);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        runSync(true);
        observeBodySections();
      },
      { once: true }
    );
  } else {
    observeBodySections();
  }

  window.addEventListener(
    'load',
    () => {
      runSync(true);
      observeBodySections();
    },
    { once: true }
  );
})();