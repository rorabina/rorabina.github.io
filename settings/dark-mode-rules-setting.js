// Standalone Web Setting Module: Block Classification & Scoped Dark Mode CSS Rules
(function initDarkModeRulesSetting() {
  const DARK_CLASS = window.rorabinaDarkMode?.DARK_CLASS || 'rorabina-dark-active';
  const STYLE_ID = 'rorabina-dark-mode-styles';
  const WRAPPER_ID = 'split-dark-mode-wrapper';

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
    document.querySelectorAll('[data-rorabina-ignore-dark]').forEach((el) => {
      el.removeAttribute('data-rorabina-ignore-dark');
    });

    document.querySelectorAll('section.display-7').forEach((display7Sec) => {
      display7Sec.removeAttribute('data-rorabina-has-bg-image');
      markIgnoredSubtree(display7Sec);
    });

    const firstHeader15 = document.querySelector('section[id^="header15"]:not(.display-7)');
    if (firstHeader15) {
      firstHeader15.setAttribute('data-rorabina-first-header15', 'true');
      firstHeader15.querySelectorAll('*').forEach((child) => {
        child.setAttribute('data-rorabina-ignore-dark', 'true');
      });
    }

    document.querySelectorAll('section, header, [class*="cid-"]').forEach((sec) => {
      if (sec.matches('section.display-7') || sec.closest('section.display-7')) return;
      if (sec.closest('#split-top-nav-bar, #split-bottom-nav-bar, #' + WRAPPER_ID)) return;

      const id = (sec.id || '').toLowerCase();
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

      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container,
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container-fluid,
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) {
        background-color: #000000 !important;
      }

      html.${DARK_CLASS} section[id^="header15"]:not(.display-7)[data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="header15"]:not(.display-7)[data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) > .container,
      html.${DARK_CLASS} section[id^="header15"]:not(.display-7)[data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) > .container-fluid,
      html.${DARK_CLASS} section[id^="header15"]:not(.display-7)[data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) .mbr-overlay {
        background-color: #000000 !important;
      }

      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h1:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h2:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-1:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-2:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]) {
        color: #ffa600 !important;
      }

      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) p:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) li:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-text:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-7:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]) {
        color: #edefeb !important;
      }

      /* Hyperlinks in dark mode match normal text color (#edefeb) outside buttons, navbars, section.display-7, and ignored blocks */
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]) *,
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) a:not(.btn):not(.mbr-section-btn):not([data-rorabina-ignore-dark="true"]) * {
        color: #edefeb !important;
      }

      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) small:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) label:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-caption:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .caption:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]) {
        color: #a6a99c !important;
      }

      html.${DARK_CLASS} section[id^="features012"]:not(.display-7):not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="features012"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="features012"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="features012"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="features012"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="features012"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="features012"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .content-wrapper,
      html.${DARK_CLASS} section[id^="features12"]:not(.display-7):not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="features12"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="features12"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="features12"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="features12"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="features12"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="features12"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .content-wrapper,
      html.${DARK_CLASS} section[id^="features038"]:not(.display-7),
      html.${DARK_CLASS} section[id^="features038"]:not(.display-7) > .container,
      html.${DARK_CLASS} section[id^="features038"]:not(.display-7) > .container-fluid,
      html.${DARK_CLASS} section[id^="features038"]:not(.display-7) .card,
      html.${DARK_CLASS} section[id^="features038"]:not(.display-7) .card-wrapper,
      html.${DARK_CLASS} section[id^="features038"]:not(.display-7) .item-wrapper,
      html.${DARK_CLASS} section[id^="features38"]:not(.display-7),
      html.${DARK_CLASS} section[id^="features38"]:not(.display-7) > .container,
      html.${DARK_CLASS} section[id^="features38"]:not(.display-7) > .container-fluid,
      html.${DARK_CLASS} section[id^="features38"]:not(.display-7) .card,
      html.${DARK_CLASS} section[id^="features38"]:not(.display-7) .card-wrapper,
      html.${DARK_CLASS} section[id^="features38"]:not(.display-7) .item-wrapper,
      html.${DARK_CLASS} section[id^="timeline03"]:not(.display-7):not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="timeline03"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="timeline03"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="timeline03"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .row,
      html.${DARK_CLASS} section[id^="timeline03"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="timeline03"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="timeline03"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .timeline-panel,
      html.${DARK_CLASS} section[id^="timeline03"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .content-wrapper,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7):not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .content-wrapper,
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container,
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .container-fluid,
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card,
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7):not([data-rorabina-has-bg-image="true"]) .content-wrapper {
        background-color: #000000 !important;
        background: #000000 !important;
      }

      html.${DARK_CLASS} section[id^="features017"]:not(.display-7) .card,
      html.${DARK_CLASS} section[id^="features017"]:not(.display-7) .card-wrapper,
      html.${DARK_CLASS} section[id^="features017"]:not(.display-7) .item-wrapper,
      html.${DARK_CLASS} section[id^="features017"]:not(.display-7) .embla__slide > div,
      html.${DARK_CLASS} section[id^="features017"]:not(.display-7) .carousel-item > div,
      html.${DARK_CLASS} section[id^="contacts01"]:not(.display-7) .card,
      html.${DARK_CLASS} section[id^="contacts01"]:not(.display-7) .card-wrapper,
      html.${DARK_CLASS} section[id^="contacts01"]:not(.display-7) .item-wrapper,
      html.${DARK_CLASS} section[id^="contacts01"]:not(.display-7) .content-wrapper,
      html.${DARK_CLASS} section[id^="features"]:not(.display-7):not([id^="features012"]):not([id^="features12"]):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card,
      html.${DARK_CLASS} section[id^="features"]:not(.display-7):not([id^="features012"]):not([id^="features12"]):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="features"]:not(.display-7):not([id^="features012"]):not([id^="features12"]):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper,
      html.${DARK_CLASS} section[id^="pricing"]:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card,
      html.${DARK_CLASS} section[id^="pricing"]:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-wrapper,
      html.${DARK_CLASS} section[id^="pricing"]:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-wrapper {
        background-color: #0f172a !important;
        color: #edefeb !important;
      }

      html.${DARK_CLASS} section[id^="features"]:not(.display-7):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} section[id^="features"]:not(.display-7):not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text,
      html.${DARK_CLASS} section[id^="pricing"]:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} section[id^="pricing"]:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-price,
      html.${DARK_CLASS} section[id^="pricing"]:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .price-text,
      html.${DARK_CLASS} section[id^="pricing"]:not(.display-7):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text {
        color: #edefeb !important;
      }

      /* Features030 ol > li::before digits (1-5) set to #edefeb without filling the box background */
      html.${DARK_CLASS} section[id^="features030"]:not(.display-7) ol > li::before,
      html.${DARK_CLASS} section[id^="features030"]:not(.display-7) ol > li::marker,
      html.${DARK_CLASS} section[id^="features30"]:not(.display-7) ol > li::before,
      html.${DARK_CLASS} section[id^="features30"]:not(.display-7) ol > li::marker {
        color: #edefeb !important;
        background-color: transparent !important;
        background: none !important;
      }

      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7) li::before,
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7) li::after,
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7) li::marker,
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7) li [class*="mobi"],
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7) li [class*="mbr-iconfont"],
      html.${DARK_CLASS} section[id^="articles21"]:not(.display-7) li svg,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7) li::before,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7) li::after,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7) li::marker,
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7) li [class*="mobi"],
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7) li [class*="mbr-iconfont"],
      html.${DARK_CLASS} section[id^="article21"]:not(.display-7) li svg,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7) li::before,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7) li::after,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7) li::marker,
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7) li [class*="mobi"],
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7) li [class*="mbr-iconfont"],
      html.${DARK_CLASS} section[id^="article021"]:not(.display-7) li svg {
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

  function syncRules() {
    injectDarkModeStyles();
    markSectionsAndIgnoredBlocks();
  }

  syncRules();
  if (window.rorabinaDarkMode && typeof window.rorabinaDarkMode.onChange === 'function') {
    window.rorabinaDarkMode.onChange(syncRules);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncRules);
  }
  window.addEventListener('load', () => {
    syncRules();
    setTimeout