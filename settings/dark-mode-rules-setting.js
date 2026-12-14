// Standalone Web Setting Module: Block Classification & Scoped Dark Mode CSS Rules
(function initDarkModeRulesSetting() {
  const DARK_CLASS = (window.rorabinaDarkMode && window.rorabinaDarkMode.DARK_CLASS) || 'rorabina-dark-active';
  const STYLE_ID = 'rorabina-dark-mode-styles';
  const WRAPPER_ID = 'split-dark-mode-wrapper';
  const NAV_EXCLUSION_SELECTOR =
    ':not(nav):not(nav *):not([class*="menu"]):not([class*="menu"] *):not(#split-top-nav-bar):not(#split-top-nav-bar *):not(#split-bottom-nav-bar):not(#split-bottom-nav-bar *):not(#glass-top-nav-pill):not(#glass-top-nav-pill *):not(#glass-bottom-nav-pill):not(#glass-bottom-nav-pill *):not(#rorabina-top-glass-bar):not(#rorabina-top-glass-bar *):not(#rorabina-bottom-glass-bar):not(#rorabina-bottom-glass-bar *)';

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
      el.querySelector(':scope > .mbr-background-image, :scope > .mbr-parallax-background')
    );
  }

  function markIgnoredSubtree(rootEl) {
    if (!rootEl) return;
    rootEl.setAttribute('data-rorabina-ignore-dark', 'true');
    rootEl.querySelectorAll('*').forEach((child) => {
      child.setAttribute('data-rorabina-ignore-dark', 'true');
    });
  }

  function markImageCards() {
    try {
      document.querySelectorAll('[data-rorabina-card-has-bg-image]').forEach((el) => {
        el.removeAttribute('data-rorabina-card-has-bg-image');
      });
      document.querySelectorAll('.card, .card-wrapper, .item-wrapper, .embla__slide, .carousel-item').forEach((cardEl) => {
        if (cardEl.closest('#split-top-nav-bar, #split-bottom-nav-bar, #' + WRAPPER_ID)) return;
        const inlineStyle = (cardEl.getAttribute('style') || '').toLowerCase();
        const hasInlineBgImg = inlineStyle.includes('background-image') && !inlineStyle.includes('background-image: none');
        let hasComputedBgImg = false;
        try {
          const bgImg = window.getComputedStyle(cardEl).backgroundImage || '';
          hasComputedBgImg = Boolean(bgImg && bgImg !== 'none' && bgImg.includes('url('));
        } catch (_) {}
        const hasBgLayer = Boolean(
          cardEl.querySelector('.mbr-background-image, .mbr-parallax-background')
        );
        if (hasInlineBgImg || hasComputedBgImg || hasBgLayer) {
          cardEl.setAttribute('data-rorabina-card-has-bg-image', 'true');
        }
      });
    } catch (_) {}
  }

  function clearInlineLinkUnderlines() {
    try {
      document.querySelectorAll('a:not(.btn):not(.mbr-section-btn)').forEach((link) => {
        if (
          link.closest(
            'nav, [class*="menu"], #split-top-nav-bar, #split-bottom-nav-bar, #glass-top-nav-pill, #glass-bottom-nav-pill, #rorabina-top-glass-bar, #rorabina-bottom-glass-bar'
          )
        ) {
          return;
        }
        const targets = [link, ...link.querySelectorAll('*')];
        targets.forEach((node) => {
          if (node.style && node.style.textDecoration) {
            node.style.textDecoration = 'none';
          }
          if (node.style && node.style.textDecorationLine) {
            node.style.textDecorationLine = 'none';
          }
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
      markImageCards();
      clearInlineLinkUnderlines();
    } catch (_) {}
  }

  function injectDarkModeStyles() {
    const existing = document.getElementById(STYLE_ID);
    const style = existing || document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      html.${DARK_CLASS}, html.${DARK_CLASS} body {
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
      html.${DARK_CLASS} section#adaptive-below-section7-block,
      html.${DARK_CLASS} section#adaptive-below-section7-block > .container,
      html.${DARK_CLASS} section#adaptive-below-section7-block > .container-fluid,
      html.${DARK_CLASS} section#adaptive-below-section7-block .card,
      html.${DARK_CLASS} section#adaptive-below-section7-block .card-wrapper,
      html.${DARK_CLASS} #adaptive-below-display7-block,
      html.${DARK_CLASS} section[id*="adaptive-below-section7"],
      html.${DARK_CLASS} section[id*="adaptive-below-section7"] > .container,
      html.${DARK_CLASS} section[id*="adaptive-below-section7"] > .container-fluid,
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

      /* Carousel & non-background-image cards in dark mode: #0f172a */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .embla__slide:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .embla__slide:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .embla__slide:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .carousel-item:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .carousel-item:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-content${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper:not([data-rorabina-card-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-box${NAV_EXCLUSION_SELECTOR} {
        background-color: #0f172a !important;
      }

      /* Primary accent titles (#ffa600), including App/Mobile App display-2 headings */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h1:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h2:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-1:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-2:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h1.mbr-section-title.mbr-fonts-style.mb-0.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h1.mbr-section-title.mbr-fonts-style.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h5.mbr-section-title.mbr-fonts-style.display-7${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h5.mbr-section-title[class*="display-"]${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h3.mbr-section-title.mbr-fonts-style.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h4.mbr-section-title.mbr-fonts-style.display-2${NAV_EXCLUSION_SELECTOR} {
        color: #ffa600 !important;
      }

      /* Sub-pages under Insights and Portfolio (e.g. Conscious Dining, Data Annotation): h1.mbr-section-title.mbr-fonts-style.mb-4.display-2 turns #edefeb */
      html.${DARK_CLASS} body[data-page*="conscious-dining"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} body[data-page*="data-annotation"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} body[data-page*="insights"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} body[data-page*="portfolio"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} main[class*="insights"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} main[class*="portfolio"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section[id*="insights"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section[id*="portfolio"] h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section.article h1.mbr-section-title.mbr-fonts-style.mb-4.display-2${NAV_EXCLUSION_SELECTOR} {
        color: #edefeb !important;
      }

      /* Body text and display-7 card/item titles in #edefeb (excluding nav bars, section titles, and links) */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h3:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(.mbr-section-title.display-2):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h4:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(.mbr-section-title.display-2):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h5:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(.mbr-section-title):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h6:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-section-subtitle:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-title:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-3:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-4:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-5:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-7:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(.mbr-section-title):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) p:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) li:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-text:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR} {
        color: #edefeb !important;
      }

      /* Explicit card/item heading & subtitle classes in display-7 font size */
      html.${DARK_CLASS} h5.item-title.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h5.item-title.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h5.card-title.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h5.card-title.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h6.item-subtitle.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h6.item-subtitle.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h5.mbr-card-title.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h5.mbr-card-title.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h6.mbr-card-subtitle.mbr-fonts-style.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} h6.mbr-card-subtitle.display-7:not(a):not(a *)${NAV_EXCLUSION_SELECTOR} {
        color: #edefeb !important;
      }

      /* Hyperlinks in dark mode: #ffa600 across states */
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn) *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):visited${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):visited *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):hover${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):hover *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):active${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):active *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):focus${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):focus *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section.display-7 a:hover,
      html.${DARK_CLASS} section.display-7 a:hover *,
      html.${DARK_CLASS} section.display-7 a:active,
      html.${DARK_CLASS} section.display-7 a:active *,
      html.${DARK_CLASS} section.display-7 a:focus,
      html.${DARK_CLASS} section.display-7 a:focus * {
        color: #ffa600 !important;
        text-decoration: none !important;
        text-decoration-line: none !important;
        text-decoration-skip-ink: none !important;
        border-bottom: none !important;
        box-shadow: none !important;
        transition: none !important;
      }

      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):hover::after${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):active::after${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a:not(.btn):not(.mbr-section-btn):focus::after${NAV_EXCLUSION_SELECTOR} {
        content: none !important;
        display: none !important;
        border: none !important;
      }

      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) small:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) label:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-caption:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .caption:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR} {
        color: #a6a99c !important;
      }

      /* Dark mode buttons: #0f172a background with #edefeb text and icons */
      html.${DARK_CLASS} .btn${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} .mbr-section-btn > a${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} .mbr-section-btn > button${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} button.btn${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} a.btn${NAV_EXCLUSION_SELECTOR} {
        background-color: #0f172a !important;
        background-image: none !important;
        color: #edefeb !important;
        border-color: #0f172a !important;
      }
      html.${DARK_CLASS} .btn${NAV_EXCLUSION_SELECTOR} *,
      html.${DARK_CLASS} .mbr-section-btn > a${NAV_EXCLUSION_SELECTOR} *,
      html.${DARK_CLASS} .mbr-section-btn > button${NAV_EXCLUSION_SELECTOR} *,
      html.${DARK_CLASS} button.btn${NAV_EXCLUSION_SELECTOR} *,
      html.${DARK_CLASS} a.btn${NAV_EXCLUSION_SELECTOR} * {
        color: #edefeb !important;
        fill: #edefeb !important;
        stroke: #edefeb !important;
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
      injectDarkModeStyles();
    });
  }

  function observeBodySections() {
    if (bodyObserver || !document.body) return;
    bodyObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.addedNodes && m.addedNodes.length > 0) {
          scheduleDomResync();
          break;
        }
      }
    });
    bodyObserver.observe(document.body, { childList: true, subtree: true });
  }

  function syncRules() {
    injectDarkModeStyles();
    markSectionsAndIgnoredBlocks();
    observeBodySections();
  }

  injectDarkModeStyles();
  markSectionsAndIgnoredBlocks();

  if (window.rorabinaDarkMode && typeof window.rorabinaDarkMode.onChange === 'function') {
    window.rorabinaDarkMode.onChange(() => {
      injectDarkModeStyles();
      markSectionsAndIgnoredBlocks();
    });
  }

  const htmlObserver = new MutationObserver(() => {
    injectDarkModeStyles();
    clearInlineLinkUnderlines();
  });
  htmlObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-rorabina-theme-pref', 'data-rorabina-theme-resolved']
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncRules, { once: true });
  } else {
    observeBodySections();
  }
  window.addEventListener('load', syncRules, { once: true });
})();