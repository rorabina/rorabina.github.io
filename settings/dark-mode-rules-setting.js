// Standalone Web Setting Module: Block Classification & Scoped Dark Mode CSS Rules
(function initDarkModeRulesSetting() {
  const DARK_CLASS = window.rorabinaDarkMode?.DARK_CLASS || 'rorabina-dark-active';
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
            const hasCardBgColor = inlineBg.includes('background-color') || inlineBg.includes('background:');
            if (hasBackgroundImage(cardEl) || hasCardBgColor || id.startsWith('header15')) {
              markIgnoredSubtree(cardEl);
            }
          });
        }
      });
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

      /* Hyperlinks in dark mode: #a0e1e1 across states, no darkening or underline on hover, tap/active, or focus */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not(.display-7 a):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not(.display-7 a):not([data-rorabina-ignore-dark="true"]) *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"])${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]) *${NAV_EXCLUSION_SELECTOR} {
        color: #a0e1e1 !important;
      }

      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not(.display-7 a):not([data-rorabina-ignore-dark="true"]):hover${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not(.display-7 a):not([data-rorabina-ignore-dark="true"]):hover *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not(.display-7 a):not([data-rorabina-ignore-dark="true"]):active${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not(.display-7 a):not([data-rorabina-ignore-dark="true"]):active *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not(.display-7 a):not([data-rorabina-ignore-dark="true"]):focus${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not(.display-7 a):not([data-rorabina-ignore-dark="true"]):focus *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]):hover${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]):hover *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]):active${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]):active *${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]):focus${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]):focus *${NAV_EXCLUSION_SELECTOR} {
        color: #a0e1e1 !important;
        text-decoration: none !important;
        background-color: transparent !important;
      }

      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) small:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) label:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-caption:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR},
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .caption:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]):not(a):not(a *)${NAV_EXCLUSION_SELECTOR} {
        color: #a6a99c !important;
      }

      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="features012"]:not([data-rorabina-has-bg-image="true"]) .content-wrapper,
      html.${DARK_CLASS} section[id^="features12"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="features12"]:not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="features12"]:not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="features12"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="features12"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="features12"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="features12"]:not([data-rorabina-has-bg-image="true"]) .content-wrapper,
      html.${DARK_CLASS} section[id^="features038"],
      html.${DARK_CLASS} section[id^="features038"] > .container,
      html.${DARK_CLASS} section[id^="features038"] > .container-fluid,
      html.${DARK_CLASS} section[id^="features038"] .card,
      html.${DARK_CLASS} section[id^="features038"] .card-wrapper,
      html.${DARK_CLASS} section[id^="features038"] .item-wrapper,
      html.${DARK_CLASS} section[id^="features38"],
      html.${DARK_CLASS} section[id^="features38"] > .container,
      html.${DARK_CLASS} section[id^="features38"] > .container-fluid,
      html.${DARK_CLASS} section[id^="features38"] .card,
      html.${DARK_CLASS} section[id^="features38"] .card-wrapper,
      html.${DARK_CLASS} section[id^="features38"] .item-wrapper,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .row,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .timeline-panel,
      html.${DARK_CLASS} section[id^="timeline03"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="article21"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="article21"]:not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="article21"]:not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="article21"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="article21"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="article21"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="article21"]:not([data-rorabina-has-bg-image="true"]) .content-wrapper,
      html.${DARK_CLASS} section[id^="article021"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="article021"]:not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="article021"]:not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="article021"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="article021"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="article021"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="article021"]:not([data-rorabina-has-bg-image="true"]) .content-wrapper,
      html.${DARK_CLASS} section[id^="articles21"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="articles21"]:not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="articles21"]:not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="articles21"]:not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="articles21"]:not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="articles21"]:not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="articles21"]:not([data-rorabina-has-bg-image="true"]) .content-wrapper {
        background-color: #000000 !important;
        background: #000000 !important;
      }

      html.${DARK_CLASS} section[id^="features017"] .card,
      html.${DARK_CLASS} section[id^="features017"] .card-wrapper,
      html.${DARK_CLASS} section[id^="features017"] .item-wrapper,
      html.${DARK_CLASS} section[id^="features017"] .embla__slide > div,
      html.${DARK_CLASS} section[id^="features017"] .carousel-item > div,
      html.${DARK_CLASS} section[id^="contacts01"] .card,
      html.${DARK_CLASS} section[id^="contacts01"] .card-wrapper,
      html.${DARK_CLASS} section[id^="contacts01"] .item-wrapper,
      html.${DARK_CLASS} section[id^="contacts01"] .content-wrapper,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features012"]):not([id^="features12"]):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features012"]):not([id^="features12"]):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features012"]):not([id^="features12"]):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper {
        background-color: #0f172a !important;
        color: #edefeb !important;
      }

      html.${DARK_CLASS} section[id^="features"]:not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-price,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .price-text,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text {
        color: #edefeb !important;
      }

      html.${DARK_CLASS} section[id^="features030"] ol > li::before,
      html.${DARK_CLASS} section[id^="features030"] ol > li::marker,
      html.${DARK_CLASS} section[id^="features30"] ol > li::before,
      html.${DARK_CLASS} section[id^="features30"] ol > li::marker {
        color: #edefeb !important;
        background-color: transparent !important;
        background: none !important;
      }

      html.${DARK_CLASS} section[id^="articles21"] li::before,
      html.${DARK_CLASS} section[id^="articles21"] li::after,
      html.${DARK_CLASS} section[id^="articles21"] li::marker,
      html.${DARK_CLASS} section[id^="articles21"] li [class*="mobi"],
      html.${DARK_CLASS} section[id^="articles21"] li [class*="mbr-iconfont"],
      html.${DARK_CLASS} section[id^="articles21"] li svg,
      html.${DARK_CLASS} section[id^="article21"] li::before,
      html.${DARK_CLASS} section[id^="article21"] li::after,
      html.${DARK_CLASS} section[id^="article21"] li::marker,
      html.${DARK_CLASS} section[id^="article21"] li [class*="mobi"],
      html.${DARK_CLASS} section[id^="article21"] li [class*="mbr-iconfont"],
      html.${DARK_CLASS} section[id^="article21"] li svg,
      html.${DARK_CLASS} section[id^="article021"] li::before,
      html.${DARK_CLASS} section[id^="article021"] li::after,
      html.${DARK_CLASS} section[id^="article021"] li::marker,
      html.${DARK_CLASS} section[id^="article021"] li [class*="mobi"],
      html.${DARK_CLASS} section[id^="article021"] li [class*="mbr-iconfont"],
      html.${DARK_CLASS} section[id^="article021"] li svg {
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