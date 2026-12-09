// Standalone Web Setting: Dark Mode Dialog, System Sync & Scoped Theme Overrides
(function applyDarkModeSetting() {
  const STORAGE_KEY = 'rorabina_dark_mode'; // 'on' | 'off' | 'system'
  const DARK_CLASS = 'rorabina-dark-active';
  const STYLE_ID = 'rorabina-dark-mode-styles';
  const WRAPPER_ID = 'split-dark-mode-wrapper';
  const EXISTING_BTN_ID = 'split-dark-mode-btn';
  const DROPDOWN_ID = 'split-dark-mode-dropdown';

  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getSavedPreference() {
    const val = localStorage.getItem(STORAGE_KEY);
    return (val === 'on' || val === 'off' || val === 'system') ? val : 'system';
  }

  function isSystemDark() {
    return Boolean(mediaQuery && mediaQuery.matches);
  }

  function resolveIsDark(pref = getSavedPreference()) {
    if (pref === 'on') return true;
    if (pref === 'off') return false;
    return isSystemDark();
  }

  function hasBackgroundImage(el) {
    if (!el) return false;
    const inlineStyle = (el.getAttribute('style') || '').toLowerCase();
    const hasInlineBg = inlineStyle.includes('background-image') && !inlineStyle.includes('background-image: none');
    if (hasInlineBg) return true;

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
      /* Base dark background & text */
      html.${DARK_CLASS},
      html.${DARK_CLASS} body {
        background-color: #000000 !important;
        color: #a6a99c !important;
      }

      /* Non-background-image sections & containers (excluding ignored blocks & menus) */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container,
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]):not([class*="menu"]) > .container-fluid,
      html.${DARK_CLASS} footer:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) {
        background-color: #000000 !important;
      }

      /* First header15 background set to #000000 on index, insights, portfolio, and about pages */
      html.${DARK_CLASS} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]),
      html.${DARK_CLASS} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) > .container,
      html.${DARK_CLASS} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) > .container-fluid,
      html.${DARK_CLASS} section[id^="header15"][data-rorabina-first-header15="true"]:not([data-rorabina-has-bg-image="true"]) .mbr-overlay {
        background-color: #000000 !important;
      }

      /* Title 1 & 2 outside protected/ignored blocks (excluding buttons) */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h1:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) h2:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-1:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-2:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]) {
        color: #ffa600 !important;
      }

      /* General text outside or inside non-protected blocks (excluding buttons & ignored elements) */
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) p:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) li:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) small:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) label:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .mbr-text:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]),
      html.${DARK_CLASS} section:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .display-7:not(.btn):not(.mbr-section-btn):not(.mbr-section-btn *):not([data-rorabina-ignore-dark="true"]) {
        color: #a6a99c !important;
      }

      /* Sections & cards that must use #000000 background in dark mode (including fullscreen features038 / features38) */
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

      /* Cards in features017 (including carousel slides), pricing02, contacts01, and general features cards (#0f172a) */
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
        color: #a6a99c !important;
      }

      /* Card body text & pricing prices (#a6a99c) */
      html.${DARK_CLASS} section[id^="features"]:not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} section[id^="features"]:not([id^="features038"]):not([id^="features38"]):not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-text,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .card-price,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .price-text,
      html.${DARK_CLASS} section[id^="pricing"]:not([data-rorabina-has-bg-image="true"]):not([data-rorabina-ignore-dark="true"]) .item-text {
        color: #a6a99c !important;
      }

      /* Card titles (including h5.card-title.mbr-fonts-style.display-7 set in text font size) in features017, features04, features037, features05, features012/features12, pricing02, features036, contacts01 (#ffa600) */
      html.${DARK_CLASS} section[id^="features017"] h5.card-title.mbr-fonts-style.display-7,
      html.${DARK_CLASS} section[id^="features017"] .card-title,
      html.${DARK_CLASS} section[id^="features017"] .mbr-card-title,
      html.${DARK_CLASS} section[id^="features017"] .item-title,
      html.${DARK_CLASS} section[id^="features017"] .card-box > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features017"] .item-content > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features04"] h5.card-title.mbr-fonts-style.display-7,
      html.${DARK_CLASS} section[id^="features04"] .card-title,
      html.${DARK_CLASS} section[id^="features04"] .mbr-card-title,
      html.${DARK_CLASS} section[id^="features04"] .item-title,
      html.${DARK_CLASS} section[id^="features04"] .card-box > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features04"] .item-content > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features037"] h5.card-title.mbr-fonts-style.display-7,
      html.${DARK_CLASS} section[id^="features037"] .card-title,
      html.${DARK_CLASS} section[id^="features037"] .mbr-card-title,
      html.${DARK_CLASS} section[id^="features037"] .item-title,
      html.${DARK_CLASS} section[id^="features037"] .card-box > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features037"] .item-content > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features05"] h5.card-title.mbr-fonts-style.display-7,
      html.${DARK_CLASS} section[id^="features05"] .card-title,
      html.${DARK_CLASS} section[id^="features05"] .mbr-card-title,
      html.${DARK_CLASS} section[id^="features05"] .item-title,
      html.${DARK_CLASS} section[id^="features05"] .card-box > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features05"] .item-content > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features012"] h5.card-title.mbr-fonts-style.display-7,
      html.${DARK_CLASS} section[id^="features012"] .card-title,
      html.${DARK_CLASS} section[id^="features012"] .mbr-card-title,
      html.${DARK_CLASS} section[id^="features012"] .item-title,
      html.${DARK_CLASS} section[id^="features012"] .card-box > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features012"] .item-content > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features12"] h5.card-title.mbr-fonts-style.display-7,
      html.${DARK_CLASS} section[id^="features12"] .card-title,
      html.${DARK_CLASS} section[id^="features12"] .mbr-card-title,
      html.${DARK_CLASS} section[id^="features12"] .item-title,
      html.${DARK_CLASS} section[id^="features12"] .card-box > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features12"] .item-content > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="pricing02"] h5.card-title.mbr-fonts-style.display-7,
      html.${DARK_CLASS} section[id^="pricing02"] .card-title,
      html.${DARK_CLASS} section[id^="pricing02"] .mbr-card-title,
      html.${DARK_CLASS} section[id^="pricing02"] .item-title,
      html.${DARK_CLASS} section[id^="pricing02"] .card-box > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="pricing02"] .item-content > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features036"] h5.card-title.mbr-fonts-style.display-7,
      html.${DARK_CLASS} section[id^="features036"] .card-title,
      html.${DARK_CLASS} section[id^="features036"] .mbr-card-title,
      html.${DARK_CLASS} section[id^="features036"] .item-title,
      html.${DARK_CLASS} section[id^="features036"] .card-box > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="features036"] .item-content > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="contacts01"] h5.card-title.mbr-fonts-style.display-7,
      html.${DARK_CLASS} section[id^="contacts01"] .card-title,
      html.${DARK_CLASS} section[id^="contacts01"] .mbr-card-title,
      html.${DARK_CLASS} section[id^="contacts01"] .item-title,
      html.${DARK_CLASS} section[id^="contacts01"] .card-box > :first-child:not(.btn):not(.mbr-section-btn),
      html.${DARK_CLASS} section[id^="contacts01"] .item-content > :first-child:not(.btn):not(.mbr-section-btn) {
        color: #ffa600 !important;
      }

      /* Bullets (8x8 / #edefeb) in articles21 / article21 / article021 set to #000000 */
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

      /* Dialog popover attached to existing #split-dark-mode-btn */
      #${DROPDOWN_ID} {
        display: none;
        position: absolute;
        top: calc(100% + 20px);
        right: 0;
        left: auto;
        min-width: 210px;
        padding: 12px 14px;
        border-radius: 20px;
        background: rgba(15, 23, 42, 0.92);
        backdrop-filter: blur(16px) saturate(145%);
        -webkit-backdrop-filter: blur(16px) saturate(145%);
        border: 1px solid rgba(255, 255, 255, 0.24);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
        color: #f8fafc;
        z-index: 1065;
      }

      #${WRAPPER_ID}.is-open #${DROPDOWN_ID} {
        display: block;
      }

      .rorabina-dm-title {
        font-size: 13px;
        font-weight: 700;
        margin-bottom: 8px;
        letter-spacing: 0.02em;
      }

      .rorabina-dm-options {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .rorabina-dm-option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding: 7px 12px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
      }

      .rorabina-dm-option:hover {
        background: rgba(255, 255, 255, 0.14);
      }

      .rorabina-dm-option.is-selected {
        border-color: #ffa600;
        background: rgba(255, 166, 0, 0.16);
        color: #ffa600;
      }
    `;

    if (!existing) {
      (document.head || document.documentElement).appendChild(style);
    } else if (document.head && existing.parentElement === document.head && document.head.lastElementChild !== existing) {
      document.head.appendChild(existing);
    }
  }

  function updateDialogSelectionUI(pref) {
    const dropdown = document.getElementById(DROPDOWN_ID);
    if (!dropdown) return;
    dropdown.querySelectorAll('.rorabina-dm-option').forEach((btn) => {
      const mode = btn.getAttribute('data-dm-mode');
      const selected = mode === pref;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
    });
  }

  function applyTheme(pref = getSavedPreference()) {
    markSectionsAndIgnoredBlocks();
    const activeDark = resolveIsDark(pref);
    document.documentElement.classList.toggle(DARK_CLASS, activeDark);
    document.documentElement.setAttribute('data-rorabina-theme-pref', pref);
    document.documentElement.setAttribute('data-rorabina-theme-resolved', activeDark ? 'dark' : 'light');
    updateDialogSelectionUI(pref);
  }

  function setPreference(pref) {
    if (pref !== 'on' && pref !== 'off' && pref !== 'system') return;
    localStorage.setItem(STORAGE_KEY, pref);
    applyTheme(pref);
  }

  function positionDarkDropdown(wrapper, dropdown) {
    const helper = window.rorabinaGlassNav?.positionDropdownBelowTopBar;
    if (typeof helper === 'function') {
      helper(wrapper, dropdown);
    }
  }

  function attachToExistingDarkIcon() {
    const topBar = document.getElementById('split-top-nav-bar');
    if (!topBar) return;

    const topRight = topBar.querySelector('.split-top-right');
    const existingBtn = document.getElementById(EXISTING_BTN_ID);
    if (!topRight || !existingBtn || document.getElementById(WRAPPER_ID)) return;

    const wrapper = document.createElement('div');
    wrapper.id = WRAPPER_ID;
    wrapper.style.position = 'relative';
    wrapper.style.display = 'inline-flex';
    wrapper.style.alignItems = 'center';

    if (existingBtn.tagName === 'A' && (!existingBtn.getAttribute('href') || existingBtn.getAttribute('href') === '#')) {
      existingBtn.setAttribute('href', 'javascript:void(0)');
    }
    existingBtn.setAttribute('aria-expanded', 'false');

    const dropdown = document.createElement('div');
    dropdown.id = DROPDOWN_ID;
    dropdown.setAttribute('role', 'radiogroup');
    dropdown.setAttribute('aria-label', 'Dark Mode');
    dropdown.innerHTML = `
      <div class="rorabina-dm-title">Dark Mode</div>
      <div class="rorabina-dm-options">
        <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="on">
          <span>On</span>
          <span>●</span>
        </button>
        <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="off">
          <span>Off</span>
          <span>●</span>
        </button>
        <button type="button" class="rorabina-dm-option" role="radio" data-dm-mode="system">
          <span>System</span>
          <span>Auto</span>
        </button>
      </div>
    `;

    const downloadWrapper = document.getElementById('split-download-wrapper');
    if (downloadWrapper && downloadWrapper.parentElement === topRight) {
      downloadWrapper.insertAdjacentElement('afterend', wrapper);
    } else if (existingBtn.parentElement === topRight) {
      topRight.insertBefore(wrapper, existingBtn);
    }

    wrapper.appendChild(existingBtn);
    wrapper.appendChild(dropdown);

    existingBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const dlWrapper = document.getElementById('split-download-wrapper');
      if (dlWrapper) {
        dlWrapper.classList.remove('is-open');
        document.getElementById('split-download-toggle-btn')?.setAttribute('aria-expanded', 'false');
      }

      const willOpen = !wrapper.classList.contains('is-open');
      wrapper.classList.toggle('is-open', willOpen);
      existingBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        updateDialogSelectionUI(getSavedPreference());
        positionDarkDropdown(wrapper, dropdown);
      }
    });

    dropdown.querySelectorAll('.rorabina-dm-option').forEach((optBtn) => {
      optBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const mode = optBtn.getAttribute('data-dm-mode');
        setPreference(mode);
        wrapper.classList.remove('is-open');
        existingBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) {
        wrapper.classList.remove('is-open');
        existingBtn.setAttribute('aria-expanded', 'false');
      }
    });

    updateDialogSelectionUI(getSavedPreference());
  }

  function syncAll() {
    injectDarkModeStyles();
    markSectionsAndIgnoredBlocks();
    attachToExistingDarkIcon();
    applyTheme(getSavedPreference());
  }

  injectDarkModeStyles();
  applyTheme(getSavedPreference());

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncAll);
  } else {
    syncAll();
  }

  window.addEventListener('load', () => {
    syncAll();
    setTimeout(syncAll, 200);
  });

  const navObserver = new MutationObserver(() => {
    if (document.getElementById(EXISTING_BTN_ID) && !document.getElementById(WRAPPER_ID)) {
      attachToExistingDarkIcon();
      applyTheme(getSavedPreference());
    }
  });
  navObserver.observe(document.documentElement, { childList: true, subtree: true });

  if (mediaQuery) {
    const onSystemChange = () => {
      if (getSavedPreference() === 'system') {
        applyTheme('system');
      }
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onSystemChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(onSystemChange);
    }
  }
})();